<p align="center"><img src="assets/branding/github-banner.svg" alt="CaMundet" width="100%"></p>

<p align="center"><strong>English</strong> | <a href="README.de.md">Deutsch</a></p>

# CaMundet

Process simulation for the Camunda Desktop Modeler.

![Version](https://img.shields.io/badge/version-0.1.1-075526) ![License](https://img.shields.io/badge/license-MIT-075526) ![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-075526)

## ![Overview](assets/branding/headers/overview.png)

CaMundet enables process simulation and analysis directly in the BPMN editor of the Camunda Desktop Modeler. Simulations run locally using the [Lila simulation engine](https://github.com/AlambritoDito/lila-modeler).

## ![Features](assets/branding/headers/features.png)

- Processing times and arrivals with 14 probability distributions and configurable time units.
- Timers, branching probabilities and process instance limits.
- Fixed costs, resources, capacities, hourly rates and working calendars with breaks.
- Inheritance of settings across processes, lanes, tasks and scenario variants.
- Scenario management, local simulation, result analysis and comparison.
- Import and export of Lila archives, BPMN project folders and native JSON scenario and result files.

## ![Installation](assets/branding/headers/installation.png)

Requires [Camunda Desktop Modeler](https://camunda.com/download/modeler/) with an embedded Node.js runtime of version 22 or later. No separate Node.js, npm or Lila installation is needed.

| Platform | Package | Tested Modeler |
| --- | --- | --- |
| Windows | `CaMundet-v0.1.1-Setup.exe` | 5.53.0 (v0.1.0 acceptance) |
| Linux | `camundet-v0.1.1.zip` | 5.51.0 (v0.1.0 acceptance) |
| macOS Intel / Apple Silicon (experimental) | Same `camundet-v0.1.1.zip` | Native Modeler acceptance pending |

Version 0.1.1 is being prepared; these are the planned package names, not a new release announcement. macOS installation support does not yet imply validated simulation or UI compatibility.

[Downloads and releases](https://github.com/ErikLoewen/camundet/releases).

**Windows:** Close Camunda, double-click the setup file, select a language and follow the installer. No administrator rights are required. Portable Modeler installations are supported. Restart Camunda after installation. The installer is unsigned, so Windows may display a SmartScreen warning.

**Linux:** Close Camunda, extract the ZIP and run `bash install.sh` in the extracted directory. Restart Camunda.

**macOS (experimental):** Fully quit Camunda with **Cmd+Q**; closing its windows is not enough. Extract the same ZIP and run `bash install.sh` in the extracted directory. The script detects macOS and installs to `~/Library/Application Support/camunda-modeler/resources/plugins/camundet`. Use the native x64 Modeler on Intel or arm64 Modeler on Apple Silicon, with embedded Node.js 22 or later. Restart Camunda. No separate runtime build, Homebrew, administrator privileges, Gatekeeper changes or app-bundle modifications are required.

To update, run the new installer with Camunda fully quit. Uninstall through Windows Settings or run `bash install.sh --uninstall` on Linux and macOS. `--plugin-dir "/custom/profile/resources/plugins"` overrides the detected destination for installation, updates and removal; always use the same directory. Project files in your working folders remain intact.

The installer uses Bash 3.2-compatible syntax and commands available on macOS. Automated tests exercise Linux and Darwin path selection, replacement, removal and rollback. Checks run locally on Linux do not validate Apple's tools or the macOS Modeler. The CI configuration also targets native macOS Intel and Apple Silicon runners with `/bin/bash`; it does not perform a graphical Modeler acceptance test. See the [v0.1.1 notes](docs/RELEASE-v0.1.1.md), [Windows installer documentation](docs/WINDOWS-INSTALLER.md) and [installation guide](docs/INSTALLATION.md).

## ![Start](assets/branding/headers/start.png)

1. Open or create a BPMN diagram and save it in a project folder.
2. Open CaMundet using the bottom panel or the Plugins menu and create a scenario.
3. Define arrival intervals and task processing times.
4. Configure the simulation start, duration or instance limit and number of repetitions.
5. Save the scenario, check readiness and start the simulation.
6. Open Results to analyse the completed run.

## ![Editor](assets/branding/headers/editor.png)

Simulation parameters are edited alongside the BPMN model. Resources and calendars can be managed centrally and assigned to individual tasks or lanes. Inherited settings can be overridden where necessary. The BPMN layout and simulation data remain separate.

![CaMundet scenario management below the BPMN editor, using a resource-management example](docs/screenshots/branding-workspace-light.png)

Existing application screenshot with the German interface; it shows scenario management, not a completed simulation.

## ![Simulation](assets/branding/headers/simulation.png)

Create independent scenarios or variants based on existing scenarios. Set the start date, time, time zone, simulation limits, repetitions, random seed and currency. Simulations run offline with Lila Engine 1.0.1 and can be cancelled while running. Saved runs retain their input snapshots for later analysis.

## ![Results](assets/branding/headers/results.png)

Analyse completed and unfinished instances, throughput, cycle and waiting times, costs and resource utilisation. Task and resource views provide detailed statistics. Toggle the BPMN heatmap to visualise processing times, waiting times, task fixed costs and execution frequency. Compare saved runs using absolute and relative differences and a difference heatmap. Comparisons describe observed differences, not statistical significance.

![CaMundet result dashboard and waiting-time heatmap from an actual local example simulation](docs/screenshots/paket-simulation.png)

Existing application screenshot with actual example results and the German interface. Values describe that saved run, not a prediction for other processes.

## ![Integrations](assets/branding/headers/integrations.png)

CaMundet supports Lila scenario format 1 and project formats 1 and 2. Import and export `.lila` archives or native project folders containing BPMN, JSON scenarios and compatible saved runs. Individual result files use the native StoredRun JSON format. Generic JSON compatibility with unrelated simulators is not implied.

The optional [Lila MCP server](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/MCP.md) enables agent-assisted workflows with applications such as OpenCode. See [data exchange](docs/DATENAUSTAUSCH.md) for formats, limitations and integration details.

## ![Docs](assets/branding/headers/docs.png)

The detailed documentation is currently available in German.

- [Installation](docs/INSTALLATION.md)
- [Simulation and scenarios](docs/SIMULATIONSANSICHT.md)
- [Parameters and resources](docs/BEDIENUNG.md)
- [Result analysis](docs/ERGEBNISANALYSE.md)
- [Scenario comparison](docs/SZENARIOVERGLEICH.md)
- [Data exchange](docs/DATENAUSTAUSCH.md)

## ![Roadmap](assets/branding/headers/roadmap.png)

See [issues](https://github.com/ErikLoewen/camundet/issues) for feedback and future development.

## ![Contribute](assets/branding/headers/contribute.png)

Bug reports and contributions are welcome. When reporting a problem, include the operating system, Modeler version, steps to reproduce and expected behaviour.

## ![Credits](assets/branding/headers/credits.png)

Thanks to the developers of [Camunda Modeler](https://github.com/camunda/camunda-modeler) and [Lila Modeler](https://github.com/AlambritoDito/lila-modeler), including Perfer Process for the Lila engine. CaMundet is an independent project.

## ![License](assets/branding/headers/license.png)

CaMundet's own source code is licensed under the [MIT License](LICENSE). Third-party libraries retain their respective licenses, including Apache-2.0 for the Lila engine. See [third-party notices](THIRD_PARTY_NOTICES.md).
