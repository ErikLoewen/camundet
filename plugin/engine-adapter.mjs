import { simulate, version } from '@lila-modeler/engine';
import { validateBpmnModel } from '@lila-modeler/engine/bpmn';
import { parseScenario, validateScenario, schemaIssueLines } from '@lila-modeler/engine/schema';
import { resultWithBoundaryWarnings } from '@lila-modeler/engine/cli-shared';
import { runResultSchema } from '@lila-modeler/engine/result-schema';

// Only public package entry points cross this adapter boundary.
export async function executeSimulation(input, options = {}) {
  if (version !== '1.0.1') throw new Error('Die installierte Engine-Version ist nicht kompatibel. Erwartet wird 1.0.1.');
  const parsed = parseScenario(input.scenario, { locale: 'en' });
  if (!parsed.success) {
    const error = new Error('Die Szenarioparameter sind ungültig.');
    error.issues = schemaIssueLines(parsed.error.issues).map((message, index) => ({ severity: 'error', message, path: parsed.error.issues[index]?.path.join('.') }));
    throw error;
  }
  const scenario = parsed.data;
  if (!scenario.run || !scenario.model) throw new Error('Simulationsbeginn und Modellzuordnung sind erforderlich.');
  const model = await validateBpmnModel(input.xml, { locale: 'en', scenarios: [scenario] });
  const problems = model.errors.length ? [] : validateScenario(scenario, model.ir, { locale: 'en', elsewhere: model.elsewhere });
  const errors = [...model.errors, ...problems.filter(problem => problem.severity === 'error')];
  if (errors.length) {
    const error = new Error('Die Engine hat das Modell oder die Simulationsparameter zurückgewiesen.');
    error.issues = errors.map(issue => ({ ...issue, severity: 'error' }));
    throw error;
  }
  const native = simulate(model.ir, scenario, { ...options, locale: 'en', log: false });
  const result = resultWithBoundaryWarnings(native, model, problems);
  runResultSchema.parse(result);
  const labels = { elements: Object.fromEntries(Object.entries(model.ir.nodes).map(([id, node]) => [id, node.name || id])), resources: Object.fromEntries(Object.entries(scenario.resources || {}).map(([id, resource]) => [id, resource.name || id])) };
  return { result, normalizedScenario: scenario, engineVersion: version, labels, nodeTypes: Object.fromEntries(Object.entries(model.ir.nodes).map(([id, node]) => [id, node.type])) };
}

export async function describeRun(xml, scenario) {
  const model = await validateBpmnModel(xml, { locale: 'en', scenarios: [scenario] });
  if (model.errors.length) throw new Error('Das gespeicherte Laufmodell konnte nicht zugeordnet werden.');
  return Object.fromEntries(Object.entries(model.ir.nodes).map(([id, node]) => [id, node.type]));
}
