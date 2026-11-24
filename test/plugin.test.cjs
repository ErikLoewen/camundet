'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('native provider adds a read-only group without changing BPMN or existing groups', () => {
  const context = { window: { plugins: [] } };
  vm.runInNewContext(fs.readFileSync('plugin/client.js', 'utf8'), context);
  const registration = context.window.plugins[0];
  assert.equal(registration.type, 'bpmn.modeler.additionalModules');
  const Provider = registration.plugin.lilaSimulationPropertiesProvider[1];
  let provider;
  new Provider({ registerProvider(priority, instance) {
    assert.equal(priority, 500);
    provider = instance;
  } });
  const element = {
    id: 'Task_TomarPedido',
    businessObject: { $instanceOf: type => type === 'bpmn:BaseElement' }
  };
  const before = JSON.stringify(element);
  const groups = [ { id: 'general' } ];
  const result = provider.getGroups(element)(groups);
  assert.equal(groups.length, 1);
  assert.equal(result[0], groups[0]);
  assert.equal(result[1].label, 'Simulation');
  assert.match(result[1].entries[0].component({ element }), /Task_TomarPedido/);
  assert.equal(result[1].entries[0].component({ element }),
    'Lila-Szenarioformat: Version 1. BPMN-ID: Task_TomarPedido.');
  assert.equal(result[1].entries[0].isEdited(), false);
  assert.equal(JSON.stringify(element), before);
  assert.equal(provider.getGroups(null)(groups), groups);
  assert.equal(provider.getGroups({})(groups), groups);
  assert.equal(provider.getGroups({ ...element, labelTarget: element })(groups), groups);
});
