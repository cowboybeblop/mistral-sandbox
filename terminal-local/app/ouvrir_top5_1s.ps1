[CmdletBinding()]
param(
    [ValidateRange(250, 10000)]
    [int]$DelayMs = 1200,
    [ValidateRange(1, 5)]
    [int]$Count = 5
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

function Find-Chrome {
    $candidates = @()
    if ($env:ProgramFiles) { $candidates += (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe') }
    $programFilesX86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    if ($programFilesX86) { $candidates += (Join-Path $programFilesX86 'Google\Chrome\Application\chrome.exe') }
    if ($env:LOCALAPPDATA) { $candidates += (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe') }
    foreach ($candidate in $candidates) {
        if (Test-Path -LiteralPath $candidate) { return $candidate }
    }
    $command = Get-Command 'chrome.exe' -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    throw 'Google Chrome est introuvable. Installe Chrome ou ajoute chrome.exe au PATH.'
}

try {
    $indexPath = Join-Path $PSScriptRoot 'index.html'
    if (-not (Test-Path -LiteralPath $indexPath)) {
        throw "index.html est introuvable dans $PSScriptRoot. Place le .bat et le .ps1 à côté des fichiers du terminal."
    }

    $chrome = Find-Chrome
    Write-Host 'Lecture des marchés Binance Spot pour le scan 1s...' -ForegroundColor Cyan
    $exchange = Invoke-RestMethod -Uri 'https://api.binance.com/api/v3/exchangeInfo' -Method Get -TimeoutSec 30
    $tickers = Invoke-RestMethod -Uri 'https://api.binance.com/api/v3/ticker/24hr' -Method Get -TimeoutSec 30

    # Les cinq paires Spot/USDT les plus actives par volume 24 h (pas par capitalisation globale).
    $stableBases = @{
        USDT = $true; USDC = $true; FDUSD = $true; TUSD = $true; BUSD = $true; DAI = $true;
        USDP = $true; USDE = $true; USD1 = $true; USDS = $true; UST = $true; USTC = $true;
        EUR = $true; TRY = $true; BRL = $true; GBP = $true; AUD = $true; BIDR = $true;
        UAH = $true; NGN = $true; RUB = $true; ZAR = $true; AEUR = $true; PAX = $true
    }
    $eligible = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($market in $exchange.symbols) {
        if ($market.status -ne 'TRADING' -or $market.quoteAsset -ne 'USDT') { continue }
        if ($market.isSpotTradingAllowed -eq $false) { continue }
        $base = [string]$market.baseAsset
        if ($stableBases.ContainsKey($base)) { continue }
        if ($base -match '(UP|DOWN|BULL|BEAR)$') { continue }
        [void]$eligible.Add([string]$market.symbol)
    }

    $ranked = @(
        $tickers |
            Where-Object { $eligible.Contains([string]$_.symbol) } |
            Sort-Object { [double]$_.quoteVolume } -Descending |
            Select-Object -First $Count
    )

    if ($ranked.Count -eq 0) { throw 'Aucune paire Spot/USDT éligible retournée par Binance.' }
    if ($ranked.Count -lt $Count) { Write-Warning "Binance n'a retourné que $($ranked.Count) paire(s) éligible(s), au lieu de $Count." }

    $fileUri = ([System.Uri]$indexPath).AbsoluteUri
    Write-Host "Ouverture de $($ranked.Count) analyseurs 1s dans Chrome..." -ForegroundColor Green
    Write-Host 'Source des bougies : Klines natives Binance Spot 1s, sans aggregation des indicateurs.' -ForegroundColor Gray
    Write-Host 'Classement : volume de cotation 24 h, paires Spot/USDT.' -ForegroundColor Gray
    Write-Host "Délai entre les onglets : $DelayMs ms." -ForegroundColor Gray

    $opened = 0
    foreach ($ticker in $ranked) {
        $symbol = [string]$ticker.symbol
        $url = $fileUri + '?symbol=' + [System.Uri]::EscapeDataString($symbol) + '&tf=1s&market=spot&lite=1'
        try {
            Start-Process -FilePath $chrome -ArgumentList @('--new-tab', $url) -WindowStyle Normal
            $opened++
            Write-Progress -Activity 'Ouverture des analyseurs 1s' -Status "$opened / $($ranked.Count) : $symbol" -PercentComplete (($opened / $ranked.Count) * 100)
        }
        catch { Write-Warning "Impossible d'ouvrir $symbol : $($_.Exception.Message)" }
        if ($opened -lt $ranked.Count) { Start-Sleep -Milliseconds $DelayMs }
    }
    Write-Progress -Activity 'Ouverture des analyseurs 1s' -Completed
    Write-Host "Terminé : $opened onglet(s) demandé(s) à Chrome." -ForegroundColor Green
    Write-Host 'Le mode 1s utilise Binance Spot et conserve l’interface complète du terminal.' -ForegroundColor Green
    Write-Host 'Cinq flux 1s restent gourmands : ferme les autres onglets si le PC ralentit.' -ForegroundColor Yellow
}
catch {
    Write-Host "ERREUR : $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Read-Host 'Appuie sur Entrée pour fermer cette fenêtre' | Out-Null
