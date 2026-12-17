Add-Type -AssemblyName System.Runtime.WindowsRuntime

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}

Add-Type -TypeDefinition @"
using System;
public static class WavNormalizer {
  public static void NormalizePcm16(byte[] wav, double targetPeak) {
    int dataOffset = -1;
    int limit = Math.Min(wav.Length - 8, 512);
    for (int i = 12; i < limit; i++) {
      if (wav[i] == 0x64 && wav[i + 1] == 0x61 && wav[i + 2] == 0x74 && wav[i + 3] == 0x61) {
        dataOffset = i + 8;
        break;
      }
    }
    if (dataOffset < 0 || dataOffset >= wav.Length) return;

    int maxAbs = 0;
    for (int i = dataOffset; i < wav.Length - 1; i += 2) {
      short sample = (short)(wav[i] | (wav[i + 1] << 8));
      int abs = Math.Abs((int)sample);
      if (abs > maxAbs) maxAbs = abs;
    }
    if (maxAbs < 100) return;

    double gain = (targetPeak * 32767.0) / maxAbs;
    if (gain > 3.0) gain = 3.0;

    for (int i = dataOffset; i < wav.Length - 1; i += 2) {
      short sample = (short)(wav[i] | (wav[i + 1] << 8));
      int scaled = (int)Math.Round(sample * gain);
      if (scaled > 32767) scaled = 32767;
      else if (scaled < -32768) scaled = -32768;
      wav[i] = (byte)(scaled & 0xFF);
      wav[i + 1] = (byte)((scaled >> 8) & 0xFF);
    }
  }
}
"@

function Normalize-Pcm16Wav([byte[]]$wavBytes, [double]$targetPeak = 0.92) {
  [WavNormalizer]::NormalizePcm16($wavBytes, $targetPeak)
  return $wavBytes
}

[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$george = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices |
  Where-Object { $_.DisplayName -like '*George*' -or $_.Gender -eq 'Male' } |
  Select-Object -First 1

if (-not $george) {
  throw "No male WinRT voice found."
}

$synth.Voice = $george
$synth.Options.SpeakingRate = 0.78
$synth.Options.AudioPitch = 0.97
$synth.Options.AudioVolume = 1.0
Write-Host ("Using voice: " + $george.DisplayName + " (" + $george.Gender + ", " + $george.Language + ")")

$targetDir = Join-Path (Get-Location) "public\audio\b101-recognize"
New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$items = @(
  @{ letter = 'A'; word = 'Apple' },
  @{ letter = 'B'; word = 'Ball' },
  @{ letter = 'C'; word = 'Cat' },
  @{ letter = 'D'; word = 'Dog' },
  @{ letter = 'E'; word = 'Egg' },
  @{ letter = 'F'; word = 'Fish' },
  @{ letter = 'G'; word = 'Goat' },
  @{ letter = 'H'; word = 'Hen' },
  @{ letter = 'I'; word = 'Ink' },
  @{ letter = 'J'; word = 'Jug' },
  @{ letter = 'K'; word = 'Kite' },
  @{ letter = 'L'; word = 'Lion' },
  @{ letter = 'M'; word = 'Mango' },
  @{ letter = 'N'; word = 'Nest' },
  @{ letter = 'O'; word = 'Orange' },
  @{ letter = 'P'; word = 'Pencil' },
  @{ letter = 'Q'; word = 'Queen' },
  @{ letter = 'R'; word = 'Rain' },
  @{ letter = 'S'; word = 'Sun' },
  @{ letter = 'T'; word = 'Tree' },
  @{ letter = 'U'; word = 'Umbrella' },
  @{ letter = 'V'; word = 'Van' },
  @{ letter = 'W'; word = 'Water' },
  @{ letter = 'X'; word = 'Xylophone' },
  @{ letter = 'Y'; word = 'Yam' },
  @{ letter = 'Z'; word = 'Zebra' }
)

foreach ($item in $items) {
  $ltr = $item.letter
  $word = $item.word
  $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-GB'><prosody rate='0.82' pitch='-2%' volume='100'>Find and tap on letter<break time='180ms'/><say-as interpret-as='characters'>$ltr</say-as><break time='350ms'/>as in<break time='120ms'/>$word.</prosody></speak>"
  $stream = Await ($synth.SynthesizeSsmlToStreamAsync($ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $size = [uint32]$stream.Size
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  Await ($reader.LoadAsync($size)) ([uint32]) | Out-Null
  $bytes = New-Object byte[] $size
  $reader.ReadBytes($bytes)
  $bytes = Normalize-Pcm16Wav $bytes 0.92
  $outPath = Join-Path $targetDir ($ltr.ToLower() + ".wav")
  [System.IO.File]::WriteAllBytes($outPath, $bytes)
  $reader.Dispose()
  $stream.Dispose()
  Write-Host ("Generated calm/normalized " + $ltr + " -> " + $outPath + " (" + $size + " bytes)")
}

Write-Host "Done! All 26 calm & normalized male voice WAV files generated."
