# Finale Veröffentlichungsvorbereitung für v0.1.0

Stand: 28. November 2026. Dieser Bericht gehört zur Quelldokumentation, nicht in das Installationspaket. Er ist keine Freigabe für Push, GitHub Release oder eine Änderung der Repository-Sichtbarkeit.

## Umfang und unveränderte Laufzeit

Der Funktionsumfang ist eingefroren. Die abschließenden Änderungen betreffen README-Screenshots, Lizenzbelege, Installationshinweise und Build-Metadaten. `src/`, `plugin/`, `package-lock.json`, die Installationsskripte unter `packaging/` und die originale Fixture-Nutzlast bleiben unverändert. Die Version bleibt 0.1.0, die Engine 1.0.1.

Die Nutzerabnahme unter Linux mit Camunda Desktop Modeler 5.51.0 und unter Windows mit 5.53.0 bleibt die Grundlage. Ein neuer Paketbau ist keine erneute native Windows-Abnahme. Deshalb wird zusätzlich der gesamte funktionale Runtime-Dateisatz gegen die zuvor getesteten Artefakte byteweise verglichen. Das Ergebnis, die finalen Dateihashes und der saubere Quellcommit werden in den externen Build- und Verifikationsprotokollen festgehalten.

## Fixture-Rechte

Die [detaillierte Zuordnung](../licenses/lila-examples/QUELLE.md) belegt die Herkunft aus `examples/pedido/` des offiziellen Lila-Repositorys. Repository-LICENSE und NOTICE sind unabhängig von der Engine-Lizenz mitgeführt. Das Exportarchiv ist kein identisches öffentliches Upstream-Artefakt, enthält aber nachweislich das lizenzierte Beispiel, exportbedingte Metadaten und daraus berechnete Ergebnisdaten. Die konkrete Exportperson und der Exportzeitpunkt sind nicht belegt. Die fünf Originaldateien bleiben bytegleich erhalten; Ersatz-Fixtures sind nach dieser Prüfung nicht erforderlich.

Es wurde keine Git-Historie geändert. Ein Löschen nur aus HEAD würde historische Kopien nicht entfernen. Auch diese Kopien gehören zum nachgewiesenen unveränderten Dateisatz. Reale Autorennamen und GitHub-Noreply-Adressen in der Commit-Historie sind öffentliche Urheberzuordnungen, keine Zugangsdaten; sie wurden nicht umgeschrieben.

## Screenshots und README

Alle fünf vorhandenen PNGs unter `docs/screenshots/` wurden visuell und auf zusätzliche PNG-Metadaten geprüft. Sie zeigen ausschließlich Beispielprozesse und die Anwendung: keine Benutzernamen, E-Mail-Adressen, lokalen Benutzerpfade, Zugangsdaten oder privaten Falltexte. Sie enthalten nur IHDR-, IDAT- und IEND-Blöcke, keine EXIF- oder Textfelder. Die Bilddateien bleiben unverändert.

Beide READMEs verwenden `branding-workspace-light.png` und `paket-simulation.png`. Bildbeschreibungen unterscheiden Szenarioverwaltung von tatsächlichen Beispielergebnissen. Die Aufnahmen sind historische Anwendungsaufnahmen (sichtbare Modeler-Version 5.51.1), keine neu erzeugten Abnahmebilder des finalen Builds. Banner, sämtliche 21 Bildüberschriften und das Layout bleiben erhalten.

## Prüfung von b05f844 und Paketierung

Der Audit-Commit ergänzt die fehlende deutsche README und Branding-Dateien im ZIP. Die Lizenzkopie auf der Paketwurzel behebt die relativen Lizenzlinks; Links in den nach oben kopierten Dokumenten werden auf bestehende Paketziele umgeschrieben. Interne Planungsdokumente bleiben ausgeschlossen. Die aktuelle Ergänzung schließt auch diesen Prüfbericht aus.

Der Installer installiert nur die Runtime-Nutzlast. GitHub-Grafiken und die zusätzliche Dokumentation im ZIP verändern nicht den funktionalen Runtime-Code. Lizenzhinweise werden auch in der Runtime erhalten. `BUILD.json` im ZIP und die `.build.json`-Dateien neben beiden Artefakten nennen Quellcommit, Sauberkeitszustand, Lockfile- und Bundle-Hash. Externe Inventare enthalten für jede Paket- beziehungsweise Payload-Datei Länge und SHA256. Der Installerbau weist ein Paket aus einem anderen oder unsauberen Quellstand zurück.

## Abschließende Kontrollen

Vor dem finalen Build bestanden alle sieben Tests, `npm audit --omit=dev` meldete null Schwachstellen und die Syntaxprüfungen der drei Paketierungsskripte waren erfolgreich. Der neu erzeugte UI-Build bleibt bytegleich. Alle 13 funktionalen Runtime-Dateien und 1094 Abhängigkeitsdateien stimmen mit dem bereits praktisch getesteten ZIP überein. Die alte Setup-EXE wurde in einem isolierten Wine-Präfix installiert; sämtliche 1126 Payload-Dateien entsprechen diesem ZIP.

Der erste Wine-Versuch mit einem Ziel über das Z:-Laufwerk wurde von der vorhandenen Verknüpfungsprüfung zurückgewiesen. Ein Ziel im isolierten C:-Laufwerk funktionierte. Wine meldete MESA-EGL-Warnungen zur Grafikinitialisierung, ohne den erfolgreichen Installations- und Dateivergleich zu verhindern. Die Schutzprüfung wurde nicht geändert oder umgangen.

Der finale Build erfolgt nach einem lokalen Commit aus sauberem Quellstand. Die Prüfung danach verifiziert ZIP-CRC, relative Markdown- und Bildlinks, alle mitgeführten Laufzeitabhängigkeiten gegen Lockfile und getestetes Paket, Lizenzdateien, Paketversionen und Runtime-Gleichheit. Ein isolierter Wine-Durchlauf prüft anschließend die neue Installernutzlast; das ist kein nativer Windows-Test.

Die ausgelieferten `.build.json`- und Verifikationsdateien enthalten die konkreten Resultate und Prüfsummen dieses Durchlaufs. Die vorherigen Downloads werden unverändert in einem eindeutig als veraltet gekennzeichneten Archivordner erhalten. Veröffentlichung und Push erfolgen nicht im Rahmen dieses Auftrags.
