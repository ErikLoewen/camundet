# Kurze Windows-Abnahme für CaMundet v0.1.0

Voraussetzung: Camunda Desktop Modeler 5.53.0 ist installiert. Verwenden Sie einen eigenen Arbeitsordner. Node.js, npm, Git, OpenCode und Lila werden für diese Prüfung nicht benötigt. Führen Sie die Schritte ohne Administratorrechte aus. Für den grafischen Installer genügt ein Doppelklick auf `CaMundet-v0.1.0-Setup.exe`; die folgenden PowerShell-Befehle beschreiben ausschließlich die ZIP-Alternative. Die native Abnahme einschließlich der fünf Korrekturen ist abgeschlossen; die Schritte dienen als nachvollziehbare Kurzprüfung.

## 1. Installation

Beenden Sie Camunda. Starten Sie `CaMundet-v0.1.0-Setup.exe` per Doppelklick, wählen Sie die Sprache und folgen Sie dem Assistenten. Wählen Sie bei mehreren Profilen das gewünschte Ziel oder geben Sie bei einer portablen Installation den Profilpfad an. Erwartet wird ein erfolgreicher Abschluss des Installers.

Alternativ können Sie das ZIP vollständig entpacken und im entpackten Ordner PowerShell verwenden:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

Die Ausführungsfreigabe gilt nur für diesen Aufruf. Ändern Sie keine systemweite Richtlinie. Bei einem abweichenden Profil ergänzen Sie `-PluginDirectory 'C:\Pfad\zum\Profil\resources\plugins'` und verwenden denselben Pfad bei der Deinstallation. Das PowerShell-Skript wurde nicht eigenständig nativ abgenommen.

## 2. Start

Starten Sie Camunda. Erstellen Sie ein Camunda-7-BPMN-Diagramm mit genau einem Startereignis, einer Aufgabe und einem Endereignis, jeweils durch Sequenzflüsse verbunden. Speichern Sie es im eigenen Arbeitsordner. Öffnen Sie den Reiter **CaMundet** oder **Plugins > CaMundet**. Erwartet wird die Plugin-Oberfläche ohne Fehlermeldung.

## 3. Erfolgreiche Simulation

Erstellen Sie ein Szenario und setzen Sie folgende Vorgaben:

- Startereignis: konstantes Ankunftsintervall von 60 Sekunden und maximal 10 Instanzen.
- Aufgabe: konstante Bearbeitungszeit von 30 Sekunden, keine Ressourcen.
- Simulationseinstellungen: Datum 30. November 2026, Uhrzeit 08:00 und Zeitzone `Europe/Berlin`, Dauer 3600 Sekunden, eine Wiederholung und Zufallsstartwert 42. Neue Szenarien verwenden zunächst die aktuelle lokale Zeit und EUR.

Speichern Sie das Szenario und wählen Sie **Simulation starten**. Erwartet werden der Status **Simulation abgeschlossen**, 10 abgeschlossene und keine unvollständigen Instanzen. Das ist ein Abnahmekriterium, kein vorab behauptetes Testergebnis. Prüfen Sie, ob die Ergebnisansicht geöffnet wird und Ergebnisdateien im Arbeitsordner entstehen.

## 4. Deinstallation

Beenden Sie Camunda. Entfernen Sie CaMundet über die Windows-Einstellungen oder den Inno-Setup-Deinstaller. Bei Nutzung des ZIP-Skripts führen Sie im entpackten Paketordner aus:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -Uninstall
```

Starten Sie Camunda erneut. CaMundet darf nicht mehr geladen werden. BPMN-Datei, Szenario und Ergebnisdateien im Arbeitsordner müssen erhalten bleiben.

Die native Windows-Abnahme mit Camunda Desktop Modeler **5.53.0** ist durch den Nutzer bestätigt: Installation, Deinstallation, lokale Simulation, Ergebnisanalyse, Heatmap, Lila-Import und -Export sowie der Erhalt mehrerer Simulationsläufe funktionieren. Auch die anschließende Nachprüfung aller fünf Korrekturen wurde erfolgreich abgeschlossen. Das umfasst Speichern und Export neuer Szenarien, die Zeit- und Zeitzonenauswahl, die Währungsdarstellung, den vorgeschlagenen Importordnernamen und die native Aktivitätsauswahl bei aktiver Heatmap. Einzelheiten stehen in [Korrekturen aus der Windows-Abnahme](WINDOWS-KORREKTUREN.md). Diese Abnahme gilt für den grafischen Installer, nicht automatisch für die PowerShell-Alternative oder beliebige andere Modeler-Versionen.
