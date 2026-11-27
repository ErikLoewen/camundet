# Lizenzprüfung für v0.1.0

Stand: 27. November 2026. Dies ist eine technische Prüfung der vorhandenen Lizenznachweise, keine Rechtsberatung.

CaMundets eigener Code steht unter MIT, siehe `LICENSE`. Die Rechte und Lizenzbedingungen eingebundener Komponenten bleiben davon unberührt. Das Paket enthält ausschließlich die neun in `package-lock.json` festgeschriebenen Laufzeitpakete. Deren tatsächliche Versionen werden beim Paketbau geprüft und in `DEPENDENCIES.json` aufgeführt. Entwicklungswerkzeuge, MCP-Server, Originalreferenzen und private Arbeitsdateien werden nicht mitgeliefert.

`@lila-modeler/engine@1.0.1` steht unter Apache-2.0. Seine vollständige LICENSE und NOTICE werden unverändert mitgeführt. `bpmn-moddle@10.3.1`, `moddle@8.2.1`, `moddle-xml@12.3.2`, `min-dash@5.1.0`, `saxen@11.2.0`, `fflate@0.8.3` und `zod@4.6.7` stehen unter MIT. Ihre Lizenztexte und Copyright-Vermerke bleiben in den Paketen und zusätzlich unter `licenses/` erhalten. Die unveränderten Bibliotheken werden nicht unter CaMundets MIT-Lizenz umdeklariert.

## bpmn-auto-layout

Das tatsächlich installierte Paket 1.3.0 bezeichnet seine Lizenz in `package.json` ausdrücklich als MIT und nennt „bpmn.io contributors“ als Autor. Auch die mitgelieferte README nennt MIT. Das ist ein konkreter Lizenznachweis, kein Beleg für fehlende Nutzungsrechte. Die Paketmetadaten werden zusätzlich unter `licenses/bpmn-auto-layout/package.json` aufbewahrt.

Eine gesonderte LICENSE-Datei mit zugehörigem Copyright-Vermerk fehlt jedoch sowohl im npm-Paket als auch im geprüften Upstream-Tag `v1.3.0` und dem zuvor dokumentierten Quellstand. Der Abruf von `https://raw.githubusercontent.com/bpmn-io/bpmn-auto-layout/v1.3.0/LICENSE` ergab 404; die Dateiliste des Tags enthält keinen LICENSE-/NOTICE-Eintrag. Ein eigener Copyright-Vermerk oder ein angeblich von Upstream gelieferter Lizenztext wird deshalb nicht erfunden.

**Unterscheidung:** Die MIT-Lizenzentscheidung ist dokumentiert. Offen ist die vollständige, verifizierbare Zusammenstellung des weiterzugebenden Rechtehinweises. Es wurde weder eine gegenteilige Lizenz noch ein ausdrückliches Nutzungsverbot gefunden. Aus der Dokumentationslücke folgt nicht automatisch, dass die Nutzung verboten wäre. Sie wird hier vorsorglich trotzdem als Freigabeblocker behandelt.

Vor einer Veröffentlichung muss der Rechtehinweis aus einer belastbaren Upstream-Quelle ergänzt oder durch eine Bestätigung der Verantwortlichen geklärt werden. Es wurde keine öffentliche Anfrage oder Issue im Namen des Nutzers veröffentlicht. Das vorbereitete ZIP ist daher ausschließlich ein lokaler Abnahmekandidat, keine zur Weitergabe freigegebene Veröffentlichung.

## Weitere Grenzen

Camunda Desktop Modeler wird nicht mitgeliefert und bleibt separat zu beziehen. Seine eigenen Lizenz- und Markenhinweise bleiben bestehen. Das Plugin verwendet Camundas bereitgestellte UI-Komponenten, ohne diese erneut zu paketieren. Die Referenzdateien unter `fixtures/` und daraus übernommene private Arbeitsdateien fehlen bewusst im Paket. Vor einer öffentlichen Freigabe sind außerdem Windows-Abnahme und die abschließende Zustimmung des Repository-Inhabers erforderlich.
