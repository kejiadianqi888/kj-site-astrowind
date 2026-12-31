# kj-site-astrowind

Static site for **Shandong Kejia Electric Co., Ltd.** — variable frequency power supplies and static
frequency converters (10 kVA to 3000 kVA, 50/60 Hz conversion, 208-690 V, 400-2000 Hz output).

- Live site: https://demo.sdkjdq.com/
- Technology articles: https://a.kjpwr.com/
- DC power supplies: https://dcdc.kjpwr.com/

## Build notes

Astro + Tailwind static output. 20k+ generated product and news pages, sitemap split into shards,
`.nojekyll` required (underscore directories such as `_astro/` are dropped otherwise), and two post
processing passes (`slim_dist.py`, `slim_head.py`) that externalise duplicated inline scripts and CSS
so the published tree stays under the GitHub Pages size limit.

    npm run build
    python3 slim_dist.py dist --apply
    python3 slim_head.py dist --apply
    git push (dist tree on main)
