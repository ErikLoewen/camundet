# Architektur von CaMundet

## Aktueller Aufbau

CaMundet verwendet die native Plugin-Schnittstelle des Camunda Desktop Modeler. `src/timing.js` enthält die kompatiblen Verteilungsparameter und den Dateizugriff. `src/project.js` verwaltet Ressourcen, Editorzustand, Vererbung und die Auflösung in native Szenariodaten. `src/ui.js` stellt wiederverwendbare Komponenten bereit. `src/calendars.js` und `src/calendar-ui.js` bereiten native Wochenintervalle für die Bearbeitung und Darstellung auf. `src/arrivals.js` enthält die Zuordnung unterstützter Ereignisse, die Prüfung von Grundwahrscheinlichkeiten und analytische Ankunftsraten. `src/arrival-ui.js` verwendet die bestehenden Zeitfelder für Ankünfte und Timer und ergänzt kompakte Gateway- und Laufparameter. Das ist keine Simulationsausführung. `src/client.js` verbindet diese Teile mit den fünf bisherigen und den neuen kontextabhängigen Properties-Panel-Gruppen, Dialogen und temporären Diagrammoverlays.

`plugin/menu.js` nutzt die unterstützte Menü-Schnittstelle des Modelers. Die Einträge unter „Plugins > CaMundet“ rufen registrierte Editoraktionen auf. Sie wählen den passenden Prozess und öffnen die gewünschte Gruppe. Ein zusätzliches, frei platziertes Hauptmenü würde über diese Schnittstelle hinausgehen und wurde nicht eingebaut. Ressourcen- und Kalenderdialoge liegen außerhalb des schmalen Properties Panels, damit ihre Bedienung nicht von dessen Scrollposition abhängt.

Das Modell bleibt die Quelle für Prozess-, Swimlane- und Aufgabenbeziehungen. Die Zuordnung verwendet BPMN-IDs und die semantischen `flowNodeRef`-Verweise, nicht geometrische Positionen oder Namen. Verschachtelte Swimlanes berücksichtigen die spezifischste Ebene. Eine Aufgabe in mehreren gleichrangigen Swimlanes wird als mehrdeutig gemeldet; CaMundet wählt nicht stillschweigend eine Zuordnung.

Ressourcen besitzen stabile Szenarioschlüssel. Das native Szenario enthält ihre tatsächlichen Parameter und die effektiven Werte jeder betroffenen Aufgabe. Eine getrennte Editordatei hält Farben, Symbole, Hierarchievorgaben und Vererbungszustände fest. Sie bewahrt auch Standards, die derzeit wegen individueller Aufgabenwerte nicht angewendet werden. Für die Engine ist ausschließlich das native Szenario maßgeblich.

Die beiden Dateien werden nacheinander über Camundas Dateischnittstelle geschrieben. Sie bilden keine atomare Dateisystemtransaktion. Schlägt das Schreiben der Editordatei fehl, versucht CaMundet, eine bereits vorhandene Szenariodatei wiederherzustellen, und meldet den Fehler. Beide Dateien müssen gemeinsam gesichert werden.

## Geplante lokale Engine-Anbindung

Die spätere Ausführung verwendet das offizielle Paket `@lila-modeler/engine`, keine eigene Simulationsengine. Ein abgegrenzter lokaler Ausführungsdienst soll BPMN-XML, natives Szenario und Laufkonfiguration entgegennehmen. Die Paket-Schnittstellen für BPMN, Schema, Projektauflösung und Ergebnisschema bilden die Integrationsgrenze. Vor Beginn wird die tatsächlich verwendete Paketversion festgelegt und ihre Kompatibilität mit dem eingebetteten Laufzeitsystem geprüft.

Die Berechnung soll in einem getrennten Worker oder Prozess laufen, damit der Editor bedienbar bleibt und Läufe abgebrochen werden können. Dafür sind weder eine zusätzliche Lila-Anwendung noch ein MCP-Server, KI-Zugang oder externer Dienst erforderlich. Der geprüfte Engine-Quellstand `d5f6f69a294a7a7725d92382da9b0d20521c09fd` nennt Paketversion 1.0.2, Node.js ab Version 22 und Apache-2.0. Bei der Integration müssen die zugehörigen Lizenz- und NOTICE-Dateien mitgeliefert werden. Das Paket ist derzeit nicht installiert oder eingebunden.

Lila MCP bleibt ein optionaler Adapter für OpenCode und andere kompatible Clients. Lokale und agentische Arbeitsabläufe verwenden dieselben nativen Dateien. Externe Änderungen werden abgeglichen; bei Konflikten bleiben ungespeicherte lokale Eingaben erhalten und ein ungeprüftes Überschreiben wird verhindert.

## Geplante Ansichten und Analysen

Eine zentrale Simulationsansicht soll Szenario und Laufparameter bündeln. Eine separate Ergebnisansicht soll echte Engine-Ergebnisse darstellen, einschließlich Ressourcenauslastung und Engpassanalyse. Heatmaps sollen diese Ergebnisse interaktiv auf das Diagramm beziehen, ohne Originalfarben oder Layout zu verändern.

Szenarioverwaltung und IST-SOLL-Vergleiche sollen Eingabestand, Laufkonfiguration und Ergebnisse nachvollziehbar zuordnen. Import und Export sollen kompatible Lila-Projekte einschließlich Szenariovererbung erhalten. Die bestehende Aufteilung zwischen Dateizugriff, Editorzustand, UI-Komponenten und Diagrammindikatoren dient als Grundlage. In A04 wurden keine Ausführungs-, Ergebnis-, Heatmap- oder Vergleichsfunktionen vorweggenommen.
