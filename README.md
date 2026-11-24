# Camunda Lila Simulation

Native Camunda Desktop Modeler plugin for quantitative BPMN simulation using Lila. Status: A02 implemented, awaiting visual acceptance (2026-11-24). Parameter editing and export are not implemented yet.

## Goal
Edit simulation parameters in Camunda, save native Lila scenarios and export a valid `.lila` project. Run quantitative simulations via OpenCode and Lila MCP. Keep BPMN 2.0 portable.

See [MVP](docs/MVP.md) and [agent instructions](AGENTS.md). Original sample fixtures are for private development; verify redistribution rights before publishing.

## References
- https://github.com/AlambritoDito/lila-modeler
- https://github.com/camunda/camunda-modeler-plugin-example
- https://github.com/camunda/camunda-modeler-plugin-helpers

## A02: native Simulation group

Tested with Camunda Desktop Modeler **5.51.0**, Linux. The plugin registers a
native BPMN properties provider for Camunda 7 and 8. It adds the **Simulation**
group with read-only Lila format and selected BPMN ID information. Existing
groups and styling stay unchanged. No runtime or build dependencies are needed.
No simulation data is written to BPMN; native Lila JSON editing starts in later
milestones. Original fixtures remain unchanged.

Install locally by linking `plugin/` into the Modeler user plugin directory:

```sh
mkdir -p ~/.config/camunda-modeler/resources/plugins
ln -s /mnt/hdd/projects/camunda-lila-simulation/plugin \
  ~/.config/camunda-modeler/resources/plugins/camunda-lila-simulation
```

Do not overwrite an existing plugin directory. Restart Modeler, open
`fixtures/model.bpmn`, select **Take order**, and expand **Simulation** in the
properties panel. No build step is required. Run `npm test` for the focused
registration/provider smoke check.

Compatibility baseline: Lila project version **1**, scenario version **1**,
engine **1.0.1**, as recorded in the unchanged fixtures. Official schema inspected:
`docs/scenario.schema.json` in `AlambritoDito/lila-modeler` at commit
`d5f6f69a294a7a7725d92382da9b0d20521c09fd`. A02 does not claim schema validation,
export compatibility testing, or a real simulation run; those need later work.

Local verification: native plugin discovery, rendered Simulation group, task
selection and read-only BPMN ID checked in the actual Modeler renderer.
The sample opens as Camunda 7. Modeler's Camunda 8 file-context indexer logs
`Not a Camunda 8 BPMN file` for this portable fixture; diagram rendering and
the properties group work. A Wayland/Vulkan warning also appeared during launch.
