param(
    [Parameter(Mandatory = $true)]
    [string]$SourceDirectory,
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[a-z0-9]+(?:-[a-z0-9]+)*$')]
    [string]$MontagemId,
    [string]$FileName
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class PreparationImageImporter
{
    public static void Import(string source, string destination)
    {
        using (var image = new Bitmap(source))
        {
            var data = image.LockBits(new Rectangle(0, 0, image.Width, image.Height),
                ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            int left = image.Width, top = image.Height, right = -1, bottom = -1;
            try
            {
                var pixels = new byte[Math.Abs(data.Stride) * image.Height];
                Marshal.Copy(data.Scan0, pixels, 0, pixels.Length);
                for (int y = 0; y < image.Height; y++)
                {
                    for (int x = 0; x < image.Width; x++)
                    {
                        if (pixels[y * data.Stride + x * 4 + 3] <= 8) continue;
                        left = Math.Min(left, x);
                        top = Math.Min(top, y);
                        right = Math.Max(right, x);
                        bottom = Math.Max(bottom, y);
                    }
                }
            }
            finally { image.UnlockBits(data); }
            if (right < left) throw new InvalidOperationException("Imagem vazia: " + source);

            // Copia apenas o desenho, sem modificar o arquivo original ou sua proporção.
            const int size = 640, padding = 24;
            var bounds = Rectangle.FromLTRB(left, top, right + 1, bottom + 1);
            double scale = Math.Min((size - padding * 2.0) / bounds.Width,
                (size - padding * 2.0) / bounds.Height);
            int width = Math.Max(1, (int)Math.Round(bounds.Width * scale));
            int height = Math.Max(1, (int)Math.Round(bounds.Height * scale));
            using (var output = new Bitmap(size, size, PixelFormat.Format32bppArgb))
            using (var graphics = Graphics.FromImage(output))
            {
                graphics.Clear(Color.Transparent);
                graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
                graphics.PixelOffsetMode = PixelOffsetMode.HighQuality;
                graphics.DrawImage(image, new Rectangle((size - width) / 2, (size - height) / 2,
                    width, height), bounds, GraphicsUnit.Pixel);
                output.Save(destination, ImageFormat.Png);
            }
        }
    }
}
'@

# Os números nos nomes são referências de tamanho, nunca quantidades da montagem.
$images = @(
    @('VIGA 3X.png', 'vigas/viga-3.png'),
    @('VIGA 7X.png', 'vigas/viga-7.png'),
    @('VIGA 9X.png', 'vigas/viga-9.png'),
    @('VIGA EM L 8X.png', 'vigas/viga-em-l-8.png'),
    @('EIXO 4X.png', 'eixos/eixo-4.png'),
    @('EIXO 8X.png', 'eixos/eixo-8.png'),
    @('EIXO.png', 'eixos/eixo-vermelho.png'),
    @('ENGRENAGEM 40X.png', 'engrenagens/engrenagem-40.png'),
    @('ENGRENAGEM 8.png', 'engrenagens/engrenagem-8.png'),
    @('CONCTOR TRIPLO.png', 'conectores/conector-triplo.png'),
    @('CONECTOR SIMPLES.png', 'conectores/conector-simples.png'),
    @('BUCHA 1.png', 'conectores/bucha-1.png'),
    @('BUCHA.png', 'conectores/bucha.png'),
    @('VINCI.png', 'componentes/unidade-principal.png'),
    @('ADAPTADOR.png', 'componentes/adaptador.png'),
    @('MOTOR.png', 'componentes/motor.png')
)

$sourceRoot = (Get-Item -LiteralPath $SourceDirectory).FullName
$outputRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../public/assets/pecas'))
$encoder = Join-Path $PSScriptRoot 'encode-webp.py'
$entries = if ($MontagemId -eq 'color') {
    foreach ($entry in $images) {
        [pscustomobject]@{ Source = $entry[0]; Destination = [IO.Path]::ChangeExtension($entry[1], '.webp') }
    }
} else {
    # As subpastas de origem organizam as peças na biblioteca compartilhada.
    Get-ChildItem -LiteralPath $sourceRoot -Recurse -File -Filter '*.png' | ForEach-Object {
        $relative = $_.FullName.Substring($sourceRoot.TrimEnd([IO.Path]::DirectorySeparatorChar).Length + 1)
        [pscustomobject]@{ Source = $relative; Destination = [IO.Path]::ChangeExtension($relative, '.webp') }
    }
}
$entries = @($entries | Where-Object { -not $FileName -or $_.Source -eq $FileName })
if ($entries.Count -eq 0) { throw 'Nenhuma imagem PNG correspondente foi encontrada.' }
foreach ($entry in $entries) {
    $source = Join-Path $sourceRoot $entry.Source
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Arquivo não encontrado: $source" }
}

$frame = Join-Path ([IO.Path]::GetTempPath()) ("peca-{0}.png" -f [guid]::NewGuid())
try {
    foreach ($entry in $entries) {
        $source = Join-Path $sourceRoot $entry.Source
        $destination = Join-Path $outputRoot $entry.Destination
        [PreparationImageImporter]::Import($source, $frame)
        & python $encoder $frame $destination
        if ($LASTEXITCODE -ne 0) { throw "Falha ao gerar WebP: $destination" }
        Write-Output $entry.Destination
    }
} finally {
    if (Test-Path -LiteralPath $frame) { Remove-Item -LiteralPath $frame }
}
