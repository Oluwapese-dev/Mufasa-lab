[Reflection.Assembly]::LoadWithPartialName("System.Drawing")

$resDir = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\android\app\src\main\res"
$iconSrc = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\assets\icon.png"
$splashSrc = "c:\Users\mummy\Downloads\WEB APP\Mufasa-lab\apps\mobile\assets\splash.png"

# Helper function to resize and save image
function Resize-Image($srcPath, $destPath, $w, $h) {
    if (!(Test-Path $srcPath)) {
        Write-Host "Warning: Source path $srcPath does not exist."
        return
    }
    $src = [System.Drawing.Image]::FromFile($srcPath)
    $dest = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($src, 0, 0, $w, $h)
    $g.Dispose()
    
    # Ensure directory exists
    $dir = Split-Path $destPath
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
    $src.Dispose()
}

Write-Host "Resizing launcher legacy icons using icon.png..."
Resize-Image $iconSrc "$resDir\mipmap-mdpi\ic_launcher.png" 48 48
Resize-Image $iconSrc "$resDir\mipmap-hdpi\ic_launcher.png" 72 72
Resize-Image $iconSrc "$resDir\mipmap-xhdpi\ic_launcher.png" 96 96
Resize-Image $iconSrc "$resDir\mipmap-xxhdpi\ic_launcher.png" 144 144
Resize-Image $iconSrc "$resDir\mipmap-xxxhdpi\ic_launcher.png" 192 192

# Legacy round icons
Resize-Image $iconSrc "$resDir\mipmap-mdpi\ic_launcher_round.png" 48 48
Resize-Image $iconSrc "$resDir\mipmap-hdpi\ic_launcher_round.png" 72 72
Resize-Image $iconSrc "$resDir\mipmap-xhdpi\ic_launcher_round.png" 96 96
Resize-Image $iconSrc "$resDir\mipmap-xxhdpi\ic_launcher_round.png" 144 144
Resize-Image $iconSrc "$resDir\mipmap-xxxhdpi\ic_launcher_round.png" 192 192

Write-Host "Resizing adaptive icon foregrounds using icon.png..."
# Adaptive foreground needs a safe zone margin (typically 108x108 base, with the icon centered inside it)
# We will load the icon and draw it scaled down in the center of a transparent 108x108 canvas so it doesn't get clipped by Android
function Create-Adaptive-Foreground($srcPath, $destPath, $size) {
    if (!(Test-Path $srcPath)) { return }
    $src = [System.Drawing.Image]::FromFile($srcPath)
    $dest = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    
    # Scale icon to fit 65% of the adaptive icon container to keep it in the safe zone
    $iconSize = $size * 0.65
    $offset = ($size - $iconSize) / 2
    
    $g.DrawImage($src, $offset, $offset, $iconSize, $iconSize)
    $g.Dispose()
    
    $dir = Split-Path $destPath
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
    $src.Dispose()
}

Create-Adaptive-Foreground $iconSrc "$resDir\mipmap-mdpi\ic_launcher_foreground.png" 108
Create-Adaptive-Foreground $iconSrc "$resDir\mipmap-hdpi\ic_launcher_foreground.png" 162
Create-Adaptive-Foreground $iconSrc "$resDir\mipmap-xhdpi\ic_launcher_foreground.png" 216
Create-Adaptive-Foreground $iconSrc "$resDir\mipmap-xxhdpi\ic_launcher_foreground.png" 324
Create-Adaptive-Foreground $iconSrc "$resDir\mipmap-xxxhdpi\ic_launcher_foreground.png" 432

Write-Host "Resizing splash screens..."
# Universal Splash
Resize-Image $splashSrc "$resDir\drawable\splash.png" 2732 2732

# Portrait splashes
Resize-Image $splashSrc "$resDir\drawable-port-mdpi\splash.png" 240 320
Resize-Image $splashSrc "$resDir\drawable-port-hdpi\splash.png" 320 480
Resize-Image $splashSrc "$resDir\drawable-port-xhdpi\splash.png" 480 800
Resize-Image $splashSrc "$resDir\drawable-port-xxhdpi\splash.png" 800 1280
Resize-Image $splashSrc "$resDir\drawable-port-xxxhdpi\splash.png" 1280 1920

# Landscape splashes
Resize-Image $splashSrc "$resDir\drawable-land-mdpi\splash.png" 320 240
Resize-Image $splashSrc "$resDir\drawable-land-hdpi\splash.png" 480 320
Resize-Image $splashSrc "$resDir\drawable-land-xhdpi\splash.png" 800 480
Resize-Image $splashSrc "$resDir\drawable-land-xxhdpi\splash.png" 1280 800
Resize-Image $splashSrc "$resDir\drawable-land-xxxhdpi\splash.png" 1920 1280

Write-Host "Assets generated successfully!"
