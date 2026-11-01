$ErrorActionPreference='Stop'
$root=Join-Path (Get-Location) 'netlify-upload'
$dest=Join-Path (Get-Location) 'birelo-sports-netlify-v2.14.0.zip'
if(Test-Path $dest){Remove-Item $dest -Force}
Add-Type -AssemblyName System.IO.Compression
$fs=[System.IO.File]::Open($dest,[System.IO.FileMode]::CreateNew)
$zip=New-Object System.IO.Compression.ZipArchive($fs,[System.IO.Compression.ZipArchiveMode]::Create)
$files=[System.IO.Directory]::GetFiles($root,'*',[System.IO.SearchOption]::AllDirectories)
foreach($f in $files){
  $rel=$f.Substring($root.Length).TrimStart('\').Replace('\','/')
  $entry=$zip.CreateEntry($rel,[System.IO.Compression.CompressionLevel]::Optimal)
  $bytes=[System.IO.File]::ReadAllBytes($f)
  $s=$entry.Open(); $s.Write($bytes,0,$bytes.Length); $s.Close()
}
$zip.Dispose(); $fs.Close()
Write-Output ("OK "+$dest+" "+[math]::Round((Get-Item $dest).Length/1MB,2)+" MB / "+$files.Count+" arquivos")
