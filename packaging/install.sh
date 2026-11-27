#!/usr/bin/env bash
set -euo pipefail
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
modelers=()
while IFS= read -r executable; do [[ -z "$executable" ]] || modelers+=("$executable"); done < <(type -aP camunda-modeler 2>/dev/null || true)
for executable in /opt/camunda-modeler/camunda-modeler "$HOME"/Applications/camunda-modeler*/camunda-modeler; do
  [[ ! -x "$executable" ]] || modelers+=("$executable")
done
if ((${#modelers[@]})); then printf 'Gefundener Modeler: %s\n' "${modelers[@]}"; else printf 'Kein Modeler am Standardort gefunden. Prüfen Sie das Zielprofil Ihrer portablen Installation.\n'; fi
action=install
parent=''
while (($#)); do
  case "$1" in
    --uninstall) action=uninstall; shift ;;
    --plugin-dir) parent=${2:?Bitte ein Plugin-Verzeichnis angeben.}; shift 2 ;;
    *) printf 'Aufruf: bash install.sh [--uninstall] [--plugin-dir VERZEICHNIS]\n' >&2; exit 1 ;;
  esac
done
if [[ -z "$parent" ]]; then
  candidates=("${XDG_CONFIG_HOME:-$HOME/.config}/camunda-modeler/resources/plugins")
  for directory in "$HOME"/.config/camunda-modeler*/resources/plugins "$HOME"/.var/app/*camunda*/config/camunda-modeler/resources/plugins; do
    [[ -d "$directory" ]] || continue
    [[ "$directory" == "${candidates[0]}" ]] || candidates+=("$directory")
  done
  if ((${#candidates[@]} > 1)); then
    printf 'Mehrere Modeler-Profile gefunden. Wählen Sie das gewünschte Plugin-Verzeichnis.\n'
    select parent in "${candidates[@]}"; do [[ -n "$parent" ]] && break; done
  else parent=${candidates[0]}; fi
fi
mkdir -p -- "$parent"
parent=$(cd -- "$parent" && pwd -P)
target="$parent/camundet"
if [[ -L "$target" ]]; then printf 'Symbolische Verknüpfung wird nicht verändert: %s\n' "$target" >&2; exit 1; fi
if [[ -e "$target" ]]; then
  [[ -f "$target/.camundet-package" ]] && grep -Eq '^CaMundet [0-9]+\.[0-9]+\.[0-9]+$' "$target/.camundet-package" || { printf 'Unbekannte Installation bleibt unverändert: %s\n' "$target" >&2; exit 1; }
  if compgen -G "$target/plugin/.camundet-runtime-*.js" >/dev/null; then printf 'Bitte beenden Sie den Modeler mit dieser Installation zuerst.\n' >&2; exit 1; fi
fi
if [[ "$action" == uninstall ]]; then
  if [[ -d "$target" ]]; then
    backup=$(mktemp -d "$parent/.camundet-uninstall.XXXXXXXX")
    mv -- "$target" "$backup/camundet"
    rm -rf -- "$backup"
  fi
  printf 'CaMundet deinstalliert. Modelle und Szenarien bleiben erhalten.\n'; exit
fi
[[ -f "$root/camundet/.camundet-package" ]] || { printf 'Bitte das vollständige ZIP-Paket entpacken.\n' >&2; exit 1; }
stage=$(mktemp -d "$parent/.camundet-install.XXXXXXXX")
trap '[[ ! -d "$stage" ]] || rm -rf -- "$stage"' EXIT
cp -a -- "$root/camundet" "$stage/camundet"
if [[ -d "$target" ]]; then mv -- "$target" "$stage/previous"; fi
if ! mv -- "$stage/camundet" "$target"; then
  [[ ! -d "$stage/previous" ]] || mv -- "$stage/previous" "$target"
  exit 1
fi
printf 'CaMundet v0.1.0 installiert: %s\nStarten Sie den Camunda Modeler neu.\n' "$target"
