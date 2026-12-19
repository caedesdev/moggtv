<#
  MoggTV – Build
  Erzeugt dist\MoggTV.exe (eine einzelne Datei, ~1 MB).
  Braucht nichts außer Windows 10/11: kompiliert mit dem in Windows enthaltenen
  C#-Compiler und lädt beim ersten Mal das WebView2-SDK von nuget.org.

  Aufruf:  powershell -ExecutionPolicy Bypass -File build.ps1
#>
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$sdk  = '1.0.4402.50'                      # WebView2-SDK-Version (muss zu App.cs passen)
$lib  = Join-Path $root 'lib'
$dist = Join-Path $root 'dist'
$csc  = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) { throw "C#-Compiler nicht gefunden: $csc" }

# 1) WebView2-SDK (einmalig)
$core   = Join-Path $lib 'Microsoft.Web.WebView2.Core.dll'
$wforms = Join-Path $lib 'Microsoft.Web.WebView2.WinForms.dll'
$loader = Join-Path $lib 'WebView2Loader.dll'
if (-not ((Test-Path $core) -and (Test-Path $wforms) -and (Test-Path $loader))) {
  Write-Host "Lade WebView2-SDK $sdk von nuget.org ..."
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ('moggtv-sdk-' + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $tmp | Out-Null
  try {
    $zip = Join-Path $tmp 'webview2.zip'
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$sdk/microsoft.web.webview2.$sdk.nupkg" -OutFile $zip -UseBasicParsing
    Expand-Archive $zip -DestinationPath (Join-Path $tmp 'pkg') -Force
    New-Item -ItemType Directory -Force -Path $lib | Out-Null
    Copy-Item (Join-Path $tmp 'pkg\lib\net462\Microsoft.Web.WebView2.Core.dll'), (Join-Path $tmp 'pkg\lib\net462\Microsoft.Web.WebView2.WinForms.dll'), (Join-Path $tmp 'pkg\runtimes\win-x64\native\WebView2Loader.dll') $lib
  } finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
}

# 2) Icon
$ico = Join-Path $root 'assets\app.ico'
if (-not (Test-Path $ico)) { & (Join-Path $root 'assets\make-icon.ps1') }

# 3) Kompilieren (WebView2-DLLs + Mod werden in die EXE eingebettet)
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$out = Join-Path $dist 'MoggTV.exe'
$cscArgs = @(
  '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001', '/utf8output',
  "/out:$out",
  "/win32icon:$ico",
  "/win32manifest:$(Join-Path $root 'src\app.manifest')",
  '/reference:System.dll', '/reference:System.Core.dll', '/reference:System.Drawing.dll',
  '/reference:System.Windows.Forms.dll', '/reference:System.Web.Extensions.dll',
  "/reference:$core", "/reference:$wforms",
  "/resource:$core,lib.Microsoft.Web.WebView2.Core.dll",
  "/resource:$wforms,lib.Microsoft.Web.WebView2.WinForms.dll",
  "/resource:$loader,lib.WebView2Loader.dll",
  "/resource:$(Join-Path $root 'src\mod.js'),mod.js",
  "/resource:$ico,app.ico",
  (Join-Path $root 'src\App.cs')
)
& $csc @cscArgs
if ($LASTEXITCODE -ne 0) { throw "Build fehlgeschlagen (csc Exit-Code $LASTEXITCODE)" }
Write-Host ("Fertig: {0}  ({1:N0} KB)" -f $out, ((Get-Item $out).Length / 1KB))
