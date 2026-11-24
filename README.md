# Camunda Lila Simulation

Native Erweiterung für den Camunda Desktop Modeler mit dem Ziel, quantitative Simulationsparameter direkt am Geschäftsprozess zu bearbeiten und Szenarien im Lila-Dateiformat zu exportieren. Camunda bleibt der visuelle Editor, Lila übernimmt die Simulation. OpenCode dient als agentische Arbeitsumgebung für die Anbindung über Lila MCP.

## Entwicklungsstand

Stand vom 24. November 2026: A01 und A02 sind abgeschlossen. A03 ist lokal implementiert und in Camunda Desktop Modeler **5.51.0** unter Linux praktisch geprüft. Die visuelle Abnahme von A03 steht noch aus.

Die Gruppe **Simulation** bietet für Aufgaben die Auswahl einer Zeitverteilung, passende Parameterfelder und eine Zeiteinheit. Bearbeitungszeiten lassen sich in nativen Lila-Szenario-JSON-Dateien speichern und erneut laden. Unterstützt werden alle 14 Verteilungen des geprüften Lila-Schemas und der zugehörigen Engine. Eingaben werden auf Vollständigkeit und die jeweiligen Parameterregeln geprüft. Einzelheiten stehen in [Bearbeitungszeiten und Szenariodateien](docs/BEARBEITUNGSZEITEN.md).

Ressourcen, Kosten und Ankunftsparameter sind noch nicht bearbeitbar. Der Export von `.lila`-Projekten ist noch nicht implementiert. Ein Simulationslauf mit Lila wurde noch nicht durchgeführt. A04 wurde nicht begonnen.

Die Erweiterung verwendet einen nativen BPMN-Eigenschaftsanbieter, der für Camunda 7 und 8 registriert wird. Die praktische Prüfung erfolgte mit einer Arbeitskopie der Beispieldatei als Camunda-7-Diagramm. Bestehende Gruppen und das Erscheinungsbild von Camunda bleiben erhalten. Die Erweiterung schreibt keine Simulationsdaten in das BPMN-Modell. Sie verwendet die von Camunda bereitgestellten Eingabekomponenten und Dateidialoge und benötigt keine zusätzlichen Laufzeit- oder Build-Abhängigkeiten.

## Geplante Funktionen

Geplant sind weitere quantitative Simulationsparameter und der Export gültiger `.lila`-Projektdateien. Quantitative Simulationen sollen anschließend über OpenCode und Lila MCP ausgeführt werden. Die BPMN-2.0-Modelle bleiben unabhängig von der Erweiterung nutzbar.

Das Projekt entwickelt keine eigene Simulationsengine und keinen Camunda-Fork. BPMN Kit wird nicht verwendet.

Die einzelnen Meilensteine stehen in [docs/MVP.md](docs/MVP.md). Für die Entwicklung gelten die [Anweisungen für Agenten](AGENTS.md).

## Lokale Installation

Unter Linux lässt sich das Verzeichnis `plugin/` mit dem benutzerspezifischen Plugin-Verzeichnis des Modelers verknüpfen:

```sh
mkdir -p ~/.config/camunda-modeler/resources/plugins
ln -s /mnt/hdd/projects/camunda-lila-simulation/plugin \
  ~/.config/camunda-modeler/resources/plugins/camunda-lila-simulation
```

Ein vorhandenes Plugin-Verzeichnis darf dabei nicht überschrieben werden. Wenn die Verknüpfung bereits besteht, ist keine erneute Installation nötig. `plugin/client.js` ist bereits enthalten. Nach Änderungen unter `src/` erzeugt `npm run build` diese Datei mit Node.js neu; externe Werkzeuge werden dafür nicht benötigt.

Camunda Desktop Modeler anschließend neu starten und eine Arbeitskopie von `fixtures/model.bpmn` öffnen. Für die lokale Abnahme liegt diese unter `work/a03/model.bpmn`, zusammen mit der Szenariodatei `work/a03/model.scenario.json`. Das Verzeichnis `work/` wird nicht in Git aufgenommen.

Die Aufgabe **Take order** auswählen und rechts im Eigenschaftenbereich die Gruppe **Simulation** aufklappen. Der englische Aufgabenname stammt aus der unveränderten Originaldatei. Änderungen mit **Szenario speichern** sichern. Das Speichern des BPMN-Modells allein speichert keine Szenarioänderungen.

## Kurze Funktionsprüfung

```sh
npm test
```

Der kurze Test prüft das Speichern und erneute Laden von Bearbeitungszeiten einschließlich Einheitenumrechnung, Erhalt vorhandener Daten und Szenariovererbung.

In Camunda wurden die fünf praktischen Abnahmeschritte durchgeführt: Bearbeitungszeit ändern, Verteilung wechseln, eine andere Aufgabe auswählen, das Szenario speichern und die Datei erneut öffnen sowie die erzeugte Verteilung mit dem Originalschema abgleichen. Dabei wurden auch leere Parameter und eine unzulässige Reihenfolge von Minimum und Maximum geprüft. Die übrigen Szenariodaten und die BPMN-Arbeitskopie blieben unverändert.

## Lila-Referenzformat

Die unveränderten Referenzdateien verwenden die Lila-Projektversion **1**, die Szenarioversion **1** und die Engine-Version **1.0.1**. Als Grundlage wurde das offizielle Schema `docs/scenario.schema.json` im Repository `AlambritoDito/lila-modeler` beim Commit `d5f6f69a294a7a7725d92382da9b0d20521c09fd` eingesehen.

Zusätzlich wurden `packages/engine/src/core/distributions.ts` und `packages/engine/src/scenario.ts` desselben Commits geprüft. Der Abgleich der erzeugten Verteilung umfasst die erforderlichen Felder, deren Datentypen und die Parameterregeln. Er ersetzt weder eine vollständige Validierung beliebiger Szenariodateien durch Lila noch einen echten Simulationslauf. Die Exportkompatibilität von `.lila`-Archiven ist ebenfalls noch nicht geprüft.

Die Originaldateien unter `fixtures/` dienen der privaten Entwicklung. Vor einer Veröffentlichung müssen die Weitergaberechte geklärt werden.

## Bekannte Hinweise beim Start

Die portable BPMN-Beispieldatei wird als Camunda-7-Diagramm geöffnet. Der Camunda-8-Dateiindexer protokolliert dafür `Not a Camunda 8 BPMN file`. Das Diagramm und die Gruppe **Simulation** werden trotzdem angezeigt. Beim Start trat außerdem ein Hinweis zur Unverträglichkeit von Wayland und Vulkan auf.

## Referenzen

- [Lila Modeler](https://github.com/AlambritoDito/lila-modeler)
- [Beispiel für ein Camunda-Modeler-Plugin](https://github.com/camunda/camunda-modeler-plugin-example)
- [Hilfsfunktionen für Camunda-Modeler-Plugins](https://github.com/camunda/camunda-modeler-plugin-helpers)
