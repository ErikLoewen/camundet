# Camunda Lila Simulation

Native Erweiterung für den Camunda Desktop Modeler mit dem Ziel, quantitative Simulationsparameter direkt am Geschäftsprozess zu bearbeiten und Szenarien im Lila-Dateiformat zu exportieren. Camunda bleibt der visuelle Editor, Lila übernimmt die Simulation. OpenCode dient als agentische Arbeitsumgebung für die Anbindung über Lila MCP.

## Entwicklungsstand

Stand vom 24. November 2026: Die Erweiterung ist in Camunda Desktop Modeler **5.51.0** unter Linux geladen und geprüft. Sie ergänzt den Eigenschaftenbereich um die Gruppe **Simulation**. Diese zeigt die Version des Lila-Szenarioformats und die BPMN-ID des ausgewählten Elements an. Die Angaben sind nicht bearbeitbar. Die visuelle Abnahme steht noch aus.

Die Bearbeitung von Simulationsparametern, das Speichern von Szenarien und der Export von `.lila`-Projekten sind noch nicht implementiert. Ein Simulationslauf mit Lila wurde noch nicht durchgeführt. A03 wurde noch nicht begonnen.

Die Erweiterung verwendet einen nativen BPMN-Eigenschaftsanbieter, der für Camunda 7 und 8 registriert wird. Die praktische Prüfung erfolgte mit der mitgelieferten Beispieldatei als Camunda-7-Diagramm. Bestehende Gruppen und das Erscheinungsbild von Camunda bleiben erhalten. Die Erweiterung schreibt keine Simulationsdaten in das BPMN-Modell und benötigt weder zusätzliche Laufzeitabhängigkeiten noch einen Build-Schritt.

## Geplante Funktionen

Geplant sind die Eingabe quantitativer Simulationsparameter in Camunda, das Speichern nativer Lila-Szenarien und der Export gültiger `.lila`-Projektdateien. Quantitative Simulationen sollen anschließend über OpenCode und Lila MCP ausgeführt werden. Die BPMN-2.0-Modelle sollen weiterhin unabhängig von der Erweiterung nutzbar bleiben.

Das Projekt entwickelt keine eigene Simulationsengine und keinen Camunda-Fork. BPMN Kit wird nicht verwendet.

Die einzelnen Meilensteine stehen in [docs/MVP.md](docs/MVP.md). Für die Entwicklung gelten die [Anweisungen für Agenten](AGENTS.md).

## Lokale Installation

Unter Linux lässt sich das Verzeichnis `plugin/` mit dem benutzerspezifischen Plugin-Verzeichnis des Modelers verknüpfen:

```sh
mkdir -p ~/.config/camunda-modeler/resources/plugins
ln -s /mnt/hdd/projects/camunda-lila-simulation/plugin \
  ~/.config/camunda-modeler/resources/plugins/camunda-lila-simulation
```

Ein vorhandenes Plugin-Verzeichnis darf dabei nicht überschrieben werden. Wenn die Verknüpfung bereits besteht, ist keine erneute Installation nötig.

Camunda Desktop Modeler anschließend neu starten, `fixtures/model.bpmn` öffnen und die Aufgabe **Take order** auswählen. Rechts im Eigenschaftenbereich die Gruppe **Simulation** aufklappen. Der englische Aufgabenname stammt aus der unveränderten Originaldatei.

## Kurze Funktionsprüfung

```sh
npm test
```

Der Test prüft die Registrierung des Plugins und das Ergänzen der schreibgeschützten Gruppe, ohne bestehende Gruppen oder das BPMN-Element zu verändern.

In der Anwendung wurden die Plugin-Erkennung, die Darstellung der Gruppe und die Anzeige der BPMN-ID nach Auswahl einer Aufgabe geprüft.

## Lila-Referenzformat

Die unveränderten Referenzdateien verwenden die Lila-Projektversion **1**, die Szenarioversion **1** und die Engine-Version **1.0.1**. Als Grundlage wurde das offizielle Schema `docs/scenario.schema.json` im Repository `AlambritoDito/lila-modeler` beim Commit `d5f6f69a294a7a7725d92382da9b0d20521c09fd` eingesehen.

Eine Schemavalidierung, eine Prüfung der Exportkompatibilität und ein echter Simulationslauf sind damit noch nicht nachgewiesen. Diese Prüfungen gehören zu späteren Meilensteinen.

Die Originaldateien unter `fixtures/` dienen der privaten Entwicklung. Vor einer Veröffentlichung müssen die Weitergaberechte geklärt werden.

## Bekannte Hinweise beim Start

Die portable BPMN-Beispieldatei wird als Camunda-7-Diagramm geöffnet. Der Camunda-8-Dateiindexer protokolliert dafür `Not a Camunda 8 BPMN file`. Das Diagramm und die Gruppe **Simulation** werden trotzdem angezeigt. Beim Start trat außerdem ein Hinweis zur Unverträglichkeit von Wayland und Vulkan auf.

## Referenzen

- [Lila Modeler](https://github.com/AlambritoDito/lila-modeler)
- [Beispiel für ein Camunda-Modeler-Plugin](https://github.com/camunda/camunda-modeler-plugin-example)
- [Hilfsfunktionen für Camunda-Modeler-Plugins](https://github.com/camunda/camunda-modeler-plugin-helpers)
