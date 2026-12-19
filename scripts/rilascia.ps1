# Crea e pubblica una release GitHub per Team Workflow.
# Uso: .\scripts\rilascia.ps1 0.1.0
param(
    [Parameter(Mandatory = $true)]
    [string]$Versione
)

$ErrorActionPreference = 'Stop'

if ($Versione -notmatch '^\d+\.\d+\.\d+$') {
    throw "Versione non valida: usa il formato X.Y.Z, per esempio 0.1.0."
}

$tag = "v$Versione"

# La release parte solo da un albero pulito, così il tag corrisponde al codice pubblicato.
if (git status --porcelain) {
    throw "Il worktree non è pulito: esegui il commit o rimuovi le modifiche prima di rilasciare."
}

if (git rev-parse -q --verify "refs/tags/$tag") {
    throw "Il tag $tag esiste già."
}

git tag -a $tag -m "Team Workflow $Versione"
if ($LASTEXITCODE -ne 0) { throw "Creazione del tag $tag non riuscita." }

git push origin $tag
if ($LASTEXITCODE -ne 0) { throw "Push del tag $tag non riuscita." }

gh release create $tag --title "Team Workflow $tag" --generate-notes --verify-tag
if ($LASTEXITCODE -ne 0) { throw "Creazione della release $tag non riuscita." }

Write-Host "Release $tag pubblicata."
