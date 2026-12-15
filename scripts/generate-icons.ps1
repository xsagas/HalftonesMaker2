Add-Type -AssemblyName System.Drawing

$iconsDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'icons'
New-Item -ItemType Directory -Force -Path $iconsDir | Out-Null

function New-HalftoneIcon {
    param(
        [int]$Size,
        [string]$Background,
        [string]$Foreground,
        [string]$OutputPath
    )

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.ColorTranslator]::FromHtml($Background))

    $bg = [System.Drawing.ColorTranslator]::FromHtml($Background)
    $fg = [System.Drawing.ColorTranslator]::FromHtml($Foreground)
    $brush = New-Object System.Drawing.SolidBrush($fg)

    # 4x4 grid of halftone dots, radius decreasing diagonally (screen-like gradient)
    $cells = 4
    $cell = $Size / $cells
    $pad = [Math]::Max(1.0, $Size * 0.06)

    for ($row = 0; $row -lt $cells; $row++) {
        for ($col = 0; $col -lt $cells; $col++) {
            $t = ($row + $col) / (2.0 * ($cells - 1))
            $maxR = ($cell / 2.0) - $pad
            $r = $maxR * (1.0 - (0.72 * $t))
            if ($r -lt 0.4) { continue }
            $cx = ($col * $cell) + ($cell / 2.0)
            $cy = ($row * $cell) + ($cell / 2.0)
            $g.FillEllipse($brush, [single]($cx - $r), [single]($cy - $r), [single]($r * 2), [single]($r * 2))
        }
    }

    # Subtle border so the icon reads on both panel backgrounds
    $pen = New-Object System.Drawing.Pen($fg, [single]([Math]::Max(1.0, $Size * 0.04)))
    $inset = $pen.Width / 2.0
    $g.DrawRectangle($pen, [single]$inset, [single]$inset, [single]($Size - $inset * 2), [single]($Size - $inset * 2))

    $g.Dispose()
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()

    Write-Output ("{0} ({1}x{1})" -f $OutputPath, $Size)
}

# Dark variants (used on dark/darkest Photoshop themes)
New-HalftoneIcon -Size 24 -Background '#2C2C2C' -Foreground '#E6E6E6' -OutputPath (Join-Path $iconsDir 'icon-dark.png')
New-HalftoneIcon -Size 48 -Background '#2C2C2C' -Foreground '#E6E6E6' -OutputPath (Join-Path $iconsDir 'icon-dark@2x.png')

# Light variants (used on light/lightest Photoshop themes)
New-HalftoneIcon -Size 24 -Background '#F5F5F5' -Foreground '#1F1F1F' -OutputPath (Join-Path $iconsDir 'icon-light.png')
New-HalftoneIcon -Size 48 -Background '#F5F5F5' -Foreground '#1F1F1F' -OutputPath (Join-Path $iconsDir 'icon-light@2x.png')
