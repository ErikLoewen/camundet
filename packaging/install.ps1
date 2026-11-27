param([switch]$Uninstall, [string]$PluginDirectory)
$ErrorActionPreference = 'Stop'
$Modelers = @(Get-Command 'camunda-modeler.exe' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source)
foreach ($Root in @($env:LOCALAPPDATA, $env:ProgramFiles, ${env:ProgramFiles(x86)})) {
  if ($Root) { Get-ChildItem $Root -Directory -Filter '*camunda*' -ErrorAction SilentlyContinue | ForEach-Object { $Exe = Join-Path $_.FullName 'Camunda Modeler.exe'; if (Test-Path $Exe) { $Modelers += $Exe } } }
}
if ($Modelers.Count) { $Modelers | ForEach-Object { Write-Host "Gefundener Modeler: $_" } } else { Write-Host 'Kein Modeler am Standardort gefunden. Prüfen Sie das Zielprofil einer portablen Installation.' }
if (-not $PluginDirectory) {
  $Candidates = @((Join-Path $env:APPDATA 'camunda-modeler\resources\plugins'))
  Get-ChildItem $env:APPDATA -Directory -Filter 'camunda-modeler*' | ForEach-Object {
    $Path = Join-Path $_.FullName 'resources\plugins'
    if ((Test-Path $Path) -and ($Candidates -notcontains $Path)) { $Candidates += $Path }
  }
  if ($Candidates.Count -gt 1) {
    for ($i=0; $i -lt $Candidates.Count; $i++) { Write-Host "$($i+1): $($Candidates[$i])" }
    $Choice = 0
    if (-not [int]::TryParse((Read-Host 'Plugin-Verzeichnis auswählen'), [ref]$Choice) -or $Choice -lt 1 -or $Choice -gt $Candidates.Count) { throw 'Ungültige Auswahl.' }
    $PluginDirectory = $Candidates[$Choice-1]
  } else { $PluginDirectory = $Candidates[0] }
}
New-Item -ItemType Directory -Force $PluginDirectory | Out-Null
$Target = Join-Path (Resolve-Path $PluginDirectory).Path 'camundet'
if (Test-Path $Target) {
  if ((Get-Item $Target).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Verknüpfungen werden nicht verändert.' }
  $Marker = Join-Path $Target '.camundet-package'
  if (-not (Test-Path $Marker) -or (Get-Content $Marker -Raw).Trim() -notmatch '^CaMundet [0-9]+\.[0-9]+\.[0-9]+$') { throw 'Unbekannte Installation bleibt unverändert.' }
  if (Get-ChildItem (Join-Path $Target 'plugin') -Filter '.camundet-runtime-*.js') { throw 'Bitte beenden Sie zuerst den Modeler mit dieser Installation.' }
}
if ($Uninstall) {
  if (Test-Path $Target) { Remove-Item -LiteralPath $Target -Recurse -Force }
  Write-Host 'CaMundet deinstalliert. Modelle und Szenarien bleiben erhalten.'
  exit
}
$Source = Join-Path $PSScriptRoot 'camundet'
if (-not (Test-Path (Join-Path $Source '.camundet-package'))) { throw 'Bitte das vollständige ZIP-Paket entpacken.' }
$Stage = Join-Path $PluginDirectory ('.camundet-install.' + [guid]::NewGuid())
$Backup = Join-Path $Stage 'previous'
try {
  New-Item -ItemType Directory $Stage | Out-Null
  Copy-Item -LiteralPath $Source -Destination (Join-Path $Stage 'camundet') -Recurse
  if (Test-Path $Target) { Move-Item -LiteralPath $Target -Destination $Backup }
  try { Move-Item -LiteralPath (Join-Path $Stage 'camundet') -Destination $Target }
  catch { if (Test-Path $Backup) { Move-Item -LiteralPath $Backup -Destination $Target }; throw }
  Write-Host "CaMundet v0.1.0 installiert: $Target. Starten Sie den Modeler neu."
} finally { if (Test-Path $Stage) { Remove-Item -LiteralPath $Stage -Recurse -Force } }
