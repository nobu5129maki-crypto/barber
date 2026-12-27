# www/ をエックスサーバー public_html/barber/ のみへアップロード（他フォルダは触らない）
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$KeySrc = "$env:USERPROFILE\.grok\agent-host-daemon\cursor_agent_stores\u317137523\files\xserver\ninsougaku_xserver_rsa2048"
$Remote = 'xs519923@xs519923.xsrv.jp'
$RemoteDir = '/home/xs519923/xs519923.xsrv.jp/public_html/barber'
$LocalDir = Join-Path $Root 'www'

if (-not (Test-Path $KeySrc)) { Write-Error 'SSH 鍵が見つかりません。' }
if (-not (Test-Path $LocalDir)) { Write-Error "アップロード元 $LocalDir がありません。" }

$key = Join-Path $env:TEMP "barber-deploy-$([Guid]::NewGuid().ToString('N')).key"
Copy-Item $KeySrc $key -Force
icacls $key /inheritance:r | Out-Null
icacls $key /grant:r "${env:USERNAME}:(R)" | Out-Null

$sshBase = @('-i', $key, '-p', '10022', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=accept-new')

function Scp-ToRemote($localPath, $remotePath) {
  & scp -i $key -P 10022 -o BatchMode=yes -o StrictHostKeyChecking=accept-new $localPath "${Remote}:${remotePath}"
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

try {
  & ssh @sshBase $Remote "mkdir -p $RemoteDir/auth $RemoteDir/icons $RemoteDir/downloads"
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  $rootFiles = @(
    '.htaccess', 'index.php', 'app.html', 'app.js', 'app.css',
    'login.html', 'login.css', 'login.js',
    'manifest.webmanifest', 'service-worker.js'
  )
  foreach ($name in $rootFiles) {
    $local = Join-Path $LocalDir $name
    if (-not (Test-Path $local)) { continue }
    Scp-ToRemote $local "$RemoteDir/$name"
  }

  foreach ($dir in @('auth', 'icons')) {
    $localSub = Join-Path $LocalDir $dir
    if (-not (Test-Path $localSub)) { continue }
    Get-ChildItem $localSub -File | ForEach-Object {
      Scp-ToRemote $_.FullName "$RemoteDir/$dir/$($_.Name)"
    }
  }

  $apk = Join-Path $LocalDir 'downloads\barber-preview.apk'
  if (Test-Path $apk) {
    Scp-ToRemote $apk "$RemoteDir/downloads/barber-preview.apk"
  }

  & ssh @sshBase $Remote "find $RemoteDir -type d -exec chmod 755 {} \; ; find $RemoteDir -type f -exec chmod 644 {} \;"
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
  if (Test-Path $key) {
    icacls $key /grant:r "${env:USERNAME}:(F)" | Out-Null
    Remove-Item -Force $key -ErrorAction SilentlyContinue
  }
}

Write-Host 'Xserver upload finished. https://xs519923.xsrv.jp/barber/'