import { site } from '../site.config.js';
import { faq } from '../data/faq.js';
import { plans } from '../data/pricing.js';
import { docsIndex, docNav, docPath, posts, getDoc } from './content.js';

export const SITE_URL = __SITE_URL__;
export const abs = (p) => SITE_URL + p;

const DEFAULT_DESC =
  'Sborka — настольный редактор сборок Minecraft для Windows и Linux. Моды с Modrinth и CurseForge, конфиги, лут, квесты FTB, проверка на конфликты, разбор краш-логов, экспорт в .mrpack, CurseForge и серверный пак.';

const app = {
  '@type': 'SoftwareApplication',
  name: 'Sborka',
  applicationCategory: 'DeveloperApplication',
  applicationSubCategory: 'Minecraft modpack editor',
  operatingSystem: 'Windows 10, Windows 11, Linux',
  softwareVersion: site.version,
  inLanguage: ['ru', 'en'],
  description: DEFAULT_DESC,
  offers: plans.filter((p) => p.id === 'free').map((p) => ({
    '@type': 'Offer',
    name: p.name,
    price: p.price,
    priceCurrency: 'RUB',
  })),
};

const crumbs = (list) => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
});

// Заголовок, описание, канонический адрес и структурированные данные для каждой страницы.
export function getMeta(route, path) {
  const base = { lang: 'ru', path, image: abs('/og.png'), type: 'website', jsonLd: [] };

  switch (route.page) {
    case 'privacy':
      return { ...base, title: 'Политика конфиденциальности Sborka', description: 'Обработка данных на сайте и в редакторе Sborka.' };
    case 'terms':
      return { ...base, title: 'Пользовательское соглашение Sborka', description: 'Тарифы, оплата и условия доступа к редактору Sborka.' };
    case 'account':
    case 'register': {
      const title = route.page === 'register' ? 'Регистрация в Sborka' : 'Аккаунт Sborka';
      return { ...base, title, description: title, noindex: true };
    }
    case 'home':
      return {
        ...base,
        title: 'Sborka — редактор сборок Minecraft',
        description: DEFAULT_DESC,
        jsonLd: [
          { '@type': 'WebSite', name: 'Sborka', url: abs('/'), inLanguage: 'ru' },
          { ...app, url: abs('/'), downloadUrl: abs('/download/') },
        ],
      };
    case 'features':
      return {
        ...base,
        title: 'Возможности Sborka: все функции редактора сборок',
        description:
          'Каталог Modrinth и CurseForge, редактор конфигов, рецепты, лут-таблицы, торговля, руды, квесты FTB, главное меню, ресурспак, перевод, диагностика, история, тестовый запуск и релиз.',
        jsonLd: [crumbs([['Sborka', '/'], ['Возможности', '/features/']])],
      };
    case 'pricing':
      return {
        ...base,
        title: 'Подписка Sborka: Standard, Pro и Ultra',
        description:
          'Цены подписки Sborka для тарифов Standard, Pro и Ultra в рублях.',
        jsonLd: [{ ...app, url: abs('/pricing/') }, crumbs([['Sborka', '/'], ['Подписка', '/pricing/']])],
      };
    case 'download':
      return {
        ...base,
        title: 'Скачать Sborka для Windows и Linux',
        description:
          'Установщики Sborka: .exe и .msi для Windows, .deb, .rpm и .AppImage для Linux. Системные требования и загрузка последнего релиза.',
        jsonLd: [{ ...app, url: abs('/download/') }, crumbs([['Sborka', '/'], ['Скачать', '/download/']])],
      };
    case 'news':
      return {
        ...base,
        title: 'Новости Sborka',
        description: 'Новости и анонсы Sborka.',
        jsonLd: [crumbs([['Sborka', '/'], ['Новости', '/news/']])],
      };
    case 'post': {
      const p = posts.find((x) => x.slug === route.slug);
      if (!p) return getMeta({ page: '404' }, path);
      return {
        ...base,
        type: 'article',
        title: `${p.title} — Sborka`,
        description: p.summary,
        published: p.date,
        jsonLd: [
          {
            '@type': 'BlogPosting',
            headline: p.title,
            datePublished: p.date,
            description: p.summary,
            inLanguage: 'ru',
            mainEntityOfPage: abs(path),
            author: { '@type': 'Organization', name: 'Sborka' },
          },
          crumbs([['Sborka', '/'], ['Новости', '/news/'], [p.title, path]]),
        ],
      };
    }
    case 'about':
      return {
        ...base,
        title: 'О проекте Sborka: вопросы и ответы',
        description:
          'Что такое Sborka, для кого она, какие загрузчики и форматы поддерживает, где хранит данные. Ответы на частые вопросы.',
        jsonLd: [
          {
            '@type': 'FAQPage',
            mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
          crumbs([['Sborka', '/'], ['О проекте', '/about/']]),
        ],
      };
    case 'docs-preview': {
      const en = route.lang === 'en';
      return {
        ...base,
        lang: route.lang,
        title: en ? 'Sborka guide' : 'Документация Sborka',
        description: en ? 'The guide opens on December 7.' : 'Документация откроется 7 декабря.',
        canonical: route.alias ? docPath('ru', 'index') : undefined,
      };
    }
    case 'docs': {
      const { lang, slug } = route;
      const entry = (docsIndex[lang] || []).find((d) => d.slug === slug);
      if (!entry) return getMeta({ page: '404' }, path);
      const doc = getDoc(lang, slug);
      const section = docNav[lang][slug];
      const other = lang === 'ru' ? 'en' : 'ru';
      const guide = lang === 'en' ? 'Sborka guide' : 'Документация Sborka';
      return {
        ...base,
        lang,
        type: 'article',
        canonical: route.alias ? docPath('ru', 'index') : undefined,
        title: slug === 'index' ? `${guide}: ${entry.title.replace(/^Sborka /, '')}` : `${entry.title} — ${guide}`,
        description: (doc && doc.description) || entry.description,
        alternates: { [lang]: docPath(lang, slug), [other]: docPath(other, slug) },
        jsonLd: [
          {
            '@type': 'TechArticle',
            headline: entry.title,
            inLanguage: lang,
            about: 'Sborka',
            mainEntityOfPage: abs(docPath(lang, slug)),
          },
          crumbs([
            ['Sborka', '/'],
            [guide, docPath(lang, 'index')],
            ...(slug === 'index' ? [] : [[section, docPath(lang, slug)]]),
          ]),
        ],
      };
    }
    default:
      return { ...base, title: 'Страница не найдена — Sborka', description: DEFAULT_DESC, noindex: true };
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Теги <head> строкой: используются при пререндере.
export function headTags(m) {
  const canonical = abs(m.canonical || m.path);
  const t = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    m.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">',
    `<meta property="og:site_name" content="Sborka">`,
    `<meta property="og:type" content="${m.type}">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${m.image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:locale" content="${m.lang === 'en' ? 'en_US' : 'ru_RU'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.description)}">`,
    `<meta name="twitter:image" content="${m.image}">`,
  ];
  if (m.published) t.push(`<meta property="article:published_time" content="${m.published}">`);
  if (m.alternates) {
    for (const [l, p] of Object.entries(m.alternates)) t.push(`<link rel="alternate" hreflang="${l}" href="${abs(p)}">`);
    t.push(`<link rel="alternate" hreflang="x-default" href="${abs(m.alternates.ru)}">`);
  }
  if (m.jsonLd.length) {
    const graph = { '@context': 'https://schema.org', '@graph': m.jsonLd };
    t.push(`<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`);
  }
  return t.join('\n    ');
}

// На клиенте при переходе между страницами обновляем главное.
export function applyMeta(m) {
  document.title = m.title;
  document.documentElement.lang = m.lang;
  const set = (sel, attr, val) => {
    const el = document.head.querySelector(sel);
    if (el) el.setAttribute(attr, val);
  };
  const canonical = abs(m.canonical || m.path);
  set('meta[name="description"]', 'content', m.description);
  set('link[rel="canonical"]', 'href', canonical);
  set('meta[property="og:title"]', 'content', m.title);
  set('meta[property="og:description"]', 'content', m.description);
  set('meta[property="og:url"]', 'content', canonical);
}
