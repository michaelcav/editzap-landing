[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string[]]$InputPath,

    [Parameter(Mandatory)]
    [string]$OutputDirectory,

    [string]$FfmpegPath = 'ffmpeg',

    [ValidateSet('Both', 'Full', 'Preview')]
    [string]$Mode = 'Both'
)

$ErrorActionPreference = 'Stop'
$ffmpeg = (Get-Command $FfmpegPath -CommandType Application).Source
$output = New-Item -ItemType Directory -Path $OutputDirectory -Force

function Convert-EditZapVideo {
    param(
        [string]$Source,
        [string]$Destination,
        [string]$Filter,
        [string[]]$Encoding
    )

    if (Test-Path -LiteralPath $Destination) {
        throw "O arquivo de destino já existe: $Destination"
    }

    $arguments = @(
        '-hide_banner', '-loglevel', 'error', '-nostdin', '-n',
        '-i', $Source, '-map', '0:v:0', '-vf', $Filter,
        '-c:v', 'libx264', '-preset', 'medium', '-threads', '4',
        '-pix_fmt', 'yuv420p', '-map_metadata', '-1', '-map_chapters', '-1',
        '-movflags', '+faststart'
    ) + $Encoding + @($Destination)

    & $ffmpeg @arguments
    if ($LASTEXITCODE -ne 0) {
        throw "Falha ao comprimir $Source (FFmpeg: $LASTEXITCODE)"
    }

    Get-Item -LiteralPath $Destination
}

if ($Mode -ne 'Full') {
    $previewDirectory = New-Item -ItemType Directory -Path (Join-Path $output.FullName 'previews') -Force
}

foreach ($path in $InputPath) {
    $inputFile = Get-Item -LiteralPath $path
    if ($inputFile.PSIsContainer) {
        throw "Informe o caminho de um arquivo de vídeo: $path"
    }
    $name = $inputFile.BaseName + '.mp4'

    if ($Mode -ne 'Preview') {
        Convert-EditZapVideo -Source $inputFile.FullName -Destination (Join-Path $output.FullName $name) `
            -Filter "scale=w='min(iw,if(gte(iw,ih),768,432))':h='min(ih,if(gte(iw,ih),432,768))':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24" `
            -Encoding @('-crf', '26', '-maxrate', '760k', '-bufsize', '1520k', '-map', '0:a:0?', '-c:a', 'aac', '-b:a', '72k')
    }

    if ($Mode -ne 'Full') {
        Convert-EditZapVideo -Source $inputFile.FullName -Destination (Join-Path $previewDirectory.FullName $name) `
            -Filter "scale=w='min(iw,if(gte(iw,ih),448,252))':h='min(ih,if(gte(iw,ih),252,448))':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=16" `
            -Encoding @('-t', '5', '-crf', '29', '-maxrate', '170k', '-bufsize', '340k', '-an')
    }
}
