'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { SimulationService } = require('../plugin/simulation.cjs');
const R = require('../src/results.js');
const C = require('../src/comparison.js');

test('local worker matches the unchanged official engine and supports cancellation', { timeout: 60000 }, async t => {
  const { simulate } = await import('@lila-modeler/engine');
  const { loadValidatedModel, resolveScenarioArgument, resultWithBoundaryWarnings } = await import('@lila-modeler/engine/cli-shared');
  const { validateScenario } = await import('@lila-modeler/engine/schema');
  const scenario = resolveScenarioArgument(path.resolve('fixtures/as-is.scenario.json'), undefined).scenario;
  const model = await loadValidatedModel(path.resolve('fixtures/model.bpmn'), 'en', { scenarios: [scenario] });
  const problems = validateScenario(scenario, model.ir, { elsewhere: model.elsewhere });
  assert.equal(problems.filter(issue => issue.severity === 'error').length, 0);
  const expected = resultWithBoundaryWarnings(simulate(model.ir, scenario, { log: false, locale: 'en' }), model.validation, problems);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'camundet-engine-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const modelPath = path.join(directory, 'model.bpmn');
  const xml = fs.readFileSync('fixtures/model.bpmn', 'utf8'); fs.writeFileSync(modelPath, xml);
  const service = new SimulationService();
  const input = { xml, scenario, scenarioPath: path.resolve('fixtures/as-is.scenario.json') };
  let ticks = 0; const interval = setInterval(() => ticks++, 10);
  const wait = async id => { for (let i = 0; i < 2000; i++) { const job = service.view(service.get(modelPath, id)); if (!['running', 'cancelling'].includes(job.status)) return job; await new Promise(resolve => setTimeout(resolve, 10)); } throw Error('Worker timeout'); };
  try {
    const started = service.start(modelPath, input);
    assert.throws(() => service.start(modelPath, input), /bereits/);
    const actual = await wait(started.id);
    assert.equal(actual.status, 'completed', actual.error);
    assert.deepEqual(actual.result, expected);
    assert.ok(ticks > 1, 'Parent event loop stays responsive');
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(actual.outputPath, 'result.json'))), expected);
    const record = JSON.parse(fs.readFileSync(path.join(actual.outputPath, 'run.json')));
    assert.equal(record.engine.version, '1.0.1');
    assert.equal(record.input.run.seed, 42);
    const restored = await new SimulationService().latest(modelPath);
    assert.deepEqual(restored.result, expected);
    assert.equal(restored.id, actual.id);
    const resultBeforeAnalysis = JSON.stringify(actual.result);
    assert.ok(C.completed(restored));
    for (const metric of C.processRows(restored, restored)) assert.equal(metric.absolute, 0);
    for (const task of C.taskRows(restored, restored, 'frequency')) assert.equal(task.absolute, 0);
    for (const resource of C.resourceRows(restored, restored)) assert.equal(resource.absolute, 0);
    assert.equal(JSON.stringify(actual.result), resultBeforeAnalysis);
    const rows = R.tasks(restored);
    assert.equal(rows.length, Object.values(model.ir.nodes).filter(node => node.type === 'task').length);
    for (const task of rows) {
      assert.equal(task.processing, expected.elements[task.id].processing.mean);
      assert.equal(task.waiting, expected.elements[task.id].resourceWait.mean + expected.elements[task.id].offHoursWait.mean);
      assert.equal(task.cost, expected.elements[task.id].fixedCostTotal);
    }
    assert.equal(service.catalog(modelPath).runs[0].id, actual.id);
    const legacy = { ...record }; delete legacy.nodeTypes;
    fs.writeFileSync(path.join(actual.outputPath, 'run.json'), JSON.stringify(legacy));
    const old = await new SimulationService().read(modelPath, actual.id);
    assert.equal(R.tasks(old).length, rows.length, 'A07 runs retain task mapping');
    const long = structuredClone(input); long.scenario.run.replications = 1000;
    const cancelled = service.start(modelPath, long); service.cancel(modelPath, cancelled.id);
    const stopped = await wait(cancelled.id);
    assert.equal(stopped.status, 'cancelled');
    if (stopped.result) assert.equal(stopped.result.cancelled, true);
    if (stopped.result) for (const task of R.tasks(stopped)) if (task.completed === 0) { assert.equal(task.processing, null); assert.equal(R.color(task.processing, R.scale(R.tasks(stopped), 'processing')), null); }
    console.log('Official reference:', JSON.stringify({ completed: actual.result.process.completed, inFlight: actual.result.process.inFlight, replications: actual.result.replications.count, responsiveTicks: ticks }));
  } finally { clearInterval(interval); service.dispose(); }
});
