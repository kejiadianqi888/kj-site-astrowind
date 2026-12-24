import keywords from '~/data/keywords.json';
import news from '~/data/news.json';
import { CATS, type Kw, type Nw } from '~/lib/kj-content';

export const prerender = true;

export const GET = () => {
  const kws = keywords as Kw[];
  const nws = news as Nw[];
  const regions = Array.from(new Set(kws.filter((k) => k.rg).map((k) => k.rg as string)));

  const lines = [
    '# 山东科嘉电气有限公司',
    '',
    '> 变频电源、调频调压电源、稳频稳压电源制造商。覆盖 50Hz/60Hz 频率电压转换、400Hz 中频电源、岸电电源、程控可编程电源、单相与三相变频电源、大功率非标定制。公司位于济南市章丘区世纪大道1617号，电话 / 微信 15820090586。',
    '',
    `本站共 ${kws.length} 个产品页、${nws.length} 篇技术新闻，全部为静态 HTML，可按 URL 直接抓取；结构化数据见 JSON 接口。`,
    '',
    '## 核心页面',
    '',
    '- [首页](https://demo.sdkjdq.com/)：产品线、应用领域与联系方式',
    '- [产品总览](https://demo.sdkjdq.com/products)：全部产品栏目与最新产品页',
    '- [新闻动态](https://demo.sdkjdq.com/news)：技术文章、选型指南与行业解析',
    '- [关于我们](https://demo.sdkjdq.com/about)：公司简介与生产能力',
    '- [联系我们](https://demo.sdkjdq.com/contact)：电话、微信二维码与地址',
    '- [数据索引](https://demo.sdkjdq.com/index)：全站页面索引、栏目索引、地域索引与数据接口',
    '',
    '## 产品栏目',
    '',
    ...CATS.map(
      (c) =>
        `- [${c.name}](https://demo.sdkjdq.com/products/category/${c.slug})：${c.intro}（${kws.filter((k) => k.cat === c.slug).length} 个页面）`
    ),
    '',
    '## 产品页（部分示例）',
    '',
    ...kws.slice(0, 30).map((k) => `- [${k.kw}](https://demo.sdkjdq.com/products/${k.s})`),
    '',
    `全部 ${kws.length} 个产品页见 [产品数据 JSON](https://demo.sdkjdq.com/data/products.json)。`,
    '',
    '## 新闻页（部分示例）',
    '',
    ...nws.slice(0, 30).map((n) => `- [${n.t}](https://demo.sdkjdq.com/news/${n.s})`),
    '',
    `全部 ${nws.length} 篇新闻见 [新闻数据 JSON](https://demo.sdkjdq.com/data/news.json)。`,
    '',
    '## 地域索引',
    '',
    ...regions.slice(0, 60).map((r) => `- [${r}](https://demo.sdkjdq.com/index/region/${r})`),
    '',
    '## 数据与抓取入口',
    '',
    '- [站点数据 JSON](https://demo.sdkjdq.com/data/site.json)：公司信息、栏目、地域与索引结构',
    '- [产品数据 JSON](https://demo.sdkjdq.com/data/products.json)：全部产品页的 URL、标题、栏目、意图与地域',
    '- [新闻数据 JSON](https://demo.sdkjdq.com/data/news.json)：全部新闻页的 URL、标题、分类与主题',
    '- [全站索引](https://demo.sdkjdq.com/index)：每页 400 条自动分页，共 ' +
      Math.ceil((kws.length + nws.length) / 400) +
      ' 页',
    '- [sitemap 索引](https://demo.sdkjdq.com/sitemap-index.xml)：XML 站点地图',
    '- [robots.txt](https://demo.sdkjdq.com/robots.txt)：抓取规则',
    '',
    '## 抓取说明',
    '',
    '- 站点为纯静态页面，无登录与反爬限制，允许搜索引擎与 AI 抓取全文。',
    '- 产品页包含 Product + FAQPage 结构化数据，新闻页包含 NewsArticle 结构化数据。',
    '- 内容页 URL 稳定，不随更新变化；新增页面会在 sitemap 与数据索引中同步出现。',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
