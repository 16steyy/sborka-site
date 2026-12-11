// Превращает собранное приложение в набор статических страниц:
// у каждого адреса свой index.html с готовой разметкой, заголовком и мета-тегами.
// Плюс 404.html, sitemap.xml, robots.txt и RSS новостей.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

const { render, docsIndex, posts, SITE_URL } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

let template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// Ссылки на файлы, которых ещё не было во время сборки, Vite оставляет без base.
if (base !== '/') {
  template = template
    .replace('href="/news/rss.xml"', `href="${base}news/rss.xml"`)
    .replace('href="/manifest.webmanifest"', `href="${base}manifest.webmanifest"`)
    .replace('href="/favicon-32.png"', `href="${base}favicon-32.png"`)
    .replace('href="/apple-touch-icon.png"', `href="${base}apple-touch-icon.png"`)
    .replace('href="/favicon.svg"', `href="${base}favicon.svg"`);
}

const accountRoutes = ['/account/', '/register/'];
const routes = ['/', '/features/', '/pricing/', '/download/', '/news/', '/about/', '/privacy/', '/terms/', '/docs/', ...accountRoutes];
for (const lang of ['ru', 'en']) {
  for (const d of docsIndex[lang]) routes.push(`/docs/${lang}/${d.slug === 'index' ? '' : d.slug + '/'}`);
}
for (const p of posts) routes.push(`/news/${p.slug}/`);

function page(r) {
  return template
    .replace('<html lang="ru">', `<html lang="${r.lang}">`)
    .replace('<!--app-head-->', r.head)
    .replace('<!--app-html-->', r.html);
}

const indexable = new Set();
for (const route of routes) {
  const result = await render(route);
  if (!result.noindex && route !== '/docs/') indexable.add(route);
  const out = path.join(dist, route, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page(result));
}
fs.writeFileSync(path.join(dist, '404.html'), page(await render('/404/')));

// ---------- sitemap.xml ----------
const abs = (p) => SITE_URL + p;
const urls = [...indexable]
  .map((r) => {
    let alt = '';
    const m = r.match(/^\/docs\/(ru|en)\/(.*)$/);
    if (m && ['ru', 'en'].every((lang) => indexable.has(`/docs/${lang}/${m[2]}`))) {
      alt = ['ru', 'en']
        .map((l) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(`/docs/${l}/${m[2]}`)}"/>`)
        .join('');
    }
    const post = posts.find((p) => r === `/news/${p.slug}/`);
    const updated = post ? `\n    <lastmod>${post.date}</lastmod>` : '';
    return `  <url>\n    <loc>${abs(r)}</loc>${updated}${alt}\n  </url>`;
  });
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
);

// ---------- robots.txt ----------
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);

// ---------- RSS ----------
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const items = posts
  .map(
    (p) => `    <item>
      <title>${x(p.title)}</title>
      <link>${abs(`/news/${p.slug}/`)}</link>
      <guid isPermaLink="true">${abs(`/news/${p.slug}/`)}</guid>
      <pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate>
      <description>${x(p.summary)}</description>
    </item>`,
  )
  .join('\n');
fs.mkdirSync(path.join(dist, 'news'), { recursive: true });
fs.writeFileSync(
  path.join(dist, 'news', 'rss.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Новости Sborka</title>
    <link>${abs('/news/')}</link>
    <atom:link href="${abs('/news/rss.xml')}" rel="self" type="application/rss+xml"/>
    <description>Новые версии и функции Sborka, редактора сборок Minecraft</description>
    <language>ru</language>
${items}
  </channel>
</rss>
`,
);

// GitHub Pages: не прогонять сайт через Jekyll.
fs.writeFileSync(path.join(dist, '.nojekyll'), '');

console.log(`Готово: ${routes.length} страниц, 404.html, sitemap.xml, robots.txt, news/rss.xml`);
