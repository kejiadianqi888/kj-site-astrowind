import { getPermalink, getBlogPermalink } from './utils/permalinks';

export const headerData = {
  links: [
    { text: '首页', href: getPermalink('/') },
    {
      text: '产品中心',
      links: [
        { text: '变频电源', href: getPermalink('/products/variable-frequency-power-supply') },
        { text: '调频调压电源', href: getPermalink('/products/frequency-voltage-regulator') },
        { text: '稳频稳压电源', href: getPermalink('/products/frequency-voltage-stabilizer') },
        { text: '全部产品', href: getPermalink('/products') },
      ],
    },
    { text: '应用领域', href: getPermalink('/#applications') },
    { text: '关于我们', href: getPermalink('/about') },
    { text: '新闻动态', href: getBlogPermalink() },
    { text: '联系我们', href: getPermalink('/contact') },
  ],
  actions: [{ text: '15820090586', href: 'tel:15820090586' }],
};

export const footerData = {
  links: [
    {
      title: '产品中心',
      links: [
        { text: '变频电源', href: getPermalink('/products/variable-frequency-power-supply') },
        { text: '调频调压电源', href: getPermalink('/products/frequency-voltage-regulator') },
        { text: '稳频稳压电源', href: getPermalink('/products/frequency-voltage-stabilizer') },
        { text: '产品总览', href: getPermalink('/products') },
      ],
    },
    {
      title: '关于我们',
      links: [
        { text: '公司简介', href: getPermalink('/about') },
        { text: '应用领域', href: getPermalink('/#applications') },
        { text: '新闻动态', href: getBlogPermalink() },
        { text: '联系我们', href: getPermalink('/contact') },
      ],
    },
    {
      title: '联系方式',
      links: [
        { text: '电话 / 微信：15820090586', href: 'tel:15820090586' },
        { text: '地址：济南市章丘区世纪大道1617号', href: getPermalink('/contact') },
      ],
    },
    {
      title: '数据索引',
      links: [
        { text: '全站索引', href: getPermalink('/index') },
        { text: '产品索引', href: getPermalink('/products') },
        { text: '新闻索引', href: getPermalink('/news') },
        { text: '地域索引 GEO', href: getPermalink('/index/region') },
        { text: '产品数据 JSON', href: getPermalink('/data/products.json') },
        { text: '新闻数据 JSON', href: getPermalink('/data/news.json') },
        { text: '站点数据 JSON', href: getPermalink('/data/site.json') },
        { text: 'llms.txt', href: getPermalink('/llms.txt') },
        { text: 'llms-full.txt 全量清单', href: getPermalink('/llms-full.txt') },
        { text: 'sitemap 索引', href: getPermalink('/sitemap-index.xml') },
        { text: 'robots.txt', href: getPermalink('/robots.txt') },
      ],
    },
  ],
  secondaryLinks: [{ text: '隐私政策', href: getPermalink('/privacy') }],
  socialLinks: [],
  footNote: `
    山东科嘉电气有限公司 · 变频电源 / 调频调压电源 / 稳频稳压电源 · 济南市章丘区世纪大道1617号
  `,
};
