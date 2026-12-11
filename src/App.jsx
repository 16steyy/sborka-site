import { useEffect, useRef, useState } from 'react';
import { Router, useRouter, matchRoute, url } from './lib/router.jsx';
import { getMeta, applyMeta } from './lib/meta.js';
import { posts, docExists, docsAreOpen, docsReleaseAt } from './lib/content.js';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { SearchDialog } from './components/Search.jsx';
import Home from './pages/Home.jsx';
import Features from './pages/Features.jsx';
import Pricing from './pages/Pricing.jsx';
import Download from './pages/Download.jsx';
import { News, Post } from './pages/News.jsx';
import About from './pages/About.jsx';
import Docs from './pages/Docs.jsx';
import Account from './pages/Account.jsx';
import Legal from './pages/Legal.jsx';

export function resolveRoute(path, docsOpen = docsAreOpen()) {
  const r = matchRoute(path);
  if (r.page === 'post' && !posts.some((p) => p.slug === r.slug)) return { page: '404' };
  if (r.page === 'docs' && !docExists(r.lang, r.slug)) return { page: '404' };
  if (r.page === 'docs' && !docsOpen) return { ...r, page: 'docs-preview' };
  return r;
}

function NotFound() {
  return (
    <div className="page wrap notfound">
      <h1>Такой страницы нет</h1>
      <p className="lead">Возможно, она переехала. Попробуйте поиск или начните с главной.</p>
      <p className="page-actions">
        <a className="btn btn-primary" href={url('/')}>На главную</a>
        <a className="btn btn-ghost" href={url('/docs/ru/')}>Документация</a>
      </p>
    </div>
  );
}

function DocsPreview({ lang }) {
  const en = lang === 'en';
  return (
    <div className="page docs-preview">
      <header className="page-head wrap">
        <h1>{en ? 'Guide' : 'Документация'}</h1>
        <p className="lead">
          {en ? 'A little early to peek :) Come back on December 7.' : 'Пока рано заглядывать :) Возвращайтесь 7 декабря.'}
        </p>
      </header>
    </div>
  );
}

function Page({ route }) {
  switch (route.page) {
    case 'account':
    case 'register': return <Account key={route.page} mode={route.page} />;
    case 'privacy':
    case 'terms': return <Legal page={route.page} />;
    case 'home': return <Home />;
    case 'features': return <Features />;
    case 'pricing': return <Pricing />;
    case 'download': return <Download />;
    case 'news': return <News />;
    case 'post': return <Post slug={route.slug} />;
    case 'about': return <About />;
    case 'docs-preview': return <DocsPreview lang={route.lang} />;
    case 'docs': return <Docs lang={route.lang} slug={route.slug} key={route.lang + route.slug} />;
    default: return <NotFound />;
  }
}

function Shell() {
  const { path } = useRouter();
  const mainRef = useRef(null);
  const previousPath = useRef(path);
  const [docsOpen, setDocsOpen] = useState(docsAreOpen);
  const route = resolveRoute(path, docsOpen);
  const lang = route.lang ?? 'ru';

  useEffect(() => {
    if (docsOpen) return;
    let timer;
    function checkRelease() {
      const remaining = docsReleaseAt - Date.now();
      if (remaining <= 0) setDocsOpen(true);
      else timer = window.setTimeout(checkRelease, Math.min(remaining, 86_400_000));
    }
    checkRelease();
    return () => window.clearTimeout(timer);
  }, [docsOpen]);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    applyMeta(getMeta(route, path));
    setSearchOpen(false);
  }, [path, docsOpen]);

  useEffect(() => {
    if (previousPath.current === path) return;
    previousPath.current = path;
    window.ym?.(114979694, 'hit', location.origin + location.pathname);
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motion.matches) return;

    const entry = mainRef.current.animate(
      [{ opacity: 0.72, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 210, easing: 'cubic-bezier(.2, .7, .3, 1)' },
    );
    const onMotionChange = () => { if (!motion.matches) entry.cancel(); };
    motion.addEventListener('change', onMotionChange);
    return () => {
      entry.cancel();
      motion.removeEventListener('change', onMotionChange);
    };
  }, [path]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Header lang={lang} onSearch={() => setSearchOpen(true)} />
      <main id="main" ref={mainRef} tabIndex={-1} className={`main main-${route.page}`}>
        <Page route={route} />
      </main>
      <Footer lang={lang} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} lang={lang} />
    </>
  );
}

export default function App({ path }) {
  return (
    <Router initialPath={path}>
      <Shell />
    </Router>
  );
}
