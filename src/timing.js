(function(root) {
  'use strict';

  const types = Object.assign(Object.create(null), {
    constant: [ 'Konstante Dauer', [ 'value' ] ],
    uniform: [ 'Gleichverteilung', [ 'min', 'max' ] ],
    triangular: [ 'Dreiecksverteilung', [ 'min', 'mode', 'max' ] ],
    exponential: [ 'Exponentialverteilung', [ 'mean' ] ],
    normal: [ 'Normalverteilung', [ 'mean', 'sd' ] ],
    truncatedNormal: [ 'Begrenzte Normalverteilung', [ 'mean', 'sd', 'min', 'max' ] ],
    lognormal: [ 'Lognormalverteilung', [ 'mean', 'sd' ] ],
    gamma: [ 'Gammaverteilung', [ 'shape', 'scale' ] ],
    erlang: [ 'Erlangverteilung', [ 'k', 'mean' ] ],
    weibull: [ 'Weibullverteilung', [ 'shape', 'scale' ] ],
    beta: [ 'Betaverteilung', [ 'alpha', 'beta', 'min', 'max' ] ],
    poisson: [ 'Poissonverteilung', [ 'mean' ] ],
    binomial: [ 'Binomialverteilung', [ 'n', 'p' ] ],
    user: [ 'Empirische Verteilung', [ 'points' ] ]
  });
  const timeKeys = [ 'value', 'min', 'mode', 'max', 'mean', 'sd', 'scale' ];
  const units = { s: 1, min: 60, h: 3600 };
  const clone = value => JSON.parse(JSON.stringify(value));
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function validate(dist) {
    if (!dist) return null;
    const spec = types[dist.type];
    if (!spec) return 'Diese Zeitverteilung wird nicht unterstützt. Die vorhandenen Daten bleiben erhalten.';
    if (Object.keys(dist).some(key => key !== 'type' && !spec[1].includes(key))) {
      return 'Die Zeitverteilung enthält unbekannte Felder. Bitte prüfen Sie die Szenariodatei; die Daten bleiben erhalten.';
    }
    for (const key of spec[1]) {
      if (key === 'points') continue;
      if (typeof dist[key] !== 'number' || !Number.isFinite(dist[key])) return 'Bitte füllen Sie alle Parameter mit gültigen Zahlen aus.';
    }
    if (dist.type === 'user') {
      if (!Array.isArray(dist.points) || !dist.points.length) return 'Bitte geben Sie mindestens einen Stützpunkt an.';
      for (const point of dist.points) {
        if (!object(point) || Object.keys(point).some(key => ![ 'value', 'probability' ].includes(key)) ||
            !Number.isFinite(point.value) || !Number.isFinite(point.probability) || point.probability < 0) {
          return 'Jeder Stützpunkt benötigt einen Zahlenwert und eine Wahrscheinlichkeit ab 0.';
        }
      }
      if (!Number.isFinite(dist.points.reduce((sum, point) => sum + point.probability, 0)) ||
          dist.points.every(point => point.probability === 0)) return 'Die Summe der Wahrscheinlichkeiten muss größer als 0 sein.';
      return null;
    }
    const nonnegative = dist.type === 'constant' ? [ 'value' ] :
      [ 'uniform', 'triangular' ].includes(dist.type) ? [ 'min', 'max', ...(dist.type === 'triangular' ? [ 'mode' ] : []) ] : [];
    if (nonnegative.some(key => dist[key] < 0) || (own(dist, 'sd') && dist.sd < 0)) return 'Dauer und Standardabweichung dürfen hier nicht negativ sein.';
    const positive = [ 'exponential', 'lognormal', 'erlang', 'poisson' ].includes(dist.type) ? [ 'mean' ] :
      [ 'gamma', 'weibull' ].includes(dist.type) ? [ 'shape', 'scale' ] : dist.type === 'beta' ? [ 'alpha', 'beta' ] : [];
    if (positive.some(key => dist[key] <= 0)) return 'Mittelwert, Form- und Skalenparameter müssen für diese Verteilung größer als 0 sein.';
    if (own(dist, 'min') && dist.min > dist.max) return 'Das Minimum darf nicht größer als das Maximum sein.';
    if (dist.type === 'triangular' && (dist.mode < dist.min || dist.mode > dist.max)) return 'Der häufigste Wert muss zwischen Minimum und Maximum liegen.';
    if (dist.type === 'erlang' && (!Number.isSafeInteger(dist.k) || dist.k < 1)) return 'Die Anzahl der Phasen muss eine ganze Zahl ab 1 sein.';
    if (dist.type === 'binomial' && (!Number.isSafeInteger(dist.n) || dist.n < 1 || dist.p < 0 || dist.p > 1)) return 'Die Anzahl der Versuche muss ganzzahlig und mindestens 1 sein. Die Wahrscheinlichkeit muss zwischen 0 und 1 liegen.';
    return null;
  }

  function convert(dist, factor) {
    if (!dist) return undefined;
    const result = clone(dist);
    for (const key of timeKeys) if (typeof result[key] === 'number') result[key] *= factor;
    if (result.type === 'user' && Array.isArray(result.points)) {
      for (const point of result.points) if (typeof point.value === 'number') point.value *= factor;
    }
    return result;
  }

  function normalize(path) {
    const parts = path.replace(/\\/g, '/').split('/');
    const result = [];
    for (const part of parts) {
      if (part === '..') result.pop();
      else if (part !== '.') result.push(part);
    }
    return result.join('/');
  }
  const basename = path => path.replace(/\\/g, '/').split('/').pop();
  const dirname = path => path.replace(/\\/g, '/').replace(/\/[^/]*$/, '');
  function resolve(path, relative) {
    if (typeof relative === 'string' && /^(?:\/|[a-z]:[\\/])/i.test(relative)) return normalize(relative);
    if (typeof relative !== 'string' || !relative || /^(?:[a-z]+:|\/|\\)/i.test(relative)) {
      throw new Error('Szenarioverweise müssen relative Dateipfade sein.');
    }
    return normalize(dirname(path) + '/' + relative);
  }
  function relativePath(directory, target) {
    const from = normalize(directory).split('/');
    const to = normalize(target).split('/');
    if (/^[a-z]:$/i.test(from[0]) && from[0].toLowerCase() !== to[0]?.toLowerCase()) {
      throw new Error('Modell und Szenario müssen auf demselben Laufwerk liegen.');
    }
    while (from.length && to.length && from[0] === to[0]) { from.shift(); to.shift(); }
    return from.map(() => '..').concat(to).join('/');
  }
  function assertScenario(data) {
    for (const field of ['name', 'description', 'model', 'extends']) if (object(data) && data[field] !== undefined && data[field] !== null && typeof data[field] !== 'string') throw new Error('Das Szenariofeld „' + field + '“ muss Text enthalten.');
    if (object(data) && data.run !== undefined && data.run !== null && !object(data.run)) throw new Error('Die Laufkonfiguration muss ein JSON-Objekt sein.');
    if (!object(data) || (data.version !== undefined && data.version !== 1) ||
        (!data.extends && (data.version !== 1 || typeof data.name !== 'string')) ||
        (data.elements !== undefined && data.elements !== null && !object(data.elements))) {
      throw new Error('Die Datei ist kein Lila-Szenario der Version 1 mit gültigem Namen und gültigen Elementdaten.');
    }
    for (const entry of Object.values(data.elements || {})) if (entry !== null && !object(entry)) throw new Error('Die Elementdaten müssen JSON-Objekte sein.');
    for (const collection of ['resources', 'calendars']) if (data[collection] !== undefined && data[collection] !== null) {
      if (!object(data[collection]) || Object.values(data[collection]).some(entry => entry !== null && !object(entry))) throw new Error('„' + collection + '“ muss aus JSON-Objekten bestehen.');
    }
  }
  function merge(base, overlay) {
    const result = object(base) ? clone(base) : {};
    for (const [ key, value ] of Object.entries(overlay)) {
      if ([ '__proto__', 'constructor', 'prototype' ].includes(key)) throw new Error('Die Szenariodatei enthält einen unzulässigen Schlüssel.');
      if (value === null) delete result[key];
      else result[key] = object(value) ? merge(result[key], value) : clone(value);
    }
    return result;
  }

  class ScenarioStore {
    constructor(notify) {
      this.notify = notify;
      this.drafts = new Map();
      this.displayUnits = new Map();
      this.raw = null;
      this.effective = null;
      this.path = '';
      this.message = '';
      this.busy = false;
      this.ready = false;
    }
    changed() { this.notify(); }
    distribution(id) {
      if (this.drafts.has(id)) return this.drafts.get(id);
      return this.effective?.elements?.[id]?.processingTime;
    }
    unit(id) { return this.distribution(id)?.type === 'binomial' ? 's' : this.displayUnits.get(id) || 's'; }
    edit(id, dist) {
      if (!this.ready || this.busy) return;
      if ([ '__proto__', 'constructor', 'prototype' ].includes(id)) {
        this.message = 'Diese BPMN-ID kann nicht als Lila-Szenarioschlüssel verwendet werden.';
        this.changed();
        return;
      }
      this.drafts.set(id, dist);
      this.message = '';
      this.changed();
    }
    async load(path, allowMissing = false) {
      if (this.busy) return;
      this.busy = true;
      this.changed();
      try {
        const snapshots = new Map();
        let inherited = {};
        const read = async (file, ancestors = []) => {
          file = normalize(file);
          if (ancestors.includes(file) || ancestors.length >= 32) throw new Error('Die Szenariovererbung enthält einen Kreis oder ist zu tief verschachtelt.');
          const { contents } = await this.io.readFile(file);
          const data = JSON.parse(contents);
          assertScenario(data);
          snapshots.set(file, contents);
          const base = data.extends ? await read(resolve(file, data.extends), ancestors.concat(file)) : {};
          if (data.extends && typeof base.model === 'string') base.model = relativePath(dirname(file), resolve(resolve(file, data.extends), base.model));
          if (file === normalize(path)) inherited = base;
          return merge(base, data);
        };
        let effective;
        let raw;
        try {
          effective = await read(path);
          raw = JSON.parse(snapshots.get(normalize(path)));
        } catch (error) {
          if (!allowMissing || snapshots.size || !String(error.code || error.message || error).includes('ENOENT')) throw error;
          const dateTime = typeof module === 'undefined' ? root.CaMundetDateTime : require('./datetime.js');
          raw = { version: 1, name: 'Simulation', model: basename(this.modelPath), elements: {}, run: { start: dateTime.now().stamp, currency: 'EUR' } };
          effective = clone(raw);
        }
        this.raw = raw;
        this.effective = effective;
        this.inherited = inherited;
        this.snapshots = snapshots;
        this.path = normalize(path);
        this.ready = true;
        this.drafts.clear();
        this.displayUnits.clear();
        this.message = '';
        if (this.afterLoad) await this.afterLoad(this.path);
        return true;
      } catch (error) {
        this.message = 'Das Szenario konnte nicht geladen werden. ' + (error.message || String(error));
        return false;
      } finally {
        this.busy = false;
        this.changed();
      }
    }
    async save(path = this.path) {
      if (!this.ready || this.busy) return;
      const invalid = Array.from(this.drafts).find(([, dist ]) => validate(dist));
      if (invalid) { this.message = 'Bitte prüfen Sie die Bearbeitungszeit für ' + invalid[0] + ': ' + validate(invalid[1]); this.changed(); return; }
      path = normalize(path);
      if (/(^|\/)fixtures(\/|$)/i.test(path)) { this.message = 'Originalreferenzdateien werden nicht überschrieben. Speichern Sie eine Arbeitskopie außerhalb von fixtures/.'; this.changed(); return; }
      this.busy = true;
      this.changed();
      try {
        for (const [ file, expected ] of this.snapshots) {
          const actual = await this.io.readFile(file);
          if (actual.contents !== expected) throw new Error('Eine Szenariodatei wurde außerhalb des Plugins geändert. Laden Sie das Szenario erneut, bevor Sie speichern.');
        }
        if (!this.snapshots.has(path)) {
          try {
            await this.io.readFile(path);
            throw new Error('Die Zieldatei existiert bereits. Laden Sie diese Datei zuerst oder wählen Sie einen neuen Namen.');
          } catch (error) {
            if (!String(error.code || error.message || error).includes('ENOENT')) throw error;
          }
        }
        const data = clone(this.raw);
        if (path !== this.path && data.extends) data.extends = relativePath(dirname(path), resolve(this.path, data.extends));
        if (path !== this.path && typeof data.model === 'string') {
          data.model = relativePath(dirname(path), resolve(this.path, data.model));
        }
        if (path !== this.path && data.model === undefined && typeof this.effective?.model === 'string') data.model = relativePath(dirname(path), this.modelPath || resolve(this.path, this.effective.model));
        for (const [ id, dist ] of this.drafts) {
          data.elements = data.elements || {};
          if (!object(data.elements[id])) Object.defineProperty(data.elements, id, { value: {}, enumerable: true, writable: true, configurable: true });
          const inherited = this.inherited?.elements?.[id]?.processingTime;
          if (dist) {
            const override = clone(dist);
            for (const key of Object.keys(inherited || {})) if (!own(override, key)) override[key] = null;
            data.elements[id].processingTime = override;
          } else if (inherited) data.elements[id].processingTime = null;
          else delete data.elements[id].processingTime;
        }
        if (this.prepareSave) this.prepareSave(data);
        const contents = JSON.stringify(data, null, 2) + '\n';
        if (this.writeScenario) await this.writeScenario(path, contents);
        else await this.io.writeFile(path, { contents });
        this.raw = data;
        this.effective = merge(this.inherited, data);
        this.path = path;
        this.snapshots.set(path, contents);
        this.drafts.clear();
        if (this.afterSave) this.afterSave();
        this.message = 'Szenario gespeichert.';
      } catch (error) {
        this.message = 'Das Szenario konnte nicht gespeichert werden. ' + (error.message || String(error));
      } finally {
        this.busy = false;
        this.changed();
      }
    }
  }

  const api = { types, units, timeKeys, validate, convert, clone, normalize, basename, dirname, resolve, relativePath, ScenarioStore, merge, own, object };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetTiming = api;
})(typeof window === 'undefined' ? globalThis : window);
