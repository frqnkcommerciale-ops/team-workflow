# Adattatore OpenCode CLI per Team Workflow.
# Copia skill, comandi e agenti nella configurazione globale OpenCode e aggiorna il blocco istruzioni in AGENTS.md.
# Uso: .\scripts\installa-opencode.ps1 [-ConfigDir <cartella configurazione OpenCode>]
param(
    [string]$ConfigDir = (Join-Path $env:USERPROFILE '.config\opencode')
)

$ErrorActionPreference = 'Stop'
$origine = (Resolve-Path (Join-Path $PSScriptRoot '..\adapters\opencode')).Path
$inizio = '<!-- team-workflow:begin -->'
$fine = '<!-- team-workflow:end -->'

foreach ($cartella in @('skills', 'commands', 'agents')) {
    $destinazione = Join-Path $ConfigDir $cartella
    New-Item -ItemType Directory -Force $destinazione | Out-Null
}

# Sincronizza le skill: sostituisce solo le cartelle gestite dal plugin.
foreach ($skill in Get-ChildItem (Join-Path $origine 'skills') -Directory) {
    $destinazione = Join-Path (Join-Path $ConfigDir 'skills') $skill.Name
    if (Test-Path $destinazione) { Remove-Item -Recurse -Force $destinazione }
    Copy-Item -Recurse -Force $skill.FullName $destinazione
}

# Sincronizza comandi e agenti.
Copy-Item -Force (Join-Path $origine 'commands\*.md') (Join-Path $ConfigDir 'commands')
Copy-Item -Force (Join-Path $origine 'agents\*.md') (Join-Path $ConfigDir 'agents')

# Inserisce o aggiorna il blocco istruzioni globali senza toccare il resto del file.
$lineeGuida = (Get-Content -Raw -Encoding UTF8 (Join-Path $origine 'rules\GUIDELINES.md')).Trim()
$convenzioneCommit = (Get-Content -Raw -Encoding UTF8 (Join-Path $origine 'rules\commit-convention.md')).Trim()
$blocco = @"
$inizio
$lineeGuida

# Convenzione commit del plugin

$convenzioneCommit
$fine
"@
$fileAgents = Join-Path $ConfigDir 'AGENTS.md'
if (Test-Path $fileAgents) {
    $testo = Get-Content -Raw -Encoding UTF8 $fileAgents
    $regex = '(?s)' + [regex]::Escape($inizio) + '.*?' + [regex]::Escape($fine)
    if ($testo -match $regex) {
        $nuovo = [regex]::Replace($testo, $regex, { param($m) $blocco })
    } else {
        $nuovo = $testo.TrimEnd() + "`n`n" + $blocco + "`n"
    }
} else {
    $nuovo = $blocco + "`n"
}
[System.IO.File]::WriteAllText($fileAgents, $nuovo, [System.Text.UTF8Encoding]::new($false))

$vecchiaSkill = Join-Path $ConfigDir 'skills\company-workflow'
if (Test-Path $vecchiaSkill) {
    Write-Warning "Trovata la vecchia skill $vecchiaSkill : rimuovila se non serve più."
}

Write-Host "Team Workflow installato in OpenCode: $ConfigDir"
