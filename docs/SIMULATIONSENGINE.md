# Lokale Simulationsausführung

A07 verwendet das offizielle npm-Paket `@lila-modeler/engine` **1.0.1**. Version und transitive Abhängigkeiten sind in `package.json` und `package-lock.json` festgeschrieben. Die bisherigen Formatprüfungen bezogen sich teilweise auf einen Quellbaum mit Paketversion 1.0.2. Für die Ausführung zählt ausschließlich die tatsächlich installierte, veröffentlichte Version 1.0.1. Sie passt zur Engine-Angabe des originalen Lila-Beispiels.

## Installation und Laufzeit

Im Repository `npm ci --ignore-scripts` und anschließend `npm run build` ausführen. Das Plugin bleibt mit Camunda verknüpft. Das Repository einschließlich `node_modules`, `plugin/` und der Lizenzhinweise bildet die Laufzeitinstallation; das Kopieren von `plugin/` allein genügt für die Engine nicht. Ein vollständiger Camunda-Neustart liest Änderungen ein.

Die Engine verlangt Node.js ab Version 22. Während der Simulation verwendet CaMundet die in Camunda eingebettete Node-Laufzeit, keinen separat gestarteten Node- oder Lila-Prozess. Geprüft wurde Camunda Desktop Modeler 5.51.0 unter Linux mit eingebettetem Node.js 24.17.0. Bei einer ungeeigneten Laufzeit erscheint ein Fehler, statt auf eine andere Engine auszuweichen.

Es sind keine separate Lila-Anwendung, kein MCP-Server, kein KI-Modell, kein API-Schlüssel und keine Camunda-Engine erforderlich. Die Ausführung selbst ist vollständig lokal. Vorhandene Zeebe-Verbindungsfehler des Modelers gehören nicht zur Simulationsanbindung.

## Schnittstelle und Isolation

`plugin/engine-adapter.mjs` kapselt die öffentlichen Paketexporte: `parseScenario`, `validateBpmnModel`, `validateScenario`, `simulate` und `runResultSchema`. Die offizielle Warnungszusammenführung wird ebenfalls verwendet. Es gibt keine Änderungen am Engine-Paket und keinen eigenen Simulator, Zufallszahlengenerator oder Scheduler.

`plugin/simulation.cjs` verwaltet die Läufe. Jeder Lauf arbeitet in einem eigenen Node-Worker-Thread über `plugin/simulation-worker.mjs`. Camundas Hauptprozess und Renderer führen keine Simulation aus. Der vorhandene lokale, berechtigungsgeschützte Plugin-Kanal überträgt ausschließlich Eingaben und Laufzustände; er öffnet keinen Netzwerkport.

## Eingaben

Ein Lauf erfasst das aktuell geöffnete Modell mit `modeler.saveXML`, auch mit noch nicht gespeicherten Modelländerungen. Szenariodaten stammen aus dem gemeinsamen Store. Die vorhandene Speichervorbereitung materialisiert Prozess-, Swimlane- und Aufgabenvererbung in effektive Aufgabenparameter. Native `extends`-Ketten werden zusammengeführt und für den Lauf vollständig aufgelöst.

Bearbeitungszeiten, Ressourcen, Kapazitäten, Kalender, Kosten, Ankünfte, Verzweigungen, Timer und Laufparameter erreichen die Engine als native Szenariofelder. Die Engine prüft Schema und Modellsemantik vor der Ausführung. Fehlende Angaben werden nicht durch eigene CaMundet-Werte ersetzt. Native optionale Standardwerte wendet ausschließlich die offizielle Engine an; die normalisierten Angaben werden separat dokumentiert.

Die Vorbereitung prüft externe Änderungen an den geladenen Dateien. Ändern sich Modell oder Simulationsparameter während der Erfassung, wird der Start abgelehnt. Ein bereits gestarteter Lauf verwendet seinen unveränderlichen Eingabestand. Spätere Änderungen im Editor beeinflussen diesen Lauf nicht und müssen für einen weiteren Lauf erneut übergeben werden. Der Start speichert das bearbeitete Szenario nicht stillschweigend zurück.

## Start, Fortschritt und Abbruch

**Simulation starten** verwendet die bestehende Bereitschaftsübersicht. Parameterfehler verhindern den Start. Zusätzliche Engine-Diagnosen erscheinen mit Originalcode und Originaltext; soweit möglich führt ein Klick zum betroffenen BPMN-Element. Ein weiterer Lauf kann nach einer Korrektur oder nach Abschluss erneut gestartet werden.

Mehrfachstarts desselben Modells werden sowohl in der Oberfläche als auch im Hauptprozess verhindert. Die Fortschrittsanzeige verwendet ausschließlich `onProgress` der Engine mit abgeschlossenen Wiederholungen und deren tatsächlichem Anteil. Ohne Callback-Daten bleibt sie unbestimmt. Bei Läufen ohne Zeitgrenze meldet die Engine unter Umständen erst nach einer Wiederholung einen Fortschritt.

**Abbrechen** setzt ein gemeinsames atomisches Abbruchsignal. Die Engine prüft dieses Signal kooperativ. Falls ein Worker während der Vorbereitung nicht darauf reagieren kann, beendet CaMundet den Worker nach 2,5 Sekunden. Dann gibt es kein erfundenes Teilergebnis. Ein von der Engine geliefertes natives Teilergebnis wird dagegen unverändert gespeichert und als abgebrochen gekennzeichnet. Das Schließen des zugehörigen Modelers fordert ebenfalls einen Abbruch an.

## Ergebnisse und Nachvollziehbarkeit

Jeder Lauf erhält eine eigene UUID. Seine Dateien liegen neben dem gespeicherten BPMN-Modell unter `.camundet-runs/<Lauf-ID>/`:

- `result.json`: unverändertes natives Lila-`RunResult`, gegen das offizielle Ergebnisschema geprüft. Nur vorhanden, wenn die Engine ein Ergebnis geliefert hat.
- `scenario.json`: vollständig aufgelöster nativer Eingabestand mit portablem Verweis auf den Modellsnapshot.
- `model.bpmn`: tatsächlich verwendetes BPMN-XML aus dem geöffneten Modeler.
- `run.json`: separate CaMundet-Provenienz mit Szenariopfad, Eingaben, normalisierten Engine-Parametern, Quelldateiständen, Zeitpunkten, Engine- und Node-Version, Hashes, Status und gegebenenfalls Fehlern.

Die nativen Ergebnisse enthalten Prozessinstanzen, Durchlauf- und Wartezeiten, Kosten, Ressourcenkennzahlen, Aufgaben- und Ereigniskennzahlen, Flusszählungen, Endereignisse, Warnungen sowie gegebenenfalls Wiederholungsstatistiken. CaMundet entfernt diese Kennzahlen nicht und fügt keine Plugin-Felder in `result.json` ein. Das optionale vollständige Ereignislog ist mit der offiziellen Option `log: false` deaktiviert, um den Speicherbedarf zu begrenzen. Dies ändert keine Kennzahl.

Die kompakte Übersicht zeigt Abschlüsse, nicht abgeschlossene Instanzen, mittlere Zeiten, Prozesskosten, Auslastungen und ausgewählte elementbezogene Zeiten. Bei mehreren Wiederholungen können selbst Instanzzahlen gemittelt und damit nicht ganzzahlig sein. Ohne abgeschlossene Instanzen wird keine mittlere Durchlaufzeit als Beobachtung ausgewiesen. Die unveränderten Zahlen bleiben in `result.json` verfügbar. Der letzte gültige Lauf wird beim nächsten Öffnen wieder eingelesen. Eine vollständige Ergebnisverwaltung, Diagrammanalyse und Heatmaps gehören nicht zu A07.

Dateien erhalten private Zugriffsrechte und werden unter neuen Lauf-IDs angelegt, nicht über vorhandene Ergebnisse geschrieben. `.camundet-runs/` ist in Git ausgeschlossen. Die Dateigruppe ist keine atomare Transaktion; Schreibfehler werden angezeigt. Bei einem Programmabsturz kann ein Lauf unvollständig oder ohne gespeicherte Ergebnisse enden.

## Tatsächliche Prüfung

Das unveränderte originale `fixtures/model.bpmn` wurde mit `fixtures/as-is.scenario.json` simuliert: 30 Wiederholungen, Zufallsstartwert 42, sämtliche Originalparameter unverändert. Eine unabhängige Ausführung über die öffentlichen Funktionen des unveränderten Pakets wurde mit dem Worker-Ergebnis verglichen. Sämtliche Kennzahlen und Warnungen waren identisch. Das Ereignislog war beidseitig deaktiviert. Die gemittelten Zahlen betrugen 1485,2333333333333 abgeschlossene und 1507,0666666666666 nicht abgeschlossene Instanzen. Originaldateien wurden nicht verändert.

Die praktische Camunda-Kopie liegt unter `work/a07/ankuenfte.bpmn`. Das abgeleitete Szenario übernimmt die bisherigen Ressourcen, Kalender, Verzweigungen, Timer und Vererbungsregeln. Mit sechs Stunden Laufzeit wurden im Mittel 99,33333333333333 Instanzen begonnen und keine abgeschlossen. Bei zwölf Stunden blieben ebenfalls alle 120 Fälle unvollständig. Die unterschiedlichen Kalender und Ressourcenwarteschlangen begrenzen hier die Bearbeitung. Nach Änderung ausschließlich der Laufdauer auf 30 Tage wurden bei drei Wiederholungen mit Zufallsstartwert 23 alle 120 Instanzen abgeschlossen; keine blieb unvollständig. Die Engine meldete mittlere Prozesskosten von 10931,520015112583 EUR.

Während des Worker-Laufs ließen sich die Modellierungsansicht öffnen und BPMN-Elemente auswählen. Der Renderer verarbeitete seine Timer weiter. Ein langer Lauf wurde über die Abbruchfunktion beendet; Mehrfachstarts waren gesperrt. Ein weiterer Lauf mit 10000 Wiederholungen lieferte echten Zwischenfortschritt und wurde anschließend abgebrochen. Ein negatives `run.warmup` wurde durch das offizielle Schema mit `run.warmup: must be ≥ 0` zurückgewiesen; nach Korrektur ließ sich erneut simulieren. Eine Aufwärmphase oberhalb der Laufdauer ist dagegen nativ zulässig und kann sämtliche Beobachtungen ausschließen.

Nach einem vollständigen Camunda-Neustart wurden Szenarioauswahl und gespeichertes Ergebnis wieder eingelesen. Die Ergebnisübersicht blieb bei 340 px Inhaltsbreite ohne horizontalen Überlauf; die gemeinsamen Farben reagierten auf dunkle Theme-Variablen. Ein kurzer zusätzlicher Integrationstest prüft den Referenzvergleich, native Ergebnisdateien, Wiederherstellung, Abbruch und die Reaktionsfähigkeit des Elternprozesses. Der vorhandene Workspace-Test prüft zusätzlich den aufgelösten Eingabesnapshot mit ungespeicherten Änderungen. Alle fünf gezielten Tests bestehen. Keine umfangreiche Testsuite und keine künstlichen Ergebnisse.

Die lokale Simulationsausführung wurde inzwischen durch den Nutzer mit Camunda Desktop Modeler 5.53.0 nativ unter Windows abgenommen, einschließlich der anschließenden Korrekturen. Der Analysebereich aus A08 ist implementiert und ebenfalls praktisch bestätigt. Die Details der aktuellen Abnahme stehen unter [Windows-Abnahme](WINDOWS-ABNAHME.md). Lizenzdateien und Hinweise stehen unter [Drittpakete](../THIRD_PARTY_NOTICES.md).
