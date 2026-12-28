$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT' -or $env:PROCESSOR_ARCHITECTURE -ne 'AMD64') {
    throw 'This installer supports Windows x64. Use npm run whisper for other supported builds.'
}
$root = Split-Path -Parent $PSScriptRoot
$destination = Join-Path $root 'vendor\whisper\win-x64'
New-Item -ItemType Directory -Force -Path $destination | Out-Null
$zip = [IO.Path]::GetTempFileName()
$model = [IO.Path]::GetTempFileName()
$license = [IO.Path]::GetTempFileName()
function Download-Verified($url, $file, $hash) {
    & curl.exe -L --fail --silent --show-error $url -o $file
    if ($LASTEXITCODE -ne 0) { throw "Download failed: $url" }
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $hash) {
        throw "Checksum mismatch: $url"
    }
}
try {
    Download-Verified 'https://github.com/ggml-org/whisper.cpp/releases/download/v1.8.3/whisper-bin-x64.zip' $zip 'D824B1E37599F882B396E73F1EE0BFD5D0529F700314C48311DCBD00B803321D'
    Download-Verified 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base-q5_1.bin' $model '422F1AE452ADE6F30A004D7E5C6A43195E4433BC370BF23FAC9CC591F01A8898'
    Download-Verified 'https://raw.githubusercontent.com/ggml-org/whisper.cpp/v1.8.3/LICENSE' $license 'E562A2DDFAF8280537795AC5ECD34E3012B6582A147EF69BA6A6A5C08C84757D'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($zip)
    try {
        $wanted = @('whisper-server.exe', 'whisper.dll', 'ggml.dll', 'ggml-base.dll', 'ggml-cpu.dll')
        foreach ($name in $wanted) {
            $entry = $archive.Entries | Where-Object FullName -eq "Release/$name" | Select-Object -First 1
            if (!$entry) { throw "Missing archive entry: $name" }
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Join-Path $destination $name), $true)
        }
    } finally { $archive.Dispose() }
    Copy-Item -LiteralPath $model -Destination (Join-Path $destination 'ggml-base-q5_1.bin') -Force
    Copy-Item -LiteralPath $license -Destination (Join-Path $destination 'LICENSE') -Force
    Write-Output 'Local Whisper is installed. Restart Opensky and enable Voice in Settings.'
} finally {
    Remove-Item -LiteralPath $zip, $model, $license -Force -ErrorAction SilentlyContinue
}
