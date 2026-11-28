(function() {
  'use strict';
  const T = window.CaMundetTiming;
  const P = window.CaMundetProject;
  const C = window.CaMundetCalendars;
  const h = window.vendor.propertiesPanel.preact.root.createElement;
  const { useState, useEffect, useRef } = window.vendor.propertiesPanel.preact.hooks;
  const paths = {
    user: [ 'M20 21v-2a7 7 0 0 0-14 0v2', 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0' ],
    users: [ 'M16 21v-2a5 5 0 0 0-10 0v2', 'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0', 'M20 21v-2a5 5 0 0 0-3-4.6', 'M17 3.2a4 4 0 0 1 0 7.6' ],
    machine: [ 'M4 4h16v16H4z', 'M8 8h8v8H8z', 'M8 1v3M16 1v3M8 20v3M16 20v3M1 8h3M1 16h3M20 8h3M20 16h3' ],
    monitor: [ 'M3 3h18v14H3z', 'M12 17v4M8 21h8' ],
    save: [ 'M4 3h13l4 4v14H3V3z', 'M7 3v6h9V3M7 21v-8h10v8' ],
    folder: [ 'M3 5h7l2 3h9v12H3z' ],
    calendar: [ 'M3 5h18v16H3z', 'M7 3v4M17 3v4M3 11h18' ],
    plus: [ 'M12 5v14M5 12h14' ],
    minus: [ 'M5 12h14' ],
    info: [ 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'M12 11v6M12 7v.1' ],
    close: [ 'M6 6l12 12M18 6 6 18' ],
    settings: [ 'M4 7h16M4 17h16M8 4v6M16 14v6' ],
    reset: [ 'M4 10a8 8 0 1 1 2 8M4 4v6h6' ],
    copy: [ 'M9 9h12v12H9z', 'M5 15H3V3h12v2' ],
    pencil: [ 'M4 16 16 4l4 4L8 20H4z', 'M13 7l4 4' ],
    target: [ 'M21 12a9 9 0 1 1-9-9', 'M16 3h5v5M21 3l-9 9', 'M16 12a4 4 0 1 1-4-4' ],
    sort: [ 'M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4' ],
    chart: [ 'M4 3v18h17M8 16v-5M13 16V7M18 16V4' ],
    clock: [ 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'M12 6v6l4 2' ],
    waiting: [ 'M6 3h12M6 21h12M8 3v5l4 4-4 4v5M16 3v5l-4 4 4 4v5' ],
    coins: [ 'M20 6c0 2-4 3-8 3S4 8 4 6s4-3 8-3 8 1 8 3z', 'M4 6v6c0 2 4 3 8 3s8-1 8-3V6M4 12v6c0 2 4 3 8 3s8-1 8-3v-6' ],
    check: [ 'M20 6 9 17l-5-5' ],
    branch: [ 'M6 3v12c0 4 12 4 12 0V9M3 6l3-3 3 3M15 12l3-3 3 3' ],
    up: [ 'M12 20V4M6 10l6-6 6 6' ],
    down: [ 'M12 4v16M6 14l6 6 6-6' ]
  };
  function Icon({ name = 'user', size = 16 }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      (paths[name] || paths.user).map((d, index) => h('path', { key: index, d })));
  }
  function Button({ text, icon, title, onClick, disabled, id, primary = false, current }) {
    return h('button', { id, type: 'button', class: 'cm-button' + (primary ? ' cm-button-primary' : ''), title: title || text, onClick, disabled, 'aria-label': title || text, 'aria-current': current ? 'page' : undefined }, icon && h(Icon, { name: icon }), text);
  }
  function brandTheme(target, panel) {
    const channels = getComputedStyle(panel.querySelector('.cm-panel') || panel).color.match(/[\d.]+/g)?.map(Number);
    target.dataset.cmTheme = channels && (channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722) > 140 ? 'dark' : 'light';
    panel.dataset.cmTheme = target.dataset.cmTheme;
  }
  function Brand({ store }) {
    const content = [h('img', { src: window.CaMundetBranding.signet, width: 28, height: 28, alt: '', class: 'cm-brand-signet' }), h('span', null, 'CaMundet')];
    return store ? h('button', { type: 'button', class: 'cm-button cm-brand', title: 'Über CaMundet', 'aria-label': 'Über CaMundet', onClick: () => { store.aboutOpen = true; store.changed(); } }, content) : h('div', { class: 'cm-brand' }, content);
  }
  function About({ store }) {
    useEffect(() => { if (store.aboutOpen) document.querySelector('#cm-about .cm-modal-header button')?.focus(); }, [store.aboutOpen]);
    if (!store.aboutOpen) return null;
    return h(Modal, { id: 'cm-about', title: 'Über CaMundet', onClose: () => { store.aboutOpen = false; store.changed(); } },
      h('div', { class: 'cm-about' },
        h('img', { src: window.CaMundetBranding.logo, width: 155, height: 160, alt: 'CaMundet', class: 'cm-brand-logo' }),
        h('div', null, h('p', null, 'CaMundet ' + window.CaMundetBranding.version),
          h('p', null, 'Prozesssimulation und Ergebnisanalyse direkt im Camunda Desktop Modeler.'),
          h('p', null, 'Die Simulation erfolgt lokal mit der ', h('a', { href: 'https://github.com/AlambritoDito/lila-modeler', target: '_blank', rel: 'noopener noreferrer' }, 'Lila-Simulationsengine'), '.'),
          h('p', null, h('a', { href: 'https://github.com/ErikLoewen/camundet', target: '_blank', rel: 'noopener noreferrer' }, 'CaMundet auf GitHub')))));
  }
  function Field({ label, value, onChange, type = 'text', options, help, disabled, id, placeholder, min, max, step, rows, invalid, suffix, error: fieldError, list }) {
    let error = fieldError || '';
    if (!error && type === 'number' && value !== undefined) {
      if (!Number.isFinite(value)) error = 'Bitte geben Sie eine gültige Zahl ein.';
      else if ((min !== undefined && value < min) || (max !== undefined && value > max)) error = min !== undefined && max !== undefined ? 'Bitte geben Sie eine Zahl zwischen ' + min + ' und ' + max + ' ein.' : min !== undefined && value < min ? 'Bitte geben Sie eine Zahl ab ' + min + ' ein.' : 'Bitte geben Sie eine Zahl bis ' + max + ' ein.';
      else if (step === 1 && !Number.isInteger(value)) error = 'Bitte geben Sie eine ganze Zahl ein.';
    }
    const props = { id, name: id, value: value === undefined ? '' : value, disabled, placeholder, min, max, step: step || 'any', list, class: 'cm-input', 'aria-invalid': invalid || Boolean(error) || undefined,
      'aria-describedby': [help && id ? id + '-help' : '', error && id ? id + '-error' : ''].filter(Boolean).join(' ') || undefined,
      onInput: event => onChange(type === 'number' ? (event.target.value === '' || event.target.validity.badInput ? undefined : Number(event.target.value)) : event.target.value) };
    const control = options ? h('select', props, options.map(option => h('option', { key: option.value, value: option.value, disabled: option.disabled }, option.label))) :
      type === 'textarea' ? h('textarea', { ...props, rows: rows || 3 }) : h('input', { ...props, type });
    return h('label', { class: 'cm-field' }, h('span', { class: 'cm-label', title: help }, label), suffix ? h('span', { class: 'cm-input-affix' }, control, h('span', null, suffix)) : control, help && h('span', { id: id ? id + '-help' : undefined, class: 'cm-hint' }, help), error && h('span', { id: id ? id + '-error' : undefined, class: 'cm-error', role: 'alert' }, error));
  }
  function Info({ text }) { return h('span', { class: 'cm-info', tabIndex: 0, role: 'img', 'aria-label': text, title: text }, h(Icon, { name: 'info', size: 14 })); }
  function Stepper({ id, value, onChange, disabled, label }) {
    const numeric = value ?? 1;
    return h('div', { class: 'cm-stepper', role: 'group', 'aria-label': label },
      h(Button, { icon: 'minus', title: 'Anzahl verringern', disabled: disabled || !Number.isFinite(numeric) || numeric <= 1, onClick: () => onChange(numeric - 1) }),
      h('input', { id, type: 'number', min: 1, step: 1, value: value ?? '', placeholder: '1', disabled, 'aria-label': label, onInput: event => onChange(event.target.value === '' || event.target.validity.badInput ? undefined : Number(event.target.value)) }),
      h(Button, { icon: 'plus', title: 'Anzahl erhöhen', disabled: disabled || !Number.isFinite(numeric), onClick: () => onChange(numeric + 1) }));
  }
  function duration(value) {
    if (!Number.isFinite(value)) return 'Nicht angegeben';
    const factor = value !== 0 && value % 3600 === 0 ? 3600 : value !== 0 && value % 60 === 0 ? 60 : 1;
    const number = value / factor;
    const exact = Number(number.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 })) === number;
    const text = exact ? number.toLocaleString('de-DE', { maximumFractionDigits: 20 }) : String(number);
    return text + (factor === 3600 ? Math.abs(number) === 1 ? ' Stunde' : ' Stunden' : factor === 60 ? Math.abs(number) === 1 ? ' Minute' : ' Minuten' : Math.abs(number) === 1 ? ' Sekunde' : ' Sekunden');
  }
  function timeUnit(store, id) {
    if (store.displayUnits.has(id) || store.distribution(id)?.type === 'binomial') return store.unit(id);
    const dist = store.distribution(id);
    const values = Object.entries(dist || {}).filter(([key, value]) => T.timeKeys.includes(key) && Number.isFinite(value)).map(([,value]) => value);
    if (dist?.type === 'user') values.push(...(dist.points || []).map(point => point.value));
    if (!values.length || !values.some(value => value !== 0)) return 's';
    return values.every(value => value % 3600 === 0) ? 'h' : values.every(value => value % 60 === 0) ? 'min' : 's';
  }
  const Note = ({ children, error = false }) => h('p', { class: error ? 'cm-note cm-error' : 'cm-note', role: error ? 'alert' : undefined }, children);
  function Section({ title, children, action }) { return h('section', { class: 'cm-section' }, h('div', { class: 'cm-section-heading' }, h('h3', null, title), action), children); }
  function CurrencyHint({ store, missing }) {
    return missing ? h('p', { class: 'cm-hint' }, 'Keine Währung festgelegt. Beträge werden ohne Umrechnung als EUR angezeigt. ', h('button', { type: 'button', class: 'cm-table-link', onClick: () => { store.workspaceView = 'simulation'; store.workspaceSection = 'settings'; store.openWorkspace?.(); store.changed(); } }, 'Simulationseinstellungen öffnen')) : null;
  }
  function Value({ text, exact }) { return h('span', { class: 'cm-value', title: exact ? 'Exakter Wert: ' + exact : undefined }, text); }
  function MetricCard({ label, value, help, detail, icon }) {
    return h('article', { class: 'cm-card cm-metric-card' }, h('div', { class: 'cm-metric-label' }, icon && h(Icon, { name: icon }), label, help && h(Info, { text: help })), h('strong', null, value), detail && h('span', { class: 'cm-hint' }, detail));
  }
  function ChartCard({ title, icon, action, caption, className = '', children }) {
    return h('section', { class: 'cm-card cm-chart-card ' + className }, h('div', { class: 'cm-section-heading' }, h('h3', null, icon && h(Icon, { name: icon }), title), action), caption && h('p', { class: 'cm-chart-caption cm-hint' }, caption), children);
  }
  function Ring({ fraction, value, caption, label, exact }) {
    const valid = Number.isFinite(fraction) && fraction >= 0 && fraction <= 1, circumference = 2 * Math.PI * 46;
    return h('div', { class: 'cm-ring', role: 'img', 'aria-label': label, title: exact }, h('svg', { viewBox: '0 0 112 112', 'aria-hidden': true },
      h('circle', { class: 'cm-ring-track', cx: 56, cy: 56, r: 46, fill: 'none', strokeWidth: 10 }),
      valid && h('circle', { class: 'cm-ring-completed', cx: 56, cy: 56, r: 46, fill: 'none', strokeWidth: 10, strokeDasharray: (fraction * circumference) + ' ' + circumference, transform: 'rotate(-90 56 56)' })),
      h('div', { class: 'cm-ring-label' }, h('strong', null, value), h('span', null, caption)));
  }
  function Bar({ fraction, color, label }) {
    return h('span', { class: 'cm-analysis-bar', role: 'img', 'aria-label': label, style: color ? { '--cm-bar-color': color } : undefined }, h('span', { style: { width: Number.isFinite(fraction) ? Math.min(100, Math.max(0, fraction * 100)) + '%' : '0%' } }));
  }
  function Toggle({ id, label, checked, onChange, disabled }) {
    return h('label', { class: 'cm-toggle' }, h('input', { id, type: 'checkbox', checked, disabled, onChange: event => onChange(event.target.checked) }), h('span', null, label));
  }
  function Modal({ title, id, onClose, children, store, busy = false }) {
    const ref = useRef();
    const current = useRef();
    const blocked = busy || Boolean(store?.busy);
    current.current = { onClose, blocked };
    const close = () => { if (!current.current.blocked) current.current.onClose(); };
    useEffect(() => {
      const previous = document.activeElement;
      const focusable = () => Array.from(ref.current?.querySelectorAll('button,input,select,textarea,a[href],[tabindex]') || []).filter(e => e.tabIndex >= 0 && !e.matches(':disabled') && e.offsetParent !== null);
      const list = focusable();
      (list.find(e => e.matches('input:not([type=checkbox]):not([type=radio]),select,textarea')) || list[0] || ref.current)?.focus();
      const keydown = event => {
        if (Array.from(document.querySelectorAll('.cm-modal')).at(-1) !== ref.current) return;
        if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); close(); }
        if (event.key === 'Tab') {
          const list = focusable(); const first = list[0], last = list.at(-1);
          if (!list.length) { event.preventDefault(); ref.current?.focus(); }
          else if (!ref.current.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
          else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
      };
      document.addEventListener('keydown', keydown, true);
      return () => { document.removeEventListener('keydown', keydown, true); if (previous?.isConnected) previous.focus(); };
    }, []);
    return h('div', { class: 'cm-backdrop' }, h('section', { id, ref, tabIndex: -1, class: 'cm-modal cm-panel', role: 'dialog', 'aria-modal': true, 'aria-labelledby': id + '-title', 'aria-busy': blocked || undefined },
      h('header', { class: 'cm-modal-header' }, h('h2', { id: id + '-title' }, title), h(Button, { icon: 'close', title: 'Dialog schließen', onClick: close, disabled: blocked })),
      h('div', { class: 'cm-modal-body' }, children),
      h('footer', { class: 'cm-modal-footer' }, store?.message && h('div', { role: 'status' }, h(Note, null, store.message)),
        h('div', { class: 'cm-actions' }, h(Button, { text: 'Schließen', onClick: close, disabled: blocked }), store && h(Button, { text: 'Speichern', icon: 'save', primary: true, disabled: !store.ready || blocked, onClick: () => store.save() })))));
  }
  const unitName = (kind, quantity) => kind === 'machine' ? quantity === 1 ? 'Maschine' : 'Maschinen' : kind === 'system' ? quantity === 1 ? 'System' : 'Systeme' : 'Mitarbeiter';
  function Chip({ store, id, suffix, disabled = false, title }) {
    const resource = store.resources[id];
    const visual = store.visual(id);
    const color = /^#[0-9a-f]{6}$/i.test(visual.color) ? visual.color : P.colors[0];
    return h('button', { type: 'button', class: 'cm-chip', style: { '--cm-resource': color }, 'data-resource': id, disabled,
      title: title || (resource?.name || id) + '. Ressource bearbeiten.', onClick: event => { event.stopPropagation(); store.openProfile(id); } },
      h('span', { class: 'cm-resource-icon' }, h(Icon, { name: visual.icon || P.kinds[visual.kind]?.[1] })),
      h('span', { class: 'cm-chip-name' }, resource?.name || 'Unbenannte Ressource'), suffix && h('span', { class: 'cm-chip-count' }, suffix));
  }
  function ProfileEditor({ store, resourceId: id, prefix = 'profile' }) {
    const resource = store.resources[id];
    const visual = store.visual(id);
    const changed = (key, value) => store.setResource(id, key, value);
    const field = (key, label, props = {}) => h(Field, { id: 'cm-' + prefix + '-' + key, label, value: resource[key], disabled: store.busy, onChange: value => changed(key, value), ...props });
    const tasks = store.assigned(id);
    const edited = store.resourceChanges.has(id);
    const nameError = edited && !resource.name?.trim() ? 'Bitte geben Sie einen Namen für das Ressourcenprofil ein.' : '';
    const capacityError = edited && !Array.isArray(resource.capacity) && (!Number.isSafeInteger(resource.capacity) || resource.capacity < 1) ? 'Die verfügbare Kapazität muss eine ganze Zahl ab 1 sein.' : '';
    return h('div', { class: 'cm-profile-fields' },
      field('name', 'Name', { placeholder: 'Ressource benennen', error: nameError }),
      h(Field, { id: 'cm-' + prefix + '-kind', label: 'Ressourcentyp', value: visual.kind, disabled: store.busy, options: Object.entries(P.kinds).map(([ value, spec ]) => ({ value, label: spec[0] })), onChange: value => store.setVisual(id, 'kind', value) }),
      h('div', { class: 'cm-grid' },
        h(Field, { id: 'cm-' + prefix + '-color', label: 'Farbe', type: 'color', value: visual.color, disabled: store.busy, onChange: value => store.setVisual(id, 'color', value) }),
        h(Field, { id: 'cm-' + prefix + '-icon', label: 'Symbol', value: visual.icon || P.kinds[visual.kind]?.[1], disabled: store.busy, options: Object.entries(P.kinds).map(([, spec ]) => ({ value: spec[1], label: spec[0] })), onChange: value => store.setVisual(id, 'icon', value) })),
      !Array.isArray(resource.capacity) && field('capacity', 'Verfügbare ' + unitName(visual.kind), { type: 'number', min: 1, step: 1, error: capacityError }),
      Array.isArray(resource.capacity) && h(Section, { title: 'Kapazität je Schicht' }, resource.capacity.map((slice, index) => h('div', { class: 'cm-card', key: index },
        h(window.CaMundetUI.CalendarPicker, { store, id: 'cm-' + prefix + '-slice-' + index + '-calendar', label: 'Arbeitszeitkalender', value: slice.calendar, disabled: store.busy, placeholder: 'Kalender auswählen', onChange: value => { const next = T.clone(resource.capacity); next[index].calendar = value; changed('capacity', next); } }),
        h(Field, { id: 'cm-' + prefix + '-slice-' + index + '-capacity', label: 'Kapazität', type: 'number', step: 1, value: slice.capacity, disabled: store.busy, onChange: value => { const next = T.clone(resource.capacity); if (value === undefined) delete next[index].capacity; else next[index].capacity = value; changed('capacity', next); } })))),
      field('costPerHour', 'Kosten pro Stunde', { type: 'number', min: 0, suffix: store.runValue('currency') || 'EUR' }),
      field('fixedCost', 'Fixkosten pro Einsatz', { type: 'number', min: 0, suffix: store.runValue('currency') || 'EUR' }),
      !Array.isArray(resource.capacity) && h(window.CaMundetUI.CalendarPicker, { store, id: 'cm-' + prefix + '-calendar', value: resource.calendar, disabled: store.busy, onChange: value => changed('calendar', value) }),
      h('div', { class: 'cm-label' }, 'Zugeordnete Aufgaben (' + tasks.length + ')'),
      tasks.length ? h('ul', { class: 'cm-task-list' }, tasks.map(task => h('li', { key: task.id }, h('button', { type: 'button', onClick: () => { store.modeler.get('selection').select(task); store.profileId = ''; store.renderDialogs?.(); requestAnimationFrame(() => store.changed()); }, title: 'Aufgabe im Diagramm auswählen' }, task.businessObject.name || task.id)))) : h(Note, null, 'Noch keiner Aufgabe zugeordnet.'));
  }
  function ProfilePopover({ store }) {
    const id = store.profileId;
    if (!id || !store.resources[id]) return null;
    return h(Modal, { id: 'camundet-profile', title: store.resources[id].name || 'Neue Ressource', store, onClose: () => { store.profileId = ''; store.changed(); } },
      h(ProfileEditor, { store, resourceId: id, prefix: 'popover' }));
  }
  function ResourceCalendar({ store, resource }) {
    const shifts = Array.isArray(resource.capacity);
    const ids = shifts ? [...new Set(resource.capacity.map(slice => slice.calendar))] : [resource.calendar || (store.calendars.default ? 'default' : '')];
    return h('div', { class: 'cm-resource-calendars' }, ids.map((id, index) => {
      const calendar = store.calendars[id];
      const name = store.calendarNames?.[id] || id;
      const total = calendar && C.days.reduce((sum, [day]) => sum + C.merged(calendar, day).reduce((time, [from, to]) => time + to - from, 0), 0);
      const always = !shifts && !id;
      const hours = always ? '168 Std. pro Woche' : !calendar ? 'Verfügbarkeit nicht bestimmbar' : total === 0 && calendar.intervals.some(interval => !C.weekly(interval)) ? 'Arbeitszeit nach Kalenderdatum' : 'Regulär ' + C.duration(total) + ' pro Woche';
      return h('div', { class: 'cm-resource-calendar', key: id || index },
        h(Icon, { name: 'calendar' }),
        calendar ? h('button', { type: 'button', class: 'cm-calendar-link', disabled: store.busy, title: name + (id === 'default' && !resource.calendar && !shifts ? ' (Standardkalender)' : '') + '. Kalender bearbeiten.', onClick: () => store.openCalendar(id) }, name) :
          h('span', { class: always ? '' : 'cm-error' }, always ? 'Immer verfügbar (24/7)' : id ? 'Kalender „' + name + '“ fehlt' : 'Kein Schichtkalender zugeordnet'),
        h('span', { class: 'cm-hint', title: calendar ? 'Reguläre Wochenarbeitszeit. Feiertage und zusätzliche Datumsregeln können die tatsächliche Verfügbarkeit verändern.' : undefined }, hours));
    }));
  }
  function ResourceManager({ store }) {
    const [ search, setSearch ] = useState('');
    const ids = Object.keys(store.resources).filter(id => (store.resources[id].name || id).toLocaleLowerCase('de').includes(search.toLocaleLowerCase('de')));
    return h(Section, { title: 'Ressourcen verwalten', action: h(Button, { id: 'cm-add-resource', icon: 'plus', title: 'Ressource erstellen', disabled: !store.ready || store.busy, onClick: () => { const id = store.newResource(); if (id) store.openProfile(id); } }) },
      Object.keys(store.resources).length > 5 && h(Field, { id: 'cm-resource-search', label: 'Ressourcen suchen', type: 'search', value: search, onChange: setSearch }),
      !ids.length && h(Note, null, search ? 'Keine passende Ressource gefunden.' : 'Noch keine Ressourcen angelegt.'),
      ids.map(id => {
        const resource = store.resources[id];
        return h('article', { key: id, class: 'cm-card', 'data-profile': id },
          h('div', { class: 'cm-section-heading' }, h(Chip, { store, id }), h(Button, { icon: 'pencil', title: 'Ressource bearbeiten', onClick: () => store.openProfile(id) })),
          h('div', { class: 'cm-resource-facts' }, h('span', null, P.kinds[store.visual(id).kind]?.[0]), h('strong', null, resource.capacity === undefined ? 'Kapazität offen' : Array.isArray(resource.capacity) ? 'Kapazität nach Schicht' : resource.capacity + ' ' + unitName(store.visual(id).kind, resource.capacity) + ' verfügbar')),
          h(ResourceCalendar, { store, resource }));
      }));
  }
  function Inheritance({ store, element, field, label, allowNone = false }) {
    const id = store.scopeId(element);
    const parent = store.parents.get(id);
    const mode = store.mode(id, field);
    const resolved = store.resolved(id, field);
    const source = resolved.source;
    const lane = P.is(store.nodes.get(source), 'Lane');
    const parentIsLane = P.is(store.nodes.get(parent), 'Lane');
    const what = field === 'processingTime' ? 'Bearbeitungszeit' : field === 'fixedCost' ? 'Fixkosten' : 'Ressourcen';
    let origin = mode === 'inherit' ? !source ? 'Keine ' + (field === 'processingTime' ? 'Bearbeitungszeit' : field === 'fixedCost' ? 'Fixkosten' : 'Ressourcen') + ' vorgegeben.' : lane ? 'Aus der Swimlane „' + store.label(source) + '“ übernommen.' : 'Aus den allgemeinen Prozesseinstellungen übernommen.' : '';
    if (field === 'resources' && mode === 'inherit' && source && store.mode(source, field) === 'none') origin = lane ? 'Die Swimlane „' + store.label(source) + '“ verwendet ausdrücklich keine Ressourcen.' : 'In den allgemeinen Einstellungen sind Ressourcen ausdrücklich deaktiviert.';
    const options = [ { value: 'inherit', label: parent ? 'Übergeordnet' : 'Keine Vorgabe' }, { value: 'own', label: 'Individuell' }, { value: 'none', label: 'Keine' } ];
    return h('div', { class: 'cm-inheritance' },
      allowNone ? h('fieldset', { class: 'cm-radio-group cm-segmented' }, h('legend', { class: 'cm-sr-only' }, label), options.map(option => h('label', { class: mode === option.value ? 'is-active' : '', title: option.value === 'none' ? 'Ausdrücklich keine Ressourcen verwenden' : option.value === 'inherit' ? 'Übergeordnete Ressourcenzuordnung verwenden' : 'Ressourcen individuell zuordnen' }, h('input', { id: 'cm-' + field + '-' + option.value, type: 'radio', name: 'cm-' + field + '-mode', value: option.value, checked: mode === option.value, disabled: !store.ready || store.busy, onChange: () => store.setMode(id, field, option.value) }), option.label))) :
        h(Toggle, { id: 'cm-' + field + '-own', label: parent ? 'Eigene ' + what : what + ' festlegen', checked: mode === 'own', disabled: !store.ready || store.busy, onChange: checked => store.setMode(id, field, checked ? 'own' : 'inherit') }),
      origin && h('div', { class: 'cm-origin', title: origin }, origin.replace('Aus den allgemeinen Prozesseinstellungen übernommen.', 'Quelle: Prozess').replace(/^Aus der Swimlane „(.+)“ übernommen\.$/, 'Quelle: $1')));
  }
  function Assignments({ store, element }) {
    const [ search, setSearch ] = useState('');
    const id = store.scopeId(element);
    const assignment = store.resolved(id, 'resources').value;
    const validItems = assignment?.items === undefined || (Array.isArray(assignment.items) && assignment.items.every(T.object));
    const items = validItems ? assignment?.items || [] : [];
    const editable = store.mode(id, 'resources') === 'own' && !store.busy;
    const available = Object.keys(store.resources).filter(key => !items.some(item => item.ref === key) && (store.resources[key].name || key).toLocaleLowerCase('de').includes(search.toLocaleLowerCase('de')));
    const setItems = next => store.setAssignments(id, { ...assignment, items: next });
    const create = () => { const resourceId = store.newResource(); if (!resourceId) return; if (editable) setItems([ ...items, { ref: resourceId } ]); store.openProfile(resourceId); };
    const all = assignment?.selection !== 'or';
    const first = items[0] && (store.resources[items[0].ref]?.name || 'Ressource 1');
    const second = items[1] && (store.resources[items[1].ref]?.name || 'Ressource 2');
    return h('div', null,
      h(Inheritance, { store, element, field: 'resources', label: 'Ressourcen verwenden', allowNone: true }),
      !validItems && h(Note, { error: true }, 'Die Ressourcenzuordnung ist ungültig. Bitte prüfen Sie die Szenariodatei.'),
      items.length ? items.map((item, index) => {
        const capacity = store.resources[item.ref]?.capacity;
        const error = item.quantity !== undefined && (!Number.isSafeInteger(item.quantity) || item.quantity < 1) ? 'Mindestens eine ganze Einheit angeben.' : typeof capacity === 'number' && (item.quantity ?? 1) > capacity ? 'Nur ' + capacity + ' verfügbar.' : '';
        return h('div', { class: 'cm-assignment', key: item.ref },
          h('div', { class: 'cm-assignment-main' }, h('div', { class: 'cm-assignment-identity' }, h(Chip, { store, id: item.ref }), h('span', { class: 'cm-hint' }, Array.isArray(capacity) ? 'Kapazität nach Schicht' : capacity === undefined ? 'Kapazität offen' : capacity + ' ' + unitName(store.visual(item.ref).kind, capacity) + ' verfügbar')),
            h(Stepper, { id: 'cm-quantity-' + index, value: item.quantity, disabled: !editable, label: 'Gleichzeitig benötigte ' + unitName(store.visual(item.ref).kind), onChange: value => { const next = T.clone(items); if (value === undefined) delete next[index].quantity; else next[index].quantity = value; setItems(next); } }),
            editable && h(Button, { icon: 'close', title: 'Zuordnung entfernen', onClick: () => setItems(items.filter((_, i) => i !== index)) })), error && h(Note, { error: true }, error));
      }) : null,
      editable && Object.keys(store.resources).length > 5 && h(Field, { id: 'cm-assignment-search', label: 'Ressource suchen', type: 'search', value: search, onChange: setSearch }),
      editable && available.length > 0 && h(Field, { id: 'cm-add-assignment', label: 'Ressource hinzufügen', value: '', options: [ { value: '', label: 'Ressource auswählen' }, ...available.map(key => ({ value: key, label: store.resources[key].name || 'Unbenannte Ressource' })) ], onChange: ref => { if (ref) setItems([ ...items, { ref } ]); } }),
      (editable || !Object.keys(store.resources).length) && h(Button, { id: 'cm-create-assignment-resource', icon: 'plus', text: 'Ressource erstellen', disabled: !store.ready || store.busy, onClick: create }),
      items.length > 1 && h('div', { class: 'cm-resource-selection' }, h(Toggle, { id: 'cm-selection-all', label: 'Alle gemeinsam benötigen', disabled: !editable, checked: all, onChange: checked => store.setAssignments(id, { ...assignment, selection: checked ? 'and' : 'or' }) }),
        h(Info, { text: all ? 'Alle zugeordneten Ressourcen müssen gleichzeitig frei sein, zum Beispiel „' + first + '“ und „' + second + '“. Der Bedarf gilt je Ressource.' : 'Eine verfügbare Ressource genügt. Ist „' + first + '“ belegt, kann „' + second + '“ übernehmen. Bei mehreren freien Alternativen gilt die Reihenfolge.' }), !all && h('span', { class: 'cm-hint' }, 'Eine Alternative genügt')));
  }
  function FixedCost({ store, element }) {
    const id = store.scopeId(element);
    const own = store.mode(id, 'fixedCost') === 'own';
    const value = store.resolved(id, 'fixedCost').value;
    return h('div', null, h(Inheritance, { store, element, field: 'fixedCost', label: 'Fixkosten festlegen' }),
      own ? h(Field, { id: 'cm-fixed-cost', label: 'Fixkosten pro Ausführung', type: 'number', min: 0, value,
        disabled: store.busy, onChange: number => store.setBinding(id, 'fixedCost', 'own', number), suffix: store.runValue('currency') || 'EUR' }) : value !== undefined && h('div', { class: 'cm-inherited-value' }, value.toLocaleString('de-DE') + ' ' + (store.runValue('currency') || 'EUR')));
  }
  function DialogHost({ store }) { return h('div', null, h(ProfilePopover, { store }), h(window.CaMundetUI.CalendarDialog, { store }), h(About, { store })); }
  window.CaMundetUI = { h, Icon, Button, Brand, brandTheme, Field, Note, Section, CurrencyHint, MetricCard, ChartCard, Ring, Value, Bar, Toggle, Modal, Info, Stepper, duration, timeUnit, Chip, ProfilePopover, ResourceManager, Inheritance, Assignments, FixedCost, DialogHost };
})();
