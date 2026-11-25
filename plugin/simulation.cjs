'use strict';
const { Worker } = require('node:worker_threads');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

class SimulationService {
  constructor() { this.jobs = new Map(); }
  view(job) {
    return { id: job.id, status: job.status, startedAt: job.startedAt, finishedAt: job.finishedAt, scenarioName: job.input.scenario.name, scenarioPath: job.input.scenarioPath, currency: job.input.scenario.run?.currency, labels: job.labels, progress: job.progress, result: job.result, error: job.error, issues: job.issues, outputPath: job.outputPath, engineVersion: job.engineVersion };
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
        job.result = message.result; job.engineVersion = message.engineVersion; job.labels = message.labels;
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
  async latest(modelPath) {
    const memory = [...this.jobs.values()].filter(job => job.modelPath === modelPath).at(-1);
    if (memory) return this.view(memory);
    const root = path.join(path.dirname(modelPath), '.camundet-runs');
    if (!fs.existsSync(root) || fs.lstatSync(root).isSymbolicLink()) return null;
    const { runResultSchema } = await import('@lila-modeler/engine/result-schema');
    const directories = fs.readdirSync(root).filter(name => /^[0-9a-f-]{36}$/.test(name)).map(name => path.join(root, name)).filter(file => !fs.lstatSync(file).isSymbolicLink() && fs.statSync(file).isDirectory()).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    for (const directory of directories) {
      try {
        const record = JSON.parse(fs.readFileSync(path.join(directory, 'run.json'), 'utf8'));
        if (record.modelPath !== modelPath || !['completed', 'cancelled', 'failed'].includes(record.status)) continue;
        let result = null;
        if (fs.existsSync(path.join(directory, 'result.json'))) { result = JSON.parse(fs.readFileSync(path.join(directory, 'result.json'), 'utf8')); runResultSchema.parse(result); }
        return { id: record.id, status: record.status, startedAt: record.startedAt, finishedAt: record.finishedAt, scenarioName: record.input.name, scenarioPath: record.scenarioPath, currency: record.input.run?.currency, labels: record.labels, result, error: record.error, issues: record.issues, outputPath: directory, engineVersion: record.engine.version, progress: null };
      } catch { continue; }
    }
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
    if (job.result) write('result.json', JSON.stringify(job.result, null, 2) + '\n');
    write('run.json', JSON.stringify({ version: 1, id: job.id, engine: { package: '@lila-modeler/engine', version: job.engineVersion || null, node: process.versions.node }, status: job.status, error: job.error, issues: job.issues, startedAt: job.startedAt, finishedAt: job.finishedAt, scenarioPath: job.input.scenarioPath, modelPath: job.modelPath, input: job.input.scenario, normalizedScenario, labels: job.labels, sourceRevisions: job.input.sourceRevisions, sha256: { model: digest(job.input.xml), scenario: digest(JSON.stringify(job.input.scenario)) }, options: { log: false } }, null, 2) + '\n');
    job.outputPath = directory;
  }
  dispose() { for (const job of this.jobs.values()) { clearTimeout(job.timer); job.worker?.terminate(); } }
}
module.exports = { SimulationService };
