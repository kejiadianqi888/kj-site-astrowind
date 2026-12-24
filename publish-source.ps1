param(
  [string]$Message = "content: 3000 产品页 + 3000 新闻页（关键词/标题驱动生成）"
)
$ErrorActionPreference = 'Stop'
$token = $env:GITHUB_TOKEN; $owner = $env:GH_OWNER; $repo = $env:GH_REPO
if (-not $token) { throw 'need GITHUB_TOKEN' }
$root = (Get-Location).Path
$headers = @{ Authorization = "Bearer $token"; Accept = 'application/vnd.github+json'; 'User-Agent' = 'kj-publisher' }

$skipDirs = @('node_modules', 'dist', '.astro', '_work', '_gen', '_shots', '_shots2', '.git', 'output')
$files = Get-ChildItem -LiteralPath $root -Recurse -File -Force | Where-Object {
  $rel = $_.FullName.Substring($root.Length + 1).Replace('\', '/')
  if ($rel -match '^\.git/') { return $false }
  $top = $rel.Split('/')[0]
  if ($skipDirs -contains $top) { return $false }
  if ($rel -like '.env*') { return $false }
  return $true
}

Write-Output "待上传文件数: $($files.Count)"
$entries = New-Object System.Collections.ArrayList
$i = 0
foreach ($f in $files) {
  $i++
  $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
  $bytes = [IO.File]::ReadAllBytes($f.FullName)
  $b64 = [Convert]::ToBase64String($bytes)
  $body = @{ content = $b64; encoding = 'base64' } | ConvertTo-Json -Compress
  $blob = Invoke-RestMethod -Method Post -Uri "https://api.github.com/repos/$owner/$repo/git/blobs" -Headers $headers -Body $body -ContentType 'application/json'
  $null = $entries.Add(@{ path = $rel; mode = '100644'; type = 'blob'; sha = $blob.sha })
  if ($i % 20 -eq 0) { Write-Output "  已上传 blob $i / $($files.Count)" }
}

$treeBody = @{ tree = $entries } | ConvertTo-Json -Depth 6 -Compress
$treePath = Join-Path $env:TEMP 'kj-tree.json'
[IO.File]::WriteAllText($treePath, $treeBody, [Text.UTF8Encoding]::new($false))
$tree = Invoke-RestMethod -Method Post -Uri "https://api.github.com/repos/$owner/$repo/git/trees" -Headers $headers -InFile $treePath -ContentType 'application/json'
Write-Output "tree: $($tree.sha)"

$ref = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/git/ref/heads/main" -Headers $headers
$parent = $ref.object.sha
$commitBody = @{ message = $Message; tree = $tree.sha; parents = @($parent) } | ConvertTo-Json -Compress
$commit = Invoke-RestMethod -Method Post -Uri "https://api.github.com/repos/$owner/$repo/git/commits" -Headers $headers -Body $commitBody -ContentType 'application/json'
Write-Output "commit: $($commit.sha)"

$patchBody = @{ sha = $commit.sha; force = $true } | ConvertTo-Json -Compress
$null = Invoke-RestMethod -Method Patch -Uri "https://api.github.com/repos/$owner/$repo/git/refs/heads/main" -Headers $headers -Body $patchBody -ContentType 'application/json'
Write-Output "已推送到 main，等待 GitHub Actions 构建部署"
