(function() {
  'use strict';
  const T = window.CaMundetTiming;
  const P = window.CaMundetProject;
  const h = window.vendor.propertiesPanel.preact.root.createElement;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  const paths = {
    user: [ 'M20 21v-2a7 7 0 0 0-14 0v2', 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0' ],
    users: [ 'M16 21v-2a5 5 0 0 0-10 0v2', 'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0', 'M20 21v-2a5 5 0 0 0-3-4.6', 'M17 3.2a4 4 0 0 1 0 7.6' ],
    machine: [ 'M4 4h16v16H4z', 'M8 8h8v8H8z', 'M8 1v3M16 1v3M8 20v3M16 20v3M1 8h3M1 16h3M20 8h3M20 16h3' ],
    monitor: [ 'M3 3h18v14H3z', 'M12 17v4M8 21h8' ],
    save: [ 'M4 3h13l4 4v14H3V3z', 'M7 3v6h9V3M7 21v-8h10v8' ],
    folder: [ 'M3 5h7l2 3h9v12H3z' ],
    plus: [ 'M12 5v14M5 12h14' ],
    close: [ 'M6 6l12 12M18 6 6 18' ],
    settings: [ 'M4 7h16M4 17h16M8 4v6M16 14v6' ],
    reset: [ 'M4 10a8 8 0 1 1 2 8M4 4v6h6' ],
    copy: [ 'M9 9h12v12H9z', 'M5 15H3V3h12v2' ]
  };
  function Icon({ name = 'user', size = 16 }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      (paths[name] || paths.user).map((d, index) => h('path', { key: index, d })));
  }
  function Button({ text, icon, title, onClick, disabled, id, primary = false }) {
    return h('button', { id, type: 'button', class: 'cm-button' + (primary ? ' cm-button-primary' : ''), title: title || text, onClick, disabled, 'aria-label': title || text }, icon && h(Icon, { name: icon }), text);
  }
  function Field({ label, value, onChange, type = 'text', options, help, disabled, id, placeholder, min, step, rows, invalid }) {
    const props = { id, name: id, value: value === undefined ? '' : value, disabled, placeholder, min, step: step || 'any', class: 'cm-input', 'aria-invalid': invalid || undefined,
      onInput: event => onChange(type === 'number' ? (event.target.value === '' || event.target.validity.badInput ? undefined : Number(event.target.value)) : event.target.value) };
    const control = options ? h('select', props, options.map(option => h('option', { key: option.value, value: option.value }, option.label))) :
      type === 'textarea' ? h('textarea', { ...props, rows: rows || 3 }) : h('input', { ...props, type });
    return h('label', { class: 'cm-field' }, h('span', { class: 'cm-label', title: help }, label), control, help && h('span', { class: 'cm-hint' }, help));
  }
  const Note = ({ children, error = false }) => h('p', { class: error ? 'cm-note cm-error' : 'cm-note', role: error ? 'alert' : undefined }, children);
  function Section({ title, children, action }) { return h('section', { class: 'cm-section' }, h('div', { class: 'cm-section-heading' }, h('h3', null, title), action), children); }
  function Chip({ store, id, suffix }) {
    const resource = store.resources[id];
    const visual = store.visual(id);
    const color = /^#[0-9a-f]{6}$/i.test(visual.color) ? visual.color : P.colors[0];
    return h('button', { type: 'button', class: 'cm-chip', style: { '--cm-resource': color }, 'data-resource': id,
      title: (resource?.name || id) + '. Ressourcenprofil öffnen.', onClick: event => { event.stopPropagation(); store.openProfile(id); } },
      h('span', { class: 'cm-resource-icon' }, h(Icon, { name: visual.icon || P.kinds[visual.kind]?.[1] })),
      h('span', { class: 'cm-chip-name' }, resource?.name || 'Unbenannte Ressource'), suffix && h('span', { class: 'cm-chip-count' }, suffix));
  }
  function ProfileEditor({ store, resourceId: id, prefix = 'profile' }) {
    const resource = store.resources[id];
    const visual = store.visual(id);
    const changed = (key, value) => store.setResource(id, key, value);
    const field = (key, label, props = {}) => h(Field, { id: 'cm-' + prefix + '-' + key, label, value: resource[key], disabled: store.busy, onChange: value => changed(key, value), ...props });
    const calendarOptions = [ { value: '', label: 'Standardverfügbarkeit' }, ...Object.keys(store.calendars).map(key => ({ value: key, label: store.calendarNames?.[key] || key })) ];
    if (resource.calendar && !store.calendars[resource.calendar]) calendarOptions.push({ value: resource.calendar, label: 'Nicht verfügbar: ' + resource.calendar });
    const tasks = store.assigned(id);
    const error = store.resourceChanges.has(id) && (!resource.name?.trim() || (!Array.isArray(resource.capacity) && (!Number.isSafeInteger(resource.capacity) || resource.capacity < 1)));
    return h('div', { class: 'cm-profile-fields' },
      field('name', 'Name', { placeholder: 'Ressource benennen' }),
      h(Field, { id: 'cm-' + prefix + '-kind', label: 'Ressourcentyp', value: visual.kind, disabled: store.busy, options: Object.entries(P.kinds).map(([ value, spec ]) => ({ value, label: spec[0] })), onChange: value => store.setVisual(id, 'kind', value) }),
      h('div', { class: 'cm-grid' },
        h(Field, { id: 'cm-' + prefix + '-color', label: 'Farbe', type: 'color', value: visual.color, disabled: store.busy, onChange: value => store.setVisual(id, 'color', value) }),
        h(Field, { id: 'cm-' + prefix + '-icon', label: 'Symbol', value: visual.icon || P.kinds[visual.kind]?.[1], disabled: store.busy, options: Object.entries(P.kinds).map(([, spec ]) => ({ value: spec[1], label: spec[0] })), onChange: value => store.setVisual(id, 'icon', value) })),
      !Array.isArray(resource.capacity) && field('capacity', 'Verfügbare Kapazität', { type: 'number', min: 1, step: 1, help: 'Gleichzeitig verfügbare Einheiten.', invalid: error }),
      Array.isArray(resource.capacity) && h(Section, { title: 'Kapazität je Schicht' }, resource.capacity.map((slice, index) => h('div', { class: 'cm-card', key: index },
        h(Field, { id: 'cm-' + prefix + '-slice-' + index + '-calendar', label: 'Arbeitszeitkalender', value: slice.calendar, disabled: store.busy, options: [ { value: '', label: 'Kalender auswählen' }, ...calendarOptions.slice(1) ], onChange: value => { const next = T.clone(resource.capacity); next[index].calendar = value; changed('capacity', next); } }),
        h(Field, { id: 'cm-' + prefix + '-slice-' + index + '-capacity', label: 'Kapazität', type: 'number', step: 1, value: slice.capacity, disabled: store.busy, onChange: value => { const next = T.clone(resource.capacity); if (value === undefined) delete next[index].capacity; else next[index].capacity = value; changed('capacity', next); } })))),
      field('costPerHour', 'Kosten pro Stunde', { type: 'number', min: 0, help: 'Währung: ' + (store.effective?.run?.currency || 'im Szenario nicht festgelegt') }),
      field('fixedCost', 'Fixkosten je Einsatz', { type: 'number', min: 0 }),
      !Array.isArray(resource.capacity) && field('calendar', 'Arbeitszeitkalender', { value: resource.calendar || '', options: calendarOptions, help: 'Ohne Auswahl gilt der Kalender default, falls vorhanden, sonst durchgehende Verfügbarkeit.' }),
      error && h(Note, { error: true }, 'Bitte geben Sie einen Namen und eine ganze Kapazität ab 1 ein.'),
      h('div', { class: 'cm-label' }, 'Zugeordnete Aufgaben (' + tasks.length + ')'),
      tasks.length ? h('ul', { class: 'cm-task-list' }, tasks.map(task => h('li', { key: task.id }, h('button', { type: 'button', onClick: () => store.modeler.get('selection').select(task), title: 'Aufgabe im Diagramm auswählen' }, task.businessObject.name || task.id)))) : h(Note, null, 'Noch keiner Aufgabe zugeordnet.'));
  }
  function ProfilePopover({ store }) {
    const id = store.profileId;
    if (!id || !store.resources[id]) return null;
    return h('aside', { id: 'camundet-profile', class: 'cm-popover', role: 'dialog', 'aria-label': 'Ressourcenprofil', onKeyDown: event => { if (event.key === 'Escape') { event.stopPropagation(); store.profileId = ''; store.changed(); } } },
      h('div', { class: 'cm-section-heading' }, h(Chip, { store, id }), h(Button, { icon: 'close', title: 'Profil schließen', onClick: () => { store.profileId = ''; store.changed(); } })),
      h(ProfileEditor, { store, resourceId: id, prefix: 'popover' }));
  }
  function ResourceManager({ store }) {
    const [ search, setSearch ] = useState('');
    const ids = Object.keys(store.resources).filter(id => (store.resources[id].name || id).toLocaleLowerCase('de').includes(search.toLocaleLowerCase('de')));
    return h(Section, { title: 'Ressourcenprofile', action: h(Button, { id: 'cm-add-resource', icon: 'plus', title: 'Ressourcenprofil erstellen', disabled: !store.ready || store.busy, onClick: () => store.newResource() }) },
      Object.keys(store.resources).length > 5 && h(Field, { id: 'cm-resource-search', label: 'Ressourcen suchen', type: 'search', value: search, onChange: setSearch }),
      !ids.length && h(Note, null, search ? 'Keine passende Ressource gefunden.' : 'Noch keine Ressourcenprofile vorhanden.'),
      ids.map(id => {
        const resource = store.resources[id];
        const expanded = store.expandedResourceId === id;
        return h('article', { key: id, class: 'cm-card', 'data-profile': id },
          h('div', { class: 'cm-section-heading' }, h(Chip, { store, id }), h(Button, { icon: 'settings', title: expanded ? 'Profil zuklappen' : 'Profil bearbeiten', onClick: () => { store.expandedResourceId = expanded ? '' : id; store.changed(); } })),
          h(Note, null, P.kinds[store.visual(id).kind]?.[0] + '. ' + (resource.capacity === undefined ? 'Kapazität noch offen.' : Array.isArray(resource.capacity) ? 'Kapazität nach Schicht.' : 'Kapazität: ' + resource.capacity + '.')),
          expanded && h(ProfileEditor, { store, resourceId: id, prefix: id }));
      }));
  }
  function Inheritance({ store, element, field, label, allowNone = false }) {
    const id = store.scopeId(element);
    const parent = store.parents.get(id);
    const mode = store.mode(id, field);
    const resolved = store.resolved(id, field);
    const options = [ { value: 'inherit', label: parent ? 'Übernehmen' : 'Nicht festgelegt' }, { value: 'own', label: parent ? 'Individuell festlegen' : 'Standard festlegen' } ];
    if (allowNone) options.push({ value: 'none', label: 'Keine Ressourcen' });
    return h('div', { class: 'cm-inheritance' },
      h(Field, { id: 'cm-' + field + '-mode', label, options, value: mode, disabled: !store.ready || store.busy, onChange: value => store.setMode(id, field, value) }),
      h(Note, null, mode === 'inherit' ? (resolved.source ? 'Übernommen aus „' + store.label(resolved.source) + '“.' : 'Keine übergeordnete Vorgabe vorhanden.') : mode === 'none' ? 'Für diese Ebene sind keine Ressourcen vorgesehen.' : parent ? 'Individuelle Einstellung. Übergeordnete Änderungen ersetzen diesen Wert nicht.' : 'Gilt für alle untergeordneten Elemente, die diese Einstellung übernehmen.'),
      parent && mode !== 'inherit' && h(Button, { id: 'cm-reset-' + field, icon: 'reset', text: 'Übergeordnete Einstellung verwenden', disabled: store.busy, onClick: () => store.setMode(id, field, 'inherit') }));
  }
  function Assignments({ store, element }) {
    const [ search, setSearch ] = useState('');
    const id = store.scopeId(element);
    const assignment = store.resolved(id, 'resources').value;
    const items = assignment?.items || [];
    const editable = store.mode(id, 'resources') === 'own' && !store.busy;
    const available = Object.keys(store.resources).filter(key => !items.some(item => item.ref === key) && (store.resources[key].name || key).toLocaleLowerCase('de').includes(search.toLocaleLowerCase('de')));
    const setItems = next => store.setAssignments(id, { ...assignment, items: next });
    return h(Section, { title: 'Ressourcenzuordnung' },
      h(Inheritance, { store, element, field: 'resources', label: 'Ressourcen verwenden', allowNone: true }),
      items.length ? items.map((item, index) => h('div', { class: 'cm-assignment', key: item.ref },
        h(Chip, { store, id: item.ref }),
        h('div', { class: 'cm-grid' }, h(Field, { id: 'cm-quantity-' + index, label: 'Benötigte Einheiten', type: 'number', min: 1, step: 1, placeholder: '1 (Standard)', value: item.quantity, disabled: !editable, onChange: value => { const next = T.clone(items); if (value === undefined) delete next[index].quantity; else next[index].quantity = value; setItems(next); } }),
          editable && h(Button, { icon: 'close', title: 'Zuordnung entfernen', onClick: () => setItems(items.filter((_, i) => i !== index)) })))) : h(Note, null, 'Keine Ressourcen zugeordnet.'),
      editable && Object.keys(store.resources).length > 5 && h(Field, { id: 'cm-assignment-search', label: 'Ressource suchen', type: 'search', value: search, onChange: setSearch }),
      editable && h(Field, { id: 'cm-add-assignment', label: 'Ressource hinzufügen', value: '', options: [ { value: '', label: available.length ? 'Ressource auswählen' : 'Keine weiteren Ressourcen verfügbar' }, ...available.map(key => ({ value: key, label: store.resources[key].name || 'Unbenannte Ressource' })) ], onChange: ref => { if (ref) setItems([ ...items, { ref } ]); } }),
      items.length > 1 && h(Field, { id: 'cm-selection', label: 'Mehrere Ressourcen', disabled: !editable, value: assignment.selection || '', options: [ { value: '', label: 'Alle gemeinsam (Standard)' }, { value: 'and', label: 'Alle gemeinsam' }, { value: 'or', label: 'Eine verfügbare Alternative' } ], onChange: value => { const next = { ...assignment }; if (value) next.selection = value; else delete next.selection; store.setAssignments(id, next); } }));
  }
  function FixedCost({ store, element }) {
    const id = store.scopeId(element);
    return h(Section, { title: 'Fixkosten' }, h(Inheritance, { store, element, field: 'fixedCost', label: 'Fixkosten festlegen' }),
      h(Field, { id: 'cm-fixed-cost', label: 'Fixkosten je abgeschlossenem Vorgang', type: 'number', min: 0, value: store.resolved(id, 'fixedCost').value,
        disabled: store.mode(id, 'fixedCost') !== 'own' || store.busy, onChange: value => store.setBinding(id, 'fixedCost', 'own', value), help: 'Währung: ' + (store.effective?.run?.currency || 'im Szenario nicht festgelegt') }));
  }
  function Calendars({ store }) {
    const [ current, setCurrent ] = useState('');
    const calendar = store.calendars[current];
    const update = next => { store.calendars[current] = next; store.calendarChanges.add(current); store.markDirty(); };
    const days = [ [ 'MON', 'Mo' ], [ 'TUE', 'Di' ], [ 'WED', 'Mi' ], [ 'THU', 'Do' ], [ 'FRI', 'Fr' ], [ 'SAT', 'Sa' ], [ 'SUN', 'So' ] ];
    return h('details', { class: 'cm-section' }, h('summary', { class: 'cm-section-heading' }, 'Arbeitszeitkalender'),
      h(Field, { id: 'cm-calendar-choice', label: 'Kalender bearbeiten', value: current, options: [ { value: '', label: 'Kalender auswählen' }, ...Object.keys(store.calendars).map(id => ({ value: id, label: store.calendarNames?.[id] || id })) ], onChange: setCurrent }),
      h(Button, { icon: 'plus', text: 'Kalender erstellen', disabled: store.busy || !store.ready, onClick: () => {
        const id = 'calendar_' + window.crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        store.calendars[id] = { intervals: [] }; store.calendarChanges.add(id); setCurrent(id); store.markDirty();
      } }),
      calendar && h('div', null,
        h(Field, { id: 'cm-calendar-name', label: 'Bezeichnung', value: store.calendarNames?.[current] || '', disabled: store.busy, onChange: value => { store.calendarNames = store.calendarNames || {}; store.calendarNames[current] = value; store.markDirty(); } }),
        calendar.intervals.map((interval, index) => {
          const setInterval = next => { const result = T.clone(calendar); result.intervals[index] = next; update(result); };
          const complex = interval.monthDays || interval.monthWeekdays || interval.dates;
          return h('div', { class: 'cm-card', key: index },
            complex ? h(Note, null, 'Die vorhandene Monats- oder Datumsregel bleibt erhalten.') : h('fieldset', { class: 'cm-days' }, h('legend', { class: 'cm-label' }, 'Wochentage'), days.map(([ value, label ]) => h('label', { title: value }, h('input', { type: 'checkbox', disabled: store.busy, checked: interval.days?.includes(value) || false, onChange: event => setInterval({ ...interval, days: event.target.checked ? [ ...(interval.days || []), value ] : (interval.days || []).filter(day => day !== value) }) }), label))),
            h('div', { class: 'cm-grid' }, h(Field, { id: 'cm-calendar-from-' + index, label: 'Von', value: interval.from, placeholder: '09:00', disabled: store.busy, onChange: value => setInterval({ ...interval, from: value }) }),
              h(Field, { id: 'cm-calendar-to-' + index, label: 'Bis', value: interval.to, placeholder: '17:00', disabled: store.busy, onChange: value => setInterval({ ...interval, to: value }) })),
            h(Button, { text: 'Intervall entfernen', disabled: store.busy, onClick: () => update({ ...calendar, intervals: calendar.intervals.filter((_, i) => i !== index) }) }));
        }),
        h(Button, { icon: 'plus', text: 'Zeitintervall hinzufügen', disabled: store.busy, onClick: () => update({ ...calendar, intervals: [ ...calendar.intervals, { days: [], from: '', to: '' } ] }) })));
  }
  window.CaMundetUI = { h, Icon, Button, Field, Note, Section, Chip, ProfilePopover, ResourceManager, Inheritance, Assignments, FixedCost, Calendars };
})();
