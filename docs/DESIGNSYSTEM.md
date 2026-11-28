# Kompaktes Properties Panel

A04.2 verwendet ein kleines gemeinsames Designsystem. Die Abstände folgen 4, 8, 12, 16 und 24 px. Eingabefelder und Aktionsschaltflächen sind 28 px hoch. Grundschrift ist 12 px, ergänzende Beschriftungen verwenden 11 px. Gemeinsame Schriftgewichte und eine Icon-Strichstärke von 1,7 sorgen für einheitliche Ausrichtung. Farben übernehmen Camundas Theme-Variablen mit hellen und dunklen Rückfallwerten.

Das aktive Szenario erscheint mit seinem Namen statt einer wiederholten Produktbezeichnung. Die einheitliche Icon-Leiste bietet Speichern, Öffnen und das Speichern einer Kopie. Der Pfad ist im Tooltip erreichbar.

Ressourcenzuordnungen bündeln Namen, Farb-Icon, verfügbare Kapazität, Profilzugriff und benötigte Anzahl. Plus und Minus ändern den Bedarf, das Zahlenfeld bleibt direkt bearbeitbar. Ein leeres Mengenfeld behält weiterhin den nativen Standard einer Einheit bei. Die drei Zustände „Übergeordnet“, „Individuell“ und „Keine“ bleiben fachlich getrennt. „Keine“ deaktiviert die Ressourcenzuordnung ausdrücklich. Ohne übergeordnete Ebene heißt der erste Zustand „Keine Vorgabe“.

Bei mehreren Ressourcen erklärt ein fokussierbarer Info-Tooltip die gemeinsame oder alternative Verwendung. Zusätzliche Erklärungssätze entfallen. Fehler wie ein Bedarf oberhalb der verfügbaren Kapazität bleiben direkt an der Zuordnung sichtbar.

Die vorhandenen Checkboxen setzen individuelle Zeiten und Kosten auf die übergeordneten Werte zurück; zusätzliche große Rücksetzschaltflächen entfallen. Geerbte Werte nennen ihre Herkunft kompakt. Exakt umrechenbare Zeiten erscheinen in Minuten oder Stunden. Bei eigenen Angaben wählt die Anzeige zunächst eine für alle Zeitparameter verlustfreie Einheit. Nach einer Eingabe oder einer ausdrücklichen Einheitenwahl bleibt diese Einheit während der Bearbeitung stabil. Die Speicherung erfolgt unverändert in Sekunden. Bei Binomialverteilungen bleibt die bisherige Sekundenbindung erhalten.

Konstante Dauer und Zeiteinheit stehen nebeneinander. Verteilungsspezifische Zahlen werden in einem kompakten Raster angeordnet. Währungen stehen direkt am Kostenfeld. Alle 14 Verteilungen und die empirischen Stützpunkte bleiben verfügbar.

Das Panel verwendet den bestehenden äußeren Scrollbereich. Dialoge besitzen genau einen eigenen Inhalts-Scrollbereich, keine zusätzlich verschachtelten Listen. Cards sind flach und funktional; dekorative Schatten entfallen.

A08 nutzt dieselben Abstandsvariablen, Eingabefelder und Symbole im nativen Ergebnisbereich. Gemeinsame Kennzahlen-Cards und proportionale Balken liegen in `src/ui.js`. Aufgaben und Details stehen auf breiten Flächen nebeneinander; schmale Ansichten verwenden gestapelte Datensätze mit eigener Sortierauswahl. Die temporäre Heatmap verwendet eine funktionale gelb-orange-rote Werteskala. Fehlende Beobachtungen bleiben neutral schraffiert und werden nicht als günstige Messwerte dargestellt. Ressourcenbalken behalten die Farben ihrer Profile.

A08.1 ergänzt ein responsives Analytics-Dashboard. Kennzahlen verwenden 24 bis 32 px große Werte; ergänzende Texte behalten die bestehenden Schriftgrößen. Ring und Balken haben ausschließlich eine datenbezogene Funktion. Geldbeträge zeigen zwei Nachkommastellen mit Währungssymbol, Prozentwerte eine Nachkommastelle und Zeiten höchstens zwei Nachkommastellen. Exakte Ausgangswerte bleiben über Tooltips erreichbar. Breite und tatsächliche Panelhöhe steuern das Raster und die kompakte Variante. Hauptnavigation und untergeordnete Reiter unterscheiden sich sichtbar. Die freigegebene Diagramm-Heatmap bleibt unverändert. Details stehen in [Analyse-Dashboard](ANALYSE-DASHBOARD.md).

A09 verwendet dieselben Kennzahlen-Cards, Balken und Tabellen. Vorzeichen, Richtungssymbole und Text ergänzen die beobachtete Bewertung; kontextabhängige Änderungen bleiben neutral. Die zusätzliche Differenz-Heatmap verwendet eine symmetrische blau-neutral-rote Skala, keine automatische Gut-Schlecht-Bewertung. Hinzugefügte und entfernte Aufgaben erhalten Plus- beziehungsweise Minuszeichen, nicht vergleichbare Werte eine Schraffur. Schmale Vergleichstabellen wechseln zu gestapelten Datensätzen. Der native äußere Scrollbereich bleibt erhalten. Details stehen in [Szenariovergleich](SZENARIOVERGLEICH.md).

## Gemeinsame Tabellenrichtlinien ab A09.1

Die Zeitstatistik unter **Überblick > Statistik und Beobachtungsumfang** ist die gestalterische Referenz für alle CaMundet-Tabellen. Neue Tabellen verwenden die Klasse `cm-table`. Die gemeinsame Basis in `plugin/style.css` gilt zusätzlich automatisch für jedes `table` innerhalb eines `cm-panel`, damit neue Ansichten keinen abweichenden Standard erhalten. Ansichtsspezifische Tabellenfarben, Rahmen, Schriftgrößen und Zellabstände sind nicht vorgesehen.

- Der Tabellenkopf verwendet eine hellgraue Fläche. Datenzeilen wechseln zwischen weißer und dezent hellgrauer Fläche. Im dunklen Farbschema übernehmen Kopf und Zeilen die entsprechenden dunklen Oberflächenfarben.
- Dünne horizontale Linien trennen die Zeilen. Vertikale Zellrahmen und blaue Zeilenumrandungen entfallen. Eine ausgewählte interaktive Zeile erhält ausschließlich eine neutrale Hintergrundfläche.
- Nur Zeilen mit tatsächlich bedienbaren Schaltflächen, Links oder Eingabefeldern erhalten eine dezente Hover-Hervorhebung. Statische Statistikzeilen bleiben beim Überfahren unverändert.
- Alle Tabellen verwenden 11 px Schriftgröße, Zeilenhöhe 1,4 und Zellabstände von 8 px vertikal sowie 4 px horizontal. Die gemeinsame Grundhöhe beträgt 32 px; mehrzeilige Inhalte dürfen die Zeile vergrößern.
- Textzellen sind linksbündig. Numerische Spalten verwenden `cm-table-number` sowohl am Spaltenkopf als auch an den Datenzellen. Das gilt auch für formatierte Zeiten, Kosten und Prozentwerte sowie fehlende Werte innerhalb einer numerischen Spalte. Gemischte Parameterspalten behalten einen linksbündigen Kopf; einzelne numerische Werte werden rechtsbündig ausgezeichnet.
- `cm-table-label` reserviert bei Bedarf Platz für eine Beschriftungsspalte. `cm-table-action` hält Aktionsspalten einschließlich ihrer Überschrift ungebrochen. Diese Hilfsklassen sind nicht an eine bestimmte Ansicht gebunden.
- `cm-table-responsive` stellt umfangreiche Tabellen unter 700 px verfügbarer Breite als gestapelte Datensätze dar. Die Spaltenbeschriftungen bleiben über `data-label` sichtbar. Numerische Werte bleiben rechtsbündig, und der äußere Panel-Scrollbereich bleibt erhalten. Vorhandene Sortierbedienelemente bleiben erreichbar.
- Semantische Farben für positive und negative Veränderungen bleiben unverändert. Tatsächlich fokussierte Bedienelemente behalten einen sichtbaren `:focus-visible`-Rahmen. Eine ausgewählte Zeile ist kein Tastaturfokus und erhält deshalb keinen Fokusrahmen.

Die gemeinsamen Tokens heißen `--cm-table-head`, `--cm-table-row`, `--cm-table-stripe`, `--cm-table-hover`, `--cm-table-selected`, `--cm-table-border`, `--cm-table-font-size`, `--cm-table-line-height`, `--cm-table-cell-y`, `--cm-table-cell-x` und `--cm-table-row-height`. Farben beziehen sich auf die vorhandenen CaMundet- und Camunda-Theme-Tokens. Änderungen am Tabellenstandard erfolgen ausschließlich zentral, nicht durch Sonderregeln einzelner Ansichten.

A09.1 ändert ausschließlich die Präsentation. Tabelleninhalte, Berechnungen, Sortierung und Simulationsdaten bleiben unverändert. A10 ergänzt inzwischen den Datenaustausch unter Beibehaltung dieses Tabellenstandards.

Vergleichstabelle und Zeitstatistik wurden im Modeler visuell kontrolliert. Helle und dunkle Tabellenflächen, unveränderte Änderungsfarben und sichtbarer Tastaturfokus wurden geprüft. Die Vergleichstabelle bleibt auch bei 340 px äußerer Panelbreite ohne horizontalen Überlauf. Die dargestellten Tabelleninhalte stimmen mit dem Stand vor der Überarbeitung überein; alle 23 Dateien der verwendeten A09-Arbeitskopie sind bytegleich geblieben.

## Datenaustausch ab A10

Der Datenaustausch verwendet einen bestehenden Modal-Dialog und die gemeinsamen Tabellenklassen. Hinweise auf widersprüchliche Hierarchievorgaben zeigen native Werte und gespeicherte Vorgaben nebeneinander. Eine Auswahl allein überschreibt nichts; das Anwenden einer alten Vorgabe erfordert eine Bestätigung. Die Tabellenregeln aus A09.1 bleiben verbindlich.

## Bisherige Oberflächenprüfungen

Die tatsächliche Oberfläche wurde bei 260 und 360 px Panelbreite in Camunda geprüft, sowohl mit hellen als auch mit dunklen Theme-Variablen. Die drei Ressourcenzuordnungen sind jeweils 52 px hoch; in den CaMundet-Panelbereichen wurde kein horizontaler Überlauf festgestellt. Mengenänderung, direkte Mengenvalidierung, Zeitdarstellung und Speicherung wurden mit der Arbeitskopie `work/a042/ressourcen.bpmn` geprüft. Nach dem Speichern stimmen BPMN, native Szenariodaten und Vererbungszustände weiterhin mit der übernommenen A04.1-Arbeitskopie überein. A04 und A05 einschließlich der visuellen Korrekturen sind abgeschlossen. Funktionale Farben verbinden die Gateway-Pfade mit dem Verteilungsbalken, Reglern und Keilen. A06 verwendet dieselben Komponenten in einer responsiven Rasteransicht. Der native äußere Panel-Scrollbereich bleibt der einzige Inhalts-Scrollbereich.
