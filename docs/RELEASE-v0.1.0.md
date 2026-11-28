# CaMundet v0.1.0

Release-Kandidat mit abgeschlossener nativer Windows-Abnahme einschließlich aller fünf Korrekturen unter Camunda Desktop Modeler 5.53.0. Noch nicht als Release veröffentlicht; dafür ist eine gesonderte ausdrückliche Freigabe erforderlich.

CaMundet ergänzt den Camunda Desktop Modeler um vollständig lokale Prozesssimulation mit der offiziellen Engine `@lila-modeler/engine@1.0.1`. Ressourcen, Kalender, Ankünfte und Aufgabenparameter werden in nativen Szenariodateien gespeichert. Ergebnisanalyse, Heatmaps und Szenariovergleiche verwenden tatsächliche Simulationsergebnisse. Native Lila-Projekte und gespeicherte Ergebnisse lassen sich austauschen; MCP und KI bleiben optional.

Das vorkompilierte Paket enthält sämtliche JavaScript-Laufzeitabhängigkeiten. Teilnehmer benötigen keine separate Node.js- oder npm-Installation. Der deutsche und englische Inno-Setup-Assistent installiert offline ohne Administratorrechte im Benutzerprofil und unterstützt auch portable Modeler-Versionen. Seine native Windows-Abnahme mit Camunda Desktop Modeler 5.53.0 ist durch den Nutzer bestätigt. ZIP sowie Shell- und PowerShell-Skripte bleiben als Alternativen erhalten; das PowerShell-Skript ist nicht eigenständig nativ abgenommen.

Eigener Code: MIT. Fremdkomponenten: unverändert MIT beziehungsweise Apache-2.0 mit eigenen Hinweisen. Der von Upstream nachgereichte Lizenztext für `bpmn-auto-layout@1.3.0` vervollständigt den bisher fehlenden Rechtehinweis. Dieser Lizenzblocker ist beseitigt; Einzelheiten stehen in `LIZENZPRUEFUNG.md`. Die Engine benötigt die eingebettete Node-Laufzeit ab Version 22. Es werden weder Camunda selbst noch private Referenzdateien mitgeliefert.
