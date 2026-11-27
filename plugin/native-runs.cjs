'use strict';
const fs = require('node:fs');
const path = require('node:path');
const metadataFile = '.camundet-exchange.json';
const bytes = file => {
  if (fs.lstatSync(file).isSymbolicLink()) throw new Error('Austauschdateien dürfen keine symbolischen Links sein.');
  return fs.readFileSync(file);
};
const read = file => bytes(file).toString('utf8');
function info(modelPath) {
  const file = path.join(path.dirname(modelPath), metadataFile);
  return fs.existsSync(file) ? JSON.parse(read(file)).runInfo || {} : {};
}
function catalog(modelPath) {
  const directory = path.join(path.dirname(modelPath), 'runs'), runs = [], issues = [];
  if (!fs.existsSync(directory)) return { runs, issues };
  if (fs.lstatSync(directory).isSymbolicLink()) return { runs, issues: ['Das native Ergebnisverzeichnis darf kein symbolischer Link sein.'] };
  for (const name of fs.readdirSync(directory).filter(name => name.endsWith('.result.json'))) {
    try {
      const run = JSON.parse(read(path.join(directory, name)));
      if (typeof run.id !== 'string' || !run.inputs || !run.result) throw new Error('Kein gespeicherter Lila-Lauf mit Eingabestand.');
      const metadata = info(modelPath)[run.id];
      runs.push({ id: 'lila:' + name, scenarioName: run.inputs.scenario?.name || run.scenarioName, scenarioPath: path.join(path.dirname(modelPath), run.scenarioName), startedAt: metadata?.startedAt || null, status: run.result.cancelled ? 'cancelled' : 'completed', hasResult: true });
    } catch (error) { issues.push(name + ': ' + error.message); }
  }
  return { runs, issues };
}
async function validate(run) {
  const { runProblem } = await import('@lila-modeler/engine/project');
  const error = runProblem(run);
  if (error) throw new Error('Das Ergebnis ist nicht mit dem gespeicherten Lila-Format kompatibel: ' + error.message);
  if ([run.id, run.scenarioName].some(name => typeof name !== 'string' || !name || /[\\/:\0]/.test(name) || ['.', '..', '__proto__', 'constructor', 'prototype'].includes(name))) throw new Error('Das Ergebnis verwendet einen ungültigen Lauf- oder Szenarionamen.');
  return run;
}
async function open(modelPath, id) {
  if (!catalog(modelPath).runs.some(run => run.id === id)) throw new Error('Der native Simulationslauf wurde nicht gefunden.');
  const file = path.join(path.dirname(modelPath), 'runs', id.slice(5));
  const run = await validate(JSON.parse(read(file)));
  const { parseBpmn } = await import('@lila-modeler/engine/bpmn');
  const { ir } = await parseBpmn(run.inputs.xml, { scenarios: [run.inputs.scenario] });
  const metadata = info(modelPath)[run.id] || {};
  return { id, nativeId: run.id, status: run.result.cancelled ? 'cancelled' : 'completed', result: run.result, parameters: run.inputs.scenario,
    modelXml: run.inputs.xml, scenarioName: run.inputs.scenario.name || run.scenarioName, scenarioPath: path.join(path.dirname(modelPath), run.scenarioName),
    startedAt: metadata.startedAt || null, finishedAt: metadata.finishedAt || null, engineVersion: metadata.engineVersion || null,
    appearance: metadata.appearance || {}, calendarNames: metadata.calendarNames || {}, outputPath: file,
    labels: { elements: Object.fromEntries(Object.entries(ir.nodes).map(([id, node]) => [id, node.name || id])), resources: Object.fromEntries(Object.entries(run.inputs.scenario.resources || {}).map(([id, resource]) => [id, resource.name || id])) },
    nodeTypes: Object.fromEntries(Object.entries(ir.nodes).map(([id, node]) => [id, node.type])) };
}
module.exports = { catalog, open, validate, read, bytes, metadataFile };
