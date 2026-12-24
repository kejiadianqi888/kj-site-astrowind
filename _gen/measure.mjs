import fs from 'node:fs';
import { newsContent, productContent } from '../src/lib/kj-content.ts';

const cnt = (arr) => arr.reduce((a, s) => a + (s.match(/[\u4e00-\u9fa5]/g) || []).length, 0);

const nws = JSON.parse(fs.readFileSync(new URL('../src/data/news.json', import.meta.url)));
const kws = JSON.parse(fs.readFileSync(new URL('../src/data/keywords.json', import.meta.url)));

let minN = 1e9, maxN = 0, badN = 0, sum = 0;
for (const n of nws) {
  const c = newsContent(n);
  const len = cnt([c.lead, ...c.sections.flatMap((s) => s.ps), c.closing]);
  minN = Math.min(minN, len); maxN = Math.max(maxN, len); sum += len;
  if (len < 1500) badN++;
}
let minP = 1e9, badP = 0, sumP = 0;
for (const k of kws) {
  const c = productContent(k);
  const len = cnt([c.brief, ...c.sections.flatMap((s) => s.ps), ...c.faqs.map((f) => f.q + f.a), c.closing]);
  minP = Math.min(minP, len); sumP += len;
  if (len < 1500) badP++;
}
console.log(JSON.stringify({
  news: { count: nws.length, min: minN, max: maxN, avg: Math.round(sum / nws.length), under1500: badN },
  products: { count: kws.length, min: minP, avg: Math.round(sumP / kws.length), under1500: badP },
}, null, 2));
