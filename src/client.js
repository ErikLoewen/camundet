(function() {
  'use strict';
  const T = window.LilaTiming;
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
    sd: 'Maß für die Streuung der Bearbeitungszeit um den Mittelwert.',
    shape: 'Dimensionsloser Parameter für die Form der Verteilung.',
    scale: 'Zeitlicher Skalenparameter der Verteilung.',
    k: 'Anzahl der Phasen. Der Mittelwert beschreibt die gesamte Dauer.',
    p: 'Wahrscheinlichkeit pro Versuch zwischen 0 und 1.'
  };
  function LilaScenario(eventBus) {
    return new T.ScenarioStore(() => eventBus.fire('propertiesPanel.providersChanged'));
  }
  LilaScenario.$inject = [ 'eventBus' ];

  // A02 is read-only. Scenario editing belongs to later milestones.
  function SimulationInfo(props) {
    const { store, element } = props;
    const children = [ h('div', { class: 'bio-properties-panel-description' }, 'BPMN-ID: ' + element.id) ];
    const button = (id, text, action, disabled) => h('div', { class: 'bio-properties-panel-description' }, h('button', {
      id, type: 'button', class: 'btn btn-secondary', disabled,
      onClick: () => Promise.resolve().then(action).catch(error => {
        store.message = 'Die Aktion konnte nicht ausgeführt werden. ' + (error.message || String(error));
        store.changed();
      })
    }, text));
    children.push(h('div', { class: 'bio-properties-panel-description' },
      store.path ? 'Szenariodatei: ' + store.path : 'Bitte speichern Sie zuerst das BPMN-Modell als Arbeitskopie.'));
    children.push(button('lila-open', 'Szenario laden', async () => {
      if (store.drafts.size && !await store.confirmDiscard()) return;
      const paths = await store.dialog.showOpenFilesDialog({ title: 'Lila-Szenario laden', filters: [ { name: 'Lila-Szenario', extensions: [ 'json' ] } ], properties: [ 'openFile' ] });
      if (paths.length) await store.load(paths[0]);
    }, store.busy || !store.io));
    children.push(button('lila-save', 'Szenario speichern', () => store.save(), !store.ready || store.busy));
    children.push(button('lila-save-as', 'Szenario speichern unter', async () => {
      const path = await store.dialog.showSaveFileDialog({ title: 'Lila-Szenario speichern', file: { name: T.basename(store.path) || 'simulation.scenario.json' }, defaultPath: T.dirname(store.path || store.modelPath), filters: [ { name: 'JSON', extensions: [ 'json' ] } ] });
      if (path) await store.save(path);
    }, !store.ready || store.busy));
    if (store.drafts.size) children.push(h('div', { class: 'bio-properties-panel-description', role: 'status' }, 'Ungespeicherte Änderungen. Speichern Sie das Szenario vor dem Schließen.'));
    if (store.message) children.push(h('div', { class: 'bio-properties-panel-description', role: 'status' }, store.message));
    return h('div', { class: 'bio-properties-panel-entry', 'data-entry-id': props.id }, children);
  }
  function DistributionEntry(props) {
    const { store, element } = props;
    const dist = store.distribution(element.id);
    const current = dist?.type || '';
    const options = [ { value: '', label: 'Nicht festgelegt' }, ...Object.entries(T.types).map(([ value, spec ]) => ({ value, label: spec[0] })) ];
    if (current && !T.types[current]) options.push({ value: current, label: 'Nicht unterstützt: ' + current });
    return h(SelectEntry, { ...props, label: 'Zeitverteilung', disabled: !store.ready || store.busy,
      getValue: () => current, getOptions: () => options,
      setValue: value => store.edit(element.id, value ? { type: value } : undefined)
    });
  }
  function UnitEntry(props) {
    const { store, element } = props;
    const binomial = store.distribution(element.id)?.type === 'binomial';
    return h(SelectEntry, { ...props, label: 'Zeiteinheit',
      description: binomial ? 'Lila liefert bei der Binomialverteilung ganzzahlige Sekunden. Anzahl und Wahrscheinlichkeit sind dimensionslos.' : 'Zeitwerte werden in der Szenariodatei in Sekunden gespeichert.',
      disabled: !store.ready || store.busy || binomial,
      getValue: () => store.unit(element.id),
      getOptions: () => [ { value: 's', label: 'Sekunden' }, { value: 'min', label: 'Minuten' }, { value: 'h', label: 'Stunden' } ],
      setValue: value => { store.displayUnits.set(element.id, value); store.changed(); }
    });
  }
  function ParameterEntry(props) {
    const { store, element, parameter, pointIndex } = props;
    const dist = store.distribution(element.id);
    const factor = T.units[store.unit(element.id)];
    const isTime = T.timeKeys.includes(parameter);
    const source = pointIndex === undefined ? dist : dist.points[pointIndex];
    const setValue = value => {
      const next = T.clone(store.distribution(element.id));
      if (pointIndex !== undefined && (!next.points[pointIndex] || typeof next.points[pointIndex] !== 'object')) next.points[pointIndex] = {};
      const target = pointIndex === undefined ? next : next.points[pointIndex];
      if (value === undefined) delete target[parameter];
      else target[parameter] = value * (isTime ? factor : 1);
      store.edit(element.id, next);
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
    const points = Array.isArray(store.distribution(element.id).points) ? store.distribution(element.id).points : [];
    const children = [];
    points.forEach((point, index) => {
      for (const parameter of [ 'value', 'probability' ]) children.push(h(ParameterEntry, {
        ...props, key: index + parameter, id: 'lila-point-' + index + '-' + parameter, parameter, pointIndex: index
      }));
      children.push(h('div', { class: 'bio-properties-panel-description' }, h('button', { type: 'button', class: 'btn btn-secondary', disabled: store.busy,
        onClick: () => { const next = T.clone(store.distribution(element.id)); next.points.splice(index, 1); store.edit(element.id, next); }
      }, 'Stützpunkt ' + (index + 1) + ' entfernen')));
    });
    children.push(h('div', { class: 'bio-properties-panel-description' }, h('button', { id: 'lila-add-point', type: 'button', class: 'btn btn-secondary', disabled: store.busy,
      onClick: () => { const next = T.clone(store.distribution(element.id)); next.points = Array.isArray(next.points) ? next.points : []; next.points.push({}); store.edit(element.id, next); }
    }, 'Stützpunkt hinzufügen')));
    return h('div', { class: 'bio-properties-panel-entry', 'data-entry-id': props.id }, children);
  }
  function ValidationEntry(props) {
    const dist = props.store.distribution(props.element.id);
    let text = T.validate(dist);
    if (!text && dist?.type === 'user' && Math.abs(dist.points.reduce((sum, point) => sum + point.probability, 0) - 1) > 1e-9) text = 'Lila normiert die Wahrscheinlichkeiten beim Simulieren auf eine Summe von 1.';
    if (!text && dist?.type === 'normal') text = 'Lila begrenzt negative Stichproben dieser Normalverteilung auf 0.';
    return text ? h('div', { class: 'bio-properties-panel-entry', 'data-entry-id': props.id },
      h('div', { class: T.validate(dist) ? 'bio-properties-panel-error' : 'bio-properties-panel-description', role: 'status' }, text)) : null;
  }
  function SimulationPropertiesProvider(propertiesPanel, lilaScenario) {
    this.store = lilaScenario;
    propertiesPanel.registerProvider(500, this);
  }
  SimulationPropertiesProvider.$inject = [ 'propertiesPanel', 'lilaScenario' ];
  SimulationPropertiesProvider.prototype.getGroups = function(element) {
    return groups => {
      if (!element?.businessObject || element.labelTarget || !element.businessObject.$instanceOf('bpmn:BaseElement')) return groups;
      const store = this.store;
      const entry = (id, component, extra = {}) => ({ id, component, element, store, ...extra, isEdited: () => false });
      const entries = [ entry('lila-simulation-info', SimulationInfo) ];
      if (element.businessObject.$instanceOf('bpmn:Task')) {
        entries.push(entry('lila-distribution', DistributionEntry), entry('lila-unit', UnitEntry));
        const dist = store.distribution(element.id);
        const fields = T.types[dist?.type]?.[1] || [];
        for (const parameter of fields) entries.push(parameter === 'points' ? entry('lila-points', PointsEntry) : entry('lila-' + parameter, ParameterEntry, { parameter }));
        entries.push(entry('lila-validation', ValidationEntry));
      }
      return groups.concat([ { id: 'lila-simulation', label: 'Simulation', entries } ]);
    };
  };

  function ScenarioFiles(props) {
    window.react.useEffect(() => {
      const stores = new Map();
      const created = props.subscribe('bpmn.modeler.created', ({ modeler, tab }) => {
        const store = modeler.get('lilaScenario');
        stores.set(tab.id, store);
        store.io = props._getGlobal('fileSystem');
        store.dialog = props._getGlobal('dialog');
        store.modelPath = tab.file?.path || '';
        store.confirmDiscard = async () => {
          const answer = await store.dialog.show({ type: 'question', title: 'Ungespeicherte Szenarioänderungen', message: 'Möchten Sie die ungespeicherten Änderungen am Szenario verwerfen?', buttons: [ { id: 'discard', label: 'Änderungen verwerfen' }, { id: 'cancel', label: 'Abbrechen' } ] });
          return answer === 'discard';
        };
        if (store.modelPath) store.load(store.modelPath.replace(/\.bpmn$/i, '') + '.scenario.json', true);
        modeler.on('diagram.destroy', () => stores.delete(tab.id));
      });
      const saved = props.subscribe('tab.saved', ({ tab }) => {
        const store = stores.get(tab.id);
        if (store && !store.modelPath && tab.file?.path) {
          store.modelPath = tab.file.path;
          store.load(store.modelPath.replace(/\.bpmn$/i, '') + '.scenario.json', true);
        }
      });
      return () => { created.cancel(); saved.cancel(); };
    }, []);
    return null;
  }

  // Native Desktop Modeler registration contract, shared by Camunda 7 and 8.
  const plugins = window.plugins = window.plugins || [];
  plugins.push({ type: 'bpmn.modeler.additionalModules', plugin: {
    __init__: [ 'lilaSimulationPropertiesProvider' ],
    lilaScenario: [ 'type', LilaScenario ],
    lilaSimulationPropertiesProvider: [ 'type', SimulationPropertiesProvider ]
  } });
  plugins.push({ type: 'client', plugin: ScenarioFiles });
})();
