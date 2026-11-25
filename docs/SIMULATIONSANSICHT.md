# Simulationsansicht und Szenarioverwaltung

A05 ist einschließlich der visuellen Korrekturen abgeschlossen. A06 ergänzt eine integrierte Arbeitsumgebung. Die anschließend in A07 integrierte lokale Ausführung beschreibt [Lokale Simulationsausführung](SIMULATIONSENGINE.md).

## Integration und Navigation

**Simulation öffnen** im Properties Panel und **Plugins > CaMundet > Simulation öffnen** öffnen den nativen Panel-Reiter **CaMundet**. Der offizielle Slot `bottom-panel` bindet die Ansicht ein. Es gibt kein zusätzliches Fenster und keine Änderungen an Camundas Anwendungskern. Das Panel lässt sich an seinem oberen Rand vergrößern. Es verwendet den vorhandenen äußeren Scrollbereich; Cards und Listen erzeugen keine zusätzlichen Scrollbereiche.

Die Navigation umfasst **Modellierung**, **Simulation** und **Ergebnisse**. Modellierung schließt das Panel und gibt dem unveränderten Editor wieder den Platz. Simulation enthält die Bereiche Szenarien, Einstellungen und Bereitschaft. Seit A07 führt **Simulation starten** das ausgewählte Szenario lokal aus. Ergebnisse zeigt anschließend eine kompakte Übersicht der tatsächlich verfügbaren Kennzahlen.

Geprüfte Schnittstellen von Camunda Desktop Modeler **5.51.0 unter Linux**: `window.components.Fill`, der Slot `bottom-panel`, `open-panel` und `close-panel`, Client-Ereignisse sowie die native Datei-, Dialog- und Konfigurationsschnittstelle. Der aktive Szenariopfad wird über `config.getForFile` und `config.setForFile` je BPMN-Datei gemerkt. Das verändert weder Szenario noch BPMN-XML.

## Szenarien

Die Liste erfasst Szenariodateien im Modellordner und in Ordnern bereits geöffneter Szenarien. Bekannte Basisdateien aus der geladenen Vererbungskette werden ergänzt. Die Suche ist nicht rekursiv. Cards zeigen Name, optionale Beschreibung und die Basisbeziehung. Das aktive Szenario ist markiert und im Kopf der Ansicht benannt.

- **Erstellen** legt ein eigenständiges natives Szenario an. Name und Dateiziel werden ausdrücklich gewählt. Quantitative Parameter bleiben leer.
- **Öffnen** verwendet Camundas Dateidialog. Beim Wechsel mit ungespeicherten Änderungen muss deren Verwerfen bestätigt werden. Fehlgeschlagenes Laden erhält den bisherigen Zustand.
- **Speichern** sichert Szenario und Editordatei über die bisherigen Dateiprüfungen. Externe Änderungen werden nicht ungeprüft überschrieben.
- **Name** und **Beschreibung** bearbeiten die nativen Szenariofelder. Umbenennen ändert den Anzeigenamen, nicht den Dateipfad. Bestehende Basisverweise bleiben dadurch stabil.
- **Duplizieren** übernimmt den aktuellen Bearbeitungsstand und die Editor-Einstellungen in eine neue Datei, ohne das ursprüngliche Szenario stillschweigend zu speichern. Eine bestehende native Vererbung bleibt erhalten. Relative Modell- und Basisverweise werden bei einem anderen Zielordner angepasst.
- **Ableiten** erzeugt eine native Variante mit `extends`. Vor dem Ableiten einer ungespeicherten Basis wird deren Speichern abgefragt. Hierarchie und Darstellung werden als Ausgangspunkt in die neue Editordatei übernommen; quantitative Parameter werden nicht erfunden.
- **Szenario löschen** verlangt eine Sicherheitsabfrage und verschiebt Szenario und Editordatei in den Betriebssystem-Papierkorb. Ungespeicherte Änderungen und bekannte abhängige Szenarien blockieren den Vorgang. Dateiinhalte werden vor der Aktion erneut abgeglichen. Abhängigkeiten außerhalb der geöffneten Ordner können nicht vollständig erkannt werden; die Rückfrage nennt diese Grenze ausdrücklich.

**Neu laden** liest das aktive Szenario samt Basisdateien und Editor-Einstellungen erneut ein. Beim Verwerfen ungespeicherter Änderungen erscheint eine Rückfrage. Unbekannte Szenariofelder und unbekannte zusätzliche Editor-Einstellungen bleiben bei der Bearbeitung erhalten.

Die beiden Dateien bilden weiterhin keine atomare Dateisystemtransaktion. Scheitert bei einer Neuanlage das Schreiben der zweiten Datei, kann eine unvollständige Dateipaarung zurückbleiben; die bisherige Auswahl wird dadurch nicht ersetzt. Beim Papierkorb-Vorgang wird eine bereits entfernte Editordatei nach Möglichkeit wiederhergestellt, falls das Verschieben der Szenariodatei fehlschlägt. Solche Fehler werden angezeigt.

## Gemeinsame Einstellungen und Schnellzugriff

Beginn, Simulationsdauer, Instanzgrenzen je Startereignis, Wiederholungen, Zufallsstartwert und Währung verwenden dieselben Komponenten und denselben Store wie das Properties Panel. Zeiteinheiten ändern nur die Darstellung. Fehlende optionale Werte erscheinen leer, nicht mit erfundenen Vorgaben. Namen wie `replications`, `seed`, `currency`, `run.start` und `run.duration` bleiben native Lila-Felder.

Ressourcen-Chips öffnen die vorhandenen Ressourcenprofile. Kalender-Schaltflächen öffnen den vorhandenen Kalenderdialog. Startereignisse, aufteilende Gateways und Timer sind direkt erreichbar. Ein Klick wählt das Element im unveränderten Modell aus und öffnet seine CaMundet-Gruppen.

## Bereitschaft

Die Übersicht trennt **blockierende Fehler** und **Hinweise**. Sie prüft die vorhandenen Angaben, statt fehlende Werte zu ergänzen. Dazu gehören Laufgrenzen und Beginn, Instanzzahlen, Zeitverteilungen, Gateway-Summen, Ressourcenbedarf, Kapazitäten, Kalenderverweise und -intervalle sowie fehlende BPMN-IDs. Hinweise auf fehlende Bearbeitungszeiten oder einen nicht vorgegebenen Zufallsstartwert sind keine erfundenen Messwerte.

Ein Fehler oder Hinweis führt möglichst direkt zum betroffenen Element, Ressourcenprofil, Kalender oder Einstellungsbereich. Die Prüfung ist kein vollständiger Lila-Linter. Seit A07 prüft zusätzlich die offizielle Engine Modell und Szenario vor dem tatsächlichen Lauf. Ihre Diagnosen erscheinen ebenfalls in der Übersicht.

## Begrenzte Dateischnittstelle

Camundas native Dateischnittstelle unterstützt Lesen und Schreiben, aber weder Ordnerlisten noch den Papierkorb. Dafür registriert das Hauptprozess-Plugin ein eigenes lokales Electron-Protokoll `camundet-files`. Es lauscht an keinem Netzwerkport und verwendet keinen MCP-Server. Es bietet Szenariolisten und den geprüften Papierkorb-Vorgang; seit A07 vermittelt es zusätzlich Start, Status, Abbruch und Wiederherstellung lokaler Simulationsläufe. Modellpfad, Dateityp, Ordner, bekannte Ableitungen und erwartete Dateiinhalte begrenzen Dateiaktionen; Originalreferenzen unter `fixtures/` sind geschützt.

Eine zufällige Berechtigung gilt nur für den laufenden Modeler-Prozess. Der private Bootstrap liegt temporär als `plugin/.camundet-runtime-<PID>.js` mit Dateirechten `0600`. Das Plugin-Verzeichnis muss beschreibbar sein. Die Datei ist in `.gitignore` ausgeschlossen und wird beim regulären Beenden entfernt. Sie gehört nicht in Sicherungen oder Veröffentlichungen. Andere Plugin-Dateien werden nicht zur Laufzeit verändert. Ein Zugriff ohne Berechtigung wird abgewiesen.

## Praktische Prüfung

Die Abnahmekopie liegt unter `work/a06/ankuenfte.bpmn`. Sie enthält eine Basis, eine unabhängige Kopie und eine native Variante. Alle Zahlen bleiben Bedienbeispiele, keine Simulationsergebnisse.

Praktisch geprüft wurden Navigation, Erstellen eines unvollständigen Szenarios ohne Zahlenvorgaben, Umbenennen, Duplizieren, Ableiten, Szenariowechsel sowie Speichern und erneutes Laden. Wiederholungen wurden zentral geändert und im Properties Panel übernommen. Der Zufallsstartwert wurde umgekehrt im Properties Panel geändert und zentral übernommen. Ressourcen- und Kalenderzugriff verwenden die bestehenden Dialoge. Der Papierkorb-Vorgang wurde mit einer selbst erstellten Prüfdatei abgebrochen und anschließend bestätigt. Ein Protokollzugriff ohne Berechtigung wurde erwartungsgemäß abgewiesen. Die aktive Variante wurde bei einem frischen Start wiederhergestellt. Die Ansicht blieb bei 340 px Inhaltsbreite ohne horizontalen Überlauf; dunkle Theme-Farben wurden geprüft. Das BPMN-XML blieb unverändert.

Ein zusätzlicher kurzer Round-Trip prüft native Vererbung, Kopieren in einen anderen Ordner, unbekannte Felder, Editor-Einstellungen, einen fehlgeschlagenen Wechsel und unvollständige Neuanlagen. Die bisherigen drei gezielten Tests blieben bei A06 bestehen. Die Engine-Integration erfolgte erst in A07. Die visuelle Abnahme von A06 steht weiterhin aus.

Native Referenz bleibt Lila-Szenarioversion 1, geprüft gegen `AlambritoDito/lila-modeler`, Commit `d5f6f69a294a7a7725d92382da9b0d20521c09fd`. Vollständiger Projektimport und -export, Engine-Ausführung, Heatmaps und Kennzahlen sind nicht Teil von A06.
