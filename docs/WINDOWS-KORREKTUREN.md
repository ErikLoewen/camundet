# Korrekturen aus der Windows-Abnahme

Der Nutzer hat Installation, Deinstallation, lokale Simulation, Ergebnisanalyse, Heatmap, Lila-Import und -Export sowie den Erhalt mehrerer Läufe mit Camunda Desktop Modeler 5.53.0 unter Windows bestätigt. Die folgenden Korrekturen betreffen die danach gemeldeten Probleme. Sie ändern weder die offizielle Simulationsengine noch das native Lila-Datenformat.

## Speichern und Export neuer Szenarien

Die Ursache des Speicherfehlers war eine unterschiedliche Pfadnormalisierung: Szenariodateien wurden mit `/`, die selbst erzeugten Editordateien unter Windows teilweise mit `\` im internen Dateiabgleich geführt. Beim Speichern wurde dieselbe Editordatei deshalb fälschlich als fremdes Ziel erkannt. Der Ladepfad wird nun auch an die Metadatenverwaltung normalisiert weitergegeben.

Eine gezielte Regression reproduziert den Fehler mit Windows-Pfaden und prüft das anschließende Speichern. Nachträglich extern geänderte Dateien und bereits vorhandene fremde Editordateien werden weiterhin nicht überschrieben. Ein tatsächlicher lokaler Lauf mit einem neuen Szenario wurde anschließend gespeichert, erneut gespeichert und über die offiziellen Adapter als `.lila` exportiert. Das Archiv enthält den gespeicherten Lauf.

## Datum, Uhrzeit und Zeitzone

Neue Szenarien erhalten die aktuelle lokale Zeit. Datum und Uhrzeit werden über native Eingabefelder bearbeitet; die Zeitzonenauswahl lässt sich durchsuchen. **Aktuelle Zeit verwenden** übernimmt die aktuelle Systemzeit samt Systemzeitzone.

Ortszeitzonen wie `Europe/Berlin` verwenden den am gewählten Datum gültigen Sommer- oder Winterzeitversatz. Nicht existierende Uhrzeiten während der Umstellung werden mit einer Feldmeldung abgewiesen; Speichern und Simulationsstart bleiben dann gesperrt. Bei doppelt vorkommenden Uhrzeiten bleibt der bisherige Versatz nach Möglichkeit erhalten, andernfalls wird der frühere Zeitpunkt gewählt.

Lila erhält weiterhin ausschließlich seinen nativen Zeitstempel mit UTC-Versatz. Die gewählte Ortszeitzone bleibt in der getrennten CaMundet-Editordatei. Vorhandene Zeitstempel werden durch das Öffnen oder Speichern anderer Parameter nicht umgeschrieben. Lässt sich aus einem importierten Versatz keine Ortszeitzone bestimmen, bleibt er als feste UTC-Zone sichtbar. Für automatische Zeitumstellungen wählen Sie dann eine Ortszeitzone.

## Währung, Import und Heatmap

Neue Szenarien erhalten EUR als Standardwährung. Bei vorhandenen Szenarien oder Läufen ohne explizite Währung dient EUR nur der Darstellung. Ein Hinweis führt zu den Simulationseinstellungen. Kostenwerte und ursprüngliche Szenariodaten bleiben unverändert. Festgelegte Währungen bleiben erhalten; monetäre Vergleiche ohne gesicherte gleiche Währungen werden weiterhin nicht berechnet.

Beim Projektimport wird der Dateiname als Zielordnername vorgeschlagen. Bei `lila-project.json` dient der Name des Quellordners als Vorschlag. Vorhandene Ziele werden weiterhin nicht überschrieben.

Heatmap-Overlays lassen Zeigerereignisse einschließlich ihrer äußeren Overlay-Container durch. Die zusätzliche Klickbehandlung, die die native Auswahl auf ein Element begrenzte und den Ergebnisbereich wieder öffnete, entfällt. Die Analyse folgt weiterhin der nativen Einzelauswahl. Farben, Metriken und gespeicherte Ergebnisse bleiben unverändert.

## Gezielte Windows-Nachprüfung

1. Die aktualisierte Setup-EXE über die bestehende Installation installieren, nachdem der Modeler beendet wurde.
2. Ein neues BPMN-Modell und ein neues Szenario anlegen. Simulieren, Szenario zweimal speichern und das neue Projekt als `.lila` exportieren.
3. Datum, Uhrzeit, Zeitzonensuche und die aktuelle Zeit prüfen. Für `Europe/Berlin` muss im Januar `+01:00`, im Juli `+02:00` gespeichert werden.
4. Ein vorhandenes Szenario ohne Währung öffnen. EUR muss mit dem einmaligen Hinweis erscheinen, ohne Kostenwerte oder die fehlende native Währungsangabe zu verändern.
5. Den vorgeschlagenen Importordnernamen und die normale Aktivitätsauswahl bei aktiver Heatmap prüfen.

Die sieben bestehenden Tests wurden um gezielte Regressionen ergänzt und bestanden zuletzt vollständig. Es wurde keine zusätzliche umfangreiche Testsuite angelegt.

## Ergebnis der nativen Windows-Nachprüfung

Der Nutzer hat die erfolgreiche Nachprüfung mit Camunda Desktop Modeler **5.53.0** bestätigt. Alle fünf Korrekturen funktionieren: Speichern und Export neuer Szenarien, Datum/Uhrzeit/Zeitzone einschließlich der aktuellen Zeit, EUR als Standard beziehungsweise reine Darstellungswährung, der ursprüngliche Importordnername und die native Aktivitätsauswahl bei aktiver Heatmap. Die zuvor bestätigten Prüfungen von Installation, Deinstallation, lokaler Simulation, Ergebnisanalyse, Lila-Austausch und dem Erhalt mehrerer Läufe bleiben gültig.

Damit ist die native Windows-Abnahme dieses Korrekturstands abgeschlossen. Die Bestätigung stammt aus der praktischen Prüfung durch den Nutzer; für diese Dokumentationsaktualisierung wurde keine neue Testkampagne durchgeführt. Eine Veröffentlichung ist damit nicht beauftragt.
