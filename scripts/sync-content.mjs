// Копирует документацию и журнал изменений из репозитория программы в content/.
// По умолчанию программа лежит рядом: ../sborka. Другой путь: SBORKA_DIR=путь npm run sync

import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(process.env.SBORKA_DIR || '../sborka');
const dst = path.resolve('content');

if (!fs.existsSync(path.join(src, 'docs'))) {
  console.error(`Не найдена папка ${path.join(src, 'docs')}. Укажите путь к репозиторию программы в SBORKA_DIR.`);
  process.exit(1);
}

let n = 0;
for (const lang of ['ru', 'en']) {
  const from = path.join(src, 'docs', lang);
  const to = path.join(dst, 'docs', lang);
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from).filter((f) => f.endsWith('.md'))) {
    fs.copyFileSync(path.join(from, f), path.join(to, f));
    n++;
  }
}
fs.copyFileSync(path.join(src, 'CHANGELOG.md'), path.join(dst, 'CHANGELOG.md'));
console.log(`Скопировано ${n} страниц документации и CHANGELOG.md из ${src}`);
