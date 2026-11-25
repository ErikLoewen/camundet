# Ankünfte, Verzweigungen und Timer

A04 ist nach der Kalenderergänzung abgeschlossen. A05 ergänzt die vorhandene Gestaltung um kontextabhängige Gruppen. Die Simulationsausführung ist weiterhin nicht integriert. Angezeigte Raten sind rechnerische Konfigurationshilfen, keine Simulationsergebnisse.

## Startereignisse

Ein normales, nachrichtenbasiertes oder zeitgesteuertes Startereignis auf Prozessebene zeigt die Gruppe **Simulationsankünfte**. `interTriggerTimer` legt den Abstand zwischen Ankünften fest. Die vorhandenen Komponenten bieten alle 14 nativen Zeitverteilungen und die Zeiteinheiten Sekunden, Minuten und Stunden. Gespeichert wird unverändert in Sekunden.

Die angezeigte Rate ist `3600 / E[Ankunftsintervall]`. Die Berechnung berücksichtigt insbesondere die Begrenzung negativer Zeitstichproben auf 0 sowie die Gewichtung empirischer Stützpunkte. Für Normal-, begrenzte Normal- und Weibullverteilungen werden analytische Näherungen verwendet. Bei einer Betaverteilung mit negativem Minimum wird keine Rate angezeigt. Bei ungültigen Parametern oder nicht endlicher Rate entfällt die Anzeige ebenfalls. Kalender und Abbruchgrenzen können die tatsächliche Anzahl verringern. Die erste Ankunft liegt am Simulationsbeginn beziehungsweise an der nächsten Kalenderöffnung.

**Maximale Prozessinstanzen** speichert `triggerCount` am jeweiligen Startereignis. Ohne Intervall, aber mit Instanzgrenze erzeugt Lila alle Ankünfte gleichzeitig. Ohne beide Angaben erzeugt dieses Startereignis keine Ankünfte. Ein Ankunftskalender ist optional. Anders als Ressourcen übernehmen Startereignisse keinen Kalender namens `default` automatisch. Die bestehende Kalenderauswahl bietet weiterhin direkten Bearbeitungs- und Erstellen-Zugriff.

## Allgemeine Einstellungen

Die allgemeine Gruppe **Simulationseinstellungen** enthält `run.start` mit explizitem Zeitzonenoffset und optional `run.duration`. Die Dauer wird in der gewählten Einheit bearbeitet und in Sekunden gespeichert. Die Instanzgrenzen aller unterstützten Startereignisse sind auch hier erreichbar. Es gibt keinen erfundenen globalen Instanzparameter.

Beim Bearbeiten von Ankünften oder Laufparametern sind ein gültiger Simulationsbeginn sowie eine Dauer oder mindestens eine Instanzgrenze erforderlich. Ohne Dauer endet Lila, wenn keine Ereignisse mehr ausstehen. Eine Dauer beendet den Lauf spätestens zum gewählten Zeitpunkt, auch wenn Fälle noch nicht abgeschlossen sind. Weitere vorhandene Laufparameter bleiben unverändert.

## Verzweigungswahrscheinlichkeiten

Ein aufteilendes exklusives oder inklusives Gateway zeigt sämtliche ausgehenden Sequenzflüsse gemeinsam. Ein Klick auf einen solchen Sequenzfluss öffnet dieselbe Gruppe. Die Beschriftung verwendet den Flussnamen, ersatzweise den Namen des Ziels oder die BPMN-ID.

Bei XOR müssen die effektiven Grundwahrscheinlichkeiten zusammen 100 Prozent ergeben. Zahlenfelder erlauben genaue Eingaben. Regler und der gemeinsame Verteilungsbalken veranschaulichen die Anteile. **Rest automatisch verteilen** hält die Summe beim Ändern eines Pfads konstant und verteilt den verbleibenden Anteil proportional auf die übrigen Pfade. **Gleichmäßig** setzt gleiche Anteile. Bei einer ungültigen manuellen Summe erscheint zusätzlich **Auf 100 % verteilen** zur proportionalen Korrektur. Fehler stehen direkt in der Gruppe und verhindern das Speichern der bearbeiteten Verzweigung.

Fehlende XOR-Vorgaben teilen sich den verbleibenden Anteil nach der nativen Lila-Regel. Ohne Vorgaben sind die Anteile gleich. Bereits vorhandene, nicht normierte Vorgaben werden nicht stillschweigend umgeschrieben. Bedingte Wahrscheinlichkeiten unter `conditions` bleiben erhalten; die Oberfläche bearbeitet nur die Grundwahrscheinlichkeiten.

Bei OR gilt jeder Pfad unabhängig. Eine Summe von 100 Prozent ist weder erforderlich noch vorgesehen. Ohne Vorgabe gilt für einen Pfad 100 Prozent. Wenn keine unabhängige Auswahl erfolgreich ist, verwendet Lila den BPMN-Standardpfad oder andernfalls den wahrscheinlichsten Pfad. Parallele und ereignisbasierte Gateways erhalten keine Auswahlwahrscheinlichkeiten.

**Prozentindikatoren** in den Simulationseinstellungen blendet die Werte an den Sequenzflüssen ein oder aus. Ein Klick auf einen Indikator öffnet die zugehörige Gruppe. Bei bedingten Wahrscheinlichkeiten markiert ein Stern die dargestellte Grundwahrscheinlichkeit. Die Darstellung verändert weder BPMN-XML noch Layout. Die Schalterstellung steht ausschließlich in der CaMundet-Editordatei.

## Darstellung ab A05.1

Zweigfarben verbinden Prozentwerte, Regler, Verteilungsbalken und Diagrammindikatoren. Direkt hinter dem Gateway zeigen kleine Keile die Verlaufsrichtung des ersten nicht leeren Flusssegments. Ihre Länge beträgt bei 100 Prozent Zoom `9 + 18 × Wahrscheinlichkeit` px, höchstens 27 px. Länge und Breite wachsen proportional; die bisherige Ankerposition bleibt erhalten. Sehr kurze erste Segmente begrenzen die Länge zusätzlich, damit der Keil nicht über den nächsten Knick ragt. Bei 0 Prozent erscheint statt eines gefüllten Keils unverändert ein durchgestrichener Kreis. Tooltips nennen den ungekürzten Prozentwert; bei bedingten Wahrscheinlichkeiten bleibt die Kennzeichnung als Grundwahrscheinlichkeit erhalten.

Ressourcenindikatoren, Wahrscheinlichkeitskeile und Prozentwerte lassen sich unabhängig schalten. Keile sind standardmäßig sichtbar, zusätzliche Prozentwerte zunächst ausgeblendet. Bereits gespeicherte Einstellungen für Prozentwerte bleiben erhalten. Alle Schalter stehen ausschließlich in der Editordatei. Zoom und Verschiebungen folgen der nativen Overlay-Transformation; Layoutänderungen berechnen die Position und Richtung neu. BPMN-Pfeile, Flussfarben und Strichstärken bleiben unverändert.

Die Abnahmekopie liegt unter `work/a051/ankuenfte.bpmn`. Geprüft wurden 70, 20 und 10 Prozent, Richtungen nach oben, rechts und unten, Live-Aktualisierung, Nullsymbol und unabhängig schaltbare Anzeigen. Nach der visuellen Freigabe wurde der Größenbereich auf 9 bis 27 px erhöht. Bei 70, 20 und 10 Prozent ergeben sich nun 21,6, 12,6 und 10,8 px. A05.1 ist abgeschlossen.

## Timer

Zwischenereignisse mit Timerdefinition und angeheftete Timer erhalten die Gruppe **Simulationszeiten**. Die Zeitverteilung wird nativ als `processingTime` am Ereignis gespeichert. Ein eigener Kalender ist optional; ohne Zuordnung läuft die Zeit 24/7, ohne automatische Übernahme des Ressourcen-Standardkalenders.

Bei einem angehefteten Timer beschreibt die Zeit die Frist bis zur Auslösung. Unterbrechendes oder nicht unterbrechendes Verhalten bestimmt weiterhin das BPMN-Modell. Ohne Zeitvorgabe löst ein angehefteter Timer nicht aus. Ein gewöhnlicher Zwischentimer wartet ohne Vorgabe 0 Sekunden. Bei einem Timer hinter einem ereignisbasierten Gateway bedeutet eine fehlende Zeit dagegen, dass dieser Pfad nicht auslöst. Timerdefinitionen, Bedingungen und Ausführungslogik im BPMN-XML werden nicht verändert.

## Praktische Prüfung

Geprüft mit Camunda Desktop Modeler **5.51.0 unter Linux**. `examples/ankuenfte.bpmn` und das zugehörige Szenario enthalten einen kleinen konfigurierten Beispielprozess. Alle Zahlen sind Bedienbeispiele, keine erhobenen Prozessdaten.

Die Abnahmekopie liegt unter `work/a05/ankuenfte.bpmn`. Sie übernimmt die Ressourcen, Kalender und Vererbungszustände aus der bisherigen Arbeitskopie. Praktisch geprüft wurden:

1. Exponentielle Ankünfte von fünf auf vier Minuten geändert. Die Rate aktualisierte sich auf etwa 15 Ankünfte pro Stunde; die Instanzgrenze wurde auf 120 gesetzt.
2. XOR-Anteile mit Zahlenfeldern und Regler bearbeitet, den Rest automatisch verteilt und gleiche Anteile gesetzt. Eine ungültige manuelle Summe blieb sichtbar und verhinderte das Speichern. Anschließend wurden 60, 30 und 10 Prozent gespeichert.
3. Prozentindikatoren aus- und wieder eingeblendet und die Gateway-Gruppe durch einen Klick auf einen Indikator geöffnet. Die Darstellung blieb bei 260 und 360 px Panelbreite ohne horizontalen Überlauf. Dunkle Theme-Farben wurden einschließlich der Overlays geprüft.
4. Die simulierte Wartezeit des Zwischenereignisses auf 45 Minuten gesetzt. Die BPMN-Timerdefinition blieb bei `PT30M` unverändert.
5. Den Simulationsbeginn und eine Dauer von sechs Stunden gesetzt. Szenario und Editordatei gespeichert und neu geladen. Die neuen Angaben, Ressourcen, Kalender und Vererbungszustände blieben erhalten.

Ein kurzer automatisierter Round-Trip prüft ergänzend native Szenariovererbung, den Wechsel von Verteilungstypen, XOR-/OR-Regeln und die Trennung der Indikatoroption. Die vorhandenen A03-/A04-Prüfungen bleiben bestehen. Beispiel und gespeicherte Arbeitskopie wurden gegen die Feld- und Zahlenregeln des offiziellen JSON-Schemas geprüft. Das ersetzt nicht den vollständigen Lila-Linter oder einen echten Simulationslauf. A05 ist einschließlich der visuellen Korrekturen abgeschlossen. Die aktuelle A06-Abnahme beschreibt [Simulationsansicht und Szenarien](SIMULATIONSANSICHT.md).

Referenzstand: `AlambritoDito/lila-modeler`, Commit `d5f6f69a294a7a7725d92382da9b0d20521c09fd`, Szenarioversion 1, Engine-Paketversion 1.0.2. Für A05 erneut geprüft: `docs/scenario.schema.json`, `docs/SCENARIO_FORMAT.md`, `docs/SEMANTICS.md`, `packages/engine/src/scenario.ts`, `packages/engine/src/core/sim.ts` und `packages/engine/src/core/distributions.ts`. Das Engine-Paket ist noch nicht eingebunden.
