(function(root) {
  'use strict';
  const T = typeof module === 'undefined' ? root.CaMundetTiming : require('./timing.js');
  const A = typeof module === 'undefined' ? root.CaMundetArrivals : require('./arrivals.js');
  const copy = value => value === undefined ? undefined : T.clone(value);
  const fields = [ 'processingTime', 'resources', 'fixedCost' ];
  const safeId = id => typeof id === 'string' && id && ![ '__proto__', 'constructor', 'prototype' ].includes(id);
  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (T.object(value)) return Object.fromEntries(Object.keys(value).sort().map(key => [ key, canonical(value[key]) ]));
    return value;
  }
  const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  const is = (element, type) => Boolean(element?.businessObject?.$instanceOf('bpmn:' + type));
  const metaPath = path => path.replace(/\.json$/i, '') + '.camundet.json';
  const kinds = { person: [ 'Person', 'user', 'role' ], team: [ 'Personengruppe', 'users', 'role' ], machine: [ 'Maschine', 'machine', 'equipment' ], system: [ 'IT-System', 'monitor', 'equipment' ] };
  const colors = [ '#2563eb', '#8b5cf6', '#0d9488', '#c2410c', '#be185d', '#64748b' ];

  class ProjectStore extends T.ScenarioStore {
    constructor(notify) {
      super(notify);
      this.nodes = new Map();
      this.parents = new Map();
      this.scopes = {};
      this.appearance = {};
      this.resources = {};
      this.calendars = {};
      this.dirty = false;
      this.resourceChanges = new Set();
      this.resourceFields = new Map();
      this.calendarChanges = new Set();
      this.indicators = true;
      this.profileId = '';
      this.expandedResourceId = '';
      this.reconciled = new Set();
      this.activeProcessId = '';
      this.elementChanges = new Map();
      this.runChanges = new Map();
      this.hierarchyConflicts = [];
      this.probabilityIndicators = false;
      this.probabilityWedges = true;
    }
    attach(modeler) {
      this.modeler = modeler;
      const refresh = () => { this.topology(); this.reconcile(); this.changed(); };
      modeler.on('import.done', refresh);
      modeler.on('commandStack.changed', () => {
        const before = Array.from(this.parents);
        this.topology();
        const index = modeler.get('commandStack')._stackIdx;
        if (this.ready && (index >= 0 || this.lastStackIndex >= 0) && !equal(before, Array.from(this.parents))) this.dirty = true;
        this.lastStackIndex = index;
        this.reconcile(); this.changed();
      });
      this.topology();
    }
    topology() {
      if (!this.modeler) return;
      this.nodes = new Map(this.modeler.get('elementRegistry').getAll()
        .filter(e => !e.labelTarget && (is(e, 'Task') || is(e, 'Lane') || is(e, 'Process') || is(e, 'Participant') || is(e, 'Event') || is(e, 'Gateway') || is(e, 'SequenceFlow')))
        .map(e => [ e.id, e ]));
      const processes = [];
      for (const e of this.nodes.values()) {
        const bo = e.businessObject;
        let process = is(e, 'Participant') ? bo.processRef : bo;
        while (process && !process.$instanceOf('bpmn:Process')) process = process.$parent;
        if (process && !processes.some(p => p.id === process.id)) processes.push(process);
      }
      this.processes = processes;
      if (!processes.some(p => p.id === this.activeProcessId)) this.activeProcessId = processes[0]?.id || '';
      this.parents.clear();
      this.ambiguous = [];
      for (const lane of this.nodes.values()) if (is(lane, 'Lane')) {
        let parent = lane.businessObject.$parent;
        while (parent && !parent.$instanceOf('bpmn:Lane') && !parent.$instanceOf('bpmn:Process')) parent = parent.$parent;
        if (parent) this.parents.set(lane.id, parent.id);
      }
      const depth = id => { let n = 0; const seen = new Set(); while (this.parents.has(id) && !seen.has(id)) { seen.add(id); id = this.parents.get(id); n++; } return n; };
      for (const task of this.nodes.values()) if (is(task, 'Task')) {
        const ancestors = new Set();
        let parent = task.businessObject;
        while (parent && !parent.$instanceOf('bpmn:Process')) { ancestors.add(parent.id); parent = parent.$parent; }
        const lanes = Array.from(this.nodes.values()).filter(e => is(e, 'Lane') &&
          (e.businessObject.flowNodeRef || []).some(ref => ancestors.has(ref.id))).sort((a, b) => depth(b.id) - depth(a.id));
        if (lanes.length > 1 && depth(lanes[0].id) === depth(lanes[1].id)) this.ambiguous.push(task.id);
        if (lanes.length || parent) this.parents.set(task.id, lanes[0]?.id || parent.id);
      }
    }
    scopeId(element) {
      if (is(element, 'Participant')) return element.businessObject.processRef?.id || '';
      if (is(element, 'Task') || is(element, 'Lane') || is(element, 'Process') || is(element, 'Event') || is(element, 'Gateway') || is(element, 'SequenceFlow')) return element.id;
      return this.activeProcessId;
    }
    label(id) {
      const e = this.nodes.get(id);
      const process = this.processes?.find(p => p.id === id);
      if (process) return 'Allgemeine Einstellungen: ' + (process.name || 'Prozess');
      return e?.businessObject.name || (is(e, 'Lane') ? 'Swimlane' : is(e, 'Task') ? 'Aufgabe' : id);
    }
    tasks() { return Array.from(this.nodes.values()).filter(e => is(e, 'Task')); }
    binding(id, field) { return this.scopes[id]?.[field]; }
    resolved(id, field, seen = new Set()) {
      if (!id || seen.has(id)) return { value: undefined, source: '' };
      seen.add(id);
      const binding = this.binding(id, field);
      if (binding?.mode === 'own') return { value: copy(binding.value), source: id };
      if (binding?.mode === 'none') return { value: field === 'resources' ? { items: [] } : undefined, source: id };
      return this.resolved(this.parents.get(id), field, seen);
    }
    mode(id, field) { return this.binding(id, field)?.mode || 'inherit'; }
    setBinding(id, field, mode, value) {
      if (!this.ready || this.busy || !safeId(id)) return;
      this.scopes[id] = this.scopes[id] || {};
      if (mode === 'inherit') delete this.scopes[id][field];
      else this.scopes[id][field] = { mode, ...(value === undefined ? {} : { value: copy(value) }) };
      this.markDirty();
    }
    setMode(id, field, mode) {
      const previous = this.resolved(id, field).value;
      this.setBinding(id, field, mode, mode === 'own' ? previous : undefined);
    }
    markDirty() { this.dirty = true; this.message = ''; this.changed(); }
    isDirty() { return this.dirty || this.drafts.size > 0 || Boolean(this.calendarDraftPending); }
    distribution(id) {
      const element = this.nodes.get(id);
      return A.start(element) ? this.elementValue(id, 'interTriggerTimer') : A.timer(element) ? this.elementValue(id, 'processingTime') : this.resolved(id, 'processingTime').value;
    }
    edit(id, dist) {
      const element = this.nodes.get(id);
      if (A.start(element) || A.timer(element)) this.setElement(id, A.start(element) ? 'interTriggerTimer' : 'processingTime', dist);
      else this.setBinding(id, 'processingTime', 'own', dist);
    }
    elementValue(id, field) { return this.elementChanges.get(id)?.has(field) ? this.elementChanges.get(id).get(field) : this.effective?.elements?.[id]?.[field]; }
    setElement(id, field, value) {
      if (!this.ready || this.busy || !safeId(id)) return;
      if (!this.elementChanges.has(id)) this.elementChanges.set(id, new Map());
      this.elementChanges.get(id).set(field, copy(value)); this.markDirty();
    }
    runValue(field) { return this.runChanges.has(field) ? this.runChanges.get(field) : this.effective?.run?.[field]; }
    setRun(field, value) {
      if (!this.ready || this.busy) return;
      this.runChanges.set(field, copy(value)); this.markDirty();
    }
    setProbabilities(element, values) {
      if (!this.ready || this.busy) return;
      A.outgoing(element).forEach((flow, index) => this.setElement(flow.id, 'probability', values[index]));
    }
    nativeValues(id) {
      const entry = this.effective?.elements?.[id] || {};
      return {
        processingTime: copy(entry.processingTime), fixedCost: entry.fixedCost,
        resources: entry.resources === undefined ? undefined : { items: copy(entry.resources), ...(entry.selection ? { selection: entry.selection } : {}) }
      };
    }
    reconcile() {
      if (!this.ready || !this.metadataReady) return;
      let changes = 0;
      for (const task of this.tasks()) {
        if (this.reconciled.has(task.id)) continue;
        this.reconciled.add(task.id);
        const values = this.nativeValues(task.id);
        for (const field of fields) {
          if (!this.savedMetadata) {
            if (values[field] !== undefined) {
              this.scopes[task.id] = this.scopes[task.id] || {};
              this.scopes[task.id][field] = { mode: 'own', value: values[field] };
            }
          } else if (!equal(values[field], this.materialized?.[task.id]?.[field]) || (T.own(this.materialized || {}, task.id) && !equal(this.resolved(task.id, field).value, this.materialized?.[task.id]?.[field]))) {
            this.hierarchyConflicts.push({ id: task.id, field, native: copy(values[field]), stored: copy(this.resolved(task.id, field).value), binding: copy(this.scopes[task.id]?.[field]) });
            this.scopes[task.id] = this.scopes[task.id] || {};
            this.scopes[task.id][field] = { mode: 'own', ...(values[field] === undefined ? {} : { value: values[field] }) };
            changes++;
          }
        }
      }
      if (changes) this.message = 'Native Aufgabenwerte und CaMundet-Vorgaben unterscheiden sich. Die nativen Werte bleiben erhalten. Bitte prüfen Sie die Konflikte vor dem Speichern.';
    }
    resolveHierarchyConflict(id, field, useStored = false) {
      const conflict = this.hierarchyConflicts.find(item => item.id === id && item.field === field);
      if (!conflict || this.busy) return;
      if (useStored) {
        if (conflict.binding) this.scopes[id][field] = copy(conflict.binding);
        else delete this.scopes[id][field];
      }
      this.hierarchyConflicts = this.hierarchyConflicts.filter(item => item !== conflict);
      this.markDirty();
    }
    async afterLoad(path) {
      this.metadataReady = false;
      const file = metaPath(path);
      let meta;
      try {
        const { contents } = await this.io.readFile(file);
        meta = JSON.parse(contents);
        if (meta.version !== 1 || !T.object(meta.scopes) || !T.object(meta.appearance) || meta.scenario !== T.basename(path)) throw new Error('Die CaMundet-Einstellungen passen nicht zu diesem Szenario.');
        T.merge({}, meta);
        this.snapshots.set(file, contents);
      } catch (error) {
        if (!String(error.code || error.message || error).includes('ENOENT')) { this.ready = false; throw error; }
      }
      if (!meta) {
        let current = path, raw = this.raw;
        const seen = new Set();
        while (typeof raw?.extends === 'string' && !seen.has(current)) {
          seen.add(current); current = T.resolve(current, raw.extends);
          const parentSettings = metaPath(current);
          try {
            const { contents } = await this.io.readFile(parentSettings);
            const inherited = JSON.parse(contents);
            if (inherited.version !== 1 || !T.object(inherited.scopes) || !T.object(inherited.appearance) || inherited.scenario !== T.basename(current)) throw new Error('Die CaMundet-Einstellungen des Basisszenarios sind ungültig.');
            T.merge({}, inherited); meta = inherited; this.snapshots.set(parentSettings, contents); break;
          } catch (error) { if (!String(error.code || error.message || error).includes('ENOENT')) { this.ready = false; throw error; } }
          raw = this.snapshots.has(current) ? JSON.parse(this.snapshots.get(current)) : null;
        }
      }
      this.savedMetadata = Boolean(meta);
      this.editorMetadata = copy(meta || {});
      this.scopes = copy(meta?.scopes || {});
      this.appearance = copy(meta?.appearance || {});
      this.calendarNames = copy(meta?.calendarNames || {});
      this.materialized = copy(meta?.materialized || {});
      this.hierarchyConflicts = [];
      this.indicators = meta?.indicators !== false;
      this.probabilityIndicators = meta?.probabilityIndicators === true;
      this.probabilityWedges = meta?.probabilityWedges !== false;
      this.elementChanges.clear(); this.runChanges.clear();
      this.resources = copy(this.effective.resources || {});
      this.calendars = copy(this.effective.calendars || {});
      this.resourceChanges.clear(); this.resourceFields.clear(); this.calendarChanges.clear(); this.reconciled.clear();
      this.dirty = false;
      this.metadataReady = true;
      this.startDraft = null;
      this.topology(); this.reconcile();
    }
    visual(id) {
      const index = Object.keys(this.resources).indexOf(id);
      return { kind: this.resources[id]?.type === 'equipment' ? 'machine' : 'team', color: colors[Math.max(0, index) % colors.length], ...this.appearance[id] };
    }
    newResource() {
      if (!this.ready || this.busy) return;
      let id;
      do { id = 'resource_' + root.crypto.randomUUID().replace(/-/g, '').slice(0, 12); } while (T.own(this.resources, id));
      this.resources[id] = { type: 'role' };
      this.resourceFields.set(id, new Set([ 'type' ]));
      this.appearance[id] = { kind: 'person', icon: 'user', color: colors[Object.keys(this.resources).length % colors.length] };
      this.resourceChanges.add(id); this.expandedResourceId = id; this.markDirty();
      return id;
    }
    setResource(id, field, value) {
      if (!this.ready || this.busy) return;
      if (value === undefined || value === '') delete this.resources[id][field];
      else this.resources[id][field] = copy(value);
      if (!this.resourceFields.has(id)) this.resourceFields.set(id, new Set());
      this.resourceFields.get(id).add(field);
      this.resourceChanges.add(id); this.markDirty();
    }
    setVisual(id, field, value) {
      if (!this.ready || this.busy) return;
      this.appearance[id] = { ...this.visual(id), [field]: value };
      if (field === 'kind') {
        this.appearance[id].icon = kinds[value][1];
        this.setResource(id, 'type', kinds[value][2]);
      } else this.markDirty();
    }
    setAssignments(id, value) { this.setBinding(id, 'resources', 'own', value); }
    assigned(id) { return this.tasks().filter(task => this.resolved(task.id, 'resources').value?.items?.some(item => item.ref === id)); }
    openProfile(id) {
      this.profileId = id; this.changed();
      if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => {
        document.getElementById('cm-popover-name')?.focus();
      });
    }
    openCalendar(id) { this.calendarId = id; this.calendarOpen = true; this.changed(); }
    openGeneral(group) {
      if (this.calendarDraftPending) { this.message = 'Bitte übernehmen oder verwerfen Sie zuerst die Zeiten für die ausgewählten Tage.'; this.changed(); return; }
      this.profileId = ''; this.calendarOpen = false; this.renderDialogs?.();
      const selected = this.modeler.get('selection').get()[0];
      let id = selected ? this.scopeId(selected) : this.activeProcessId;
      const visited = new Set();
      while (this.parents.has(id) && !visited.has(id)) { visited.add(id); id = this.parents.get(id); }
      if (this.processes.some(process => process.id === id)) this.activeProcessId = id;
      const processElement = this.nodes.get(this.activeProcessId) || Array.from(this.nodes.values()).find(element => is(element, 'Participant') && element.businessObject.processRef?.id === this.activeProcessId);
      this.ensureProperties?.();
      this.modeler.get('selection').select(processElement || []);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        this.changed();
        const target = document.querySelector('[data-group-id="group-camundet-' + group + '"]');
        if (target && !target.querySelector('.bio-properties-panel-group-entries').offsetHeight) target.querySelector('button').click();
        target?.scrollIntoView({ block: 'start' });
      }));
    }
    validateProject() {
      if (this.startDraft?.error) return this.startDraft.error;
      if (this.hierarchyConflicts.length) return 'Bitte lösen Sie zuerst die Konflikte zwischen nativen Aufgabenwerten und CaMundet-Vorgaben auf.';
      const simulationError = this.validateSimulation();
      if (simulationError) return simulationError;
      if (this.calendarDraftPending) return 'Bitte übernehmen oder verwerfen Sie zuerst die Zeiten für die ausgewählten Wochentage.';
      if (this.ambiguous?.length) return 'Eine Aufgabe gehört zu mehreren gleichrangigen Swimlanes. Bitte ordnen Sie sie eindeutig zu: ' + this.ambiguous.join(', ');
      for (const [ scope, bindings ] of Object.entries(this.scopes)) {
        for (const [ field, binding ] of Object.entries(bindings)) {
          if (!fields.includes(field)) continue;
          if (!binding || ![ 'own', 'none', 'inherit' ].includes(binding.mode)) return 'Die Vererbungseinstellung für ' + this.label(scope) + ' ist ungültig.';
          if (binding.mode !== 'own') continue;
          const value = binding.value;
          if (field === 'processingTime' && T.validate(value)) return this.label(scope) + ': ' + T.validate(value);
          if (field === 'fixedCost' && value !== undefined && (!Number.isFinite(value) || value < 0)) return 'Fixkosten müssen eine Zahl ab 0 sein.';
          if (field === 'resources' && value !== undefined) {
            if (!T.object(value) || !Array.isArray(value.items)) return 'Die Ressourcenzuordnung ist ungültig.';
            const ids = new Set();
            for (const item of value.items) {
              if (!T.object(item)) return 'Die Ressourcenzuordnung ist ungültig.';
              if (!this.resources[item.ref]) return 'Eine zugeordnete Ressource fehlt: ' + item.ref;
              if (ids.has(item.ref)) return 'Eine Ressource darf pro Zuordnung nur einmal vorkommen.';
              ids.add(item.ref);
              if (item.quantity !== undefined && (!Number.isSafeInteger(item.quantity) || item.quantity < 1)) return 'Die benötigte Anzahl muss eine ganze Zahl ab 1 sein.';
            }
            if (value.selection !== undefined && ![ 'and', 'or' ].includes(value.selection)) return 'Bitte wählen Sie eine gültige Ressourcenverwendung.';
          }
        }
      }
      for (const id of this.resourceChanges) {
        const resource = this.resources[id];
        const slices = Array.isArray(resource.capacity) ? resource.capacity : [ { capacity: resource.capacity } ];
        if (!resource.name?.trim()) return 'Bitte geben Sie einen Namen für das Ressourcenprofil ein.';
        if (!slices.length || slices.some(s => !Number.isSafeInteger(s.capacity) || s.capacity < 1)) return 'Die verfügbare Kapazität muss eine ganze Zahl ab 1 sein.';
        if (Array.isArray(resource.capacity) && (resource.calendar || slices.some(s => !this.calendars[s.calendar]))) return 'Jede Schicht benötigt einen vorhandenen Kalender. Ein zusätzlicher Profilkalender ist dabei nicht erlaubt.';
        if (resource.calendar && !this.calendars[resource.calendar]) return 'Der zugeordnete Arbeitszeitkalender fehlt.';
        for (const key of [ 'costPerHour', 'fixedCost' ]) if (resource[key] !== undefined && (!Number.isFinite(resource[key]) || resource[key] < 0)) return 'Kosten müssen eine Zahl ab 0 sein.';
      }
      for (const id of this.calendarChanges) {
        const calendar = this.calendars[id];
        if (!this.effective?.calendars?.[id] && !this.calendarNames?.[id]?.trim()) return 'Bitte geben Sie dem neuen Arbeitszeitkalender einen Namen.';
        if (!calendar.intervals?.length) return 'Ein Arbeitszeitkalender benötigt mindestens ein Zeitintervall.';
        for (const interval of calendar.intervals) {
          if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(interval.from) || !/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/.test(interval.to) || interval.from >= interval.to) return 'Bitte geben Sie gültige Uhrzeiten ein. Die Endzeit muss nach der Startzeit liegen.';
          if (interval.days && (!interval.days.length || interval.days.some(d => ![ 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN' ].includes(d)))) return 'Bitte wählen Sie mindestens einen gültigen Wochentag.';
        }
      }
      for (const task of this.tasks()) for (const item of this.resolved(task.id, 'resources').value?.items || []) {
        const capacity = this.resources[item.ref]?.capacity;
        if (typeof capacity === 'number' && (item.quantity ?? 1) > capacity) return 'Die Aufgabe „' + this.label(task.id) + '“ benötigt mehr Einheiten, als die Ressource „' + (this.resources[item.ref].name || item.ref) + '“ bereitstellt.';
      }
      return '';
    }
    validateSimulation() {
      for (const [id, changes] of this.elementChanges) {
        for (const field of ['interTriggerTimer', 'processingTime']) if (changes.has(field) && T.validate(changes.get(field))) return this.label(id) + ': ' + T.validate(changes.get(field));
        const count = this.elementValue(id, 'triggerCount');
        if (changes.has('triggerCount') && count !== undefined && (!Number.isSafeInteger(count) || count < 1)) return 'Die maximale Instanzanzahl muss eine ganze Zahl ab 1 sein.';
        const calendar = this.elementValue(id, 'calendar');
        if (changes.has('calendar') && calendar && !this.calendars[calendar]) return 'Der zugeordnete Arbeitszeitkalender fehlt.';
      }
      for (const element of this.nodes.values()) if (A.gateway(element) && A.outgoing(element).some(flow => this.elementChanges.get(flow.id)?.has('probability'))) {
        const state = A.probabilities(this, element);
        if (state.error) return (element.businessObject.name || element.id) + ': ' + state.error;
      }
      const arrivalsChanged = Array.from(this.elementChanges).some(([id, changes]) => A.start(this.nodes.get(id)) && (changes.has('triggerCount') || changes.has('interTriggerTimer')));
      if (this.runChanges.size || arrivalsChanged) {
        if (!A.validStart(this.runValue('start'))) return 'Bitte geben Sie den Simulationsbeginn als Datum und Uhrzeit mit Zeitzonenoffset ein.';
        const duration = this.runValue('duration');
        if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0)) return 'Die Simulationsdauer muss größer als 0 sein.';
        if (duration === undefined && !Array.from(this.nodes.values()).some(element => A.start(element) && this.elementValue(element.id, 'triggerCount') >= 1)) return 'Begrenzen Sie die Simulation durch eine Dauer oder eine maximale Instanzanzahl am Startereignis.';
        const replications = this.runValue('replications'), seed = this.runValue('seed'), currency = this.runValue('currency');
        if (replications !== undefined && (!Number.isSafeInteger(replications) || replications < 1)) return 'Wiederholungen müssen eine ganze Zahl ab 1 sein.';
        if (seed !== undefined && !Number.isSafeInteger(seed)) return 'Der Zufallsstartwert muss eine ganze Zahl sein.';
        if (currency !== undefined && !/^[A-Z]{3}$/.test(currency)) return 'Bitte geben Sie einen dreistelligen Währungscode ein, zum Beispiel EUR.';
      }
      return '';
    }
    prepareSave(data) {
      const error = this.validateProject();
      if (error) throw new Error(error);
      const put = (target, key, value, base) => {
        if (value === undefined) { if (base?.[key] !== undefined) target[key] = null; else delete target[key]; }
        else {
          target[key] = copy(value);
          if (T.object(value)) for (const field of Object.keys(base?.[key] || {})) if (!T.own(value, field)) target[key][field] = null;
        }
      };
      if (this.runChanges.size) {
        data.run = T.object(data.run) ? data.run : {};
        for (const [field, value] of this.runChanges) put(data.run, field, value, this.inherited?.run);
      }
      for (const [id, changes] of this.elementChanges) {
        data.elements = data.elements || {};
        data.elements[id] = T.object(data.elements[id]) ? data.elements[id] : {};
        for (const [field, value] of changes) put(data.elements[id], field, value, this.inherited?.elements?.[id]);
      }
      for (const [ collection, changed ] of [ [ 'resources', this.resourceChanges ], [ 'calendars', this.calendarChanges ] ]) for (const id of changed) {
        data[collection] = data[collection] || {};
        data[collection][id] = T.object(data[collection][id]) ? data[collection][id] : {};
        const changedFields = collection === 'resources' ? this.resourceFields.get(id) || Object.keys(this.resources[id]) : [ 'intervals' ];
        for (const field of changedFields) put(data[collection][id], field, this[collection][id][field], this.inherited?.[collection]?.[id]);
      }
      this.nextMaterialized = {};
      for (const task of this.tasks()) {
        const values = Object.fromEntries(fields.map(field => [ field, this.resolved(task.id, field).value ]));
        const previous = this.nativeValues(task.id);
        this.nextMaterialized[task.id] = copy(values);
        if (fields.every(field => equal(values[field], previous[field]))) continue;
        const entry = data.elements?.[task.id];
        if (!entry && fields.every(field => values[field] === undefined)) continue;
        data.elements = data.elements || {};
        data.elements[task.id] = T.object(entry) ? entry : {};
        const target = data.elements[task.id];
        const base = this.inherited?.elements?.[task.id];
        if (!equal(values.processingTime, previous.processingTime)) put(target, 'processingTime', values.processingTime, base);
        if (!equal(values.fixedCost, previous.fixedCost)) put(target, 'fixedCost', values.fixedCost, base);
        if (!equal(values.resources, previous.resources)) {
          put(target, 'resources', values.resources?.items, base);
          if (values.resources !== undefined || this.resolved(task.id, 'resources').source) put(target, 'selection', values.resources?.selection, base);
        }
      }
    }
    async writeScenario(path, contents) {
      const settingsPath = metaPath(path);
      const settings = JSON.stringify({ ...this.editorMetadata, version: 1, scenario: T.basename(path), scopes: this.scopes,
        appearance: this.appearance, calendarNames: this.calendarNames || {}, indicators: this.indicators, probabilityIndicators: this.probabilityIndicators, probabilityWedges: this.probabilityWedges, materialized: this.nextMaterialized }, null, 2) + '\n';
      if (!this.snapshots.has(settingsPath)) {
        try { await this.io.readFile(settingsPath); throw new Error('Zu diesem Ziel existieren bereits CaMundet-Einstellungen. Laden Sie das Szenario zuerst.'); }
        catch (error) { if (!String(error.code || error.message || error).includes('ENOENT')) throw error; }
      }
      const previous = this.snapshots.get(path);
      await this.io.writeFile(path, { contents });
      try { await this.io.writeFile(settingsPath, { contents: settings }); }
      catch (error) {
        if (previous !== undefined) await this.io.writeFile(path, { contents: previous });
        throw new Error('Die CaMundet-Einstellungen konnten nicht gespeichert werden. Bitte speichern Sie erneut. ' + (error.message || String(error)));
      }
      this.snapshots.set(settingsPath, settings);
    }
    afterSave() {
      this.materialized = copy(this.nextMaterialized);
      this.savedMetadata = true; this.dirty = false;
      this.elementChanges.clear(); this.runChanges.clear();
      this.resourceChanges.clear(); this.resourceFields.clear(); this.calendarChanges.clear();
      this.resources = copy(this.effective.resources || {});
      this.calendars = copy(this.effective.calendars || {});
    }
    async checkExternal() {
      if (!this.ready || this.busy) return;
      try {
        for (const [ path, expected ] of this.snapshots) {
          if ((await this.io.readFile(path)).contents !== expected) {
            if (this.isDirty()) { this.message = 'Szenariodaten wurden extern geändert. Speichern Sie nicht darüber; laden Sie das Szenario neu und prüfen Sie Ihre Änderungen.'; this.changed(); }
            else await this.load(this.path);
            return;
          }
        }
      } catch (error) { this.message = 'Die Szenariodateien konnten nicht auf externe Änderungen geprüft werden. ' + (error.message || String(error)); this.changed(); }
    }
  }
  const api = { ProjectStore, kinds, colors, is, metaPath };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetProject = api;
})(typeof window === 'undefined' ? globalThis : window);
