# SecTools offline server for Windows: serves ./site on http://localhost:<port>/ only.
# Uses the .NET HttpListener built into Windows PowerShell; no installation needed.
param([int]$Port = 8787)
$ErrorActionPreference = "Stop"
$root = Join-Path $PSScriptRoot "site"
$types = @{
  ".html" = "text/html; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"; ".mjs" = "text/javascript; charset=utf-8"
  ".css" = "text/css; charset=utf-8"; ".json" = "application/json"; ".txt" = "text/plain; charset=utf-8"
  ".svg" = "image/svg+xml"; ".png" = "image/png"; ".jpg" = "image/jpeg"; ".ico" = "image/x-icon"
  ".woff2" = "font/woff2"; ".webmanifest" = "application/manifest+json"; ".xml" = "application/xml"; ".wasm" = "application/wasm"
}
$listener = New-Object System.Net.HttpListener
for ($try = 0; $try -lt 10; $try++) {
  $listener.Prefixes.Clear()
  $listener.Prefixes.Add("http://localhost:$Port/")
  try { $listener.Start(); break } catch { $Port++ }
}
if (-not $listener.IsListening) { Write-Host "Could not open a local port." ; exit 1 }
$url = "http://localhost:$Port/"
Write-Host "SecTools offline is running at $url"
Write-Host "Keep this window open. Close it to stop the server."
Start-Process $url
$rootFull = [System.IO.Path]::GetFullPath($root).TrimEnd("\") + "\"
while ($listener.IsListening) {
  $context = $listener.GetContext()
  $response = $context.Response
  try {
    $path = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart("/")
    $file = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($rootFull, $path))
    if (-not ($file + "\").StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) { $file = "" }
    elseif ([System.IO.Directory]::Exists($file)) { $file = [System.IO.Path]::Combine($file, "index.html") }
    if ($file -and [System.IO.File]::Exists($file)) { $status = 200 }
    else { $status = 404; $file = [System.IO.Path]::Combine($rootFull, "404.html") }
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    $response.StatusCode = $status
    $response.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
  } catch {
    $response.StatusCode = 500
  } finally {
    $response.OutputStream.Close()
  }
}
