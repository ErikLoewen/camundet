(function() {
  'use strict';
  const UI = window.CaMundetUI, R = window.CaMundetResults, C = window.CaMundetComparison, F = R.display, P = window.CaMundetProject;
  const { h, Field, Button, Note, Toggle, MetricCard, ChartCard, Bar, Value } = UI;
  const date = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('de-DE') : 'Zeitpunkt nicht gespeichert';
  const baseLabel = run => (run.scenarioName || 'Unbenannt') + ' | ' + date(run.startedAt);
  const label = (run, names) => names?.get(run.id) || baseLabel(run);
  function runLabels(runs) {
    const names = new Map(), occurrences = new Map();
    for (const run of runs) {
      const base = baseLabel(run), occurrence = (occurrences.get(base) || 0) + 1;
      occurrences.set(base, occurrence); names.set(run.id, base + (occurrence > 1 ? ' (' + occurrence + ')' : ''));
    }
    return names;
  }
  const labels = { improved: 'Günstigerer beobachteter Wert', worsened: 'Ungünstigerer beobachteter Wert', neutral: 'Kontextabhängig', unchanged: 'Unverändert', unavailable: 'Nicht vergleichbar' };
  const set = (store, key, value) => { store[key] = value; store.changed(); };
  function valueText(value, spec, run, unit) {
    if (!R.finite(value)) return 'Nicht verfügbar';
    if (spec.unit === 'time') return F.time(value, unit);
    if (spec.unit === 'cost') return F.money(value, run.currency);
    if (spec.unit === 'percent') return F.percent(value);
    return F.number(value) + (spec.unit === 'rate' ? ' Instanzen/h' : '');
  }
  function formatted(value, spec, run, unit) {
    return h(Value, { text: valueText(value, spec, run, unit), exact: F.exact(value, spec.unit === 'time' ? ' s' : spec.unit === 'cost' ? ' ' + (run.currency || 'EUR') : spec.unit === 'percent' ? ' Anteil' : '') });
  }
  function deltaText(change, spec, run, unit, relative = false) {
    if (relative && change.relative === null) return change.reason === 'zero' ? 'Nicht definiert (Referenz 0)' : 'Nicht vergleichbar';
    if (change.absolute === null) return 'Nicht vergleichbar';
    const value = relative ? change.relative : change.absolute;
    const sign = value > 0 ? '+' : value < 0 ? '−' : '';
    if (change.unchanged && value !== 0) return '≈ 0';
    let text = relative ? F.percent(Math.abs(value)) : spec.unit === 'percent' ? F.percent(Math.abs(value)).replace(' %', ' Prozentpunkte') : valueText(Math.abs(value), spec, run, unit);
    const factor = !relative && spec.unit === 'time' ? R.factors[R.unitFor(value, unit)] : 1;
    const displayed = relative || spec.unit === 'percent' ? Math.abs(value) * 100 : Math.abs(value) / factor;
    if (value !== 0 && Number(displayed.toFixed(relative || spec.unit === 'percent' ? 1 : 2)) === 0) text = text.replace(/^0(?:,0+)?/, relative || spec.unit === 'percent' ? '<0,1' : '<0,01');
    return sign + text;
  }
  function Change({ row, spec, run, unit, relative = false }) {
    const exact = relative ? F.exact(row.relative, ' Anteil') : F.exact(row.absolute, spec.unit === 'time' ? ' s' : spec.unit === 'percent' ? ' Anteil; Δ Prozentpunkte = Anteil × 100' : spec.unit === 'cost' ? ' ' + run.currency : '');
    const tone = relative && row.relative === null ? 'unavailable' : row.tone;
    return h('span', { class: 'cm-change cm-change-' + tone, title: labels[row.tone] + '. ' + (row.reason === 'zero' && relative ? 'Eine relative Änderung mit Referenzwert 0 ist nicht definiert.' : 'Exakter Wert: ' + exact) },
      !relative && row.absolute !== null && h(UI.Icon, { name: row.unchanged ? 'minus' : row.absolute < 0 ? 'down' : 'up', size: 14 }), deltaText(row, spec, run, unit, relative));
  }
  function ComparisonTable({ rows, reference, candidate, store, resource = false, tasks = false }) {
    return h('table', { class: 'cm-table cm-table-responsive cm-comparison-table' },
      h('thead', null, h('tr', null, ['Kennzahl / Element', 'Referenz', 'Vergleich', resource ? 'Δ Prozentpunkte' : 'Δ absolut', 'Δ relativ', 'Einordnung'].map((text, index) => h('th', { key: text, scope: 'col', class: index === 0 ? 'cm-table-label' : index < 5 ? 'cm-table-number' : '' }, text)))),
      h('tbody', null, rows.map(row => h('tr', { key: row.key || row.id, 'data-comparison-row': row.key || row.id, 'data-delta': row.absolute ?? '', class: row.id === store.comparisonTask ? 'is-selected' : '' },
        h('th', { scope: 'row' }, row.id && tasks ? h('button', { type: 'button', class: 'cm-table-link', title: row.id, onClick: () => store.selectComparisonTask(row.id, true) }, row.name) : row.label || row.name),
        h('td', { class: 'cm-table-number', 'data-label': 'Referenz' }, formatted(row.reference, row, reference, store.resultTimeUnit)),
        h('td', { class: 'cm-table-number', 'data-label': 'Vergleich' }, formatted(row.value, row, candidate, store.resultTimeUnit)),
        h('td', { class: 'cm-table-number', 'data-label': 'Δ absolut' }, h(Change, { row, spec: row, run: candidate, unit: store.resultTimeUnit })),
        h('td', { class: 'cm-table-number', 'data-label': 'Δ relativ' }, h(Change, { row, spec: row, run: candidate, unit: store.resultTimeUnit, relative: true })),
        h('td', { 'data-label': 'Einordnung' }, row.state && row.state !== 'paired' ? C.statusLabels[row.state] : labels[row.tone])))));
  }
  function GroupedTimes({ reference, candidates, store, names }) {
    const runs = [reference, ...candidates], keys = ['cycle', 'waiting'];
    const values = runs.flatMap(run => keys.map(key => C.processRows(reference, run).find(row => row.key === key).value)).filter(R.finite);
    const max = values.length ? Math.max(...values) : 0;
    return h(ChartCard, { title: 'Zeitvergleich', icon: 'clock', caption: 'Gemeinsame Skala, Mittelwerte abgeschlossener Instanzen' },
      h('div', { class: 'cm-comparison-chart-legend' }, runs.map((run, index) => h('span', { key: run.id, style: { '--cm-run-color': index === 0 ? '#728399' : P.colors[(index - 1) % P.colors.length] } }, (index === 0 ? 'Referenz: ' : '') + label(run, names)))),
      keys.map(key => h('div', { class: 'cm-comparison-bar-group', key }, h('h4', null, C.processMetrics[key].label), runs.map((run, index) => {
        const row = C.processRows(reference, run).find(item => item.key === key), color = index === 0 ? '#728399' : P.colors[(index - 1) % P.colors.length];
        return h('div', { key: run.id, class: 'cm-comparison-bar-row' }, h('span', { title: label(run, names) }, label(run, names)), h(Bar, { fraction: max > 0 && R.finite(row.value) ? row.value / max : 0, color, label: label(run, names) + ': ' + valueText(row.value, row, run, store.resultTimeUnit) }), formatted(row.value, row, run, store.resultTimeUnit));
      }))));
  }
  function ParameterChanges({ reference, candidate, policy }) {
    const a = C.parameters(reference).run || {}, b = C.parameters(candidate).run || {};
    const stringify = value => value === undefined ? 'Nicht angegeben' : typeof value === 'object' ? JSON.stringify(value) : String(value);
    return h('div', null,
      h('table', { class: 'cm-table' }, h('thead', null, h('tr', null, ['Laufparameter', 'Referenz', 'Vergleich'].map(text => h('th', { key: text }, text)))),
        h('tbody', null, [['start', 'Simulationsbeginn'], ['duration', 'Simulationsdauer (s)'], ['warmup', 'Aufwärmphase (s)'], ['replications', 'Wiederholungen'], ['seed', 'Zufallsstartwert'], ['currency', 'Währung']].map(([key, text]) => h('tr', { key }, h('th', { scope: 'row' }, text), h('td', { class: typeof a[key] === 'number' ? 'cm-table-number' : '' }, stringify(a[key])), h('td', { class: typeof b[key] === 'number' ? 'cm-table-number' : '' }, stringify(b[key])))),
          h('tr', null, h('th', { scope: 'row' }, 'Beobachtete Instanzen, Mittel je Wiederholung'), h('td', { class: 'cm-table-number' }, F.number(reference.result.process.started)), h('td', { class: 'cm-table-number' }, F.number(candidate.result.process.started))))),
      h('h4', null, 'Ressourcenkapazitäten im Lauf'),
      h('table', { class: 'cm-table' }, h('thead', null, h('tr', null, ['Ressourcenprofil', 'Referenzkapazität', 'Vergleichskapazität'].map((text, index) => h('th', { key: text, class: index ? 'cm-table-number' : '' }, text)))),
        h('tbody', null, [...new Set([...Object.keys(C.parameters(reference).resources || {}), ...Object.keys(C.parameters(candidate).resources || {})])].map(id => h('tr', { key: id }, h('th', { scope: 'row', title: id }, candidate.labels?.resources?.[id] || reference.labels?.resources?.[id] || id), h('td', { class: 'cm-table-number' }, stringify(C.parameters(reference).resources?.[id]?.capacity)), h('td', { class: 'cm-table-number' }, stringify(C.parameters(candidate).resources?.[id]?.capacity)))))),
      h('details', { class: 'cm-statistics-details' }, h('summary', null, 'Geänderte effektive Parameter (' + policy.changes.length + ')'),
        h('table', { class: 'cm-table' }, h('thead', null, h('tr', null, ['Nativer Parameterpfad', 'Referenz', 'Vergleich'].map(text => h('th', { key: text }, text)))), h('tbody', null, policy.changes.map(change => h('tr', { key: change.path }, h('th', { scope: 'row' }, change.path), h('td', { class: typeof change.reference === 'number' ? 'cm-table-number' : '' }, stringify(change.reference)), h('td', { class: typeof change.value === 'number' ? 'cm-table-number' : '' }, stringify(change.value))))))),
      h('details', { class: 'cm-statistics-details' }, h('summary', null, 'Laufdetails'), h('dl', { class: 'cm-analysis-facts' }, [['Referenzlauf', reference.id], ['Vergleichslauf', candidate.id], ['Referenz ausgeführt', date(reference.startedAt)], ['Vergleich ausgeführt', date(candidate.startedAt)], ['Engine Referenz', reference.engineVersion], ['Engine Vergleich', candidate.engineVersion]].flatMap(([key, value]) => [h('dt', { key: key + '-label' }, key), h('dd', { key }, value)]))));
  }
  function Comparison({ store }) {
    const reference = store.comparisonRuns?.get(store.comparisonReference), pair = store.comparisonPair();
    const candidates = (store.comparisonCandidates || []).map(id => store.comparisonRuns?.get(id)).filter(Boolean);
    const available = store.runs.filter(run => run.status === 'completed' && run.hasResult);
    const names = runLabels(available);
    const selectOptions = [{ value: '', label: 'Referenz auswählen', disabled: true }, ...available.map(run => ({ value: run.id, label: label(run, names) }))];
    const active = pair?.candidate, policy = pair ? C.compatibility(reference, active) : null;
    const conditions = pair ? candidates.map(candidate => ({ candidate, policy: candidate.id === active.id ? policy : C.compatibility(reference, candidate) })) : [];
    const limited = conditions.some(item => item.policy.restricted || item.policy.cohort || !item.policy.currency);
    const section = store.comparisonSection || 'process', metric = store.comparisonMetric || 'waiting';
    const changeActive = id => store.setComparison(store.comparisonReference, store.comparisonCandidates, id);
    return h('div', { class: 'cm-comparison', id: 'cm-comparison' },
      h('div', { class: 'cm-comparison-selection' },
        h(Field, { id: 'cm-comparison-reference', label: 'Referenzlauf', value: store.comparisonReference || '', disabled: store.comparisonLoading, options: selectOptions, onChange: id => store.changeReference(id) }),
        h('fieldset', { class: 'cm-comparison-candidates', disabled: store.comparisonLoading || !reference }, h('legend', null, 'Vergleichsläufe'), available.filter(run => run.id !== store.comparisonReference).map(run => h(Toggle, { key: run.id, id: 'cm-compare-' + run.id, label: label(run, names), checked: (store.comparisonCandidates || []).includes(run.id), onChange: checked => store.setComparison(store.comparisonReference, checked ? [...store.comparisonCandidates || [], run.id] : (store.comparisonCandidates || []).filter(id => id !== run.id), store.comparisonActive) })))),
      store.comparisonError && h(Note, { error: true }, store.comparisonError),
      pair && h(UI.CurrencyHint, { store, missing: !reference.currency || candidates.some(run => !run.currency) }),
      !pair ? h(Note, null, 'Wählen Sie einen Referenzlauf und mindestens einen abgeschlossenen Vergleichslauf.') : h('div', null,
        h('div', { class: 'cm-comparison-context' }, h(Field, { id: 'cm-comparison-active', label: 'Aktiver Vergleich und Differenz-Heatmap', value: store.comparisonActive, options: candidates.map(run => ({ value: run.id, label: label(run, names) })), disabled: store.comparisonLoading, onChange: changeActive }),
          h(Toggle, { id: 'cm-difference-map-enabled', label: 'Differenz-Heatmap', checked: Boolean(store.comparisonHeatmapEnabled), onChange: checked => { store.comparisonHeatmapEnabled = checked; if (checked) store.heatmapEnabled = false; store.changed(); } }),
          h(Field, { id: 'cm-difference-metric', label: 'Aufgabenmetrik', value: metric, options: Object.entries(R.metrics).map(([value, spec]) => ({ value, label: spec.label })), onChange: value => set(store, 'comparisonMetric', value) })),
        h('p', { class: 'cm-hint' }, 'Verglichen werden gespeicherte Ergebnisse, nicht aktuelle Editorwerte. Bei mehreren Wiederholungen sind Kennzahlen und Summen Mittelwerte je Wiederholung. Beobachtete Unterschiede sind kein Signifikanznachweis.'),
        store.comparisonHeatmapEnabled && store.comparisonModelState !== 'current' && h(Note, { error: true }, store.comparisonModelState === 'different' ? 'Das aktuelle BPMN-Diagramm weicht vom gespeicherten Laufmodell ab. Die Differenz-Heatmap ordnet ausschließlich über BPMN-IDs zu.' : 'Der aktuelle Diagrammstand ist noch nicht vollständig geprüft.'),
        conditions.some(item => item.policy.warnings.length) && h('details', { class: 'cm-comparison-warnings', open: limited }, h('summary', null, limited ? 'Eingeschränkte Vergleichbarkeit' : 'Vergleichsbedingungen beachten'), h('ul', null, conditions.map(item => item.policy.warnings.length ? h('li', { key: item.candidate.id }, candidates.length > 1 && h('strong', null, label(item.candidate, names)), h('ul', null, item.policy.warnings.map((warning, index) => h('li', { key: index }, warning)))) : null))),
        h('nav', { class: 'cm-actions cm-comparison-tabs cm-subnav', 'aria-label': 'Vergleichsbereiche' }, [['process', 'Prozess'], ['tasks', 'Aufgaben'], ['resources', 'Ressourcen'], ['parameters', 'Parameter']].map(([key, text]) => h(Button, { key, text, primary: section === key, current: section === key, onClick: () => set(store, 'comparisonSection', key) }))),
        section === 'process' ? h('div', null,
          h('div', { class: 'cm-kpi-grid cm-comparison-kpis' }, C.processRows(reference, active, policy).filter(row => ['cycle', 'waiting', 'caseCost', 'totalCost'].includes(row.key)).map(row => h(MetricCard, { key: row.key, label: row.label, icon: row.unit === 'cost' ? 'coins' : 'clock', value: formatted(row.value, row, active, store.resultTimeUnit), detail: h('span', { class: 'cm-comparison-card-detail' }, h('span', null, 'Referenz: ', formatted(row.reference, row, reference, store.resultTimeUnit)), h(Change, { row, spec: row, run: active, unit: store.resultTimeUnit }), h(Change, { row, spec: row, run: active, unit: store.resultTimeUnit, relative: true })) }))),
          h(GroupedTimes, { reference, candidates, store, names }),
          candidates.map(candidate => h('details', { key: candidate.id, class: 'cm-statistics-details', open: candidate.id === active.id }, h('summary', null, label(candidate, names)), h(ComparisonTable, { rows: C.processRows(reference, candidate), reference, candidate, store })))) :
        section === 'tasks' ? h('div', null,
          h(ComparisonTable, { rows: C.taskRows(reference, active, metric, policy).map(row => ({ ...C.taskMetrics[metric], ...row })), reference, candidate: active, store, tasks: true }),
          store.comparisonTask && h(Note, null, 'BPMN-ID: ' + store.comparisonTask + (!store.modeler.get('elementRegistry').get(store.comparisonTask) ? '. Dieses Element ist im aktuellen Modell nicht vorhanden.' : ''))) :
        section === 'resources' ? h('div', null,
          h(Note, null, 'Auslastungsänderungen sind kontextabhängig. Absolute Änderungen stehen in Prozentpunkten, relative Änderungen in Prozent.'),
          h(ComparisonTable, { rows: C.resourceRows(reference, active, 'utilization', policy).map(row => ({ ...row, unit: 'percent', direction: 'context' })), reference, candidate: active, store, resource: true }),
          h('details', { class: 'cm-statistics-details' }, h('summary', null, 'Ressourcenzeit und Kosten'), ['busyTime', 'fixedCost', 'unitCost', 'totalCost'].map(key => h('div', { key }, h('h4', null, { busyTime: 'Belegte Ressourcenzeit', fixedCost: 'Ressourcenfixkosten', unitCost: 'Zeitabhängige Ressourcenkosten', totalCost: 'Ressourcengesamtkosten' }[key]), h(ComparisonTable, { rows: C.resourceRows(reference, active, key, policy).map(row => ({ ...row, unit: key === 'busyTime' ? 'time' : 'cost', direction: 'context' })), reference, candidate: active, store }))))) : h(ParameterChanges, { reference, candidate: active, policy })));
  }
  UI.Comparison = Comparison;
  UI.comparisonValueText = valueText;
  UI.comparisonDeltaText = deltaText;
})();
