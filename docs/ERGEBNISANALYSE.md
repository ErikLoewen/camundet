# Ergebnisanalyse und Heatmaps

A08 erweitert die integrierte Ergebnisansicht. Die Berechnung verwendet unverändert `@lila-modeler/engine@1.0.1` über die lokale A07-Schnittstelle. Es gibt keine künstlichen Ergebnisse und keine neue Simulationslogik. Der ab A09 ergänzte Vergleich gespeicherter Läufe steht in [Szenariovergleich](SZENARIOVERGLEICH.md).

Die visuelle Überarbeitung ab A08.1 beschreibt [Analyse-Dashboard](ANALYSE-DASHBOARD.md). Die nachfolgenden Kennzahlendefinitionen und fachlichen Grenzen bleiben gültig.

## Arbeitsbereich

Der native CaMundet-Reiter nutzt die verfügbare Fensterbreite. **Überblick**, **Aufgaben**, **Ressourcen** und **Laufparameter** trennen die Analysen. Kennzahlen-Cards, Tabellen, proportionale Balken und die Aufgabendetails verwenden die gemeinsamen Komponenten aus `src/ui.js`. Breite Ansichten zeigen Tabelle und Aufgabendetails nebeneinander. Auf schmalen Flächen werden die Bereiche untereinander angeordnet und Aufgaben als kompakte Datensätze dargestellt. Eine zusätzliche Sortierauswahl erhält dort die Bedienbarkeit.

Der obere Panelrand bleibt Camundas native Größenverstellung. Es gibt keine zusätzliche Ergebnisanwendung und keine verschachtelten vertikalen Scrollbereiche. Die Analyse-Reiter bleiben beim Scrollen erreichbar. Helle und dunkle Oberflächen verwenden dieselben Theme-Variablen wie die bisherigen Dialoge.

## Bedeutung der Kennzahlen

Die Übersicht zeigt `process.completed`, `process.inFlight`, `process.cycleTime.mean`, `process.waitTime.mean`, `process.costPerCase` und `process.totalCost`. Durchschnittliche Prozesskosten sind die native Kennzahl der abgeschlossenen Instanzen, nicht Gesamtkosten geteilt durch alle begonnenen Instanzen. Gesamtkosten enthalten bereits angefallene Kosten unvollständiger Instanzen.

Die Engine liefert keine durchschnittliche Bearbeitungszeit je Prozessinstanz. A08.1 verzichtet deshalb auf eine dauerhaft nicht verfügbare Card. Die Einschränkung bleibt im aufklappbaren Statistikbereich dokumentiert. Durchlaufzeit minus Wartezeit wäre insbesondere bei parallelen Pfaden kein verlässlicher Ersatz. Die Aufgabenanalyse zeigt dagegen die tatsächlich bereitgestellten Bearbeitungszeiten.

Zeitstatistiken zeigen Mittelwert, Minimum, Maximum, Standardabweichung sowie das 50., 90. und 95. Perzentil. Wenn vorhanden, werden die nativen 95-%-Konfidenzintervalle des Mittelwerts und die Anzahl beobachteter Wiederholungen dargestellt. Durchsatz und begonnene Instanzen ergänzen den Beobachtungsumfang. Ohne abgeschlossene Instanzen gelten Zeitmittelwerte und durchschnittliche Prozesskosten nicht als beobachtet.

Bei mehreren Wiederholungen mittelt die Engine jede Kennzahl über die zugehörigen Wiederholungen. Deshalb können Instanzzahlen Bruchteile enthalten. Auch eine Kostensumme ist dann die mittlere Summe je Wiederholung, nicht die Summe sämtlicher Wiederholungen. Minima, Maxima und Perzentile werden entsprechend als Mittel der jeweiligen Wiederholungskennzahlen bezeichnet. Sie sind keine gepoolten Extremwerte oder Perzentile aller Instanzen. Fehlende Beobachtungen werden anhand der nativen Zähler und gegebenenfalls `replications.kpis.*.n` erkannt.

Die Zeitanzeige lässt sich unabhängig von den gespeicherten Sekundenwerten auf Sekunden, Minuten, Stunden oder Tage umstellen. Die automatische Anzeige verwendet ausdrücklich beschriftete Einheiten. Fehlt eine Währung, steht an Kostenwerten **ohne Währung**. Das zentrale Dashboard zeigt ab A08.1 Geldbeträge mit zwei Nachkommastellen und Währungssymbol, Prozentwerte mit einer und Zeiten mit höchstens zwei Nachkommastellen. Die freigegebene Diagramm-Heatmap behält ihre bisherige Darstellung. Gespeicherte native Ergebnisse bleiben unverändert.

## Heatmap

Die Checkbox **Heatmap im Diagramm** aktiviert ausschließlich temporäre Diagramm-Overlays. Weder BPMN-Farben noch Layout, XML oder native Simulationsdateien werden verändert. Ressourcenindikatoren und Wahrscheinlichkeitskeile bleiben unabhängig schaltbar.

Verfügbare Metriken:

| Auswahl | Tatsächliche Grundlage |
| --- | --- |
| Bearbeitungszeit | `elements[id].processing.mean` |
| Wartezeit | Summe aus `resourceWait.mean` und `offHoursWait.mean` derselben Aufgabe |
| Aufgabenfixkosten | `elements[id].fixedCostTotal`, ohne anteilige Ressourcenkosten |
| Ausführungshäufigkeit | `elements[id].completed` |

Eine gelb-orange-rote Skala reicht vom niedrigsten zum höchsten beobachteten Aufgabenwert des ausgewählten Laufs. Höhere Werte sind nicht automatisch schlechter. Bei gleichen Werten wird eine gemeinsame mittlere Farbe verwendet. Aufgaben ohne abgeschlossene Ausführung oder ohne den gewählten Messwert erhalten eine neutrale Schraffur statt einer vermeintlich günstigen Farbe. Eine beobachtete Null bleibt dagegen ein gültiger Wert. Die Legende zeigt Zahlen und Einheiten sowohl im Ergebnisbereich als auch direkt am Diagramm.

Beim Überfahren einer Aufgabe zeigt ein temporärer Tooltip die vorhandenen Aufgabenkennzahlen. Ein Klick öffnet ihre Detailanalyse. Tabellenaktionen wählen das zugehörige BPMN-Element aus, ohne die Ergebnisansicht zu schließen. Die Auswahl wird auch vom Diagramm zur Analyse übernommen. Historische Kennzahlen bleiben den BPMN-IDs ihres gespeicherten Modells zugeordnet. Nicht mehr vorhandene Elemente erhalten keinen irreführenden Sprung oder Overlay.

## Aufgaben und Ressourcen

Die Aufgabenübersicht enthält sämtliche vom Engine-Modell als `task` simulierten Elemente. Name, Abschlüsse, mittlere Bearbeitungs- und Wartezeit sowie Aufgabenfixkosten sind sortierbar. Fehlende Messwerte bleiben bei jeder Sortierrichtung hinter beobachteten Werten. Die Detailansicht unterscheidet Mittelwerte, Minima, Maxima und Summen und trennt Ressourcen- von Kalenderwartezeit. Warteschlangenkennzahlen und die Ressourcenzuordnung des Laufs bleiben sichtbar. Es werden keine Gesamtwartezeit-Minima aus den Minima unterschiedlicher Wartearten addiert.

Die Ressourcenübersicht verwendet die aufgezeichneten Profile. Vorhandene Ressourcen behalten die aktuellen gemeinsamen Farben und Symbole; für nicht mehr vorhandene Profile dienen die Darstellungsangaben des Laufs als Rückfall. Die Übersicht zeigt native Auslastung, belegte Ressourcenzeit, Ressourcenfixkosten, zeitabhängige Kosten und Gesamtkosten. Kapazitäten stammen ausdrücklich aus den Laufparametern; Kalenderstaffeln bleiben getrennt. Die belegte Ressourcenzeit ist eine ressourcenbezogene Summe, keine Prozessdurchlaufzeit. Bei mehreren Wiederholungen gelten auch hier die nativen Mittel je Wiederholung.

**Wartezeiten prüfen** verlinkt zugeordnete Aufgaben mit tatsächlich beobachteter Ressourcenwartezeit. Gemeinsame oder alternative Zuordnungen erlauben aus diesen aggregierten Daten keine eindeutige Verursacherzuordnung. Der Hinweis ist deshalb kein Beweis für einen Engpass dieses Ressourcenprofils. Hohe Auslastung allein erzeugt keinen Engpasshinweis. Eine eigene Ressourcenwartezeit wird nicht erfunden. Profil-Schaltflächen öffnen das bestehende Profil im aktiven Szenario; fehlt dieses Profil dort, bleibt die Aktion deaktiviert.

## Läufe und Aktualität

Die Laufauswahl erfasst vorhandene Läufe des geöffneten Modells aus dessen `.camundet-runs/`-Verzeichnis sowie Läufe des aktuellen Prozesses. Datum, Szenario und gegebenenfalls Status unterscheiden die Einträge; interne IDs stehen seit A08.1 ausschließlich in den Laufdetails. Abgebrochene Läufe mit nativem Teilergebnis sind einzeln auswertbar und sichtbar gekennzeichnet, aber für den A09-Vergleich nicht zulässig. Läufe ohne Ergebnis sind nicht auswählbar. Der ausgewertete Lauf bleibt vom aktiven Szenario und von einer gleichzeitig laufenden Simulation getrennt.

**Laufparameter** zeigt die tatsächlichen Eingaben, Zeitpunkte und die Lauf-ID. Aufgezeichnete, von der Engine normalisierte Angaben sind zusätzlich einsehbar. Die Eingaben enthalten vollständig aufgelöste Szenario- und Aufgabenvererbung. Frühere A07-Läufe werden ohne Umschreiben ihrer Dateien eingelesen. Falls ihre Aufgaben-Typzuordnung fehlt, liefert der offizielle BPMN-Parser diese aus dem gespeicherten Modell nach.

Für neue Läufe ergänzt A08 die separate `run.json` um Aufgabentypen, Darstellungsangaben, den ursprünglichen Modell-Dateistand und einen Ergebnis-Hash. Native `result.json` und `scenario.json` erhalten keine Plugin-Schlüssel. Beim erneuten Einlesen werden vorhandene Hashes und das offizielle Ergebnisschema geprüft. Beschädigte Dateien erzeugen einen Hinweis; ein fehlgeschlagener Laufwechsel ersetzt nicht die bisherige Analyse. Es werden keine vorhandenen Laufdateien überschrieben.

Der Aktualitätsabgleich vergleicht das geöffnete BPMN-XML und die materialisierten aktuellen Parameter mit dem ausgewerteten Snapshot. Er berücksichtigt ungespeicherte Änderungen und externe Änderungen an geladenen Szenario- und Basisdateien. Neue Läufe erlauben zusätzlich den Abgleich der externen BPMN-Datei. Ältere Läufe ohne diesen Dateistand werden als nicht vollständig geprüft gekennzeichnet. Bei einem anderen aktiven Szenario ist der Vergleich auf dessen gespeicherte Quelldateien begrenzt; für den vollständigen Parameterabgleich muss das Szenario des ausgewerteten Laufs aktiviert werden.

Veränderte Eingaben führen zu **Ergebnis veraltet**, unvollständige Prüfungen zu einem eigenen Status. Die Auswertung bleibt als historischer Snapshot verfügbar. Ungültige aktive Parameter machen einen zuvor gültigen Lauf ebenfalls veraltet. Camunda 5.51 kann nach dem Rückgängigmachen einer Aufgaben-Umbenennung einen leeren `bpmndi:BPMNLabel`-Eintrag hinterlassen. Ausschließlich dieser leere Darstellungseintrag wird beim Vergleich ignoriert. Namen, Farben und Bounds bleiben Bestandteil des Abgleichs; am tatsächlichen XML wird nichts entfernt.

## Native Ergebnisse ab A10

Zusätzlich werden native gespeicherte Lila-Läufe aus `runs/*.result.json` ausgewertet. Fehlende Ausführungszeitpunkte bleiben ausdrücklich unbekannt. Der Aktualitätsvergleich berücksichtigt offizielle Szenariostandardwerte und ignoriert zusätzlich die reinen Autorentool-Angaben `exporter` und `exporterVersion` am Definitionsknoten. Prozesssemantik, IDs, Namen, Farben und Layout bleiben Bestandteil des Vergleichs. Details und Einschränkungen stehen in [Datenaustausch](DATENAUSTAUSCH.md).

## Praktische Prüfung

Die Arbeitskopie liegt unter `work/a08/ankuenfte.bpmn`. Der tatsächliche 30-Tage-Lauf mit drei Wiederholungen und Seed 23 liefert 120 abgeschlossene Instanzen, keine unvollständigen Instanzen, eine mittlere Durchlaufzeit von 1516251,6070539101 Sekunden, mittlere Prozesskosten von 91,09600012593769 EUR und mittlere Gesamtkosten je Wiederholung von 10931,520015112583 EUR. Die fünf Aufgaben und drei Ressourcen werden aus den nativen Ergebnissen zugeordnet.

Ein weiterer tatsächlicher Lauf mit zwölf Stunden Laufdauer liefert keine abgeschlossenen Prozessinstanzen und 120 unvollständige Instanzen. Aufgaben ohne Abschluss bleiben in der Heatmap neutral. Beide Laufstände lassen sich wechseln; der nicht mehr passende Parameterstand wird als veraltet erkannt. Die vier Heatmap-Metriken, Tooltips, Diagramm- und Tabellenauswahl, Sortierung und der direkte Ressourcenprofilzugriff wurden im Modeler geprüft. Nach einem Neustart waren die gespeicherten Läufe wieder auswählbar. Alle vier Analysebereiche blieben bei 340 px Inhaltsbreite ohne horizontalen Überlauf; dunkle Theme-Variablen wurden geprüft. Die native BPMN-Datei blieb unverändert. Die vorhandenen gezielten Tests wurden um Assertions für Aufgabenkennzahlen, ältere Laufdateien, fehlende Beobachtungen und Aktualität ergänzt; es wurde keine neue umfangreiche Testsuite angelegt.

Ergebnisanalyse, Heatmap und der Erhalt mehrerer Läufe wurden durch den Nutzer mit Camunda Desktop Modeler 5.53.0 nativ unter Windows bestätigt. Auch die korrigierte Währungsdarstellung und die native Auswahl bei aktiver Heatmap sind nachgeprüft. Der frühere Rechtehinweis-Blocker ist behoben; siehe [Lizenzprüfung](LIZENZPRUEFUNG.md). Die aktuelle Abnahme steht unter [Windows-Abnahme](WINDOWS-ABNAHME.md).
