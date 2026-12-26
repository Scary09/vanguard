# Puts the phone icon's two layers together as a Windows icon
param($res, $out); Add-Type -AssemblyName System.Drawing
$b = [Drawing.Image]::FromFile("$res\ic_back.png"); $f = [Drawing.Image]::FromFile("$res\ic_front.png"); $L = @()
foreach ($n in 256, 64, 48, 32, 16) {
  $i = New-Object Drawing.Bitmap $n, $n; $g = [Drawing.Graphics]::FromImage($i); $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $r = [single]($n * .4); $p = New-Object Drawing.Drawing2D.GraphicsPath; $e = [single]($n - $r); $p.AddArc(0, 0, $r, $r, 180, 90); $p.AddArc($e, 0, $r, $r, 270, 90); $p.AddArc($e, $e, $r, $r, 0, 90); $p.AddArc(0, $e, $r, $r, 90, 90); $p.CloseFigure()
  $t = New-Object Drawing.Bitmap $n, $n; $h = [Drawing.Graphics]::FromImage($t); $h.InterpolationMode = 'HighQualityBicubic'; $m = [int]($n * 1.5); $o = [int](-$n / 4); $h.DrawImage($b, $o, $o, $m, $m); $h.DrawImage($f, $o, $o, $m, $m); $h.Dispose()
  $g.FillPath((New-Object Drawing.TextureBrush $t), $p); $g.Dispose(); $s = New-Object IO.MemoryStream; $i.Save($s, [Drawing.Imaging.ImageFormat]::Png); $L += , @($n, $s.ToArray())
}
$w = New-Object IO.BinaryWriter ([IO.File]::Create($out)); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$L.Count); $at = 6 + 16 * $L.Count
foreach ($q in $L) { $z = [byte]($q[0] % 256); $w.Write($z); $w.Write($z); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$q[1].Length); $w.Write([uint32]$at); $at += $q[1].Length }
foreach ($q in $L) { $w.Write([byte[]]$q[1]) }; $w.Close()
