# CaMundet

CaMundet ist ein eigenständiges Plugin für den Camunda Desktop Modeler zur quantitativen Simulation, Analyse und Optimierung von Geschäftsprozessen. Bearbeitungszeiten, Ressourcen, Kosten, Ankünfte, Verzweigungen und Timer lassen sich konfigurieren und mit der offiziellen lokalen Engine `@lila-modeler/engine@1.0.1` simulieren. Dafür sind weder eine Camunda-Engine noch eine separate Lila-Anwendung, MCP, KI-Zugang oder API-Schlüssel erforderlich.

## Entwicklungsstand

Stand: 27. November 2026. A09.1 ist abgeschlossen. A10 ergänzt nativen Datenaustausch und die praktisch geprüfte Zusammenarbeit mit dem offiziellen Lila-MCP-Server. Die visuelle Abnahme der neuen Funktionen steht aus. A11 wurde nicht begonnen. Geprüfte Anwendung: **Camunda Desktop Modeler 5.51.0 unter Linux**.

**Simulation öffnen** im Properties Panel oder unter **Plugins > CaMundet** öffnet die integrierte Arbeitsumgebung im nativen Camunda-Panel. Dessen oberer Rand lässt sich nach oben ziehen, um mehr Platz zu erhalten. Die Navigation bietet Modellierung, Simulation und eine kompakte Übersicht echter Ergebnisse. Szenario-Cards zeigen Namen, Beschreibungen und Basisbeziehungen. Erstellen, Öffnen, Speichern, Umbenennen, Duplizieren, Ableiten und bestätigtes Verschieben in den Papierkorb verwenden native Szenariodateien mit getrennten Editor-Einstellungen. Details stehen in [Simulationsansicht und Szenarien](docs/SIMULATIONSANSICHT.md).

**Simulation starten** führt den aktuellen Modell- und Parameterstand in einem isolierten Worker-Thread aus. **Abbrechen** fordert den kooperativen Engine-Abbruch an. Fortschrittswerte stammen ausschließlich von der Engine. Native Ergebnisse und Eingabesnapshots werden unter `.camundet-runs/<Lauf-ID>/` neben dem Modell gespeichert. Schnittstellen und Ausführung beschreibt [Lokale Simulationsausführung](docs/SIMULATIONSENGINE.md).

**Ergebnisse** bietet Kennzahlen-Cards, native Zeitstatistiken, sortierbare Aufgaben mit Detailansicht, Ressourcenbalken und die Auswahl gespeicherter Läufe. Die unabhängig schaltbare Heatmap zeigt Bearbeitungszeit, Wartezeit, Aufgabenfixkosten oder Ausführungshäufigkeit direkt im unveränderten Diagramm. Fehlende Beobachtungen bleiben neutral; veränderte Eingabestände werden als veraltet gekennzeichnet. Nicht bereitgestellte Kennzahlen werden nicht geschätzt. Einzelheiten und Kennzahlendefinitionen stehen in [Ergebnisanalyse und Heatmaps](docs/ERGEBNISANALYSE.md).

Das [Analyse-Dashboard](docs/ANALYSE-DASHBOARD.md) zeigt größere Kennzahlen, ein Instanzen-Ringdiagramm, Aufgabenzeiten und eine nachvollziehbare Kostenstruktur. Ausführliche Statistiken sind aufklappbar. Geldbeträge, Prozentwerte und Zeiten verwenden eine einheitliche Anzeigegenauigkeit; die Rohwerte bleiben unverändert.

**Vergleich** stellt einen Referenzlauf und mehrere abgeschlossene Vergleichsläufe gegenüber. Kennzahlen-Cards, gruppierte Zeitbalken, Aufgaben- und Ressourcentabellen zeigen absolute und relative Änderungen. Parameterunterschiede und Warnungen begrenzen die Bewertung bei abweichenden Zeiträumen oder Instanzmengen. Die temporäre Differenz-Heatmap ordnet Aufgaben über BPMN-IDs zu. Sie behauptet keine statistische Signifikanz. Bedienung und echte Abnahmeläufe stehen in [Szenariovergleich](docs/SZENARIOVERGLEICH.md).

Die Oberfläche ist in unabhängig aufklappbare Gruppen gegliedert:

| Gruppe | Allgemeine Ebene | Swimlane und Aufgabe |
| --- | --- | --- |
| Simulationseinstellungen | Szenarioaktionen, Diagrammindikatoren, Beginn, Dauer und Instanzgrenzen | Szenarioaktionen und Diagrammindikatoren |
| Simulationsressourcen | Ressourcen verwalten und Standardzuordnung festlegen | Benötigte Ressourcen zuordnen oder übernehmen |
| Arbeitszeitkalender | Kalender verwalten und Wochenpläne bearbeiten | Direkt aus einem Ressourcenprofil erreichbar |
| Simulationszeiten | Allgemeine Bearbeitungszeit festlegen | Zeit übernehmen oder individuell festlegen |
| Simulationskosten | Allgemeine Fixkosten festlegen | Kosten übernehmen oder individuell festlegen |

Startereignisse erhalten die eigenständige Gruppe **Simulationsankünfte** mit Ankunftsintervallen, berechenbarer Stundenrate und maximaler Instanzanzahl. Exklusive und inklusive Verzweigungen zeigen alle ausgehenden Flüsse unter **Verzweigungswahrscheinlichkeiten**. Zahlenfelder, Regler und ein Verteilungsbalken unterstützen die Bearbeitung. XOR-Anteile ergeben 100 Prozent; OR-Pfade gelten unabhängig. **Prozentindikatoren** schaltet temporäre Werte an den Sequenzflüssen. Unterstützte Timer verwenden die Gruppe **Simulationszeiten** mit den bestehenden Zeitfeldern. BPMN-Timerdefinitionen und Ausführungslogik bleiben unverändert. Einzelheiten stehen in [Ankünfte und Verzweigungen](docs/ANKUENFTE.md).

CaMundet bietet:

- Zentrale Ressourcenprofile mit Name, Ressourcentyp, Farbe, Symbol, Kapazität, Kosten und optionalem Arbeitszeitkalender.
- Allgemeine Vorgaben für Ressourcen, Bearbeitungszeiten und Fixkosten sowie abweichende Einstellungen für Swimlanes und Aufgaben.
- Alle 14 Zeitverteilungen des geprüften Lila-Schemas mit passenden Eingabefeldern, Zeiteinheiten und Validierung.
- Anklickbare Ressourcen-Chips und einblendbare Diagrammindikatoren, die direkt zum Ressourcenprofil führen.
- Das Speichern und erneute Laden nativer Szenariodateien mit getrennten CaMundet-Einstellungen.

Bearbeitungszeiten und Fixkosten werden über Checkboxen individuell aktiviert. Ressourcen unterscheiden weiterhin zwischen Übernahme, eigener Zuordnung und ausdrücklich keinen Ressourcen. Nur passende Eingabefelder werden angezeigt. Mehrere Ressourcen können gemeinsam erforderlich sein oder als Alternativen dienen; kurze Beispiele erklären den Unterschied.

Individuelle Werte bleiben bei Änderungen übergeordneter Vorgaben erhalten. Sie lassen sich ausdrücklich zurücksetzen. Aufgaben ohne Swimlane übernehmen die allgemeinen Einstellungen ihres Prozesses. Mehrere Ressourcen und ihr jeweiliger Einheitenbedarf sind konfigurierbar. Eine Aufgabe kann auch ausdrücklich ohne Ressourcen arbeiten.

Die Ressourcenverwaltung verwendet wiederverwendbare Cards, Chips, Eingabefelder und Profilansichten. Symbole und Farben kennzeichnen Ressourcen durchgehend. Die Komponenten übernehmen die Farbvariablen des Properties Panels. Diagrammindikatoren sind temporäre Overlays; BPMN-Farben, XML und Layout bleiben unverändert.

## Bedienung und Speicherung

Für die allgemeinen Einstellungen den Prozess, seinen Pool oder die freie Diagrammfläche auswählen. Bei mehreren Prozessen lässt sich der gewünschte Prozess in CaMundet auswählen. Ein Klick auf eine Swimlane oder Aufgabe zeigt die passenden Gruppen. Die Herkunft übernommener Werte wird angezeigt. Über **Plugins > CaMundet** sind die allgemeinen Einstellungen, die Ressourcenverwaltung und die Kalender direkt erreichbar. Dafür wird die unterstützte Menü-Erweiterung des Modelers verwendet, kein Umbau der Anwendung.

Ein Stift neben jeder Kalenderauswahl öffnet den gewählten Kalender direkt in einem Dialog. Dort lassen sich einzelne oder mehrere Wochentage bearbeiten, Pausen durch getrennte Arbeitsintervalle darstellen und die regelmäßige Wochenarbeitszeit ablesen. Über das Pluszeichen lässt sich auch unmittelbar ein neuer Kalender erstellen.

**Speichern** sichert das Szenario und die zugehörigen CaMundet-Einstellungen. Das Speichern des BPMN-Modells allein sichert keine Szenarioänderungen. Für die Arbeit werden zwei Dateien verwendet:

- `<Name>.scenario.json`: Native Lila-Simulationsdaten. Die Hierarchie ist in die effektiven Parameter der einzelnen Aufgaben aufgelöst. Farben, Symbole und CaMundet-Schlüssel werden nicht eingefügt.
- `<Name>.scenario.camundet.json`: Editorzustand mit Darstellungsoptionen, Hierarchievorgaben und Vererbungszuständen. Die Simulationsengine benötigt diese Datei nicht. Sie ist erforderlich, um die Bearbeitungshierarchie einschließlich derzeit nicht angewendeter Standards wiederherzustellen.

Beide Dateien sollten gemeinsam gesichert werden. Bestehende Lila-Szenariovererbung über `extends` bleibt erhalten. Nicht betroffene und unbekannte Szenariofelder werden inhaltlich bewahrt. Externe Änderungen, etwa durch einen MCP-Client, werden beim erneuten Laden oder beim Aktivieren des Fensters berücksichtigt. Bei gleichzeitig ungespeicherten Änderungen verhindert der Dateiabgleich ein ungeprüftes Überschreiben. Eine automatische Zusammenführung konkurrierender Änderungen ist nicht implementiert.

Mehr zur Bedienung steht in [Benutzerführung und Wochenplanung](docs/BEDIENUNG.md), [Ressourcen und Vererbung](docs/RESSOURCEN.md), [Bearbeitungszeiten](docs/BEARBEITUNGSZEITEN.md), [Ankünfte und Verzweigungen](docs/ANKUENFTE.md) und [Simulationsansicht und Szenarien](docs/SIMULATIONSANSICHT.md).

## Lokale Installation

Das bereits gebaute Plugin liegt unter `plugin/`. Unter Linux kann es mit dem Plugin-Verzeichnis des Modelers verknüpft werden:

```sh
mkdir -p ~/.config/camunda-modeler/resources/plugins
ln -s /mnt/hdd/projects/camundet/plugin \
  ~/.config/camunda-modeler/resources/plugins/camundet
```

Ein bestehendes Verzeichnis darf nicht überschrieben werden. Die lokale Verknüpfung wurde bei der Umbenennung aktualisiert. Das Plugin-Verzeichnis muss für den privaten Laufzeit-Bootstrap beschreibbar sein. Dessen temporäre Datei wird nicht in Git aufgenommen und beim regulären Beenden entfernt. Nach Änderungen am Hauptprozess-Plugin muss Camunda vollständig neu gestartet werden.

Im Repository zuerst `npm ci --ignore-scripts`, danach `npm run build` ausführen. Dafür ist Node.js ab Version 22 erforderlich. Die Installation muss das Repository mit `plugin/`, `node_modules` und Lizenzhinweisen erhalten; `plugin/` allein genügt für die Engine nicht. Camunda liest das neue Bundle beim nächsten vollständigen Start ein. Die Simulation verwendet Camundas eingebettete Node-Laufzeit. `npm test` führt sieben gezielte Prüfungen einschließlich echtem Engine-Vergleich mit Worker-Abbruch, Vergleichsrechnungen und Datenaustausch aus.

## Beispiel und praktische Abnahme

`examples/ressourcen.bpmn` enthält einen Beispielprozess mit zwei Swimlanes. Das zugehörige Szenario enthält zunächst keine quantitativen Vorgaben und keine Laufkonfiguration. Es dient der Konfiguration, nicht als bereits ausführbares Simulationsprojekt.

`examples/ankuenfte.bpmn` und das zugehörige native Szenario ergänzen ein konfiguriertes Startereignis, ein exklusives Gateway mit drei Wegen und einen Zwischentimer. Die Arbeitskopie für die aktuelle visuelle Abnahme liegt unter `work/a06/ankuenfte.bpmn`. Sie enthält zusätzlich die bisherigen Ressourcen und Kalender mit Pausen sowie Basis, Kopie und abgeleitetes Szenario. Die ausdrücklich eingegebenen Zahlen sind reine Bedienbeispiele, keine erhobenen Prozessdaten und keine Simulationsergebnisse. `work/` wird nicht in Git aufgenommen.

A04.2 verwendet gemeinsame Abstands-, Typografie- und Steuerelementvariablen. Ressourcenzuordnungen bündeln Profilzugriff, Kapazität und Mengenfeld mit Plus/Minus in einer kompakten Zeile. Geerbte Zeiten werden ohne Genauigkeitsverlust in passenden Einheiten angezeigt. Erläuterungen stehen bei Bedarf in Info-Tooltips; Validierungsfehler bleiben sichtbar. Details stehen im [Designsystem](docs/DESIGNSYSTEM.md).

Die sechs praktischen A04.1-Prüfungen umfassen die Gruppen je Ebene, Ressourcenbearbeitung, verständliche Mehrfachzuordnung, direkten Kalenderzugriff, Tageszeiten mit Pausen sowie Speichern und erneutes Laden. Die native Szenariodatei bleibt mit dem offiziellen Schema kompatibel. Vorhandene Zeiten, Kosten und Vererbungszustände bleiben erhalten. BPMN-XML und Originalreferenzen wurden nicht verändert.

## Kompatibilität und KI-Integration

CaMundet tauscht native `.lila`-Projekte, Projektordner mit BPMN und Szenarien sowie gespeicherte Lila-Ergebnisse aus. **Datenaustausch** im CaMundet-Panel erstellt dafür neue Kopien, ohne bestehende Ziele zu überschreiben. Basis und Varianten bleiben erhalten. Zusätzliche Farben, Icons und Hierarchievorgaben liegen weiterhin getrennt; widersprüchliche native Werte müssen vor dem Speichern geprüft werden.

Verwendet wird der [offizielle Lila Modeler](https://github.com/AlambritoDito/lila-modeler) mit dessen [MCP-Server und Dokumentation](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/MCP.md), kein eigener Server. Tatsächlich geprüft sind `@lila-modeler/mcp@1.0.1`, Engine 1.0.1 und Projektformate 1 und 2. CaMundet bleibt ohne MCP, KI-Zugang oder API-Schlüssel vollständig lokal nutzbar. Prüfumfang, Ergebnisse und Grenzen stehen in [Datenaustausch](docs/DATENAUSTAUSCH.md).

### Lila MCP in OpenCode einrichten

Installieren Sie Node.js ab Version 22 mit npm. Führen Sie im gewünschten Projektordner aus:

```sh
opencode mcp add lila -- npx -y @lila-modeler/mcp@1.0.1
opencode mcp list
```

Der Eintrag muss als verbunden erscheinen. Die erste Ausführung lädt das offizielle Paket. Für eine optionale globale Einrichtung ergänzen Sie beim Hinzufügen `--global`. Alternativ verwendet die aktuelle [OpenCode-V2-Konfiguration](https://opencode.ai/v2/docs/mcp-servers) folgende Form in `opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "lila": {
        "type": "local",
        "command": ["npx", "-y", "@lila-modeler/mcp@1.0.1"]
      }
    }
  }
}
```

V2 verwendet `mcp.servers`, nicht Servernamen unmittelbar unter `mcp`. Über `/mcps` lässt sich die Verbindung prüfen. Der lokale Server benötigt keine Cloud-Anmeldung; er liest und schreibt mit den Dateirechten des ausführenden Benutzers. Arbeiten Sie mit Kopien und prüfen Sie schreibende Agentenaktionen.

Exportieren Sie in CaMundet ein `.lila`-Projekt. Lassen Sie den Agenten zuerst `get_project` und `get_scenario` aufrufen, anschließend gezielt `patch_scenario` oder `edit_process`. `run_simulation` mit `saveRun: true` speichert das vollständige Ergebnis im Archiv. Importieren Sie dieses Archiv danach erneut in CaMundet und prüfen Sie gemeldete Konflikte. Bei mehreren Prozessen nennen MCP-Aufrufe zusätzlich deren `process`-Slug. Ein vollständig über `create_process` erzeugtes Projekt lässt sich auf demselben Weg übernehmen.

## Weitere Entwicklung

Die lokale Engine ist integriert. Lila MCP bleibt eine optionale Schnittstelle für OpenCode und andere kompatible Clients.

Die zentrale Simulationsansicht, Szenarioverwaltung, lokale Engine-Ausführung, Ergebnisanalyse, Szenariovergleiche und der native Datenaustausch sind implementiert. CaMundet entwickelt keine eigene Simulationsengine, keinen Camunda-Fork und kein BPMN Kit. Der offene Rechtehinweis zu `bpmn-auto-layout` bleibt ein Blocker für die spätere Veröffentlichung.

Details stehen in [Entwicklungsplanung](docs/MVP.md) und [Architektur](docs/ARCHITEKTUR.md). Für Beiträge gelten die [Anweisungen für Agenten](AGENTS.md).

## Kompatibilität und Referenzen

Die Referenzdateien verwenden die Lila-Projekt- und Szenarioversion **1** und Engine-Version **1.0.1**. A07 verwendet exakt das veröffentlichte npm-Paket **1.0.1**, Apache-2.0, Node.js ab Version 22. Die frühere Formatanalyse bezog sich auf den Quellstand `d5f6f69a294a7a7725d92382da9b0d20521c09fd` mit Paketangabe 1.0.2; dieser wird nicht als Laufzeit eingebunden. Lizenztexte, NOTICE und Abhängigkeitshinweise stehen unter [Drittpakete](THIRD_PARTY_NOTICES.md).

Die Originaldateien unter `fixtures/` dienen der privaten Entwicklung. Ihre Weitergaberechte müssen vor einer Veröffentlichung geklärt werden. Bei einer späteren Engine-Integration sind deren Lizenz- und NOTICE-Dateien einzubeziehen.

Camunda protokolliert beim portablen Camunda-7-Beispiel `Not a Camunda 8 BPMN file` im Camunda-8-Dateiindexer. Außerdem traten Wayland-/Vulkan-Hinweise und Verbindungsfehler zum lokalen Zeebe-Gateway auf. Diese Meldungen verhindern die lokale CaMundet-Simulation nicht; sie verwendet keine Camunda-Engine.

- [Repository](https://github.com/ErikLoewen/camundet)
- [Lila-Engine und Dateiformat](https://github.com/AlambritoDito/lila-modeler)
- [Native Plugin-Architektur des Camunda Modelers](https://github.com/camunda/camunda-modeler-plugin-example)
