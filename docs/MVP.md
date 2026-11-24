# MVP: Entwicklungsplan

Stand: 24. November 2026.

## Abgeschlossene und laufende Meilensteine

- **A01 ist abgeschlossen.** Das private Repository ist eingerichtet. Die Referenzdateien wurden geprüft und der erste Commit auf GitHub übertragen.
- **A02 ist abgeschlossen.** Das native Plugin ist in Camunda Desktop Modeler 5.51.0 geladen. Die Gruppe „Simulation“ ergänzt den Eigenschaftenbereich.
- **A03 ist lokal implementiert und praktisch geprüft.** Bearbeitungszeiten für Aufgaben sind über alle 14 nativen Lila-Verteilungen bearbeitbar. Die Eingabe unterstützt Zeiteinheiten und verteilungsspezifische Validierung. Native Szenariodateien lassen sich speichern und erneut laden. Aufgabenwechsel, Sekundenumrechnung und der Erhalt vorhandener Szenariodaten wurden geprüft. Die visuelle Abnahme steht noch aus. Details stehen in [Bearbeitungszeiten und Szenariodateien](BEARBEITUNGSZEITEN.md).

## Geplante Meilensteine

- **A04:** Bearbeitung von Fixkosten, Ressourcenverweisen, Kapazitäten, Stundensätzen und Kalendern.
- **A05:** Bearbeitung von Ankunftsparametern und Verzweigungswahrscheinlichkeiten. Eingaben validieren.
- **A06:** Das in A03 eingeführte Speichern und Laden nativer Szenariodateien zum vollständigen Projektexport erweitern. `.lila`-Archive mit der ursprünglichen Manifeststruktur exportieren. Fehlende oder geänderte BPMN-IDs ausdrücklich behandeln. Nicht betroffene Felder und die Szenariovererbung erhalten.
- **A07:** Ein exportiertes Projekt über die tatsächliche Lila-MCP-Anbindung und die Lila-Engine aus OpenCode ausführen. Echte Kennzahlen ausgeben. Weder eine manuelle Konvertierung noch die Lila-Oberfläche soll dafür erforderlich sein.
- **A08:** Die Erweiterung paketieren und die Installation unter Linux und Windows dokumentieren. Nur tatsächlich geprüfte Plattformen als getestet ausweisen.

A04 wurde noch nicht begonnen.

## Abnahmekriterien für den MVP

Das BPMN-Beispiel in Camunda öffnen, die Dauer einer Aufgabe ändern, speichern und erneut öffnen. Anschließend das Projekt exportieren und eine echte Lila-Simulation ausführen. Prüfen, ob die Simulation den geänderten Parameter verwendet, und die Szenarien vergleichen.

Das ursprüngliche BPMN-Modell muss auch ohne Plugin bearbeitbar bleiben. Bei knapper Zeit haben A02, A03, A06 und A07 Vorrang. Andere Meilensteine dürfen deshalb nicht als abgeschlossen ausgewiesen werden.
