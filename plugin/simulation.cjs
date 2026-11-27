'use strict';
const { Worker } = require('node:worker_threads');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const nativeRuns = require('./native-runs.cjs');

class SimulationService {
  constructor() { this.jobs = new Map(); }
  view(job) {
    const metadata = job.input.sourceRevisions?.find(source => source.path === job.input.scenarioPath?.replace(/\.json$/i, '.camundet.json'));
    let presentation = job.input.presentation;
    if (!presentation && metadata) try { presentation = JSON.parse(metadata.contents); } catch {}
    return { id: job.id, status: job.status, startedAt: job.startedAt, finishedAt: job.finishedAt, scenarioName: job.input.scenario.name, scenarioPath: job.input.scenarioPath, currency: job.input.scenario.run?.currency, labels: job.labels, nodeTypes: job.nodeTypes, parameters: job.input.scenario, normalizedParameters: job.normalizedScenario, modelXml: job.input.xml, modelSource: job.input.modelSource, sourceRevisions: job.input.sourceRevisions, appearance: presentation?.appearance || {}, calendarNames: presentation?.calendarNames || {}, progress: job.progress, result: job.result, error: job.error, issues: job.issues, outputPath: job.outputPath, engineVersion: job.engineVersion };
  }
  start(modelPath, input) {
    if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Die lokale Engine benötigt eine Camunda-Laufzeit mit Node.js ab Version 22.');
    if ([...this.jobs.values()].some(job => job.modelPath === modelPath && ['running', 'cancelling'].includes(job.status))) throw new Error('Für dieses Modell läuft bereits eine Simulation.');
    if (typeof input?.xml !== 'string' || !input.scenario || typeof input.scenario !== 'object') throw new Error('Modell und aufgelöste Szenariodaten fehlen.');
    if (modelPath.split(path.sep).includes('fixtures')) throw new Error('Simulieren Sie eine Arbeitskopie außerhalb von fixtures/.');
    const cancel = new SharedArrayBuffer(4);
    const job = { id: crypto.randomUUID(), modelPath, input: structuredClone(input), startedAt: new Date().toISOString(), status: 'running', progress: null, result: null, issues: [], cancel };
    this.jobs.set(job.id, job);
    let worker;
    try { worker = job.worker = new Worker(path.join(__dirname, 'simulation-worker.mjs'), { workerData: { input: job.input, cancel }, resourceLimits: { maxOldGenerationSizeMb: 1024 } }); }
    catch (error) { this.jobs.delete(job.id); throw new Error('Der isolierte Simulationsprozess konnte nicht gestartet werden. ' + error.message); }
    const finish = status => { clearTimeout(job.timer); job.status = status; job.finishedAt = new Date().toISOString(); };
    const recordFailure = () => { try { this.persist(job); } catch (error) { job.error = (job.error || '') + ' Laufdateien konnten nicht gespeichert werden: ' + error.message; } };
    worker.on('message', message => {
      if (!['running', 'cancelling'].includes(job.status)) return;
      if (message.type === 'engine') { job.engineVersion = message.version; return; }
      if (message.type === 'progress') { job.progress = message.progress; return; }
      if (message.type === 'error') { job.error = message.message; job.issues = message.issues; finish(Atomics.load(new Int32Array(cancel), 0) ? 'cancelled' : 'failed'); recordFailure(); return; }
      if (message.type === 'result') {
        job.result = message.result; job.engineVersion = message.engineVersion; job.labels = message.labels; job.nodeTypes = message.nodeTypes; job.normalizedScenario = message.normalizedScenario;
        finish(message.result.cancelled ? 'cancelled' : 'completed');
        try { this.persist(job, message.normalizedScenario); }
        catch (error) { job.error = 'Der Lauf ist beendet, seine Dateien konnten aber nicht vollständig gespeichert werden. ' + error.message; }
      }
    });
    worker.on('error', error => { if (['running', 'cancelling'].includes(job.status)) { job.error = 'Die lokale Simulation ist fehlgeschlagen. ' + error.message; finish('failed'); recordFailure(); } });
    worker.on('exit', () => { if (['running', 'cancelling'].includes(job.status)) { finish(job.status === 'cancelling' ? 'cancelled' : 'failed'); if (job.status === 'failed') job.error = 'Der Simulationsprozess wurde unerwartet beendet.'; recordFailure(); } });
    return this.view(job);
  }
  get(modelPath, id) { const job = this.jobs.get(id); if (!job || job.modelPath !== modelPath) throw new Error('Der Simulationslauf gehört nicht zu diesem Modell.'); return job; }
  storedDirectories(modelPath) {
    const root = path.join(path.dirname(modelPath), '.camundet-runs');
    if (!fs.existsSync(root)) return [];
    if (fs.lstatSync(root).isSymbolicLink()) throw new Error('Das Ergebnisverzeichnis darf kein symbolischer Link sein.');
    return fs.readdirSync(root).filter(name => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(name)).map(name => path.join(root, name)).filter(file => !fs.lstatSync(file).isSymbolicLink() && fs.statSync(file).isDirectory());
  }
  record(directory) {
    const file = path.join(directory, 'run.json');
    if (fs.lstatSync(file).isSymbolicLink()) throw new Error('Die Laufdatei darf kein symbolischer Link sein.');
    const record = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (record.version !== 1 || record.id !== path.basename(directory) || !record.input || !Number.isFinite(Date.parse(record.startedAt))) throw new Error('Die Laufdatei ist ungültig.');
    return record;
  }
  catalog(modelPath) {
    const runs = new Map(), issues = [];
    for (const directory of this.storedDirectories(modelPath)) {
      try {
        const record = this.record(directory);
        if (record.modelPath !== modelPath) continue;
        runs.set(record.id, { id: record.id, scenarioName: record.input.name, scenarioPath: record.scenarioPath, startedAt: record.startedAt, status: record.status, hasResult: fs.existsSync(path.join(directory, 'result.json')) });
      } catch (error) { issues.push(path.basename(directory) + ': ' + error.message); }
    }
    for (const job of this.jobs.values()) if (job.modelPath === modelPath) runs.set(job.id, { id: job.id, scenarioName: job.input.scenario.name, scenarioPath: job.input.scenarioPath, startedAt: job.startedAt, status: job.status, hasResult: Boolean(job.result) });
    const native = nativeRuns.catalog(modelPath);
    for (const run of native.runs) runs.set(run.id, run);
    return { runs: [...runs.values()].sort((a, b) => (Date.parse(b.startedAt) || 0) - (Date.parse(a.startedAt) || 0) || b.id.localeCompare(a.id)), issues: [...issues, ...native.issues] };
  }
  async read(modelPath, id) {
    if (typeof id === 'string' && id.startsWith('lila:')) return nativeRuns.open(modelPath, id);
    const memory = this.jobs.get(id);
    if (memory) return this.view(this.get(modelPath, id));
    const directory = this.storedDirectories(modelPath).find(file => path.basename(file) === id);
    if (!directory) throw new Error('Der Simulationslauf wurde nicht gefunden.');
    const record = this.record(directory);
    if (record.modelPath !== modelPath) throw new Error('Der Simulationslauf gehört nicht zu diesem Modell.');
    const read = name => {
      const file = path.join(directory, name);
      if (fs.lstatSync(file).isSymbolicLink()) throw new Error('Laufdateien dürfen keine symbolischen Links sein.');
      return fs.readFileSync(file, 'utf8');
    };
    const xml = read('model.bpmn');
    const digest = value => crypto.createHash('sha256').update(value).digest('hex');
    if (record.sha256 && (digest(xml) !== record.sha256.model || digest(JSON.stringify(record.input)) !== record.sha256.scenario)) throw new Error('Der gespeicherte Eingabestand wurde nachträglich verändert.');
    let result = null;
    if (fs.existsSync(path.join(directory, 'result.json'))) {
      const text = read('result.json');
      if (record.sha256?.result && digest(text) !== record.sha256.result) throw new Error('Die Ergebnisdatei wurde nachträglich verändert.');
      result = JSON.parse(text);
      const { runResultSchema } = await import('@lila-modeler/engine/result-schema'); runResultSchema.parse(result);
    }
    let nodeTypes = record.nodeTypes;
    if (result && !nodeTypes) { const { describeRun } = await import('./engine-adapter.mjs'); nodeTypes = await describeRun(xml, record.input); }
    return this.view({ ...record, input: { xml, scenario: record.input, scenarioPath: record.scenarioPath, sourceRevisions: record.sourceRevisions, presentation: record.presentation, modelSource: record.modelSource }, labels: record.labels, nodeTypes, result, engineVersion: record.engine?.version, outputPath: directory, progress: null });
  }
  async latest(modelPath) {
    const memory = [...this.jobs.values()].filter(job => job.modelPath === modelPath).at(-1);
    if (memory) return this.view(memory);
    for (const run of this.catalog(modelPath).runs) try { return await this.read(modelPath, run.id); } catch { continue; }
    return null;
  }
  cancel(modelPath, id) {
    const job = this.get(modelPath, id);
    if (job.status === 'running') {
      job.status = 'cancelling'; Atomics.store(new Int32Array(job.cancel), 0, 1);
      job.timer = setTimeout(() => job.worker.terminate(), 2500);
    }
    return this.view(job);
  }
  persist(job, normalizedScenario) {
    const root = path.join(path.dirname(job.modelPath), '.camundet-runs');
    if (fs.existsSync(root) && fs.lstatSync(root).isSymbolicLink()) throw new Error('Das Ergebnisverzeichnis darf kein symbolischer Link sein.');
    fs.mkdirSync(root, { recursive: true, mode: 0o700 });
    const directory = path.join(root, job.id); fs.mkdirSync(directory, { mode: 0o700 });
    const write = (name, contents) => fs.writeFileSync(path.join(directory, name), contents, { flag: 'wx', mode: 0o600 });
    const scenario = { ...job.input.scenario, model: 'model.bpmn' }; delete scenario.extends;
    const digest = value => crypto.createHash('sha256').update(value).digest('hex');
    write('model.bpmn', job.input.xml);
    write('scenario.json', JSON.stringify(scenario, null, 2) + '\n');
    const resultText = job.result ? JSON.stringify(job.result, null, 2) + '\n' : undefined;
    if (resultText) write('result.json', resultText);
    write('run.json', JSON.stringify({ version: 1, id: job.id, engine: { package: '@lila-modeler/engine', version: job.engineVersion || null, node: process.versions.node }, status: job.status, error: job.error, issues: job.issues, startedAt: job.startedAt, finishedAt: job.finishedAt, scenarioPath: job.input.scenarioPath, modelPath: job.modelPath, input: job.input.scenario, normalizedScenario, labels: job.labels, nodeTypes: job.nodeTypes, presentation: job.input.presentation, modelSource: job.input.modelSource, sourceRevisions: job.input.sourceRevisions, sha256: { model: digest(job.input.xml), scenario: digest(JSON.stringify(job.input.scenario)), ...(resultText ? { result: digest(resultText) } : {}) }, options: { log: false } }, null, 2) + '\n');
    job.outputPath = directory;
  }
  dispose() { for (const job of this.jobs.values()) { clearTimeout(job.timer); job.worker?.terminate(); } }
}
module.exports = { SimulationService };
