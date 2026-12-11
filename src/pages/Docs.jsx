import { useEffect, useRef, useState } from 'react';
import { docsIndex, docNav, docPath, getDoc, loadDoc } from '../lib/content.js';
import { url } from '../lib/router.jsx';

const T = {
  ru: {
    guide: 'Документация',
    onPage: 'На этой странице',
    prev: 'Назад',
    next: 'Дальше',
    lang: 'English',
    langNote: 'Guide in English',
    loading: 'Загружаем страницу…',
    copied: 'Скопировано',
    copy: 'Копировать',
    pages: 'Страницы руководства',
  },
  en: {
    guide: 'Guide',
    onPage: 'On this page',
    prev: 'Previous',
    next: 'Next',
    lang: 'Русский',
    langNote: 'Документация на русском',
    loading: 'Loading…',
    copied: 'Copied',
    copy: 'Copy',
    pages: 'Guide pages',
  },
};

export default function Docs({ lang, slug }) {
  const t = T[lang];
  const pages = docsIndex[lang];
  const i = pages.findIndex((p) => p.slug === slug);
  const entry = pages[i];
  const [doc, setDoc] = useState(() => getDoc(lang, slug));
  const [activeId, setActiveId] = useState(null);
  const bodyRef = useRef(null);
  const other = lang === 'ru' ? 'en' : 'ru';

  useEffect(() => {
    const cached = getDoc(lang, slug);
    setDoc(cached);
    if (!cached) loadDoc(lang, slug).then(setDoc);
  }, [lang, slug]);

  // Кнопки «Копировать» у блоков кода.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const onClick = async (e) => {
      const b = e.target.closest('[data-copy]');
      if (!b) return;
      const code = b.parentElement.querySelector('code');
      try {
        await navigator.clipboard.writeText(code.textContent);
        b.textContent = t.copied;
        setTimeout(() => (b.textContent = t.copy), 1500);
      } catch {}
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [doc, t]);

  // Подсветка текущего раздела в оглавлении справа.
  useEffect(() => {
    if (!doc || !bodyRef.current) return;
    const hs = [...bodyRef.current.querySelectorAll('h2[id], h3[id]')];
    if (!hs.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActiveId(vis[0].target.id);
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [doc]);

  const prev = pages[i - 1];
  const next = pages[i + 1];

  return (
    <div className="docs wrap">
      <aside className="docs-side">
        <nav aria-label={t.pages}>
          <p className="docs-side-title">{t.guide}</p>
          <ol>
            {pages.map((p) => (
              <li key={p.slug}>
                <a href={url(docPath(lang, p.slug))} aria-current={p.slug === slug ? 'page' : undefined}>
                  {docNav[lang][p.slug]}
                </a>
              </li>
            ))}
          </ol>
          <a className="docs-lang" href={url(docPath(other, slug))} hrefLang={other} lang={other}>
            {t.langNote}
          </a>
        </nav>
      </aside>

      <article className="docs-main">
        {doc ? (
          <div className="prose" ref={bodyRef} dangerouslySetInnerHTML={{ __html: doc.html }} />
        ) : (
          <div className="prose">
            <h1>{entry.title}</h1>
            <p className="muted">{t.loading}</p>
          </div>
        )}
        <nav className="pager" aria-label={lang === 'en' ? 'Pages' : 'Страницы'}>
          {prev ? (
            <a href={url(docPath(lang, prev.slug))} rel="prev">
              <small>{t.prev}</small>
              {docNav[lang][prev.slug]}
            </a>
          ) : <span />}
          {next && (
            <a href={url(docPath(lang, next.slug))} rel="next" className="pager-next">
              <small>{t.next}</small>
              {docNav[lang][next.slug]}
            </a>
          )}
        </nav>
      </article>

      <aside className="docs-toc">
        {entry.headings.length > 0 && (
          <nav aria-label={t.onPage}>
            <p className="docs-side-title">{t.onPage}</p>
            <ul>
              {entry.headings.map((h) => (
                <li key={h.id} className={`lvl-${h.depth}${activeId === h.id ? ' is-active' : ''}`}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </aside>
    </div>
  );
}
