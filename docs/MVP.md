# MVP — 24 November 2026

- A01: completed — private repository initialized, fixtures inspected, initial commit pushed.
- A02: implemented locally — native plugin loaded in Camunda Desktop Modeler 5.51.0; Simulation properties group verified. Awaiting visual acceptance. Read-only scope; no parameter editing or simulation run yet.
- A03: edit task duration, units and supported distributions; normalize per Lila schema.
- A04: edit fixed costs, resource references, capacity, hourly costs and calendars.
- A05: edit arrival parameters and branch probabilities; validate inputs.
- A06: save/reload native scenario JSON, export .lila archive using original manifest structure; handle missing/changed BPMN IDs explicitly; preserve unrelated fields and inherited scenarios.
- A07: run exported project via actual Lila MCP/engine from OpenCode, report real metrics. No manual conversion or Lila UI required.
- A08: package and document installation on Linux and Windows; report platforms actually tested.

## Acceptance
Open sample BPMN in Camunda, change a task duration, save, reopen, export, and run a real Lila simulation. Verify the edited parameter is consumed, and compare scenarios. Original BPMN remains editable without plugin. Prioritize A02/A03/A06/A07 if time is tight; do not label remaining work complete.
