// Делает PNG-иконки и картинку для соцсетей (og.png) из public/favicon.svg.
// Запускается вручную: npm run images. Результат лежит в public/ и коммитится.

import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const pub = path.resolve('public');
const icon = fs.readFileSync(path.join(pub, 'favicon.svg'), 'utf8');

function png(svg, width, out) {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: true } });
  fs.writeFileSync(path.join(pub, out), r.render().asPng());
  console.log('public/' + out);
}

png(icon, 32, 'favicon-32.png');
png(icon, 192, 'icon-192.png');
png(icon, 512, 'icon-512.png');

// Для iOS иконка без прозрачных углов.
const inner = icon.replace(/<\?xml[^>]*>/, '').replace(/<svg[^>]*>/, '').replace('</svg>', '');
png(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#141416"/>${inner}</svg>`, 180, 'apple-touch-icon.png');

// Картинка 1200×630 для ссылок в Telegram, VK, Discord и поисковиках.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#141416"/>
  <g transform="translate(760 145) scale(0.65)">${inner}</g>
  <text x="80" y="214" font-family="Bahnschrift, Segoe UI, sans-serif" font-weight="700" font-size="104" fill="#ffffff">Sborka</text>
  <text x="80" y="300" font-family="Bahnschrift, Segoe UI, sans-serif" font-weight="600" font-size="50" fill="#f5f5f5">Редактор сборок</text>
  <text x="80" y="360" font-family="Bahnschrift, Segoe UI, sans-serif" font-weight="600" font-size="50" fill="#f5f5f5">Minecraft</text>
  <text x="80" y="470" font-family="Segoe UI, sans-serif" font-size="27" fill="#c3c3c8">Моды, конфиги, лут, квесты, проверка и релиз</text>
  <text x="80" y="512" font-family="Segoe UI, sans-serif" font-size="27" fill="#c3c3c8">в одном окне. Windows и Linux.</text>
</svg>`;
png(og, 1200, 'og.png');
