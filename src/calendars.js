(function(root) {
  'use strict';
  const days = [ [ 'MON', 'Montag', 'Mo' ], [ 'TUE', 'Dienstag', 'Di' ], [ 'WED', 'Mittwoch', 'Mi' ], [ 'THU', 'Donnerstag', 'Do' ], [ 'FRI', 'Freitag', 'Fr' ], [ 'SAT', 'Samstag', 'Sa' ], [ 'SUN', 'Sonntag', 'So' ] ];
  const weekly = interval => Array.isArray(interval.days) && Object.keys(interval).every(key => [ 'days', 'from', 'to' ].includes(key));
  const minutes = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : value === '24:00' ? 1440 : NaN;
  function ranges(calendar, day) {
    return (calendar.intervals || []).filter(interval => weekly(interval) && interval.days.includes(day)).map(({ from, to }) => ({ from, to }));
  }
  function merged(calendar, day) {
    const result = [];
    const intervals = ranges(calendar, day).map(({ from, to }) => [ minutes(from), minutes(to) ])
      .filter(([ from, to ]) => Number.isFinite(from) && Number.isFinite(to) && from < to).sort((a, b) => a[0] - b[0]);
    for (const interval of intervals) {
      const last = result[result.length - 1];
      if (last && interval[0] <= last[1]) last[1] = Math.max(last[1], interval[1]);
      else result.push(interval.slice());
    }
    return result;
  }
  function replaceDays(calendar, selected, next) {
    const result = JSON.parse(JSON.stringify(calendar));
    result.intervals = (result.intervals || []).flatMap(interval => {
      if (!weekly(interval)) return [ interval ];
      const remaining = interval.days.filter(day => !selected.includes(day));
      return remaining.length ? [ { ...interval, days: remaining } ] : [];
    });
    for (const interval of next) result.intervals.push({ days: selected.slice(), from: interval.from, to: interval.to });
    return result;
  }
  function validateRanges(intervals) {
    for (const interval of intervals) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(interval.from) || !Number.isFinite(minutes(interval.to))) return 'Bitte geben Sie Uhrzeiten im Format HH:MM ein.';
      if (minutes(interval.to) <= minutes(interval.from)) return 'Die Endzeit muss nach der Startzeit liegen.';
    }
    return '';
  }
  const duration = value => {
    const hours = Math.floor(value / 60), rest = value % 60;
    return hours + ' Std.' + (rest ? ' ' + rest + ' Min.' : '');
  };
  const clock = value => String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
  const api = { days, weekly, minutes, ranges, merged, replaceDays, validateRanges, duration, clock };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetCalendars = api;
})(typeof window === 'undefined' ? globalThis : window);
