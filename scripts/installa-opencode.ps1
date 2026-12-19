# Adattatore OpenCode CLI per Team Workflow.
# Installa il plugin OpenCode, le skill, i comandi e gli agenti nella configurazione globale.
# Uso: .\scripts\installa-opencode.ps1 [-ConfigDir <cartella configurazione OpenCode>]
param(
    [string]$ConfigDir = (Join-Path $env:USERPROFILE '.config\opencode')
)

$ErrorActionPreference = 'Stop'
$origine = (Resolve-Path (Join-Path $PSScriptRoot '..\adapters\opencode')).Path

foreach ($cartella in @('skills', 'commands', 'agents', 'plugins')) {
    New-Item -ItemType Directory -Force (Join-Path $ConfigDir $cartella) | Out-Null
}

# Copia il plugin OpenCode vero e proprio: viene rilevato da /plugins e da `opencode plugin list`.
$destinazionePlugin = Join-Path (Join-Path $ConfigDir 'plugins') 'team-workflow'
if (Test-Path $destinazionePlugin) { Remove-Item -Recurse -Force $destinazionePlugin }
Copy-Item -Recurse -Force (Join-Path $origine 'plugin\team-workflow') $destinazionePlugin

# Sincronizza le skill: sostituisce solo le cartelle gestite dal plugin.
foreach ($skill in Get-ChildItem (Join-Path $origine 'skills') -Directory) {
    $destinazione = Join-Path (Join-Path $ConfigDir 'skills') $skill.Name
    if (Test-Path $destinazione) { Remove-Item -Recurse -Force $destinazione }
    Copy-Item -Recurse -Force $skill.FullName $destinazione
}

# Sincronizza comandi e agenti.
Copy-Item -Force (Join-Path $origine 'commands\*.md') (Join-Path $ConfigDir 'commands')
Copy-Item -Force (Join-Path $origine 'agents\*.md') (Join-Path $ConfigDir 'agents')

Write-Host "Plugin Team Workflow installato in OpenCode: $ConfigDir"
