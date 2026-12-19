$ErrorActionPreference = "Stop"

$configPath = ".\src\config\app.ts"
$packagePath = ".\package.json"
$gradlePath = ".\android\app\build.gradle"
$versionJsonPath = ".\public\version.json"

$config = Get-Content $configPath -Raw

if ($config -notmatch 'APP_VERSION\s*=\s*"(\d+\.\d+\.\d+)"') {
    throw "APP_VERSION not found or invalid in src/config/app.ts"
}

$version = $Matches[1]

$package = Get-Content $packagePath -Raw | ConvertFrom-Json
$gradle = Get-Content $gradlePath -Raw

if ($gradle -notmatch 'versionCode\s+(\d+)') {
    throw "Android versionCode not found"
}

$currentCode = [int]$Matches[1]

if ($gradle -notmatch 'versionName\s+"([^"]+)"') {
    throw "Android versionName not found"
}

$currentVersion = $Matches[1]

if ($currentVersion -ne $version) {
    $newCode = $currentCode + 1
} else {
    $newCode = $currentCode
}

if ($package.version -ne $version) {
    npm version $version --no-git-tag-version --ignore-scripts

    if ($LASTEXITCODE -ne 0) {
        throw "npm version synchronization failed"
    }
}

$gradle = [regex]::Replace(
    $gradle,
    'versionCode\s+\d+',
    "versionCode $newCode",
    1
)

$gradle = [regex]::Replace(
    $gradle,
    'versionName\s+"[^"]+"',
    "versionName `"$version`"",
    1
)

$versionJson = @{
    version = $version
} | ConvertTo-Json

$utf8 = New-Object System.Text.UTF8Encoding($false)

[System.IO.File]::WriteAllText($gradlePath, $gradle, $utf8)
[System.IO.File]::WriteAllText($versionJsonPath, $versionJson + "`n", $utf8)

Write-Host ""
Write-Host "Version synchronized successfully!" -ForegroundColor Green
Write-Host "App version: $version"
Write-Host "Android versionCode: $newCode"
Write-Host "Android versionName: $version"
