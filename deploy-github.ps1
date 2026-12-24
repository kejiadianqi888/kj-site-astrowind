# 用法：把 dist 目录发布到 GitHub 仓库并开启 GitHub Pages
#   $env:GITHUB_TOKEN = "ghp_xxx"          # 需要 repo 权限（fine-grained: Contents + Pages 读写）
#   $env:GH_OWNER     = "kejiadianqi888"
#   $env:GH_REPO      = "kj-site-astrowind"
#   $env:GH_CNAME     = "demo.sdkjdq.com"  # 可选，自定义域名
#   pwsh -File deploy-github.ps1
param(
  [string]$Dist = "dist",
  [string]$Branch = "main",
  [string]$Message = "deploy: astrowind demo site"
)

$ErrorActionPreference = "Stop"
$token = $env:GITHUB_TOKEN
$owner = $env:GH_OWNER
$repo  = $env:GH_REPO
$cname = $env:GH_CNAME
if (-not $token -or -not $owner -or -not $repo) { throw "请先设置 GITHUB_TOKEN / GH_OWNER / GH_REPO" }

$api = "https://api.github.com"
$headers = @{
  Authorization = "Bearer $token"
  Accept        = "application/vnd.github+json"
  "User-Agent"  = "kj-deploy-script"
  "X-GitHub-Api-Version" = "2022-11-28"
}

function Invoke-GH {
  param([string]$Method, [string]$Path, $Body, [switch]$Allow404)
  $req = @{ Method = $Method; Uri = "$api$Path"; Headers = $headers; TimeoutSec = 60 }
  if ($Body) { $req.Body = ($Body | ConvertTo-Json -Depth 20 -Compress); $req.ContentType = "application/json; charset=utf-8" }
  for ($i = 1; $i -le 4; $i++) {
    try { return Invoke-RestMethod @req }
    catch {
      $code = $_.Exception.Response.StatusCode.value__
      if ($code -eq 404 -and $Allow404) { return $null }
      if ($i -eq 4) { throw "$Method $Path 失败：$($_.Exception.Message)" }
      Start-Sleep -Seconds (2 * $i)
    }
  }
}

# 1. 仓库
$r = Invoke-GH GET "/repos/$owner/$repo" -Allow404
if (-not $r) {
  Write-Host "创建仓库 $owner/$repo ..."
  Invoke-GH POST "/user/repos" @{ name = $repo; private = $false; auto_init = $true; description = "科嘉电气官网（AstroWind）" } | Out-Null
  Start-Sleep -Seconds 3
}

# 2. 当前分支头
$head = Invoke-GH GET "/repos/$owner/$repo/git/ref/heads/$Branch" -Allow404
$parentSha = $null
$baseTree = $null
if ($head) { $parentSha = $head.object.sha; $baseTree = (Invoke-GH GET "/repos/$owner/$repo/git/commits/$parentSha").tree.sha }
else {
  $main = Invoke-GH GET "/repos/$owner/$repo/git/ref/heads/main" -Allow404
  if ($main) { $parentSha = $main.object.sha; $baseTree = (Invoke-GH GET "/repos/$owner/$repo/git/commits/$parentSha").tree.sha }
}

# 3. 生成 .nojekyll，保证 _astro 目录不被 Jekyll 忽略
New-Item -ItemType File -Path (Join-Path $Dist ".nojekyll") -Force | Out-Null
if ($cname) { Set-Content -Path (Join-Path $Dist "CNAME") -Value $cname -NoNewline -Encoding ascii }

# 4. 上传 blob
$files = Get-ChildItem $Dist -Recurse -File
$tree = @()
$n = 0
foreach ($f in $files) {
  $rel = $f.FullName.Substring((Resolve-Path $Dist).Path.Length + 1).Replace("\", "/")
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($f.FullName))
  $blob = Invoke-GH POST "/repos/$owner/$repo/git/blobs" @{ content = $b64; encoding = "base64" }
  $tree += @{ path = $rel; mode = "100644"; type = "blob"; sha = $blob.sha }
  $n++
  if ($n % 10 -eq 0) { Write-Host "已上传 $n / $($files.Count)" }
}

# 5. 树 + 提交 + 更新分支
$treeBody = @{ tree = $tree }
if ($baseTree) { $treeBody.base_tree = $baseTree }
$newTree = Invoke-GH POST "/repos/$owner/$repo/git/trees" $treeBody

$commitBody = @{ message = $Message; tree = $newTree.sha }
if ($parentSha) { $commitBody.parents = @($parentSha) }
$commit = Invoke-GH POST "/repos/$owner/$repo/git/commits" $commitBody

if ($parentSha) {
  Invoke-GH PATCH "/repos/$owner/$repo/git/refs/heads/$Branch" @{ sha = $commit.sha; force = $true } | Out-Null
} else {
  Invoke-GH POST "/repos/$owner/$repo/git/refs" @{ ref = "refs/heads/$Branch"; sha = $commit.sha } | Out-Null
}

# 6. 开启 Pages
$pagesBody = @{ source = @{ branch = $Branch; path = "/" } }
if ($cname) { $pagesBody.cname = $cname }
try {
  Invoke-GH POST "/repos/$owner/$repo/pages" $pagesBody | Out-Null
  Write-Host "已开启 GitHub Pages"
} catch {
  Invoke-GH PUT "/repos/$owner/$repo/pages" $pagesBody | Out-Null
  Write-Host "已更新 GitHub Pages 配置"
}

Write-Host ""
Write-Host "完成：https://$owner.github.io/$repo/"
if ($cname) { Write-Host "自定义域名：https://$cname （需在西部数码添加 CNAME 记录）" }
