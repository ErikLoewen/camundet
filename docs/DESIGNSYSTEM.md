# Kompaktes Properties Panel

A04.2 verwendet ein kleines gemeinsames Designsystem. Die Abstände folgen 4, 8, 12, 16 und 24 px. Eingabefelder und Aktionsschaltflächen sind 28 px hoch. Grundschrift ist 12 px, ergänzende Beschriftungen verwenden 11 px. Gemeinsame Schriftgewichte und eine Icon-Strichstärke von 1,7 sorgen für einheitliche Ausrichtung. Farben übernehmen Camundas Theme-Variablen mit hellen und dunklen Rückfallwerten.

Das aktive Szenario erscheint mit seinem Namen statt einer wiederholten Produktbezeichnung. Die einheitliche Icon-Leiste bietet Speichern, Öffnen und das Speichern einer Kopie. Der Pfad ist im Tooltip erreichbar.

Ressourcenzuordnungen bündeln Namen, Farb-Icon, verfügbare Kapazität, Profilzugriff und benötigte Anzahl. Plus und Minus ändern den Bedarf, das Zahlenfeld bleibt direkt bearbeitbar. Ein leeres Mengenfeld behält weiterhin den nativen Standard einer Einheit bei. Die drei Zustände „Übergeordnet“, „Individuell“ und „Keine“ bleiben fachlich getrennt. „Keine“ deaktiviert die Ressourcenzuordnung ausdrücklich. Ohne übergeordnete Ebene heißt der erste Zustand „Keine Vorgabe“.

Bei mehreren Ressourcen erklärt ein fokussierbarer Info-Tooltip die gemeinsame oder alternative Verwendung. Zusätzliche Erklärungssätze entfallen. Fehler wie ein Bedarf oberhalb der verfügbaren Kapazität bleiben direkt an der Zuordnung sichtbar.

Die vorhandenen Checkboxen setzen individuelle Zeiten und Kosten auf die übergeordneten Werte zurück; zusätzliche große Rücksetzschaltflächen entfallen. Geerbte Werte nennen ihre Herkunft kompakt. Exakt umrechenbare Zeiten erscheinen in Minuten oder Stunden. Bei eigenen Angaben wählt die Anzeige zunächst eine für alle Zeitparameter verlustfreie Einheit. Nach einer Eingabe oder einer ausdrücklichen Einheitenwahl bleibt diese Einheit während der Bearbeitung stabil. Die Speicherung erfolgt unverändert in Sekunden. Bei Binomialverteilungen bleibt die bisherige Sekundenbindung erhalten.

Konstante Dauer und Zeiteinheit stehen nebeneinander. Verteilungsspezifische Zahlen werden in einem kompakten Raster angeordnet. Währungen stehen direkt am Kostenfeld. Alle 14 Verteilungen und die empirischen Stützpunkte bleiben verfügbar.

Das Panel verwendet den bestehenden äußeren Scrollbereich. Dialoge besitzen genau einen eigenen Inhalts-Scrollbereich, keine zusätzlich verschachtelten Listen. Cards sind flach und funktional; dekorative Schatten entfallen.

Die tatsächliche Oberfläche wurde bei 260 und 360 px Panelbreite in Camunda geprüft, sowohl mit hellen als auch mit dunklen Theme-Variablen. Die drei Ressourcenzuordnungen sind jeweils 52 px hoch; in den CaMundet-Panelbereichen wurde kein horizontaler Überlauf festgestellt. Mengenänderung, direkte Mengenvalidierung, Zeitdarstellung und Speicherung wurden mit der Arbeitskopie `work/a042/ressourcen.bpmn` geprüft. Nach dem Speichern stimmen BPMN, native Szenariodaten und Vererbungszustände weiterhin mit der übernommenen A04.1-Arbeitskopie überein. A04 und A05 einschließlich der visuellen Korrekturen sind abgeschlossen. Funktionale Farben verbinden die Gateway-Pfade mit dem Verteilungsbalken, Reglern und Keilen. A06 verwendet dieselben Komponenten in einer responsiven Rasteransicht. Der native äußere Panel-Scrollbereich bleibt der einzige Inhalts-Scrollbereich.
