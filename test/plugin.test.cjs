'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/timing.js');

test('Lila timing edits preserve scenario data, units and inheritance on reload', async () => {
  const base = { version: 1, name: 'Basis', elements: { Task_A: { processingTime: { type: 'triangular', min: 60, mode: 120, max: 300 }, fixedCost: 2 } }, resources: { team: { capacity: 3 } } };
  const child = { version: 1, name: 'Variante', extends: 'base.scenario.json', custom: { keep: true } };
  const files = new Map([ [ '/work/base.scenario.json', JSON.stringify(base) ], [ '/work/model.scenario.json', JSON.stringify(child) ] ]);
  const store = new T.ScenarioStore(() => {});
  store.io = {
    async readFile(path) {
      if (!files.has(path)) throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
      return { contents: files.get(path) };
    },
    async writeFile(path, { contents }) { files.set(path, contents); }
  };
  await store.load('/work/model.scenario.json');
  assert.equal(store.distribution('Task_A').mode, 120);
  store.displayUnits.set('Task_A', 'min');
  assert.equal(T.convert(store.distribution('Task_A'), 1 / T.units.min).mode, 2);
  store.edit('Task_A', { type: 'constant' });
  await store.save();
  assert.equal(files.get('/work/model.scenario.json'), JSON.stringify(child));
  store.edit('Task_A', { type: 'constant', value: 180 });
  await store.save();
  assert.equal(store.drafts.size, 0);
  await store.load('/work/model.scenario.json');
  assert.deepEqual(store.distribution('Task_A'), { type: 'constant', value: 180 });
  assert.equal(store.effective.elements.Task_A.fixedCost, 2);
  assert.deepEqual(store.raw.custom, child.custom);
  assert.equal(files.get('/work/base.scenario.json'), JSON.stringify(base));
  assert.equal(store.raw.elements.Task_A.processingTime.min, null);
  store.edit('Task_A', undefined);
  await store.save();
  await store.load('/work/model.scenario.json');
  assert.equal(store.distribution('Task_A'), undefined);
  assert.equal(store.raw.elements.Task_A.processingTime, null);
});
