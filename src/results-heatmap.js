(function() {
  'use strict';
  const UI = window.CaMundetUI, R = window.CaMundetResults, C = window.CaMundetComparison;
  const { h, Button } = UI;
  const render = window.vendor.propertiesPanel.preact.root.render;
  function theme(node) {
    const panel = document.querySelector('.bio-properties-panel');
    if (!panel) return;
    const style = getComputedStyle(panel);
    for (const token of ['surface', 'surface-subtle', 'text', 'text-subtle', 'border-subtle', 'primary', 'focus', 'danger']) {
      const value = style.getPropertyValue('--bio-' + token).trim();
      if (value) node.style.setProperty('--bio-' + token, value);
      else node.style.removeProperty('--bio-' + token);
    }
  }
  function tooltip(store, id) {
    const overlays = store.modeler.get('overlays');
    overlays.remove({ type: 'camundet-heat-tooltip' });
    const pair = store.differenceMapActive() ? store.comparisonPair() : null;
    if (!store.heatmapEnabled && !pair) return;
    const metric = store.comparisonMetric || 'waiting', spec = C.taskMetrics[metric];
    const change = pair ? C.taskRows(pair.reference, pair.candidate, metric).find(row => row.id === id) : null;
    const run = store.analysisRun, task = pair ? change || (store.nodes.get(id) ? { name: store.nodes.get(id).businessObject.name || id, state: 'unmapped' } : null) : R.tasks(run).find(row => row.id === id);
    const element = store.modeler.get('elementRegistry').get(id);
    if (!task || !element) return;
    const html = document.createElement('div'); html.className = 'cm-panel cm-heat-tooltip'; html.setAttribute('role', 'tooltip');
    theme(html);
    const content = pair ? h('div', null, h('strong', null, task.name), h('span', { class: 'cm-hint' }, 'Δ ' + spec.label),
      change ? h('dl', { class: 'cm-analysis-facts' },
        h('dt', null, 'Referenz'), h('dd', null, UI.comparisonValueText(change.reference, spec, pair.reference, store.resultTimeUnit)),
        h('dt', null, 'Vergleich'), h('dd', null, UI.comparisonValueText(change.value, spec, pair.candidate, store.resultTimeUnit)),
        h('dt', null, 'Δ absolut'), h('dd', null, UI.comparisonDeltaText(change, spec, pair.candidate, store.resultTimeUnit)),
        h('dt', null, 'Δ relativ'), h('dd', null, UI.comparisonDeltaText(change, spec, pair.candidate, store.resultTimeUnit, true))) : null,
      task.state !== 'paired' && h('span', { class: 'cm-hint' }, C.statusLabels[task.state] || 'Nicht in den ausgewählten Läufen')) : h('div', null, h('strong', null, task.name),
      h('dl', { class: 'cm-analysis-facts' },
        h('dt', null, 'Abgeschlossen'), h('dd', null, R.number(task.completed)),
        h('dt', null, 'Ø Bearbeitung'), h('dd', null, R.time(task.processing, store.resultTimeUnit)),
        h('dt', null, 'Ø Wartezeit'), h('dd', null, R.time(task.waiting, store.resultTimeUnit)),
        h('dt', null, 'Fixkosten, Summe'), h('dd', null, R.money(task.cost, run.currency))),
       !R.observed(run, id) && h('span', { class: 'cm-hint' }, 'Keine abgeschlossene Ausführung.'));
    render(content, html);
    const view = store.modeler.get('canvas').viewbox(), zoom = view.scale || 1;
    const width = Math.min(260, Math.max(120, view.outer.width - 16));
    html.style.width = width + 'px';
    const left = Math.max(view.x + 8 / zoom - element.x, Math.min(0, view.x + view.width - element.x - (width + 8) / zoom));
    let top = element.height + 6;
    if ((element.y + top - view.y) * zoom + 170 > view.outer.height - 8) top = -178 / zoom;
    top = Math.max(view.y + 8 / zoom - element.y, top);
    overlays.add(element, 'camundet-heat-tooltip', { position: { top, left }, scale: false, html });
  }
  function draw(store) {
    if (!store.modeler || store.destroyed) return;
    if (store.differenceMapActive()) { drawDifference(store); return; }
    if (store.heatmapLegend) theme(store.heatmapLegend);
    const run = store.analysisRun;
    const key = [Boolean(store.heatmapEnabled), run?.id, store.heatmapMetric, store.resultTimeUnit, store.resultTask, store.modelRevision, store.resultFreshness?.state].join('|');
    if (key === store.heatmapKey) return;
    store.heatmapKey = key;
    const overlays = store.modeler.get('overlays');
    overlays.remove({ type: 'camundet-heatmap' }); overlays.remove({ type: 'camundet-heat-tooltip' });
    if (store.heatmapLegend) { render(null, store.heatmapLegend); store.heatmapLegend.remove(); store.heatmapLegend = null; }
    if (!store.heatmapEnabled || !run?.result) return;
    const rows = R.tasks(run), metric = store.heatmapMetric || 'waiting', range = R.scale(rows, metric);
    for (const task of rows) {
      const element = store.modeler.get('elementRegistry').get(task.id);
      if (!element || element.labelTarget) continue;
      const color = R.color(task[metric], range);
      const html = document.createElement('div');
      html.className = 'cm-heatmap-task' + (!color ? ' is-missing' : '') + (store.resultTask === task.id ? ' is-selected' : '');
      html.dataset.task = task.id; html.dataset.metric = metric; html.dataset.value = R.finite(task[metric]) ? String(task[metric]) : '';
      html.setAttribute('aria-hidden', 'true');
      html.style.width = element.width + 'px'; html.style.height = element.height + 'px';
      if (color) { html.style.backgroundColor = color + '42'; html.style.borderColor = color; }
      overlays.add(element, 'camundet-heatmap', { position: { top: 0, left: 0 }, html });
    }
    const legend = store.heatmapLegend = document.createElement('div');
    legend.className = 'cm-panel cm-heatmap-canvas-legend';
    theme(legend);
    const unit = R.unitFor(range.max || 0, store.resultTimeUnit);
    render(h('div', null,
      h('div', { class: 'cm-section-heading' }, h('strong', null, R.metrics[metric].label), h(Button, { icon: 'close', title: 'Heatmap ausblenden', onClick: () => { store.heatmapEnabled = false; store.changed(); } })),
      h('span', { class: 'cm-hint' }, R.metrics[metric].scope + (run.result.replications?.count > 1 ? ', gemittelt je Wiederholung' : '')),
      range.count ? h('div', null, h('div', { class: 'cm-heatmap-gradient' }), h('div', { class: 'cm-heatmap-scale' }, h('span', null, R.metricText(range.min, metric, run, unit)), h('span', null, range.min === range.max ? 'Werte gleich' : R.metricText(range.max, metric, run, unit)))) : h('span', { class: 'cm-hint' }, 'Keine beobachteten Werte'),
      h('span', { class: 'cm-heatmap-empty' }, h('i', null), 'Keine Beobachtung / Wert fehlt'),
      store.resultFreshness?.state === 'stale' && h('strong', { class: 'cm-error' }, 'Veralteter Lauf')), legend);
    store.modeler.get('canvas').getContainer().appendChild(legend);
  }
  function drawDifference(store) {
    const pair = store.comparisonPair(), metric = store.comparisonMetric || 'waiting';
    const key = ['difference', pair.reference.id, pair.candidate.id, metric, store.resultTimeUnit, store.comparisonTask, store.modelRevision, store.comparisonModelState].join('|');
    if (store.heatmapLegend) theme(store.heatmapLegend);
    if (store.heatmapKey === key) return;
    store.heatmapKey = key;
    const overlays = store.modeler.get('overlays');
    overlays.remove({ type: 'camundet-heatmap' }); overlays.remove({ type: 'camundet-heat-tooltip' });
    dispose(store);
    const policy = C.compatibility(pair.reference, pair.candidate);
    const rows = C.taskRows(pair.reference, pair.candidate, metric, policy), range = C.diverging(rows);
    const ids = new Set(rows.map(row => row.id));
    for (const element of store.tasks()) if (!ids.has(element.id)) rows.push({ id: element.id, name: element.businessObject.name || element.id, state: 'unmapped', absolute: null });
    for (const row of rows) {
      const element = store.modeler.get('elementRegistry').get(row.id);
      if (!element || element.labelTarget) continue;
      const color = row.state === 'paired' ? C.color(row.unchanged ? 0 : row.absolute, range) : null;
      const html = document.createElement('div'); theme(html);
      html.className = 'cm-heatmap-task cm-difference-task cm-difference-' + row.state + (row.id === store.comparisonTask ? ' is-selected' : '');
      html.dataset.task = row.id; html.dataset.metric = metric; html.dataset.state = row.state; html.dataset.delta = row.absolute ?? '';
      html.setAttribute('aria-hidden', 'true'); html.style.width = element.width + 'px'; html.style.height = element.height + 'px';
      if (color) { html.style.backgroundColor = color + '42'; html.style.borderColor = color; }
      if (row.state === 'added' || row.state === 'removed') { const badge = document.createElement('span'); badge.className = 'cm-difference-badge'; badge.textContent = row.state === 'added' ? '+' : '−'; html.appendChild(badge); }
      overlays.add(element, 'camundet-heatmap', { position: { top: 0, left: 0 }, html });
    }
    const legend = store.heatmapLegend = document.createElement('div'); legend.className = 'cm-panel cm-heatmap-canvas-legend cm-difference-legend'; theme(legend);
    const spec = C.taskMetrics[metric], unit = R.unitFor(range.max, store.resultTimeUnit);
    const negative = { absolute: -range.max, relative: null }, positive = { absolute: range.max, relative: null };
    render(h('div', null,
      h('div', { class: 'cm-section-heading' }, h('strong', null, 'Differenz: ' + spec.label), h(Button, { icon: 'close', title: 'Differenz-Heatmap ausblenden', onClick: () => { store.comparisonHeatmapEnabled = false; store.changed(); } })),
      h('span', { class: 'cm-hint' }, pair.reference.scenarioName + ' → ' + pair.candidate.scenarioName),
      h('span', { class: 'cm-hint' }, spec.scope + (pair.reference.result.replications?.count > 1 || pair.candidate.result.replications?.count > 1 ? ', Mittel je Wiederholung' : '')),
      range.count > 0 && h('div', { class: 'cm-difference-gradient' }),
      range.count > 0 && h('div', { class: 'cm-heatmap-scale' }, h('span', null, UI.comparisonDeltaText(negative, spec, pair.candidate, unit)), h('span', null, '0'), h('span', null, UI.comparisonDeltaText(positive, spec, pair.candidate, unit))),
      range.count > 0 && range.max === 0 && h('span', { class: 'cm-hint' }, 'Vergleichbare Werte unverändert.'),
      h('span', { class: 'cm-hint' }, 'Blau: niedriger. Rot: höher. Keine automatische Bewertung.'),
      !range.count && h('span', { class: 'cm-error' }, 'Keine vergleichbaren Werte.'),
      h('div', { class: 'cm-difference-state-legend' }, h('span', null, '+ Hinzugefügt'), h('span', null, '− Entfernt'), h('span', null, 'Schraffur: nicht vergleichbar')),
      store.comparisonModelState !== 'current' && h('strong', { class: 'cm-error' }, store.comparisonModelState === 'different' ? 'Das aktuelle Diagramm weicht vom Laufmodell ab.' : 'Der aktuelle Diagrammstand ist nicht vollständig geprüft.'),
      (policy.restricted || policy.cohort || (metric === 'cost' && !policy.currency)) && h('strong', { class: 'cm-error' }, 'Eingeschränkte Vergleichbarkeit')), legend);
    store.modeler.get('canvas').getContainer().appendChild(legend);
  }
  function dispose(store) {
    if (store.heatmapLegend) { render(null, store.heatmapLegend); store.heatmapLegend.remove(); store.heatmapLegend = null; }
  }
  UI.drawHeatmap = draw; UI.showHeatmapTooltip = tooltip; UI.disposeHeatmap = dispose;
})();
