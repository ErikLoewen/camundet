<p align="center"><img src="assets/branding/github-banner.png" alt="CaMundet" width="100%"></p>

<p align="center"><a href="README.md">English</a> | <strong>Deutsch</strong></p>

# CaMundet

Prozesssimulation für den Camunda Desktop Modeler.

![Version](https://img.shields.io/badge/version-0.1.0-075526) ![License](https://img.shields.io/badge/license-MIT-075526) ![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-075526)

## Überblick

CaMundet ermöglicht die Simulation und Analyse von Geschäftsprozessen direkt im BPMN-Editor des Camunda Desktop Modelers. Für die Simulation wird die [Lila-Simulationsengine](https://github.com/AlambritoDito/lila-modeler) verwendet.

## Funktionen

- Bearbeitungszeiten und Ankünfte mit 14 Wahrscheinlichkeitsverteilungen und einstellbaren Zeiteinheiten.
- Timer, Verzweigungswahrscheinlichkeiten und Begrenzung der Prozessinstanzen.
- Fixkosten, Ressourcen, Kapazitäten, Stundensätze und Arbeitszeitkalender mit Pausen.
- Vererbung von Einstellungen auf Prozess-, Swimlane-, Aufgaben- und Szenarioebene.
- Szenarioverwaltung, lokale Simulation, Ergebnisanalyse und Vergleich.
- Import und Export von Lila-Archiven, BPMN-Projektordnern sowie nativen JSON-Szenario- und Ergebnisdateien.

## Installation

Voraussetzung ist der [Camunda Desktop Modeler](https://camunda.com/download/modeler/) mit eingebetteter Node.js-Laufzeit ab Version 22. Eine zusätzliche Installation von Node.js, npm oder Lila ist nicht erforderlich.

| Plattform | Paket | Geprüfter Modeler |
| --- | --- | --- |
| Windows | `CaMundet-v0.1.0-Setup.exe` | 5.53.0 |
| Linux | `camundet-v0.1.0.zip` | 5.51.0 |

[Downloads und Releases](https://github.com/ErikLoewen/camundet/releases) (Installationspakete noch nicht veröffentlicht).

**Windows:** Camunda schließen, die Setup-Datei per Doppelklick starten, Sprache auswählen und dem Assistenten folgen. Administratorrechte sind nicht erforderlich. Portable Modeler-Versionen werden unterstützt. Anschließend Camunda neu starten. Der Installer ist nicht digital signiert; Windows kann daher eine SmartScreen-Warnung anzeigen.

**Linux:** Camunda schließen, die ZIP-Datei entpacken und im entpackten Ordner `bash install.sh` ausführen. Anschließend Camunda neu starten.

Zur Aktualisierung den neuen Installer bei geschlossenem Camunda ausführen. Die Deinstallation erfolgt unter Windows über die Einstellungen und unter Linux mit `bash install.sh --uninstall`. Projektdateien bleiben erhalten.

macOS wurde nicht geprüft. Weitere Informationen: [Windows-Installer](docs/WINDOWS-INSTALLER.md) und [Installationsanleitung](docs/INSTALLATION.md).

## Start

1. Ein BPMN-Diagramm öffnen oder erstellen und in einem Projektordner speichern.
2. CaMundet über den unteren Reiter oder das Plugin-Menü öffnen und ein Szenario erstellen.
3. Ankunftsintervalle und Bearbeitungszeiten festlegen.
4. Simulationsbeginn, Dauer oder Instanzgrenze sowie Wiederholungen einstellen.
5. Szenario speichern, Bereitschaft prüfen und Simulation starten.
6. Unter Ergebnisse den abgeschlossenen Lauf auswerten.

## Editor

Simulationsparameter werden direkt am BPMN-Modell bearbeitet. Ressourcen und Kalender lassen sich zentral verwalten und einzelnen Aufgaben oder Swimlanes zuordnen. Übernommene Einstellungen können bei Bedarf individuell angepasst werden. BPMN-Layout und Simulationsdaten bleiben getrennt.

## Simulation

Eigenständige Szenarien erstellen oder Varianten aus bestehenden Szenarien ableiten. Simulationsbeginn, Uhrzeit, Zeitzone, Simulationsgrenzen, Wiederholungen, Zufallsstartwert und Währung lassen sich konfigurieren. Die Simulation läuft offline mit Lila Engine 1.0.1 und kann während der Ausführung abgebrochen werden. Gespeicherte Läufe behalten ihren Eingabestand für die spätere Analyse.

## Ergebnisse

Abgeschlossene und nicht abgeschlossene Instanzen, Durchsatz, Durchlauf- und Wartezeiten, Kosten sowie Ressourcenauslastung auswerten. Aufgaben- und Ressourcenansichten liefern detaillierte Statistiken. Die BPMN-Heatmap visualisiert Bearbeitungszeiten, Wartezeiten, Aufgabenfixkosten und Ausführungshäufigkeiten. Gespeicherte Läufe lassen sich anhand absoluter und relativer Veränderungen sowie einer Differenz-Heatmap vergleichen. Die Vergleiche beschreiben beobachtete Unterschiede, keinen statistischen Signifikanznachweis.

## Integration

CaMundet unterstützt Lila-Szenarioformat 1 und die Projektformate 1 und 2. Import und Export erfolgen als `.lila`-Archiv oder als nativer Projektordner mit BPMN, JSON-Szenarien und kompatiblen gespeicherten Läufen. Einzelne Ergebnisdateien verwenden das native StoredRun-JSON-Format. Eine allgemeine JSON-Kompatibilität mit anderen Simulatoren ist damit nicht zugesichert.

Der optionale [Lila-MCP-Server](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/MCP.md) ermöglicht agentengestützte Arbeitsabläufe mit Anwendungen wie OpenCode. Weitere Informationen zu Formaten, Grenzen und Integration: [Datenaustausch](docs/DATENAUSTAUSCH.md).

## Handbuch

- [Installation](docs/INSTALLATION.md)
- [Simulation und Szenarien](docs/SIMULATIONSANSICHT.md)
- [Parameter und Ressourcen](docs/BEDIENUNG.md)
- [Ergebnisanalyse](docs/ERGEBNISANALYSE.md)
- [Szenariovergleich](docs/SZENARIOVERGLEICH.md)
- [Datenaustausch](docs/DATENAUSTAUSCH.md)

## Roadmap

Anregungen und die weitere Entwicklung werden über [Issues](https://github.com/ErikLoewen/camundet/issues) verfolgt.

## Mitwirken

Fehlerberichte und Beiträge sind willkommen. Bitte bei Fehlermeldungen das Betriebssystem, die Modeler-Version, die Schritte zur Reproduktion und das erwartete Verhalten angeben.

## Danksagung

Vielen Dank an die Entwickler von [Camunda Modeler](https://github.com/camunda/camunda-modeler) und [Lila Modeler](https://github.com/AlambritoDito/lila-modeler), insbesondere Perfer Process für die Lila-Engine. CaMundet ist ein eigenständiges Projekt.

## Lizenz

Der eigene Quellcode von CaMundet steht unter der [MIT-Lizenz](LICENSE). Eingebundene Bibliotheken behalten ihre jeweiligen Lizenzen, darunter Apache-2.0 für die Lila-Engine. Siehe [Lizenzhinweise zu Drittkomponenten](THIRD_PARTY_NOTICES.md).
