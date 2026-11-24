# CaMundet: Entwicklungsplanung

Stand: 24. November 2026. Die Umbenennung erhält die vorhandene Commit-Historie. Repository und lokales Projekt heißen `camundet`; das Produkt heißt CaMundet.

## Bisherige Meilensteine

- **A01 ist abgeschlossen.** Privates Repository eingerichtet und Referenzdateien geprüft.
- **A02 ist abgeschlossen.** Natives Plugin mit der Gruppe „Simulation“ in Camunda Desktop Modeler 5.51.0 geladen.
- **A03 ist implementiert und praktisch geprüft.** Alle 14 nativen Zeitverteilungen, Einheitenumrechnung, Validierung sowie Speicherung und erneutes Laden von Bearbeitungszeiten.
- **A04 ist einschließlich A04.1 und A04.2 abgeschlossen.** Die überarbeitete Gestaltung ist freigegeben. Ressourcen-Cards zeigen Kalender, direkten Bearbeitungszugriff und reguläre Wochenarbeitszeit. Ohne eigene Kalenderzuordnung gilt der native Standardkalender, andernfalls 24/7. Ressourcen, Kosten, Wochenplanung, Vererbung und die fünf eigenständigen Gruppen bleiben erhalten.
- **A05 ist implementiert und praktisch geprüft.** Startereignisse, Ankunftsintervalle mit allen 14 Zeitverteilungen, berechenbare Ankunftsraten, Instanzgrenzen, Simulationszeitraum, XOR- und OR-Wahrscheinlichkeiten sowie simulierte Timerzeiten. Schaltbare Prozentindikatoren bleiben temporäre Overlays. Speichern und erneutes Laden sind geprüft; die visuelle Abnahme steht aus. Details stehen in [Ankünfte und Verzweigungen](ANKUENFTE.md).

Die bisherigen A04-Abnahmeschritte stehen in [Benutzerführung und Wochenplanung](BEDIENUNG.md). Die vorherigen Funktionsprüfungen bleiben in [Ressourcen und Vererbung](RESSOURCEN.md) dokumentiert. Die Implementierung bleibt lokal; für einen Push ist eine neue Freigabe nötig.

A05.1 überarbeitet ausschließlich die Wahrscheinlichkeitsdarstellung. Zweigfarben gelten für Zahlenfelder, Regler, Verteilungsbalken und Diagrammindikatoren. Temporäre Keile folgen dem ersten Flusssegment und skalieren von 6 bis 18 px bei 100 Prozent Zoom. Ressourcenindikatoren, Keile und zusätzliche Prozentwerte sind unabhängig schaltbar. Die visuelle Abnahme steht aus; A06 wurde nicht begonnen.

## Geplante Meilensteine

- **A06:** Kompatible Lila-Projekte importieren und exportieren. Szenarioketten erhalten, fehlende und geänderte BPMN-IDs ausdrücklich behandeln und die gemeinsam benötigten Dateien zuverlässig zuordnen. Die derzeitige Einschränkung beim Speichern geerbter Szenarien unter einem anderen Pfad auflösen. Noch nicht begonnen.
- **A07:** Das offizielle Paket `@lila-modeler/engine` lokal anbinden. Eine zentrale Simulationsansicht mit Laufkonfiguration, Fortschritt und Abbruch bereitstellen. Die Berechnung vom Editor entkoppeln. Kein MCP-Server, keine zusätzliche Lila-Anwendung und kein KI-Zugang als Voraussetzung. Nur tatsächliche Engine-Ergebnisse ausgeben.
- **A08:** Eine separate Ergebnisansicht und interaktive Heatmaps ergänzen. Ressourcenauslastung und Engpässe anhand der echten Ergebnisse darstellen. Diagrammdarstellungen temporär halten und Originalfarben sowie Layout erhalten.
- **A09:** Szenarien verwalten und IST-SOLL-Vergleiche mit nachvollziehbaren Eingabeständen und echten Ergebnissen ermöglichen. Die optionale MCP-Anbindung für agentisches Arbeiten berücksichtigen.
- **A10:** Paketierung und Installation unter Linux und Windows dokumentieren. Tatsächlich getestete Plattformen ausweisen. Engine-Lizenz, NOTICE-Dateien und Rechte an Beispieldaten vor einer Veröffentlichung prüfen.

Diese späteren Funktionen sind bis einschließlich A05 nur architektonisch berücksichtigt, nicht implementiert. Einzelheiten stehen in [Architektur](ARCHITEKTUR.md).

## Gesamtabnahme nach den späteren Meilensteinen

Ein BPMN-Modell in Camunda öffnen, Parameter auf allgemeiner, Swimlane- und Aufgabenebene bearbeiten, speichern und erneut laden. Ein kompatibles Projekt exportieren und einen echten lokalen Simulationslauf ausführen. Prüfen, ob die Engine die effektiven Parameter verwendet. Ergebnisse anzeigen und Szenarien vergleichen.

Das BPMN-Modell muss ohne Plugin bearbeitbar bleiben. Ein erfolgreicher Konfigurationstest ersetzt keinen Simulationslauf. Nicht implementierte Meilensteine dürfen nicht als abgeschlossen ausgewiesen werden.
