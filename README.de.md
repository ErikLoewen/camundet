# CaMundet

[English](README.md) | **Deutsch**

Prozesssimulation für den Camunda Desktop Modeler.

## Überblick

CaMundet ist ein eigenständiges Plugin-Projekt zur Vorbereitung quantitativer BPMN-Simulationsszenarien direkt im Camunda Desktop Modeler. Es richtet sich an die Prozessanalyse, Prozessoptimierung und den praxisorientierten Unterricht.

Camunda bleibt der BPMN-Editor. Für die Simulation setzt das Projekt auf Lila statt auf eine eigene Simulationsengine oder einen Camunda-Fork.

## Funktionen

Der angestrebte Funktionsumfang umfasst:

- Aufgabendauer, Zeiteinheiten und Wahrscheinlichkeitsverteilungen.
- Fixkosten, Ressourcen, Kapazitäten, Stundensätze und Kalender.
- Ankunftsparameter und Verzweigungswahrscheinlichkeiten.
- Speichern und Laden von Simulationsszenarien sowie Export von Lila-Projekten.
- Durchführen von Simulationen und Vergleich tatsächlicher Simulationsergebnisse.

**Repository-Stand:** Der aktuelle Quellcode auf GitHub enthält zunächst einen schreibgeschützten Anbieter für Simulationseigenschaften. Die weiterführenden Funktionen beschreiben den angestrebten Umfang, nicht den nachgewiesenen Funktionsstand dieser Revision.

## Installation

Das Repository enthält derzeit ein Entwicklungsplugin, keine paketierte Veröffentlichung. Das initiale Plugin wurde mit Camunda Desktop Modeler 5.51.0 unter Linux geprüft.

Repository klonen (solange es privat ist, wird eine Zugriffsberechtigung benötigt):

```sh
git clone https://github.com/ErikLoewen/camundet.git
cd camundet
```

Unter Linux das Plugin-Verzeichnis verknüpfen:

```sh
mkdir -p "$HOME/.config/camunda-modeler/resources/plugins"
ln -s "$PWD/plugin" "$HOME/.config/camunda-modeler/resources/plugins/camundet"
```

Eine bestehende Installation nicht überschreiben. Anschließend den Modeler neu starten. Die Windows-Installation und paketierte Veröffentlichungen werden nach erfolgreicher Prüfung dokumentiert.

## Start

1. Ein BPMN-Diagramm im Camunda Desktop Modeler öffnen.
2. Eine Aufgabe auswählen.
3. Im Eigenschaftenbereich die Gruppe **Simulation** öffnen.
4. Die BPMN-Element-ID und die Version des Szenarioformats prüfen.

Der initiale GitHub-Stand erlaubt ausschließlich diese schreibgeschützte Ansicht.

## Simulation

Der angestrebte Ablauf besteht darin, ein Ausgangsszenario zu definieren, einzelne Prozessparameter anzupassen, das Szenario zu exportieren und mit Lila zu simulieren. Durch Szenariovergleiche lassen sich mögliche Auswirkungen von Änderungen untersuchen, bevor diese im realen Prozess umgesetzt werden.

Für den Unterricht bietet sich beispielsweise ein Vergleich zusätzlicher Ressourcen oder kürzerer Aufgabendauern an. Dabei handelt es sich um Versuchsannahmen, nicht um gemessene Ergebnisse.

## Ergebnisse

Simulationsergebnisse sollen die Auswertung von Bearbeitungszeiten, Wartezeiten, Ressourcenauslastung und Kosten unterstützen. Ein aussagekräftiger Vergleich erfordert konsistente Annahmen und einen tatsächlichen Simulationslauf.

Für die aktuelle Repository-Revision werden hier keine Beispielergebnisse behauptet.

## Integration

- [Camunda Desktop Modeler](https://github.com/camunda/camunda-modeler): BPMN-Bearbeitung und native Plugin-Architektur.
- [Lila Modeler](https://github.com/AlambritoDito/lila-modeler): Szenarioformat und vorgesehene Simulationsengine.
- OpenCode und Lila MCP: vorgesehene Integration für agentengestützte Simulationsläufe.

## Handbuch

- [Entwicklungsplan](docs/MVP.md) (ursprünglicher Entwicklungsplan)
- [Entwicklungsanweisungen](AGENTS.md)

Für die lokale Entwicklung ist in der aktuellen Paketkonfiguration Node.js ab Version 18 vorgesehen. Die vorhandenen gezielten Tests lassen sich folgendermaßen ausführen:

```sh
npm test
```

## Roadmap

Die ursprünglichen Meilensteine stehen im [Entwicklungsplan](docs/MVP.md). Vor Unterricht oder Einsatz ist der aktuelle Implementierungsstand anhand des Quellcodes und geprüfter Veröffentlichungen abzugleichen.

## Mitwirken

Reproduzierbare Fehler sollten mit Modeler-Version, Betriebssystem, erwartetem und tatsächlichem Verhalten beschrieben werden. Bei Änderungen gelten die [Entwicklungsanweisungen](AGENTS.md). Die bestehende BPMN-Semantik muss erhalten bleiben.

## Danksagung

CaMundet baut auf der Arbeit der Camunda- und Lila-Community auf. Es ist ein eigenständiges Projekt und kein offizielles Produkt von Camunda oder Lila.

## Lizenz

Im aktuellen Repository liegt keine Lizenzdatei vor. Eine Berechtigung zur Weitergabe von Quellcode, Branding oder Referenzdateien darf deshalb nicht vorausgesetzt werden. Veröffentlichung und Lizenzierung sind noch zu klären.
