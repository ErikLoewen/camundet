'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/comparison.js');

test('comparison arithmetic handles zero, missing values and metric direction', () => {
  assert.equal(C.delta(0, 5).relative, null);
  assert.equal(C.delta(0, 5).reason, 'zero');
  assert.equal(C.delta(0, 0).relative, null);
  assert.equal(C.delta(0, 0).unchanged, true);
  assert.equal(C.delta(undefined, 0).absolute, null);
  assert.equal(C.delta(10, 8).absolute, -2);
  assert.equal(C.delta(10, 8).relative, -0.2);
  assert.equal(C.evaluate(C.delta(10, 8), { direction: 'lower' }, { restricted: false, cohort: false }), 'improved');
  assert.equal(C.evaluate(C.delta(10, 8), { direction: 'context' }, { restricted: false, cohort: false }), 'neutral');
  assert.equal(C.evaluate(C.delta(10, 8), { direction: 'lower' }, { restricted: true, cohort: false }), 'neutral');
  assert.equal(C.delta(Number.MAX_VALUE, -Number.MAX_VALUE).reason, 'range');
  assert.equal(C.color(0, { max: 10 }), '#eef0f4');
  assert.equal(C.currencyMatches({ currency: 'EUR' }, { currency: 'USD' }), false);
  assert.equal(C.currencyMatches({}, {}), false);
  const R = require('../src/results.js');
  assert.equal(R.money(12.5), '12,5 EUR');
  assert.match(R.display.money(12.5), /12,50.*€/);
  assert.match(R.display.money(12.5, 'USD'), /12,50.*\$/);
  assert.equal(C.taskState({ nodeTypes: {} }, { nodeTypes: { New: 'task' } }, 'New'), 'added');
  assert.equal(C.taskState({ nodeTypes: { Old: 'task' } }, { nodeTypes: {} }, 'Old'), 'removed');
  assert.equal(C.taskState({ nodeTypes: { Changed: 'task' } }, { nodeTypes: { Changed: 'xor' } }, 'Changed'), 'type');
});
