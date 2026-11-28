# Kurze Windows-Abnahme für CaMundet v0.1.0

Voraussetzung: Camunda Desktop Modeler 5.51.0 ist installiert. Verwenden Sie einen eigenen Arbeitsordner. Node.js, npm, Git, OpenCode und Lila werden für diese Prüfung nicht benötigt. Führen Sie die Schritte ohne Administratorrechte aus.

## 1. Installation

Beenden Sie Camunda. Entpacken Sie `camundet-v0.1.0.zip` vollständig. Öffnen Sie PowerShell im entpackten Ordner und führen Sie aus:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

Die Ausführungsfreigabe gilt nur für diesen Aufruf. Ändern Sie keine systemweite Richtlinie. Wählen Sie bei mehreren Profilen das gewünschte Ziel. Erwartet wird eine Erfolgsmeldung mit dem Installationspfad. Bei einem abweichenden Profil ergänzen Sie `-PluginDirectory 'C:\Pfad\zum\Profil\resources\plugins'` und verwenden denselben Pfad bei der Deinstallation.

## 2. Start

Starten Sie Camunda. Erstellen Sie ein Camunda-7-BPMN-Diagramm mit genau einem Startereignis, einer Aufgabe und einem Endereignis, jeweils durch Sequenzflüsse verbunden. Speichern Sie es im eigenen Arbeitsordner. Öffnen Sie den Reiter **CaMundet** oder **Plugins > CaMundet**. Erwartet wird die Plugin-Oberfläche ohne Fehlermeldung.

## 3. Erfolgreiche Simulation

Erstellen Sie ein Szenario und setzen Sie folgende Vorgaben:

- Startereignis: konstantes Ankunftsintervall von 60 Sekunden und maximal 10 Instanzen.
- Aufgabe: konstante Bearbeitungszeit von 30 Sekunden, keine Ressourcen.
- Simulationseinstellungen: Beginn `2026-11-30T08:00:00+01:00`, Dauer 3600 Sekunden, eine Wiederholung und Zufallsstartwert 42.

Speichern Sie das Szenario und wählen Sie **Simulation starten**. Erwartet werden der Status **Simulation abgeschlossen**, 10 abgeschlossene und keine unvollständigen Instanzen. Das ist ein Abnahmekriterium, kein vorab behauptetes Testergebnis. Prüfen Sie, ob die Ergebnisansicht geöffnet wird und Ergebnisdateien im Arbeitsordner entstehen.

## 4. Deinstallation

Beenden Sie Camunda. Führen Sie im entpackten Paketordner aus:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -Uninstall
```

Starten Sie Camunda erneut. CaMundet darf nicht mehr geladen werden. BPMN-Datei, Szenario und Ergebnisdateien im Arbeitsordner müssen erhalten bleiben.

Melden Sie Windows-Version, Camunda-Version und für jeden der vier Schritte „bestanden“ oder die genaue Fehlermeldung. Ein Bildschirmfoto der erfolgreichen Ergebnisansicht genügt als zusätzlicher Nachweis. Bis diese Rückmeldung vorliegt, bleibt Windows praktisch ungetestet.
