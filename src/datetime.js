(function(root) {
  'use strict';
  const pad = (value, length = 2) => String(value).padStart(length, '0');
  const systemZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const fixedOffset = zone => /^UTC[+-]\d{2}:\d{2}$/.test(zone) ? (zone[3] === '-' ? -1 : 1) * (Number(zone.slice(4, 6)) * 60 + Number(zone.slice(7))) : null;
  const offsetText = value => (value < 0 ? '-' : '+') + pad(Math.floor(Math.abs(value) / 60)) + ':' + pad(Math.abs(value) % 60);
  const stampOffset = stamp => /Z$/i.test(stamp || '') ? 0 : /[+-]\d{2}:\d{2}$/.test(stamp || '') ? fixedOffset('UTC' + stamp.slice(-6)) : null;
  const formatters = new Map();
  function formatter(zone) {
    if (!formatters.has(zone)) formatters.set(zone, new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }));
    return formatters.get(zone);
  }
  function validZone(zone) {
    const offset = fixedOffset(zone);
    if (offset !== null) return Number(zone.slice(4, 6)) <= 23 && Number(zone.slice(7)) < 60;
    try { formatter(zone); return Boolean(zone); } catch { return false; }
  }
  function parts(stamp, zone) {
    const instant = new Date(stamp);
    if (!Number.isFinite(instant.getTime()) || !validZone(zone)) return { date: '', time: '' };
    const fixed = fixedOffset(zone);
    const date = fixed === null ? instant : new Date(instant.getTime() + fixed * 60000);
    const fields = Object.fromEntries(formatter(fixed === null ? zone : 'UTC').formatToParts(date).map(part => [part.type, part.value]));
    return { date: fields.year + '-' + fields.month + '-' + fields.day, time: fields.hour + ':' + fields.minute + ':' + fields.second + (instant.getUTCMilliseconds() ? '.' + pad(instant.getUTCMilliseconds(), 3) : '') };
  }
  function offsetAt(instant, zone) {
    const fixed = fixedOffset(zone);
    if (fixed !== null) return fixed;
    const local = parts(new Date(instant).toISOString(), zone);
    return Math.round((Date.parse(local.date + 'T' + local.time + 'Z') - instant) / 60000);
  }
  function toStamp(date, time, zone, previous) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(time)) throw new Error('Bitte wählen Sie ein gültiges Datum und eine Uhrzeit.');
    if (!validZone(zone)) throw new Error('Bitte wählen Sie eine gültige Zeitzone aus der Liste.');
    const canonical = time.length === 5 ? time + ':00' : time;
    const naive = Date.parse(date + 'T' + canonical + 'Z');
    if (!Number.isFinite(naive) || new Date(naive).toISOString().slice(0, 10) !== date || new Date(naive).toISOString().slice(11, 19) !== canonical.slice(0, 8)) throw new Error('Bitte wählen Sie ein gültiges Datum und eine Uhrzeit.');
    const offsets = new Set([-36, -12, 0, 12, 36].map(hours => offsetAt(naive + hours * 3600000, zone)));
    const candidates = [...offsets].map(offset => ({ offset, instant: naive - offset * 60000 })).filter(item => offsetAt(item.instant, zone) === item.offset).sort((a, b) => a.instant - b.instant);
    if (!candidates.length) throw new Error('Diese Uhrzeit existiert wegen der Zeitumstellung nicht. Bitte wählen Sie eine andere Uhrzeit.');
    const chosen = candidates.find(item => item.offset === stampOffset(previous)) || candidates[0];
    return date + 'T' + canonical + offsetText(chosen.offset);
  }
  function initialZone(stamp, stored) {
    if (stored && validZone(stored)) return stored;
    const system = systemZone(), instant = Date.parse(stamp);
    if (!Number.isFinite(instant) || stampOffset(stamp) === offsetAt(instant, system)) return system;
    return 'UTC' + offsetText(stampOffset(stamp) || 0);
  }
  function now() {
    const zone = systemZone(), instant = new Date().toISOString(), local = parts(instant, zone);
    return { ...local, zone, stamp: local.date + 'T' + local.time + offsetText(offsetAt(Date.parse(instant), zone)) };
  }
  const zones = () => [...new Set(['UTC', systemZone(), ...(Intl.supportedValuesOf?.('timeZone') || [])])].sort();
  const api = { systemZone, validZone, parts, offsetAt, toStamp, initialZone, now, zones };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetDateTime = api;
})(typeof window === 'undefined' ? globalThis : window);
