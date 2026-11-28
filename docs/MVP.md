# CaMundet: Entwicklungsplanung

Stand: 26. November 2026. Die Umbenennung erhält die vorhandene Commit-Historie. Repository und lokales Projekt heißen `camundet`; das Produkt heißt CaMundet.

## Bisherige Meilensteine

- **A01 ist abgeschlossen.** Privates Repository eingerichtet und Referenzdateien geprüft.
- **A02 ist abgeschlossen.** Natives Plugin mit der Gruppe „Simulation“ in Camunda Desktop Modeler 5.51.0 geladen.
- **A03 ist implementiert und praktisch geprüft.** Alle 14 nativen Zeitverteilungen, Einheitenumrechnung, Validierung sowie Speicherung und erneutes Laden von Bearbeitungszeiten.
- **A04 ist einschließlich A04.1 und A04.2 abgeschlossen.** Die überarbeitete Gestaltung ist freigegeben. Ressourcen-Cards zeigen Kalender, direkten Bearbeitungszugriff und reguläre Wochenarbeitszeit. Ohne eigene Kalenderzuordnung gilt der native Standardkalender, andernfalls 24/7. Ressourcen, Kosten, Wochenplanung, Vererbung und die fünf eigenständigen Gruppen bleiben erhalten.
- **A05 ist einschließlich der visuellen Korrekturen abgeschlossen.** Startereignisse, Ankunftsintervalle mit allen 14 Zeitverteilungen, berechenbare Ankunftsraten, Instanzgrenzen, Simulationszeitraum, XOR- und OR-Wahrscheinlichkeiten sowie simulierte Timerzeiten. Die freigegebenen Wahrscheinlichkeitskeile bleiben temporäre Overlays. Details stehen in [Ankünfte und Verzweigungen](ANKUENFTE.md).
- **A06 ist implementiert und praktisch geprüft.** Integrierte Simulationsansicht im nativen Camunda-Panel, Szenario-Cards mit nativer Vererbung, Erstellen, Öffnen, Speichern, Umbenennen, Duplizieren, Ableiten und bestätigtes Verschieben in den Papierkorb. Zentrale Laufparameter und Properties Panel teilen denselben Zustand. Ressourcen- und Kalenderdialoge werden wiederverwendet. Fehler und Hinweise sind getrennt erreichbar. Die visuelle Abnahme steht aus. Details stehen in [Simulationsansicht und Szenarien](SIMULATIONSANSICHT.md).

Die bisherigen A04-Abnahmeschritte stehen in [Benutzerführung und Wochenplanung](BEDIENUNG.md). Die vorherigen Funktionsprüfungen bleiben in [Ressourcen und Vererbung](RESSOURCEN.md) dokumentiert. Die Implementierung bleibt lokal; für einen Push ist eine neue Freigabe nötig.

A05.1 ist nach visueller Freigabe und Vergrößerung der Keile abgeschlossen. Zweigfarben gelten für Zahlenfelder, Regler, Verteilungsbalken und Diagrammindikatoren. Temporäre Keile folgen dem ersten Flusssegment und skalieren von 9 bis 27 px bei 100 Prozent Zoom. Ressourcenindikatoren, Keile und zusätzliche Prozentwerte sind unabhängig schaltbar.

**A07 ist integriert und tatsächlich geprüft.** Die lokale Ausführung verwendet das offizielle Paket `@lila-modeler/engine@1.0.1` in einem isolierten Worker. Eingabesnapshots, Fortschritt, Abbruch, native Ergebnisdateien und kompakte Kennzahlen sind verfügbar. Der Referenzlauf mit 30 Wiederholungen und Seed 42 ist kennzahlengleich zur unveränderten Engine. CaMundet-Beispiel und Parameteränderung wurden in Camunda ausgeführt. Die visuelle und funktionale Abnahme steht aus. Details stehen in [Lokale Simulationsausführung](SIMULATIONSENGINE.md).

- **A08 ist implementiert und praktisch geprüft.** Der integrierte Analysebereich zeigt native Prozesskennzahlen, sortierbare Aufgabenanalysen, Ressourcenkennzahlen und gespeicherte Laufparameter. Temporäre Heatmaps verwenden vier tatsächlich verfügbare Aufgabenmetriken. Fehlende Beobachtungen und veraltete Eingabestände werden getrennt gekennzeichnet. Die Laufauswahl verändert weder Szenarien noch Ergebnisse. Die visuelle Abnahme steht aus. Details stehen in [Ergebnisanalyse und Heatmaps](ERGEBNISANALYSE.md).

A08.1 ist abgeschlossen. Dashboard und Szenario-Cards verwenden größere Kennzahlen, Ring- und Balkendiagramme, einheitliche Zahlenformatierung und kompakte Navigation. Die Statistiken bleiben aufklappbar erhalten. Engine und Einzellauf-Heatmap bleiben unverändert. Siehe [Analyse-Dashboard](ANALYSE-DASHBOARD.md).

**A09 ist implementiert und mit echten Läufen praktisch geprüft.** Ein Referenzlauf und mehrere abgeschlossene Vergleichsläufe liefern Kennzahlen-Cards, gruppierte Zeitbalken, Aufgaben- und Ressourcenvergleiche sowie nachvollziehbare Parameterunterschiede. Absolute und relative Änderungen berücksichtigen fehlende Werte, Nullreferenzen und Währungen. Eine temporäre Differenz-Heatmap ergänzt die bestehende Einzellauf-Heatmap. Zwei tatsächlich simulierte Kapazitätsvarianten und ein kurzer Lauf prüfen Vergleich, Referenzwechsel und eingeschränkte Vergleichbarkeit. Die visuelle Abnahme steht aus. Details stehen in [Szenariovergleich](SZENARIOVERGLEICH.md).

**A09.1 vereinheitlicht sämtliche Tabellen.** Ein gemeinsamer Tabellenstandard übernimmt die Zeitstatistik als gestalterische Referenz. Kopf- und Zeilenflächen, Zebra-Striping, horizontale Trennlinien, Zellabstände und Ausrichtung gelten für bestehende und zukünftige Tabellen. Blaue Zeilenumrandungen entfallen; Tastaturfokus und semantische Änderungsfarben bleiben erhalten. Inhalte, Berechnungen, Sortierung und Simulationsdaten werden nicht verändert. Die dauerhaften Regeln stehen im [Designsystem](DESIGNSYSTEM.md). Die visuelle Abnahme steht aus.

**A09.1 ist abgeschlossen. A10 ist implementiert und in beide Richtungen praktisch geprüft.** Der Auftrag für A10 umfasst nun MCP-Kompatibilität und Datenaustausch statt Paketierung. Native Projekte und Ergebnisse verwenden die offiziellen Adapter; Zusatzdaten und Hierarchiekonflikte bleiben getrennt. Prüfumfang und Einschränkungen stehen in [Datenaustausch](DATENAUSTAUSCH.md). Die visuelle Abnahme steht aus.

## Geplante Meilensteine

- **A11 ist als lokaler Release-Kandidat vorbereitet:** Vorkompiliertes ZIP, Laufzeitabhängigkeiten, MIT-Lizenz für eigenen Code, Installationsskripte und Produktdokumentation. Installation, echte Simulation, Aktualisierung und Deinstallation sind unter Linux geprüft. Der nachgereichte Upstream-Lizenztext beseitigt den bisherigen Rechtehinweis-Blocker. Offen bleiben die praktische Windows-Abnahme und die ausdrückliche Veröffentlichungsfreigabe. Siehe [Lizenzprüfung](LIZENZPRUEFUNG.md) und [Windows-Abnahme](WINDOWS-ABNAHME.md).

Der Auftrag für A06 wurde auf die zentrale Arbeitsumgebung und Szenarioverwaltung ausgerichtet. Vollständiger Projektimport und -export einschließlich Dateibündelung bleiben offen; sie wurden nicht vorgezogen. Die übrigen späteren Funktionen sind bis einschließlich A06 nur architektonisch berücksichtigt, nicht implementiert. Einzelheiten stehen in [Architektur](ARCHITEKTUR.md).

## Gesamtabnahme nach den späteren Meilensteinen

Ein BPMN-Modell in Camunda öffnen, Parameter auf allgemeiner, Swimlane- und Aufgabenebene bearbeiten, speichern und erneut laden. Ein kompatibles Projekt exportieren und einen echten lokalen Simulationslauf ausführen. Prüfen, ob die Engine die effektiven Parameter verwendet. Ergebnisse anzeigen und Szenarien vergleichen.

Das BPMN-Modell muss ohne Plugin bearbeitbar bleiben. Ein erfolgreicher Konfigurationstest ersetzt keinen Simulationslauf. Nicht implementierte Meilensteine dürfen nicht als abgeschlossen ausgewiesen werden.
