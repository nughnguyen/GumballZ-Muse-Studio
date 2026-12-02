$ErrorActionPreference = 'Stop'

$sourceRoot = $PSScriptRoot
$outputRoot = Join-Path $sourceRoot 'dist'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$stageName = 'm' + [guid]::NewGuid().ToString('N')
$stageRoot = Join-Path $env:TEMP $stageName

if (-not (Get-Command node.exe -ErrorAction SilentlyContinue)) {
    throw 'Node.js is required. Install Node.js 22 or newer, then run this script again.'
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'npm is required. Install Node.js with npm, then run this script again.'
}

$nodeVersionText = (& node.exe --version).Trim()
try {
    $nodeVersion = [version]$nodeVersionText.TrimStart('v')
}
catch {
    throw "Could not parse Node.js version output: $nodeVersionText"
}
if ($nodeVersion.Major -lt 22) {
    throw "Node.js 22 or newer is required; found $nodeVersionText."
}

New-Item -ItemType Directory -Path $stageRoot | Out-Null
$stageRootResolved = [IO.Path]::GetFullPath($stageRoot)
$tempRootResolved = [IO.Path]::GetFullPath($env:TEMP).TrimEnd('\') + '\'
if (-not $stageRootResolved.StartsWith($tempRootResolved, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to use a build directory outside TEMP: $stageRootResolved"
}

try {
    foreach ($folder in @('desktop', 'src', 'data', 'extension', 'scripts')) {
        Copy-Item -LiteralPath (Join-Path $sourceRoot $folder) -Destination $stageRoot -Recurse
    }
    Remove-Item -LiteralPath (Join-Path $stageRoot 'data\settings.json') -Force -ErrorAction SilentlyContinue
    $stagedMedia = Join-Path $stageRoot 'data\media'
    if (Test-Path -LiteralPath $stagedMedia) {
        Get-ChildItem -LiteralPath $stagedMedia -Force | Remove-Item -Recurse -Force
    }
    Copy-Item -LiteralPath (Join-Path $sourceRoot 'package.json') -Destination $stageRoot

    $packagePath = Join-Path $stageRoot 'package.json'
    $package = Get-Content -LiteralPath $packagePath -Raw -Encoding utf8 | ConvertFrom-Json
    $version = [string]$package.version
    if ([string]::IsNullOrWhiteSpace($version)) { throw 'package.json must define an application version.' }
    $package.main = 'desktop/main.js'
    $package | Add-Member -NotePropertyName devDependencies -NotePropertyValue ([ordered]@{
        electron = '43.4.0'
        'electron-builder' = '^26.0.0'
        'javascript-obfuscator' = '5.9.0'
    }) -Force
    $package | Add-Member -NotePropertyName build -NotePropertyValue ([ordered]@{
        appId = 'vn.gumballz.ai.studio'
        productName = 'GumballZ AI Studio'
        asar = $true
        directories = [ordered]@{ output = 'dist' }
        files = @('desktop/**/*', 'src/**/*', 'data/**/*', 'extension/**/*', 'package.json')
        artifactName = 'GumballZ-AI-Studio-${version}.${ext}'
        win = [ordered]@{
            target = @([ordered]@{ target = 'portable'; arch = @('x64') })
            icon = 'desktop/assets/icon.ico'
            signAndEditExecutable = $false
        }
    }) -Force
    $packageJson = $package | ConvertTo-Json -Depth 20
    [IO.File]::WriteAllText($packagePath, $packageJson, [Text.UTF8Encoding]::new($false))

    Push-Location $stageRoot
    try {
        Write-Host 'Installing pinned Electron and build tools (internet required)...' -ForegroundColor Cyan
        $installArgs = @(
            'install', '--no-audit', '--no-fund', '--package-lock=false',
            'electron@43.4.0', 'electron-builder@^26.0.0', 'javascript-obfuscator@5.9.0'
        )
        & npm.cmd @installArgs
        if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE." }

        Write-Host 'Obfuscating the staged JavaScript copy...' -ForegroundColor Cyan
        & node.exe (Join-Path $stageRoot 'scripts\obfuscate-source.cjs') $stageRoot
        if ($LASTEXITCODE -ne 0) { throw "JavaScript obfuscation failed with exit code $LASTEXITCODE." }

        Write-Host 'Packaging the Windows x64 portable executable...' -ForegroundColor Cyan
        & (Join-Path $stageRoot 'node_modules\.bin\electron-builder.cmd') --win portable --x64 --publish never
        if ($LASTEXITCODE -ne 0) { throw "electron-builder failed with exit code $LASTEXITCODE." }
    }
    finally {
        Pop-Location
    }

    $artifact = Get-ChildItem -LiteralPath (Join-Path $stageRoot 'dist') -Filter '*.exe' -File | Select-Object -First 1
    if (-not $artifact) { throw 'electron-builder finished without producing an .exe file.' }
    New-Item -ItemType Directory -Path $outputRoot -Force | Out-Null
    $destination = Join-Path $outputRoot ("GumballZ-AI-Studio-$version-$stamp.exe")
    Copy-Item -LiteralPath $artifact.FullName -Destination $destination
    try {
        Remove-Item -LiteralPath $stageRoot -Recurse -Force -ErrorAction Stop
    }
    catch {
        Write-Warning "Build succeeded, but Windows could not fully clean the temporary directory: $stageRoot"
    }
    Write-Host "Build succeeded: $destination" -ForegroundColor Green
}
catch {
    Write-Error $_
    Write-Host "Temporary build files were kept for diagnosis: $stageRoot" -ForegroundColor Yellow
    exit 1
}
