import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { decodeLilaArchive, encodeLila, processesOf, withProcesses, storedRun } from '@lila-modeler/engine/project';
import { readProjectFolder, writeProjectFolder, writeLilaFile } from '@lila-modeler/engine/project-fs';
import { resolveExtends, parseScenario } from '@lila-modeler/engine/schema';
import { parseBpmn } from '@lila-modeler/engine/bpmn';
import N from './native-runs.cjs';
import R from '../src/results.js';

const clone = value => JSON.parse(JSON.stringify(value));
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const flat = name => typeof name === 'string' && name && name !== '.' && name !== '..' && !/[\\/:\0]/.test(name);
const safeEntry = name => typeof name === 'string' && name && !/[\\:\0]/.test(name) && !name.startsWith('/') && name.split('/').every(flat);
const sidecar = name => name.replace(/\.json$/i, '.camundet.json');

// All destinations are new copies. Neither imports nor exports overwrite an existing project.
function destination(target) {
  target = path.resolve(target);
  if (target.split(path.sep).some(part => part.toLowerCase() === 'fixtures')) throw new Error('Originalreferenzen unter fixtures/ werden nicht überschrieben.');
  if (fs.existsSync(target)) throw new Error('Das Ziel existiert bereits. Wählen Sie einen neuen Datei- oder Ordnernamen.');
  const parent = fs.realpathSync(path.dirname(target));
  if (parent.split(path.sep).some(part => part.toLowerCase() === 'fixtures')) throw new Error('Originalreferenzen unter fixtures/ werden nicht überschrieben.');
  return target;
}
function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, contents, { flag: 'wx', mode: 0o600 });
}
function reader() {
  const snapshots = new Map();
  const read = file => {
    file = path.resolve(file);
    const contents = N.bytes(file);
    const digest = hash(contents);
    if (snapshots.has(file) && snapshots.get(file) !== digest) throw new Error('Eine Quelldatei wurde während des Austauschs geändert. Laden Sie sie erneut.');
    snapshots.set(file, digest); return contents;
  };
  const unchanged = () => { for (const [file, digest] of snapshots) if (hash(N.bytes(file)) !== digest) throw new Error('Eine Quelldatei wurde extern geändert. Der Austausch wurde abgebrochen.'); };
  return { read, unchanged };
}
function rootOf(modelPath) {
  let root = path.dirname(modelPath);
  if (path.basename(path.dirname(root)) === 'processes') root = path.dirname(path.dirname(root));
  return fs.existsSync(path.join(root, 'lila-project.json')) ? root : null;
}
function processFolder(document, process) { return document.process ? 'processes/' + process.slug + '/' : ''; }
function inspect(document, folder) {
  return { folder, name: document.name, problems: document.problems || [], processes: processesOf(document).map(process => {
    const prefix = processFolder(document, process);
    return { name: process.name, modelPath: path.join(folder, prefix, 'model.bpmn'), scenarios: Object.keys(process.scenarios).map(name => path.join(folder, prefix, name)), runs: process.runs.length };
  }) };
}
function resolve(process, entry) {
  const root = '/lila/';
  const raw = resolveExtends(root + entry, file => {
    if (path.posix.dirname(file) !== '/lila' || !Object.hasOwn(process.scenarios, path.posix.basename(file))) throw new Error('Die Szenariobasis fehlt im Projekt: ' + file);
    return process.scenarios[path.posix.basename(file)];
  });
  const value = { ...raw, model: 'model.bpmn' };
  const parsed = parseScenario(value);
  return parsed.success ? parsed.data : value;
}
function parametersMatch(a, b) {
  const normalize = value => { const parsed = parseScenario({ ...value, model: 'model.bpmn' }); return parsed.success ? parsed.data : { ...value, model: 'model.bpmn' }; };
  return R.equal(normalize(a), normalize(b));
}
function revisions(process) {
  let modelRevision = process.model.revision;
  const scenarioRevisions = { ...process.scenarioRevisions };
  for (const run of process.runs) {
    if (run.inputs.modelRevision === modelRevision && !R.modelEqual(run.inputs.xml, process.model.xml)) modelRevision++;
    const entry = run.scenarioName;
    if (Object.hasOwn(process.scenarios, entry) && run.inputs.scenarioRevision === (scenarioRevisions[entry] || 0)) {
      try { if (!parametersMatch(run.inputs.scenario, resolve(process, entry))) scenarioRevisions[entry] = (scenarioRevisions[entry] || 0) + 1; }
      catch { scenarioRevisions[entry] = (scenarioRevisions[entry] || 0) + 1; }
    }
  }
  return { ...process, model: { ...process.model, name: 'model.bpmn', revision: modelRevision }, scenarioRevisions };
}
export class ExchangeService {
  constructor(simulations) { this.simulations = simulations; }
  parametersEqual({ current, expected }) { return { equal: parametersMatch(current, expected) }; }
  async loose(modelPath, scenarioPaths, sources) {
    const folder = path.dirname(modelPath), xml = sources.read(modelPath).toString();
    const scenarios = {}, files = new Map(), entries = new Map(), preserved = { entries: {}, objects: {}, slugs: [] };
    const readScenario = file => JSON.parse(sources.read(file));
    const add = file => {
      file = path.resolve(file);
      if (files.has(file)) return;
      const raw = readScenario(file), base = raw.extends;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Die Szenariodatei enthält kein JSON-Objekt: ' + file);
      const entry = path.basename(file).replace(/(?:\.scenario)?\.json$/i, '.scenario.json');
      if (!flat(entry) || entries.has(entry)) throw new Error('Szenariodateinamen sind nach der Bündelung nicht eindeutig: ' + entry);
      files.set(file, raw); entries.set(entry, file);
      if (typeof base === 'string') add(path.resolve(path.dirname(file), base));
    };
    const candidates = [...new Set([...(scenarioPaths || []), ...fs.readdirSync(folder).filter(name => name.endsWith('.scenario.json')).map(name => path.join(folder, name))])];
    for (const file of candidates) {
      const effective = resolveExtends(file, readScenario);
      if (!effective.model || path.resolve(effective.model) === modelPath) add(file);
    }
    for (const [entry, file] of entries) {
      const raw = clone(files.get(file));
      if (typeof raw.model === 'string') raw.model = 'model.bpmn';
      if (typeof raw.extends === 'string') raw.extends = [...entries].find(([, source]) => source === path.resolve(path.dirname(file), raw.extends))?.[0];
      scenarios[entry] = raw;
      if (fs.existsSync(sidecar(file))) {
        const bytes = sources.read(sidecar(file));
        const metadata = JSON.parse(bytes); metadata.scenario = entry;
        preserved.entries[sidecar(entry)] = Buffer.from(json(metadata));
      }
    }
    const { ir } = await parseBpmn(xml, { scenarios: Object.values(scenarios) });
    for (const [entry, bytes] of Object.entries(preserved.entries)) if (entry.endsWith('.camundet.json')) {
      const metadata = JSON.parse(Buffer.from(bytes).toString()); metadata.modelId = ir.id;
      preserved.entries[entry] = Buffer.from(json(metadata));
    }
    return { document: { version: 1, id: crypto.randomUUID(), name: path.basename(modelPath, '.bpmn'), model: { id: ir.id, name: 'model.bpmn', xml, revision: 1 }, scenarios, scenarioRevisions: Object.fromEntries(Object.keys(scenarios).map(name => [name, 1])), runs: [] }, preserved };
  }
  async collect(modelPath, scenarioPaths) {
    modelPath = fs.realpathSync(modelPath);
    const sources = reader(), root = path.basename(modelPath) === 'model.bpmn' ? rootOf(modelPath) : null;
    let data;
    if (root && path.basename(modelPath) === 'model.bpmn') {
      const { document } = await readProjectFolder(root);
      const preserved = { entries: {}, objects: {}, slugs: [], models: {} };
      const indexFile = path.join(root, N.metadataFile);
      const index = fs.existsSync(indexFile) ? JSON.parse(sources.read(indexFile)) : {};
      const known = new Set(['lila-project.json']); sources.read(path.join(root, 'lila-project.json'));
      for (const process of processesOf(document)) {
        const prefix = processFolder(document, process), folder = path.join(root, prefix);
        preserved.slugs.push(process.slug); preserved.models[process.slug] = process.model.id;
        const currentXml = sources.read(path.join(folder, 'model.bpmn')).toString();
        if (currentXml !== process.model.xml) throw new Error('Das BPMN-Modell wurde während des Lesens geändert. Laden Sie es erneut.');
        known.add(prefix + 'model.bpmn');
        for (const [entry, raw] of Object.entries(process.scenarios)) {
          if (!R.equal(JSON.parse(sources.read(path.join(folder, entry))), raw)) throw new Error('Ein Szenario wurde während des Lesens geändert.');
          known.add(prefix + entry);
          if (fs.existsSync(path.join(folder, sidecar(entry)))) {
            const metadata = JSON.parse(sources.read(path.join(folder, sidecar(entry)))); metadata.modelId = process.model.id;
            preserved.entries[prefix + sidecar(entry)] = Buffer.from(json(metadata));
          }
        }
        for (const run of process.runs) known.add(prefix + 'runs/' + run.id + '.result.json');
      }
      for (const entry of [...(index.preserved || []), ...(document.problems || []).map(problem => problem.file)]) {
        if (!safeEntry(entry) || known.has(entry) || Object.hasOwn(preserved.entries, entry)) continue;
        const file = path.join(root, entry);
        if (fs.existsSync(file)) {
          if (!fs.realpathSync(file).startsWith(fs.realpathSync(root) + path.sep)) throw new Error('Eine Zusatzdatei verweist aus dem Projektordner heraus.');
          preserved.entries[entry] = sources.read(file);
        }
      }
      data = { document, preserved, rootMetadata: index };
    } else data = await this.loose(modelPath, scenarioPaths, sources);
    let document = data.document;
    const processes = [];
    for (const process of processesOf(document)) {
      const prefix = processFolder(document, process);
      const actualModel = root ? path.join(root, prefix, 'model.bpmn') : modelPath;
      const runs = [...process.runs], infoPath = prefix + N.metadataFile;
      const infoFile = path.join(path.dirname(actualModel), N.metadataFile);
      const metadata = fs.existsSync(infoFile) ? JSON.parse(sources.read(infoFile)) : {};
      const runInfo = { ...metadata.runInfo };
      if (this.simulations) for (const item of this.simulations.catalog(actualModel).runs.filter(run => !run.id.startsWith('lila:'))) {
        const view = await this.simulations.read(actualModel, item.id);
        if (!view.result) continue;
        const run = await this.stored(view);
        const existing = runs.find(saved => saved.id === run.id);
        if (existing && !R.equal(existing, run)) throw new Error('Zwei unterschiedliche Ergebnisse verwenden dieselbe Lauf-ID.');
        if (!existing) runs.push(run);
        runInfo[run.id] = { startedAt: view.startedAt, finishedAt: view.finishedAt, engineVersion: view.engineVersion, appearance: view.appearance, calendarNames: view.calendarNames };
      }
      data.preserved.entries[infoPath] = Buffer.from(json({ ...metadata, version: 1, modelId: process.model.id, runInfo }));
      processes.push(revisions({ ...process, runs }));
    }
    document = withProcesses(document, processes);
    if (document.process && data.rootMetadata) data.preserved.entries[N.metadataFile] = Buffer.from(json(data.rootMetadata));
    sources.unchanged();
    return { ...data, document, sources };
  }
  async stored(view) {
    if (!view?.result) throw new Error('Dieser Lauf enthält kein auswertbares Ergebnis.');
    if (view.nativeId) return N.validate(JSON.parse(N.read(view.outputPath)));
    const scenario = clone(view.parameters); scenario.model = 'model.bpmn'; delete scenario.extends;
    const run = storedRun({ id: view.nativeId || view.id, scenarioName: path.basename(view.scenarioPath || 'as-is.scenario.json'), result: view.result, xml: view.modelXml, scenario, modelRevision: 1, scenarioRevision: 1 });
    await N.validate(run); return run;
  }
  async importProject({ source, target, scenarioPaths }) {
    target = destination(target);
    let data;
    if (/\.lila$/i.test(source)) {
      const bytes = fs.readFileSync(fs.realpathSync(source));
      if (bytes.length > 64 * 1024 * 1024) throw new Error('Das Projekt ist für diesen Import zu groß (maximal 64 MiB).');
      const original = hash(bytes);
      data = decodeLilaArchive(bytes);
      data.sources = { unchanged: () => { if (hash(fs.readFileSync(source)) !== original) throw new Error('Das Lila-Projekt wurde extern geändert. Importieren Sie es erneut.'); } };
    } else {
      if (!/\.bpmn$/i.test(source) && path.basename(source) !== 'lila-project.json') throw new Error('Wählen Sie eine .lila-Datei, eine BPMN-Datei oder lila-project.json. Szenarien öffnen Sie über die vorhandene Szenarioauswahl.');
      let model = source;
      if (path.basename(source) === 'lila-project.json') {
        const manifest = JSON.parse(N.read(source));
        const slug = manifest.processes?.[0]?.slug;
        if (manifest.version === 2 && (!flat(slug) || !/^[a-z0-9-]+$/.test(slug))) throw new Error('Die Projektbeschreibung enthält keinen gültigen Prozessordner.');
        model = manifest.version === 2 ? path.join(path.dirname(source), 'processes', slug, 'model.bpmn') : path.join(path.dirname(source), 'model.bpmn');
      }
      data = await this.collect(model, scenarioPaths);
    }
    const document = await this.folder(target, data);
    return inspect(document, target);
  }
  async folder(target, data) {
    // Round-trip through the official codec before creating any destination file.
    const encoded = encodeLila(data.document, data.preserved);
    const checked = decodeLilaArchive(encoded);
    for (const entry of Object.keys(checked.preserved.entries)) if (!safeEntry(entry)) throw new Error('Das Projekt enthält einen unsicheren Dateipfad.');
    data.sources?.unchanged();
    fs.mkdirSync(target, { mode: 0o700 });
    try {
      await writeProjectFolder(target, checked.document, { saveAs: true });
      for (const [entry, bytes] of Object.entries(checked.preserved.entries)) write(path.join(target, entry), bytes);
      const processes = processesOf(checked.document), issues = [], nodeIds = new Map();
      for (const process of processes) {
        try { const { ir } = await parseBpmn(process.model.xml); nodeIds.set(process.slug, new Set(Object.keys(ir.nodes))); }
        catch { nodeIds.set(process.slug, new Set()); }
      }
      for (const [entry, bytes] of Object.entries(checked.preserved.entries)) {
        if (!entry.endsWith('.camundet.json') && path.posix.basename(entry) !== N.metadataFile) continue;
        let metadata;
        try { metadata = JSON.parse(Buffer.from(bytes).toString()); } catch { continue; }
        const filename = metadata.scenario ? sidecar(metadata.scenario) : N.metadataFile;
        if (!flat(filename)) continue;
        if (processes.some(process => entry === processFolder(checked.document, process) + filename)) continue;
        const taskIds = Object.keys(metadata.materialized || {});
        const candidates = processes.filter(process => (metadata.scenario ? Object.hasOwn(process.scenarios, metadata.scenario) : process.runs.some(run => Object.hasOwn(metadata.runInfo || {}, run.id))) &&
          (metadata.modelId ? metadata.modelId === process.model.id : Object.hasOwn(metadata.scopes || {}, process.model.id) || (taskIds.length > 0 && taskIds.every(id => nodeIds.get(process.slug).has(id))) || process.runs.some(run => Object.hasOwn(metadata.runInfo || {}, run.id))));
        if (candidates.length === 1) {
          const file = path.join(target, processFolder(checked.document, candidates[0]), filename);
          if (!fs.existsSync(file)) write(file, bytes);
        } else if (candidates.length > 1) issues.push({ file: entry, message: 'CaMundet-Einstellungen sind mehreren Prozessen zugeordnet. Ordnen Sie die erhaltene Zusatzdatei im Projektordner dem gewünschten Prozess zu.' });
        else if (metadata.scenario && processes.some(process => Object.hasOwn(process.scenarios, metadata.scenario))) issues.push({ file: entry, message: 'CaMundet-Einstellungen konnten keinem Prozess zugeordnet werden. Die Zusatzdatei bleibt erhalten; prüfen Sie ihre Zuordnung im Projektordner.' });
      }
      const indexFile = path.join(target, N.metadataFile);
      const metadata = fs.existsSync(indexFile) ? JSON.parse(N.read(indexFile)) : {};
      fs.writeFileSync(indexFile, json({ ...metadata, version: 1, preserved: Object.keys(checked.preserved.entries).filter(entry => entry !== N.metadataFile) }), { mode: 0o600 });
      return { ...checked.document, problems: [...(checked.document.problems || []), ...issues] };
    } catch (error) { throw new Error('Der Import wurde nicht vollständig abgeschlossen. Der neue Ordner bleibt zur Prüfung erhalten: ' + target + '. ' + error.message); }
  }
  async exportProject({ modelPath, scenarioPaths, target, format }) {
    target = destination(target);
    const data = await this.collect(modelPath, scenarioPaths);
    if (format === 'folder') await this.folder(target, data);
    else {
      if (!/\.lila$/i.test(target)) throw new Error('Ein Lila-Projekt benötigt die Dateiendung .lila.');
      await writeLilaFile(target, data.document, { saveAs: true, preserved: data.preserved, beforeWrite: async () => { destination(target); data.sources.unchanged(); } });
    }
    return { ...inspect(data.document, format === 'folder' ? target : path.dirname(target)), target };
  }
  async exportResult({ modelPath, id, target }) {
    target = destination(target);
    const run = await this.stored(await this.simulations.read(modelPath, id));
    write(target, json(run)); return { target };
  }
  async importResult({ modelPath, source }) {
    const run = await N.validate(JSON.parse(N.read(source)));
    if (!flat(run.id) || !flat(run.scenarioName)) throw new Error('Das Ergebnis verwendet einen ungültigen Datei- oder Szenarionamen.');
    const { ir } = await parseBpmn(N.read(modelPath), { scenarios: [run.inputs.scenario] });
    const previous = await parseBpmn(run.inputs.xml, { scenarios: [run.inputs.scenario] });
    if (ir.id !== previous.ir.id) throw new Error('Das Ergebnis gehört zu einem anderen BPMN-Prozess. Importieren Sie stattdessen das vollständige Projekt.');
    const directory = path.join(path.dirname(modelPath), 'runs');
    if (directory.split(path.sep).some(part => part.toLowerCase() === 'fixtures')) throw new Error('Originalreferenzen unter fixtures/ werden nicht überschrieben.');
    if (fs.existsSync(directory) && fs.lstatSync(directory).isSymbolicLink()) throw new Error('Das Ergebnisverzeichnis darf kein symbolischer Link sein.');
    const file = path.join(directory, run.id + '.result.json');
    if (fs.existsSync(file)) {
      if (!R.equal(JSON.parse(N.read(file)), run)) throw new Error('Die Lauf-ID ist bereits mit einem anderen Ergebnis vorhanden.');
      return { id: 'lila:' + path.basename(file), target: file };
    }
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 }); destination(file);
    write(file, json(run)); return { id: 'lila:' + path.basename(file), target: file };
  }
}
