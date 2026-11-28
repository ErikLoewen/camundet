# CaMundet v0.1.0

Lokaler Release-Kandidat. Noch nicht veröffentlicht. Windows-Abnahme und ausdrückliche Veröffentlichungsfreigabe stehen aus.

CaMundet ergänzt den Camunda Desktop Modeler um vollständig lokale Prozesssimulation mit der offiziellen Engine `@lila-modeler/engine@1.0.1`. Ressourcen, Kalender, Ankünfte und Aufgabenparameter werden in nativen Szenariodateien gespeichert. Ergebnisanalyse, Heatmaps und Szenariovergleiche verwenden tatsächliche Simulationsergebnisse. Native Lila-Projekte und gespeicherte Ergebnisse lassen sich austauschen; MCP und KI bleiben optional.

Das vorkompilierte Paket enthält sämtliche JavaScript-Laufzeitabhängigkeiten. Teilnehmer benötigen keine separate Node.js- oder npm-Installation. Installationsskripte für Linux und Windows unterstützen Installation, Aktualisierung und Entfernung im Benutzerprofil. Windows bleibt bis zur tatsächlichen Abnahme ausdrücklich ungetestet.

Eigener Code: MIT. Fremdkomponenten: unverändert MIT beziehungsweise Apache-2.0 mit eigenen Hinweisen. Der von Upstream nachgereichte Lizenztext für `bpmn-auto-layout@1.3.0` vervollständigt den bisher fehlenden Rechtehinweis. Dieser Lizenzblocker ist beseitigt; Einzelheiten stehen in `LIZENZPRUEFUNG.md`. Die Engine benötigt die eingebettete Node-Laufzeit ab Version 22. Es werden weder Camunda selbst noch private Referenzdateien mitgeliefert.
