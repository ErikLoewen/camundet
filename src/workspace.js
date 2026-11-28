(function(root) {
  'use strict';
  const T = typeof module === 'undefined' ? root.CaMundetTiming : require('./timing.js');
  const P = typeof module === 'undefined' ? root.CaMundetProject : require('./project.js');
  const A = typeof module === 'undefined' ? root.CaMundetArrivals : require('./arrivals.js');
  const R = typeof module === 'undefined' ? root.CaMundetResults : require('./results.js');
  const C = typeof module === 'undefined' ? root.CaMundetComparison : require('./comparison.js');
  class WorkspaceStore extends P.ProjectStore {
    constructor(notify) { super(notify); this.catalog = []; this.folders = new Set(); this.workspaceView = 'simulation'; this.runs = []; this.resultSection = 'overview'; this.heatmapMetric = 'waiting'; this.resultTimeUnit = 'auto'; }
    async load(path, allowMissing = false) {
      if (this.busy) return false;
      const previous = Object.fromEntries(Object.entries(this).map(([key, value]) => [key, value instanceof Map ? new Map(value) : value instanceof Set ? new Set(value) : value]));
      const success = await super.load(path, allowMissing);
      if (!success) { const message = this.message; Object.assign(this, previous); this.message = message; this.changed(); return false; }
      this.folders.add(T.dirname(this.path));
      await this.refreshCatalog();
      if (!this.simulation && this.files) {
        try {
          this.simulation = await this.files.request('simulation/latest', { modelPath: this.modelPath });
          if (this.simulation?.result) { this.analysisRun = this.simulation; this.workspaceView = 'results'; this.refreshRuns(); }
          if (this.simulationRunning()) this.pollSimulation();
          this.changed();
        } catch (error) { this.message = 'Der letzte Simulationslauf konnte nicht geladen werden. ' + error.message; this.changed(); }
      }
      if (this.snapshots.has(this.path)) try { await this.rememberScenario?.(this.path); } catch (error) { this.message = 'Die aktive Szenarioauswahl konnte nicht gemerkt werden. ' + error.message; this.changed(); }
      this.scheduleResultCheck();
      return true;
    }
    afterSave() {
      super.afterSave();
      this.refreshCatalog();
      this.rememberScenario?.(this.path).catch(error => { this.message = 'Die aktive Szenarioauswahl konnte nicht gemerkt werden. ' + error.message; this.changed(); });
      this.scheduleResultCheck();
    }
    async refreshCatalog() {
      if (!this.modelPath) return;
      if (!this.files) { this.catalogError = 'Bitte starten Sie Camunda vollständig neu, um die Dateiverwaltung zu aktivieren.'; this.changed(); return; }
      this.folders.add(T.dirname(this.modelPath));
      try {
        const entries = (await Promise.all([...this.folders].map(folder => this.files.request('list', { modelPath: this.modelPath, folder })))).flat();
        const unique = new Map(entries.map(entry => { const path = T.normalize(entry.path); return [path, { ...entry, path }]; }));
        for (const [path, contents] of this.snapshots || []) if (path !== P.metaPath(this.path) && !path.endsWith('.camundet.json') && !unique.has(path)) {
          const value = JSON.parse(contents); unique.set(path, { path, name: value.name || T.basename(path), description: value.description, extends: value.extends, contents });
        }
        this.catalog = [...unique.values()]; this.catalogError = '';
      } catch (error) { this.catalogError = error.message; }
      this.changed();
    }
    setScenario(field, value) {
      if (!this.ready || this.busy) return;
      if (value === '' && field !== 'name') { if (this.inherited?.[field] !== undefined) this.raw[field] = null; else delete this.raw[field]; delete this.effective[field]; }
      else { this.raw[field] = value; this.effective[field] = value; }
      this.markDirty();
    }
    validateProject() {
      if (this.ready && !this.effective?.name?.trim()) return 'Bitte geben Sie einen Szenarionamen ein.';
      if (this.ready && this.effective?.model !== undefined && this.modelPath && !this.matchesModel()) return 'Das Szenario gehört zu einem anderen BPMN-Modell. Öffnen Sie das passende Modell.';
      return super.validateProject();
    }
    matchesModel() { try { return typeof this.effective?.model === 'string' && T.resolve(this.path, this.effective.model) === T.normalize(this.modelPath); } catch { return false; } }
    markDirty() { super.markDirty(); this.scheduleResultCheck(); }
    async refreshRuns() {
      if (!this.files || !this.modelPath || this.runsLoading) return;
      this.runsLoading = true; this.changed();
      try { const catalog = await this.files.request('simulation/list', { modelPath: this.modelPath }); this.runs = catalog.runs; this.runsError = catalog.issues.length ? 'Einige Laufdateien konnten nicht gelesen werden: ' + catalog.issues.join('; ') : ''; }
      catch (error) { this.runsError = 'Die Simulationsläufe konnten nicht geladen werden. ' + error.message; }
      finally { this.runsLoading = false; if (!this.destroyed) this.changed(); }
    }
    async selectRun(id) {
      if (this.runLoading) return;
      this.runLoading = true; this.changed();
      try {
        const run = await this.files.request('simulation/read', { modelPath: this.modelPath, id });
        if (!run.result) throw new Error('Dieser Lauf hat kein auswertbares Ergebnis.');
        this.analysisRun = run; this.resultTask = ''; this.resultFreshness = null; this.runsError = ''; this.scheduleResultCheck();
      } catch (error) { this.runsError = 'Der Simulationslauf konnte nicht geöffnet werden. ' + error.message; }
      finally { this.runLoading = false; if (!this.destroyed) this.changed(); }
    }
    showResults() { this.workspaceView = 'results'; this.refreshRuns(); this.scheduleResultCheck(); this.changed(); }
    async assertExchangeSaved() {
      if (!this.modelPath || !this.ready) throw new Error('Öffnen und speichern Sie zuerst ein BPMN-Modell mit Szenario.');
      if (!this.snapshots.has(this.path)) throw new Error('Bitte speichern Sie zuerst das aktive Szenario.');
      if (this.isDirty() || this.hierarchyConflicts.length) throw new Error('Bitte prüfen und speichern Sie zuerst die Szenarioänderungen.');
      for (const [file, expected] of this.snapshots) if ((await this.io.readFile(file)).contents !== expected) throw new Error('Szenariodateien wurden extern geändert. Laden Sie das Szenario erneut und prüfen Sie die Änderungen.');
      const { xml } = await this.modeler.saveXML({ format: true });
      if (!R.modelEqual(xml, (await this.io.readFile(this.modelPath)).contents)) throw new Error('Bitte speichern Sie zuerst das BPMN-Modell in Camunda.');
    }
    async setComparison(referenceId, candidateIds = [], activeId, remember = true) {
      if (this.comparisonLoading) return;
      const ids = [...new Set(candidateIds)].filter(id => id !== referenceId);
      this.comparisonLoading = true; this.comparisonError = ''; this.changed();
      try {
        const runs = await Promise.all([...new Set([referenceId, ...ids].filter(Boolean))].map(id => this.files.request('simulation/read', { modelPath: this.modelPath, id })));
        if (runs.some(run => !C.completed(run))) throw new Error('Für den Vergleich sind ausschließlich abgeschlossene Läufe ohne Abbruch zulässig.');
        if (this.destroyed) return;
        this.comparisonRuns = new Map(runs.map(run => [run.id, run]));
        this.comparisonReference = referenceId; this.comparisonCandidates = ids;
        this.comparisonActive = ids.includes(activeId) ? activeId : ids[0] || '';
        await this.checkComparisonModel();
        if (remember) await this.rememberComparison?.({ referenceId, candidateIds: ids, activeId: this.comparisonActive });
      } catch (error) { this.comparisonError = 'Der Vergleich konnte nicht geladen werden. ' + error.message; }
      finally { this.comparisonLoading = false; if (!this.destroyed) this.changed(); }
    }
    async changeReference(id) {
      const previous = this.comparisonReference;
      const ids = (this.comparisonCandidates || []).map(candidate => candidate === id ? previous : candidate).filter(Boolean);
      return this.setComparison(id, ids, this.comparisonActive);
    }
    comparisonPair() {
      const reference = this.comparisonRuns?.get(this.comparisonReference), candidate = this.comparisonRuns?.get(this.comparisonActive);
      return C.completed(reference) && C.completed(candidate) ? { reference, candidate } : null;
    }
    selectComparisonTask(id, focus = false) {
      const pair = this.comparisonPair();
      if (!pair || !(pair.reference.nodeTypes?.[id] === 'task' || pair.candidate.nodeTypes?.[id] === 'task')) return;
      this.comparisonTask = id; this.comparisonSection = 'tasks'; this.resultSection = 'compare';
      const element = this.modeler?.get('elementRegistry').get(id);
      if (element) {
        const selection = this.modeler.get('selection');
        if (selection.get().length !== 1 || selection.get()[0].id !== id) selection.select(element);
        if (focus) this.modeler.get('canvas').scrollToElement?.(element);
      }
      this.changed();
    }
    differenceMapActive() { return Boolean(this.comparisonHeatmapEnabled && this.comparisonPair()); }
    async checkComparisonModel() {
      const pair = this.comparisonPair(), revision = this.modelRevision || 0;
      if (!pair || !this.modeler || this.destroyed) return;
      let state = 'unknown';
      try {
        const { xml } = await this.modeler.saveXML({ format: true });
        state = R.modelEqual(xml, pair.reference.modelXml) && R.modelEqual(xml, pair.candidate.modelXml) ? 'current' : 'different';
      } catch { /* Keep historical results available if the current diagram cannot be serialized. */ }
      if (this.destroyed || revision !== (this.modelRevision || 0) || this.comparisonPair()?.reference !== pair.reference || this.comparisonPair()?.candidate !== pair.candidate) return;
      this.comparisonModelState = state; this.changed();
    }
    selectResultTask(id, focus = false) {
      if (this.analysisRun?.nodeTypes?.[id] !== 'task') return;
      this.resultTask = id; this.resultSection = 'tasks';
      const element = this.modeler?.get('elementRegistry').get(id);
      if (element) {
        const selection = this.modeler.get('selection');
        if (selection.get().length !== 1 || selection.get()[0].id !== id) selection.select(element);
        if (focus) this.modeler.get('canvas').scrollToElement?.(element);
      }
      this.changed();
    }
    scheduleResultCheck() {
      clearTimeout(this.resultCheckTimer);
      this.resultCheckVersion = (this.resultCheckVersion || 0) + 1;
      if ((!this.analysisRun?.result && !this.comparisonPair()) || !this.modeler || this.destroyed) return;
      if (this.analysisRun?.result) this.resultFreshness = { state: 'checking', reasons: [] };
      if (this.comparisonPair()) this.comparisonModelState = 'checking';
      this.resultCheckTimer = setTimeout(() => { this.checkResultFreshness(); this.checkComparisonModel(); }, 180);
    }
    async checkResultFreshness() {
      const run = this.analysisRun;
      if (!run?.result || this.destroyed) return;
      const check = this.resultCheckVersion = (this.resultCheckVersion || 0) + 1;
      const revision = this.modelRevision || 0, reasons = [];
      let unknown = false, stale = false;
      const changed = reason => { stale = true; reasons.push(reason); };
      try {
        const { xml } = await this.modeler.saveXML({ format: true });
        if (!R.modelEqual(xml, run.modelXml)) changed('Das geöffnete BPMN-Modell wurde verändert.');
        const disk = (await this.io.readFile(this.modelPath)).contents;
        if (run.modelSource !== undefined && !R.modelEqual(disk, run.modelSource) && !R.modelEqual(disk, run.modelXml)) changed('Die BPMN-Datei wurde extern verändert.');
        if (run.modelSource === undefined) { unknown = true; reasons.push('Dieser Lauf enthält keinen ursprünglichen Dateistand für den externen BPMN-Abgleich.'); }
        if (this.ready && T.normalize(this.path) === T.normalize(run.scenarioPath)) {
          try {
            const data = T.clone(this.raw); this.prepareSave(data);
            const current = T.merge(this.inherited, data); delete current.extends;
            const same = run.nativeId ? (await this.files.request('exchange/parameters-equal', { modelPath: this.modelPath, current, expected: run.parameters })).equal : R.equal(current, run.parameters);
            if (!same) changed('Die Szenarioparameter wurden verändert.');
          } catch (error) { changed('Die aktuellen Szenarioparameter sind ungültig. ' + error.message); }
          for (const [file, expected] of this.snapshots) if ((await this.io.readFile(file)).contents !== expected) { changed('Eine Szenario- oder Vererbungsdatei wurde extern verändert.'); break; }
        } else {
          for (const source of run.sourceRevisions || []) if ((await this.io.readFile(source.path)).contents !== source.contents) { changed('Eine Quelldatei des ausgewerteten Szenarios wurde verändert.'); break; }
          unknown = true; reasons.push('Aktivieren Sie das Szenario dieses Laufs, um auch den aufgelösten Eingabestand zu prüfen.');
        }
      } catch (error) { unknown = true; reasons.push('Der Eingabestand lässt sich nicht vollständig prüfen. ' + error.message); }
      if (this.destroyed || this.analysisRun?.id !== run.id || check !== this.resultCheckVersion) return;
      if (revision !== (this.modelRevision || 0)) { this.scheduleResultCheck(); return; }
      this.resultFreshness = { state: stale ? 'stale' : unknown ? 'unknown' : 'current', reasons };
      this.changed();
    }
    simulationRunning() { return this.simulationStarting || ['running', 'cancelling'].includes(this.simulation?.status); }
    async simulationInput() {
      const revision = this.modelRevision || 0;
      const path = this.path;
      const data = T.clone(this.raw);
      this.prepareSave(data);
      const scenario = T.merge(this.inherited, data); delete scenario.extends;
      const serialized = JSON.stringify(scenario);
      for (const [file, expected] of this.snapshots || []) if ((await this.io.readFile(file)).contents !== expected) throw new Error('Die Szenariodateien wurden extern geändert. Laden Sie das Szenario erneut.');
      const { xml } = await this.modeler.saveXML({ format: true });
      const modelSource = (await this.io.readFile(this.modelPath)).contents;
      const current = T.clone(this.raw); this.prepareSave(current);
      const effective = T.merge(this.inherited, current); delete effective.extends;
      if (path !== this.path || revision !== (this.modelRevision || 0) || serialized !== JSON.stringify(effective)) throw new Error('Die Eingaben wurden während der Vorbereitung geändert. Starten Sie den Lauf erneut.');
      return { xml, scenario, scenarioPath: this.path, modelSource, presentation: { appearance: T.clone(this.appearance), calendarNames: T.clone(this.calendarNames || {}) }, sourceRevisions: [...this.snapshots || []].map(([path, contents]) => ({ path, contents })) };
    }
    async startSimulation() {
      if (!this.ready || this.busy || this.simulationRunning()) return;
      this.simulationStarting = true; this.engineIssues = []; this.message = ''; this.changed();
      try {
        if (this.readiness().some(issue => issue.severity === 'error')) throw new Error('Bitte beheben Sie zuerst die blockierenden Parameterfehler.');
        const input = await this.simulationInput();
        this.simulation = await this.files.request('simulation/start', { modelPath: this.modelPath, input });
        if (this.destroyed) await this.cancelSimulation();
        else this.pollSimulation();
      } catch (error) { this.message = 'Die Simulation konnte nicht gestartet werden. ' + error.message; }
      finally { this.simulationStarting = false; if (!this.destroyed) this.changed(); }
    }
    async pollSimulation() {
      clearTimeout(this.simulationTimer);
      if (this.destroyed || !this.simulation?.id) return;
      const id = this.simulation.id;
      try {
        const simulation = await this.files.request('simulation/status', { modelPath: this.modelPath, id });
        if (this.destroyed || this.simulation?.id !== id) return;
        this.simulation = simulation;
        this.engineIssues = (simulation.issues || []).map(issue => ({ text: 'Letzter Lauf: ' + (issue.code ? issue.code + ': ' : '') + issue.message, id: issue.id || /^elements\.([^.]+)/.exec(issue.path || '')?.[1], resourceId: /^resources\.([^.]+)/.exec(issue.path || '')?.[1], calendarId: /^calendars\.([^.]+)/.exec(issue.path || '')?.[1], section: 'settings', severity: 'error', engine: true }));
        if (this.simulation.status === 'completed' || this.simulation.result) {
          this.workspaceView = 'results'; this.analysisRun = this.simulation; this.resultTask = ''; this.refreshRuns(); this.scheduleResultCheck();
        }
        if (this.simulation.error) this.message = this.simulation.error;
      } catch (error) { this.message = 'Der Laufstatus konnte nicht gelesen werden. ' + error.message; }
      this.changed();
      if (this.simulationRunning()) this.simulationTimer = setTimeout(() => this.pollSimulation(), 250);
    }
    async cancelSimulation() {
      if (!this.simulation?.id) return;
      const id = this.simulation.id;
      try { const simulation = await this.files.request('simulation/cancel', { modelPath: this.modelPath, id }); if (this.simulation?.id === id) this.simulation = simulation; if (!this.destroyed) this.changed(); }
      catch (error) { this.message = 'Der Abbruch konnte nicht angefordert werden. ' + error.message; if (!this.destroyed) this.changed(); }
    }
    async switchScenario(path) {
      if (this.busy || (this.isDirty() && !await this.confirmDiscard())) return false;
      return this.load(path);
    }
    async createScenario(path, name, mode = 'new', description = '') {
      if (this.busy || !this.modelPath || !name.trim()) return false;
      if (mode === 'derived' && this.isDirty()) {
        const answer = await this.dialog.show({ type: 'question', title: 'Basisszenario speichern', message: 'Soll das Basisszenario mit den aktuellen Änderungen gespeichert werden, bevor die Variante abgeleitet wird?', buttons: [{ id: 'save', label: 'Speichern und ableiten' }, { id: 'cancel', label: 'Abbrechen' }] });
        if (answer !== 'save') return false;
        await this.save(); if (this.isDirty()) return false;
      }
      if (mode === 'new' && this.isDirty() && !await this.confirmDiscard()) return false;
      // Keep the active state until both files of the new scenario have been written.
      const previous = { raw: this.raw, effective: this.effective, path: this.path, dirty: this.dirty };
      if (mode === 'duplicate') {
        this.raw = T.clone(this.raw); this.raw.name = name.trim(); this.raw.description = description;
        this.effective = { ...this.effective, name: name.trim(), description };
        await this.save(path);
        if (this.path !== T.normalize(path)) { this.raw = previous.raw; this.effective = previous.effective; this.dirty = previous.dirty; this.changed(); return false; }
        return this.load(path);
      }
      if (mode === 'derived' && !this.snapshots.has(this.path)) { this.message = 'Speichern Sie zuerst das Basisszenario.'; this.changed(); return false; }
      const data = mode === 'derived' ? { version: 1, name: name.trim(), description, extends: T.relativePath(T.dirname(path), this.path) } :
        { version: 1, name: name.trim(), description, model: T.relativePath(T.dirname(path), this.modelPath), elements: {}, run: { start: (typeof module === 'undefined' ? root.CaMundetDateTime : require('./datetime.js')).now().stamp, currency: 'EUR' } };
      if (mode === 'derived' && T.dirname(path) !== T.dirname(this.path)) data.model = T.relativePath(T.dirname(path), this.modelPath);
      if (/(^|\/)fixtures(\/|$)/i.test(T.normalize(path))) throw new Error('Originalreferenzdateien werden nicht überschrieben.');
      for (const file of [path, P.metaPath(path)]) {
        try { await this.io.readFile(file); throw new Error('Die Zieldatei existiert bereits.'); }
        catch (error) { if (!String(error.code || error.message).includes('ENOENT')) throw error; }
      }
      for (const [file, expected] of this.snapshots || []) if ((await this.io.readFile(file)).contents !== expected) throw new Error('Die Szenariodateien wurden extern geändert. Laden Sie das Szenario erneut.');
      const metadata = mode === 'derived' ? { ...this.editorMetadata, scopes: this.scopes, appearance: this.appearance, calendarNames: this.calendarNames, indicators: this.indicators, probabilityIndicators: this.probabilityIndicators, probabilityWedges: this.probabilityWedges, materialized: Object.fromEntries(this.tasks().map(task => [task.id, this.nativeValues(task.id)])) } : { scopes: {}, appearance: {} };
      await this.io.writeFile(path, { contents: JSON.stringify(data, null, 2) + '\n' });
      await this.io.writeFile(P.metaPath(path), { contents: JSON.stringify({ ...metadata, version: 1, scenario: T.basename(path) }, null, 2) + '\n' });
      return this.load(path);
    }
    async deleteScenario(entry) {
      if (this.busy || !this.files || this.isDirty()) throw new Error('Speichern oder verwerfen Sie zuerst die ungespeicherten Änderungen.');
      for (const [file, expected] of this.snapshots || []) if ((await this.io.readFile(file)).contents !== expected) throw new Error('Die Szenariodateien wurden extern geändert. Laden Sie das Szenario erneut.');
      if (this.catalog.some(other => other.extends && T.resolve(other.path, other.extends) === entry.path)) throw new Error('Ein abgeleitetes Szenario benötigt diese Basisdatei.');
      let metadata = null;
      try { metadata = (await this.io.readFile(P.metaPath(entry.path))).contents; }
      catch (error) { if (!String(error.code || error.message).includes('ENOENT')) throw error; }
      const answer = await this.dialog.show({ type: 'warning', title: 'Szenario löschen', message: '„' + entry.name + '“ und die zugehörigen CaMundet-Einstellungen in den Papierkorb verschieben? Abhängige Dateien außerhalb der geöffneten Ordner können nicht vollständig geprüft werden.', buttons: [{ id: 'delete', label: 'In den Papierkorb' }, { id: 'cancel', label: 'Abbrechen' }] });
      if (answer !== 'delete') return;
      if (this.isDirty()) throw new Error('Das Szenario wurde während der Rückfrage geändert. Speichern Sie zuerst Ihre Änderungen.');
      await this.files.request('trash', { modelPath: this.modelPath, folder: T.dirname(entry.path), path: entry.path, contents: entry.contents, metadata });
      if (this.path === entry.path) {
        const other = this.catalog.find(item => item.path !== entry.path && !item.error);
        if (!other || !await this.load(other.path)) { this.ready = false; this.path = ''; this.raw = null; this.effective = null; this.snapshots = new Map(); this.resources = {}; this.calendars = {}; this.scopes = {}; this.profileId = ''; this.calendarOpen = false; await this.rememberScenario?.(''); }
      }
      this.catalog = this.catalog.filter(item => item.path !== entry.path);
      await this.refreshCatalog();
    }
    readiness() {
      const issues = [];
      const add = (text, id = '', section = 'settings', severity = 'error') => issues.push({ text, id, section, severity });
      if (!this.ready) { add('Öffnen oder erstellen Sie ein Szenario.', '', 'scenarios'); return issues; }
      if (!this.effective?.name?.trim()) add('Das Szenario benötigt einen Namen.', '', 'scenarios');
      if (!A.validStart(this.runValue('start'))) add('Simulationsbeginn fehlt oder ist ungültig.');
      const duration = this.runValue('duration');
      if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0)) add('Die Simulationsdauer muss größer als 0 sein.');
      for (const [field, text, valid] of [
        ['replications', 'Wiederholungen müssen eine ganze Zahl ab 1 sein.', value => Number.isSafeInteger(value) && value >= 1],
        ['seed', 'Der Zufallsstartwert muss eine ganze Zahl sein.', Number.isSafeInteger],
        ['currency', 'Die Währung benötigt einen dreistelligen Code.', value => /^[A-Z]{3}$/.test(value)]
      ]) { const value = this.runValue(field); if (value !== undefined && !valid(value)) add(text); }
      const starts = [...this.nodes.values()].filter(A.start);
      if (!starts.some(element => this.distribution(element.id) || this.elementValue(element.id, 'triggerCount') !== undefined)) add('Kein Startereignis erzeugt Ankünfte.', starts[0]?.id);
      if (duration === undefined && !starts.some(element => this.elementValue(element.id, 'triggerCount') >= 1)) add('Dauer oder maximale Instanzanzahl fehlt.');
      for (const element of this.nodes.values()) {
        const dist = this.distribution(element.id);
        if (P.is(element, 'Task') || A.start(element) || A.timer(element)) {
          if (dist !== undefined && !T.object(dist)) add('Die Zeitverteilung muss ein JSON-Objekt sein.', element.id);
          else if (T.validate(dist)) add(T.validate(dist), element.id);
        }
        if (A.start(element)) {
          const count = this.elementValue(element.id, 'triggerCount');
          if (count !== undefined && (!Number.isSafeInteger(count) || count < 1)) add('Die maximale Instanzanzahl muss eine ganze Zahl ab 1 sein.', element.id);
        }
        if (A.gateway(element) && A.outgoing(element).length > 1) { const state = A.probabilities(this, element); if (state.error) add(state.error, element.id); }
        if (P.is(element, 'Task')) {
          const assigned = this.resolved(element.id, 'resources').value?.items;
          if (assigned !== undefined && !Array.isArray(assigned)) add('Die Ressourcenzuordnung ist ungültig.', element.id);
          for (const item of Array.isArray(assigned) ? assigned : []) {
            if (!T.object(item)) { add('Die Ressourcenzuordnung ist ungültig.', element.id); continue; }
            if (!this.resources[item.ref]) add('Eine zugeordnete Ressource fehlt.', element.id);
            const quantity = item.quantity ?? 1, capacity = this.resources[item.ref]?.capacity;
            if (!Number.isSafeInteger(quantity) || quantity < 1 || (typeof capacity === 'number' && quantity > capacity)) add('Der Ressourcenbedarf ist ungültig oder übersteigt die Kapazität.', element.id);
          }
          const cost = this.resolved(element.id, 'fixedCost').value;
          if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) add('Die Fixkosten müssen mindestens 0 betragen.', element.id);
          if (!dist) add('Keine Bearbeitungszeit vorgegeben.', element.id, 'settings', 'hint');
        }
        const calendar = this.elementValue(element.id, 'calendar');
        if (calendar && !this.calendars[calendar]) add('Der Arbeitszeitkalender fehlt.', element.id);
      }
      for (const [id, resource] of Object.entries(this.resources)) {
        const slices = Array.isArray(resource.capacity) ? resource.capacity : [{ capacity: resource.capacity, calendar: resource.calendar || (this.calendars.default ? 'default' : undefined) }];
        const bad = !slices.length || slices.some(slice => !Number.isSafeInteger(slice.capacity) || slice.capacity < 1 || (slice.calendar && !this.calendars[slice.calendar])) || (Array.isArray(resource.capacity) && (resource.calendar || slices.some(slice => !slice.calendar))) || ['fixedCost', 'costPerHour'].some(field => resource[field] !== undefined && (!Number.isFinite(resource[field]) || resource[field] < 0));
        if (bad) issues.push({ text: 'Ressourcenprofil prüfen: ' + (resource.name || id), resourceId: id, severity: 'error' });
      }
      for (const [id, calendar] of Object.entries(this.calendars)) {
        const C = typeof module === 'undefined' ? root.CaMundetCalendars : require('./calendars.js');
        if (!Array.isArray(calendar.intervals) || !calendar.intervals.length || calendar.intervals.some(interval => !interval || typeof interval.from !== 'string' || typeof interval.to !== 'string') || C.validateRanges(calendar.intervals)) issues.push({ text: 'Kalenderintervalle prüfen: ' + (this.calendarNames?.[id] || id), calendarId: id, severity: 'error' });
      }
      if (!this.matchesModel()) add('Die Szenariodatei verweist auf ein anderes oder fehlendes BPMN-Modell.', '', 'scenarios');
      for (const id of Object.keys(this.effective?.elements || {})) if (!this.nodes.has(id) && !this.modeler?.get('elementRegistry').get?.(id) && !this.processes?.some(process => process.id === id)) add('BPMN-Element fehlt: ' + id, '', 'scenarios');
      const projectError = this.validateProject();
      if (projectError && !issues.some(issue => issue.text === projectError || projectError.endsWith(': ' + issue.text))) add(projectError);
      if (this.runValue('seed') === undefined) add('Kein Zufallsstartwert vorgegeben. Lila verwendet seinen nativen Standard.', '', 'settings', 'hint');
      for (const issue of this.engineIssues || []) issues.push(issue);
      return issues;
    }
  }
  const api = { WorkspaceStore };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetWorkspace = api;
})(typeof window === 'undefined' ? globalThis : window);
