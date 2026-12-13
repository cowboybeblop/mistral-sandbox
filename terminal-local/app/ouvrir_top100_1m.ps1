[CmdletBinding()]
param(
    [ValidateRange(250, 10000)]
    [int]$DelayMs = 1200,
    [ValidateRange(1, 100)]
    [int]$Count = 100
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
    Write-Host 'Lecture des marchés Binance Spot...' -ForegroundColor Cyan
    $exchange = Invoke-RestMethod -Uri 'https://api.binance.com/api/v3/exchangeInfo' -Method Get -TimeoutSec 30
    $tickers = Invoke-RestMethod -Uri 'https://api.binance.com/api/v3/ticker/24hr' -Method Get -TimeoutSec 30

    # Paires Spot/USDT négociables, sans stablecoins de base ni tokens à effet de levier.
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
    Write-Host "Ouverture de $($ranked.Count) analyseurs 1m dans Chrome..." -ForegroundColor Green
    Write-Host 'Classement : volume de cotation 24 h, paires Binance Spot/USDT.' -ForegroundColor Gray
    Write-Host "Délai entre les onglets : $DelayMs ms." -ForegroundColor Gray

    $opened = 0
    foreach ($ticker in $ranked) {
        $symbol = [string]$ticker.symbol
        $url = $fileUri + '?symbol=' + [System.Uri]::EscapeDataString($symbol) + '&tf=1m&market=spot&lite=1'
        try {
            Start-Process -FilePath $chrome -ArgumentList @('--new-tab', $url) -WindowStyle Normal
            $opened++
            Write-Progress -Activity 'Ouverture des analyseurs 1m' -Status "$opened / $($ranked.Count) : $symbol" -PercentComplete (($opened / $ranked.Count) * 100)
        }
        catch { Write-Warning "Impossible d'ouvrir $symbol : $($_.Exception.Message)" }
        if ($opened -lt $ranked.Count) { Start-Sleep -Milliseconds $DelayMs }
    }
    Write-Progress -Activity 'Ouverture des analyseurs 1m' -Completed
    Write-Host "Terminé : $opened onglet(s) demandé(s) à Chrome." -ForegroundColor Green
    Write-Host 'Chaque terminal démarre avec son interface complète et les flux secondaires allégés.'
    Write-Host 'Attention : 100 graphiques temps réel restent très gourmands en mémoire et CPU.' -ForegroundColor Yellow
}
catch {
    Write-Host "ERREUR : $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Read-Host 'Appuie sur Entrée pour fermer cette fenêtre' | Out-Null
