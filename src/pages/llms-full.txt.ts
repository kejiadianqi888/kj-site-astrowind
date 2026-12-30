import keywords from '~/data/keywords.json';
import news from '~/data/news.json';
import { CATS, type Kw, type Nw } from '~/lib/kj-content';

export const prerender = true;

// /llms-full.txt —— 供 LLM / AI 检索使用的全量 URL 清单（llms.txt 的扩展版）
export const GET = () => {
  const kws = keywords as Kw[];
  const nws = news as Nw[];
  const regions = Array.from(new Set(kws.filter((k) => k.rg).map((k) => k.rg as string)));
  const B = 'https://demo.sdkjdq.com';
  const newsCats = Array.from(new Set(nws.map((n) => n.cat)));

  const lines = [
    '# 山东科嘉电气有限公司 — 全量站点清单（llms-full.txt）',
    '',
    '> 变频电源、调频调压电源、稳频稳压电源制造商，位于济南市章丘区世纪大道1617号，电话 / 微信 15820090586。',
    '> 本文件列出本站全部可抓取 URL，共 ' +
      (kws.length + nws.length + regions.length + CATS.length + newsCats.length + 12) +
      ' 条，均为静态 HTML，无登录与反爬限制。',
    '',
    '## 核心页面',
    '',
    ...[
      ['首页', '/'],
      ['产品中心', '/products'],
      ['新闻动态', '/news'],
      ['关于我们', '/about'],
      ['联系我们', '/contact'],
      ['数据索引', '/index'],
      ['地域索引', '/index/region'],
      ['常见问题/隐私声明', '/privacy'],
    ].map(([t, u]) => `- [${t}](${B}${u})`),
    '',
    '## 产品栏目（' + CATS.length + '）',
    '',
    ...CATS.map((c) => `- [${c.name}](${B}/products/category/${c.slug})：${c.intro}`),
    '',
    '## 新闻栏目（' + newsCats.length + '）',
    '',
    ...newsCats.map((c) => `- [${c}](${B}/news/category/${encodeURIComponent(c)})`),
    '',
    '## 产品页（' + kws.length + '）',
    '',
    ...kws.map((k) => `- [${k.kw}](${B}/products/${k.s})`),
    '',
    '## 新闻页（' + nws.length + '）',
    '',
    ...nws.map((n) => `- [${n.t}](${B}/news/${n.s})`),
    '',
    '## 地域索引（' + regions.length + '）',
    '',
    ...regions.map((r) => `- [${r}](${B}/index/region/${r})`),
    '',
    '## 机器可读数据',
    '',
    ...['/data/products.json', '/data/news.json', '/data/site.json', '/sitemap-index.xml', '/sitemap-0.xml', '/robots.txt', '/llms.txt', '/rss.xml'].map(
      (u) => `- ${B}${u}`
    ),
    '',
    '## 结构化数据说明',
    '',
    '- 全站页面输出 Organization + WebSite（@id 固定为 /#organization、/#website）。',
    '- 产品页输出 Product + FAQPage + BreadcrumbList。',
    '- 新闻页输出 NewsArticle + BreadcrumbList。',
    '- 列表页输出 CollectionPage + ItemList + BreadcrumbList。',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
