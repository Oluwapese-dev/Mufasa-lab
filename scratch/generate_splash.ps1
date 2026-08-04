[Reflection.Assembly]::LoadWithPartialName("System.Drawing")
$bgPath = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\assets\startup_bg.jpg"
$logoPath = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\assets\logo_white.png"
$outputPath = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\assets\splash.png"

$bg = [System.Drawing.Image]::FromFile($bgPath)
$logo = [System.Drawing.Image]::FromFile($logoPath)

$bmp = New-Object System.Drawing.Bitmap($bg.Width, $bg.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)

# Draw background
$g.DrawImage($bg, 0, 0, $bg.Width, $bg.Height)

# Draw centered logo (scaled down a bit)
$logoW = $logo.Width * 0.7
$logoH = $logo.Height * 0.7
$x = ($bg.Width - $logoW) / 2
$y = ($bg.Height - $logoH) / 2
$g.DrawImage($logo, $x, $y, $logoW, $logoH)

# Clean up graphics and save
$g.Dispose()
$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
$bg.Dispose()
$logo.Dispose()
Write-Host "Splash screen created successfully at $outputPath"
