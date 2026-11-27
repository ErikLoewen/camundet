# Architektur von CaMundet

## Aktueller Aufbau

CaMundet verwendet die native Plugin-Schnittstelle des Camunda Desktop Modeler. `src/timing.js` enthält die kompatiblen Verteilungsparameter und den Dateizugriff. `src/project.js` verwaltet Ressourcen, Editorzustand, Vererbung und die Auflösung in native Szenariodaten. `src/ui.js` stellt wiederverwendbare Komponenten bereit. `src/calendars.js` und `src/calendar-ui.js` bereiten native Wochenintervalle für die Bearbeitung und Darstellung auf. `src/arrivals.js` enthält die Zuordnung unterstützter Ereignisse, die Prüfung von Grundwahrscheinlichkeiten und analytische Ankunftsraten. `src/arrival-ui.js` verwendet die bestehenden Zeitfelder für Ankünfte und Timer und ergänzt kompakte Gateway- und Laufparameter. Das ist keine Simulationsausführung. `src/client.js` verbindet diese Teile mit den fünf bisherigen und den neuen kontextabhängigen Properties-Panel-Gruppen, Dialogen und temporären Diagrammoverlays.

`plugin/menu.js` nutzt die unterstützte Menü-Schnittstelle des Modelers. Die Einträge unter „Plugins > CaMundet“ rufen registrierte Editoraktionen auf. Sie wählen den passenden Prozess und öffnen die gewünschte Gruppe. Ein zusätzliches, frei platziertes Hauptmenü würde über diese Schnittstelle hinausgehen und wurde nicht eingebaut. Ressourcen- und Kalenderdialoge liegen außerhalb des schmalen Properties Panels, damit ihre Bedienung nicht von dessen Scrollposition abhängt.

Das Modell bleibt die Quelle für Prozess-, Swimlane- und Aufgabenbeziehungen. Die Zuordnung verwendet BPMN-IDs und die semantischen `flowNodeRef`-Verweise, nicht geometrische Positionen oder Namen. Verschachtelte Swimlanes berücksichtigen die spezifischste Ebene. Eine Aufgabe in mehreren gleichrangigen Swimlanes wird als mehrdeutig gemeldet; CaMundet wählt nicht stillschweigend eine Zuordnung.

Ressourcen besitzen stabile Szenarioschlüssel. Das native Szenario enthält ihre tatsächlichen Parameter und die effektiven Werte jeder betroffenen Aufgabe. Eine getrennte Editordatei hält Farben, Symbole, Hierarchievorgaben und Vererbungszustände fest. Sie bewahrt auch Standards, die derzeit wegen individueller Aufgabenwerte nicht angewendet werden. Für die Engine ist ausschließlich das native Szenario maßgeblich.

Die beiden Dateien werden nacheinander über Camundas Dateischnittstelle geschrieben. Sie bilden keine atomare Dateisystemtransaktion. Schlägt das Schreiben der Editordatei fehl, versucht CaMundet, eine bereits vorhandene Szenariodatei wiederherzustellen, und meldet den Fehler. Beide Dateien müssen gemeinsam gesichert werden.

## Zentrale Arbeitsumgebung ab A06

`src/workspace.js` ergänzt den gemeinsamen Projekt-Store um Szenario-Cards, Dateiauswahl, native Ableitungen und eine begrenzte Bereitschaftsprüfung. `src/workspace-ui.js` verwendet die vorhandenen Preact-Komponenten; ein kleiner React-Adapter bindet sie über den offiziellen `bottom-panel`-Slot ein. Die Modellierungsansicht und ihr Properties Panel werden nicht ersetzt. Zentrale Ansicht und Properties Panel bearbeiten denselben Store.

`plugin/files.js` ergänzt ausschließlich die fehlenden Ordner- und Papierkorb-Funktionen über ein prozesslokales Electron-Protokoll mit privater Berechtigung. Es gibt keinen Netzwerkserver, keinen MCP-Zwang und keine Änderung der Camunda-IPC-Freigaben. Der Bootstrap wird temporär im beschreibbaren Plugin-Verzeichnis erzeugt und nicht in Git aufgenommen. Details und Grenzen stehen in [Simulationsansicht und Szenarien](SIMULATIONSANSICHT.md).

## Lokale Engine-Anbindung ab A07

Die Ausführung verwendet `@lila-modeler/engine@1.0.1`, keine eigene Simulationsengine. `plugin/engine-adapter.mjs` kapselt ausschließlich öffentliche Paketexporte. `plugin/simulation.cjs` verwaltet unabhängige Läufe und deren Dateien; `plugin/simulation-worker.mjs` führt die Engine in einem Worker-Thread aus. Modell- und Szenariovererbung werden vor der Übergabe im gemeinsamen Store aufgelöst. Details stehen in [Lokale Simulationsausführung](SIMULATIONSENGINE.md).

Der Worker verwendet die eingebettete Node-Laufzeit ab Version 22. Fortschritt stammt von der Engine; ein gemeinsames atomares Signal ermöglicht kooperativen Abbruch. Lizenz- und NOTICE-Dateien werden unter `licenses/` unverändert mitgeführt. Es sind weder eine zusätzliche Lila-Anwendung noch ein MCP-Server, KI-Zugang oder externer Dienst erforderlich.

Lila MCP bleibt ein optionaler Adapter für OpenCode und andere kompatible Clients. Lokale und agentische Arbeitsabläufe verwenden dieselben nativen Dateien. Externe Änderungen werden abgeglichen; bei Konflikten bleiben ungespeicherte lokale Eingaben erhalten und ein ungeprüftes Überschreiben wird verhindert.

## Geplante Ansichten und Analysen

Die zentrale Simulationsansicht bündelt seit A06 Szenario und Laufparameter. A07 liefert echte Engine-Ergebnisse. A08 ergänzt den Analysebereich mit Aufgaben- und Ressourcenübersichten, nativen Statistiken, Laufwahl und Aktualitätsprüfung. `src/results.js` kapselt Darstellungsmethoden und Kennzahlenzuordnung, `src/results-ui.js` die Analysekomponenten und `src/results-heatmap.js` ausschließlich temporäre Diagrammindikatoren. Native Ergebnisse bleiben unverändert. Diagrammfarben und Layout werden nicht überschrieben. Details stehen in [Ergebnisanalyse und Heatmaps](ERGEBNISANALYSE.md).

Seit A09 kapselt `src/comparison.js` Differenzrechnungen, Kennzahleneinordnung und Vergleichbarkeit gespeicherter Läufe. `src/comparison-ui.js` verwendet die gemeinsamen Präsentationskomponenten; der Workspace hält Vergleichsauswahl und geladene Snapshots getrennt von aktiven Szenarioparametern. `src/results-heatmap.js` ergänzt ausschließlich temporäre Differenz-Overlays. Native Engine-Ergebnisse und Dateien werden dabei nicht verändert. Details stehen in [Szenariovergleich](SZENARIOVERGLEICH.md).

Seit A10 kapselt `plugin/exchange.mjs` die offiziellen Projekt- und Archivadapter. `plugin/native-runs.cjs` bindet native gespeicherte Läufe in die vorhandene Analyse ein. `src/exchange-ui.js` bietet Datenaustausch und Konfliktauflösung mit gemeinsamen UI-Komponenten. Das offizielle Lila-Moddle-Schema wird nativ registriert. Der MCP-Server läuft ausschließlich optional in OpenCode, nicht als Voraussetzung des Plugins. Details stehen in [Datenaustausch](DATENAUSTAUSCH.md).
