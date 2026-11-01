$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$z=[System.IO.Compression.ZipFile]::OpenRead('C:\Users\gabri\Downloads\FOTOMATCH\fotomatchpro-main\fotomatchpro-v2.13.0.zip')
$names=@($z.Entries | ForEach-Object { $_.FullName })
Write-Output ('TOTAL ' + $names.Count)
Write-Output ('SEP-BACKSLASH ' + @($names | Where-Object { $_.Contains('\') }).Count)
$leaks=@($names | Where-Object { $_ -eq '.env' -or ($_ -like '*.sqlite*') -or ($_.StartsWith('node_modules/')) -or ($_.StartsWith('data/')) -or ($_.StartsWith('uploads/')) })
Write-Output ('LEAKS ' + $leaks.Count + ' :: ' + ($leaks -join ', '))
$sus=@($names | Where-Object { $_ -match '(?i)\.env|^data|^uploads|node_modules|sqlite|\.log$|\.zip$' })
foreach($s in $sus){ Write-Output ('SUS? ' + $s) }
foreach($k in @('package.json','package-lock.json','server.mjs','src/app.mjs','src/qr.mjs','src/pix.mjs','src/zip.mjs','docs/RELATORIO_COMPLETO.md','docs/V6_INVENTARIO_250.md','public/sw.js','tests/e2e.mjs','migrations/001_init.sql','Dockerfile','compose.yaml','README.md','netlify.toml','netlify/functions/api.mjs','docs/DEPLOY_NETLIFY.md','docs/DEPLOY_VPS_LINUX.md','deploy/vps/install.sh','deploy/vps/fotomatch.service','deploy/vps/nginx.conf','deploy/vps/fotomatch-backup.cron','.env.example')){ if($names -notcontains $k){Write-Output ('MISSING '+$k)} }
if($names -contains 'fotomatchpro-v2.12.0.zip'){Write-Output 'MISSING: zip antigo vazou no pacote'}
function ReadEntry($name){ $e=$z.Entries | Where-Object { $_.FullName -eq $name }; $sr=New-Object System.IO.StreamReader($e.Open()); $t=$sr.ReadToEnd(); $sr.Close(); $t }
Write-Output ('PKG-2130 ' + ((ReadEntry 'package.json') -match '2\.13\.0'))
Write-Output ('NETLIFY-ORIGIN ' + ((ReadEntry 'netlify/functions/api.mjs') -match 'API_ORIGIN'))
Write-Output ('SWCACHE ' + (ReadEntry 'public/sw.js').Split("`n")[0].Trim())
$z.Dispose()
Write-Output 'FIM'
