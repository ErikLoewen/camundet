# Benutzerführung und Wochenplanung

Für die aktuelle kompakte Gestaltung aus A04.2 gilt ergänzend das [Designsystem](DESIGNSYSTEM.md). Die folgenden fachlichen Abläufe bleiben erhalten. Die kurze Zustandsauswahl heißt nun „Übergeordnet“, „Individuell“ und „Keine“. Der Einheitenbedarf steht direkt in der jeweiligen Ressourcenzuordnung mit Plus- und Minus-Schaltflächen. Erklärungen zur gemeinsamen oder alternativen Verwendung sind über das Info-Symbol erreichbar. Ankünfte, Verzweigungen und Timer aus A05 beschreibt [Ankünfte und Verzweigungen](ANKUENFTE.md).

## Die passende Einstellung finden

Die frühere Sammelgruppe „Simulation“ wurde durch fünf unabhängig aufklappbare Gruppen ersetzt. Auf allgemeiner Ebene erscheinen **Simulationseinstellungen**, **Simulationsressourcen**, **Arbeitszeitkalender**, **Simulationszeiten** und **Simulationskosten**. Bei Swimlanes und Aufgaben entfällt die zentrale Kalenderverwaltung. Kalender bleiben dort direkt über das jeweilige Ressourcenprofil erreichbar.

Die obere Menüleiste bietet unter **Plugins > CaMundet** direkte Zugriffe auf allgemeine Einstellungen, **Ressourcen verwalten** und **Arbeitszeitkalender**. Die Einträge verwenden die native Menü-Erweiterung von Camunda und führen zur passenden allgemeinen Gruppe. Sie ersetzen weder die Anwendung noch deren bestehende Menüs.

## Ressourcen verwalten und zuordnen

Auf allgemeiner Ebene zeigt **Ressourcen verwalten** die verfügbaren Ressourcen. Jede Card nennt unmittelbar Name, Typ und Kapazität; Symbol und Farbe sorgen für Wiedererkennung. Der Stift und der Ressourcen-Chip öffnen das Profil direkt im Dialog.

Die Standardzuordnung für Aufgaben steht getrennt unter der Verwaltung. Bei einer Swimlane oder Aufgabe geht es dagegen nur um die benötigten Ressourcen. Die Auswahl unterscheidet ausdrücklich:

- Die Ressourcen der Swimlane beziehungsweise die allgemeinen Ressourcen verwenden.
- Ressourcen individuell zuordnen.
- Keine Ressourcen verwenden.

Eine fehlende Vorgabe wird nicht als ausdrücklich deaktivierte Ressourcenzuordnung behandelt. Die Herkunft übernommener Werte wird konkret benannt. Individuelle Angaben bleiben bei Änderungen der allgemeinen Vorgaben erhalten und können zurückgesetzt werden.

Der Einheitenbedarf heißt je nach Ressourcentyp **Gleichzeitig benötigte Mitarbeiter**, **Gleichzeitig benötigte Maschinen** oder **Gleichzeitig benötigte Systeme**. Bei einem Bedarf über einer Einheit weist ein kurzer Satz auf die gleichzeitige Belegung hin. Eine Ressource lässt sich direkt aus der Zuordnung heraus neu erstellen, auch wenn keine weitere Ressource zur Auswahl steht.

Bei mehreren zugeordneten Ressourcen steuert eine Checkbox die Verwendung:

- **Alle ausgewählten Ressourcen erforderlich:** Die Aufgabe wartet, bis jede Ressource den eingetragenen Bedarf gleichzeitig bereitstellen kann. Beispiel: Serviceteam und Prüfsystem werden gemeinsam benötigt.
- **Eine der ausgewählten Ressourcen genügt:** Eine verfügbare Alternative übernimmt die Aufgabe mit ihrem eingetragenen Bedarf. Sind mehrere Alternativen frei, gilt die Reihenfolge der Zuordnung. Beispiel: Ist das Serviceteam belegt, kann das Prüfsystem übernehmen.

Diese Bedeutung entspricht `selection: "and"` und `selection: "or"` im nativen Format. Die Auswahl erscheint nur bei mehreren Ressourcen.

## Zeiten und Kosten

Eine Checkbox aktiviert eine eigene Bearbeitungszeit oder individuelle Fixkosten. Ohne eigene Angabe wird die passende übergeordnete Einstellung verwendet. Fehlt auch dort eine Vorgabe, zeigt CaMundet dies ausdrücklich an; es ergänzt keine Zahlen.

Bei Bearbeitungszeiten wird zunächst die Verteilung gewählt. Erst dann erscheinen Zeiteinheit und passende Parameterfelder. Alle bisherigen Verteilungen und Zeiteinheiten bleiben erhalten. Die eigenständige Gruppe **Simulationskosten** verwendet die Bezeichnung **Fixkosten pro Ausführung**.

## Kalender direkt bearbeiten

Jede Kalenderauswahl besitzt einen Stift zum direkten Bearbeiten und ein Pluszeichen zum Erstellen eines Kalenders. Das gilt auch für Kalender schichtabhängiger Kapazitäten. Der Kalender öffnet sich in einem Dialog, ohne dass die zentrale Verwaltung gesucht werden muss. Ein neu erstellter Kalender wird an dieser Auswahl zugeordnet.

Die zentrale Gruppe **Arbeitszeitkalender** ist unabhängig von Ressourcen erreichbar. Vorhandene Kalender lassen sich mehrfach verwenden. Ein neuer Kalender beginnt ohne erfundene Arbeitszeiten.

## Visuelle Wochenplanung

Die Wochenzeitleiste zeigt die regelmäßigen Arbeitsintervalle und ihre Summe. Ein Klick auf einen Wochentag öffnet dessen Zeiten. Zusätzliche Intervalle bilden beispielsweise eine Arbeitszeit von 09:00 bis 12:00 und von 13:00 bis 17:00 ab; die Lücke ist die Pause.

Für gemeinsame Änderungen mehrere Wochentage markieren, die gewünschten Intervalle bearbeiten und **Zeiten für ausgewählte Tage übernehmen** wählen. Die Übernahme ersetzt nur die regelmäßigen Wochenzeiten dieser Tage. Abweichende Zeiten anderer Tage bleiben erhalten. Noch nicht übernommene gemeinsame Änderungen müssen vor dem Schließen oder Speichern übernommen oder verworfen werden.

Die Wochenstunden zählen überlappende Intervalle nicht doppelt. Die Anzeige beschreibt den regelmäßigen Wochenplan, nicht eine Simulation oder eine konkrete Kalenderwoche mit Feiertagen. Vorhandene Monats-, Datums-, Feiertags- und sonstige Kalenderangaben bleiben erhalten. Zusätzliche Regeln sind gesondert sichtbar; Wochenänderungen überschreiben sie nicht. Eine Endzeit muss nach der Startzeit liegen. Eine Nachtschicht benötigt getrennte Intervalle an den jeweiligen Tagen.

Gespeichert werden ausschließlich native Kalenderintervalle mit `days`, `from` und `to`; bestehende zusätzliche Regeln bleiben in ihrem Originalformat. Die grafische Zeitleiste erzeugt keine eigenen Simulationsparameter.

## Praktische Abnahme von A04.1

Die aktuelle Arbeitskopie liegt unter `work/a041/ressourcen.bpmn`. Sie enthält mehrere Ressourcen sowie die Kalender „Servicezeiten“ und „Spätdienst“. Die eingetragenen Zahlen sind Bedienbeispiele, keine erhobenen Prozessdaten.

1. Die fünf allgemeinen und vier kontextbezogenen Gruppen auf Prozess-, Swimlane- und Aufgabenebene geprüft. Gruppen unabhängig geöffnet und die native CaMundet-Menüaktion verwendet.
2. Eine Ressource unmittelbar aus einer Zuordnung erstellt und Name, Typ, Kapazität, Farbe und Kosten im Dialog bearbeitet.
3. Mehrere Ressourcen mit verständlichem Einheitenbedarf zugeordnet und die gemeinsame beziehungsweise alternative Verwendung samt Beispielen geprüft.
4. Den gewählten Kalender per Stift direkt aus einem Ressourcenprofil geöffnet.
5. Einzelne Tageszeiten, Pausen und gemeinsame Zeiten mehrerer Wochentage bearbeitet. Zeitleiste und Wochenstunden geprüft. Einen zweiten Kalender direkt am Ressourcenprofil erstellt und zugeordnet.
6. Gespeichert und erneut geöffnet. Vorhandene Zeiten, Kosten, Vererbungszustände und neue Kalenderdaten wurden wiederhergestellt. Die native Szenariodatei bleibt schema-kompatibel; das BPMN-Modell und Originalreferenzen bleiben unverändert.

A04 und A05 einschließlich der visuellen Korrekturen sind abgeschlossen. Die aktuelle A06-Abnahme beschreibt [Simulationsansicht und Szenarien](SIMULATIONSANSICHT.md). Ein echter Simulationslauf ist nicht Teil dieser Prüfung.
