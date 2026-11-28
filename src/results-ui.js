(function() {
  'use strict';
  const UI = window.CaMundetUI, R = window.CaMundetResults, P = window.CaMundetProject;
  const { h, Button, Field, Section, Note, Info, Toggle, Chip } = UI;
  const { MetricCard, ChartCard, Ring, Value, Bar } = UI;
  const F = R.display;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  const date = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('de-DE') : 'Zeitpunkt nicht gespeichert';
  const set = (store, key, value) => { store[key] = value; store.changed(); };
  const runOf = store => store.analysisRun;
  const multi = run => (run.result.replications?.count || run.parameters?.run?.replications || 1) > 1;
  const numeric = value => h(Value, { text: F.number(value), exact: F.exact(value) });
  const timed = (value, unit) => h(Value, { text: F.time(value, unit), exact: F.exact(value, ' s') });
  const priced = (value, currency) => h(Value, { text: F.money(value, currency), exact: F.exact(value, ' ' + (currency || 'EUR')) });
  const percent = value => h(Value, { text: F.percent(value), exact: F.exact(value * 100, ' %') + ' (Anteil: ' + F.exact(value) + ')' });
  const metricValue = (value, metric, run, unit) => R.metrics[metric]?.unit === 'time' ? timed(value, unit) : R.metrics[metric]?.unit === 'cost' ? priced(value, run.currency) : numeric(value);
  const metricLabel = (value, metric, run, unit) => R.metrics[metric]?.unit === 'time' ? F.time(value, unit) : R.metrics[metric]?.unit === 'cost' ? F.money(value, run.currency) : F.number(value);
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
  function HeatmapControls({ store, run, rows, hideToggle = false }) {
    const metric = store.heatmapMetric || 'waiting', range = R.scale(rows, metric);
    const unit = R.unitFor(range.max || 0, store.resultTimeUnit);
    return h('div', { class: 'cm-heatmap-controls' },
      !hideToggle && h(Toggle, { id: 'cm-heatmap-enabled', label: 'Heatmap im Diagramm', checked: Boolean(store.heatmapEnabled), onChange: value => set(store, 'heatmapEnabled', value) }),
      h(Field, { id: 'cm-heatmap-metric', label: 'Heatmap-Metrik', value: metric, options: Object.entries(R.metrics).map(([value, spec]) => ({ value, label: spec.label })), onChange: value => set(store, 'heatmapMetric', value) }),
      h(Info, { text: R.metrics[metric].scope + '. Höhere Werte sind stärker eingefärbt, nicht automatisch schlechter. Kosten enthalten nur Aufgabenfixkosten.' }),
      h('div', { class: 'cm-heatmap-legend', 'aria-label': 'Farbskala für ' + R.metrics[metric].label },
        range.count ? h('div', null, h('div', { class: 'cm-heatmap-gradient' }), h('div', { class: 'cm-heatmap-scale' }, h('span', null, R.metricText(range.min, metric, run, unit)), h('span', null, range.max === range.min ? 'Werte gleich' : R.metricText(range.max, metric, run, unit)))) : h('span', { class: 'cm-hint' }, 'Keine beobachteten Werte'),
        h('span', { class: 'cm-heatmap-empty' }, h('i', null), 'Keine abgeschlossene Ausführung oder fehlender Wert')));
  }
  function InstanceChart({ run }) {
    const process = run.result.process, total = process.completed + process.inFlight;
    const fraction = R.finite(total) && total > 0 ? process.completed / total : null;
    const averaged = multi(run);
    return h(ChartCard, { title: 'Prozessinstanzen', icon: 'check', className: 'cm-dashboard-instances' },
      h(Ring, { fraction, value: fraction === null ? '—' : F.percent(fraction), caption: fraction === null ? 'Keine Instanzen' : 'abgeschlossen', exact: fraction === null ? undefined : F.exact(fraction * 100, ' %'), label: F.number(process.completed) + ' abgeschlossene und ' + F.number(process.inFlight) + ' nicht abgeschlossene Instanzen' + (averaged ? ', im Mittel je Wiederholung' : '') }),
      h('div', { class: 'cm-instance-legend' },
        h('div', null, h('span', { class: 'cm-completed-label' }, averaged ? 'Ø abgeschlossen' : 'Abgeschlossen'), h('strong', null, numeric(process.completed))),
        h('div', null, h('span', { class: 'cm-inflight-label' }, averaged ? 'Ø nicht abgeschlossen' : 'Nicht abgeschlossen'), h('strong', null, numeric(process.inFlight)))),
      h('dl', { class: 'cm-analysis-facts cm-instance-facts' }, h('dt', null, averaged ? 'Ø begonnen' : 'Begonnen'), h('dd', null, numeric(process.started)), h('dt', null, 'Durchsatz'), h('dd', null, process.started > 0 ? h('span', null, numeric(process.throughputPerHour), ' Instanzen/h') : 'Nicht verfügbar')));
  }
  function TimeCharts({ store, run, rows }) {
    return h(ChartCard, { title: 'Aufgabenzeiten', icon: 'clock', className: 'cm-dashboard-times', action: h(Button, { text: 'Alle Aufgaben', onClick: () => set(store, 'resultSection', 'tasks') }), caption: 'Mittelwerte abgeschlossener Ausführungen' },
      h('div', { class: 'cm-time-panels' }, [['processing', 'Bearbeitungszeit'], ['waiting', 'Wartezeit']].map(([metric, label]) => {
        const sorted = R.sorted(rows, metric).slice(0, 5), range = R.scale(rows, metric);
        return h('div', { key: metric, class: 'cm-time-chart cm-time-chart-' + metric }, h('h4', null, label, h(Info, { text: 'Eigene Skala je Diagramm. ' + (metric === 'waiting' ? 'Ressourcen- und Kalenderwartezeit werden addiert.' : 'Tatsächlich bereitgestellte Bearbeitungszeiten der Aufgaben.') + (rows.length > 5 ? ' Die fünf höchsten Werte sind sichtbar.' : '') })),
          sorted.length ? h('div', { class: 'cm-chart-rows' }, sorted.map(task => h('div', { key: task.id, class: 'cm-time-row', 'data-chart-task': task.id, 'data-chart-metric': metric, 'data-chart-value': task[metric] ?? '' },
            h('div', { class: 'cm-chart-row-heading' }, h('button', { type: 'button', title: task.name, onClick: () => store.selectResultTask(task.id) }, task.name), h('strong', null, task[metric] === null ? 'Keine Beobachtung' : timed(task[metric], store.resultTimeUnit))),
            R.finite(task[metric]) && h(Bar, { fraction: range.max > 0 ? task[metric] / range.max : 0, label: label + ': ' + F.time(task[metric], store.resultTimeUnit) })))) : h(Note, null, 'Keine Aufgabenkennzahlen vorhanden.'));
      })));
  }
  function ResourceChart({ store, run }) {
    const resources = Object.entries(run.result.resources || {}).sort((a, b) => b[1].utilization - a[1].utilization).slice(0, 5);
    return h(ChartCard, { title: 'Ressourcenauslastung', icon: 'users', className: 'cm-dashboard-resources', action: h(Button, { icon: 'target', title: 'Ressourcenanalyse öffnen', onClick: () => set(store, 'resultSection', 'resources') }) },
      resources.length ? h('div', { class: 'cm-chart-rows' }, resources.map(([id, resource]) => {
        const visual = store.resources[id] ? store.visual(id) : P.ProjectStore.prototype.visual.call({ resources: run.parameters?.resources || {}, appearance: run.appearance || {} }, id);
        return h('div', { key: id, class: 'cm-resource-chart-row', 'data-chart-resource': id }, h('div', { class: 'cm-chart-row-heading' }, h(ResourceChip, { store, run, id }), h('strong', null, percent(resource.utilization))),
          h(Bar, { fraction: resource.utilization, color: /^#[0-9a-f]{6}$/i.test(visual.color) ? visual.color : P.colors[0], label: 'Auslastung: ' + F.percent(resource.utilization) }));
      })) : h(Note, null, 'Keine Ressourcenkennzahlen vorhanden.'));
  }
  function CostChart({ run }) {
    const parts = R.costParts(run), total = run.result.process.totalCost;
    const sum = parts?.reduce((value, part) => value + part.value, 0);
    const reconciled = parts && R.finite(total) && total >= 0 && parts.every(part => part.value >= 0) && Math.abs(sum - total) <= Math.max(1, total) * 1e-8;
    return h(ChartCard, { title: 'Kostenstruktur', icon: 'coins', className: 'cm-dashboard-costs', action: h(Info, { text: 'Native Kostensummen, bei mehreren Wiederholungen gemittelt je Wiederholung. Aufgabenfixkosten enthalten keine anteiligen Ressourcenkosten.' }) },
      reconciled ? h('div', null,
        total > 0 && h('div', { class: 'cm-cost-stack', role: 'img', 'aria-label': parts.map(part => part.label + ': ' + F.money(part.value, run.currency)).join(', ') }, parts.map(part => h('span', { key: part.key, class: 'cm-cost-' + part.key, style: { width: (part.value / total * 100) + '%' }, title: part.label + ': ' + F.money(part.value, run.currency) }))),
        h('dl', { class: 'cm-cost-legend' }, parts.map(part => h('div', { key: part.key, 'data-cost-part': part.key, 'data-cost-value': part.value }, h('dt', { class: 'cm-cost-label cm-cost-' + part.key }, part.label), h('dd', null, priced(part.value, run.currency)))))) : h(Note, null, 'Kostenbestandteile sind nicht vollständig zuordenbar. Die Gesamtkosten bleiben als native Kennzahl verfügbar.'));
  }
  function Overview({ store, run }) {
    const process = run.result.process, unit = store.resultTimeUnit;
    const observed = process.completed > 0 && run.result.replications?.kpis?.['process.cycleTime.mean']?.n !== 0;
    const t = value => timed(observed ? value : null, unit);
    const repeat = multi(run) ? 'Mittel je Wiederholung' : 'Einzellauf';
    const cards = [
      ['Ø Durchlaufzeit', t(process.cycleTime?.mean), 'Abgeschlossene Instanzen', null, 'clock'],
      ['Ø Wartezeit', t(process.waitTime?.mean), 'Abgeschlossene Instanzen', null, 'waiting'],
      ['Ø Prozesskosten', priced(observed ? process.costPerCase : null, run.currency), 'Je abgeschlossener Instanz', null, 'coins'],
      ['Gesamtkosten', priced(process.totalCost, run.currency), multi(run) ? 'Ø Summe je Wiederholung' : 'Kostensumme im Lauf', 'Enthält bereits angefallene Kosten nicht abgeschlossener Instanzen. Keine Summe über sämtliche Wiederholungen.', 'coins']
    ];
    const statistics = [['mean', 'Mittelwert'], ['min', multi(run) ? 'Ø Minimum je Wiederholung' : 'Minimum'], ['max', multi(run) ? 'Ø Maximum je Wiederholung' : 'Maximum'], ['sd', multi(run) ? 'Ø Standardabweichung je Wiederholung' : 'Standardabweichung'], ['p50', multi(run) ? 'Ø 50. Perzentil je Wiederholung' : '50. Perzentil'], ['p90', multi(run) ? 'Ø 90. Perzentil je Wiederholung' : '90. Perzentil'], ['p95', multi(run) ? 'Ø 95. Perzentil je Wiederholung' : '95. Perzentil']];
    const cycleCI = run.result.replications?.kpis?.['process.cycleTime.mean'], waitCI = run.result.replications?.kpis?.['process.waitTime.mean'];
    return h('div', { class: 'cm-dashboard' },
      h('div', { class: 'cm-kpi-grid' }, cards.map(([label, value, detail, help, icon]) => h(MetricCard, { key: label, label, value, detail, help, icon }))),
      h('div', { class: 'cm-dashboard-visuals' }, h(InstanceChart, { run }), h(TimeCharts, { store, run, rows: R.tasks(run) }), h(CostChart, { run }), h(ResourceChart, { store, run })),
      h('details', { class: 'cm-statistics-details' }, h('summary', null, h(UI.Icon, { name: 'chart' }), 'Statistik und Beobachtungsumfang', h('span', { class: 'cm-hint' }, repeat)),
      h('div', { class: 'cm-analysis-columns' },
        h(Section, { title: 'Zeitstatistik', action: h(Info, { text: 'Zeiten beziehen sich auf abgeschlossene Instanzen. Bei mehreren Wiederholungen mittelt die Engine jede Kennzahl über die Wiederholungen mit Beobachtungen. Minima, Maxima und Perzentile sind deshalb keine gepoolten Extremwerte oder Perzentile sämtlicher Instanzen.' }) },
          h('table', { class: 'cm-table cm-stat-table' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Kennzahl'), h('th', { scope: 'col', class: 'cm-table-number' }, 'Durchlaufzeit'), h('th', { scope: 'col', class: 'cm-table-number' }, 'Wartezeit'))),
            h('tbody', null, statistics.map(([key, label]) => h('tr', { key }, h('th', { scope: 'row' }, label), h('td', { class: 'cm-table-number' }, t(process.cycleTime?.[key])), h('td', { class: 'cm-table-number' }, t(process.waitTime?.[key])))),
              run.result.replications && h('tr', null, h('th', { scope: 'row' }, '95-%-Konfidenzintervall des Mittelwerts'), h('td', { class: 'cm-table-number' }, cycleCI?.n >= 2 && cycleCI.ci95 ? h('span', null, timed(cycleCI.ci95[0], unit), ' bis ', timed(cycleCI.ci95[1], unit)) : 'Nicht verfügbar'), h('td', { class: 'cm-table-number' }, waitCI?.n >= 2 && waitCI.ci95 ? h('span', null, timed(waitCI.ci95[0], unit), ' bis ', timed(waitCI.ci95[1], unit)) : 'Nicht verfügbar'))))),
        h(Section, { title: 'Beobachtungsumfang' },
          h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Begonnene Instanzen'), h('dd', null, numeric(process.started)), h('dt', null, 'Abgeschlossene Wiederholungen'), h('dd', null, numeric(run.result.completedReplications ?? run.result.replications?.count ?? (run.status === 'completed' ? 1 : 0))), h('dt', null, 'Durchsatz'), h('dd', null, process.started > 0 ? h('span', null, numeric(process.throughputPerHour), ' Instanzen/h') : 'Nicht verfügbar'), cycleCI && h('dt', null, 'Wiederholungen mit Durchlaufzeit'), cycleCI && h('dd', null, numeric(cycleCI.n))),
          h(Note, null, multi(run) ? 'Instanzzahlen und Kostensummen sind Mittelwerte je Wiederholung.' : 'Kennzahlen stammen aus einer Wiederholung.'),
          h(Note, null, 'Die Engine liefert keine durchschnittliche Bearbeitungszeit je Prozess. Die Aufgabenanalyse enthält die verfügbaren Bearbeitungszeiten.')))),
      run.result.warnings?.length > 0 && h(Section, { title: 'Hinweise der Engine' }, h('ul', { class: 'cm-engine-warnings' }, run.result.warnings.map((warning, i) => h('li', { key: i }, warning)))));
  }
  function TaskDetail({ store, run, task }) {
    if (!task) return h(Section, { title: 'Aufgabendetails' }, h(Note, null, 'Wählen Sie eine Aufgabe in der Tabelle oder im Diagramm.'));
    const element = task.raw, unit = store.resultTimeUnit, has = R.observed(run, task.id);
    const rows = [['Mittelwert', 'mean'], [multi(run) ? 'Ø Minimum je Wiederholung' : 'Minimum', 'min'], [multi(run) ? 'Ø Maximum je Wiederholung' : 'Maximum', 'max'], [multi(run) ? 'Ø Summe je Wiederholung' : 'Summe', 'total']];
    const assignments = run.parameters?.elements?.[task.id]?.resources || [];
    return h(Section, { title: task.name, action: h(Button, { icon: 'target', title: 'Aufgabe im Diagramm auswählen', disabled: !store.modeler?.get('elementRegistry').get(task.id), onClick: () => store.selectResultTask(task.id, true) }) },
      !has && h(Note, null, 'Keine abgeschlossene Ausführung. Zeitmittelwerte sind nicht verfügbar.'),
      h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Gestartet'), h('dd', null, numeric(element.started)), h('dt', null, 'Abgeschlossen'), h('dd', null, numeric(element.completed)), h('dt', null, 'Aufgabenfixkosten, Summe'), h('dd', null, priced(element.fixedCostTotal, run.currency)), h('dt', null, 'Ø Warteschlangenlänge'), h('dd', null, numeric(element.queueLength?.mean)), h('dt', null, multi(run) ? 'Ø maximale Warteschlangenlänge' : 'Maximale Warteschlangenlänge'), h('dd', null, numeric(element.queueLength?.max))),
      h('details', { class: 'cm-statistics-details' }, h('summary', null, 'Ausführliche Zeitstatistik'),
      h('table', { class: 'cm-table cm-stat-table' }, h('caption', null, 'Zeiten abgeschlossener Ausführungen'), h('thead', null, h('tr', null, ['Kennzahl', 'Bearbeitung', 'Ressourcenwartezeit', 'Kalenderwartezeit'].map((label, index) => h('th', { scope: 'col', key: label, class: index ? 'cm-table-number' : '' }, label)))),
        h('tbody', null, rows.map(([label, key]) => h('tr', { key }, h('th', { scope: 'row' }, label), ['processing', 'resourceWait', 'offHoursWait'].map(field => h('td', { key: field, class: 'cm-table-number' }, timed(has ? element[field]?.[key] : null, unit)))))))),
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
        h('table', { class: 'cm-table cm-table-responsive cm-task-table' }, h('thead', null, h('tr', null, columns.map(([key, label]) => h('th', { key, scope: 'col', class: key === 'name' ? 'cm-table-label' : 'cm-table-number', 'aria-sort': sort.key === key ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none' }, h('button', { type: 'button', onClick: () => change(key) }, label, sort.key === key ? sort.direction === 'asc' ? ' ↑' : ' ↓' : ''))), h('th', { scope: 'col', class: 'cm-table-action' }, 'Diagramm'))),
          h('tbody', null, sorted.map(task => h('tr', { key: task.id, class: store.resultTask === task.id ? 'is-selected' : '', 'data-task': task.id },
            h('th', { scope: 'row' }, h('button', { type: 'button', class: 'cm-table-link', 'aria-current': store.resultTask === task.id ? 'true' : undefined, onClick: () => store.selectResultTask(task.id) }, task.name)),
            h('td', { class: 'cm-table-number', 'data-label': 'Abgeschlossen' }, numeric(task.completed)),
            ...['processing', 'waiting', 'cost'].map(key => h('td', { key, class: 'cm-table-number', 'data-label': key === 'processing' ? 'Ø Bearbeitung' : key === 'waiting' ? 'Ø Wartezeit' : 'Fixkosten, Summe' }, metricValue(task[key], key, run, store.resultTimeUnit), key === metric && R.finite(task[key]) && h(Bar, { fraction: range.max > 0 ? task[key] / range.max : 0, color: R.color(task[key], range), label: R.metrics[key].label + ': ' + metricLabel(task[key], key, run, store.resultTimeUnit) }))),
            h('td', { class: 'cm-table-action', 'data-label': 'Diagramm' }, h(Button, { icon: 'target', title: 'Im Diagramm auswählen: ' + task.name, disabled: !store.modeler?.get('elementRegistry').get(task.id), onClick: () => store.selectResultTask(task.id, true) }))))))),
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
          h('div', { class: 'cm-section-heading' }, h(ResourceChip, { store, run, id }), h('strong', null, percent(resource.utilization))),
          h(Bar, { fraction: resource.utilization, color: /^#[0-9a-f]{6}$/i.test(visual.color) ? visual.color : P.colors[0], label: 'Auslastung: ' + F.percent(resource.utilization) }),
          h('dl', { class: 'cm-analysis-facts' }, h('dt', null, 'Kapazität im Lauf'), h('dd', null, capacity), h('dt', null, 'Belegte Ressourcenzeit'), h('dd', null, timed(resource.busyTime, store.resultTimeUnit)), h('dt', null, 'Ressourcenfixkosten'), h('dd', null, priced(resource.fixedCost, run.currency)), h('dt', null, 'Zeitabhängige Kosten'), h('dd', null, priced(resource.unitCost, run.currency)), h('dt', null, 'Gesamtkosten'), h('dd', null, priced(resource.totalCost, run.currency))),
          waiting.length ? h('div', null, h('strong', null, 'Wartezeiten prüfen'), h(Info, { text: 'Zugeordnete Aufgaben mit tatsächlich beobachteter Ressourcenwartezeit. Dies ist ein Prüfhinweis, kein Beweis für einen Engpass dieses Ressourcenprofils. Kalenderwartezeit ist nicht enthalten.' }), h('ul', { class: 'cm-result-task-links' }, waiting.map(task => h('li', { key: task.id }, h('button', { type: 'button', onClick: () => store.selectResultTask(task.id, true) }, task.name + ': ', timed(task.raw.resourceWait.mean, store.resultTimeUnit), ' im Mittel'))))) : h(Note, null, resource.busyTime === 0 ? 'Keine beobachtete Belegung.' : 'Keine Ressourcenwartezeit an zugeordneten Aufgaben beobachtet.'));
      })),
      !Object.keys(run.result.resources || {}).length && h(Note, null, 'Dieser Lauf enthält keine Ressourcenkennzahlen.'));
  }
  function Parameters({ run }) {
    const parameters = run.normalizedParameters?.run || run.parameters?.run || {};
    return h(Section, { title: 'Verwendeter Eingabestand' },
      h('dl', { class: 'cm-analysis-facts' }, [
        ['Szenario', run.scenarioName], ['Ausgeführt am', date(run.startedAt)], ['Beendet am', date(run.finishedAt)], ['Lauf-ID', run.id],
        ['Simulationsbeginn', parameters.start || 'Nicht angegeben'], ['Simulationsdauer', timed(parameters.duration)], ['Aufwärmphase', parameters.warmup === undefined ? 'Nativer Standard' : timed(parameters.warmup)],
        ['Angeforderte Wiederholungen', parameters.replications === undefined ? 'Nativer Standard' : R.number(parameters.replications)], ['Zufallsstartwert', parameters.seed === undefined ? 'Nativer Standard' : R.number(parameters.seed)], ['Währung', run.currency || 'EUR (Darstellungsstandard)']
      ].flatMap(([label, value]) => [h('dt', { key: label + '-label' }, label), h('dd', { key: label }, value)])),
      h('details', null, h('summary', null, 'Aufgelöste Szenarioparameter'), h('pre', { class: 'cm-parameter-json' }, JSON.stringify(run.parameters, null, 2))),
      run.normalizedParameters && h('details', null, h('summary', null, 'Von der Engine normalisierte Parameter'), h('pre', { class: 'cm-parameter-json' }, JSON.stringify(run.normalizedParameters, null, 2))),
      h(Note, null, run.outputPath ? 'Laufdateien: ' + run.outputPath : 'Die Laufdateien wurden nicht vollständig gespeichert.'));
  }
  function Results({ store }) {
    const run = runOf(store), rows = R.tasks(run), comparing = store.resultSection === 'compare';
    const status = { completed: 'Abgeschlossen', cancelled: 'Abgebrochen', failed: 'Fehlgeschlagen', running: 'Läuft', cancelling: 'Abbruch angefordert' };
    const runs = [...store.runs];
    if (run && !runs.some(item => item.id === run.id)) runs.unshift({ ...run, hasResult: Boolean(run.result) });
    const labels = new Map(), occurrences = new Map();
    for (const item of runs) {
      const base = (item.scenarioName || 'Unbenannt') + ' | ' + date(item.startedAt) + (item.status === 'completed' ? '' : ' | ' + status[item.status]);
      const occurrence = (occurrences.get(base) || 0) + 1; occurrences.set(base, occurrence);
      labels.set(item.id, base + (occurrence > 1 ? ' (' + occurrence + ')' : ''));
    }
    return h('div', { class: 'cm-results', id: 'cm-results' },
      h('div', { class: 'cm-analysis-toolbar' },
        h('div', { class: 'cm-analysis-title' }, h('h2', null, 'Prozessanalyse')),
        !comparing && h(Field, { id: 'cm-result-run', label: 'Simulationslauf', value: run?.id || '', disabled: store.runLoading, options: [{ value: '', label: 'Lauf auswählen', disabled: true }, ...runs.map(item => ({ value: item.id, label: labels.get(item.id), disabled: !item.hasResult }))], onChange: id => store.selectRun(id) }),
        h(Button, { icon: 'reset', title: 'Simulationsläufe aktualisieren', disabled: store.runsLoading, onClick: () => store.refreshRuns() })),
      store.runsError && h(Note, { error: true }, store.runsError),
      !comparing && run?.result && h(UI.CurrencyHint, { store, missing: !run.currency }),
      !run?.result && !comparing ? h('div', null, h(Button, { text: 'Vergleich', onClick: () => set(store, 'resultSection', 'compare') }), h(Note, null, 'Wählen Sie einen abgeschlossenen Lauf oder starten Sie eine Simulation.')) : h('div', null,
        !comparing && h(Freshness, { store, run }),
        h('div', { class: 'cm-result-control-row' },
          h('nav', { class: 'cm-actions cm-result-tabs cm-subnav', 'aria-label': 'Ergebnisanalysen' }, [['overview', 'Überblick'], ['tasks', 'Aufgaben (' + rows.length + ')'], ['resources', 'Ressourcen (' + Object.keys(run?.result?.resources || {}).length + ')'], ['compare', 'Vergleich'], ['parameters', 'Laufdetails']].map(([value, label]) => h(Button, { key: value, text: label, primary: store.resultSection === value, current: store.resultSection === value, onClick: () => set(store, 'resultSection', value) }))),
          h('div', { class: 'cm-result-display-controls' }, !comparing && h(Toggle, { id: 'cm-heatmap-enabled', label: store.differenceMapActive() ? 'Differenz-Heatmap' : 'Heatmap', checked: store.differenceMapActive() || Boolean(store.heatmapEnabled), onChange: value => { if (store.differenceMapActive()) store.comparisonHeatmapEnabled = value; else store.heatmapEnabled = value; store.changed(); } }),
            h('details', { class: 'cm-display-settings', onKeyDown: event => { if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary').focus(); } } }, h('summary', null, h(UI.Icon, { name: 'settings' }), 'Darstellung'), h('div', { class: 'cm-display-settings-body' },
              !comparing && !store.differenceMapActive() && h(HeatmapControls, { store, run, rows, hideToggle: true }),
              !comparing && store.differenceMapActive() && h(Note, null, 'Die Differenzmetrik wählen Sie im Reiter Vergleich.'),
              h(Field, { id: 'cm-result-time-unit', label: 'Zeitanzeige', value: store.resultTimeUnit, options: [['auto', 'Automatisch'], ['s', 'Sekunden'], ['min', 'Minuten'], ['h', 'Stunden'], ['day', 'Tage']].map(([value, label]) => ({ value, label })), onChange: value => set(store, 'resultTimeUnit', value) }))))),
        comparing ? h(UI.Comparison, { store }) : !run?.result ? h(Note, null, 'Kein Einzellauf ausgewählt.') : store.resultSection === 'tasks' ? h(TaskAnalysis, { store, run, rows }) : store.resultSection === 'resources' ? h(Resources, { store, run }) : store.resultSection === 'parameters' ? h(Parameters, { run }) : h(Overview, { store, run })));
  }
  UI.Results = Results;
})();
