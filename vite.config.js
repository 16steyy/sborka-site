import { createHash } from 'node:crypto';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import markdown from './plugins/markdown.js';

// BASE_PATH и SITE_URL подставляет workflow GitHub Pages (.github/workflows/deploy.yml).
// Локально сайт открывается от корня.
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const siteUrl = (process.env.SITE_URL || 'https://sborkamc.ru').replace(/\/$/, '');
const metrikaHosts = ['mc.yandex.ru', 'mc.yandex.com', 'mc.webvisor.com', 'mc.webvisor.org'];
const metrikaOrigins = metrikaHosts.map(host => `https://${host}`).join(' ');

function checkoutSecurity(apiOrigin) {
  return {
    name: 'checkout-security',
    apply: 'build',
    transformIndexHtml(html) {
      // Pin the theme bootstrap and analytics initializer without allowing arbitrary inline scripts.
      const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, script]) =>
        `'sha256-${createHash('sha256').update(script.replace(/\r\n/g, '\n')).digest('base64')}'`);
      const policy = [
        "default-src 'self'",
        ["script-src 'self'", metrikaOrigins, 'https://yastatic.net', ...hashes].join(' '),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' https: data:",
        `connect-src 'self' ${apiOrigin} https://api.github.com ${metrikaOrigins} ${metrikaHosts.map(host => `wss://${host}`).join(' ')}`,
        `frame-src blob: ${metrikaOrigins}`,
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
      ].join('; ');
      return [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
        { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
      ];
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const { VITE_SBORKA_API_URL } = loadEnv(mode, process.cwd());
  const api = new URL(VITE_SBORKA_API_URL || 'https://api.sborkamc.ru');
  if (api.username || api.password || (api.protocol !== 'https:' &&
    !(command === 'serve' && api.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(api.hostname)))) {
    throw new Error('VITE_SBORKA_API_URL must use HTTPS or local development HTTP');
  }
  return {
  base,
  plugins: [markdown({ base }), react(), checkoutSecurity(api.origin)],
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
  // Явный IPv4-адрес вместо localhost: на Windows localhost иногда уходит в IPv6 (::1) и не открывается.
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: VITE_SBORKA_API_URL ? undefined : {
      '/__sborka_api/v1/': {
        target: api.origin,
        changeOrigin: true,
        rewrite: (path) => path.slice('/__sborka_api'.length),
        bypass(req, res) {
          const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
          const sameOrigin = !req.headers.origin || req.headers.origin === 'http://' + req.headers.host;
          if (local && sameOrigin) return;
          res.writeHead(403);
          res.end();
          return false;
        },
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  };
});
