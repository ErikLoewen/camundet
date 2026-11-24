'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ProjectStore } = require('../src/project.js');

test('hierarchy round-trip preserves native inheritance and external edits', async () => {
  const bo = (type, id, parent) => ({ id, $parent: parent, $instanceOf: name => name === 'bpmn:' + type });
  const process = bo('Process', 'Process_Main');
  const laneSet = bo('LaneSet', 'Lanes', process);
  const lane = bo('Lane', 'Lane_A', laneSet);
  const tasks = [ 'Task_A', 'Task_B', 'Task_C' ].map(id => bo('Task', id, process));
  lane.flowNodeRef = [ tasks[0] ];
  const elements = [ process, lane, ...tasks ].map(businessObject => ({ id: businessObject.id, businessObject }));
  const base = { version: 1, name: 'Basis', resources: { team: { name: 'Team', type: 'role', capacity: 3, costPerHour: 5 } }, elements: { Task_B: { fixedCost: 2 } } };
  const child = { version: 1, name: 'Variante', extends: 'base.scenario.json', vendorData: { keep: true } };
  const files = new Map([ [ '/work/base.scenario.json', JSON.stringify(base) ], [ '/work/main.scenario.json', JSON.stringify(child) ] ]);
  const store = new ProjectStore(() => {});
  store.io = {
    async readFile(path) {
      if (!files.has(path)) throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
      return { contents: files.get(path) };
    },
    async writeFile(path, { contents }) { files.set(path, contents); }
  };
  store.attach({ on() {}, get: () => ({ getAll: () => elements }) });
  await store.load('/work/main.scenario.json');
  store.setBinding('Process_Main', 'resources', 'own', { items: [ { ref: 'team', quantity: 2 } ] });
  store.setBinding('Process_Main', 'processingTime', 'own', { type: 'constant', value: 120 });
  store.setBinding('Process_Main', 'fixedCost', 'own', 2);
  store.setBinding('Lane_A', 'fixedCost', 'own', 3);
  store.setBinding('Task_A', 'fixedCost', 'own', 9);
  store.setBinding('Lane_A', 'fixedCost', 'own', 4);
  assert.equal(store.resolved('Task_A', 'fixedCost').value, 9);
  store.setMode('Task_A', 'fixedCost', 'inherit');
  assert.equal(store.resolved('Task_A', 'fixedCost').value, 4);
  assert.equal(store.resolved('Task_C', 'fixedCost').source, 'Process_Main');
  store.setResource('team', 'costPerHour', 12);
  store.setVisual('team', 'color', '#2563eb');
  await store.save();
  assert.equal(store.isDirty(), false);
  const raw = JSON.parse(files.get('/work/main.scenario.json'));
  assert.deepEqual(raw.resources.team, { costPerHour: 12 });
  assert.equal(raw.elements.Task_B.fixedCost, undefined);
  assert.equal(raw.elements.Task_A.fixedCost, 4);
  assert.equal(raw.elements.Task_C.fixedCost, 2);
  assert.equal(raw.elements.Lane_A, undefined);
  assert.equal(raw.elements.Process_Main, undefined);
  assert.deepEqual(raw.vendorData, child.vendorData);
  await store.load('/work/main.scenario.json');
  assert.equal(store.mode('Task_A', 'fixedCost'), 'inherit');
  assert.equal(store.resolved('Task_A', 'fixedCost').source, 'Lane_A');
  assert.equal(store.visual('team').color, '#2563eb');
  base.resources.team.capacity = 4;
  base.elements.Task_B.fixedCost = 5;
  files.set('/work/base.scenario.json', JSON.stringify(base));
  await store.checkExternal();
  assert.equal(store.resources.team.capacity, 4);
  assert.equal(store.resolved('Task_B', 'fixedCost').value, 5);
  assert.equal(store.resolved('Task_B', 'fixedCost').source, 'Task_B');
  store.setBinding('Task_C', 'fixedCost', 'own', 7);
  const external = JSON.parse(files.get('/work/main.scenario.json'));
  external.elements.Task_B.fixedCost = 11;
  files.set('/work/main.scenario.json', JSON.stringify(external));
  await store.save();
  assert.equal(JSON.parse(files.get('/work/main.scenario.json')).elements.Task_B.fixedCost, 11);
  assert.match(store.message, /außerhalb/);
  assert.equal(store.isDirty(), true);
});
