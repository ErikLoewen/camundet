(function() {
  'use strict';
  const UI = window.CaMundetUI, R = window.CaMundetResults;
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
    if (!store.heatmapEnabled) return;
    const run = store.analysisRun, task = R.tasks(run).find(row => row.id === id);
    const element = store.modeler.get('elementRegistry').get(id);
    if (!task || !element) return;
    const html = document.createElement('div'); html.className = 'cm-panel cm-heat-tooltip'; html.setAttribute('role', 'tooltip');
    theme(html);
    render(h('div', null, h('strong', null, task.name),
      h('dl', { class: 'cm-analysis-facts' },
        h('dt', null, 'Abgeschlossen'), h('dd', null, R.number(task.completed)),
        h('dt', null, 'Ø Bearbeitung'), h('dd', null, R.time(task.processing, store.resultTimeUnit)),
        h('dt', null, 'Ø Wartezeit'), h('dd', null, R.time(task.waiting, store.resultTimeUnit)),
        h('dt', null, 'Fixkosten, Summe'), h('dd', null, R.money(task.cost, run.currency))),
      !R.observed(run, id) && h('span', { class: 'cm-hint' }, 'Keine abgeschlossene Ausführung.')), html);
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
  function dispose(store) {
    if (store.heatmapLegend) { render(null, store.heatmapLegend); store.heatmapLegend.remove(); store.heatmapLegend = null; }
  }
  UI.drawHeatmap = draw; UI.showHeatmapTooltip = tooltip; UI.disposeHeatmap = dispose;
})();
