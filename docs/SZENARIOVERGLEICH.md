# Szenariovergleich

A09 ergänzt unter **Ergebnisse > Prozessanalyse > Vergleich** die Gegenüberstellung gespeicherter Simulationsläufe. Die Simulation verwendet unverändert `@lila-modeler/engine@1.0.1`. Vergleich und Differenz-Heatmap benötigen weder MCP noch KI-Zugang oder einen externen Dienst.

## Auswahl und Ansichten

Wählen Sie einen Referenzlauf und einen oder mehrere Vergleichsläufe. Zulässig sind ausschließlich abgeschlossene Läufe mit tatsächlich vorhandenem, erfolgreich eingelesenem Ergebnis. Ein abgeschlossener Lauf kann noch unvollständige Prozessinstanzen enthalten. Ein abgebrochener Lauf mit Teilergebnis ist dagegen keine Vergleichsgrundlage.

Die Auswahl verwendet gespeicherte Modell-, Parameter- und Ergebnisstände, nicht aktuelle Szenarioeinstellungen. Szenarioname und Ausführungszeit unterscheiden die Einträge; bei identischen Beschriftungen kommt eine laufende Nummer hinzu. Lauf-IDs stehen in den aufklappbaren Laufdetails. Die Auswahl wird außerhalb der nativen Dateien in Camundas dateibezogener Konfiguration gespeichert.

**Prozess**, **Aufgaben**, **Ressourcen** und **Parameter** wechseln den Ergebnisbereich, ohne die Auswahl zu verlieren. Der aktive Vergleich bestimmt Kennzahlen-Cards, Aufgaben- und Ressourcentabellen sowie die Differenz-Heatmap. Gruppierte Zeitbalken stellen alle gewählten Läufe mit einer gemeinsamen Skala dar. Prozesskennzahlen sind zusätzlich je Vergleichslauf als kompakte Tabelle erreichbar. Wird ein Vergleichslauf zur Referenz, wechselt die bisherige Referenz in dessen Vergleichsposition.

## Kennzahlen und Veränderungen

Die Prozessanalyse vergleicht native mittlere Durchlaufzeit, Wartezeit und Prozesskosten sowie Gesamtkosten, abgeschlossene und nicht abgeschlossene Instanzen und den nativen Durchsatz in Instanzen pro Stunde. Die Ressourcenanalyse zeigt Auslastung sowie aufklappbar belegte Ressourcenzeit und Kosten. Aufgaben werden über stabile BPMN-IDs zugeordnet, nicht über ihren Namen.

Für Referenzwert `r` und Vergleichswert `v` gilt:

- Absolute Veränderung: `v - r`.
- Relative Veränderung bei `r != 0`: `(v - r) / abs(r)`, angezeigt in Prozent.
- Bei Referenzwert null ist die relative Veränderung nicht definiert, auch für null gegenüber null. Die absolute Veränderung bleibt verfügbar.
- Fehlende oder nicht beobachtete Werte erzeugen keine Veränderungszahl. Sie werden nicht durch null ersetzt. Das gilt auch für Zeitmittel und Fallkosten ohne abgeschlossene Instanzen.
- Unterschiedliche oder fehlende Währungen verhindern monetäre Veränderungsrechnungen. Ausgangswerte bleiben mit ihrer jeweiligen Währung sichtbar.

Auslastungsdifferenzen stehen absolut in **Prozentpunkten**, relativ in Prozent. Richtungssymbole, Vorzeichen und textliche Einordnung ergänzen Farben. Kürzere Zeiten, geringere Fallkosten und höherer Durchsatz gelten bei geeigneter Vergleichsgrundlage als günstigere beobachtete Werte. Gesamtkosten, Instanzzahlen, Aufgabenfixkostensummen, Ausführungshäufigkeit und Ressourcenauslastung bleiben kontextabhängig. Unterschiedliche Beobachtungsmengen schränken die Einordnung von Mittelwerten zusätzlich ein.

Berechnet wird mit ungerundeten Ausgangswerten. Nur die Anzeige formatiert Geld mit zwei Nachkommastellen, Prozentwerte mit einer und Zeiten mit höchstens zwei. Exakte Werte bleiben in Tooltips zugänglich. Sehr kleine, nicht nullgleiche Änderungen werden nicht als exakte Null dargestellt. Unterschiede innerhalb der Gleitkommatoleranz `8 * Number.EPSILON * max(1, abs(r), abs(v))` erscheinen als unverändert; Rohwerte bleiben erhalten.

Bei mehreren Wiederholungen gelten die nativen Mittel je Wiederholung auch für Instanzzahlen und Kostensummen. Es werden weder Einzelinstanzen verschiedener Wiederholungen zusammengefasst noch aggregierte Konfidenzintervalle als Signifikanztest einer Differenz ausgegeben.

## Vergleichbarkeit

Hinweise berücksichtigen gespeicherte BPMN-Modelle, Engine-Versionen, Simulationsbeginn, Dauer, Aufwärmphase, Ankünfte und Instanzgrenzen, Wiederholungen, Zufallsstartwert, Kalender, Ressourcen, Währung und beobachtete Instanzzahlen. Abweichende Verzweigungswahrscheinlichkeiten können die Arbeitsmischung verändern. Relevante Einschränkungen verhindern eine pauschale günstige oder ungünstige Einordnung; tatsächliche Differenzen bleiben nachvollziehbar.

**Parameter** zeigt Laufkonfiguration und Ressourcenkapazitäten direkt. Alle geänderten effektiven Parameter einschließlich Ressourcen, Kalender und Elementparametern stehen aufklappbar mit nativem Parameterpfad und beiden Ausgangswerten bereit. Name, Beschreibung und Modellpfad allein gelten nicht als quantitative Parameteränderung. Abweichende Modellstände werden gesondert genannt.

Instanzbegrenzte Läufe können vor der angegebenen Dauer enden. Der native Durchsatz verwendet das von der Engine beobachtete Zeitfenster; CaMundet ersetzt ihn nicht durch Instanzzahl geteilt durch angeforderte Dauer. Unterschiedliche Laufdauern oder Ankunftsmengen machen Summen und Durchsatz nur eingeschränkt vergleichbar. Unterschiedliche Abschlusszahlen können außerdem unterschiedliche Teilmengen in Zeit- und Fallkostenmitteln bedeuten.

Beobachtete Änderungen sind **kein Nachweis statistischer Signifikanz**. Zusätzliche Kapazität ist nicht allein deshalb kostenlos, weil die modellierten Kosten unverändert bleiben. Der Vergleich bewertet nur tatsächlich hinterlegte Kostenparameter.

## Differenz-Heatmap

**Differenz-Heatmap** aktiviert temporäre Overlays im geöffneten BPMN-Diagramm. Die freigegebene Einzellauf-Heatmap bleibt als eigene Darstellung erhalten. Es erscheint jeweils nur eine Heatmap. Ressourcenindikatoren und Wahrscheinlichkeitskeile bleiben unabhängig verfügbar.

| Aufgabenmetrik | Grundlage je Lauf |
| --- | --- |
| Bearbeitungszeit | Beobachtetes `processing.mean` |
| Wartezeit | `resourceWait.mean + offHoursWait.mean` derselben Aufgabe |
| Aufgabenfixkosten | `fixedCostTotal`, ohne zugeteilte Ressourcenkosten |
| Ausführungshäufigkeit | `completed` |

Die symmetrische divergierende Skala verwendet **Blau für niedrigere Werte**, einen neutralen Mittelpunkt für unveränderte Werte und **Rot für höhere Werte**. Farben beschreiben die Richtung, nicht automatisch eine Verbesserung oder Verschlechterung. Legende und Tooltips nennen den Bezug sowie beide Ausgangswerte und Veränderungen.

Hinzugefügte Aufgaben tragen ein Pluszeichen, entfernte ein Minuszeichen. Nicht vergleichbare Elemente sind schraffiert; Typwechsel, fehlende Beobachtungen und nicht zuordenbare aktuelle Elemente bleiben unterscheidbar. Im aktuellen Diagramm fehlende Elemente bleiben in der Tabelle sichtbar, erhalten aber kein Overlay an einer fremden Position. Abweichungen des aktuellen Diagramms von gespeicherten Laufmodellen erzeugen einen zusätzlichen Hinweis. Eine gleiche ID garantiert bei geändertem Modell keine gleiche Semantik.

Weder Farben noch Layout oder Semantik des BPMN-XML werden verändert. Der Vergleich schreibt keine Ergebnisdateien, Szenarioparameter oder Plugin-Schlüssel in native Dateien.

## Praktische Prüfung

Geprüft wurde Camunda Desktop Modeler **5.51.0 unter Linux**, eingebettetes Node.js **24.17.0**, offizielle Engine **1.0.1** und natives Szenarioformat **Version 1**. Die Arbeitskopie `work/a09/ankuenfte.bpmn` bleibt identisch zur übernommenen BPMN-Datei. `work/` ist nicht Teil des Commits.

Zwei echte, in Camunda ausgeführte Szenarien verwenden 2592000 Sekunden angeforderte Dauer, drei Wiederholungen, Seed 23 und EUR:

| Grundlage | Referenz | Vergleich |
| --- | --- | --- |
| Szenario | Service Referenz | Service Optimiert |
| Lauf-ID | `595c8022-533f-4302-aabe-1a2fbdac6c3e` | `d2d92ae8-2192-4260-a1ee-62d675fdf9d8` |
| Servicegruppe, Kapazität | 4 | 8 |
| Prüfsystem, Kapazität | 2 | 4 |
| Abgeschlossene / unvollständige Instanzen, Mittel | 120 / 0 | 120 / 0 |
| Mittlere Durchlaufzeit, Sekunden | 1516251,6070539101 | 1129092,7783404666 |
| Mittlere Wartezeit, Sekunden | 1514431,0224036502 | 1127272,1936902069 |
| Mittlere Prozesskosten, EUR | 91,09600012593769 | 91,09600012593769 |
| Mittlere Gesamtkosten je Wiederholung, EUR | 10931,520015112583 | 10931,520015112583 |
| Nativer Durchsatz, Instanzen/h | 0,18532806224619838 | 0,23119971505961714 |

Die Durchlaufzeitdifferenz beträgt `-387158.8287134436` Sekunden beziehungsweise rund **−25,5 Prozent**. Der Referenzwechsel kehrt das Vorzeichen der absoluten Differenz um; die relative Differenz verwendet anschließend den neuen Nenner. Die Auslastung der Servicegruppe sinkt von rund 18,3 auf 10,9 Prozent, also um **7,3 Prozentpunkte**. Diese Änderung erhält keine pauschale Verbesserungsbewertung.

Der zusätzliche echte Lauf `a4c0185a-2b75-47ce-a03e-0c38ad7ed0dc` mit 43200 Sekunden liefert null abgeschlossene und 120 unvollständige Instanzen. Er prüft fehlende Zeitbeobachtungen, Nullreferenzen und die Warnung vor unterschiedlichen Zeiträumen. Mehrfachauswahl erzeugt sechs Zeitbalken für drei Läufe. Bereichswechsel, Referenzwechsel, Wiederherstellung der Auswahl, alle vier Differenzmetriken, Tooltips und der Abgleich nach Modelländerung und Rückgängig wurden im Modeler geprüft. Die Überschrift **Diagramm** in der Einzellauf-Aufgabenanalyse bleibt bei 72 px Breite ungebrochen.

Alle vier Vergleichsbereiche blieben breit und bei 340 px äußerer Panelbreite unter hellen und dunklen Theme-Variablen ohne horizontalen Überlauf. Der native Panel-Scrollbereich bleibt der einzige Inhalts-Scrollbereich. Sechs gezielte Tests einschließlich echter Engine-Ausführung und eines kleinen Rechentests bestehen; eine umfangreiche Testsuite wurde nicht ergänzt.

Eine gesonderte visuelle Abnahme des Szenariovergleichs durch den Benutzer ist nicht ausdrücklich dokumentiert. Die bestätigte Windows-Abnahme umfasst Ergebnisanalyse, Heatmap und den Erhalt mehrerer Läufe, aber keine vollständige Prüfung jeder Vergleichsansicht. A10 ist inzwischen implementiert; der frühere Rechtehinweis-Blocker ist behoben. Aktuelle Angaben stehen in [Windows-Abnahme](WINDOWS-ABNAHME.md) und [Lizenzprüfung](LIZENZPRUEFUNG.md).
