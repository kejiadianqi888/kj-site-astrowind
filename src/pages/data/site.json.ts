import keywords from '~/data/keywords.json';
import news from '~/data/news.json';
import { CATS, type Kw, type Nw } from '~/lib/kj-content';

export const prerender = true;

export const GET = () => {
  const kws = keywords as Kw[];
  const nws = news as Nw[];

  const counts = new Map<string, number>();
  for (const k of kws) {
    if (!k.rg) continue;
    counts.set(k.rg, (counts.get(k.rg) ?? 0) + 1);
  }

  const newsCats = new Map<string, number>();
  for (const n of nws) newsCats.set(n.cat, (newsCats.get(n.cat) ?? 0) + 1);

  const body = {
    site: {
      name: '山东科嘉电气有限公司',
      url: 'https://demo.sdkjdq.com',
      language: 'zh-CN',
      description:
        '山东科嘉电气有限公司专业生产变频电源、调频调压电源、稳频稳压电源，覆盖 50Hz/60Hz 频率电压转换、400Hz 中频、岸电、程控可编程与大功率非标定制。',
      telephone: '15820090586',
      wechat: '15820090586',
      address: '济南市章丘区世纪大道1617号',
      products: ['变频电源', '调频调压电源', '稳频稳压电源'],
    },
    generatedAt: new Date().toISOString(),
    totals: {
      products: kws.length,
      news: nws.length,
      all: kws.length + nws.length,
      regions: counts.size,
      productCategories: CATS.length,
      newsCategories: newsCats.size,
      indexPages: Math.ceil((kws.length + nws.length) / 400),
    },
    productCategories: CATS.map((c) => ({
      name: c.name,
      slug: c.slug,
      url: `https://demo.sdkjdq.com/products/category/${c.slug}`,
      count: kws.filter((k) => k.cat === c.slug).length,
    })),
    newsCategories: Array.from(newsCats.entries()).map(([name, count]) => ({
      name,
      url: `https://demo.sdkjdq.com/news/category/${encodeURIComponent(name)}`,
      count,
    })),
    regions: Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, url: `https://demo.sdkjdq.com/index/region/${name}`, count })),
    indexes: {
      overview: 'https://demo.sdkjdq.com/index',
      allPages: Array.from({ length: Math.ceil((kws.length + nws.length) / 400) }, (_, i) => ({
        page: i + 1,
        url: `https://demo.sdkjdq.com/index/all/${i + 1}`,
      })),
      region: 'https://demo.sdkjdq.com/index/region',
      productsJson: 'https://demo.sdkjdq.com/data/products.json',
      newsJson: 'https://demo.sdkjdq.com/data/news.json',
      siteJson: 'https://demo.sdkjdq.com/data/site.json',
      llms: 'https://demo.sdkjdq.com/llms.txt',
      sitemap: 'https://demo.sdkjdq.com/sitemap-index.xml',
      robots: 'https://demo.sdkjdq.com/robots.txt',
      rss: 'https://demo.sdkjdq.com/rss.xml',
    },
  };

  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
