# Anweisungen für Agenten

Entwickle in kleinen Schritten gemäß `docs/MVP.md`. Prüfe die installierte Camunda-Version und das offizielle Lila-Schema. Halte kompatible Versionen fest.

Verwende die native Plugin-Architektur des Camunda Desktop Modeler. Erstelle weder einen Camunda-Fork noch eine eigene Simulationsengine oder einen eigenen Simulator. Verwende kein BPMN Kit.

Erhalte die Semantik des bestehenden BPMN-XML und das Diagrammlayout. Speichere Szenariodaten im nativen Lila-JSON-Format mit BPMN-IDs als Schlüsseln. Erhalte unbekannte Felder und die Szenariovererbung. Lasse die Originaldateien unter `fixtures/` unverändert.

Erfinde niemals Simulationsergebnisse. Prüfe die Simulationsanbindung mit einem echten Lila-Lauf, sobald der entsprechende Meilenstein erreicht ist. Beschränke Tests auf gezielte Funktionsprüfungen statt einer umfangreichen Testsuite.

Übertrage Änderungen nur mit ausdrücklicher Freigabe per Push oder veröffentliche sie erst nach entsprechender Zustimmung. Speichere keine Zugangsdaten oder sonstigen Geheimnisse in Git.
