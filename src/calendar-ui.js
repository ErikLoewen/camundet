(function() {
  'use strict';
  const UI = window.CaMundetUI;
  const T = window.CaMundetTiming;
  const C = window.CaMundetCalendars;
  const { h, Field, Note, Button } = UI;
  const { useState, useEffect } = window.vendor.propertiesPanel.preact.hooks;
  function newCalendar(store, assign) {
    const id = 'calendar_' + window.crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    store.calendars[id] = { intervals: [] };
    store.calendarChanges.add(id);
    store.markDirty();
    if (assign) assign(id);
    store.openCalendar(id);
  }
  function CalendarPicker({ store, value, onChange, id, label = 'Arbeitszeitkalender', placeholder = 'Standardverfügbarkeit', disabled = false }) {
    const standard = placeholder === 'Standardverfügbarkeit';
    const effective = value || (standard && store.calendars.default ? 'default' : '');
    const emptyLabel = standard ? store.calendars.default ? 'Standardkalender verwenden' : 'Immer verfügbar' : placeholder;
    const options = [ { value: '', label: emptyLabel }, ...Object.keys(store.calendars).map(key => ({ value: key, label: store.calendarNames?.[key] || key })) ];
    if (value && !store.calendars[value]) options.push({ value, label: 'Kalender nicht verfügbar' });
    return h('div', { class: 'cm-calendar-picker' }, h(Field, { id, label, value: value || '', options, disabled, onChange }),
      h('div', { class: 'cm-actions' }, h(Button, { id: id + '-edit', icon: 'pencil', title: 'Ausgewählten Kalender bearbeiten', disabled: disabled || !store.calendars[effective], onClick: () => store.openCalendar(effective) }),
        h(Button, { id: id + '-new', icon: 'plus', title: 'Neuen Kalender erstellen', disabled, onClick: () => newCalendar(store, onChange) })));
  }
  function WeeklyTimeline({ calendar, selected, onSelect }) {
    let total = 0;
    const rows = C.days.map(([ day, name, short ]) => {
      const intervals = C.merged(calendar, day);
      const time = intervals.reduce((sum, [ from, to ]) => sum + to - from, 0);
      total += time;
      return h('button', { type: 'button', class: 'cm-week-row' + (selected.includes(day) ? ' is-selected' : ''), onClick: () => onSelect(day), title: name + ': ' + (intervals.length ? C.duration(time) : 'arbeitsfrei'), 'aria-label': name + ' bearbeiten' },
        h('span', { class: 'cm-week-day' }, short),
        h('span', { class: 'cm-week-track' }, intervals.map(([ from, to ]) => h('span', { class: 'cm-week-period', title: C.clock(from) + ' bis ' + C.clock(to), style: { left: from / 14.4 + '%', width: (to - from) / 14.4 + '%' } }))),
        h('span', { class: 'cm-week-hours' }, time ? C.duration(time) : 'frei'));
    });
    return h('div', { class: 'cm-week' }, h('div', { class: 'cm-week-axis', 'aria-hidden': true }, [ '0', '6', '12', '18', '24 Uhr' ].map(text => h('span', null, text))), rows,
      h('p', { class: 'cm-week-total', title: 'Feiertage und zusätzliche Datumsregeln können die tatsächliche Verfügbarkeit verändern.' }, total === 0 && calendar.intervals.some(interval => !C.weekly(interval)) ? 'Wochenarbeitszeit abhängig vom Kalenderdatum' : 'Regelmäßige Wochenarbeitszeit: ' + C.duration(total)));
  }
  function IntervalEditor({ intervals, onChange, disabled, prefix, allowAdd = true }) {
    const error = C.validateRanges(intervals);
    return h('div', null, intervals.map((interval, index) => {
      const set = (key, value) => { const next = T.clone(intervals); next[index][key] = value; onChange(next); };
      return h('div', { class: 'cm-interval-row', key: index }, h(Field, { id: prefix + '-from-' + index, label: 'Von', value: interval.from, placeholder: 'HH:MM', disabled, onChange: value => set('from', value) }),
        h(Field, { id: prefix + '-to-' + index, label: 'Bis', value: interval.to, placeholder: 'HH:MM', disabled, onChange: value => set('to', value) }),
        h(Button, { icon: 'close', title: 'Arbeitsintervall entfernen', disabled, onClick: () => onChange(intervals.filter((_, i) => i !== index)) }));
    }), !intervals.length && h(Note, null, 'Arbeitsfrei. Noch keine Arbeitsintervalle eingetragen.'),
    allowAdd && h(Button, { id: prefix + '-add', icon: 'plus', text: 'Arbeitsintervall hinzufügen', disabled, onClick: () => onChange([ ...intervals, { from: '', to: '' } ]) }),
    intervals.length > 0 && h(Note, null, 'Für eine Pause zwei getrennte Arbeitsintervalle eintragen.'), error && h(Note, { error: true }, error));
  }
  function CalendarEditor({ store, id }) {
    const calendar = store.calendars[id];
    const [ selected, setSelected ] = useState([ 'MON' ]);
    const [ draft, setDraft ] = useState(C.ranges(calendar, 'MON'));
    const [ pending, setPending ] = useState(false);
    useEffect(() => () => { store.calendarDraftPending = false; }, []);
    const select = list => {
      if (pending) { store.message = 'Bitte übernehmen oder verwerfen Sie zuerst die Zeiten für die ausgewählten Tage.'; store.changed(); return; }
      setSelected(list); setDraft(list.length ? C.ranges(store.calendars[id], list[0]) : []);
    };
    const update = next => { store.calendars[id] = next; store.calendarChanges.add(id); store.markDirty(); };
    const multiple = selected.length > 1;
    const current = selected.length === 1 ? C.ranges(calendar, selected[0]) : draft;
    const special = calendar.intervals.map((interval, index) => ({ interval, index })).filter(({ interval }) => !C.weekly(interval));
    return h('div', { class: 'cm-calendar-editor' },
      h(Field, { id: 'cm-calendar-name', label: 'Kalendername', value: store.calendarNames?.[id] || '', placeholder: 'Zum Beispiel Frühdienst', disabled: store.busy, onChange: value => { store.calendarNames = store.calendarNames || {}; store.calendarNames[id] = value; store.markDirty(); } }),
      h(WeeklyTimeline, { calendar, selected, onSelect: day => select([ day ]) }),
      h('fieldset', { class: 'cm-days cm-day-selection' }, h('legend', { class: 'cm-label' }, 'Wochentage bearbeiten'), C.days.map(([ day, name, short ]) => h('label', { title: name }, h('input', { type: 'checkbox', checked: selected.includes(day), disabled: store.busy, onChange: event => select(event.target.checked ? C.days.map(d => d[0]).filter(d => selected.includes(d) || d === day) : selected.filter(d => d !== day)) }), short))),
      !selected.length ? h(Note, null, 'Wählen Sie einen oder mehrere Wochentage aus.') : h('div', { class: 'cm-day-editor' },
        h('h3', null, multiple ? 'Gemeinsam bearbeiten: ' + selected.map(day => C.days.find(d => d[0] === day)[2]).join(', ') : C.days.find(day => day[0] === selected[0])[1]),
        multiple && h(Note, null, 'Die Übernahme ersetzt nur die Wochenzeiten der ausgewählten Tage. Andere Tage bleiben unverändert.'),
        h(IntervalEditor, { prefix: 'cm-week-interval', intervals: current, disabled: store.busy, onChange: intervals => {
          if (multiple) { setDraft(intervals); setPending(true); store.calendarDraftPending = true; }
          else update(C.replaceDays(calendar, selected, intervals));
        } }),
        multiple && h('div', { class: 'cm-actions' }, h(Button, { id: 'cm-apply-days', text: 'Zeiten für ausgewählte Tage übernehmen', primary: true, disabled: store.busy || Boolean(C.validateRanges(draft)), onClick: () => { setPending(false); store.calendarDraftPending = false; update(C.replaceDays(calendar, selected, draft)); } }),
          pending && h(Button, { text: 'Änderungen verwerfen', onClick: () => { setDraft(C.ranges(calendar, selected[0])); setPending(false); store.calendarDraftPending = false; store.message = ''; store.changed(); } }))),
      special.length > 0 && h('details', { class: 'cm-extra-rules' }, h('summary', null, 'Zusätzliche Kalenderregeln (' + special.length + ')'),
        h(Note, null, 'Monats-, Datums- und weitere vorhandene Regeln bleiben von der Wochenplanung unberührt.'),
        special.map(({ interval, index }) => h('div', { class: 'cm-card', key: index }, h(IntervalEditor, { prefix: 'cm-special-' + index, intervals: [ interval ], disabled: store.busy, allowAdd: false, onChange: next => {
          const result = T.clone(calendar); if (!next.length) result.intervals.splice(index, 1); else result.intervals[index] = { ...interval, from: next[0].from, to: next[0].to }; update(result);
        } })))),
      calendar.intervals.length === 0 && h(Note, { error: true }, 'Bitte tragen Sie mindestens ein Arbeitsintervall ein, bevor Sie speichern.'));
  }
  function Calendars({ store }) {
    const ids = Object.keys(store.calendars);
    return h('div', null, h('div', { class: 'cm-section-heading' }, h('span', null, 'Wiederverwendbare Wochenpläne'), h(Button, { id: 'cm-add-calendar', icon: 'plus', text: 'Kalender erstellen', disabled: !store.ready || store.busy, onClick: () => newCalendar(store) })),
      !ids.length && h(Note, null, 'Noch keine Arbeitszeitkalender vorhanden.'), ids.map(id => {
        const minutes = C.days.reduce((sum, [ day ]) => sum + C.merged(store.calendars[id], day).reduce((time, [ from, to ]) => time + to - from, 0), 0);
        return h('article', { class: 'cm-card cm-calendar-card', key: id }, h('div', null, h('strong', null, store.calendarNames?.[id] || id), h('div', { class: 'cm-hint' }, minutes === 0 && store.calendars[id].intervals.some(interval => !C.weekly(interval)) ? 'Arbeitszeit nach Kalenderdatum' : 'Regelmäßig ' + C.duration(minutes) + ' pro Woche')),
          h(Button, { icon: 'pencil', title: 'Kalender bearbeiten', onClick: () => store.openCalendar(id) }));
      }));
  }
  function CalendarDialog({ store }) {
    if (!store.calendarOpen || !store.calendars[store.calendarId]) return null;
    const intervals = store.calendars[store.calendarId].intervals;
    const editable = Array.isArray(intervals) && intervals.every(T.object);
    return h(UI.Modal, { title: store.calendarNames?.[store.calendarId] || 'Arbeitszeitkalender', id: 'cm-calendar-dialog', store, onClose: () => {
      if (store.calendarDraftPending) store.message = 'Bitte übernehmen oder verwerfen Sie zuerst die Zeiten für die ausgewählten Tage.';
      else store.calendarOpen = false;
      store.changed();
    } },
      editable ? h(CalendarEditor, { store, id: store.calendarId, key: store.calendarId }) : h(Note, { error: true }, 'Die Intervallliste ist ungültig. Bitte prüfen Sie die Szenariodatei.'));
  }
  Object.assign(UI, { CalendarPicker, CalendarEditor, CalendarDialog, Calendars, newCalendar });
})();
