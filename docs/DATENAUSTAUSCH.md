# Datenaustausch und MCP-Kompatibilität

A10 verwendet die öffentlichen Projektadapter von `@lila-modeler/engine@1.0.1`. Es gibt keinen eigenen MCP-Server. Geprüft sind das native Szenarioformat Version 1 sowie die Lila-Projektformate 1 und 2 mit mehreren Prozessen. Grundlage sind die [offizielle Projektbeschreibung](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/PROJECT_FORMAT.md), das [Szenarioformat](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/SCENARIO_FORMAT.md) und das [Ergebnisformat](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/RESULTS_FORMAT.md).

## Bedienung

**Datenaustausch** im CaMundet-Panel bietet Projektimport, Projektexport und den Austausch einzelner Ergebnisse. Beim Import wählen Sie eine `.lila`-Datei, eine BPMN-Datei mit zugehörigen Szenarien oder `lila-project.json`. Das Ziel ist stets ein neuer Ordner. Ein bestehendes Ziel wird nicht überschrieben. Nach dem Import öffnet **In Camunda öffnen** den gewünschten Prozess in einem eigenen nativen Tab.

Der Export erzeugt entweder ein `.lila`-Archiv oder einen Projektordner mit `model.bpmn`, Szenarien, Ergebnisdateien und getrennten Zusatzdateien. Speichern Sie Modell und aktives Szenario vorher. Ungespeicherte oder extern geänderte Eingaben verhindern den Export, bis sie geprüft wurden. Szenariovererbung bleibt bestehen. Beim Bündeln loser Dateien werden Modellpfade und Basisverweise auf portable Dateinamen angepasst; doppelte Szenariodateinamen werden nicht stillschweigend zusammengeführt.

Die offiziellen Adapter schreiben und lesen Archive und Projektordner. CaMundet ergänzt ausschließlich Dateizuordnung, Metadatenerhalt und die Einbindung in Camunda. Unbekannte Archiveinträge bleiben als separate Dateien erhalten. Unlesbare Einträge werden gemeldet statt als gültige Daten ausgegeben. Scheitert das Schreiben eines neuen Projektordners, bleibt dessen bisheriger Inhalt zur Prüfung erhalten; die Quelle bleibt unangetastet.

Einzelne Ergebnisse benötigen das native `StoredRun`-Format mit `id`, `scenarioName`, `inputs` und `result`. Eine reine `RunResult`-Kennzahlendatei ohne Eingabesnapshot reicht nicht für einen verlässlichen Import. Verwenden Sie dafür den vollständigen Projektexport oder eine gespeicherte Datei aus `runs/<id>.result.json`. Der Import eines Ergebnisses ändert keine aktiven Szenarioparameter. Aufgaben, Ressourcen und Heatmaps verwenden den Eingabestand des jeweiligen Laufs.

## Zusatzdaten und Konflikte

Ressourcenfarben, Icons, Kalendernamen und Hierarchievorgaben bleiben in `*.scenario.camundet.json`. `.camundet-exchange.json` verwaltet ergänzende Austauschinformationen und vorhandene Ausführungsmetadaten. Diese Dateien enthalten keine native Simulationslogik und sind nicht zum Simulieren erforderlich. Die geprüfte MCP-Version erhält solche unbekannten Archiveinträge unverändert.

Hat eine durch MCP erzeugte Variante keine eigene Editordatei, übernimmt CaMundet passende Einstellungen aus ihrer Basiskette. Native Werte werden dabei mit den früher materialisierten Werten und den gespeicherten Hierarchievorgaben verglichen. Bei Widersprüchen erscheinen beide Werte unter **Externe Änderungen prüfen**. Bis zur Auflösung bleiben native Werte maßgeblich; Speichern und neue Simulationen sind gesperrt. **Native Werte behalten** übernimmt die externe Änderung. **CaMundet-Vorgabe anwenden** verlangt eine Bestätigung, bevor der alte Wert wieder wirksam wird.

Bei einem Wechsel zwischen einem und mehreren Prozessen kann Lila Zusatzdateien außerhalb der neuen Prozessordner erhalten. CaMundet ordnet sie anhand der gespeicherten Modellidentität beziehungsweise eindeutiger BPMN-IDs wieder zu. Mehrdeutige Zuordnungen werden gemeldet und nicht geraten. In diesem Fall bleibt die Zusatzdatei erhalten; ordnen Sie sie im neuen Projektordner dem gewünschten Prozess zu und laden Sie das Szenario erneut.

Das offizielle Lila-Moddle-Schema wird über Camundas native Plugin-Schnittstelle registriert. Dadurch bleiben unterstützte `lila:`-Erweiterungen wie RACI-Verantwortlichkeiten beim Öffnen und Speichern erhalten. Es werden keine CaMundet-Schlüssel ins BPMN-XML oder native Szenario eingefügt.

## Tatsächliche Prüfung

Geprüft wurden Camunda Desktop Modeler 5.51.0 unter Linux mit eingebettetem Node.js 24.17.0 und der offizielle npm-Server `@lila-modeler/mcp@1.0.1` mit Engine 1.0.1. Der Server wurde temporär mit OpenCode verbunden; die Aufrufe erfolgten tatsächlich über dessen MCP-Werkzeuge, nicht über einen nachgebauten Server. Lokale Arbeitskopien und echte Ergebnisse liegen unter `work/a10/` und werden nicht veröffentlicht.

**CaMundet zu MCP und zurück:** In Camunda wurden der Modellname einer Aufgabe bearbeitet, das abgeleitete Szenario „MCP Austausch“ angelegt und drei Wiederholungen mit Seed 23 ausgeführt. Der UI-Export erzeugte `camundet.lila`. `get_project` erkannte Basis und Varianten einschließlich ihrer Verweise. `run_simulation` lieferte bei gleichen Eingaben exakt dieselben vollständigen Ergebnisse wie CaMundet: 120 abgeschlossene Instanzen und eine mittlere Durchlaufzeit von 1129092,7783404666 Sekunden.

`patch_scenario` erzeugte anschließend „MCP Variante“, änderte die Servicekapazität von 8 auf 6 und die Bearbeitungszeit der Dokumentation von 720 auf 360 Sekunden. `edit_process` benannte eine Aufgabe um, mit `layout: false`. Der echte MCP-Lauf ergab 120 abgeschlossene Instanzen, eine mittlere Durchlaufzeit von 802210,5964618962 Sekunden und Gesamtkosten von 8543,520015112555 EUR. Der UI-Import öffnete das bearbeitete Projekt wieder in Camunda. Farben und Icons blieben erhalten; der Konflikt zwischen 360 nativen und 720 gespeicherten Sekunden wurde sichtbar aufgelöst. Ein anschließender CaMundet-Lauf lieferte exakt dieselben vollständigen Ergebnisse wie MCP. Fünf Aufgaben erhielten die korrekte Heatmap.

**MCP zu CaMundet:** `create_process` erzeugte das Projekt „Auftragsfreigabe“ vollständig über MCP, einschließlich eines zweiten Prozesses „Rückfrage“. MCP legte Ressourcen, einen Wochenkalender mit Mittagspause, Kosten und eine abgeleitete Kapazitätsvariante an. `annotate_element` ergänzte Dokumentation und eine RACI-Verantwortlichkeit. Der gespeicherte echte Lauf enthält 20 abgeschlossene Instanzen, 2914,651439034799 Sekunden mittlere Durchlaufzeit und 199,48846396203217 EUR Gesamtkosten.

Der UI-Import zeigte beide Prozesse. Ressourcen, Kalender und die drei Aufgaben wurden korrekt übernommen; die Lila-Verantwortlichkeit blieb beim nativen Camunda-Speichern erhalten. In CaMundet wurden eine Ressourcenfarbe, ein Icon und eine nicht wirksame allgemeine Zeitvorgabe ergänzt. Die nativen Szenarioparameter blieben dabei unverändert. Der anschließende Export als Archiv und Projektordner sowie erneuter Import erhielten beide Prozesse, die vollständigen Ergebnisse und diese Editorangaben.

Sieben gezielte Tests bestehen. Der zusätzliche Austauschtest verwendet echte Referenzergebnisse und prüft unter anderem Vererbung, unbekannte Szenariofelder, binäre Zusatzdateien, Mehrprozess-Zuordnung, Ergebnisimport und die Ablehnung vorhandener Ziele. Die Originalreferenzen unter `fixtures/` bleiben unverändert.

## Grenzen

- Die Zusage gilt für die geprüften Versionen und Formate, nicht für beliebige zukünftige Lila-Versionen. Nicht unterstützte BPMN-Konstrukte bleiben an die Grenzen der offiziellen Engine gebunden. Eine Importmöglichkeit ist kein Nachweis der Simulierbarkeit jedes Modells.
- Archive über 64 MiB komprimierter Größe werden abgewiesen. Import und Export sind Kopiervorgänge, keine Live-Synchronisation eines geöffneten Archivs. Importieren Sie ein extern bearbeitetes Archiv erneut in einen neuen Ordner.
- Lila speichert im nativen Lauf keinen tatsächlichen Ausführungszeitpunkt und keine gesicherte Engine-Version je Lauf. Ohne getrennte Provenienz zeigt CaMundet **Zeitpunkt nicht gespeichert** beziehungsweise eingeschränkte Vergleichbarkeit. Der ursprüngliche externe BPMN-Dateistand lässt sich nicht vollständig nachweisen; daraus entsteht kein erfundener Aktualitätsstatus.
- Der Aktualitätsabgleich berücksichtigt offizielle Szenariostandardwerte. Am BPMN ignoriert er ausschließlich die Autorentool-Angaben `exporter` und `exporterVersion` sowie den bereits dokumentierten leeren DI-Label-Eintrag. Namen, IDs, Farben und Layout bleiben relevant; Dateien werden dadurch nicht verändert. Widersprüchliche native Revisionsstände werden beim Export vorsichtig als veraltet gekennzeichnet.
- CaMundets Adapter erhält unbekannte Rohfelder. Für Schreiboperationen fremder oder zukünftiger MCP-Versionen kann dies nicht pauschal garantiert werden. Bewahren Sie die Ausgangskopie auf und vergleichen Sie Änderungen vor der Übernahme.
- Lila-Import und -Export sowie Speichern und Export neuer Szenarien wurden durch den Nutzer mit Camunda Desktop Modeler 5.53.0 nativ unter Windows bestätigt. Auch der vorgeschlagene Importordnername ist nachgeprüft. Diese Rückmeldung ist keine vollständige Abnahme der MCP-Werkzeugpalette oder fremder Erweiterungsschemas. Der grafische Windows-Installer ist abgenommen. Die Lizenznachweise stehen in der [Lizenzprüfung](LIZENZPRUEFUNG.md).
