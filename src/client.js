(function() {
  'use strict';
  const T = window.CaMundetTiming;
  const P = window.CaMundetProject;
  const A = window.CaMundetArrivals;
  const UI = window.CaMundetUI;
  const vendor = window.vendor.propertiesPanel;
  const h = vendor.preact.root.createElement;
  const { SelectEntry, NumberFieldEntry } = vendor.common;
  const labels = {
    value: 'Dauer', min: 'Minimum', max: 'Maximum', mode: 'Häufigster Wert',
    mean: 'Mittelwert', sd: 'Standardabweichung', shape: 'Formparameter',
    scale: 'Skalenparameter', k: 'Anzahl der Phasen', alpha: 'Formparameter Alpha',
    beta: 'Formparameter Beta', n: 'Anzahl der Versuche', p: 'Wahrscheinlichkeit'
  };
  const tooltips = {
    mean: 'Erwartete durchschnittliche Dauer.',
    mode: 'Am häufigsten auftretende Dauer.',
    alpha: 'Positiver, dimensionsloser Formparameter der Betaverteilung.',
    beta: 'Zweiter positiver, dimensionsloser Formparameter der Betaverteilung.',
    n: 'Anzahl unabhängiger Versuche bei der Binomialverteilung.',
    sd: 'Maß für die Streuung der Dauer um den Mittelwert.',
    shape: 'Dimensionsloser Parameter für die Form der Verteilung.',
    scale: 'Zeitlicher Skalenparameter der Verteilung.',
    k: 'Anzahl der Phasen. Der Mittelwert beschreibt die gesamte Dauer.',
    p: 'Wahrscheinlichkeit pro Versuch zwischen 0 und 1.'
  };
  function CaMundetScenario(eventBus) {
    const store = new window.CaMundetWorkspace.WorkspaceStore(() => {
      eventBus.fire('propertiesPanel.providersChanged');
      if (!store.destroyed) store.renderDialogs?.();
      if (!store.destroyed) store.workspaceRender?.();
      if (!store.overlayPending && store.modeler && !store.destroyed) {
        store.overlayPending = true;
        requestAnimationFrame(() => { store.overlayPending = false; if (!store.destroyed) drawIndicators(store); });
      }
    });
    eventBus.on('diagram.destroy', () => { UI.disposeHeatmap(store); store.destroyed = true; clearTimeout(store.simulationTimer); clearTimeout(store.resultCheckTimer); if (store.simulationRunning()) store.cancelSimulation(); });
    eventBus.on('commandStack.changed', () => { store.modelRevision = (store.modelRevision || 0) + 1; store.scheduleResultCheck(); });
    eventBus.on('import.done', () => { store.modelRevision = (store.modelRevision || 0) + 1; store.heatmapKey = null; store.scheduleResultCheck(); });
    eventBus.on('element.hover', ({ element }) => { if (store.heatmapEnabled || store.differenceMapActive()) UI.showHeatmapTooltip(store, (element.labelTarget || element).id); });
    eventBus.on('element.out', () => { if (store.heatmapEnabled || store.differenceMapActive()) store.modeler?.get('overlays').remove({ type: 'camundet-heat-tooltip' }); });
    eventBus.on('element.click', ({ element }) => { const id = (element.labelTarget || element).id, pair = store.comparisonPair(); if (store.differenceMapActive() && (pair.reference.nodeTypes?.[id] === 'task' || pair.candidate.nodeTypes?.[id] === 'task')) { store.selectComparisonTask(id); store.openResults?.(); } else if (!store.differenceMapActive() && store.heatmapEnabled && store.analysisRun?.nodeTypes?.[id] === 'task') { store.selectResultTask(id); store.openResults?.(); } });
    eventBus.on('selection.changed', ({ newSelection }) => { const id = newSelection?.length === 1 ? newSelection[0].id : ''; if (store.differenceMapActive()) { if (store.comparisonTask !== id) store.selectComparisonTask(id); } else if (id && store.analysisRun?.nodeTypes?.[id] === 'task' && store.resultTask !== id) store.selectResultTask(id); });
    return store;
  }
  CaMundetScenario.$inject = [ 'eventBus' ];

  function drawIndicators(store) {
    UI.drawHeatmap(store);
    UI.drawProbabilityIndicators(store);
    const overlays = store.modeler.get('overlays');
    overlays.remove({ type: 'camundet-resources' });
    if (!store.indicators || !store.ready) return;
    for (const element of store.nodes.values()) {
      if (!P.is(element, 'Task') && !P.is(element, 'Lane')) continue;
      const items = store.resolved(element.id, 'resources').value?.items || [];
      if (!items.length) continue;
      const html = document.createElement('div');
      html.className = 'cm-overlay';
      const panel = document.querySelector('.bio-properties-panel');
      if (panel) {
        const style = getComputedStyle(panel);
        for (const [ key, token ] of [ [ 'surface', 'surface' ], [ 'subtle', 'surface-subtle' ], [ 'text', 'text' ], [ 'muted', 'text-subtle' ], [ 'border', 'border-subtle' ] ]) {
          const value = style.getPropertyValue('--bio-' + token).trim();
          if (value) html.style.setProperty('--cm-' + key, value);
        }
      }
      html.title = items.map(item => (store.resources[item.ref]?.name || item.ref) + ': ' + (item.quantity ?? 1)).join(', ');
      const chip = item => h(UI.Chip, { store, id: item.ref, suffix: item.quantity > 1 ? '×' + item.quantity : undefined });
      vendor.preact.root.render(h('div', { class: 'cm-actions' },
        items.slice(0, 2).map(chip), items.length > 2 && h('details', { class: 'cm-overlay-more' }, h('summary', { title: 'Weitere Ressourcen' }, '+' + (items.length - 2)), h('div', { class: 'cm-overlay-list' }, items.slice(2).map(chip)))), html);
      overlays.add(element, 'camundet-resources', { position: P.is(element, 'Lane') ? { top: 4, left: 38 } : { bottom: -6, left: 0 }, html });
    }
  }

  // A02 is read-only. Scenario editing belongs to later milestones.
  function SimulationInfo(props) {
    const { store, element } = props;
    const run = action => () => Promise.resolve().then(action).catch(error => {
        store.message = 'Die Aktion konnte nicht ausgeführt werden. ' + (error.message || String(error));
        store.changed();
    });
    const children = [ h('div', { class: 'cm-scenario', title: store.path }, h('span', { class: 'cm-hint' }, 'Aktives Szenario'), h('strong', null, store.effective?.name || (store.ready ? 'Unbenanntes Szenario' : 'Kein Szenario aktiv'))) ];
    if (P.is(element, 'Collaboration') && store.processes?.length > 1) children.push(h(UI.Field, { id: 'cm-process', label: 'Prozess', value: store.activeProcessId, options: store.processes.map(p => ({ value: p.id, label: p.name || p.id })), onChange: value => { store.activeProcessId = value; store.changed(); } }));
    children.push(h('div', { class: 'cm-actions cm-toolbar', role: 'toolbar', 'aria-label': 'Szenarioaktionen' },
      h(UI.Button, { id: 'cm-save', icon: 'save', title: 'Szenario speichern', disabled: !store.ready || store.busy, onClick: run(() => store.save()) }),
      h(UI.Button, { id: 'cm-open', icon: 'folder', title: 'Szenario laden', disabled: store.busy || !store.io, onClick: run(async () => {
      if (store.isDirty() && !await store.confirmDiscard()) return;
      const paths = await store.dialog.showOpenFilesDialog({ title: 'Szenario laden', filters: [ { name: 'Lila-Szenario', extensions: [ 'json' ] } ], properties: [ 'openFile' ] });
      if (paths.length) await store.load(paths[0]);
    }) }),
      h(UI.Button, { id: 'cm-save-as', icon: 'copy', title: 'Szenario duplizieren: Kopie speichern', disabled: !store.ready || store.busy, onClick: run(async () => {
      const path = await store.dialog.showSaveFileDialog({ title: 'Szenario speichern', file: { name: T.basename(store.path) || 'simulation.scenario.json' }, defaultPath: T.dirname(store.path || store.modelPath), filters: [ { name: 'JSON', extensions: [ 'json' ] } ] });
      if (path) await store.save(path);
    }) })));
    children.push(h(UI.Button, { id: 'cm-open-workspace', icon: 'monitor', text: 'Simulation öffnen', onClick: () => store.openWorkspace?.() }));
    children.push(h('label', { class: 'cm-toggle', title: 'Ressourcen im Diagramm anzeigen' }, h('input', { id: 'cm-indicators', type: 'checkbox', checked: store.indicators, disabled: !store.ready || store.busy, onChange: event => { store.indicators = event.target.checked; store.markDirty(); } }), ' Ressourcenindikatoren'));
    children.push(h(UI.Toggle, { id: 'cm-global-probability-wedges', label: 'Wahrscheinlichkeitskeile', checked: store.probabilityWedges, disabled: !store.ready || store.busy, onChange: checked => { store.probabilityWedges = checked; store.markDirty(); } }));
    children.push(h(UI.Toggle, { id: 'cm-global-probability-indicators', label: 'Prozentwerte', checked: store.probabilityIndicators, disabled: !store.ready || store.busy, onChange: checked => { store.probabilityIndicators = checked; store.markDirty(); } }));
    if (!store.modelPath) children.push(h(UI.Note, null, 'Bitte speichern Sie zuerst das BPMN-Modell als Arbeitskopie.'));
    if (store.isDirty()) children.push(h('span', { class: 'cm-hint', role: 'status' }, 'Ungespeichert'));
    if (store.message) children.push(h('div', { role: 'status' }, h(UI.Note, null, store.message)));
    return h('div', { class: 'bio-properties-panel-entry cm-panel', 'data-entry-id': props.id }, children);
  }
  function DistributionEntry(props) {
    const { store, element } = props;
    const id = store.scopeId(element);
    const dist = store.distribution(id);
    const current = dist?.type || '';
    const options = [ { value: '', label: 'Nicht festgelegt' }, ...Object.entries(T.types).map(([ value, spec ]) => ({ value, label: spec[0] })) ];
    if (current && !T.types[current]) options.push({ value: current, label: 'Nicht unterstützt: ' + current });
    return h(SelectEntry, { ...props, label: 'Zeitverteilung', disabled: !store.ready || store.busy,
      getValue: () => current, getOptions: () => options,
      setValue: value => store.edit(id, value ? { type: value } : undefined)
    });
  }
  function UnitEntry(props) {
    const { store, element } = props;
    const id = store.scopeId(element);
    const binomial = store.distribution(id)?.type === 'binomial';
    return h(SelectEntry, { ...props, label: 'Zeiteinheit',
      description: binomial ? 'Diese Verteilung liefert ganze Sekunden. Anzahl und Wahrscheinlichkeit haben keine Zeiteinheit.' : undefined,
      disabled: !store.ready || store.busy || binomial,
      getValue: () => UI.timeUnit(store, id),
      getOptions: () => [ { value: 's', label: 'Sekunden' }, { value: 'min', label: 'Minuten' }, { value: 'h', label: 'Stunden' } ],
      setValue: value => { store.displayUnits.set(id, value); store.changed(); }
    });
  }
  function ParameterEntry(props) {
    const { store, element, parameter, pointIndex } = props;
    const id = store.scopeId(element);
    const dist = store.distribution(id);
    const unit = UI.timeUnit(store, id);
    const factor = T.units[unit];
    const isTime = T.timeKeys.includes(parameter);
    const source = pointIndex === undefined ? dist : dist.points[pointIndex];
    const setValue = value => {
      if (!store.displayUnits.has(id)) store.displayUnits.set(id, unit);
      const next = T.clone(store.distribution(id));
      if (pointIndex !== undefined && (!next.points[pointIndex] || typeof next.points[pointIndex] !== 'object')) next.points[pointIndex] = {};
      const target = pointIndex === undefined ? next : next.points[pointIndex];
      if (value === undefined) delete target[parameter];
      else target[parameter] = value * (isTime ? factor : 1);
      store.edit(id, next);
    };
    return h('div', { onInputCapture: event => { if (event.target.validity?.badInput) setValue(undefined); } }, h(NumberFieldEntry, { ...props,
      label: pointIndex === undefined ? labels[parameter] : (parameter === 'value' ? 'Zeitwert ' : 'Wahrscheinlichkeit ') + (pointIndex + 1),
      tooltip: tooltips[parameter], step: 'any', debounce: callback => callback,
      disabled: store.busy,
      getValue: () => !Number.isFinite(source?.[parameter]) ? undefined : source[parameter] / (isTime ? factor : 1),
      setValue,
      validate: value => value === undefined ? 'Bitte geben Sie einen Wert ein.' : undefined
    }));
  }
  function PointsEntry(props) {
    const { store, element } = props;
    const id = store.scopeId(element);
    const points = Array.isArray(store.distribution(id).points) ? store.distribution(id).points : [];
    const children = [];
    points.forEach((point, index) => {
      for (const parameter of [ 'value', 'probability' ]) children.push(h(ParameterEntry, {
        ...props, key: index + parameter, id: 'cm-point-' + index + '-' + parameter, parameter, pointIndex: index
      }));
      children.push(h('div', { class: 'bio-properties-panel-description' }, h('button', { type: 'button', class: 'btn btn-secondary', disabled: store.busy,
        onClick: () => { const next = T.clone(store.distribution(id)); next.points.splice(index, 1); store.edit(id, next); }
      }, 'Stützpunkt ' + (index + 1) + ' entfernen')));
    });
    children.push(h('div', { class: 'bio-properties-panel-description' }, h('button', { id: 'cm-add-point', type: 'button', class: 'btn btn-secondary', disabled: store.busy,
      onClick: () => { const next = T.clone(store.distribution(id)); next.points = Array.isArray(next.points) ? next.points : []; next.points.push({}); store.edit(id, next); }
    }, 'Stützpunkt hinzufügen')));
    return h('div', { class: 'bio-properties-panel-entry', 'data-entry-id': props.id }, children);
  }
  function ValidationEntry(props) {
    const dist = props.store.distribution(props.store.scopeId(props.element));
    let text = T.validate(dist);
    if (!text && dist?.type === 'user' && Math.abs(dist.points.reduce((sum, point) => sum + point.probability, 0) - 1) > 1e-9) text = 'Die Wahrscheinlichkeiten werden beim Simulieren auf eine Summe von 1 normiert.';
    if (!text && dist?.type === 'normal') text = 'Negative Zeitwerte werden beim Simulieren auf 0 begrenzt.';
    return text ? h('div', { class: 'bio-properties-panel-entry', 'data-entry-id': props.id },
      h('div', { class: T.validate(dist) ? 'bio-properties-panel-error' : 'bio-properties-panel-description', role: 'status' }, text)) : null;
  }
  function PanelEntry(props) {
    return h('div', { class: 'cm-panel', 'data-entry-id': props.id }, h(props.view, props));
  }
  function TimeModeEntry(props) {
    return h(UI.Inheritance, { ...props, field: 'processingTime', label: 'Bearbeitungszeit festlegen' });
  }
  function DefaultAssignments(props) {
    return h(UI.Section, { title: 'Standardzuordnung für Aufgaben' }, h(UI.Assignments, props));
  }
  function InheritedTimeEntry({ store, element }) {
    const dist = store.distribution(store.scopeId(element));
    if (!dist) return null;
    if (T.validate(dist)) return h(UI.Note, { error: true }, T.validate(dist));
    if (dist.type === 'constant') return h('div', { class: 'cm-inherited-value' }, UI.duration(dist.value));
    return h('div', { class: 'cm-time-summary' }, h('strong', null, T.types[dist.type]?.[0] || dist.type),
      Object.entries(dist).filter(([ key ]) => key !== 'type').map(([ key, value ]) => h('div', null,
        h('span', { class: 'cm-hint' }, labels[key] || key), h('span', null, Array.isArray(value) ? value.map(point => UI.duration(point.value) + ' (' + point.probability + ')').join(', ') : T.timeKeys.includes(key) ? UI.duration(value) : String(value)))));
  }
  function TimeFields(props) {
    const { store, element } = props;
    const dist = store.distribution(store.scopeId(element));
    const parameters = T.types[dist?.type]?.[1] || [];
    return h('div', { class: 'cm-panel cm-time-editor' }, h(DistributionEntry, { ...props, id: 'cm-distribution' }),
      dist && (dist.type === 'constant' ? h('div', { class: 'cm-time-pair' }, h(ParameterEntry, { ...props, id: 'cm-value', parameter: 'value' }), h(UnitEntry, { ...props, id: 'cm-unit' })) :
        h('div', null, h(UnitEntry, { ...props, id: 'cm-unit' }), h('div', { class: 'cm-time-grid' }, parameters.map(parameter => parameter === 'points' ? h(PointsEntry, { ...props, id: 'cm-points' }) : h(ParameterEntry, { ...props, id: 'cm-' + parameter, parameter }))))),
      h(ValidationEntry, props));
  }
  function ProjectValidation({ store }) {
    return store.isDirty() && store.validateProject() ? h(UI.Note, { error: true }, store.validateProject()) : null;
  }
  UI.TimeFields = TimeFields;
  function SimulationPropertiesProvider(propertiesPanel, camundetScenario) {
    this.store = camundetScenario;
    propertiesPanel.registerProvider(500, this);
  }
  SimulationPropertiesProvider.$inject = [ 'propertiesPanel', 'camundetScenario' ];
  SimulationPropertiesProvider.prototype.getGroups = function(element) {
    return groups => {
      if (!element?.businessObject || element.labelTarget || !element.businessObject.$instanceOf('bpmn:BaseElement')) return groups;
      const store = this.store;
      const scopedElement = { ...element, id: store.scopeId(element) };
      const entry = (id, component, extra = {}) => ({ id, component, element: scopedElement, store, ...extra, isEdited: () => false });
      const panel = (id, view) => entry(id, PanelEntry, { view });
      const general = P.is(element, 'Participant') || P.is(element, 'Process') || P.is(element, 'Collaboration');
      const result = [ { id: 'camundet-settings', label: 'Simulationseinstellungen', entries: [ entry('cm-simulation-info', SimulationInfo, { element }), panel('cm-project-validation', ProjectValidation) ] } ];
      if (general) result[0].entries.push(panel('cm-run-settings', UI.RunSettings));
      if (A.start(element)) result.push({ id: 'camundet-arrivals', label: 'Simulationsankünfte', entries: [panel('cm-arrivals', UI.Arrivals)] });
      if (A.timer(element)) result.push({ id: 'camundet-timers', label: 'Simulationszeiten', entries: [panel('cm-timer-settings', UI.TimerSettings)] });
      const gateway = P.is(element, 'SequenceFlow') ? element.source : element;
      if (A.gateway(gateway) && A.outgoing(gateway).length > 1) result.push({ id: 'camundet-probabilities', label: 'Verzweigungswahrscheinlichkeiten', entries: [entry('cm-probabilities', PanelEntry, { view: UI.GatewayProbabilities, element: gateway })] });
      if (general || P.is(element, 'Task') || P.is(element, 'Lane')) {
        const resources = general ? [ panel('cm-resource-manager', UI.ResourceManager), panel('cm-default-assignments', DefaultAssignments) ] : [ panel('cm-assignments', UI.Assignments) ];
        result.push({ id: 'camundet-resources', label: 'Simulationsressourcen', entries: resources });
        if (general) result.push({ id: 'camundet-calendars', label: 'Arbeitszeitkalender', entries: [ panel('cm-calendars', UI.Calendars) ] });
        const entries = [ panel('cm-time-mode', TimeModeEntry) ];
        if (store.mode(scopedElement.id, 'processingTime') === 'own') {
          entries.push(entry('cm-time-fields', TimeFields));
        } else {
          entries.push(panel('cm-inherited-time', InheritedTimeEntry));
        }
        result.push({ id: 'camundet-times', label: 'Simulationszeiten', entries });
        result.push({ id: 'camundet-costs', label: 'Simulationskosten', entries: [ panel('cm-fixed-cost', UI.FixedCost) ] });
      }
      return groups.concat(result);
    };
  };

  function WorkspaceMount({ store, emptyStore }) {
    const ref = window.react.useRef();
    window.react.useEffect(() => {
      const node = ref.current;
      const render = () => {
        const panel = document.querySelector('.bio-properties-panel');
        if (panel) for (const token of ['surface', 'surface-subtle', 'text', 'text-subtle', 'border-subtle', 'primary', 'focus', 'danger']) {
          const value = getComputedStyle(panel).getPropertyValue('--bio-' + token).trim();
          if (value) node.style.setProperty('--bio-' + token, value);
        }
        if (panel) UI.brandTheme(node, panel);
        vendor.preact.root.render(store ? h(UI.Workspace, { store }) : h('div', { class: 'cm-panel' }, h(UI.Brand, {}), h(UI.Note, null, 'Öffnen Sie ein BPMN-Modell oder importieren Sie ein Lila-Projekt.'), h(UI.DataExchange, { store: emptyStore })), node);
      };
      if (store) store.workspaceRender = render;
      render();
      let viewport = node.parentElement;
      while (viewport && !/auto|scroll/.test(getComputedStyle(viewport).overflowY)) viewport = viewport.parentElement;
      const resize = () => { node.dataset.density = viewport && viewport.clientHeight < 440 ? 'compact' : 'regular'; };
      const observer = viewport ? new ResizeObserver(resize) : null;
      observer?.observe(viewport); resize();
      const theme = matchMedia('(prefers-color-scheme: dark)');
      const refreshTheme = () => { render(); store?.renderDialogs?.(); };
      theme.addEventListener('change', refreshTheme);
      return () => { observer?.disconnect(); theme.removeEventListener('change', refreshTheme); if (store?.workspaceRender === render) store.workspaceRender = null; vendor.preact.root.render(null, node); };
    }, [store, emptyStore]);
    return window.react.createElement('div', { ref, className: 'cm-workspace-mount' });
  }
  function ScenarioFiles(props) {
    const [activeStore, setActiveStore] = window.react.useState(null);
    const openExchangeModel = async (path, scenario) => {
      if (scenario) await props.config.setForFile({ path }, 'camundet.activeScenario', scenario);
      const file = await props._getGlobal('fileSystem').readFile(path);
      return props._getFromApp('openFiles')([{ ...file, path, name: T.basename(path) }]);
    };
    const emptyStore = window.react.useMemo(() => ({ modelPath: '', ready: false, busy: false, runs: [], files: window.CaMundetFiles, dialog: props._getGlobal('dialog'), refreshRuns() {}, openExchangeModel }), []);
    window.react.useEffect(() => {
      const stores = new Map();
      const created = props.subscribe('bpmn.modeler.created', ({ modeler, tab }) => {
        const store = modeler.get('camundetScenario');
        stores.set(tab.id, store);
        store.io = props._getGlobal('fileSystem');
        store.dialog = props._getGlobal('dialog');
        store.files = window.CaMundetFiles;
        store.rememberScenario = path => props.config.setForFile({ path: store.modelPath }, 'camundet.activeScenario', path);
        store.rememberComparison = choice => props.config.setForFile({ path: store.modelPath }, 'camundet.comparison', choice);
        store.modelPath = tab.file?.path || '';
        store.attach(modeler);
        store.openWorkspace = () => { store.workspaceView = 'simulation'; store.changed(); props.triggerAction('open-panel', { tab: 'camundet' }); };
        store.openResults = () => { store.showResults(); props.triggerAction('open-panel', { tab: 'camundet' }); };
        store.openExchangeModel = openExchangeModel;
        store.closeWorkspace = () => props.triggerAction('close-panel');
        store.focusElement = id => {
          const element = modeler.get('elementRegistry').get(id);
          if (!element) return;
          store.closeWorkspace(); store.ensureProperties?.();
          modeler.get('selection').select(element);
          modeler.get('canvas').scrollToElement?.(element);
          requestAnimationFrame(() => { for (const group of document.querySelectorAll('[data-group-id^="group-camundet-"]')) if (!group.querySelector('.bio-properties-panel-group-entries').offsetHeight) group.querySelector('button').click(); });
        };
        if (props._getFromApp('state').activeTab.id === tab.id) setActiveStore(store);
        const dialogRoot = document.createElement('div');
        dialogRoot.className = 'cm-dialog-host';
        document.body.appendChild(dialogRoot);
        store.renderDialogs = () => {
          const panel = document.querySelector('.bio-properties-panel');
          if (panel) {
            const style = getComputedStyle(panel);
            for (const token of [ 'surface', 'surface-subtle', 'text', 'text-subtle', 'border-subtle', 'border-input', 'primary', 'focus', 'danger' ]) {
              const value = style.getPropertyValue('--bio-' + token).trim();
              if (value) dialogRoot.style.setProperty('--bio-' + token, value);
            }
            UI.brandTheme(dialogRoot, panel);
          }
          vendor.preact.root.render(h(UI.DialogHost, { store }), dialogRoot);
        };
        store.ensureProperties = () => {
          const panel = document.querySelector('.bio-properties-panel');
          if (!panel || !panel.getBoundingClientRect().width) props.triggerAction('toggleProperties');
        };
        modeler.get('editorActions').register({
          'camundet-workspace': () => store.openWorkspace(),
          'camundet-settings': () => store.openGeneral('settings'),
          'camundet-resources': () => store.openGeneral('resources'),
          'camundet-calendars': () => store.openGeneral('calendars')
        });
        store.confirmDiscard = async () => {
          const answer = await store.dialog.show({ type: 'question', title: 'Ungespeicherte Szenarioänderungen', message: 'Möchten Sie die ungespeicherten Änderungen am Szenario verwerfen?', buttons: [ { id: 'discard', label: 'Änderungen verwerfen' }, { id: 'cancel', label: 'Abbrechen' } ] });
          return answer === 'discard';
        };
        if (store.modelPath) {
          props.config.getForFile({ path: store.modelPath }, 'camundet.comparison').then(async choice => {
            if (store.destroyed || !choice?.referenceId || !Array.isArray(choice.candidateIds)) return;
            await store.setComparison(choice.referenceId, choice.candidateIds, choice.activeId, false);
            store.resultSection = 'compare'; store.changed();
          }).catch(error => { store.comparisonError = 'Die Vergleichsauswahl konnte nicht wiederhergestellt werden. ' + error.message; store.changed(); });
          props.config.getForFile({ path: store.modelPath }, 'camundet.activeScenario').then(async path => {
            if (store.destroyed) return;
            if (!await store.load(path || store.modelPath.replace(/\.bpmn$/i, '') + '.scenario.json', !path)) await store.refreshCatalog();
          }).catch(error => { store.message = 'Die Szenarioauswahl konnte nicht geladen werden. ' + error.message; store.changed(); });
        }
        modeler.on('diagram.destroy', () => { stores.delete(tab.id); vendor.preact.root.render(null, dialogRoot); dialogRoot.remove(); });
      });
      const saved = props.subscribe('tab.saved', ({ tab }) => {
        const store = stores.get(tab.id);
        if (store && !store.modelPath && tab.file?.path) {
          store.modelPath = tab.file.path;
          store.load(store.modelPath.replace(/\.bpmn$/i, '') + '.scenario.json', true);
        }
      });
      const focused = props.subscribe('app.focused', () => { for (const store of stores.values()) Promise.resolve(store.checkExternal()).then(() => store.scheduleResultCheck()); });
      const active = props.subscribe('app.activeTabChanged', ({ activeTab }) => setActiveStore(stores.get(activeTab.id) || null));
      return () => { created.cancel(); saved.cancel(); focused.cancel(); active.cancel(); };
    }, []);
    return window.react.createElement(window.components.Fill, { slot: 'bottom-panel', id: 'camundet', label: 'CaMundet', priority: 10 }, window.react.createElement(WorkspaceMount, { store: activeStore, emptyStore }));
  }

  // Native Desktop Modeler registration contract, shared by Camunda 7 and 8.
  const plugins = window.plugins = window.plugins || [];
  plugins.push({ type: 'bpmn.modeler.moddleExtension', plugin: window.CaMundetLilaModdle });
  plugins.push({ type: 'bpmn.modeler.additionalModules', plugin: {
    __init__: [ 'camundetSimulationPropertiesProvider' ],
    camundetScenario: [ 'type', CaMundetScenario ],
    camundetSimulationPropertiesProvider: [ 'type', SimulationPropertiesProvider ]
  } });
  plugins.push({ type: 'client', plugin: ScenarioFiles });
})();
