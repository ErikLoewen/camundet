# Analyse-Dashboard

A08.1 überarbeitet die zentrale Ergebnisansicht und Szenarioverwaltung. Simulationsengine, native Ergebnisse und die Gestaltung der BPMN-Heatmap bleiben unverändert. Es werden keine neuen Simulationskennzahlen berechnet und keine fehlenden Werte geschätzt.

## Aufbau

Vier hervorgehobene Kennzahlen-Cards zeigen mittlere Durchlaufzeit, mittlere Wartezeit, durchschnittliche Prozesskosten und Gesamtkosten. Größere Zahlen und funktionale Symbole unterscheiden die Kennzahlen von ergänzenden Angaben. Die dauerhaft nicht bereitgestellte Prozessbearbeitungszeit belegt keine eigene Card mehr. Ihre fachliche Einschränkung bleibt im Statistikbereich dokumentiert.

Das Dashboard ergänzt ausschließlich Visualisierungen vorhandener Ergebnisse:

- Der Ring zeigt das Verhältnis abgeschlossener zu nicht abgeschlossenen Instanzen. Beide Zähler bleiben sichtbar. Bei mehreren Wiederholungen werden sie ausdrücklich als Mittelwerte bezeichnet. Ohne Instanzen wird kein Prozentwert erfunden.
- Horizontale Aufgabenbalken zeigen mittlere Bearbeitungs- und Wartezeiten. Beide Diagramme verwenden eigene, beschriftete Skalen. Es erscheinen höchstens die fünf höchsten Werte mit direktem Zugriff auf die Aufgabenanalyse. Fehlende Beobachtungen erhalten keinen scheinbar günstigen Nullbalken.
- Ressourcenbalken verwenden native Auslastungen sowie die bestehenden Profilfarben und Symbole. Ein Profilzugriff bleibt möglich. Hohe Auslastung wird nicht als Beweis für einen Engpass gewertet.
- Die Kostenstruktur verwendet Aufgabenfixkosten und die nativen festen sowie zeitabhängigen Ressourcenkosten. Der zusammengesetzte Balken erscheint nur, wenn diese vorhandenen Bestandteile die Gesamtkosten bis auf eine kleine Gleitkommatoleranz erklären. Andernfalls wird die unvollständige Zuordnung genannt. Es gibt keinen erfundenen Restbetrag und keine Verteilung von Ressourcenkosten auf einzelne Aufgaben.

Ausführliche Prozess- und Aufgabenstatistiken bleiben in aufklappbaren Detailbereichen erhalten. Die gemeinsamen Komponenten `MetricCard`, `ChartCard`, `Ring`, `Value` und `Bar` stehen in `src/ui.js`. Sie erhalten Daten und Beschriftungen von außen. A09 verwendet dieselben Bausteine mit einem eigenen Laufkontext; siehe [Szenariovergleich](SZENARIOVERGLEICH.md).

## Zahlen und Einheiten

Die zentralen Ergebnisansichten verwenden eine reine Anzeigeschicht:

- Geldbeträge zeigen immer zwei Nachkommastellen und das zum Währungscode gehörende Symbol. Fehlt die Währung, bleibt dies ausdrücklich sichtbar.
- Prozentwerte zeigen standardmäßig eine Nachkommastelle.
- Zeiten zeigen verständliche Einheiten mit höchstens zwei Nachkommastellen.
- Zahlenwerte bieten bei Bedarf einen Tooltip mit dem ungerundeten Ausgangswert. Exakte Zeitwerte werden in Sekunden angegeben.

Die zugrunde liegenden Zahlen und gespeicherten Ergebnisse werden weder gerundet noch verändert. Die bisherigen Formatierungsfunktionen für die freigegebene Diagramm-Heatmap bleiben bestehen. Die Kostenmetrik heißt weiterhin ausdrücklich **Aufgabenfixkosten**.

## Navigation und Szenarien

Die Hauptnavigation verwendet eine klar abgegrenzte Segmentleiste. Untergeordnete Analysen und Simulationsbereiche erscheinen als zurückhaltende, unterstrichene Reiter. Der Simulationslauf wird über Szenarionamen und Ausführungszeitpunkt gewählt. Interne Lauf-IDs stehen ausschließlich in den Laufdetails. Bei gleichen sichtbaren Bezeichnungen unterscheidet eine laufende Nummer die Einträge.

Der Heatmap-Schalter bleibt direkt erreichbar. **Darstellung** bündelt Metrikauswahl, die bestehende Legende und die Zeitanzeige. Die Diagramm-Heatmap selbst bleibt unverändert und unabhängig von Ressourcenindikatoren und Wahrscheinlichkeitskeilen.

Die Szenarioliste verwendet begrenzte Cards mit klar erkennbarem Aktivzustand und Basisbezug. Erstellen und Öffnen sind zentrale Aktionen. Duplizieren und Ableiten stehen am aktiven Szenario. Name und Beschreibung bleiben in einem aufklappbaren Bearbeitungsbereich zugänglich. Dateiformat, Vererbung, Sicherheitsabfragen und Lebenszyklus der Szenarien wurden nicht verändert.

## Größenanpassung und Prüfung

Die Raster reagieren auf die verfügbare Ansichtsbreite. Ein `ResizeObserver` liest die tatsächliche Höhe des nativen Panel-Scrollbereichs. Unter 440 px Inhaltsfläche wechseln Abstände, Ringgröße und Kennzahlengröße in eine kompakte Variante. Es wird kein zusätzlicher vertikaler Scrollbereich erzeugt.

Die echte Modeler-Oberfläche wurde mit dem vorhandenen abgeschlossenen Lauf `057905a0-c2c1-4438-8a20-136447172e32` aus `work/a08/ankuenfte.bpmn` geprüft. Dieser enthält drei Wiederholungen mit 120 abgeschlossenen und keinen unvollständigen Instanzen im Mittel. Die mittleren Gesamtkosten von 10931,520015112583 EUR erscheinen als **10.931,52 €**; die unveränderten Bestandteile betragen 3774 EUR Aufgabenfixkosten und 7157,520015112502 EUR zeitabhängige Ressourcenkosten.

Geprüft wurden eine normale Ansichtsgröße von 1440 × 900 px und native Panelhöhen von 320 sowie 640 px. Der Panelrand wurde über die vorhandene Größenverstellung bedient. Die verfügbare Inhaltsfläche betrug dabei 288 beziehungsweise 608 px. Die Kennzahlen wechselten von 32 auf 24 px und der Ring von 160 auf 112 px. Zusätzlich blieben alle vier Analysebereiche bei 340 px Breite ohne horizontalen Überlauf; auch die Darstellungseinstellungen blieben innerhalb des Panels. Das Ringdiagramm, die Zeitbalken, Ressourcenfarben, Kostenstruktur, aufklappbare Statistik und Szenario-Cards verwenden tatsächliche Lauf- und Szenariodaten. Die fünf vorhandenen gezielten Tests bleiben erfolgreich. Es wurden keine Diagrammabhängigkeiten oder zusätzlichen Testsuiten eingeführt.

A08.1 ist abgeschlossen. A09 ergänzt darauf aufbauend den eigenständigen Vergleichsreiter, ohne das Dashboard erneut grundlegend zu überarbeiten. Ergebnisanalyse und korrigierte Währungsdarstellung wurden inzwischen nativ mit Camunda Desktop Modeler 5.53.0 unter Windows bestätigt. Der frühere Rechtehinweis-Blocker ist behoben; siehe [Lizenzprüfung](LIZENZPRUEFUNG.md). Eine Release-Veröffentlichung ist nicht freigegeben.
