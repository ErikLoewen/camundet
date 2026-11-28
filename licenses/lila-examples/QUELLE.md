# Herkunft und Lizenz der Testreferenzen

Stand: 28. November 2026. Technische Prüfung der öffentlich verfügbaren Nachweise, keine Rechtsberatung.

## Lizenzgrundlage unabhängig von der Engine

Die Dateien unter `fixtures/` sind abgeleitete Exportdaten des Restaurant-Beispiels aus dem offiziellen Repository [AlambritoDito/lila-modeler](https://github.com/AlambritoDito/lila-modeler). Die Lizenz des npm-Pakets `@lila-modeler/engine` allein wäre kein Lizenznachweis für diese Beispieldateien.

Die eigenständige Grundlage ist die Apache-2.0-Lizenz des **Repositorys**. Dessen [README](https://github.com/AlambritoDito/lila-modeler/blob/d5f6f69a294a7a7725d92382da9b0d20521c09fd/README.md), [LICENSE](https://github.com/AlambritoDito/lila-modeler/blob/d5f6f69a294a7a7725d92382da9b0d20521c09fd/LICENSE) und [NOTICE](https://github.com/AlambritoDito/lila-modeler/blob/d5f6f69a294a7a7725d92382da9b0d20521c09fd/NOTICE) nennen **Copyright 2026 Perfer Process** und Apache-2.0. Die gesonderte CC-BY-3.0-Ausnahme betrifft `examples/bizagi-exports/`, nicht `examples/pedido/`. Auch für Marken und Logos gelten eigene Grenzen. Keine dieser Ausnahmen erweitert CaMundets Markenrechte.

Die unveränderten Root-Dateien sind hier als [LICENSE](LICENSE) und [NOTICE](NOTICE) mitgeführt. Die LICENSE ist bereits beim Einführen des Beispiels vorhanden und bytegleich mit dem geprüften aktuellen Stand (SHA256 `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`).

## Belegte Entwicklung upstream

- [3be261845fe6040ddd44be6c97bea282b9113ad8](https://github.com/AlambritoDito/lila-modeler/commit/3be261845fe6040ddd44be6c97bea282b9113ad8), 3. September 2026: Einführung des Restaurant-Benchmarks mit AS-IS und TO-BE.
- [947b4914ce12cd90d430e3ad1ebc185eebfae26a](https://github.com/AlambritoDito/lila-modeler/commit/947b4914ce12cd90d430e3ad1ebc185eebfae26a), 10. September 2026: englische Bezeichnungen, unveränderte Simulationsparameter. Dieser Commit ist die konkrete Vergleichsgrundlage für die lokalen Daten.
- [dad393d4d31f4cf2f47f0652869368cdcecc064b](https://github.com/AlambritoDito/lila-modeler/commit/dad393d4d31f4cf2f47f0652869368cdcecc064b), 14. September 2026: Einführung der Veröffentlichungsregeln. Das entfernte Arbeitsbeispiel betrifft einen anderen Fall, nicht das Restaurant-Beispiel.
- Geprüfter Repositorystand: `d5f6f69a294a7a7725d92382da9b0d20521c09fd`. Die [Beispielrichtlinie](https://github.com/AlambritoDito/lila-modeler/blob/d5f6f69a294a7a7725d92382da9b0d20521c09fd/docs/EXAMPLES_POLICY.md) führt `examples/pedido/` ausdrücklich als eigenes Restaurant-Demo- und Regressionsbeispiel. Die [Beispielbeschreibung](https://github.com/AlambritoDito/lila-modeler/blob/d5f6f69a294a7a7725d92382da9b0d20521c09fd/examples/pedido/README.md) erläutert Modell und Szenarien.

Öffentliche Verfügbarkeit allein wurde nicht als Erlaubnis gewertet. Entscheidend sind Repositorylizenz, dokumentierter Anwendungsbereich und nachgewiesene Inhaltsübereinstimmung.

## Zuordnung aller vorhandenen Dateien

Alle fünf Dateien wurden in CaMundet mit Commit `ec7e469b5fafd4fd456c12a021da6cb3cc0c4437` aufgenommen und seitdem nicht verändert. Die vier losen Dateien stimmen bytegleich mit den gleichnamigen Einträgen in `Sample order.lila` überein.

| Lokale Datei | Nachgewiesene Herkunft und Abweichungen |
| --- | --- |
| `as-is.scenario.json` | Strukturell identisch mit `examples/pedido/as-is.scenario.json` bei `947b4914ce12cd90d430e3ad1ebc185eebfae26a`; ausschließlich JSON-Einrückung geändert. |
| `to-be-3-cajeros.scenario.json` | Strukturell identisch mit der gleichnamigen Upstream-Datei bei demselben Commit; ausschließlich JSON-Einrückung geändert. |
| `model.bpmn` | Dasselbe Upstream-BPMN einschließlich Prozessinhalt, IDs, Dokumentation, Beschriftungen, Koordinaten und Flusswegen. Der Export ändert Leerraum und die Reihenfolge der DI-Kindelemente, setzt `exporter="Lila Modeler"`, `exporterVersion="1.0.1"` und macht die XOR-Markierung mit `isMarkerVisible="true"` explizit. Nach genau diesen Normalisierungen sind die XML-Bäume identisch. |
| `lila-project.json` | Projektmanifest des lokalen Exports: Format 1, `demo-pedido`, Titel `Sample order`, `Process_Restaurante`, Revision 0, Engine 1.0.1. Keine fremde Fachbeschreibung oder personenbezogenen Inhalte. Kein identisches Manifest im geprüften öffentlichen Git-Objektbestand gefunden. |
| `Sample order.lila` | Exportcontainer mit genau den vier vorstehenden Dateien und `runs/d49a6106-46b3-48d0-b27a-b5dfbb037bdd.result.json`. Das ist **nicht** die bytegleiche öffentliche Datei `examples/pedido.lila`; diese verwendet einen anderen Manifeststand und enthält keinen Lauf. |

Der gespeicherte Lauf enthält dasselbe XML und das normalisierte AS-IS-Szenario. Ein echter Vergleichslauf mit der unveränderten Engine 1.0.1, Seed 42 und 30 Wiederholungen reproduziert das Ergebnis bis auf sechs Gleitkommawerte im Bereich etwa `1e-12`; die übrigen Ergebniswerte stimmen überein. Der Lauf enthält keine Namen natürlicher Personen, Zugangsdaten, lokalen Benutzerpfade oder zusätzliche private Falltexte. Er wird nicht als neues CaMundet-Ergebnis ausgegeben.

Die genaue Person, der Exportzeitpunkt und der ursprüngliche Übertragungsweg des Archivs sind aus Git und den Exportmetadaten nicht belegbar. Die Inhaltsherkunft ist dagegen durch den strukturellen Vergleich nachgewiesen. Es wird weder ein bytegleiches Upstream-Original noch eine zusätzliche individuelle Rechtefreigabe behauptet.

## Schlussfolgerung und Pflichten

Die vorhandenen Beispieldaten sind als abgeleitete Fassung des Apache-2.0-lizenzierten Restaurant-Beispiels weiterverwendbar. Das Archiv fügt nur Exportmetadaten und aus diesen Beispielparametern berechnete Ergebnisse hinzu. Es gibt keinen belegten zusätzlichen Fremdinhalt, der einen Ersatz erforderlich macht. Der bisherige pauschale Vorbehalt zu den Fixture-Rechten ist damit anhand der vorstehenden Belege aufgelöst.

Bei Weitergabe des Quellrepositorys müssen Apache-2.0, Copyright und NOTICE erhalten bleiben. Diese Datei dokumentiert die Exportänderungen im Sinne von Apache-2.0 Abschnitt 4. Die Fixtures werden nicht unter CaMundets MIT-Lizenz umdeklariert. Die ursprünglichen Fixture-Dateien bleiben unverändert; sie gehören weiterhin nicht zum installierbaren Runtime-Paket. Auch historische Kopien stammen aus demselben unveränderten Dateisatz. Ein Entfernen nur aus HEAD würde die Git-Historie nicht bereinigen und ist hier weder nötig noch erfolgt.

## SHA256 des unveränderten Dateisatzes

```text
48e944285236609ca42185526a4cc22a7e5cbe9a2a554a5f5be4b8174ed9f6e8  Sample order.lila
5657675c3f63fd32d54470a67842d3971a2583799c1dd56d2745c731b217fc46  as-is.scenario.json
11bd0fb10df97c4076deeafa3c57f4afdd5e95513bcfa2d531b3f27028ea6d62  lila-project.json
b3fda3f412295c6fda2ed4ebe5e3cef6230cab868f414cfbca8b618a909d4326  model.bpmn
d13fb1f1a01ab15ab262f107d23a13d223db3d56fa62a0534f433c51828f6049  to-be-3-cajeros.scenario.json
```

## Testabhängigkeiten

`test/engine.test.cjs` verwendet das lose BPMN und AS-IS für den Vergleich des Workers mit der unveränderten Engine, Speicherung, Analyse und Abbruch. `test/exchange.test.cjs` verwendet das Archiv einschließlich Manifest, Basis, abgeleitetem Szenario und gespeichertem Lauf für Import/Export, Ergebnisübernahme, unbekannte Felder, Binärdaten und Mehrprozess-Zuordnung. Die übrigen fünf Tests benötigen diese Referenzen nicht. Änderungen an den Testeingaben oder der Engine sind für die Lizenzdokumentation nicht erforderlich.
