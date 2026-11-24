param(
    [Parameter(Mandatory = $true)]
    [string]$SourceDirectory,
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[a-z0-9]+(?:-[a-z0-9]+)*$')]
    [string]$MontagemId,
    [string]$FileName
)

$ErrorActionPreference = 'Stop'
$sourceRoot = (Resolve-Path -LiteralPath $SourceDirectory).Path
$outputRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot "../public/assets/montagens/$MontagemId/passos-atualizados"))
$encoder = Join-Path $PSScriptRoot 'encode-webp.py'

function Write-WebP([string]$Source, [string]$Destination) {
    & python $encoder $Source $Destination
    if ($LASTEXITCODE -ne 0) { throw "Falha ao gerar WebP: $Destination" }
}

if ($MontagemId -ne 'color') {
    # Montagens novas fornecem os quadros já enquadrados, com os nomes do descritor.
    $files = @(Get-ChildItem -LiteralPath $sourceRoot -File -Filter '*.png' | Where-Object { -not $FileName -or $_.Name -eq $FileName })
    if ($files.Count -eq 0) { throw 'Nenhuma imagem PNG correspondente foi encontrada.' }
    foreach ($entry in $files) {
        $assetName = $entry.BaseName + '.webp'
        Write-WebP $entry.FullName (Join-Path $outputRoot $assetName)
        Write-Output $assetName
    }
    return
}

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

// Extrai o desenho central dos quadros fornecidos, sem redesenhar as peças.
public static class AssemblyStepImageImporter
{
    // A vista do passo 20 contém o conjunto já virado. A região acima de y=287
    // mostra apenas a próxima engrenagem e a seta: não pertencem à virada.
    public static void CreateOrientationView(string source, string destination)
    {
        using (var image = new Bitmap(source))
        {
            if (image.Width != 1200 || image.Height != 1000)
                throw new InvalidOperationException("A vista de orientação requer o passo 20 normalizado em 1200x1000.");
            int left = image.Width, top = image.Height, right = -1, bottom = -1;
            for (int y = 287; y < image.Height; y++)
            for (int x = 0; x < image.Width; x++)
            {
                if (image.GetPixel(x, y).A <= 8) continue;
                left = Math.Min(left, x); right = Math.Max(right, x);
                top = Math.Min(top, y); bottom = Math.Max(bottom, y);
            }
            if (right < left) throw new InvalidOperationException("Conjunto não encontrado na vista de orientação.");
            var bounds = Rectangle.FromLTRB(left, top, right + 1, bottom + 1);
            double scale = Math.Min(1136.0 / bounds.Width, 936.0 / bounds.Height);
            int width = (int)Math.Round(bounds.Width * scale), height = (int)Math.Round(bounds.Height * scale);
            using (var output = new Bitmap(1200, 1000, PixelFormat.Format32bppArgb))
            using (var graphics = Graphics.FromImage(output))
            {
                graphics.Clear(Color.Transparent);
                graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                graphics.DrawImage(image, new Rectangle((1200 - width) / 2, (1000 - height) / 2, width, height), bounds, GraphicsUnit.Pixel);
                output.Save(destination, ImageFormat.Png);
            }
        }
    }

    static bool IsWhite(byte[] pixels, int index)
    {
        return pixels[index + 3] > 0 && pixels[index] > 245
            && pixels[index + 1] > 245 && pixels[index + 2] > 245;
    }

    public static double[] Import(string source, string destination)
    {
        using (var original = new Bitmap(source))
        {
            int width = 2400;
            int height = (int)Math.Round(original.Height * width / (double)original.Width);
            double inputScale = width / (double)original.Width;
            using (var working = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            {
                using (var graphics = Graphics.FromImage(working))
                {
                    graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    graphics.DrawImage(original, new Rectangle(0, 0, width, height));
                }
                var rectangle = new Rectangle(0, 0, width, height);
                var data = working.LockBits(rectangle, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
                int left = width, top = height, right = -1, bottom = -1;
                try
                {
                    var pixels = new byte[data.Stride * height];
                    Marshal.Copy(data.Scan0, pixels, 0, pixels.Length);

                    // Os quadros azul-claro são as listas de peças embutidas no original.
                    // Localiza somente grandes áreas preenchidas, evitando as bordas das peças azuis.
                    const int cell = 4;
                    int columns = width / cell, rows = height / cell;
                    var blue = new bool[columns * rows];
                    for (int y = 0; y < rows; y++)
                    for (int x = 0; x < columns; x++)
                    {
                        int p = y * cell * data.Stride + x * cell * 4;
                        blue[y * columns + x] = pixels[p + 2] > 140 && pixels[p + 1] > 170
                            && pixels[p] > 225 && pixels[p] - pixels[p + 2] > 15;
                    }
                    var cells = new int[blue.Length];
                    for (int start = 0; start < blue.Length; start++)
                    {
                        if (!blue[start]) continue;
                        int read = 0, count = 1, minX = columns, minY = rows, maxX = 0, maxY = 0;
                        cells[0] = start;
                        blue[start] = false;
                        while (read < count)
                        {
                            int current = cells[read++], x = current % columns, y = current / columns;
                            minX = Math.Min(minX, x); maxX = Math.Max(maxX, x);
                            minY = Math.Min(minY, y); maxY = Math.Max(maxY, y);
                            int[] neighbors = { x > 0 ? current - 1 : -1, x + 1 < columns ? current + 1 : -1,
                                y > 0 ? current - columns : -1, y + 1 < rows ? current + columns : -1 };
                            foreach (int neighbor in neighbors)
                                if (neighbor >= 0 && blue[neighbor]) { blue[neighbor] = false; cells[count++] = neighbor; }
                        }
                        int area = (maxX - minX + 1) * (maxY - minY + 1);
                        if (count < 80 || count / (double)area < 0.2 || maxX - minX < 8 || maxY - minY < 8) continue;
                        for (int y = Math.Max(0, minY * cell - 20); y < Math.Min(height, (maxY + 1) * cell + 20); y++)
                        for (int x = Math.Max(0, minX * cell - 20); x < Math.Min(width, (maxX + 1) * cell + 20); x++)
                            pixels[y * data.Stride + x * 4 + 3] = 0;
                    }

                    // Remove a numeração impressa no canto; o aplicativo calcula seu próprio contador.
                    for (int y = 0; y < (int)(1150 * inputScale); y++)
                    for (int x = 0; x < (int)(1150 * inputScale); x++)
                        pixels[y * data.Stride + x * 4 + 3] = 0;

                    // Retira apenas o branco ligado às bordas, preservando o branco interno das vigas.
                    var queue = new int[width * height];
                    int head = 0, tail = 0;
                    for (int y = 0; y < height; y++)
                    for (int x = 0; x < width; x++)
                    {
                        int p = y * data.Stride + x * 4;
                        if (x != 0 && x != width - 1 && y != 0 && y != height - 1 && pixels[p + 3] != 0) continue;
                        // Áreas já recortadas também são fronteiras do fundo.
                        int[] nearby = { x > 0 ? y * width + x - 1 : -1, x + 1 < width ? y * width + x + 1 : -1,
                            y > 0 ? (y - 1) * width + x : -1, y + 1 < height ? (y + 1) * width + x : -1 };
                        if ((x == 0 || y == 0 || x == width - 1 || y == height - 1) && IsWhite(pixels, p))
                        { pixels[p + 3] = 0; queue[tail++] = y * width + x; }
                        foreach (int position in nearby)
                        {
                            if (position < 0) continue;
                            int at = position / width * data.Stride + position % width * 4;
                            if (IsWhite(pixels, at)) { pixels[at + 3] = 0; queue[tail++] = position; }
                        }
                    }
                    while (head < tail)
                    {
                        int current = queue[head++], x = current % width, y = current / width;
                        int[] neighbors = { x > 0 ? current - 1 : -1, x + 1 < width ? current + 1 : -1,
                            y > 0 ? current - width : -1, y + 1 < height ? current + width : -1 };
                        foreach (int position in neighbors)
                        {
                            if (position < 0) continue;
                            int at = position / width * data.Stride + position % width * 4;
                            if (IsWhite(pixels, at)) { pixels[at + 3] = 0; queue[tail++] = position; }
                        }
                    }
                    for (int y = 0; y < height; y++)
                    for (int x = 0; x < width; x++)
                    {
                        if (pixels[y * data.Stride + x * 4 + 3] <= 8) continue;
                        left = Math.Min(left, x); right = Math.Max(right, x);
                        top = Math.Min(top, y); bottom = Math.Max(bottom, y);
                    }
                    Marshal.Copy(pixels, 0, data.Scan0, pixels.Length);
                }
                finally { working.UnlockBits(data); }
                if (right < left) throw new InvalidOperationException("Desenho não encontrado: " + source);
                var bounds = Rectangle.FromLTRB(left, top, right + 1, bottom + 1);
                const int outputWidth = 1200, outputHeight = 1000, padding = 32;
                double scale = Math.Min((outputWidth - padding * 2.0) / bounds.Width,
                    (outputHeight - padding * 2.0) / bounds.Height);
                int targetWidth = (int)Math.Round(bounds.Width * scale), targetHeight = (int)Math.Round(bounds.Height * scale);
                int targetX = (outputWidth - targetWidth) / 2, targetY = (outputHeight - targetHeight) / 2;
                using (var output = new Bitmap(outputWidth, outputHeight, PixelFormat.Format32bppArgb))
                using (var graphics = Graphics.FromImage(output))
                {
                    graphics.Clear(Color.Transparent);
                    graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    graphics.DrawImage(working, new Rectangle(targetX, targetY, targetWidth, targetHeight), bounds, GraphicsUnit.Pixel);
                    output.Save(destination, ImageFormat.Png);
                }
                return new double[] { inputScale * scale, targetX - left * scale, targetY - top * scale };
            }
        }
    }
}
'@

$files = @(Get-ChildItem -LiteralPath $sourceRoot -File -Filter '*.png' | Where-Object BaseName -Match '^\d+([-_]\d+)?$' | Sort-Object @{Expression={ [int]($_.BaseName -split '[-_]')[0] }}, @{Expression={ if ($_.BaseName -match '[-_](\d+)$') { [int]$Matches[1] } else { 0 } }})
if ($FileName) {
    $files = @($files | Where-Object Name -EQ $FileName)
    if ($files.Count -eq 0) { throw "Imagem numerada não encontrada: $FileName" }
}
if ($files.Count -eq 0) { throw 'Nenhuma imagem numerada foi encontrada.' }
$scratch = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
[IO.Directory]::CreateDirectory($scratch) | Out-Null
$frame = Join-Path $scratch 'passo.png'
$orientation = Join-Path $scratch 'orientacao.png'
try {
    foreach ($entry in $files) {
        $segments = $entry.BaseName -split '[-_]'
        $assetName = 'passo-{0:00}' -f [int]$segments[0]
        if ($segments.Length -gt 1) { $assetName += '-' + $segments[1] }
        $transform = [AssemblyStepImageImporter]::Import($entry.FullName, $frame)
        Write-WebP $frame (Join-Path $outputRoot "$assetName.webp")
        Write-Output ("{0}: {1:F8}, {2:F4}, {3:F4}" -f $entry.Name, $transform[0], $transform[1], $transform[2])
        if ($assetName -eq 'passo-20') {
            [AssemblyStepImageImporter]::CreateOrientationView($frame, $orientation)
            Write-WebP $orientation (Join-Path $outputRoot 'orientacao-depois.webp')
            Write-Output 'Vista da virada preparada, sem acrescentar a engrenagem do passo seguinte.'
        }
    }
} finally {
    foreach ($path in @($frame, $orientation)) {
        if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path }
    }
    Remove-Item -LiteralPath $scratch
}
