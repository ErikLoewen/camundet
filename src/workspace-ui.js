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
    return h(UI.Modal, { id: 'cm-scenario-form', title, onClose: () => { if (!creating) close(); } },
      h(Field, { id: 'cm-scenario-form-name', label: 'Name', value: name, onChange: setName }),
      h(Field, { id: 'cm-scenario-form-description', label: 'Beschreibung', type: 'textarea', rows: 2, value: description, onChange: setDescription }),
      mode === 'derived' && h(Note, null, 'Basisszenario: ' + store.effective?.name),
      error && h(Note, { error: true }, error),
      h(Button, { id: 'cm-scenario-create-confirm', text: title, primary: true, disabled: !name.trim() || store.busy || creating, onClick: create }));
  }
  function Scenarios({ store, act }) {
    const [mode, setMode] = useState('');
    return h('div', null,
      h('div', { class: 'cm-actions cm-workspace-actions' },
        h(Button, { id: 'cm-scenario-new', icon: 'plus', text: 'Erstellen', disabled: !store.modelPath || store.busy, onClick: () => setMode('new') }),
        h(Button, { id: 'cm-scenario-open', icon: 'folder', text: 'Öffnen', disabled: store.busy, onClick: act(async () => { const paths = await store.dialog.showOpenFilesDialog({ title: 'Szenario öffnen', filters: [{ name: 'Lila-Szenario', extensions: ['json'] }], properties: ['openFile'] }); if (paths.length) await store.switchScenario(paths[0]); }) }),
        h(Button, { id: 'cm-scenario-duplicate', icon: 'copy', text: 'Duplizieren', disabled: !store.ready || store.busy, onClick: () => setMode('duplicate') }),
        h(Button, { id: 'cm-scenario-derive', text: 'Ableiten', disabled: !store.ready || store.busy, onClick: () => setMode('derived') }),
        h(Button, { icon: 'reset', title: 'Szenarioliste aktualisieren', disabled: store.busy, onClick: act(() => store.refreshCatalog()) })),
      store.catalogError && h(Note, { error: true }, store.catalogError),
      h('div', { class: 'cm-workspace-grid' },
        h(Section, { title: 'Szenarien' },
          !store.catalog.length && h(Note, null, 'Noch keine gespeicherten Szenarien gefunden.'),
          h('div', { class: 'cm-scenario-cards' }, store.catalog.map(entry => {
            const active = entry.path === store.path;
            const description = active ? store.effective?.description : entry.description;
            const base = entry.extends && T.resolve(entry.path, entry.extends);
            return h('article', { key: entry.path, class: 'cm-card cm-scenario-card' + (active ? ' is-active' : ''), 'data-scenario': entry.path },
              h('div', { class: 'cm-section-heading' }, h('button', { type: 'button', class: 'cm-scenario-select', disabled: store.busy || active, onClick: act(() => store.switchScenario(entry.path)), title: entry.path, 'aria-current': active ? 'true' : undefined }, active ? store.effective?.name || entry.name : entry.name),
                active ? h('span', { class: 'cm-hint' }, 'Aktiv') : null),
              description && h(Note, null, description),
              h('div', { class: 'cm-hint' }, base ? 'Abgeleitet von: ' + (store.catalog.find(item => item.path === base)?.name || T.basename(base)) : 'Basisszenario'),
              entry.error && h(Note, { error: true }, entry.error),
              h('div', { class: 'cm-actions' }, h(Button, { icon: 'close', title: 'Szenario löschen', disabled: store.busy, onClick: act(() => store.deleteScenario(entry)) })));
          }))),
        store.ready && h(Section, { title: 'Aktives Szenario' },
          h(Field, { id: 'cm-active-scenario-name', label: 'Name', value: store.effective?.name || '', disabled: store.busy, invalid: !store.effective?.name?.trim(), onChange: value => store.setScenario('name', value) }),
          h(Field, { id: 'cm-active-scenario-description', label: 'Beschreibung', type: 'textarea', rows: 3, value: store.effective?.description || '', disabled: store.busy, onChange: value => store.setScenario('description', value) }),
          h('div', { class: 'cm-hint', title: store.path }, T.basename(store.path)),
          h(Button, { text: 'Neu laden', icon: 'reset', disabled: store.busy, onClick: act(() => store.switchScenario(store.path)) }))),
      mode && h(ScenarioForm, { store, mode, close: () => setMode('') }));
  }
  function QuickAccess({ store }) {
    return h('div', null,
      h(Section, { title: 'Ressourcenprofile' }, h('div', { class: 'cm-actions' }, Object.keys(store.resources).map(id => h(UI.Chip, { key: id, store, id }))), !Object.keys(store.resources).length && h(Note, null, 'Keine Ressourcen angelegt.')),
      h(Section, { title: 'Arbeitszeitkalender' }, h('div', { class: 'cm-actions' }, Object.keys(store.calendars).map(id => h(Button, { key: id, icon: 'calendar', text: store.calendarNames?.[id] || id, onClick: () => store.openCalendar(id) }))), !Object.keys(store.calendars).length && h(Note, null, 'Keine Kalender angelegt.')),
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
        h('nav', { class: 'cm-actions', 'aria-label': 'CaMundet-Arbeitsbereiche' },
          h(Button, { id: 'cm-nav-modeling', text: 'Modellierung', onClick: () => store.closeWorkspace() }),
          h(Button, { id: 'cm-nav-simulation', text: 'Simulation', primary: store.workspaceView !== 'results', onClick: () => { store.workspaceView = 'simulation'; store.changed(); } }),
          h(Button, { id: 'cm-nav-results', text: 'Ergebnisse', primary: store.workspaceView === 'results', onClick: () => { store.workspaceView = 'results'; store.changed(); } })),
        h('div', { class: 'cm-actions' }, h('strong', null, store.effective?.name || 'Kein Szenario aktiv'), store.isDirty() && h('span', { class: 'cm-hint' }, 'Ungespeichert'), h(Button, { id: 'cm-workspace-save', icon: 'save', text: 'Speichern', disabled: !store.ready || store.busy, onClick: act(async () => { await store.save(); if (!store.isDirty()) await store.refreshCatalog(); }) }))),
      store.message && h('div', { role: 'status' }, h(Note, null, store.message)),
      h(SimulationStatus, { store }),
      store.workspaceView === 'results' ? h(Results, { store }) : h('div', null,
        h('div', { class: 'cm-workspace-header' }, h('nav', { class: 'cm-actions', 'aria-label': 'Simulationsbereiche' }, [['scenarios', 'Szenarien'], ['settings', 'Einstellungen'], ['readiness', 'Bereitschaft' + (errors ? ' (' + errors + ')' : '')]].map(([key, label]) => h(Button, { key, text: label, primary: section === key, onClick: () => { store.workspaceSection = key; store.changed(); } }))), h(Button, { id: 'cm-simulation-start', text: 'Simulation starten', disabled: !store.ready || store.busy || store.simulationRunning() || blocking > 0, onClick: () => store.startSimulation() })),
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
  function Results({ store }) {
    const run = store.simulation, result = run?.result;
    if (!result) return h(Section, { title: 'Ergebnisse' }, h(Note, null, run?.status === 'cancelled' ? 'Der Lauf wurde abgebrochen. Es liegt kein Ergebnis vor.' : 'Noch keine Simulationsergebnisse vorhanden.'));
    const process = result.process;
    const number = value => Number.isFinite(value) ? value.toLocaleString('de-DE', { maximumFractionDigits: 3 }) : 'Nicht verfügbar';
    const metrics = [['Abgeschlossen', number(process.completed)], ['Nicht abgeschlossen', number(process.inFlight)], ['Mittlere Durchlaufzeit', process.completed > 0 ? number(process.cycleTime.mean) + ' s' : 'Nicht verfügbar'], ['Mittlere Wartezeit', process.completed > 0 ? number(process.waitTime.mean) + ' s' : 'Nicht verfügbar'], ['Prozesskosten', number(process.totalCost) + (run.currency ? ' ' + run.currency : '')]];
    return h('div', null,
      h(Section, { title: 'Lauf für ' + run.scenarioName }, h(Note, null, new Date(run.startedAt).toLocaleString('de-DE') + ' | ' + run.id),
        run.status === 'cancelled' && h(Note, null, 'Teilergebnis eines abgebrochenen Laufs. Unvollständige Wiederholungen gehen nicht in die Konfidenzintervalle ein.'),
        h('div', { class: 'cm-result-metrics' }, metrics.map(([label, value]) => h('div', { class: 'cm-card', key: label }, h('div', { class: 'cm-hint' }, label), h('strong', null, value)))),
        run.outputPath && h(Note, null, 'Gespeichert unter: ' + run.outputPath),
        h(Note, null, 'Engine-Version: ' + run.engineVersion + '. Zeiten in Sekunden; Kosten in der Währung des Laufs. Bei mehreren Wiederholungen zeigt die Engine gemittelte Kennzahlen.')),
      h('div', { class: 'cm-workspace-grid' },
        h(Section, { title: 'Ressourcenauslastung' }, Object.entries(result.resources).map(([id, resource]) => h('div', { class: 'cm-result-row', key: id }, h('span', { title: id }, run.labels?.resources?.[id] || id), h('strong', null, number(resource.utilization * 100) + ' %')))),
        h(Section, { title: 'Aufgaben und Ereignisse' }, Object.entries(result.elements).map(([id, element]) => h('div', { class: 'cm-result-row', key: id }, h('span', { title: id }, run.labels?.elements?.[id] || id), h('span', null, number(element.processing.mean) + ' s Bearbeitung; ' + number(element.resourceWait.mean) + ' s Ressourcenwartezeit; ' + number(element.offHoursWait.mean) + ' s kalenderbedingte Wartezeit'))))),
      result.warnings?.length > 0 && h(Section, { title: 'Hinweise der Engine' }, result.warnings.map((warning, i) => h(Note, { key: i }, warning))));
  }
  UI.Workspace = Workspace;
})();
