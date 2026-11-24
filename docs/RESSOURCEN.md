# Ressourcen und Vererbung

## Allgemeine Vorgaben

Den Prozess, seinen Pool oder die freie Diagrammfläche auswählen. **Simulationsressourcen** enthält die zentrale Verwaltung und Standardzuordnung. Zeiten und Fixkosten liegen getrennt unter **Simulationszeiten** und **Simulationskosten**. Bei mehreren Prozessen den gewünschten Prozess auswählen. Allgemeine Vorgaben gelten für Elemente ohne eigene Angaben.

Eine Swimlane kann diese Vorgaben übernehmen oder einzelne Bereiche abweichend festlegen. Eine Aufgabe übernimmt die Vorgaben ihrer Swimlane, sonst die allgemeinen Vorgaben ihres Prozesses. Ressourcen, Bearbeitungszeit und Fixkosten werden unabhängig voneinander übernommen. Bei verschachtelten Swimlanes hat die nähere Ebene Vorrang.

Eine individuelle Einstellung übernimmt zunächst den aktuellen Wert als Ausgangspunkt, sofern dieser vorhanden ist. Fehlende Zahlen bleiben leer. Für Zeiten und Kosten wird die individuelle Angabe über eine Checkbox aktiviert. Die Rücksetzoption benennt konkret die allgemeine oder Swimlane-Vorgabe. Die Herkunft übernommener Werte wird angezeigt. Änderungen übergeordneter Vorgaben ersetzen keine individuellen Werte.

Bereits vorhandene Aufgabenparameter aus importierten Szenarien werden zunächst als individuelle Einstellungen behandelt. Sie bleiben unverändert, bis sie bearbeitet oder ausdrücklich zurückgesetzt werden. Ihre bestehende native `extends`-Vererbung wird nicht durch bloßes Laden oder Speichern eingefroren.

## Ressourcenprofile

Unter **Ressourcen verwalten** die Aktion **Ressource erstellen** wählen. Dies ist auch direkt bei einer Ressourcenzuordnung möglich. Name und verfügbare Kapazität müssen angegeben werden. Kosten bleiben optional; CaMundet ergänzt keine erfundenen Stundensätze oder Fixkosten.

Die Typen **Person** und **Personengruppe** entsprechen im nativen Format `role`, **Maschine** und **IT-System** dem Typ `equipment`. Die feinere Darstellung, Farbe und das gewählte Symbol stehen ausschließlich in der Editordatei. Das Profil zeigt außerdem die aktuell zugeordneten Aufgaben. Ein Aufgabenname lässt sich anklicken, um die Aufgabe im Diagramm auszuwählen.

Der Stift in einer Card und jeder Ressourcen-Chip öffnen das Profil direkt im Dialog. Farbe, Symbol und Name stimmen in zentraler Verwaltung, Zuordnungen und Diagrammindikatoren überein. Bei mehr als fünf Ressourcen erscheinen Suchfelder.

Die Kapazität ist eine positive ganze Zahl. Bereits vorhandene schichtabhängige Kapazitätslisten bleiben erhalten und sind je Schicht bearbeitbar. In diesem Fall ist kein zusätzlicher Profilkalender zulässig. Das Anlegen neuer Profile verwendet zunächst eine einfache Kapazität, keine automatisch erzeugten Schichten.

## Zuordnungen

Unter **Ressourcen verwenden** zwischen Übernahme, eigener Zuordnung und **Keine Ressourcen** wählen. Eigene Zuordnungen können mehrere Ressourcen enthalten. Der Einheitenbedarf ist pro Ressource bearbeitbar. Ein leeres Mengenfeld lässt den nativen Standard von einer Einheit unverändert; es schreibt keine zusätzliche Zahl in die Datei.

Bei mehreren Ressourcen kann die Aufgabe alle gemeinsam benötigen oder eine verfügbare Alternative verwenden. Diese Auswahl entspricht `selection: "and"` beziehungsweise `selection: "or"`. Ein Bedarf über der einfachen Profilkapazität wird als Fehler gemeldet. Explizit keine Ressourcen werden als leere Liste gespeichert, sodass übergeordnete Zuordnungen nicht versehentlich wieder wirksam werden.

Ein Klick auf einen Chip öffnet das zugehörige Profil, ohne die Zuordnung zu verändern. Zum Entfernen einer individuellen Zuordnung dient das separate Entfernen-Symbol.

## Kalender, Kosten und Zeiten

Die eigenständige Gruppe **Arbeitszeitkalender** öffnet die visuelle Wochenplanung. Zusätzlich besitzt jede Kalenderauswahl einen Stift zum direkten Bearbeiten und ein Pluszeichen zum Erstellen. Individuelle Tageszeiten, Mehrfachbearbeitung von Wochentagen und Pausen sind in [Benutzerführung und Wochenplanung](BEDIENUNG.md) beschrieben. Name und Darstellung bleiben Editorinformationen; die Intervalle stehen im nativen Szenario. Vorhandene Monats-, Datums-, Feiertags- und weitere Kalenderangaben bleiben erhalten. Schichtkapazitäten verweisen auf vorhandene Kalender.

Ohne ausdrücklich gewählten Profilkalender verwendet die Engine den Kalender `default`, falls dieser existiert, sonst durchgehende Verfügbarkeit. Die Zeiten beziehen sich auf die Zeitkonventionen des Szenarios. CaMundet ergänzt keine eigene Zeitzonenlogik.

Aufgaben-Fixkosten und Ressourcen-Fixkosten sind getrennte Parameter: Erstere fallen pro abgeschlossenem Vorgang an, Letztere gemäß dem Ressourcenmodell der Engine pro Einsatz. Währung und sonstige vorhandene Szenariodaten werden nicht verändert. Die in A03 eingeführten [Zeitverteilungen](BEARBEITUNGSZEITEN.md) folgen derselben Vererbung wie Ressourcen und Aufgaben-Fixkosten.

## Diagrammindikatoren

**Ressourcen im Diagramm anzeigen** schaltet die Indikatoren für das gesamte Diagramm ein oder aus. Die Darstellung verwendet temporäre Overlays. Bei mehreren Ressourcen werden die ersten Symbole kompakt angezeigt; weitere Profile sind über die aufklappbare Anzahl erreichbar. Tooltips nennen Ressourcen und Einheitenbedarf. Ein Klick öffnet das Profil im Eigenschaftenbereich.

Die Overlays speichern weder BPMN-Farben noch Positionen oder zusätzliche Eigenschaften im Modell.

## Dateien und externe Änderungen

Beim Speichern werden wirksame Ressourcen, Bearbeitungszeiten und Fixkosten den einzelnen Aufgaben-IDs im nativen Szenario zugeordnet. Es entstehen keine künstlichen Prozess- oder Swimlane-Elemente im Lila-Szenario. Die Editorhierarchie und Darstellungsoptionen liegen in der benachbarten Datei mit der Endung `.camundet.json`.

Vorhandene Szenariovererbung bleibt erhalten. Nicht geänderte Ressourcenfelder aus einem Basisszenario werden nicht als neue individuelle Werte kopiert. Bei Verteilungswechseln werden erforderliche native `null`-Löschmarkierungen gesetzt. Die Basisszenarien und Originalreferenzdateien bleiben unverändert.

Beim Aktivieren des Fensters prüft CaMundet die geladenen Dateien auf Änderungen. Ohne lokale Eingaben werden externe Werte neu geladen. Weicht ein Aufgabenwert vom letzten gespeicherten Editorstand ab, gilt der externe Wert als individuelle Angabe. So überschreibt die Editorhierarchie keine durch MCP geänderten Parameter. Bei gleichzeitig ungespeicherten lokalen Eingaben bleibt der Entwurf erhalten; zum Abgleich muss das Szenario ausdrücklich neu geladen werden.

Die native Simulationsdatei bleibt auch ohne Editordatei lesbar. Ohne diese Zusatzdatei lassen sich jedoch ursprüngliche Vererbungsabsichten, Farben und Symbole nicht aus bereits aufgelösten Aufgabenwerten rekonstruieren.

## Bisherige Funktionsprüfung von A04

Die damalige Arbeitskopie liegt unter `work/a04/ressourcen.bpmn`. A04 ist einschließlich der kompakten Gestaltung und der Kalenderergänzung abgeschlossen. Die letzte A04-Arbeitskopie liegt unter `work/a042/ressourcen.bpmn`. Die Originaldateien unter `fixtures/` wurden nicht verändert.

1. Zwei Profile mit Name, Typ, Farbe, Kapazität und Stundensatz erstellt und bearbeitet. Einen Wochenkalender ergänzt und zugeordnet.
2. Beide Ressourcen allgemein zugeordnet, den Einheitenbedarf festgelegt und allgemeine Bearbeitungszeit sowie Fixkosten eingetragen.
3. In der Swimlane „Fachteam“ Ressourcen, Verteilung und Fixkosten abweichend festgelegt.
4. Eine Aufgabe mit eigener Dauer, eigenen Fixkosten und ausdrücklich ohne Ressourcen konfiguriert.
5. Individuelle Werte zurückgesetzt und die Übernahme aus der Swimlane geprüft. Eine andere individuell konfigurierte Aufgabe blieb bei Änderungen der allgemeinen Vorgaben unverändert.
6. Profile über Chips und Diagrammindikatoren geöffnet und bearbeitet. Die Diagrammindikatoren gemeinsam aus- und eingeschaltet.
7. Szenario und Editorzustand gespeichert, den Diagrammreiter geschlossen und erneut geöffnet. Individuelle Werte, Vererbung, Profile und Kalender wurden wiederhergestellt.
8. Die erzeugte native Datei gegen das offizielle JSON-Schema geprüft und zusätzliche Verteilungsregeln, Ressourcenverweise sowie das unveränderte BPMN-XML abgeglichen.

Zwei kurze automatisierte Prüfungen sichern die A03-Speicherung und die A04-Vererbung einschließlich nativer Szenarioketten und konkurrierender Dateieingriffe ab. Ein echter Simulationslauf wurde nicht durchgeführt. Das Beispiel enthält bewusst keine erfundene Laufkonfiguration.
