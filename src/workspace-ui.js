(function() {
  'use strict';
  const UI = window.CaMundetUI;
  const T = window.CaMundetTiming;
  const P = window.CaMundetProject;
  const A = window.CaMundetArrivals;
  const { h, Button, Field, Section, Note } = UI;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  function ScenarioForm({ store, mode, close }) {
    const [name, setName] = useState(mode === 'duplicate' ? (store.effective?.name || '') + ' Kopie' : '');
    const [description, setDescription] = useState(mode === 'new' ? '' : store.effective?.description || '');
    const [error, setError] = useState('');
    const [creating, setCreating] = useState(false);
    const title = mode === 'derived' ? 'Szenario ableiten' : mode === 'duplicate' ? 'Szenario duplizieren' : 'Szenario erstellen';
    const create = async () => {
      if (creating) return;
      setCreating(true);
      try {
        const path = await store.dialog.showSaveFileDialog({ title, defaultPath: T.dirname(store.modelPath), file: { name: (name.trim().replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'szenario') + '.scenario.json' }, filters: [{ name: 'Lila-Szenario', extensions: ['json'] }] });
        if (path && await store.createScenario(path, name, mode, description)) close();
        else if (path) setError(store.message);
      } catch (failure) { setError(failure.message); }
      finally { setCreating(false); }
    };
    return h(UI.Modal, { id: 'cm-scenario-form', title, busy: creating || store.busy, onClose: () => { if (!creating) close(); } },
      h(Field, { id: 'cm-scenario-form-name', label: 'Name', value: name, disabled: creating || store.busy, onChange: setName }),
      h(Field, { id: 'cm-scenario-form-description', label: 'Beschreibung', type: 'textarea', rows: 2, value: description, disabled: creating || store.busy, onChange: setDescription }),
      mode === 'derived' && h(Note, null, 'Basisszenario: ' + store.effective?.name),
      error && h(Note, { error: true }, error),
      h(Button, { id: 'cm-scenario-create-confirm', text: title, primary: true, disabled: !name.trim() || store.busy || creating, onClick: create }));
  }
  function Scenarios({ store, act }) {
    const [mode, setMode] = useState('');
    return h('div', null,
      h('div', { class: 'cm-scenario-heading' }, h('div', null, h('h2', null, 'Szenarien'), h('span', { class: 'cm-hint' }, store.catalog.length + (store.catalog.length === 1 ? ' gespeichertes Szenario' : ' gespeicherte Szenarien'))),
      h('div', { class: 'cm-actions cm-workspace-actions' },
        h(Button, { id: 'cm-scenario-new', icon: 'plus', text: 'Szenario erstellen', primary: true, disabled: !store.modelPath || store.busy, onClick: () => setMode('new') }),
        h(Button, { id: 'cm-scenario-open', icon: 'folder', text: 'Öffnen', disabled: store.busy, onClick: act(async () => { const paths = await store.dialog.showOpenFilesDialog({ title: 'Szenario öffnen', filters: [{ name: 'Lila-Szenario', extensions: ['json'] }], properties: ['openFile'] }); if (paths.length) await store.switchScenario(paths[0]); }) }),
        h(Button, { icon: 'reset', title: 'Szenarioliste aktualisieren', disabled: store.busy, onClick: act(() => store.refreshCatalog()) }))),
      store.catalogError && h(Note, { error: true }, store.catalogError),
      h('div', { class: 'cm-scenario-overview' },
        h('section', { 'aria-label': 'Gespeicherte Szenarien' },
          !store.catalog.length && h(Note, null, 'Noch keine gespeicherten Szenarien gefunden.'),
          h('div', { class: 'cm-scenario-cards' }, store.catalog.map(entry => {
            const active = entry.path === store.path;
            const description = active ? store.effective?.description : entry.description;
            const base = entry.extends && T.resolve(entry.path, entry.extends);
            return h('article', { key: entry.path, class: 'cm-card cm-scenario-card' + (active ? ' is-active' : ''), 'data-scenario': entry.path },
              h('div', { class: 'cm-scenario-kind' }, h(UI.Icon, { name: base ? 'branch' : 'folder' }), base ? 'Variante' : 'Basisszenario', active && h('span', { class: 'cm-scenario-active' }, h(UI.Icon, { name: 'check', size: 14 }), 'Aktiv')),
              h('h3', null, h('button', { type: 'button', class: 'cm-scenario-select', disabled: store.busy || active, onClick: act(() => store.switchScenario(entry.path)), title: entry.path, 'aria-current': active ? 'true' : undefined }, active ? store.effective?.name || entry.name : entry.name)),
              description && h('p', { class: 'cm-scenario-description', title: description }, description),
              base && h('div', { class: 'cm-hint' }, 'Basis: ' + (store.catalog.find(item => item.path === base)?.name || T.basename(base))),
              entry.error && h(Note, { error: true }, entry.error),
              h('div', { class: 'cm-actions cm-scenario-card-actions' },
                active && h(Button, { id: 'cm-scenario-duplicate', icon: 'copy', text: 'Duplizieren', disabled: !store.ready || store.busy, onClick: () => setMode('duplicate') }),
                active && h(Button, { id: 'cm-scenario-derive', icon: 'branch', text: 'Ableiten', disabled: !store.ready || store.busy, onClick: () => setMode('derived') }),
                !active && h(Button, { text: 'Auswählen', disabled: store.busy, onClick: act(() => store.switchScenario(entry.path)) }),
                h(Button, { icon: 'close', title: 'Szenario löschen', disabled: store.busy, onClick: act(() => store.deleteScenario(entry)) })));
          }))),
        store.ready && h('details', { class: 'cm-scenario-editor', open: !store.effective?.name?.trim() ? true : undefined }, h('summary', null, h(UI.Icon, { name: 'pencil' }), 'Aktives Szenario bearbeiten'),
          h('div', { class: 'cm-scenario-editor-fields' },
          h(Field, { id: 'cm-active-scenario-name', label: 'Name', value: store.effective?.name || '', disabled: store.busy, error: !store.effective?.name?.trim() ? 'Bitte geben Sie einen Szenarionamen ein.' : '', onChange: value => store.setScenario('name', value) }),
          h(Field, { id: 'cm-active-scenario-description', label: 'Beschreibung', type: 'textarea', rows: 2, value: store.effective?.description || '', disabled: store.busy, onChange: value => store.setScenario('description', value) })),
          h('div', { class: 'cm-hint', title: store.path }, T.basename(store.path)),
          !store.catalog.some(entry => entry.path === store.path) && h('div', { class: 'cm-actions' }, h(Button, { id: 'cm-scenario-duplicate', icon: 'copy', text: 'Duplizieren', disabled: store.busy, onClick: () => setMode('duplicate') }), h(Button, { id: 'cm-scenario-derive', icon: 'branch', text: 'Ableiten', disabled: store.busy, onClick: () => setMode('derived') })),
          h(Button, { text: 'Neu laden', icon: 'reset', disabled: store.busy, onClick: act(() => store.switchScenario(store.path)) }))),
      mode && h(ScenarioForm, { store, mode, close: () => setMode('') }));
  }
  function QuickAccess({ store }) {
    return h('div', null,
      h(Section, { title: 'Ressourcenprofile', action: h(Button, { id: 'cm-workspace-create-resource', icon: 'plus', text: 'Ressource erstellen', disabled: !store.ready || store.busy, onClick: () => { const id = store.newResource(); if (id) store.openProfile(id); } }) }, h('div', { class: 'cm-actions' }, Object.keys(store.resources).map(id => h(UI.Chip, { key: id, store, id }))), !Object.keys(store.resources).length && h(Note, null, 'Keine Ressourcen angelegt.')),
      h(Section, { title: 'Arbeitszeitkalender', action: h(Button, { id: 'cm-workspace-create-calendar', icon: 'plus', text: 'Kalender erstellen', disabled: !store.ready || store.busy, onClick: () => UI.newCalendar(store) }) }, h('div', { class: 'cm-actions' }, Object.keys(store.calendars).map(id => h(Button, { key: id, icon: 'calendar', text: store.calendarNames?.[id] || id, onClick: () => store.openCalendar(id) }))), !Object.keys(store.calendars).length && h(Note, null, 'Keine Kalender angelegt.')),
      h(Section, { title: 'Ankünfte, Verzweigungen und Timer' }, h('div', { class: 'cm-actions' }, [...store.nodes.values()].filter(element => A.start(element) || A.timer(element) || (A.gateway(element) && A.outgoing(element).length > 1)).map(element => h(Button, { key: element.id, text: element.businessObject.name || element.id, onClick: () => store.focusElement(element.id) })))));
  }
  function Readiness({ store }) {
    const issues = store.readiness();
    return h('div', { class: 'cm-workspace-grid' }, ['error', 'hint'].map(severity => h(Section, { key: severity, title: severity === 'error' ? 'Blockierende Fehler' : 'Hinweise' },
      !issues.some(issue => issue.severity === severity) && h(Note, null, 'Keine Einträge.'),
      h('ul', { class: 'cm-readiness-list' }, issues.filter(issue => issue.severity === severity).map((issue, index) => h('li', { key: index }, h('button', { type: 'button', class: severity === 'error' ? 'cm-error' : '', onClick: () => { if (issue.resourceId) store.openProfile(issue.resourceId); else if (issue.calendarId) store.openCalendar(issue.calendarId); else if (issue.id) store.focusElement(issue.id); else { store.workspaceSection = issue.section; store.changed(); } } }, issue.text)))))));
  }
  function Workspace({ store }) {
    const act = action => async () => { try { await action(); } catch (error) { store.message = error.message; store.changed(); } };
    const section = store.workspaceSection || 'scenarios';
    const errors = store.readiness().filter(issue => issue.severity === 'error').length;
    const blocking = store.readiness().filter(issue => issue.severity === 'error' && !issue.engine).length;
    return h('div', { class: 'cm-panel cm-workspace', id: 'cm-workspace' },
      h('div', { class: 'cm-workspace-header' },
        h(UI.Brand, { store }),
        h('nav', { class: 'cm-actions cm-main-nav', 'aria-label': 'CaMundet-Arbeitsbereiche' },
          h(Button, { id: 'cm-nav-modeling', icon: 'pencil', text: 'Modellierung', onClick: () => store.closeWorkspace() }),
          h(Button, { id: 'cm-nav-simulation', icon: 'settings', text: 'Simulation', current: store.workspaceView !== 'results', primary: store.workspaceView !== 'results', onClick: () => { store.workspaceView = 'simulation'; store.changed(); } }),
          h(Button, { id: 'cm-nav-results', icon: 'chart', text: 'Ergebnisse', current: store.workspaceView === 'results', primary: store.workspaceView === 'results', onClick: () => store.showResults() })),
        h('div', { class: 'cm-actions cm-active-context' }, h('span', { class: 'cm-hint' }, 'Aktiv:'), h('strong', { title: store.effective?.name }, store.effective?.name || 'Kein Szenario aktiv'), store.isDirty() && h('span', { class: 'cm-hint' }, 'Ungespeichert'), h(UI.DataExchange, { store }), h(Button, { id: 'cm-workspace-save', icon: 'save', text: 'Speichern', disabled: !store.ready || store.busy, onClick: act(async () => { await store.save(); if (!store.isDirty()) await store.refreshCatalog(); }) }))),
      store.message && h('div', { role: 'status' }, h(Note, null, store.message)),
      h(UI.HierarchyConflicts, { store }),
      (store.workspaceView !== 'results' || store.simulationRunning()) && h(SimulationStatus, { store }),
      store.workspaceView === 'results' ? h(UI.Results, { store }) : h('div', null,
        h('div', { class: 'cm-workspace-header' }, h('nav', { class: 'cm-actions cm-subnav', 'aria-label': 'Simulationsbereiche' }, [['scenarios', 'Szenarien'], ['settings', 'Einstellungen'], ['readiness', 'Bereitschaft' + (errors ? ' (' + errors + ')' : '')]].map(([key, label]) => h(Button, { key, text: label, current: section === key, primary: section === key, onClick: () => { store.workspaceSection = key; store.changed(); } }))), h(Button, { id: 'cm-simulation-start', text: 'Simulation starten', primary: true, disabled: !store.ready || store.busy || store.simulationRunning() || blocking > 0, onClick: () => store.startSimulation() })),
        section === 'scenarios' ? h(Scenarios, { store, act }) : section === 'settings' ? h('div', { class: 'cm-workspace-grid' }, h(UI.RunSettings, { store, prefix: 'cm-workspace-run' }), h(QuickAccess, { store })) : h(Readiness, { store })));
  }
  function SimulationStatus({ store }) {
    const run = store.simulationStarting ? null : store.simulation;
    if (!store.simulationStarting && !run) return null;
    const labels = { running: 'Simulation läuft', cancelling: 'Abbruch angefordert', completed: 'Simulation abgeschlossen', cancelled: 'Simulation abgebrochen', failed: 'Simulation fehlgeschlagen' };
    return h('div', { class: 'cm-simulation-status', role: 'status' },
      h('span', null, store.simulationStarting ? 'Simulation wird vorbereitet' : labels[run.status]),
      run && h('span', { class: 'cm-hint' }, run.scenarioName),
      store.simulationRunning() && h('progress', { max: 1, value: run?.progress?.fraction, 'aria-label': 'Simulationsfortschritt' }),
      run?.progress && h('span', { class: 'cm-hint' }, run.progress.completedReplications + ' von ' + run.progress.totalReplications + ' Wiederholungen abgeschlossen'),
      run && store.simulationRunning() && h(Button, { id: 'cm-simulation-cancel', text: 'Abbrechen', disabled: run.status === 'cancelling', onClick: () => store.cancelSimulation() }));
  }
  UI.Workspace = Workspace;
})();
