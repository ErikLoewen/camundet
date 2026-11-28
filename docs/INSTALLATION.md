# CaMundet installieren

## Für Kursteilnehmer

Sie benötigen einen Camunda Desktop Modeler mit eingebettetem Node.js ab Version 22. Geprüft sind **Camunda Desktop Modeler 5.51.0 unter Linux** und der grafische Windows-Installer mit **Camunda Desktop Modeler 5.53.0**. Ältere Modeler-Versionen können eine ungeeignete Laufzeit enthalten. Node.js, npm, Git, OpenCode und Lila müssen nicht zusätzlich installiert werden. Für manuelle Simulationen sind weder KI noch MCP oder ein Internetzugang erforderlich.

1. Laden Sie das zu Ihrem Betriebssystem passende Installationspaket herunter.
2. Beenden Sie den Camunda Modeler.
3. Installieren Sie CaMundet:

   **Windows (empfohlen):** Starten Sie `CaMundet-v0.1.0-Setup.exe` per Doppelklick, wählen Sie die Sprache und folgen Sie dem Assistenten. Administratorrechte sind nicht erforderlich. Der Installer unterstützt Standardprofile, benutzerdefinierte Profilpfade und portable Modeler-Installationen. Da der Installer nicht digital signiert ist, kann Windows eine SmartScreen-Warnung anzeigen.

   **Linux:** Entpacken Sie `camundet-v0.1.0.zip` vollständig und führen Sie im entpackten Ordner `bash install.sh` aus.

   **Windows-Alternative ohne Installer:** Entpacken Sie das ZIP vollständig und führen Sie im entpackten Ordner in PowerShell aus: `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1`. Diese Freigabe gilt nur für diesen Aufruf. Das PowerShell-Skript wurde nicht eigenständig nativ abgenommen.
4. Starten Sie Camunda neu. Öffnen Sie eine BPMN-Datei und unten den Reiter **CaMundet** oder verwenden Sie **Plugins > CaMundet**.

Das Standardziel lautet unter Windows `%APPDATA%\camunda-modeler\resources\plugins\camundet`, unter Linux `${XDG_CONFIG_HOME:-~/.config}/camunda-modeler/resources/plugins/camundet`. Verschiedene Camunda-Programmordner verwenden gewöhnlich dasselbe Benutzerprofil; deshalb wird das Profil ausgewählt, nicht eine ausführbare Datei verändert. Portable oder abweichende Profile geben Sie ausdrücklich an:

```sh
bash install.sh --plugin-dir "/pfad/zum/profil/resources/plugins"
```

```powershell
.\install.ps1 -PluginDirectory 'C:\Pfad\zum\Profil\resources\plugins'
```

Der angegebene Ordner ist immer der übergeordnete Plugin-Ordner. Das Skript ergänzt `camundet` selbst. Andere Plugins werden nicht verändert. Entwickler-Verknüpfungen und nicht eindeutig erkannte Installationen werden nicht überschrieben.

## Erste Simulation

Öffnen oder erstellen Sie in Camunda einen Prozess mit Startereignis, Aufgabe und Endereignis. Speichern Sie die BPMN-Datei in einem eigenen Arbeitsordner. Öffnen Sie CaMundet und erstellen Sie ein Szenario. Legen Sie am Startereignis ein Ankunftsintervall und eine maximale Instanzzahl fest. Geben Sie der Aufgabe eine Bearbeitungszeit. Tragen Sie unter **Simulation > Einstellungen** einen Beginn mit Zeitzonenoffset, eine Dauer und einen Zufallsstartwert ein. Speichern Sie das Szenario und wählen Sie **Simulation starten**. **Ergebnisse** zeigt den tatsächlichen Lauf und bietet die schaltbare Diagramm-Heatmap. Hinweise unter **Bereitschaft** benennen fehlende Vorgaben.

## Aktualisieren und entfernen

Beenden Sie Camunda. Unter Windows führen Sie die neue Setup-EXE erneut aus. Bei der ZIP-Alternative führen Sie das Installationsskript aus dem neuen vollständig entpackten Paket aus. Es ersetzt ausschließlich eine erkannte CaMundet-Installation. Die bisherige Installation wird während des Kopierens vorübergehend gesichert. Bei einem fehlgeschlagenen Austausch versucht das Skript die Wiederherstellung. Ein laufender Plugin-Bootstrap blockiert Aktualisierung und Deinstallation; starten und beenden Sie nach einem Absturz den Modeler regulär, bevor Sie es erneut versuchen.

Deinstallation unter Windows: über Windows-Einstellungen oder den Inno-Setup-Deinstaller; bei Nutzung des ZIP-Skripts alternativ `.\install.ps1 -Uninstall`. Unter Linux: `bash install.sh --uninstall`. Bei einem abweichenden Ziel geben Sie denselben Plugin-Ordner wie bei der Installation an. Modelle, Szenarien, Editordateien und Simulationsergebnisse in Ihren Arbeitsordnern bleiben erhalten.

## Plattformstatus

Linux wurde aus dem entpackten ZIP in einem getrennten Modeler-Profil praktisch geprüft. Die Installation enthielt ausschließlich Paketdateien und eigene Laufzeitabhängigkeiten, keine Verknüpfung zum Entwicklungsrepository. Der echte Lauf `c92a65f7-e07c-48e0-8d5c-dc68f6e0f357` beendete 120 Instanzen mit drei Wiederholungen und Seed 23. Die mittlere Durchlaufzeit betrug 1129092,7783404666 Sekunden, die Gesamtkosten 10931,520015112583 EUR. Der Renderer meldete keine Fehler. Danach wurden Aktualisierung und Deinstallation ausgeführt; ein fremdes Testplugin und alle 17 Arbeitsdateien einschließlich des Ergebnisses blieben unverändert.

Der grafische Inno-Setup-Installer wurde durch den Nutzer mit Camunda Desktop Modeler **5.53.0 unter Windows** praktisch geprüft, einschließlich Deinstallation, Simulation, Ergebnisanalyse, Heatmap, Lila-Austausch und dem Erhalt mehrerer Läufe. Auch alle fünf anschließenden Korrekturen wurden nativ erfolgreich nachgeprüft. Diese Rückmeldung gilt nicht automatisch für die PowerShell-Alternative oder andere Modeler-Versionen. Einzelheiten stehen in der [Windows-Abnahme](WINDOWS-ABNAHME.md). Für macOS wird in v0.1.0 kein geprüftes Installationsskript angeboten.
