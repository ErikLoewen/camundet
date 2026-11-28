# CaMundet

CaMundet ist ein Plugin für den **Camunda Desktop Modeler** zur quantitativen Simulation und Analyse von Geschäftsprozessen. Die Simulation läuft vollständig lokal mit der offiziellen Lila-Engine. **KI, MCP, Cloud-Zugang und API-Schlüssel sind für die manuelle Nutzung nicht erforderlich.**

**Version: v0.1.0, lokaler Abnahmekandidat.** Noch kein öffentliches Release. Der Lizenzhinweis ist vervollständigt; Windows-Abnahme und ausdrückliche Veröffentlichungsfreigabe stehen noch aus. [Lizenzprüfung](docs/LIZENZPRUEFUNG.md) und [kurze Windows-Abnahme](docs/WINDOWS-ABNAHME.md).

![Tatsächliche Paketabnahme in Camunda](docs/screenshots/paket-simulation.png)

## Funktionen

- Bearbeitungszeiten mit 14 nativen Verteilungen, Ankünfte, Timer und Verzweigungswahrscheinlichkeiten.
- Ressourcen, Kosten und Arbeitszeitkalender mit Pausen sowie allgemeine, Swimlane- und Aufgabenvererbung.
- Lokale Simulation mit Wiederholungen, Zufallsstartwert, Fortschritt und Abbruch.
- Ergebnis-Dashboard, Aufgaben- und Ressourcenanalysen sowie temporäre BPMN-Heatmaps.
- Vergleich abgeschlossener Läufe mit absoluten und relativen Veränderungen und Differenz-Heatmap.
- Austausch nativer `.lila`-Projekte, BPMN-Dateien, Szenarien und gespeicherter Ergebnisse.

CaMundet verändert für seine Indikatoren weder BPMN-Farben noch Diagrammlayout. Szenariodaten bleiben getrennt vom Modell; Editorangaben wie Ressourcenfarben und Hierarchievorgaben liegen in eigenen Zusatzdateien. Fehlende Ergebnisse werden nicht erfunden.

## Voraussetzungen und Installation

Erforderlich ist ein separat installierter Camunda Desktop Modeler mit eingebettetem Node.js ab Version 22. **Geprüft: Modeler 5.51.0 unter Linux.** Das ZIP enthält die vorkompilierte Oberfläche, die lokale Engine und sämtliche Laufzeitabhängigkeiten. Teilnehmer benötigen weder Node.js noch npm, Git, OpenCode oder eine zusätzliche Lila-Anwendung.

Entpacken Sie das vollständige Paket, beenden Sie Camunda und starten Sie im entpackten Ordner:

```sh
bash install.sh
```

Unter Windows ist das folgende Skript vorbereitet, aber noch nicht auf Windows abgenommen:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

Das Skript installiert im Benutzerprofil und bietet bei mehreren gefundenen Profilen eine Auswahl an. Standardziele und abweichende portable Profile erklärt die [kurze Installationsanleitung für Kursteilnehmer](docs/INSTALLATION.md). Administratorrechte sind normalerweise nicht erforderlich. Camunda selbst ist nicht Bestandteil des Pakets.

### Aktualisierung und Deinstallation

Beenden Sie Camunda und führen Sie das Installationsskript aus dem neuen Paket erneut aus. Es ersetzt ausschließlich eine erkannte CaMundet-Installation. Andere Plugins und Arbeitsdateien bleiben erhalten. Entwickler-Verknüpfungen werden nicht automatisch überschrieben.

Entfernen: `bash install.sh --uninstall` beziehungsweise `.\install.ps1 -Uninstall`. Bei einem individuellen Ziel geben Sie wieder `--plugin-dir` beziehungsweise `-PluginDirectory` an. BPMN-Dateien, Szenarien und Ergebnisse in Ihren Arbeitsordnern werden nicht gelöscht.

## Erste Prozesssimulation

1. Öffnen oder erstellen Sie einen Prozess mit Startereignis, Aufgabe und Endereignis. Speichern Sie die BPMN-Datei.
2. Öffnen Sie den Reiter **CaMundet** oder **Plugins > CaMundet** und erstellen Sie ein Szenario.
3. Legen Sie Ankünfte und eine Instanzgrenze am Startereignis sowie Bearbeitungszeiten an Aufgaben fest. Ressourcen sind optional.
4. Geben Sie unter **Simulation > Einstellungen** Beginn, Dauer und Zufallsstartwert ein. Prüfen Sie die Hinweise unter **Bereitschaft** und speichern Sie das Szenario.
5. Wählen Sie **Simulation starten**. Unter **Ergebnisse** finden Sie Kennzahlen, Statistiken und die schaltbare Heatmap.

Ein BPMN-Speichervorgang speichert nicht automatisch das Szenario. Bewahren Sie native `*.scenario.json` und die zugehörigen `*.scenario.camundet.json` gemeinsam auf. Neue Läufe liegen unter `.camundet-runs/`; importierte native Lila-Läufe unter `runs/`.

## Lila-Kompatibilität und optionale KI-Integration

CaMundet verwendet den [offiziellen Lila Modeler](https://github.com/AlambritoDito/lila-modeler) beziehungsweise dessen Engine **1.0.1**. Geprüft sind Szenarioformat 1 und Projektformate 1 und 2. **Datenaustausch** importiert und exportiert neue Kopien einschließlich Basisszenarien, Varianten und kompatibler gespeicherter Ergebnisse. Hierarchiekonflikte werden sichtbar aufgelöst, statt externe Werte unbemerkt zu überschreiben.

Für agentische Bearbeitung steht der [offizielle Lila-MCP-Server](https://github.com/AlambritoDito/lila-modeler/blob/main/docs/MCP.md) zur Verfügung. Er ist kein Bestandteil des manuellen Installationspakets. Seine optionale Einrichtung in OpenCode benötigt separat Node.js ab Version 22 und npm:

```sh
opencode mcp add lila -- npx -y @lila-modeler/mcp@1.0.1
opencode mcp list
```

Die aktuelle [OpenCode-V2-Konfiguration](https://opencode.ai/v2/docs/mcp-servers) verwendet `mcp.servers`:

```json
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

Exportieren Sie ein `.lila`-Projekt. Lassen Sie den Agenten es mit `get_project` lesen, gezielt bearbeiten und mit `run_simulation` und `saveRun: true` simulieren. Importieren Sie das bearbeitete Archiv erneut und prüfen Sie Konflikte. Der Server arbeitet mit den Dateirechten seines Benutzers; verwenden Sie Arbeitskopien. Die tatsächliche Prüfung beider Richtungen und ihre Grenzen beschreibt [Datenaustausch](docs/DATENAUSTAUSCH.md).

## Lizenzen und bekannte Einschränkungen

Eigener CaMundet-Code steht unter [MIT](LICENSE). Eingebundene Bibliotheken behalten MIT beziehungsweise Apache-2.0; [Lizenztexte und NOTICE](THIRD_PARTY_NOTICES.md) müssen mitgegeben werden. Markenrechte werden nicht übertragen. Camunda wird separat bezogen.

- Der von Upstream nachgereichte MIT- und Copyright-Hinweis zu `bpmn-auto-layout@1.3.0` wird mitgeführt. Der frühere Lizenzblocker ist beseitigt; die Veröffentlichung erfordert weiterhin eine ausdrückliche Freigabe.
- Windows-Skripte sind vorbereitet, nicht praktisch auf Windows getestet. macOS erhält in dieser Version kein geprüftes Installationsskript.
- Es gelten die BPMN- und Kalendergrenzen der offiziellen Engine. Ein importierbares Modell ist nicht automatisch simulierbar.
- Ergebnisse ohne ausreichende Provenienz werden entsprechend gekennzeichnet. Unterschiede sind kein statistischer Signifikanznachweis.
- Archive über 64 MiB komprimierter Größe werden nicht importiert. Archivimport ist keine Live-Synchronisation.
- Private Originalreferenzen und Arbeitskopien werden nicht mitgeliefert. Keine erfundenen Beispielergebnisse liegen im Paket.

## Weiterführende Dokumentation

- [Installieren](docs/INSTALLATION.md)
- [Release Notes](docs/RELEASE-v0.1.0.md)
- [Simulation](docs/SIMULATIONSENGINE.md), [Ergebnisanalyse](docs/ERGEBNISANALYSE.md) und [Szenariovergleich](docs/SZENARIOVERGLEICH.md)
- [Designsystem](docs/DESIGNSYSTEM.md) und [Entwicklungsplanung](docs/MVP.md)

Entwickler verwenden `npm ci --ignore-scripts`, `npm run build`, `npm test` und `npm run package`. Diese Werkzeuge werden nur für die Entwicklung und Paketvorbereitung benötigt, nicht beim Teilnehmer. Ein bereits vorhandener Paketordner unter `dist/` wird beim erneuten Paketbau nicht überschrieben.
