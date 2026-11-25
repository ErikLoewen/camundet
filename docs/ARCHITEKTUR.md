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

## Geplante lokale Engine-Anbindung

Die spätere Ausführung verwendet das offizielle Paket `@lila-modeler/engine`, keine eigene Simulationsengine. Ein abgegrenzter lokaler Ausführungsdienst soll BPMN-XML, natives Szenario und Laufkonfiguration entgegennehmen. Die Paket-Schnittstellen für BPMN, Schema, Projektauflösung und Ergebnisschema bilden die Integrationsgrenze. Vor Beginn wird die tatsächlich verwendete Paketversion festgelegt und ihre Kompatibilität mit dem eingebetteten Laufzeitsystem geprüft.

Die Berechnung soll in einem getrennten Worker oder Prozess laufen, damit der Editor bedienbar bleibt und Läufe abgebrochen werden können. Dafür sind weder eine zusätzliche Lila-Anwendung noch ein MCP-Server, KI-Zugang oder externer Dienst erforderlich. Der geprüfte Engine-Quellstand `d5f6f69a294a7a7725d92382da9b0d20521c09fd` nennt Paketversion 1.0.2, Node.js ab Version 22 und Apache-2.0. Bei der Integration müssen die zugehörigen Lizenz- und NOTICE-Dateien mitgeliefert werden. Das Paket ist derzeit nicht installiert oder eingebunden.

Lila MCP bleibt ein optionaler Adapter für OpenCode und andere kompatible Clients. Lokale und agentische Arbeitsabläufe verwenden dieselben nativen Dateien. Externe Änderungen werden abgeglichen; bei Konflikten bleiben ungespeicherte lokale Eingaben erhalten und ein ungeprüftes Überschreiben wird verhindert.

## Geplante Ansichten und Analysen

Die zentrale Simulationsansicht bündelt seit A06 Szenario und Laufparameter. Der Ergebnisbereich zeigt bisher nur einen Verfügbarkeitshinweis. Später soll er echte Engine-Ergebnisse darstellen, einschließlich Ressourcenauslastung und Engpassanalyse. Heatmaps sollen diese Ergebnisse interaktiv auf das Diagramm beziehen, ohne Originalfarben oder Layout zu verändern.

Die vorhandene Szenarioverwaltung soll später um IST-SOLL-Vergleiche erweitert werden, die Eingabestand, Laufkonfiguration und echte Ergebnisse nachvollziehbar zuordnen. Vollständiger Import und Export sollen kompatible Lila-Projekte einschließlich Szenariovererbung erhalten. Die bestehende Aufteilung zwischen Dateizugriff, Editorzustand, UI-Komponenten und Diagrammindikatoren dient als Grundlage. Bis einschließlich A06 wurden keine Ausführungs-, Ergebnis-, Heatmap- oder Vergleichsfunktionen vorweggenommen.
