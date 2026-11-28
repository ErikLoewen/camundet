# Grafischer Windows-Installer für CaMundet v0.1.0

Der Installer `CaMundet-v0.1.0-Setup.exe` enthält das vorkompilierte Plugin, die lokale Lila-Engine und alle neun festgeschriebenen Laufzeitpakete. Er benötigt weder Administratorrechte noch PowerShell, zusätzliche Laufzeitinstallationen oder einen Internetzugang. Camunda selbst wird nicht mitgeliefert.

## Installation und portable Modeler-Versionen

1. Beenden Sie alle Camunda-Modeler-Fenster.
2. Starten Sie die Setup-EXE per Doppelklick und wählen Sie Deutsch oder Englisch.
3. Lassen Sie die optionale Auswahl eines anderen Profils deaktiviert und folgen Sie dem Assistenten.
4. Starten Sie den Camunda Desktop Modeler.

Das Standardziel lautet `%APPDATA%\camunda-modeler\resources\plugins\camundet`. Fehlende Ordner werden angelegt. Es werden weder eine Camunda-EXE noch ein Registry-Eintrag für Camunda verlangt. Der Modeler darf in einem beliebigen Ordner liegen oder erst später heruntergeladen werden. Seine Dateien werden nicht verändert.

Dieser Pfad entspricht dem bestehenden PowerShell-Installer und den offiziellen Camunda-Dokumentationen zu [Plugins](https://docs.camunda.io/docs/components/modeler/desktop-modeler/plugins/) und [Suchpfaden](https://docs.camunda.io/docs/components/modeler/desktop-modeler/search-paths/). Eine portable ZIP-Version verwendet ohne abweichende Konfiguration dasselbe Benutzerprofil. Mehrere Modeler-Versionen können dieses Profil gemeinsam nutzen.

Nur wenn der Modeler mit einem anderen Benutzerprofil gestartet wird, aktivieren Sie im Assistenten **Anderes Modeler-Profil verwenden**. Wählen Sie dessen `resources\plugins\camundet`-Ordner. Alternativ unterstützt Inno Setup `/DIR="C:\Profil\resources\plugins\camundet"`. Das ist kein automatischer Wechsel des Modeler-Profils. Eine registrierte grafische Installation muss vor einem Zielwechsel deinstalliert werden; eine Aktualisierung verwendet ansonsten ihr bisheriges Ziel.

## Aktualisierung und Deinstallation

Eine erneute Ausführung aktualisiert die bekannte CaMundet-Installation im gewählten Profil. Auch bisherige ZIP-/PowerShell-Installationen werden anhand ihrer unveränderten `.camundet-package`-Kennzeichnung erkannt. Fremde Verzeichnisse sowie symbolische Verknüpfungen und Junctions bleiben unangetastet. Der Installer verwendet Inno Setups Dateisicherung und Fehlerbehandlung statt einer rekursiven Verzeichnislöschung.

Zum Entfernen verwenden Sie **Windows-Einstellungen > Apps > Installierte Apps > CaMundet > Deinstallieren**. Der Uninstaller löscht nur seine protokollierten Paketdateien. Nicht paketierte Modelle, Szenarien und Ergebnisse bleiben auch dann erhalten, wenn sie im Plugin-Verzeichnis abgelegt wurden. Andere Plugins werden nicht berührt. Der Erkennungsmarker bleibt erhalten, damit eine erneute Installation neben diesen Arbeitsdateien möglich ist. Der Uninstaller liegt getrennt unter `%LOCALAPPDATA%\CaMundet\Installer`.

Die Erkennung berücksichtigt die üblichen Modeler-Prozessnamen sowie CaMundets bisherige Laufzeitmarker. Es wird kein Prozess automatisch beendet. Nach einem Absturz kann ein verwaister Marker eine Installation weiterhin blockieren. Prüfen Sie in diesem Fall zuerst, dass wirklich kein Modeler mehr läuft. Ein umbenannter Modeler-Prozess ohne geladenes CaMundet lässt sich über diese Erkennung nicht zuverlässig identifizieren.

ZIP, `install.ps1` und `install.sh` bleiben Alternativen. Verwenden Sie für eine grafische Installation möglichst auch den grafischen Uninstaller, damit deren Windows-Eintrag entfernt wird. Die bisherigen Skripte verwalten diesen Eintrag nicht. Arbeitsdateien gehören unabhängig vom Installationsverfahren in eigene Arbeitsordner.

## Reproduzierbarer Build unter Arch Linux

Benötigt werden Node.js ab Version 22, Python 3, Wine mit einer verfügbaren grafischen Sitzung, `rsvg-convert` und FFmpeg. Der Build lädt einmalig den offiziellen Inno-Setup-Compiler **6.7.4** in einen eigenen Wine-Präfix und prüft dessen Download gegen SHA-256 `a549929319f9120716677c685535ca4671e4b937b5fdc87e2585f32d8eb30e8c`. Quelle ist das [offizielle Release](https://github.com/jrsoftware/issrc/releases/tag/is-6_7_4). Beachten Sie bei kommerzieller Nutzung die Lizenzbedingungen des Build-Werkzeugs. Der Compiler gehört nicht zum CaMundet-Laufzeitpaket.

```sh
npm ci --ignore-scripts
npm run package:windows
```

Der bestehende Paketierungsprozess erstellt weiterhin ZIP und Prüfsumme und anschließend zusätzlich die EXE. Vorhandene Paketverzeichnisse werden wie bisher nicht überschrieben. Für ein bereits erzeugtes, aktuelles Paket genügt:

```sh
npm run installer:windows
```

Optional bestimmt `CAMUNDET_INNO_CACHE` den lokalen Werkzeugcache. Alternativ kann `ISCC_PATH` einen vorhandenen Compiler angeben. Die automatische Compilerinstallation und die geprüfte Build-Route verwenden Linux und Wine; ein nativer Windows-Build mit den genannten Bildwerkzeugen ist nicht abgenommen.

Die Inno-Konfiguration liegt in `packaging/camundet.iss`. `scripts/installer-artwork.py` konvertiert ausschließlich die Originale `logo.svg` und `signet.svg` in BMP beziehungsweise ICO. Die SVG-Dateien bleiben unverändert. GitHub-Banner und Streifen werden nicht für die Installer-Gestaltung verwendet. Dateizeitstempel im Installer sind auf einen festen UTC-Zeitpunkt gesetzt. ZIP und EXE erhalten SHA-256-Dateien und separate `.build.json`-Protokolle mit Quellcommit, Lockfile-Hash, Laufzeit-Bundle-Hash, Abhängigkeiten und Datei-Prüfsummen. `BUILD.json` im ZIP benennt den Quellstand. Der Installerbau verlangt einen sauberen Quellbaum und ein Paket desselben Commits. README-Grafiken und Anwendungsscreenshots liegen im ZIP neben der Dokumentation, nicht im installierten Plugin.

## Grenzen der Abnahme

Unter Arch Linux mit Wine wurden die Installation ohne vorhandenen Modeler, die Übernahme einer ZIP-Installation, Aktualisierung, ein abweichendes Profil und Deinstallation gezielt geprüft. Alle 1126 Paketdateien wurden bytegleich installiert. Drei Arbeitsdateien im Plugin-Verzeichnis und ein fremdes Plugin blieben erhalten. Unbekannte Ziele, Laufzeitmarker und ein kontrollierter Windows-Testprozess mit Modeler-Namen blockierten die Installation. Zwei aufeinanderfolgende Builds mit demselben Werkzeugstand waren bytegleich.

Die native Windows-Abnahme mit Camunda Desktop Modeler **5.53.0** wurde durch den Nutzer bestätigt. Geprüft wurden Installation, Deinstallation, lokale Simulation, Ergebnisanalyse, Heatmap, Lila-Import und -Export sowie der Erhalt mehrerer Läufe. Auch die native Nachprüfung aller fünf [Korrekturen](WINDOWS-KORREKTUREN.md) ist erfolgreich abgeschlossen. Die Windows-Kompatibilitätsangabe beruht damit auf einer tatsächlichen Prüfung und nicht nur auf Wine. Daraus folgt keine pauschale Abnahme anderer Modeler-Versionen, aller Windows-Konfigurationen oder des nativen Windows-Build-Verfahrens.

Die Setup-EXE ist nicht codesigniert. Windows SmartScreen kann deshalb einen unbekannten Herausgeber melden oder die Ausführung warnen beziehungsweise gemäß Unternehmensrichtlinie blockieren. Die SHA-256-Prüfsumme bestätigt die Übereinstimmung einer Datei, ersetzt aber keine Herausgebersignatur. Ändern Sie keine unternehmensweiten Sicherheitsrichtlinien, um den Installer auszuführen.
