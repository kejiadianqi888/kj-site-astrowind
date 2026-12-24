import news from '~/data/news.json';
import { type Nw } from '~/lib/kj-content';

export const prerender = true;

export const GET = () => {
  const nws = news as Nw[];
  const body = {
    site: '山东科嘉电气有限公司',
    domain: 'https://demo.sdkjdq.com',
    generatedAt: new Date().toISOString(),
    count: nws.length,
    items: nws.map((n) => ({
      url: `https://demo.sdkjdq.com/news/${n.s}`,
      title: n.t,
      id: n.s,
      category: n.cat,
      topic: n.topic,
      type: n.type,
    })),
  };

  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
