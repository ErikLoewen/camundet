# CaMundet

**English** | [Deutsch](README.de.md)

Process simulation for the Camunda Desktop Modeler.

## Overview

CaMundet is an independent plugin project for preparing quantitative BPMN simulation scenarios directly in the Camunda Desktop Modeler. It is intended for process analysis, process improvement and practical training.

Camunda remains the BPMN editor. The project builds on Lila for simulation rather than developing a separate simulation engine or a fork of Camunda.

## Features

The intended workflow covers:

- Task durations, time units and probability distributions.
- Fixed costs, resources, capacities, hourly rates and calendars.
- Arrival parameters and branching probabilities.
- Saving and loading simulation scenarios and exporting Lila projects.
- Running simulations and comparing actual simulation results.

**Repository status:** The current source on GitHub contains an initial read-only simulation properties provider. The advanced features listed above describe the intended scope, not verified functionality of this revision.

## Installation

The repository currently contains a development plugin, not a packaged release. The initial plugin was tested with Camunda Desktop Modeler 5.51.0 on Linux.

Clone the repository (access permission is required while it is private):

```sh
git clone https://github.com/ErikLoewen/camundet.git
cd camundet
```

On Linux, create a symbolic link to the plugin:

```sh
mkdir -p "$HOME/.config/camunda-modeler/resources/plugins"
ln -s "$PWD/plugin" "$HOME/.config/camunda-modeler/resources/plugins/camundet"
```

Do not overwrite an existing installation. Restart the Modeler after installing the plugin. Windows installation and packaged releases will be documented once verified.

## Start

1. Open a BPMN diagram in Camunda Desktop Modeler.
2. Select a task.
3. Open the **Simulation** group in the properties panel.
4. Inspect the BPMN element ID and scenario format version.

The initial GitHub revision only supports this read-only inspection.

## Simulation

The intended workflow is to define a baseline scenario, adjust selected process parameters, export the scenario and run a simulation with Lila. Comparing scenarios makes it possible to investigate the effects of changes before implementing them in a real process.

For training, a useful exercise is to compare the expected impact of additional resources or shorter task durations. These are experimental assumptions, not measured results.

## Results

Simulation results are intended to support the evaluation of processing times, waiting times, resource utilisation and costs. A meaningful comparison requires consistent assumptions and an actual simulation run.

No example results are claimed here for the current repository revision.

## Integrations

- [Camunda Desktop Modeler](https://github.com/camunda/camunda-modeler): BPMN editing and native plugin architecture.
- [Lila Modeler](https://github.com/AlambritoDito/lila-modeler): scenario format and intended simulation engine.
- OpenCode and Lila MCP: planned integration for agent-assisted simulation execution.

## Docs

- [Development plan](docs/MVP.md) (German, historical development plan)
- [Development instructions](AGENTS.md) (German)

For local development, Node.js 18 or later is specified in the current package configuration. Run the existing targeted tests with:

```sh
npm test
```

## Roadmap

See the [development plan](docs/MVP.md) for the original milestones. The current implementation status should be checked against the source and verified releases before teaching or deployment.

## Contribute

Report reproducible issues with your Modeler version, operating system, expected behaviour and actual behaviour. For changes, follow the [development instructions](AGENTS.md) and preserve existing BPMN semantics.

## Credits

CaMundet builds on the work of the Camunda and Lila communities. It is an independent project and is not an official Camunda or Lila product.

## License

No license file is present in the current repository. Do not assume permission to redistribute the source, branding or reference fixtures. Publication and licensing are pending clarification.
