# Erzeugt assets\app.ico (+ app.png) – das MoggTV-Logo in allen Windows-Größen.
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

function New-RoundRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $d = $r * 2
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function New-Logo([int]$size) {
  $f = [float]$size
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  # Hintergrund: abgerundetes Quadrat, Verlauf Violett -> Pink
  $m = [Math]::Max([float]0.5, $f * 0.02)
  $bg = New-RoundRect $m $m ($f - 2 * $m) ($f - 2 * $m) ($f * 0.24)
  $c1 = [System.Drawing.Color]::FromArgb(255, 124, 58, 237)
  $c2 = [System.Drawing.Color]::FromArgb(255, 236, 72, 153)
  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.PointF(0, 0)), (New-Object System.Drawing.PointF($f, $f)), $c1, $c2)
  $g.FillPath($grad, $bg)

  # Antennen
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, [float][Math]::Max(1.3, $f * 0.065))
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawLine($pen, $f * 0.50, $f * 0.34, $f * 0.36, $f * 0.19)
  $g.DrawLine($pen, $f * 0.50, $f * 0.34, $f * 0.64, $f * 0.19)

  # Bildschirm
  $screen = New-RoundRect ($f * 0.19) ($f * 0.33) ($f * 0.62) ($f * 0.46) ($f * 0.10)
  $g.FillPath([System.Drawing.Brushes]::White, $screen)

  # Play-Symbol
  $cx = $f * 0.515; $cy = $f * 0.56; $t = $f * 0.115
  $pts = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF(($cx - $t * 0.75), ($cy - $t))),
    (New-Object System.Drawing.PointF(($cx - $t * 0.75), ($cy + $t))),
    (New-Object System.Drawing.PointF(($cx + $t * 0.95), $cy))
  )
  $play = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 168, 66, 214))
  $g.FillPolygon($play, $pts)

  $g.Dispose()
  return $bmp
}

$sizes = 16, 20, 24, 32, 40, 48, 64, 128, 256
$images = New-Object System.Collections.Generic.List[byte[]]
foreach ($s in $sizes) {
  $bmp = New-Logo $s
  $ms = New-Object System.IO.MemoryStream
  $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  if ($s -eq 256) { $bmp.Save((Join-Path $PSScriptRoot 'app.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
  $bmp.Dispose()
  $images.Add($ms.ToArray())
}

# ICO-Container (PNG-Einträge, ab Windows Vista unterstützt)
$out = New-Object System.IO.MemoryStream
$w = New-Object System.IO.BinaryWriter($out)
$w.Write([UInt16]0); $w.Write([UInt16]1); $w.Write([UInt16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $dim = if ($sizes[$i] -ge 256) { 0 } else { $sizes[$i] }
  $w.Write([byte]$dim); $w.Write([byte]$dim); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([UInt16]1); $w.Write([UInt16]32)
  $w.Write([UInt32]$images[$i].Length); $w.Write([UInt32]$offset)
  $offset += $images[$i].Length
}
foreach ($img in $images) { $w.Write($img) }
$w.Flush()
[System.IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'app.ico'), $out.ToArray())
Write-Host "Icon erstellt: $(Join-Path $PSScriptRoot 'app.ico')"
