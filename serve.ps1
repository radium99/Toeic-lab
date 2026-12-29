# TOEIC LAB - local preview server (Windows PowerShell 5+, no extra install needed)
#   Double-click serve.bat, or run: powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 8765
#   Then open http://localhost:8765/ in Chrome or Edge.
#   localhost counts as a secure context, so the install button, service worker and
#   offline mode can be tested here on a PC. Smartphones need an HTTPS address (see README).
param([int]$Port = 8765)

$root = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
if (-not $root.EndsWith('\')) { $root = $root + '\' }
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
try {
  $listener.Start()
} catch {
  Write-Host "Could not listen on port $Port. Is another server already using it?"
  exit 1
}
Write-Host "TOEIC LAB local server: http://localhost:$Port/"
Write-Host "Press Ctrl+C to stop."

$mime = @{
  '.html'        = 'text/html; charset=utf-8'
  '.css'         = 'text/css; charset=utf-8'
  '.js'          = 'text/javascript; charset=utf-8'
  '.json'        = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.png'         = 'image/png'
  '.svg'         = 'image/svg+xml'
  '.ico'         = 'image/x-icon'
  '.txt'         = 'text/plain; charset=utf-8'
}

function Send-Response($stream, [int]$code, [string]$status, [string]$type, [byte[]]$body, [bool]$headOnly) {
  $header = "HTTP/1.1 $code $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nX-Content-Type-Options: nosniff`r`nConnection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($header)
  $stream.Write($hb, 0, $hb.Length)
  if (-not $headOnly -and $body.Length -gt 0) { $stream.Write($body, 0, $body.Length) }
  $stream.Flush()
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $stream.ReadTimeout = 1200
      $stream.WriteTimeout = 5000
      $buf = New-Object byte[] 4096
      $sb = New-Object System.Text.StringBuilder
      while ($sb.Length -lt 65536) {
        $n = $stream.Read($buf, 0, $buf.Length)
        if ($n -le 0) { break }
        [void]$sb.Append([System.Text.Encoding]::ASCII.GetString($buf, 0, $n))
        if ($sb.ToString().Contains("`r`n`r`n")) { break }
      }
      $head = $sb.ToString()
      $first = ($head -split "`r`n")[0]
      if ($first -notmatch '^(GET|HEAD)\s+(\S+)') { continue }
      $method = $Matches[1]
      $target = $Matches[2]
      $path = $target
      $q = $path.IndexOf('?')
      if ($q -ge 0) { $path = $path.Substring(0, $q) }
      $h = $path.IndexOf('#')
      if ($h -ge 0) { $path = $path.Substring(0, $h) }
      try { $path = [System.Uri]::UnescapeDataString($path) } catch { }
      if ($path -eq '/' -or $path.EndsWith('/')) { $path = $path + 'index.html' }
      $rel = $path.TrimStart('/').Replace('/', '\')
      $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
      $ok = $full.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase) -and [System.IO.File]::Exists($full)
      if ($ok) {
        $bytes = [System.IO.File]::ReadAllBytes($full)
        $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
        $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        Send-Response $stream 200 'OK' $type $bytes ($method -eq 'HEAD')
      } else {
        $msg = [System.Text.Encoding]::UTF8.GetBytes('Not found')
        Send-Response $stream 404 'Not Found' 'text/plain; charset=utf-8' $msg ($method -eq 'HEAD')
      }
    } catch {
      # Idle preconnect or aborted request: ignore and keep serving.
    } finally {
      try { $client.Close() } catch { }
    }
  }
} finally {
  $listener.Stop()
}
