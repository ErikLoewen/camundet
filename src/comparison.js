(function(root) {
  'use strict';
  const R = typeof module === 'undefined' ? root.CaMundetResults : require('./results.js');
  const processMetrics = {
    cycle: { label: 'Ø Durchlaufzeit', unit: 'time', direction: 'lower', path: 'cycleTime.mean', observed: true },
    waiting: { label: 'Ø Wartezeit', unit: 'time', direction: 'lower', path: 'waitTime.mean', observed: true },
    caseCost: { label: 'Ø Prozesskosten', unit: 'cost', direction: 'lower', path: 'costPerCase', observed: true },
    totalCost: { label: 'Gesamtkosten', unit: 'cost', direction: 'context', path: 'totalCost' },
    completed: { label: 'Abgeschlossene Instanzen', unit: 'count', direction: 'context', path: 'completed' },
    inFlight: { label: 'Nicht abgeschlossene Instanzen', unit: 'count', direction: 'context', path: 'inFlight' },
    throughput: { label: 'Durchsatz', unit: 'rate', direction: 'higher', path: 'throughputPerHour' }
  };
  const taskMetrics = Object.fromEntries(Object.entries(R.metrics).map(([key, spec]) => [key, { ...spec, direction: ['processing', 'waiting'].includes(key) ? 'lower' : 'context' }]));
  const statusLabels = { paired: 'Zugeordnet', added: 'Hinzugefügt', removed: 'Entfernt', type: 'Elementtyp geändert', missing: 'Keine gemeinsame Beobachtung', unmapped: 'Nicht in den ausgewählten Läufen', currency: 'Währung nicht vergleichbar' };
  const completed = run => run?.status === 'completed' && run.result && !run.result.cancelled;
  const parameters = run => run?.normalizedParameters || run?.parameters || {};
  const currencyMatches = (a, b) => Boolean(/^[A-Z]{3}$/.test(a?.currency || '') && a.currency === b?.currency);
  const get = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
  function delta(reference, value) {
    if (!R.finite(reference) || !R.finite(value)) return { reference, value, absolute: null, relative: null, reason: 'missing', unchanged: false };
    const absolute = value - reference;
    if (!R.finite(absolute)) return { reference, value, absolute: null, relative: null, reason: 'range', unchanged: false };
    const relative = reference === 0 ? null : absolute / Math.abs(reference);
    return { reference, value, absolute, relative: R.finite(relative) ? relative : null, reason: reference === 0 ? 'zero' : !R.finite(relative) ? 'range' : '', unchanged: Math.abs(absolute) <= 8 * Number.EPSILON * Math.max(1, Math.abs(reference), Math.abs(value)) };
  }
  function differences(a, b, path = '', output = []) {
    if (R.equal(a, b)) return output;
    const object = value => value && typeof value === 'object' && !Array.isArray(value);
    if (object(a) && object(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) differences(a[key], b[key], path ? path + '.' + key : key, output);
    } else output.push({ path, reference: a, value: b });
    return output;
  }
  function arrivals(run) {
    return Object.fromEntries(Object.entries(run?.nodeTypes || {}).filter(([, type]) => type === 'start').map(([id]) => [id, parameters(run).elements?.[id] || {}]));
  }
  function compatibility(a, b) {
    const pa = parameters(a), pb = parameters(b), ra = pa.run || {}, rb = pb.run || {}, warnings = [];
    let restricted = false, cohort = false;
    const warn = (text, limits = false) => { warnings.push(text); restricted = restricted || limits; };
    if (!a?.parameters || !b?.parameters) warn('Mindestens ein Lauf enthält keinen vollständigen Parameterstand.', true);
    if (!R.modelEqual(a?.modelXml, b?.modelXml)) warn('Die gespeicherten BPMN-Modelle unterscheiden sich. Gleiche IDs allein bestätigen keine gleiche Prozesssemantik.', true);
    if (a?.engineVersion !== b?.engineVersion || !a?.engineVersion || !b?.engineVersion) warn('Engine-Versionen unterscheiden sich oder sind nicht dokumentiert.', true);
    for (const [key, label] of [['start', 'Simulationsbeginn'], ['duration', 'Simulationsdauer'], ['warmup', 'Aufwärmphase']]) if (!R.equal(ra[key], rb[key])) warn(label + ' unterscheidet sich.', true);
    if (!R.equal(arrivals(a), arrivals(b))) warn('Ankünfte oder Instanzgrenzen unterscheiden sich.', true);
    const routing = run => Object.fromEntries(Object.entries(parameters(run).elements || {}).filter(([, element]) => element?.probability !== undefined).map(([id, element]) => [id, element.probability]));
    if (!R.equal(routing(a), routing(b))) warn('Verzweigungswahrscheinlichkeiten unterscheiden sich. Die Arbeitsmischung kann abweichen.', true);
    if (!R.equal(pa.elements, pb.elements)) warn('Elementparameter unterscheiden sich. Die vollständigen effektiven Änderungen stehen unter Parameter.');
    if (!R.equal(pa.calendars, pb.calendars)) warn('Arbeitszeitkalender unterscheiden sich.', true);
    if (!R.equal(ra.replications, rb.replications)) warn('Die Anzahl der Wiederholungen unterscheidet sich. Die Unsicherheit kann unterschiedlich sein.');
    if (!R.equal(ra.seed, rb.seed)) warn('Die Zufallsstartwerte unterscheiden sich. Beobachtete Änderungen können auch zufallsbedingt sein.');
    if (ra.seed === undefined || rb.seed === undefined) warn('Mindestens ein Zufallsstartwert ist nicht ausdrücklich dokumentiert.');
    if (!currencyMatches(a, b)) warn('Währungen fehlen oder unterscheiden sich. Monetäre Veränderungen werden nicht berechnet.');
    if (!R.equal(pa.resources, pb.resources)) warn('Ressourcenparameter unterscheiden sich. Auslastung muss zusammen mit Kapazität und Kalender betrachtet werden.');
    if (Object.values(arrivals(a)).some(value => value.triggerCount !== undefined) || Object.values(arrivals(b)).some(value => value.triggerCount !== undefined)) warn('Instanzbegrenzte Läufe können vor der angegebenen Dauer enden. Der native Durchsatz verwendet das tatsächlich beobachtete Zeitfenster.');
    if (!R.equal(a?.result?.process?.started, b?.result?.process?.started)) warn('Die beobachteten Instanzzahlen unterscheiden sich. Summen und Durchsatz haben möglicherweise eine andere Bezugsmenge.', true);
    if (!R.equal(a?.result?.process?.completed, b?.result?.process?.completed)) { cohort = true; warn('Die Zahl abgeschlossener Instanzen unterscheidet sich. Zeit- und Fallkostenmittel können unterschiedliche Teilmengen beschreiben.'); }
    return { warnings, restricted, cohort, currency: currencyMatches(a, b), changes: differences({ ...pa, name: undefined, description: undefined, model: undefined, $schema: undefined }, { ...pb, name: undefined, description: undefined, model: undefined, $schema: undefined }) };
  }
  function evaluate(change, spec, policy, observedCohort = false) {
    if (change.absolute === null) return 'unavailable';
    if (change.unchanged) return 'unchanged';
    if (spec.direction === 'context' || policy.restricted || (observedCohort && policy.cohort)) return 'neutral';
    return (spec.direction === 'lower' ? change.absolute < 0 : change.absolute > 0) ? 'improved' : 'worsened';
  }
  function processRows(a, b, policy = compatibility(a, b)) {
    return Object.entries(processMetrics).map(([key, spec]) => {
      const value = run => spec.observed && (!(run?.result?.process?.completed > 0) || run.result.replications?.kpis?.['process.' + spec.path]?.n === 0) ? null : key === 'throughput' && parameters(run).run?.duration !== undefined && parameters(run).run.duration <= (parameters(run).run.warmup || 0) ? null : get(run?.result?.process, spec.path);
      const reference = value(a), next = value(b);
      const change = spec.unit === 'cost' && !policy.currency ? { reference, value: next, absolute: null, relative: null, reason: 'currency' } : delta(reference, next);
      return { key, ...spec, ...change, tone: evaluate(change, spec, policy, Boolean(spec.observed)) };
    });
  }
  function taskState(a, b, id) {
    const left = a.nodeTypes?.[id], right = b.nodeTypes?.[id];
    if (left === 'task' && right === 'task') return 'paired';
    if (left === 'task') return right ? 'type' : 'removed';
    if (right === 'task') return left ? 'type' : 'added';
    return 'missing';
  }
  function taskRows(a, b, metric = 'waiting', policy = compatibility(a, b)) {
    const aa = new Map(R.tasks(a).map(task => [task.id, task])), bb = new Map(R.tasks(b).map(task => [task.id, task]));
    const value = task => !task ? null : metric === 'frequency' ? task.raw.completed : metric === 'cost' ? task.raw.fixedCostTotal : task[metric];
    const ids = [...new Set([...aa.keys(), ...bb.keys(), ...Object.entries(a.nodeTypes || {}).filter(([, type]) => type === 'task').map(([id]) => id), ...Object.entries(b.nodeTypes || {}).filter(([, type]) => type === 'task').map(([id]) => id)])];
    return ids.map(id => {
      const left = aa.get(id), right = bb.get(id);
      let state = taskState(a, b, id);
      const reference = value(left), next = value(right);
      if (state === 'paired' && (!R.finite(reference) || !R.finite(next))) state = 'missing';
      if (state === 'paired' && metric === 'cost' && !policy.currency) state = 'currency';
      const change = state === 'paired' ? delta(reference, next) : { reference, value: next, absolute: null, relative: null, reason: state };
      const taskPolicy = { ...policy, cohort: policy.cohort || !R.equal(left?.raw.completed, right?.raw.completed) };
      return { id, name: right?.name || left?.name || b.labels?.elements?.[id] || a.labels?.elements?.[id] || id, state, left, right, ...change, tone: state === 'paired' ? evaluate(change, taskMetrics[metric], taskPolicy, true) : 'unavailable' };
    });
  }
  function resourceRows(a, b, key = 'utilization', policy = compatibility(a, b)) {
    const aa = a.result.resources || {}, bb = b.result.resources || {};
    return [...new Set([...Object.keys(aa), ...Object.keys(bb)])].map(id => {
      let state = aa[id] && bb[id] ? 'paired' : aa[id] ? 'removed' : 'added';
      const reference = aa[id]?.[key], value = bb[id]?.[key];
      if (state === 'paired' && /Cost|fixedCost/.test(key) && !policy.currency) state = 'currency';
      const change = state === 'paired' ? delta(reference, value) : { reference, value, absolute: null, relative: null, reason: state };
      return { id, name: b.labels?.resources?.[id] || a.labels?.resources?.[id] || id, state, ...change, tone: change.absolute === null ? 'unavailable' : change.unchanged ? 'unchanged' : 'neutral' };
    });
  }
  function diverging(rows) {
    const values = rows.map(row => row.unchanged ? 0 : row.absolute).filter(R.finite);
    return { max: values.length ? Math.max(...values.map(Math.abs)) : 0, count: values.length };
  }
  function color(value, range) {
    if (!R.finite(value)) return null;
    const amount = range.max > 0 ? Math.min(1, Math.abs(value) / range.max) : 0;
    const middle = [238, 240, 244], end = value < 0 ? [40, 120, 181] : [201, 75, 70];
    return '#' + middle.map((channel, i) => Math.round(channel + (end[i] - channel) * amount).toString(16).padStart(2, '0')).join('');
  }
  const api = { processMetrics, taskMetrics, statusLabels, completed, parameters, currencyMatches, delta, differences, compatibility, evaluate, processRows, taskState, taskRows, resourceRows, diverging, color };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetComparison = api;
})(typeof window === 'undefined' ? globalThis : window);
