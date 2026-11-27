(function(root) {
  'use strict';
  const metrics = {
    processing: { label: 'Bearbeitungszeit', scope: 'Mittelwert je abgeschlossener Ausführung', unit: 'time' },
    waiting: { label: 'Wartezeit', scope: 'Mittelwert aus Ressourcen- und Kalenderwartezeit', unit: 'time' },
    cost: { label: 'Aufgabenfixkosten', scope: 'Summe, ohne anteilige Ressourcenkosten', unit: 'cost' },
    frequency: { label: 'Ausführungshäufigkeit', scope: 'Abgeschlossene Ausführungen', unit: 'count' }
  };
  const factors = { s: 1, min: 60, h: 3600, day: 86400 };
  const unitLabels = { s: 's', min: 'min', h: 'h', day: 'Tage' };
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const number = value => finite(value) ? value.toLocaleString('de-DE', { maximumFractionDigits: 3 }) : 'Nicht verfügbar';
  const unitFor = (value, unit = 'auto') => factors[unit] ? unit : Math.abs(value) >= 86400 ? 'day' : Math.abs(value) >= 3600 ? 'h' : Math.abs(value) >= 60 ? 'min' : 's';
  const time = (value, unit) => {
    if (!finite(value)) return 'Nicht verfügbar';
    const selected = unitFor(value, unit), display = value / factors[selected];
    return number(display) + ' ' + (selected === 'day' && Math.abs(display) === 1 ? 'Tag' : unitLabels[selected]);
  };
  const money = (value, currency) => finite(value) ? number(value) + (currency ? ' ' + currency : ' (ohne Währung)') : 'Nicht verfügbar';
  // Dashboard formatting is separate so the approved diagram heatmap stays unchanged.
  const display = {
    number: value => finite(value) ? value.toLocaleString('de-DE', { maximumFractionDigits: 2 }) : 'Nicht verfügbar',
    exact: (value, suffix = '') => finite(value) ? String(value).replace('.', ',') + suffix : 'Nicht verfügbar',
    percent: value => finite(value) ? (value * 100).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %' : 'Nicht verfügbar',
    money(value, currency) {
      if (!finite(value)) return 'Nicht verfügbar';
      if (currency) try { return new Intl.NumberFormat('de-DE', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value); } catch {}
      return value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (currency ? ' ' + currency : ' (ohne Währung)');
    },
    time(value, unit) {
      if (!finite(value)) return 'Nicht verfügbar';
      const selected = unitFor(value, unit), amount = value / factors[selected];
      return display.number(amount) + ' ' + (selected === 'day' && Math.abs(Number(amount.toFixed(2))) === 1 ? 'Tag' : unitLabels[selected]);
    }
  };
  function costParts(run) {
    const elements = Object.values(run?.result?.elements || {}), resources = Object.values(run?.result?.resources || {});
    if (elements.some(item => !finite(item.fixedCostTotal)) || resources.some(item => !finite(item.fixedCost) || !finite(item.unitCost))) return null;
    return [
      { key: 'tasks', label: 'Aufgabenfixkosten', value: elements.reduce((sum, item) => sum + item.fixedCostTotal, 0) },
      { key: 'fixed', label: 'Ressourcenfixkosten', value: resources.reduce((sum, item) => sum + item.fixedCost, 0) },
      { key: 'time', label: 'Zeitabhängige Ressourcenkosten', value: resources.reduce((sum, item) => sum + item.unitCost, 0) }
    ];
  }
  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
    return value;
  }
  const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  // Modeler 5.51 can retain an empty DI label after undoing a task rename.
  // Ignore only that empty presentation node, never names, bounds or colors.
  // Different authoring tools also stamp the root with their own exporter identity.
  const comparableModel = xml => xml.replace(/<(?:[\w.-]+:)?definitions\b[^>]*>/, tag => tag.replace(/\s+exporter(?:Version)?=("[^"]*"|'[^']*')/g, '')).replace(/^[\t ]*<bpmndi:BPMNLabel\s*\/>\r?\n/gm, '');
  const modelEqual = (a, b) => typeof a === 'string' && typeof b === 'string' && comparableModel(a) === comparableModel(b);
  const escapeId = id => id.replaceAll('\\', '\\\\').replaceAll('.', '\\.');
  function observed(run, id, field = 'processing.mean') {
    const element = run?.result?.elements?.[id];
    const summary = run?.result?.replications?.kpis?.['elements.' + escapeId(id) + '.' + field];
    return Boolean(element?.completed > 0 && (!summary || summary.n !== 0));
  }
  function tasks(run) {
    return Object.entries(run?.result?.elements || {}).filter(([id]) => run.nodeTypes?.[id] === 'task').map(([id, value]) => {
      const has = observed(run, id);
      const waiting = has && finite(value.resourceWait?.mean) && finite(value.offHoursWait?.mean) ? value.resourceWait.mean + value.offHoursWait.mean : null;
      return { id, name: run.labels?.elements?.[id] || id, raw: value, started: value.started, completed: value.completed,
        processing: has && finite(value.processing?.mean) ? value.processing.mean : null, waiting,
        cost: has && finite(value.fixedCostTotal) ? value.fixedCostTotal : null, frequency: value.completed > 0 ? value.completed : null };
    });
  }
  function sorted(rows, key, direction = 'desc') {
    return [...rows].sort((a, b) => {
      const av = a[key], bv = b[key];
      if (av === null || av === undefined) return bv === null || bv === undefined ? a.id.localeCompare(b.id) : 1;
      if (bv === null || bv === undefined) return -1;
      return (typeof av === 'string' ? av.localeCompare(bv, 'de') : av - bv) * (direction === 'asc' ? 1 : -1) || a.id.localeCompare(b.id);
    });
  }
  function scale(rows, metric) {
    const values = rows.map(row => row[metric]).filter(finite);
    return values.length ? { min: Math.min(...values), max: Math.max(...values), count: values.length } : { min: null, max: null, count: 0 };
  }
  function color(value, range) {
    if (!finite(value) || !range?.count) return null;
    const position = range.max === range.min ? 0.5 : Math.max(0, Math.min(1, (value - range.min) / (range.max - range.min)));
    const from = position <= 0.5 ? [253, 231, 160] : [231, 140, 50], to = position <= 0.5 ? [231, 140, 50] : [180, 35, 50];
    const fraction = position <= 0.5 ? position * 2 : (position - 0.5) * 2;
    return '#' + from.map((channel, i) => Math.round(channel + (to[i] - channel) * fraction).toString(16).padStart(2, '0')).join('');
  }
  function metricText(value, metric, run, unit) {
    return metrics[metric]?.unit === 'time' ? time(value, unit) : metrics[metric]?.unit === 'cost' ? money(value, run?.currency) : number(value);
  }
  function resourceTasks(run, id) {
    return tasks(run).filter(task => run.parameters?.elements?.[task.id]?.resources?.some(item => item.ref === id));
  }
  const api = { metrics, factors, unitLabels, finite, number, unitFor, time, money, display, costParts, equal, modelEqual, escapeId, observed, tasks, sorted, scale, color, metricText, resourceTasks };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetResults = api;
})(typeof window === 'undefined' ? globalThis : window);
