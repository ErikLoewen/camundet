# MVP — 24 November 2026

- A01: initialize private repository, inspect fixtures and verify actual format.
- A02: load native Camunda plugin, add Simulation properties group.
- A03: edit task duration, units and supported distributions; normalize per Lila schema.
- A04: edit fixed costs, resource references, capacity, hourly costs and calendars.
- A05: edit arrival parameters and branch probabilities; validate inputs.
- A06: save/reload native scenario JSON, export .lila archive using original manifest structure; handle missing/changed BPMN IDs explicitly; preserve unrelated fields and inherited scenarios.
- A07: run exported project via actual Lila MCP/engine from OpenCode, report real metrics. No manual conversion or Lila UI required.
- A08: package and document installation on Linux and Windows; report platforms actually tested.

## Acceptance
Open sample BPMN in Camunda, change a task duration, save, reopen, export, and run a real Lila simulation. Verify the edited parameter is consumed, and compare scenarios. Original BPMN remains editable without plugin. Prioritize A02/A03/A06/A07 if time is tight; do not label remaining work complete.
