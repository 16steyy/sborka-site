import docsIndex from 'virtual:docs-index';

export { docsIndex };

export const docsReleaseAt = Date.parse('2026-12-07T00:00:00+03:00');
export const docsAreOpen = () => Date.now() >= docsReleaseAt;

// ---------- Документация: страницы загружаются по требованию ----------

const docLoaders = import.meta.glob('../../content/docs/*/*.md');
const docCache = {};

const docKey = (lang, slug) => `../../content/docs/${lang}/${slug}.md`;

export const docExists = (lang, slug) => Boolean(docLoaders[docKey(lang, slug)]);
export const getDoc = (lang, slug) => docCache[`${lang}/${slug}`];

export async function loadDoc(lang, slug) {
  const k = `${lang}/${slug}`;
  if (docCache[k]) return docCache[k];
  const loader = docLoaders[docKey(lang, slug)];
  if (!loader) return null;
  const mod = await loader();
  docCache[k] = mod.default;
  return docCache[k];
}

export const docNav = {
  ru: {
    index: 'Начало работы',
    projects: 'Проекты, каталог и моды',
    files: 'Конфиги и файлы',
    content: 'Геймплей и контент',
    check: 'Проверка сборки',
    release: 'Экспорт и релиз',
    settings: 'Настройки и проблемы',
  },
  en: {
    index: 'Getting started',
    projects: 'Projects, catalog, mods',
    files: 'Configs and files',
    content: 'Gameplay and content',
    check: 'Checking a pack',
    release: 'Export and release',
    settings: 'Settings and troubleshooting',
  },
};

export const docPath = (lang, slug, hash = '') => `/docs/${lang}/${slug === 'index' ? '' : slug + '/'}${hash ? '#' + hash : ''}`;

// ---------- Новости: маленькие, грузятся сразу ----------

const newsModules = import.meta.glob('../../content/news/*.md', { eager: true });

export const posts = Object.entries(newsModules)
  .map(([file, mod]) => {
    const name = file.split('/').pop().replace(/\.md$/, '');
    const slug = name.replace(/^\d{4}-\d{2}-\d{2}-/, '');
    const d = mod.default;
    return { slug, title: d.title, date: d.meta.date, tag: d.meta.tag, summary: d.description, html: d.html };
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
