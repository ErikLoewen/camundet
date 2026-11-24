# Anweisungen für Agenten

Das Produkt heißt **CaMundet**, das Repository `camundet`. Verwende Lila nicht als Teil des Produktnamens, sondern nur im Zusammenhang mit Engine, Dateikompatibilität, MCP-Schnittstelle und Lizenzierung.

Entwickle in kleinen Schritten gemäß `docs/MVP.md`. Prüfe die installierte Camunda-Version und das offizielle Lila-Schema. Halte kompatible Versionen fest.

Verwende die native Plugin-Architektur des Camunda Desktop Modeler. Erstelle weder einen Camunda-Fork noch eine eigene Simulationsengine oder einen eigenen Simulator. Verwende kein BPMN Kit.

Die geplante Simulationsausführung integriert das offizielle Paket `@lila-modeler/engine` lokal. Sie darf keine zusätzliche Lila-Anwendung, keinen MCP-Server und keinen KI-Zugang voraussetzen. MCP bleibt optional. Geplante Funktionen stehen in `docs/ARCHITEKTUR.md`; implementiere sie erst im beauftragten Meilenstein.

Erhalte die Semantik des bestehenden BPMN-XML und das Diagrammlayout. Speichere Szenariodaten im nativen Lila-JSON-Format mit BPMN-IDs als Schlüsseln. Erhalte unbekannte Felder und die Szenariovererbung. Lasse die Originaldateien unter `fixtures/` unverändert.

Löse CaMundets Prozess-, Swimlane- und Aufgabenvererbung für die Simulationsdatei in effektive Aufgabenparameter auf. Speichere Darstellungsoptionen, Hierarchievorgaben und Vererbungszustände getrennt in der CaMundet-Editordatei. Trage keine Plugin-Schlüssel in das native Szenario oder das BPMN-Modell ein. Erhalte stabile Ressourcen- und BPMN-IDs. Überschreibe keine extern durch MCP oder andere Programme geänderten Dateien ohne erneutes Laden und Prüfung.

Verwende die gemeinsamen UI-Komponenten aus `src/ui.js`. Cards, Chips, Symbole und Farben müssen einen funktionalen Zweck erfüllen und Ressourcen konsistent kennzeichnen. Berücksichtige schmale Panels sowie helle und dunkle Oberflächen. Verwende ausschließlich temporäre Overlays für Diagrammindikatoren.

Beachte das kompakte Designsystem aus `docs/DESIGNSYSTEM.md`: gemeinsame Abstands- und Größenvariablen, einheitliche Eingabefelder, kompakte Zuordnungen und keine verschachtelten Scrollbereiche. Erklärungen gehören bei Bedarf in zugängliche Info-Tooltips; wichtige Validierungsfehler müssen direkt am betroffenen Feld sichtbar sein.

Erhalte die fünf eigenständigen Gruppen aus A04.1. Zentrale Ressourcen- und Kalenderverwaltung gehören auf die allgemeine Ebene. Binäre Einstellungen verwenden Checkboxen statt Dropdowns. Kalenderauswahlen müssen einen direkten Bearbeiten- und Erstellen-Zugriff behalten. Wochenplanung und Pausen verwenden native Kalenderintervalle; Zeitlinien sind nur eine Darstellung, keine eigene Simulationslogik.

Lade `humanizer-de` für neue deutsche UI-Texte und Dokumentation. Schreibe natürlich und fachlich präzise. Zeige keine internen Entwicklungsinformationen in der Oberfläche. Übersetze keine Codebezeichner, Schemaschlüssel oder Schnittstellen.

Erfinde niemals Simulationsergebnisse. Prüfe die Simulationsanbindung mit einem echten Lila-Lauf, sobald der entsprechende Meilenstein erreicht ist. Beschränke Tests auf gezielte Funktionsprüfungen statt einer umfangreichen Testsuite.

Übertrage Änderungen nur mit ausdrücklicher Freigabe per Push oder veröffentliche sie erst nach entsprechender Zustimmung. Speichere keine Zugangsdaten oder sonstigen Geheimnisse in Git.
