# CaMundet v0.1.1

Vorbereiteter Stand mit experimenteller macOS-Installation. Eine Veröffentlichung und native Modeler-Abnahmen auf Intel und Apple Silicon stehen aus.

## Änderungen

Linux und macOS verwenden dasselbe vorkompilierte ZIP `camundet-v0.1.1.zip`, dieselbe JavaScript-Nutzlast und dieselben neun festgeschriebenen Laufzeitpakete. Das Installationsskript erkennt das Betriebssystem mit `uname -s`. Unter macOS verwendet es den Plugin-Ordner im Benutzerprofil unter `Library/Application Support`; die bisherige Linux-Pfadauflösung einschließlich XDG, alternativer Profile und Flatpak bleibt erhalten. Explizite `--plugin-dir`-Angaben haben bei Installation, Aktualisierung und Deinstallation Vorrang.

Die optionale Modeler-Erkennung berücksichtigt macOS-App-Bundles. Vor Änderungen muss der Modeler vollständig mit **Cmd+Q** beendet werden. Das Skript verändert weder signierte App-Bundles noch Gatekeeper-Einstellungen und benötigt keine Administratorrechte. Bei fehlgeschlagenem Austausch wird die alte Installation wiederhergestellt. Scheitert auch der Rollback, bleibt die Sicherung erhalten und ihr Pfad wird ausgegeben.

Die Paketierung verwendet die zur Paketversion gehörenden Release Notes. Die CI-Konfiguration prüft auf Linux sowie nativen macOS-Runnern für Intel und Apple Silicon. Nur der Linux-Job erzeugt das gemeinsame ZIP mit SHA256-Datei und Build-Metadaten. Die Pipeline veröffentlicht keine GitHub Releases.

## Unverändert

Simulationslogik, Szenarioformat und Engine `@lila-modeler/engine@1.0.1` bleiben unverändert. Die Plugin-Dateien ändern sich ausschließlich durch Versionsangaben im Descriptor und im erzeugten Branding. Es gibt keine neuen Runtime-Abhängigkeiten oder architekturspezifischen Runtime-Builds.

## Prüfgrenzen

Lokal unter Linux bestanden alle 26 von `npm test` gemeldeten Tests einschließlich der sieben bisherigen Funktionstests. Die 19 vom separaten Installer-Durchlauf gemeldeten Tests bestanden zusätzlich mit einer separat gebauten GNU Bash 3.2.57 unter Linux. Das prüft die Bash-Kompatibilität, nicht die Apple-Variante oder BSD-Werkzeuge. Ein lokaler Paketierungsdurchlauf erzeugte das gemeinsame ZIP; Versionsmarker, Release Notes und relative Dokumentationslinks wurden geprüft. Dieser ZIP-Stand stammt aus einem Arbeitsbaum mit Änderungen und ist kein freigegebenes Release-Artefakt.

Automatisierte Installer-Prüfungen decken die Linux- und Darwin-Pfade, Installation, Aktualisierung, Entfernung, Rollback und den Schutz fremder Installationen ab. Simulierte Darwin-Prüfungen unter Linux sind keine native macOS-Abnahme. Die CI-Konfiguration allein belegt noch keinen erfolgreichen macOS-Durchlauf. Plugin-Oberfläche, Electron-Dateizugriffe und echte Simulationen müssen auf beiden Mac-Architekturen noch praktisch geprüft werden. Eine konkrete macOS-Mindestversion wird deshalb noch nicht zugesichert.

Die bisherige praktische Abnahme von v0.1.0 gilt für Camunda Desktop Modeler 5.51.0 unter Linux und 5.53.0 unter Windows. Es wird keine erneute Produktabnahme von v0.1.1 behauptet. Der Windows-Installer bleibt unsigniert.

Installation und Entfernung sind in der [Installationsanleitung](INSTALLATION.md) beschrieben. Die bisherigen [Lizenznachweise](LIZENZPRUEFUNG.md) gelten weiterhin.
