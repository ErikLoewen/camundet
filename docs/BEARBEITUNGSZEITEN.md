# Bearbeitungszeiten und Szenariodateien

## Bearbeitung in Camunda

Die Gruppe **Simulationszeiten** auf allgemeiner, Swimlane- oder Aufgabenebene öffnen. Über die Checkbox eine eigene Bearbeitungszeit aktivieren oder die übergeordnete Einstellung übernehmen. Bei eigenen Angaben zuerst die Zeitverteilung wählen; erst danach erscheinen Zeiteinheit und passende Parameterfelder. Neue Felder bleiben leer, bis Werte eingegeben werden. Ein Wechsel der Verteilung übernimmt keine Parameter der vorherigen Verteilung. **Nicht festgelegt** in der Verteilungsauswahl entfernt eine zuvor angegebene eigene Bearbeitungszeit beim Speichern. Die Rücksetzoption benennt die allgemeine oder Swimlane-Bearbeitungszeit und stellt deren Übernahme wieder her.

Sekunden, Minuten und Stunden dienen der Eingabe und Anzeige. Die Szenariodatei enthält Zeitwerte stets in Sekunden. Ein Wechsel der Anzeigeeinheit verändert die gespeicherte Dauer nicht. Die Einheitenwahl gilt pro Ebene während der Sitzung; nach erneutem Laden werden Werte in Sekunden angezeigt. `run.baseTimeUnit` wird nicht verändert, da dieses Lila-Feld nur die Ergebnisdarstellung steuert.

Formparameter, Phasenzahlen und Wahrscheinlichkeiten sind dimensionslos und werden nicht umgerechnet. Bei der Binomialverteilung erzeugt die Lila-Engine ganzzahlige Ergebnisse, die als Sekunden verwendet werden. Deshalb bleibt die Zeiteinheit dort auf Sekunden festgelegt; `n` und `p` werden unverändert gespeichert.

Fehlende Zahlen, unzulässige Wertebereiche und widersprüchliche Grenzen werden angezeigt. Solange eine bearbeitete Aufgabe ungültige Angaben enthält, wird das Szenario nicht gespeichert. Entwürfe bleiben beim Wechsel zwischen Aufgaben erhalten. Noch fehlende Werte werden weder durch 0 noch durch andere Vorgaben ersetzt.

## Unterstützte Verteilungen

| Bezeichnung | Lila-Typ | Parameter |
| --- | --- | --- |
| Konstante Dauer | `constant` | Dauer (`value`) |
| Gleichverteilung | `uniform` | Minimum und Maximum (`min`, `max`) |
| Dreiecksverteilung | `triangular` | Minimum, häufigster Wert und Maximum (`min`, `mode`, `max`) |
| Exponentialverteilung | `exponential` | Mittelwert (`mean`) |
| Normalverteilung | `normal` | Mittelwert und Standardabweichung (`mean`, `sd`) |
| Begrenzte Normalverteilung | `truncatedNormal` | Mittelwert, Standardabweichung und Grenzen (`mean`, `sd`, `min`, `max`) |
| Lognormalverteilung | `lognormal` | Mittelwert und Standardabweichung der Zeitwerte, nicht ihrer Logarithmen (`mean`, `sd`) |
| Gammaverteilung | `gamma` | Form- und Skalenparameter (`shape`, `scale`) |
| Erlangverteilung | `erlang` | Anzahl der Phasen und Gesamtmittelwert (`k`, `mean`) |
| Weibullverteilung | `weibull` | Form- und Skalenparameter (`shape`, `scale`) |
| Betaverteilung | `beta` | Formparameter und Grenzen (`alpha`, `beta`, `min`, `max`) |
| Poissonverteilung | `poisson` | Mittelwert (`mean`) |
| Binomialverteilung | `binomial` | Anzahl der Versuche und Wahrscheinlichkeit (`n`, `p`) |
| Empirische Verteilung | `user` | Stützpunkte mit Zeitwert und Wahrscheinlichkeit (`points`, `value`, `probability`) |

Lila begrenzt negative Stichproben der Normalverteilung auf 0. Bei der begrenzten Normalverteilung und der Betaverteilung werden die im Originalschema erlaubten Grenzen nicht zusätzlich eingeschränkt. Empirische Wahrscheinlichkeiten müssen nicht genau 1 ergeben; Lila normiert sie beim Simulieren. Eine ausschließlich aus Nullen bestehende Wahrscheinlichkeitsliste wird im Plugin als ungültig behandelt.

## Laden und Speichern

Beim Öffnen eines gespeicherten BPMN-Modells sucht das Plugin im selben Verzeichnis nach `<Modellname>.scenario.json`. Für `model.bpmn` lautet der Dateiname beispielsweise `model.scenario.json`. Fehlt die Datei, wird ein neues Szenario vorbereitet, aber erst auf ausdrücklichen Befehl geschrieben. Ein noch ungespeichertes BPMN-Modell muss zuerst als Arbeitskopie gespeichert werden.

Mit **Szenario laden** lässt sich eine andere native Lila-Szenariodatei öffnen. Diese Zuordnung gilt für den geöffneten Diagrammreiter. Nach erneutem Öffnen des BPMN-Modells wird wieder die gleichnamige Szenariodatei gesucht. Abweichend benannte Szenarien müssen dann erneut über **Szenario laden** ausgewählt werden. Das Plugin schreibt keine Dateiverknüpfung in das BPMN-XML.

**Speichern** sichert sämtliche gültigen Änderungen des geöffneten Szenarios und die zugehörigen CaMundet-Einstellungen. Das Symbol mit dem Tooltip **Szenario speichern unter** legt eine neue Datei an. Bereits vorhandene Zieldateien müssen vor der Bearbeitung geladen werden, damit ihre Daten nicht versehentlich ersetzt werden. Das Speichern des BPMN-Modells, auch mit der üblichen Tastenkombination, speichert das Szenario nicht mit. Vor dem Schließen müssen Szenarioänderungen ausdrücklich gespeichert werden.

Die Zuordnung erfolgt über `elements[<BPMN-ID>].processingTime`, nicht über den Aufgabennamen. Alle anderen Felder bleiben inhaltlich erhalten, auch unbekannte Felder. Das Plugin ergänzt keine proprietären Daten. Die JSON-Formatierung kann sich beim Speichern ändern.

`extends`-Verweise werden zum Einlesen aufgelöst, relative Pfade ausgehend von der Szenariodatei. Das Plugin speichert nur die Änderungen im geöffneten Szenario und verändert keine Basisszenarien. Beim Wechsel einer geerbten Verteilung werden nicht mehr benötigte Parameter mit nativen `null`-Löschmarkierungen entfernt. Auch das Entfernen einer geerbten Bearbeitungszeit verwendet `null`. Das entspricht der Zusammenführung in Lila; die aufgelöste Verteilung enthält diese Markierungen nicht. Geerbte Szenarien können derzeit nicht unter einem anderen Pfad gespeichert werden, damit relative Verweise nicht unbemerkt ungültig werden. Bei nicht geerbten Szenarien wird der Modellpfad beim Speichern unter einem neuen Namen gegebenenfalls angepasst, sodass er weiterhin auf dasselbe BPMN-Modell verweist.

Ändert ein anderes Programm eine geladene Szenariodatei oder deren Basis, wird das Speichern abgebrochen. Die Datei muss dann erneut geladen werden. Pfade unter `fixtures/` sind zum Speichern gesperrt. Verwenden Sie Arbeitskopien und lassen Sie die Originalreferenzdateien unverändert.

## Lokale Abnahme

Die Arbeitskopien liegen unter `work/a03/model.bpmn` und `work/a03/model.scenario.json`. Das Verzeichnis ist von Git ausgeschlossen.

In Camunda Desktop Modeler 5.51.0 unter Linux wurden folgende Schritte geprüft:

1. Die Bearbeitungszeit von „Take order“ in Minuten geändert und die Umrechnung zwischen Sekunden, Minuten und Stunden geprüft.
2. Von der Dreiecksverteilung zur Gleichverteilung gewechselt. Leere Parameter und ein Maximum unterhalb des Minimums wurden erkannt.
3. „Prepare food“ ausgewählt und dessen eigene Werte angezeigt. Beim Rückwechsel blieben die Änderungen für „Take order“ erhalten.
4. Über die Szenario-Speicherfunktion gespeichert, den Diagrammreiter geschlossen und die Arbeitskopie erneut geöffnet. Die Gleichverteilung mit 60 bis 240 Sekunden wurde wieder geladen.
5. Die erzeugte Verteilung mit den erforderlichen Feldern und Zahlenregeln des offiziellen Lila-Schemas verglichen. Die übrigen Szenariodaten und das BPMN-XML waren unverändert.

Ein kurzer automatisierter Test prüft ergänzend die Szenariovererbung beim Verteilungswechsel und beim Entfernen einer Bearbeitungszeit. Ein echter Lila-Simulationslauf ist nicht Teil von A03 und wurde nicht durchgeführt.

Geprüfte Originalquellen im Repository `AlambritoDito/lila-modeler`, Commit `d5f6f69a294a7a7725d92382da9b0d20521c09fd`:

- `docs/scenario.schema.json`
- `docs/SCENARIO_FORMAT.md`, insbesondere die Abschnitte zu Einheiten, Verteilungen und Vererbung
- `packages/engine/src/core/distributions.ts`
- `packages/engine/src/scenario.ts`
