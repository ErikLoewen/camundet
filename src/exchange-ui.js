(function() {
  'use strict';
  const UI = window.CaMundetUI, T = window.CaMundetTiming, R = window.CaMundetResults;
  const { h, Button, Field, Section, Note } = UI;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  const date = value => Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('de-DE') : 'Zeitpunkt nicht gespeichert';
  const fieldNames = { processingTime: 'Bearbeitungszeit', resources: 'Ressourcen', fixedCost: 'Aufgabenfixkosten' };
  function describe(store, field, value) {
    if (value === undefined) return 'Nicht festgelegt';
    if (field === 'fixedCost') return R.display.money(value, store.runValue('currency'));
    if (field === 'resources') return value.items?.length ? value.items.map(item => (store.resources[item.ref]?.name || item.ref) + ' × ' + (item.quantity ?? 1)).join(', ') + (value.selection === 'or' ? ' (alternativ)' : ' (gemeinsam)') : 'Keine Ressourcen';
    if (value.type === 'constant') return R.display.time(value.value);
    const names = { mean: 'Mittelwert', sd: 'Standardabweichung', min: 'Minimum', max: 'Maximum', mode: 'Modalwert', value: 'Wert', rate: 'Rate', shape: 'Form', scale: 'Skala', alpha: 'Alpha', beta: 'Beta', lambda: 'Lambda', k: 'Phasen', n: 'Versuche', p: 'Wahrscheinlichkeit' };
    return (T.types[value.type]?.[0] || value.type) + ': ' + Object.entries(value).filter(([key]) => key !== 'type').map(([key, amount]) => (names[key] || key) + ' ' + (typeof amount === 'number' ? R.display.number(amount) : 'Empirische Werte')).join(', ');
  }
  function HierarchyConflicts({ store }) {
    if (!store.hierarchyConflicts.length) return null;
    return h(Section, { title: 'Externe Änderungen prüfen' },
      h(Note, { error: true }, 'Die native Datei und die getrennten CaMundet-Vorgaben widersprechen sich. Bis zur Auflösung bleiben die nativen Werte maßgeblich; Speichern und Simulation sind gesperrt.'),
      h(Button, { text: 'Alle nativen Werte behalten', onClick: () => { for (const conflict of [...store.hierarchyConflicts]) store.resolveHierarchyConflict(conflict.id, conflict.field); } }),
      h('table', { class: 'cm-table cm-table-responsive' }, h('thead', null, h('tr', null, ['Aufgabe', 'Parameter', 'Native Datei', 'CaMundet-Vorgabe', 'Auflösung'].map(text => h('th', { key: text, scope: 'col' }, text)))),
        h('tbody', null, store.hierarchyConflicts.map(conflict => h('tr', { key: conflict.id + conflict.field },
          h('th', { scope: 'row' }, store.label(conflict.id)),
          h('td', { 'data-label': 'Parameter' }, fieldNames[conflict.field]),
          h('td', { class: conflict.field === 'fixedCost' || conflict.native?.type === 'constant' ? 'cm-table-number' : '', 'data-label': 'Native Datei' }, describe(store, conflict.field, conflict.native)),
          h('td', { class: conflict.field === 'fixedCost' || conflict.stored?.type === 'constant' ? 'cm-table-number' : '', 'data-label': 'CaMundet-Vorgabe' }, describe(store, conflict.field, conflict.stored)),
          h('td', { 'data-label': 'Auflösung' }, h('div', { class: 'cm-actions' },
            h(Button, { text: 'Native Werte behalten', onClick: () => store.resolveHierarchyConflict(conflict.id, conflict.field) }),
            h(Button, { text: 'CaMundet-Vorgabe anwenden', onClick: async () => {
              const answer = await store.dialog.show({ type: 'question', title: 'Nativen Wert ersetzen', message: 'Möchten Sie für „' + store.label(conflict.id) + '“ die gespeicherte CaMundet-Vorgabe für ' + fieldNames[conflict.field] + ' anwenden? Der extern bearbeitete Wert wird dadurch beim nächsten Speichern ersetzt.', buttons: [{ id: 'apply', label: 'Vorgabe anwenden' }, { id: 'cancel', label: 'Abbrechen' }] });
              if (answer === 'apply') store.resolveHierarchyConflict(conflict.id, conflict.field, true);
            } }))))))));
  }
  function DataExchange({ store }) {
    const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
    const [format, setFormat] = useState('lila'), [imported, setImported] = useState(null), [runId, setRunId] = useState('');
    const act = action => async () => {
      if (busy) return;
      setBusy(true); setError(''); setMessage('');
      try { await action(); } catch (failure) { setError(failure.message); }
      finally { setBusy(false); }
    };
    const pickSource = async (title, filters) => (await store.dialog.showOpenFilesDialog({ title, filters, properties: ['openFile'] }))[0];
    const newFolder = (title, name = 'projekt-kopie') => store.dialog.showSaveFileDialog({ title, defaultPath: store.modelPath ? T.dirname(store.modelPath) : undefined, file: { name } });
    const importProject = act(async () => {
      const source = await pickSource('Lila-Projekt oder BPMN mit Szenarien importieren', [{ name: 'Lila-Projekt, BPMN oder Projektbeschreibung', extensions: ['lila', 'bpmn', 'json'] }]);
      if (!source) return;
      const name = T.basename(source).toLowerCase() === 'lila-project.json' ? T.basename(T.dirname(source)) : T.basename(source).replace(/\.(lila|bpmn|json)$/i, '');
      const target = await newFolder('Neuen Projektordner anlegen', name || 'CaMundet-Projekt'); if (!target) return;
      const result = await store.files.request('exchange/import-project', { source, target });
      setImported(result); setMessage('Projekt in einen neuen Ordner importiert. Öffnen Sie den gewünschten Prozess.');
    });
    const exportProject = act(async () => {
      await store.assertExchangeSaved();
      const target = format === 'folder' ? await newFolder('Neuen Projektordner exportieren') : await store.dialog.showSaveFileDialog({ title: 'Lila-Projekt exportieren', defaultPath: T.dirname(store.modelPath), file: { name: T.basename(store.modelPath).replace(/\.bpmn$/i, '.lila') }, filters: [{ name: 'Lila-Projekt', extensions: ['lila'] }] });
      if (!target) return;
      const result = await store.files.request('exchange/export-project', { modelPath: store.modelPath, scenarioPaths: store.catalog.map(entry => entry.path), target, format });
      setMessage('Projekt exportiert: ' + result.target);
    });
    const importResult = act(async () => {
      const source = await pickSource('Gespeichertes Lila-Ergebnis importieren', [{ name: 'Lila-Ergebnis mit Eingabestand', extensions: ['json'] }]); if (!source) return;
      const result = await store.files.request('exchange/import-result', { modelPath: store.modelPath, source });
      await store.refreshRuns(); await store.selectRun(result.id); store.workspaceView = 'results'; store.resultSection = 'overview'; store.changed();
      setMessage('Ergebnis importiert. Das aktive Szenario wurde nicht verändert.');
    });
    const exportResult = act(async () => {
      const target = await store.dialog.showSaveFileDialog({ title: 'Lila-Ergebnis mit Eingabestand exportieren', defaultPath: T.dirname(store.modelPath), file: { name: 'lauf.result.json' }, filters: [{ name: 'Lila-Ergebnis', extensions: ['json'] }] }); if (!target) return;
      const result = await store.files.request('exchange/export-result', { modelPath: store.modelPath, id: runId, target }); setMessage('Ergebnis exportiert: ' + result.target);
    });
    return h('div', null,
      h(Button, { id: 'cm-exchange-open', text: 'Datenaustausch', icon: 'folder', disabled: store.busy, onClick: () => { setOpen(true); store.refreshRuns(); } }),
      open && h(UI.Modal, { id: 'cm-exchange', title: 'Datenaustausch', busy: busy || store.busy, onClose: () => { if (!busy) setOpen(false); } },
        h(Note, null, 'Import und Export erstellen neue Kopien. Vorhandene Dateien werden nicht überschrieben. CaMundet-Einstellungen bleiben in getrennten Zusatzdateien erhalten.'),
        h('fieldset', { class: 'cm-exchange-controls', disabled: busy },
          h(Section, { title: 'Projekte' },
            h(Button, { id: 'cm-exchange-import-project', text: 'Projekt importieren', icon: 'folder', onClick: importProject }),
            h(Field, { id: 'cm-exchange-format', label: 'Exportformat', value: format, options: [{ value: 'lila', label: 'Lila-Projekt (.lila)' }, { value: 'folder', label: 'Projektordner mit BPMN, Szenarien und Ergebnissen' }], onChange: setFormat }),
            h(Button, { id: 'cm-exchange-export-project', text: 'Projekt exportieren', icon: 'save', disabled: !store.modelPath, onClick: exportProject }),
            h(Note, null, 'Exportiert werden gespeicherte Stände einschließlich Basisszenarien, Varianten, Ressourcen, Kalendern und vorhandenen Ergebnissen. Speichern Sie Modell und Szenario zuerst.')),
          h(Section, { title: 'Einzelne Ergebnisse' },
            h(Button, { id: 'cm-exchange-import-result', text: 'Ergebnis importieren', icon: 'folder', disabled: !store.modelPath, onClick: importResult }),
            h(Field, { id: 'cm-exchange-run', label: 'Gespeicherter Lauf', value: runId, options: [{ value: '', label: 'Simulationslauf auswählen', disabled: true }, ...store.runs.filter(run => run.hasResult).map(run => ({ value: run.id, label: run.scenarioName + ' | ' + date(run.startedAt) }))], onChange: setRunId }),
            h(Button, { id: 'cm-exchange-export-result', text: 'Ergebnis exportieren', icon: 'save', disabled: !runId, onClick: exportResult }),
            h(Note, null, 'Ein Ergebnis benötigt den gespeicherten Modell- und Szenariostand im nativen Lila-Ergebnisformat. Eine reine Kennzahlen-JSON-Datei reicht dafür nicht aus.'))),
        error && h(Note, { error: true }, error), message && h('div', { role: 'status' }, h(Note, null, message)),
        imported && h('div', null,
          h('table', { class: 'cm-table' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Prozess'), h('th', { scope: 'col', class: 'cm-table-number' }, 'Szenarien'), h('th', { scope: 'col', class: 'cm-table-number' }, 'Ergebnisse'), h('th', { scope: 'col' }, 'Öffnen'))),
            h('tbody', null, imported.processes.map(process => h('tr', { key: process.modelPath }, h('th', { scope: 'row' }, process.name), h('td', { class: 'cm-table-number' }, process.scenarios.length), h('td', { class: 'cm-table-number' }, process.runs), h('td', null, h(Button, { text: 'In Camunda öffnen', disabled: busy, onClick: act(async () => { await store.openExchangeModel(process.modelPath, process.scenarios[0]); setOpen(false); }) })))))),
          imported.problems.filter(problem => !problem.message.includes('not understood') || (!problem.file.endsWith('.camundet.json') && !problem.file.endsWith('.camundet-exchange.json'))).map(problem => h(Note, { key: problem.file }, problem.message.startsWith('CaMundet-') ? problem.message : problem.message.includes('not understood') ? 'Zusatzdatei „' + problem.file + '“ wurde unverändert erhalten.' : 'Die Datei „' + problem.file + '“ konnte nicht vollständig ausgewertet werden. Die ursprünglichen Daten bleiben im Projekt erhalten.')))));
  }
  UI.DataExchange = DataExchange; UI.HierarchyConflicts = HierarchyConflicts;
})();
