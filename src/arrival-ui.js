(function() {
  'use strict';
  const UI = window.CaMundetUI;
  const A = window.CaMundetArrivals;
  const P = window.CaMundetProject;
  const T = window.CaMundetTiming;
  const { h, Field, Note, Info, Button, Toggle } = UI;
  const { useState } = window.vendor.propertiesPanel.preact.hooks;
  const percent = value => (value * 100).toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' %';
  function EventCalendar({ store, element }) {
    return h(UI.CalendarPicker, { store, id: 'cm-event-calendar', label: 'Arbeitszeitkalender', value: store.elementValue(element.id, 'calendar'),
      placeholder: 'Immer verfügbar (24/7)', disabled: !store.ready || store.busy, onChange: value => store.setElement(element.id, 'calendar', value || undefined) });
  }
  function Arrivals(props) {
    const { store, element } = props;
    const dist = store.distribution(element.id);
    const mean = A.expectedInterval(dist);
    const rate = mean > 0 ? 3600 / mean : undefined;
    const count = store.elementValue(element.id, 'triggerCount');
    return h('div', null, h(UI.TimeFields, props),
      Number.isFinite(rate) && rate > 0 && h('div', { class: 'cm-arrival-rate' }, 'Ca. ' + rate.toLocaleString('de-DE', { maximumSignificantDigits: 5 }) + ' Ankünfte pro Stunde ', h(Info, { text: 'Aus dem mittleren Ankunftsintervall berechnet. Kalender, Instanzgrenzen und Simulationsdauer können die tatsächliche Anzahl verringern. Die erste Ankunft liegt am Simulationsbeginn.' })),
      (mean === 0 || (!dist && count !== undefined)) && h(Note, null, 'Die Ankünfte erfolgen gleichzeitig.'),
      !dist && count === undefined && h(Note, null, 'Keine Ankünfte konfiguriert.'),
      h(Field, { id: 'cm-trigger-count', label: 'Maximale Prozessinstanzen', type: 'number', min: 1, step: 1, value: count, placeholder: 'Ohne Begrenzung', disabled: !store.ready || store.busy, onChange: value => store.setElement(element.id, 'triggerCount', value) }),
      h(EventCalendar, props));
  }
  function TimerSettings(props) {
    const boundary = P.is(props.element, 'BoundaryEvent');
    return h('div', null,
      h('div', { class: 'cm-section-heading' }, h('span', { class: 'cm-label' }, boundary ? 'Frist bis zur Auslösung' : 'Simulierte Wartezeit'),
        h(Info, { text: boundary ? 'Die Frist gilt nur für die Simulation. Ob der Timer unterbricht, bestimmt das unveränderte BPMN-Modell. Ohne Zeitvorgabe löst ein angehefteter Timer nicht aus.' : 'Diese Zeit gilt nur für die Simulation. Die Timerdefinition im BPMN-Modell bleibt unverändert.' })),
      h(UI.TimeFields, props), h(EventCalendar, props));
  }
  const timeZones = window.CaMundetDateTime.zones();
  function StartSettings({ store, prefix }) {
    const D = window.CaMundetDateTime, start = store.runValue('start');
    if (!store.startDraft || store.startDraft.path !== store.path || store.startDraft.stamp !== start) {
      const zone = D.initialZone(start, store.editorMetadata?.runTimeZone);
      store.startDraft = { path: store.path, stamp: start, zone, ...D.parts(A.validStart(start) ? start : '', zone), error: '' };
    }
    const draft = store.startDraft, disabled = !store.ready || store.busy;
    const apply = (values, previous = start) => {
      if (disabled) return;
      Object.assign(draft, values);
      try {
        const stamp = D.toStamp(draft.date, draft.time, draft.zone, previous);
        draft.error = ''; draft.stamp = stamp;
        store.editorMetadata.runTimeZone = draft.zone;
        store.setRun('start', stamp);
      } catch (error) { draft.error = error.message; store.markDirty(); }
    };
    const options = timeZones.includes(draft.zone) || !D.validZone(draft.zone) ? timeZones : [draft.zone, ...timeZones];
    return h('div', null,
      h('div', { class: 'cm-grid' },
        h(Field, { id: prefix + '-start-date', label: 'Beginn: Datum', type: 'date', value: draft.date, disabled, onChange: date => apply({ date }) }),
        h(Field, { id: prefix + '-start-time', label: 'Uhrzeit', type: 'time', step: 0.001, value: draft.time, disabled, error: D.validZone(draft.zone) ? draft.error : '', onChange: time => apply({ time }) })),
      h(Field, { id: prefix + '-start-zone', label: 'Zeitzone', value: draft.zone, list: prefix + '-time-zones', placeholder: 'Zeitzone suchen', disabled, error: !D.validZone(draft.zone) ? draft.error : '', onChange: zone => apply({ zone }) }),
      h('datalist', { id: prefix + '-time-zones' }, options.map(zone => h('option', { key: zone, value: zone }))),
      h('div', { class: 'cm-actions' }, h(Button, { id: prefix + '-start-now', icon: 'clock', text: 'Aktuelle Zeit verwenden', disabled, onClick: () => { const current = D.now(); apply({ date: current.date, time: current.time, zone: current.zone }, current.stamp); } }),
        h(Info, { text: 'Ortszeitzonen berücksichtigen Sommer- und Winterzeit automatisch. Ein fester UTC-Versatz tut dies nicht. Bei doppelt vorkommenden Uhrzeiten bleibt der bisherige Versatz nach Möglichkeit erhalten, sonst gilt der frühere Zeitpunkt.' })),
      !draft.error && start !== undefined && !A.validStart(start) && h(Note, { error: true }, 'Der gespeicherte Simulationsbeginn ist ungültig. Bitte wählen Sie Datum, Uhrzeit und Zeitzone neu.'));
  }
  function RunSettings({ store, prefix = 'cm-run' }) {
    const [unit, setUnit] = useState('h');
    const factor = T.units[unit];
    const duration = store.runValue('duration');
    const starts = Array.from(store.nodes.values()).filter(A.start);
    return h(UI.Section, { title: 'Simulationszeitraum' },
      h(StartSettings, { store, prefix }),
      h('div', { class: 'cm-time-pair' },
        h(Field, { id: prefix + '-duration', label: 'Simulationsdauer', type: 'number', min: 0, value: duration === undefined ? undefined : duration / factor, placeholder: 'Bis alle Fälle enden', disabled: !store.ready || store.busy, invalid: duration !== undefined && duration <= 0, onChange: value => store.setRun('duration', value === undefined ? undefined : value * factor) }),
        h(Field, { id: prefix + '-unit', label: 'Zeiteinheit', value: unit, options: [{ value: 's', label: 'Sekunden' }, { value: 'min', label: 'Minuten' }, { value: 'h', label: 'Stunden' }], onChange: setUnit })),
      duration !== undefined && duration <= 0 && h(Note, { error: true }, 'Die Simulationsdauer muss größer als 0 sein.'),
      h('div', { class: 'cm-grid' },
        h(Field, { id: prefix + '-replications', label: 'Wiederholungen', type: 'number', min: 1, step: 1, value: store.runValue('replications'), placeholder: 'Nicht vorgegeben', disabled: !store.ready || store.busy, onChange: value => store.setRun('replications', value) }),
        h(Field, { id: prefix + '-seed', label: 'Zufallsstartwert', type: 'number', step: 'any', value: store.runValue('seed'), placeholder: 'Nicht vorgegeben', disabled: !store.ready || store.busy, invalid: store.runValue('seed') !== undefined && !Number.isSafeInteger(store.runValue('seed')), onChange: value => store.setRun('seed', value) })),
      store.runValue('seed') !== undefined && !Number.isSafeInteger(store.runValue('seed')) && h(Note, { error: true }, 'Der Zufallsstartwert muss eine ganze Zahl sein.'),
      h(Field, { id: prefix + '-currency', label: 'Währung', value: store.runValue('currency'), placeholder: 'EUR (Darstellungsstandard)', disabled: !store.ready || store.busy, invalid: store.runValue('currency') !== undefined && !/^[A-Z]{3}$/.test(store.runValue('currency')), onChange: value => store.setRun('currency', value || undefined) }),
      h(UI.CurrencyHint, { store, missing: !store.runValue('currency') }),
      store.runValue('currency') !== undefined && !/^[A-Z]{3}$/.test(store.runValue('currency')) && h(Note, { error: true }, 'Bitte geben Sie einen dreistelligen Währungscode ein, zum Beispiel EUR.'),
      starts.map(element => h(Field, { key: element.id, id: prefix + '-count-' + element.id, label: starts.length === 1 ? 'Maximale Prozessinstanzen' : 'Instanzen: ' + (element.businessObject.name || element.id), type: 'number', min: 1, step: 1,
        value: store.elementValue(element.id, 'triggerCount'), placeholder: 'Ohne Begrenzung', disabled: !store.ready || store.busy, onChange: value => store.setElement(element.id, 'triggerCount', value) })),
      h(Info, { text: 'Die Instanzgrenze gilt je Startereignis. Eine begrenzte Dauer beendet die Simulation auch mit noch laufenden Fällen. Ohne Dauer endet sie, sobald alle erzeugten Fälle abgearbeitet sind.' }));
  }
  function GatewayProbabilities({ store, element }) {
    const [automatic, setAutomatic] = useState(true);
    const state = A.probabilities(store, element);
    const disabled = !store.ready || store.busy;
    const write = values => store.setProbabilities(element, values);
    const setValue = (index, value) => {
      const probability = value === undefined ? NaN : value / 100;
      if (!state.inclusive && automatic && Number.isFinite(probability) && probability >= 0 && probability <= 1) write(A.distribute(state.values, index, probability));
      else store.setElement(state.flows[index].id, 'probability', value === undefined ? undefined : probability);
    };
    return h('div', null,
      h('div', { class: 'cm-section-heading' },
        h('span', { class: 'cm-label' }, state.inclusive ? 'Unabhängige Pfade' : 'Summe: ' + percent(state.total)),
        h(Info, { text: state.inclusive ? 'Lila prüft jeden Pfad unabhängig. Die Summe muss nicht 100 Prozent ergeben. Ohne Vorgabe gilt ein Pfad als sicher. Falls kein Pfad gewählt wird, gilt der BPMN-Standardpfad, sonst der wahrscheinlichste Pfad.' : 'Ein exklusives Gateway wählt genau einen Pfad. Nicht festgelegte Pfade teilen sich den verbleibenden Anteil. Namen stammen vom Sequenzfluss oder seinem Ziel.' })),
      state.conditional && h(Note, null, 'Bedingte Wahrscheinlichkeiten bleiben erhalten. Angezeigt und bearbeitet werden die Grundwahrscheinlichkeiten.'),
      !state.inclusive && h('div', { class: 'cm-probability-bar', role: 'img', 'aria-label': state.flows.map((flow, index) => A.flowName(flow) + ': ' + percent(state.values[index])).join(', ') }, state.flows.map((flow, index) => h('span', { key: flow.id, title: A.flowName(flow) + ': ' + percent(state.values[index]), style: { flexGrow: Math.max(0, state.values[index]) || 0, background: P.colors[index % P.colors.length] } }))),
      state.flows.map((flow, index) => h('div', { class: 'cm-probability-row', key: flow.id, style: { '--cm-flow-color': P.colors[index % P.colors.length] } },
        h(Field, { id: 'cm-probability-' + flow.id, label: A.flowName(flow), type: 'number', min: 0, max: 100, step: 'any', value: Number.isFinite(state.values[index]) ? Number((state.values[index] * 100).toPrecision(15)) : undefined, suffix: '%', disabled, invalid: !Number.isFinite(state.values[index]) || state.values[index] < 0 || state.values[index] > 1, onChange: value => setValue(index, value) }),
        h('input', { type: 'range', min: 0, max: 100, step: 0.1, value: Number.isFinite(state.values[index]) ? state.values[index] * 100 : 0, disabled, 'aria-label': A.flowName(flow) + ' in Prozent', onInput: event => setValue(index, Number(event.target.value)) }))),
      state.error && h(Note, { error: true }, state.error),
      !state.inclusive && h('div', null,
        h(Toggle, { id: 'cm-probability-auto', label: 'Rest automatisch verteilen', checked: automatic, disabled, onChange: setAutomatic }),
        h('div', { class: 'cm-actions' }, h(Button, { text: 'Gleichmäßig', disabled, onClick: () => write(state.flows.map(() => 1 / state.flows.length)) }),
          state.error && h(Button, { text: 'Auf 100 % verteilen', disabled, onClick: () => write(A.distribute(state.values)) }))));
  }
  function drawProbabilityIndicators(store) {
    const overlays = store.modeler.get('overlays');
    overlays.remove({ type: 'camundet-probabilities' });
    if (!store.ready || (!store.probabilityIndicators && !store.probabilityWedges)) return;
    for (const element of store.nodes.values()) {
      if (!A.gateway(element) || A.outgoing(element).length < 2) continue;
      const state = A.probabilities(store, element);
      if (state.error) continue;
      state.flows.forEach((flow, index) => {
        const points = flow.waypoints;
        if (!points || points.length < 2) return;
        const segments = points.slice(1).map((to, i) => ({ from: points[i], to, length: Math.hypot(to.x - points[i].x, to.y - points[i].y) }));
        const segment = segments.reduce((a, b) => a.length >= b.length ? a : b);
        const x = segment.from.x + (segment.to.x - segment.from.x) * 0.35;
        const y = segment.from.y + (segment.to.y - segment.from.y) * 0.35;
        const html = document.createElement('button');
        html.type = 'button'; html.className = 'cm-overlay cm-probability-overlay';
        const color = P.colors[index % P.colors.length];
        html.style.color = color;
        const panel = document.querySelector('.bio-properties-panel');
        if (panel) {
          const style = getComputedStyle(panel);
          for (const [key, token] of [['surface', 'surface'], ['subtle', 'surface-subtle'], ['text', 'text'], ['muted', 'text-subtle'], ['border', 'border-subtle']]) {
            const value = style.getPropertyValue('--bio-' + token).trim();
            if (value) html.style.setProperty('--cm-' + key, value);
          }
        }
        html.textContent = percent(state.values[index]) + (state.conditional ? '*' : '');
        const exact = String(state.values[index] * 100).replace('.', ',') + ' %';
        html.title = A.flowName(flow) + ': ' + exact + (state.conditional ? '. Grundwahrscheinlichkeit, kann durch Bedingungen abweichen.' : '. Wahrscheinlichkeit bearbeiten.');
        html.setAttribute('aria-label', A.flowName(flow) + ': ' + html.textContent + '. Wahrscheinlichkeit bearbeiten.');
        html.onclick = event => { event.stopPropagation(); store.ensureProperties?.(); store.modeler.get('selection').select(element); requestAnimationFrame(() => { const group = document.querySelector('[data-group-id="group-camundet-probabilities"]'); if (group && !group.querySelector('.bio-properties-panel-group-entries').offsetHeight) group.querySelector('button').click(); group?.scrollIntoView({ block: 'nearest' }); }); };
        const minX = Math.min(...points.map(point => point.x));
        const minY = Math.min(...points.map(point => point.y));
        if (store.probabilityIndicators) overlays.add(flow, 'camundet-probabilities', { position: { left: x - minX + 4, top: y - minY - 24 }, html });
        if (store.probabilityWedges) {
          const first = segments.find(part => part.length > 0);
          if (!first) return;
          const probability = state.values[index];
          const anchorSize = Math.min(6 + 12 * probability, Math.max(2, first.length - 4));
          const size = probability === 0 ? anchorSize : Math.min(9 + 18 * probability, Math.max(3, first.length - 4));
          const distance = Math.min(first.length / 2, anchorSize / 2 + 4);
          const angle = Math.atan2(first.to.y - first.from.y, first.to.x - first.from.x);
          const wedge = html.cloneNode(false);
          wedge.className = 'cm-probability-wedge';
          wedge.onclick = html.onclick;
          wedge.dataset.probability = probability;
          wedge.dataset.size = size;
          wedge.dataset.angle = angle;
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', '-12 -12 24 24');
          svg.setAttribute('width', '24'); svg.setAttribute('height', '24');
          svg.setAttribute('aria-hidden', 'true');
          const path = document.createElementNS(svg.namespaceURI, 'path');
          path.setAttribute('d', probability === 0 ? 'M4 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0M-3 3 3-3' : 'M' + (-size / 2) + ' ' + (-size / 3) + 'L' + (size / 2) + ' 0L' + (-size / 2) + ' ' + (size / 3) + 'Z');
          path.setAttribute('fill', probability === 0 ? 'none' : 'currentColor');
          path.setAttribute('stroke', 'currentColor');
          path.setAttribute('stroke-width', probability === 0 ? '1.3' : '0');
          path.setAttribute('transform', 'rotate(' + angle * 180 / Math.PI + ')');
          svg.appendChild(path); wedge.appendChild(svg);
          overlays.add(flow, 'camundet-probabilities', { position: { left: first.from.x + Math.cos(angle) * distance - minX - 12, top: first.from.y + Math.sin(angle) * distance - minY - 12 }, html: wedge });
        }
      });
    }
  }
  Object.assign(UI, { Arrivals, TimerSettings, RunSettings, GatewayProbabilities, drawProbabilityIndicators });
})();
