$ErrorActionPreference='Stop'
$root='C:\Users\gabri\Downloads\FOTOMATCH\fotomatchpro-main'
$dest=Join-Path $root 'fotomatchpro-v2.13.0.zip'
if(Test-Path $dest){Remove-Item $dest -Force}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$fs=[System.IO.File]::Open($dest,[System.IO.FileMode]::CreateNew)
$zip=New-Object System.IO.Compression.ZipArchive($fs,[System.IO.Compression.ZipArchiveMode]::Create)

$excludeFiles=@('.env','.env.local','*.zip','*.log','*.sqlite','*.sqlite-*','*.sqlite3','*.db','*.tmp.ps1','test-*tmp*')
$excludeDirs=@('node_modules','data','uploads','dist','release','.git','tmp')
$files=@()
foreach($f in [System.IO.Directory]::GetFiles($root,'*',[System.IO.SearchOption]::AllDirectories)){
  $rel=$f.Substring($root.Length).TrimStart('\')
  $top=$rel.Split('\')[0]
  if($excludeDirs -contains $top){continue}
  $skip=$false
  foreach($p in $excludeFiles){ if($rel -like $p){$skip=$true;break} }
  if(-not $skip){$files+=$f}
}
$files=$files | Sort-Object
foreach($f in $files){
  $rel=$f.Substring($root.Length).TrimStart('\').Replace('\','/')
  $entry=$zip.CreateEntry($rel,[System.IO.Compression.CompressionLevel]::Optimal)
  $bytes=[System.IO.File]::ReadAllBytes($f)
  $s=$entry.Open(); $s.Write($bytes,0,$bytes.Length); $s.Close()
}
$zip.Dispose(); $fs.Close()
Write-Output ("OK "+$dest+" "+[math]::Round((Get-Item $dest).Length/1MB,2)+" MB / "+$files.Count+" arquivos")
