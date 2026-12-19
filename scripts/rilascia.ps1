# Crea e pubblica una release GitHub per Team Workflow.
# La creazione della release avvia anche la pubblicazione automatica su npm tramite GitHub Actions.
# Uso: .\scripts\rilascia.ps1 0.1.0
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Versione
)

$ErrorActionPreference = 'Stop'

# Accetta solo versioni semantiche semplici, coerenti con i tag del repository.
if ($Versione -notmatch '^\d+\.\d+\.\d+$') {
    throw "Versione non valida: usa il formato X.Y.Z, per esempio 0.1.0."
}

$tag = "v$Versione"
$radice = Split-Path -Parent $PSScriptRoot

# La versione del pacchetto è la fonte unica e deve coincidere con quella richiesta.
$pacchetto = Get-Content (Join-Path $radice 'package.json') -Raw | ConvertFrom-Json
if ($pacchetto.version -ne $Versione) {
    throw "La versione di package.json ($($pacchetto.version)) non corrisponde a $Versione."
}

# La release parte solo da un albero pulito, così il tag corrisponde al codice pubblicato.
if (git status --porcelain) {
    throw "L'albero di lavoro non è pulito. Esegui commit o stash prima della release."
}

$ramo = git branch --show-current
if ($ramo -ne 'main') {
    throw "La release parte solo dal branch main (branch attuale: $ramo)."
}

git fetch origin
if ($LASTEXITCODE -ne 0) { throw "Aggiornamento dei riferimenti remoti non riuscito." }

$commitLocale = git rev-parse HEAD
$commitRemoto = git rev-parse origin/main
if ($commitLocale -ne $commitRemoto) {
    throw "Il branch main locale non è allineato a origin/main."
}

# Evita di riusare un tag già esistente, in locale o sul remoto.
if (git rev-parse -q --verify "refs/tags/$tag") {
    throw "Il tag $tag esiste già in locale."
}
$tagRemoto = git ls-remote --tags origin "refs/tags/$tag"
if ($tagRemoto) {
    throw "Il tag $tag esiste già su origin."
}

git tag -a $tag -m "Team Workflow $tag"
if ($LASTEXITCODE -ne 0) { throw "Creazione del tag $tag non riuscita." }

git push origin $tag
if ($LASTEXITCODE -ne 0) { throw "Push del tag $tag non riuscita." }

gh release create $tag --title "Team Workflow $tag" --generate-notes --verify-tag
if ($LASTEXITCODE -ne 0) { throw "Creazione della release $tag non riuscita." }

Write-Host "Release $tag pubblicata su GitHub. Il workflow Pubblica su npm avvia il deploy della versione $Versione."
