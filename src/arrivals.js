(function(root) {
  'use strict';
  const T = typeof module === 'undefined' ? root.CaMundetTiming : require('./timing.js');
  const is = (element, type) => Boolean(element?.businessObject?.$instanceOf('bpmn:' + type));
  const definitions = element => element?.businessObject?.eventDefinitions || [];
  const hasDefinition = (element, type) => definitions(element).some(def => def.$type === 'bpmn:' + type);
  function start(element) {
    return is(element, 'StartEvent') && !element.businessObject.$parent?.triggeredByEvent &&
      (is({ businessObject: element.businessObject.$parent }, 'Process')) &&
      definitions(element).every(def => [ 'bpmn:TimerEventDefinition', 'bpmn:MessageEventDefinition' ].includes(def.$type));
  }
  function timer(element) {
    return (is(element, 'IntermediateCatchEvent') || is(element, 'BoundaryEvent')) && hasDefinition(element, 'TimerEventDefinition');
  }
  const outgoing = element => (element?.outgoing || []).filter(flow => is(flow, 'SequenceFlow'));
  const gateway = element => is(element, 'ExclusiveGateway') || is(element, 'InclusiveGateway');
  const flowName = flow => flow.businessObject.name || flow.target?.businessObject?.name || flow.businessObject.targetRef?.name || flow.id;
  function probabilities(store, element) {
    const flows = outgoing(element);
    const inclusive = is(element, 'InclusiveGateway');
    const declared = flows.map(flow => store.elementValue(flow.id, 'probability'));
    const missing = declared.filter(value => value === undefined).length;
    const sum = declared.reduce((total, value) => total + (value ?? 0), 0);
    const remainder = missing === flows.length ? 1 / flows.length : Math.max(0, 1 - sum) / missing;
    const values = declared.map(value => value ?? (inclusive ? 1 : remainder));
    const total = values.reduce((a, b) => a + b, 0);
    const error = values.some(value => !Number.isFinite(value) || value < 0 || value > 1) ? 'Jede Wahrscheinlichkeit muss zwischen 0 und 100 Prozent liegen.' :
      !inclusive && Math.abs(total - 1) > 1e-9 ? 'Die Summe muss 100 Prozent ergeben.' : '';
    return { flows, values, total, error, inclusive, conditional: flows.some(flow => store.elementValue(flow.id, 'conditions')?.length) };
  }
  function distribute(values, index, value) {
    const clean = values.map(number => Number.isFinite(number) && number > 0 ? number : 0);
    if (index === undefined) {
      const total = clean.reduce((a, b) => a + b, 0);
      return clean.map(number => total ? number / total : 1 / clean.length);
    }
    const others = clean.reduce((sum, number, i) => sum + (i === index ? 0 : number), 0);
    return clean.map((number, i) => i === index ? value : (1 - value) * (others ? number / others : 1 / (clean.length - 1)));
  }
  function normalCdf(value) {
    const x = Math.abs(value) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
    return (1 + Math.sign(value) * erf) / 2;
  }
  const normalDensity = value => Math.exp(-value * value / 2) / Math.sqrt(2 * Math.PI);
  function logGamma(value) {
    const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
    if (value < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * value)) - logGamma(1 - value);
    const z = value - 1;
    const sum = coefficients.reduce((total, coefficient, index) => total + coefficient / (z + index + 1), 0.9999999999998099);
    const t = z + 7.5;
    return Math.log(2 * Math.PI) / 2 + (z + 0.5) * Math.log(t) - t + Math.log(sum);
  }
  // Analytical expectations only. No sampling or simulation takes place here.
  function expectedInterval(dist) {
    if (!dist || T.validate(dist)) return undefined;
    switch (dist.type) {
    case 'constant': return dist.value;
    case 'uniform': return (dist.min + dist.max) / 2;
    case 'triangular': return (dist.min + dist.mode + dist.max) / 3;
    case 'exponential': case 'lognormal': case 'erlang': case 'poisson': return dist.mean;
    case 'gamma': return dist.shape * dist.scale;
    case 'beta': return Math.max(0, dist.min) === dist.min ? dist.min + (dist.max - dist.min) * dist.alpha / (dist.alpha + dist.beta) : undefined;
    case 'binomial': return dist.n * dist.p;
    case 'user': return dist.points.reduce((sum, point) => sum + Math.max(0, point.value) * point.probability, 0) / dist.points.reduce((sum, point) => sum + point.probability, 0);
    case 'normal': return dist.sd === 0 ? Math.max(0, dist.mean) : dist.mean * normalCdf(dist.mean / dist.sd) + dist.sd * normalDensity(dist.mean / dist.sd);
    case 'truncatedNormal': {
      const fallback = Math.max(0, Math.min(dist.max, Math.max(dist.min, dist.mean)));
      if (dist.sd === 0 || dist.min === dist.max) return fallback;
      const lower = (dist.min - dist.mean) / dist.sd;
      const upper = (dist.max - dist.mean) / dist.sd;
      const mass = normalCdf(upper) - normalCdf(lower);
      if (mass <= 1e-15 || dist.max <= 0) return fallback;
      const positiveLower = (Math.max(0, dist.min) - dist.mean) / dist.sd;
      const mean = (dist.mean * (normalCdf(upper) - normalCdf(positiveLower)) + dist.sd * (normalDensity(positiveLower) - normalDensity(upper))) / mass;
      // The pinned engine falls back after 1000 rejected samples.
      const rejected = Math.pow(1 - mass, 1000);
      return Math.max(0, mean * (1 - rejected) + fallback * rejected);
    }
    case 'weibull': return dist.scale * Math.exp(logGamma(1 + 1 / dist.shape));
    default: return undefined;
    }
  }
  function validStart(value) {
    if (typeof value !== 'string') return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value);
    if (!match || !Number.isFinite(Date.parse(value))) return false;
    const date = new Date(match[1] + '-' + match[2] + '-' + match[3] + 'T00:00:00Z');
    return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() + 1 === Number(match[2]) && date.getUTCDate() === Number(match[3]);
  }
  const api = { start, timer, gateway, outgoing, flowName, probabilities, distribute, expectedInterval, validStart };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CaMundetArrivals = api;
})(typeof window === 'undefined' ? globalThis : window);
