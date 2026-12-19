# Installa il plugin Team Workflow in Claude CLI come plugin globale utente.
# Uso: .\scripts\installa-claude.ps1 [-Sorgente <owner/repo, URL o percorso locale>]
param(
    [string]$Sorgente = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)

$ErrorActionPreference = 'Stop'

claude plugin marketplace add $Sorgente
if ($LASTEXITCODE -ne 0) { throw "Aggiunta marketplace non riuscita (potrebbe essere già presente): $Sorgente" }

claude plugin install team-workflow@team-workflow
if ($LASTEXITCODE -ne 0) { throw "Installazione del plugin team-workflow non riuscita." }

Write-Host "Plugin team-workflow installato in Claude CLI."
