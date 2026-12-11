import { allGroups } from '../data/features.js';
import { docsIndex, docNav, docPath, docsAreOpen, posts } from './content.js';

// Индекс для поиска: функции, разделы, страницы сайта, заголовки документации и новости.
// Как в палитре команд самой программы, порядок слов в запросе не важен.

const norm = (s) =>
  s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'“”().,:;!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const pages = [
  { title: 'Возможности', hint: 'Все функции по разделам', href: '/features/', kind: 'Страница', words: 'функции список' },
  { title: 'Подписка', hint: 'Standard, Pro и Ultra', href: '/pricing/', kind: 'Страница', words: 'тарифы цены pro ultra free оплата' },
  { title: 'Скачать', hint: 'Windows и Linux', href: '/download/', kind: 'Страница', words: 'установка exe msi deb rpm appimage загрузить' },
  { title: 'Новости', hint: 'Новости и анонсы', href: '/news/', kind: 'Страница', words: 'changelog изменения обновления' },
  { title: 'О проекте', hint: 'Что такое Sborka, вопросы и ответы', href: '/about/', kind: 'Страница', words: 'faq вопросы контакты telegram лицензия' },
  { title: 'Документация', hint: 'Руководство пользователя', href: '/docs/ru/', kind: 'Страница', words: 'руководство справка docs guide' },
];

function build(lang, docsOpen) {
  const items = [];
  if (lang === 'ru') {
    for (const p of pages) items.push({ ...p, hay: norm(`${p.title} ${p.hint} ${p.words}`) });
    for (const g of allGroups) {
      for (const s of g.sections) {
        items.push({
          kind: 'Раздел',
          title: s.title,
          hint: s.lead,
          href: `/features/#${s.id}`,
          hay: norm(`${s.title} ${g.title} ${s.lead}`),
          boost: 2,
        });
        for (const it of s.items) {
          items.push({
            kind: s.title,
            title: it.t,
            hint: it.d,
            href: `/features/#${s.id}`,
            tier: it.tier,
            hay: norm(`${it.t} ${it.d} ${s.title}`),
            boost: 1,
          });
        }
      }
    }
    for (const p of posts) {
      items.push({ kind: 'Новость', title: p.title, hint: p.summary, href: `/news/${p.slug}/`, hay: norm(`${p.title} ${p.summary}`) });
    }
  }
  for (const d of docsOpen ? (docsIndex[lang] || []) : []) {
    const section = docNav[lang][d.slug];
    items.push({
      kind: lang === 'en' ? 'Docs' : 'Документация',
      title: section,
      hint: d.title,
      href: docPath(lang, d.slug),
      hay: norm(`${section} ${d.title}`),
    });
    for (const h of d.headings) {
      items.push({
        kind: lang === 'en' ? `Docs: ${section}` : `Документация: ${section}`,
        title: h.text,
        hint: '',
        href: docPath(lang, d.slug, h.id),
        hay: norm(`${h.text} ${section}`),
      });
    }
  }
  return items;
}

const cache = {};
function indexFor(lang) {
  const docsOpen = docsAreOpen();
  const key = `${lang}/${docsOpen}`;
  return (cache[key] ||= build(lang, docsOpen));
}

export function search(query, lang = 'ru', limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(' ');
  const out = [];
  for (const it of indexFor(lang)) {
    if (!words.every((w) => it.hay.includes(w))) continue;
    const t = norm(it.title);
    let score = it.boost || 0;
    if (t === q) score += 10;
    else if (t.startsWith(q)) score += 6;
    else if (words.every((w) => t.includes(w))) score += 4;
    out.push({ ...it, score });
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit);
}

// Подсказки, когда поле пустое.
export const suggestions = ['лут-таблицы', 'краш', 'packwiz', 'серверный пак', 'квесты', 'перевод', 'обновления', 'рецепт'];
