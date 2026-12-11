import { renderToString } from 'react-dom/server';
import App, { resolveRoute } from './App.jsx';
import { getMeta, headTags, SITE_URL } from './lib/meta.js';
import { loadDoc, docsIndex, posts } from './lib/content.js';

export { docsIndex, posts, SITE_URL };

export async function render(path) {
  const route = resolveRoute(path);
  if (route.page === 'docs') await loadDoc(route.lang, route.slug);
  const html = renderToString(<App path={path} />);
  const meta = getMeta(route, path);
  return { html, head: headTags(meta), lang: meta.lang, noindex: !!meta.noindex };
}
