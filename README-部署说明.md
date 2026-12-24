# 科嘉电气官网演示站（AstroWind）

基于 [AstroWind](https://github.com/arthelokyo/astrowind)（Astro 7 + Tailwind CSS 4，MIT）改造，纯静态输出，托管在 GitHub Pages。

- 仓库：https://github.com/kejiadianqi888/kj-site-astrowind
- 默认地址：https://kejiadianqi888.github.io/kj-site-astrowind/
- 自定义域名：https://demo.sdkjdq.com （需在西部数码添加 CNAME 解析）

## 页面结构

| 路径 | 页面 |
| --- | --- |
| `/` | 首页：三大产品、适用场景、应用行业、选型 FAQ |
| `/products` | 产品总览（三张产品卡） |
| `/products/variable-frequency-power-supply` | 变频电源 |
| `/products/frequency-voltage-regulator` | 调频调压电源 |
| `/products/frequency-voltage-stabilizer` | 稳频稳压电源 |
| `/about` | 关于我们 |
| `/news` | 新闻动态（含 3 篇示例文章，技术文章可直接作为 SEO 内容底子） |
| `/contact` | 联系我们（电话/微信、地址、主营） |
| `/privacy` | 隐私政策 |

## 本地开发

```powershell
npm install
npm run dev      # 开发服务器，默认 http://localhost:4321
npm run build    # 产出静态文件到 dist/
npm run preview  # 预览 dist/ 构建结果
```

## 修改内容的位置

- 站点名称、域名、SEO 标题描述、语言、博客开关：`src/config.yaml`
- 导航与页脚：`src/navigation.ts`
- 首页内容：`src/pages/index.astro`
- 产品页（参数表、FAQ、应用场景都在同一个数据对象里改）：
  - `src/pages/products/variable-frequency-power-supply.astro`
  - `src/pages/products/frequency-voltage-regulator.astro`
  - `src/pages/products/frequency-voltage-stabilizer.astro`
- 新闻/技术文章：`src/data/post/*.md`（frontmatter 里 `image` 用 `~/assets/images/xxx.jpg`）
- 图片：`src/assets/images/`（构建时自动转 WebP 并生成多尺寸）
- 主题色、Logo：`src/components/CustomStyles.astro`、`src/components/Logo.astro`

## 部署到 GitHub Pages

`deploy-github.ps1` 通过 GitHub API 推送 `dist/` 并配置 Pages（不需要本地装 git）：

```powershell
$env:GITHUB_TOKEN = "ghp_xxx"        # 需要 repo 权限（Contents + Pages 读写）
$env:GH_OWNER     = "kejiadianqi888"
$env:GH_REPO      = "kj-site-astrowind"
$env:GH_CNAME     = "demo.sdkjdq.com"
pwsh -File .\deploy-github.ps1
```

脚本会：不存在则建仓库 → 上传全部文件（blob/tree/commit API）→ 更新 main 分支 → 开启 Pages 并写入自定义域名。

## 西部数码 DNS 设置（需在西部数码控制台操作）

在 sdkjdq.com 的解析记录里新增：

| 主机记录 | 记录类型 | 线路 | 记录值 | TTL |
| --- | --- | --- | --- | --- |
| `demo` | CNAME | 默认 | `kejiadianqi888.github.io` | 600 |

注意：

1. 只填 `demo`，不要填 `demo.sdkjdq.com`，也不要带 `https://`。
2. 记录值末尾不带斜杠、不带路径。
3. 解析生效后（通常 10 分钟内），在 GitHub 仓库 Settings → Pages 勾选 **Enforce HTTPS**，证书由 GitHub 自动签发。
4. 如果 apex 域名（sdkjdq.com）上已有其他 A 记录，不影响 `demo` 这条子域名。

## 待补充（等你给细节）

- 真实产品型号、容量、参数表（当前为常规范围示例，需按实际产品替换）
- 公司资质、厂房/设备实拍图（当前配图为 AI 生成的示意图，需换成实拍）
- 客服二维码与右下角客服飘窗（需要二维码图片）
- 工作时间、售后承诺等文字确认
- 在线询价表单（纯静态站点需接第三方表单服务或企业微信组件）

## 上线状态（2026-12-24 更新）

- 站点已部署：GitHub 仓库 `kejiadianqi888/kj-site-astrowind`，Pages 状态 built
- 域名解析已在西部数码配好：`demo` CNAME -> `kejiadianqi888.github.io`，TTL 600，状态正常
- 访问地址：http://demo.sdkjdq.com （已验证 200）
- HTTPS 证书：GitHub Pages 正在为 demo.sdkjdq.com 签发，尚未完成；签发后可在仓库 Settings → Pages 勾选 Enforce HTTPS
- 已接入真实素材：公司 Logo（透明底）用于页头、微信二维码用于联系页与右下角客服飘窗（飘窗含电话 15820090586）、三张产品图（抠图 + 工业背景合成，统一 1400×1050）、首页横幅（1920×760）

### 素材对应关系（如需调整请说明）

| 页面 | 图片 | 来源 |
| --- | --- | --- |
| 首页横幅 | kj-cabinet-line.jpg | 三柜大功率机（174202）+ 宽幅厂房背景 |
| 变频电源 | kj-product-vfps.jpg | 单柜触摸屏机（174113） |
| 调频调压电源 | kj-product-freq.jpg | 桌面式 AC POWER SOURCE（微信图片_20250218121817） |
| 稳频稳压电源 | kj-product-stab.jpg | 三柜大功率机（174202） |
| 应用场景 | kj-lab-test.jpg | 双柜组合机（174135） |

注：`微信图片_20241122174151.jpg` 机身印有他家品牌（BOS / www.bos-power.com），未使用。
