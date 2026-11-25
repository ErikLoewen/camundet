(function() {
  'use strict';
  const UI = window.CaMundetUI, R = window.CaMundetResults, P = window.CaMundetProject;
  const { h, Button, Field, Section, Note, Info, Toggle, Chip } = UI;
  const { MetricCard, Bar } = UI;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  const date = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('de-DE') : 'Nicht verfügbar';
  const set = (store, key, value) => { store[key] = value; store.changed(); };
  const runOf = store => store.analysisRun;
  const multi = run => (run.result.replications?.count || run.parameters?.run?.replications || 1) > 1;
  function ResourceChip({ store, run, id }) {
    const proxy = { resources: run.parameters?.resources || {}, appearance: run.appearance || {}, visual(id) { return store.resources[id] ? store.visual(id) : P.ProjectStore.prototype.visual.call(this, id); }, openProfile: key => store.openProfile(key) };
    const editable = Boolean(store.ready && store.resources[id]);
    return h(Chip, { store: proxy, id, disabled: !editable, title: editable ? 'Profil im aktiven Szenario öffnen: ' + (proxy.resources[id]?.name || id) : 'Dieses Profil ist im aktiven Szenario nicht vorhanden.' });
  }
  function Freshness({ store, run }) {
    const freshness = store.resultFreshness;
    const labels = { checking: 'Eingabestand wird geprüft', current: 'Eingabestand unverändert', stale: 'Ergebnis veraltet', unknown: 'Eingabestand nicht vollständig geprüft' };
    return h('div', { class: 'cm-result-freshness', role: 'status' },
      h('strong', { class: freshness?.state === 'stale' ? 'cm-error' : 'cm-hint' }, labels[freshness?.state || 'checking']),
      freshness?.reasons?.length > 0 && h(Info, { text: freshness.reasons.join(' ') }),
      h('span', { class: 'cm-hint' }, multi(run) ? 'Kennzahlen als Mittel je Wiederholung' : 'Kennzahlen einer Wiederholung'),
      run.scenarioPath !== store.path && h('span', { class: 'cm-hint' }, 'Anderes Szenario aktiv'),
      run.status === 'cancelled' && h('span', { class: 'cm-error' }, 'Teilergebnis eines abgebrochenen Laufs'));
  }
  function HeatmapControls({ store, run, rows }) {
    const metric = store.heatmapMetric || 'waiting', range = R.scale(rows, metric);
    const unit = R.unitFor(range.max || 0, store.resultTimeUnit);
    return h('div', { class: 'cm-heatmap-controls' },
      h(Toggle, { id: 'cm-heatmap-enabled', label: 'Heatmap im Diagramm', checked: Boolean(store.heatmapEnabled), onChange: value => set(store, 'heatmapEnabled', value) }),
      h(Field, { id: 'cm-heatmap-metric', label: 'Heatmap-Metrik', value: metric, options: Object.entries(R.metrics).map(([value, spec]) => ({ value, label: spec.label })), onChange: value => set(store, 'heatmapMetric', value) }),
      h(Info, { text: R.metrics[metric].scope + '. Höhere Werte sind stärker eingefärbt, nicht automatisch schlechter. Kosten enthalten nur Aufgabenfixkosten.' }),
      h('div', { class: 'cm-heatmap-legend', 'aria-label': 'Farbskala für ' + R.metrics[metric].label },
        range.count ? h('div', null, h('div', { class: 'cm-heatmap-gradient' }), h('div', { class: 'cm-heatmap-scale' }, h('span', null, R.metricText(range.min, metric, run, unit)), h('span', null, range.max === range.min ? 'Werte gleich' : R.metricText(range.max, metric, run, unit)))) : h('span', { class: 'cm-hint' }, 'Keine beobachteten Werte'),
        h('span', { class: 'cm-heatmap-empty' }, h('i', null), 'Keine abgeschlossene Ausführung oder fehlender Wert')));
  }
  function Overview({ store, run }) {
    const process = run.result.process, unit = store.resultTimeUnit;
    const observed = process.completed > 0 && run.result.replications?.kpis?.['process.cycleTime.mean']?.n !== 0;
    const t = value => R.time(observed ? value : null, unit);
    const repeat = multi(run) ? 'Mittel je Wiederholung' : 'Einzellauf';
    const cards = [
      ['Abgeschlossene Instanzen', R.number(process.completed), repeat],
      ['Nicht abgeschlossene Instanzen', R.number(process.inFlight), repeat],
      ['Durchschnittliche Durchlaufzeit', t(process.cycleTime?.mean), 'Abgeschlossene Instanzen'],
      ['Durchschnittliche Bearbeitungszeit', 'Nicht verfügbar', 'Prozessbezogen', 'Die Engine liefert keine prozessbezogene Bearbeitungszeit. Durchlaufzeit minus Wartezeit wäre bei parallelen Pfaden kein verlässlicher Ersatz. Die Aufgabenanalyse zeigt die verfügbaren Bearbeitungszeiten.'],
      ['Durchschnittliche Wartezeit', t(process.waitTime?.mean), 'Abgeschlossene Instanzen'],
      ['Durchschnittliche Prozesskosten', R.money(observed ? process.costPerCase : null, run.currency), 'Je abgeschlossener Instanz'],
      ['Gesamtkosten', R.money(process.totalCost, run.currency), multi(run) ? 'Kostensumme, gemittelt je Wiederholung' : 'Kostensumme im Lauf', 'Enthält bereits angefallene Kosten nicht abgeschlossener Instanzen. Keine Summe über sämtliche Wiederholungen.']
    ];
    const statistics = [['mean', 'Mittelwert'], ['min', multi(run) ? 'Ø Minimum je Wiederholung' : 'Minimum'], ['max', multi(run) ? 'Ø Maximum je Wiederholung' : 'Maximum'], ['sd', multi(run) ? 'Ø Standardabweichung je Wiederholung' : 'Standardabweichung'], ['p50', multi(run) ? 'Ø 50. Perzentil je Wiederholung' : '50. Perzentil'], ['p90', multi(run) ? 'Ø 90. Perzentil je Wiederholung' : '90. Perzentil'], ['p95', multi(run) ? 'Ø 95. Perzentil je Wiederholung' : '95. Perzentil']];
    const cycleCI = run.result.replications?.kpis?.['process.cycleTime.mean'], waitCI = run.result.replications?.kpis?.['process.waitTime.mean'];
    return h('div', null,
      h('div', { class: 'cm-kpi-grid' }, cards.map(([label, value, detail, help]) => h(MetricCard, { key: label, label, value, detail, help }))),
      h('div', { class: 'cm-analysis-columns' },
        h(Section, { title: 'Zeitstatistik', action: h(Info, { text: 'Zeiten beziehen sich auf abgeschlossene Instanzen. Bei mehreren Wiederholungen mittelt die Engine jede Kennzahl über die Wiederholungen mit Beobachtungen. Minima, Maxima und Perzentile sind deshalb keine gepoolten Extremwerte oder Perzentile sämtlicher Instanzen.' }) },
          h('table', { class: 'cm-analysis-table cm-stat-table' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Kennzahl'), h('th', { scope: 'col' }, 'Durchlaufzeit'), h('th', { scope: 'col' }, 'Wartezeit'))),
            h('tbody', null, statistics.map(([key, label]) => h('tr', { key }, h('th', { scope: 'row' }, label), h('td', null, t(process.cycleTime?.[key])), h('td', null, t(process.waitTime?.[key])))),
              run.result.replications && h('tr', null, h('th', { scope: 'row' }, '95-%-Konfidenzintervall des Mittelwerts'), h('td', null, cycleCI?.n >= 2 && cycleCI.ci95 ? cycleCI.ci95.map(value => R.time(value, unit)).join(' bis ') : 'Nicht verfügbar'), h('td', null, waitCI?.n >= 2 && waitCI.ci95 ? waitCI.ci95.map(value => R.time(value, unit)).join(' bis ') : 'Nicht verfügbar'))))),
        h(Section, { title: 'Beobachtungsumfang' },
          h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Begonnene Instanzen'), h('dd', null, R.number(process.started)), h('dt', null, 'Abgeschlossene Wiederholungen'), h('dd', null, R.number(run.result.completedReplications ?? run.result.replications?.count ?? (run.status === 'completed' ? 1 : 0))), h('dt', null, 'Durchsatz'), h('dd', null, process.started > 0 ? R.number(process.throughputPerHour) + ' Instanzen/h' : 'Nicht verfügbar'), cycleCI && h('dt', null, 'Wiederholungen mit Durchlaufzeit'), cycleCI && h('dd', null, R.number(cycleCI.n))),
          h(Note, null, multi(run) ? 'Instanzzahlen und Kostensummen sind Mittelwerte je Wiederholung.' : 'Kennzahlen stammen aus einer Wiederholung.'))),
      run.result.warnings?.length > 0 && h(Section, { title: 'Hinweise der Engine' }, h('ul', { class: 'cm-engine-warnings' }, run.result.warnings.map((warning, i) => h('li', { key: i }, warning)))));
  }
  function TaskDetail({ store, run, task }) {
    if (!task) return h(Section, { title: 'Aufgabendetails' }, h(Note, null, 'Wählen Sie eine Aufgabe in der Tabelle oder im Diagramm.'));
    const element = task.raw, unit = store.resultTimeUnit, has = R.observed(run, task.id);
    const rows = [['Mittelwert', 'mean'], [multi(run) ? 'Ø Minimum je Wiederholung' : 'Minimum', 'min'], [multi(run) ? 'Ø Maximum je Wiederholung' : 'Maximum', 'max'], [multi(run) ? 'Ø Summe je Wiederholung' : 'Summe', 'total']];
    const assignments = run.parameters?.elements?.[task.id]?.resources || [];
    return h(Section, { title: task.name, action: h(Button, { icon: 'target', title: 'Aufgabe im Diagramm auswählen', disabled: !store.modeler?.get('elementRegistry').get(task.id), onClick: () => store.selectResultTask(task.id, true) }) },
      !has && h(Note, null, 'Keine abgeschlossene Ausführung. Zeitmittelwerte sind nicht verfügbar.'),
      h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Gestartet'), h('dd', null, R.number(element.started)), h('dt', null, 'Abgeschlossen'), h('dd', null, R.number(element.completed)), h('dt', null, 'Aufgabenfixkosten, Summe'), h('dd', null, R.money(element.fixedCostTotal, run.currency)), h('dt', null, 'Ressourcenkosten dieser Aufgabe'), h('dd', null, 'Nicht verfügbar'), h('dt', null, 'Ø Warteschlangenlänge'), h('dd', null, R.number(element.queueLength?.mean)), h('dt', null, multi(run) ? 'Ø maximale Warteschlangenlänge' : 'Maximale Warteschlangenlänge'), h('dd', null, R.number(element.queueLength?.max))),
      h('table', { class: 'cm-analysis-table cm-stat-table' }, h('caption', null, 'Zeiten abgeschlossener Ausführungen'), h('thead', null, h('tr', null, ['Kennzahl', 'Bearbeitung', 'Ressourcenwartezeit', 'Kalenderwartezeit'].map(label => h('th', { scope: 'col', key: label }, label)))),
        h('tbody', null, rows.map(([label, key]) => h('tr', { key }, h('th', { scope: 'row' }, label), ['processing', 'resourceWait', 'offHoursWait'].map(field => h('td', { key: field }, R.time(has ? element[field]?.[key] : null, unit))))))),
      assignments.length > 0 && h('div', null, h('h4', null, 'Zuordnung im Lauf'), h('div', { class: 'cm-actions' }, assignments.map(item => h(ResourceChip, { key: item.ref, store, run, id: item.ref })))),
      h('span', { class: 'cm-hint', title: task.id }, task.id));
  }
  function TaskAnalysis({ store, run, rows }) {
    const [sort, sortBy] = useState({ key: 'waiting', direction: 'desc' });
    const sorted = R.sorted(rows, sort.key, sort.direction), metric = R.metrics[sort.key] ? sort.key : 'waiting';
    const range = R.scale(rows, metric), selected = rows.find(row => row.id === store.resultTask);
    const columns = [['name', 'Aufgabe'], ['completed', 'Abgeschlossen'], ['processing', 'Ø Bearbeitung'], ['waiting', 'Ø Wartezeit'], ['cost', 'Fixkosten, Summe']];
    const change = key => sortBy({ key, direction: sort.key === key && sort.direction === 'desc' ? 'asc' : 'desc' });
    return h('div', { class: 'cm-task-analysis' },
      h(Section, { title: 'Simulierte Aufgaben (' + rows.length + ')', action: h(Info, { text: 'Wartezeit ist die Summe der mittleren Ressourcen- und Kalenderwartezeit. Aufgabenfixkosten enthalten keine anteiligen Ressourcenkosten. Ohne abgeschlossene Ausführung werden keine Zeitmittelwerte eingefärbt.' }) },
        h('div', { class: 'cm-mobile-sort' }, h(Field, { label: 'Sortieren nach', value: sort.key, options: columns.map(([value, label]) => ({ value, label })), onChange: change }), h(Button, { icon: 'sort', title: sort.direction === 'asc' ? 'Absteigend sortieren' : 'Aufsteigend sortieren', onClick: () => sortBy({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' }) })),
        h('table', { class: 'cm-analysis-table cm-task-table' }, h('thead', null, h('tr', null, columns.map(([key, label]) => h('th', { key, scope: 'col', 'aria-sort': sort.key === key ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none' }, h('button', { type: 'button', onClick: () => change(key) }, label, sort.key === key ? sort.direction === 'asc' ? ' ↑' : ' ↓' : ''))), h('th', { scope: 'col' }, 'Diagramm'))),
          h('tbody', null, sorted.map(task => h('tr', { key: task.id, class: store.resultTask === task.id ? 'is-selected' : '', 'data-task': task.id },
            h('th', { scope: 'row' }, h('button', { type: 'button', class: 'cm-table-link', 'aria-current': store.resultTask === task.id ? 'true' : undefined, onClick: () => store.selectResultTask(task.id) }, task.name)),
            h('td', { 'data-label': 'Abgeschlossen' }, R.number(task.completed)),
            ...['processing', 'waiting', 'cost'].map(key => h('td', { key, 'data-label': key === 'processing' ? 'Ø Bearbeitung' : key === 'waiting' ? 'Ø Wartezeit' : 'Fixkosten, Summe' }, R.metricText(task[key], key, run, store.resultTimeUnit), key === metric && R.finite(task[key]) && h(Bar, { fraction: range.max > 0 ? task[key] / range.max : 0, color: R.color(task[key], range), label: R.metrics[key].label + ': ' + R.metricText(task[key], key, run, store.resultTimeUnit) }))),
            h('td', { 'data-label': 'Diagramm' }, h(Button, { icon: 'target', title: 'Im Diagramm auswählen: ' + task.name, disabled: !store.modeler?.get('elementRegistry').get(task.id), onClick: () => store.selectResultTask(task.id, true) }))))))),
      h('div', { class: 'cm-task-detail', 'data-selected-task': selected?.id || '' }, h(TaskDetail, { store, run, task: selected })));
  }
  function Resources({ store, run }) {
    return h('div', null,
      h('div', { class: 'cm-section-heading' }, h('h3', null, 'Ressourcenauslastung'), h(Info, { text: 'Auslastung und Kosten stammen direkt von der Engine. Die Kapazität stammt aus den Laufparametern. Wartezeiten sind Aufgabenkennzahlen und lassen sich bei gemeinsamen oder alternativen Zuordnungen nicht eindeutig einem Ressourcenprofil zurechnen. Eine hohe Auslastung allein beweist keinen Engpass.' })),
      h('div', { class: 'cm-resource-results' }, Object.entries(run.result.resources || {}).map(([id, resource]) => {
        const profile = run.parameters?.resources?.[id], tasks = R.resourceTasks(run, id);
        const waiting = tasks.filter(task => task.raw.resourceWait?.total > 0);
        const visual = store.resources[id] ? store.visual(id) : P.ProjectStore.prototype.visual.call({ resources: run.parameters?.resources || {}, appearance: run.appearance || {} }, id);
        const capacity = Array.isArray(profile?.capacity) ? profile.capacity.map(slice => R.number(slice.capacity) + ' (' + (run.calendarNames?.[slice.calendar] || slice.calendar) + ')').join(', ') : R.number(profile?.capacity);
        return h('article', { key: id, class: 'cm-card cm-resource-result', 'data-result-resource': id },
          h('div', { class: 'cm-section-heading' }, h(ResourceChip, { store, run, id }), h('strong', null, R.number(resource.utilization * 100) + ' %')),
          h(Bar, { fraction: resource.utilization, color: /^#[0-9a-f]{6}$/i.test(visual.color) ? visual.color : P.colors[0], label: 'Auslastung: ' + R.number(resource.utilization * 100) + ' %' }),
          h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Kapazität im Lauf'), h('dd', null, capacity), h('dt', null, 'Belegte Ressourcenzeit'), h('dd', null, R.time(resource.busyTime, store.resultTimeUnit)), h('dt', null, 'Ressourcenfixkosten'), h('dd', null, R.money(resource.fixedCost, run.currency)), h('dt', null, 'Zeitabhängige Kosten'), h('dd', null, R.money(resource.unitCost, run.currency)), h('dt', null, 'Gesamtkosten'), h('dd', null, R.money(resource.totalCost, run.currency))),
          waiting.length ? h('div', null, h('strong', null, 'Wartezeiten prüfen'), h(Info, { text: 'Zugeordnete Aufgaben mit tatsächlich beobachteter Ressourcenwartezeit. Dies ist ein Prüfhinweis, kein Beweis für einen Engpass dieses Ressourcenprofils. Kalenderwartezeit ist nicht enthalten.' }), h('ul', { class: 'cm-result-task-links' }, waiting.map(task => h('li', { key: task.id }, h('button', { type: 'button', onClick: () => store.selectResultTask(task.id, true) }, task.name + ': ' + R.time(task.raw.resourceWait.mean, store.resultTimeUnit) + ' im Mittel'))))) : h(Note, null, resource.busyTime === 0 ? 'Keine beobachtete Belegung.' : 'Keine Ressourcenwartezeit an zugeordneten Aufgaben beobachtet.'));
      })),
      !Object.keys(run.result.resources || {}).length && h(Note, null, 'Dieser Lauf enthält keine Ressourcenkennzahlen.'));
  }
  function Parameters({ run }) {
    const parameters = run.normalizedParameters?.run || run.parameters?.run || {};
    return h(Section, { title: 'Verwendeter Eingabestand' },
      h('dl', { class: 'cm-analysis-facts' }, [
        ['Szenario', run.scenarioName], ['Ausgeführt am', date(run.startedAt)], ['Beendet am', date(run.finishedAt)], ['Lauf-ID', run.id],
        ['Simulationsbeginn', parameters.start || 'Nicht angegeben'], ['Simulationsdauer', R.time(parameters.duration)], ['Aufwärmphase', parameters.warmup === undefined ? 'Nativer Standard' : R.time(parameters.warmup)],
        ['Angeforderte Wiederholungen', parameters.replications === undefined ? 'Nativer Standard' : R.number(parameters.replications)], ['Zufallsstartwert', parameters.seed === undefined ? 'Nativer Standard' : R.number(parameters.seed)], ['Währung', run.currency || 'Nicht angegeben']
      ].flatMap(([label, value]) => [h('dt', { key: label + '-label' }, label), h('dd', { key: label }, value)])),
      h('details', null, h('summary', null, 'Aufgelöste Szenarioparameter'), h('pre', { class: 'cm-parameter-json' }, JSON.stringify(run.parameters, null, 2))),
      run.normalizedParameters && h('details', null, h('summary', null, 'Von der Engine normalisierte Parameter'), h('pre', { class: 'cm-parameter-json' }, JSON.stringify(run.normalizedParameters, null, 2))),
      h(Note, null, run.outputPath ? 'Laufdateien: ' + run.outputPath : 'Die Laufdateien wurden nicht vollständig gespeichert.'));
  }
  function Results({ store }) {
    const run = runOf(store), rows = R.tasks(run);
    const status = { completed: 'Abgeschlossen', cancelled: 'Abgebrochen', failed: 'Fehlgeschlagen', running: 'Läuft', cancelling: 'Abbruch angefordert' };
    const runs = [...store.runs];
    if (run && !runs.some(item => item.id === run.id)) runs.unshift({ ...run, hasResult: Boolean(run.result) });
    return h('div', { class: 'cm-results', id: 'cm-results' },
      h('div', { class: 'cm-analysis-toolbar' },
        h(Field, { id: 'cm-result-run', label: 'Simulationslauf', value: run?.id || '', disabled: store.runLoading, options: [{ value: '', label: 'Lauf auswählen', disabled: true }, ...runs.map(item => ({ value: item.id, label: (item.scenarioName || 'Unbenannt') + ' | ' + date(item.startedAt) + ' | ' + status[item.status] + ' | ' + item.id.slice(0, 8), disabled: !item.hasResult }))], onChange: id => store.selectRun(id) }),
        h(Button, { icon: 'reset', title: 'Simulationsläufe aktualisieren', disabled: store.runsLoading, onClick: () => store.refreshRuns() }),
        h(Field, { id: 'cm-result-time-unit', label: 'Zeitanzeige', value: store.resultTimeUnit, options: [['auto', 'Automatisch'], ['s', 'Sekunden'], ['min', 'Minuten'], ['h', 'Stunden'], ['day', 'Tage']].map(([value, label]) => ({ value, label })), onChange: value => set(store, 'resultTimeUnit', value) })),
      store.runsError && h(Note, { error: true }, store.runsError),
      !run?.result ? h(Note, null, 'Wählen Sie einen abgeschlossenen Lauf oder starten Sie eine Simulation.') : h('div', null,
        h(Freshness, { store, run }),
        h(HeatmapControls, { store, run, rows }),
        h('nav', { class: 'cm-actions cm-result-tabs', 'aria-label': 'Ergebnisanalysen' }, [['overview', 'Überblick'], ['tasks', 'Aufgaben (' + rows.length + ')'], ['resources', 'Ressourcen (' + Object.keys(run.result.resources).length + ')'], ['parameters', 'Laufparameter']].map(([value, label]) => h(Button, { key: value, text: label, primary: store.resultSection === value, onClick: () => set(store, 'resultSection', value) }))),
        store.resultSection === 'tasks' ? h(TaskAnalysis, { store, run, rows }) : store.resultSection === 'resources' ? h(Resources, { store, run }) : store.resultSection === 'parameters' ? h(Parameters, { run }) : h(Overview, { store, run })));
  }
  UI.Results = Results;
})();
