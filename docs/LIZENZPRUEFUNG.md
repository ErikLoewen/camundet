# Lizenzprüfung für v0.1.0

Stand: 28. November 2026. Dies ist eine technische Prüfung der vorhandenen Lizenznachweise, keine Rechtsberatung.

CaMundets eigener Code steht unter MIT, siehe `LICENSE`. Die Rechte und Lizenzbedingungen eingebundener Komponenten bleiben davon unberührt. Das Paket enthält ausschließlich die neun in `package-lock.json` festgeschriebenen Laufzeitpakete. Deren tatsächliche Versionen werden beim Paketbau geprüft und in `DEPENDENCIES.json` aufgeführt. Entwicklungswerkzeuge, MCP-Server, Originalreferenzen und private Arbeitsdateien werden nicht mitgeliefert.

`@lila-modeler/engine@1.0.1` steht unter Apache-2.0. Seine vollständige LICENSE und NOTICE werden unverändert mitgeführt. `bpmn-moddle@10.3.1`, `moddle@8.2.1`, `moddle-xml@12.3.2`, `min-dash@5.1.0`, `saxen@11.2.0`, `fflate@0.8.3` und `zod@4.6.7` stehen unter MIT. Ihre Lizenztexte und Copyright-Vermerke bleiben in den Paketen und zusätzlich unter `licenses/` erhalten. Die unveränderten Bibliotheken werden nicht unter CaMundets MIT-Lizenz umdeklariert.

## bpmn-auto-layout

Das tatsächlich installierte Paket 1.3.0 bezeichnet seine Lizenz in `package.json` ausdrücklich als MIT und nennt „bpmn.io contributors“ als Autor. Auch die mitgelieferte README nennt MIT. Das ist ein konkreter Lizenznachweis, kein Beleg für fehlende Nutzungsrechte. Die Paketmetadaten werden zusätzlich unter `licenses/bpmn-auto-layout/package.json` aufbewahrt.

Eine gesonderte LICENSE-Datei fehlt im Originalpaket und im zugehörigen Tag `v1.3.0`. Die erneute Prüfung des offiziellen Repositorys hat jedoch den nachgereichten Rechtehinweis gefunden: Commit `9eaa3b13532691b36f75d23806a84ccf53a91979` ergänzt am 8. September 2026 den MIT-Text mit **Copyright (c) 2016-present Camunda Services GmbH** und schließt [Issue #153](https://github.com/bpmn-io/bpmn-auto-layout/issues/153). Dieser Bericht nennt ausdrücklich Version 1.3.0. Damit handelt es sich um eine behobene Dokumentationslücke, nicht um ungeklärte Nutzungsrechte.

Der nachgereichte Originaltext wird unverändert unter `licenses/bpmn-auto-layout/LICENSE` mitgegeben. [Herkunft und Zuordnung](../licenses/bpmn-auto-layout/QUELLE.md) sind dokumentiert. Das originale npm-Archiv wurde per SHA512 gegen das Lockfile geprüft; README und Paketmetadaten stimmen bytegleich mit den installierten Nachweisen überein. Die Bibliothek bleibt unverändert auf Version 1.3.0.

**Der bisherige Lizenzblocker ist damit beseitigt.** Es wurde keine öffentliche Anfrage im Namen des Nutzers erstellt.

## Testreferenzen

Die Engine-Lizenz allein regelt nicht die Herkunft der Beispieldateien. Der gesonderte Vergleich mit dem offiziellen Lila-Repository weist die fünf Dateien unter `fixtures/` als Exportfassung des Restaurant-Beispiels `examples/pedido/` nach. Die Repositorylizenz Apache-2.0 umfasst dieses Beispiel; die dokumentierte CC-BY-3.0-Ausnahme gilt für andere Dateien unter `examples/bizagi-exports/`. Copyright 2026 Perfer Process, LICENSE und NOTICE werden gesondert erhalten. [Herkunft, Commits, Unterschiede und Grenzen der Zuordnung](../licenses/lila-examples/QUELLE.md) dokumentieren auch den gespeicherten Beispielrun. Das konkrete Archiv ist kein bytegleiches Upstream-Artefakt; Exportperson und Exportzeitpunkt sind nicht belegt. Die abgeleiteten Inhalte und ihre Lizenzgrundlage sind nachvollzogen. Ersatz-Fixtures und eine Änderung der Git-Historie sind dafür nicht erforderlich.

## Weitere Grenzen

Camunda Desktop Modeler wird nicht mitgeliefert und bleibt separat zu beziehen. Seine eigenen Lizenz- und Markenhinweise bleiben bestehen. Das Plugin verwendet Camundas bereitgestellte UI-Komponenten, ohne diese erneut zu paketieren. Die Testreferenzen unter `fixtures/` und private Arbeitsdateien fehlen bewusst im installierbaren Paket. Die Rechteprüfung ersetzt keine Freigabe für Push, Veröffentlichung oder eine Änderung der Repository-Sichtbarkeit.
