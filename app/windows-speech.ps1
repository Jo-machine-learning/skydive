$ErrorActionPreference = 'Stop'
try {
    Add-Type -AssemblyName System.Speech
    $recognizers = [System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()
    if ($recognizers.Count -eq 0) { throw 'No Windows speech recognizer is installed.' }
    $line = [Console]::ReadLine()
    if ($line -eq 'PROBE') {
        [Console]::WriteLine('{"ready":true}')
        exit 0
    }
    $bytes = [Convert]::FromBase64String($line)
    $stream = New-Object IO.MemoryStream(,$bytes)
    $engine = New-Object System.Speech.Recognition.SpeechRecognitionEngine($recognizers[0])
    try {
        $engine.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
        $engine.SetInputToWaveStream($stream)
        $result = $engine.Recognize([TimeSpan]::FromSeconds(6))
        $text = ''
        if ($result -and $result.Confidence -ge 0.5) { $text = $result.Text }
        @{ text = $text } | ConvertTo-Json -Compress | ForEach-Object { [Console]::WriteLine($_) }
    } finally {
        $engine.Dispose()
        $stream.Dispose()
    }
} catch {
    [Console]::WriteLine('{"error":true}')
    exit 1
}
