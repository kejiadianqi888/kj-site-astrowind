import keywords from '~/data/keywords.json';
import { CAT_MAP, type Kw } from '~/lib/kj-content';

export const prerender = true;

export const GET = () => {
  const kws = keywords as Kw[];
  const body = {
    site: '山东科嘉电气有限公司',
    domain: 'https://demo.sdkjdq.com',
    generatedAt: new Date().toISOString(),
    count: kws.length,
    items: kws.map((k) => ({
      url: `https://demo.sdkjdq.com/products/${k.s}`,
      title: k.kw,
      id: k.s,
      category: CAT_MAP[k.cat]?.name ?? k.cat,
      categorySlug: k.cat,
      intent: k.intent,
      type: k.type,
      region: k.rg || undefined,
      note: k.note || undefined,
    })),
  };

  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
