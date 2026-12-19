param(
  [string]$Tag = '',
  [string]$Message = '',
  [string]$ReleaseRepo = 'caedesdev/moggtv-releases'
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Push-Location $root
try {
  if (Get-Command node -ErrorAction SilentlyContinue) {
    & node --check (Join-Path $root 'src\mod.js')
    if ($LASTEXITCODE -ne 0) { throw 'mod.js Syntax-Check fehlgeschlagen' }
  }

  $appCs = Get-Content (Join-Path $root 'src\App.cs') -Raw -Encoding UTF8
  if (-not $Tag) {
    $m = [regex]::Match($appCs, 'public\s+const\s+string\s+Version\s*=\s*"([^"]+)"')
    if (-not $m.Success) { throw 'Version in src\App.cs nicht gefunden' }
    $Tag = 'v' + $m.Groups[1].Value
  }
  if (-not $Message) { $Message = "MoggTV $Tag" }

  & (Join-Path $root 'build.ps1')

  $exe = Join-Path $root 'dist\MoggTV.exe'
  if (-not (Test-Path $exe)) { throw "EXE fehlt: $exe" }

  git add -A
  $dirty = git status --porcelain
  if ($dirty) {
    git commit -m $Message
  }
  git push -u origin HEAD

  gh release view $Tag -R $ReleaseRepo *> $null
  if ($LASTEXITCODE -eq 0) {
    gh release upload $Tag $exe -R $ReleaseRepo --clobber
  } else {
    gh release create $Tag $exe -R $ReleaseRepo --title $Message --notes $Message
  }
  Write-Host "Release $Tag auf $ReleaseRepo veroeffentlicht."
} finally {
  Pop-Location
}
