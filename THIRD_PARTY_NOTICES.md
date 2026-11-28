# Hinweise zu eingebundenen Paketen

CaMundet verwendet `@lila-modeler/engine` **1.0.1** unverändert als lokale Simulationsbibliothek. Das Paket stammt von Perfer Process und steht unter Apache-2.0. Die unveränderten Dateien [LICENSE](licenses/lila-modeler--engine/LICENSE) und [NOTICE](licenses/lila-modeler--engine/NOTICE) werden mitgeführt. CaMundet ist kein Fork der Engine.

Die über `package-lock.json` festgeschriebenen Laufzeitabhängigkeiten behalten ihre jeweiligen Rechte und Lizenzbedingungen:

| Paket | Version | Lizenz | Mitgeführte Hinweise |
| --- | --- | --- | --- |
| `@lila-modeler/engine` | 1.0.1 | Apache-2.0 | `licenses/lila-modeler--engine/` |
| `bpmn-auto-layout` | 1.3.0 | MIT, Originaltext von Upstream nachgereicht | `licenses/bpmn-auto-layout/` einschließlich LICENSE und Herkunft |
| `bpmn-moddle` | 10.3.1 | MIT | `licenses/bpmn-moddle/` |
| `moddle` | 8.2.1 | MIT | `licenses/moddle/` |
| `moddle-xml` | 12.3.2 | MIT | `licenses/moddle-xml/` |
| `min-dash` | 5.1.0 | MIT | `licenses/min-dash/` |
| `saxen` | 11.2.0 | MIT | `licenses/saxen/` |
| `fflate` | 0.8.3 | MIT | `licenses/fflate/` |
| `zod` | 4.6.7 | MIT | `licenses/zod/` |

Die Lizenzdateien wurden aus den installierten Paketen unverändert übernommen. Für `bpmn-auto-layout@1.3.0` wird zusätzlich der von Upstream nachgereichte Originaltext unter `licenses/bpmn-auto-layout/LICENSE` mitgegeben: MIT, Copyright (c) 2016-present Camunda Services GmbH. Commit `9eaa3b13532691b36f75d23806a84ccf53a91979` schließt den ausdrücklich auch Version 1.3.0 betreffenden Fehlerbericht #153. Die Bibliotheksdateien bleiben unverändert; der frühere Lizenzblocker ist beseitigt. Einzelheiten stehen im [Herkunftsnachweis](licenses/bpmn-auto-layout/QUELLE.md), der auch im installierten Plugin enthalten ist.

Die Testreferenzen unter `fixtures/` stammen aus dem Restaurant-Beispiel des offiziellen Lila-Repositorys und stehen als abgeleitete Exportfassung unter dessen Apache-2.0-Lizenz, nicht unter CaMundets MIT-Lizenz. Diese Zuordnung beruht auf der Repositorylizenz und dem Inhaltsvergleich, nicht allein auf der Lizenz des Engine-Pakets. Herkunft, Exportänderungen und Prüfsummen stehen unter [Beispielnachweise](licenses/lila-examples/QUELLE.md). Copyright 2026 Perfer Process; die unveränderten [LICENSE](licenses/lila-examples/LICENSE) und [NOTICE](licenses/lila-examples/NOTICE) sind erhalten. Die Fixtures gehören nur zum Quellrepository und werden nicht als Runtime-Dateien installiert.

Bei einer Weitergabe müssen diese Hinweise, die Engine-Lizenz und deren NOTICE sowie die Lizenzdateien der mitgelieferten Abhängigkeiten erhalten bleiben. Eigener CaMundet-Code steht unter MIT. Markenrechte werden nicht übertragen. CaMundet ist unabhängig von Camunda und Lila Modeler.
