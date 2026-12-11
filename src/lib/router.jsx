import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';

// Маленький роутер на History API. Ссылки — обычные <a href>, клики по своим адресам
// перехватываются здесь же, поэтому без JavaScript сайт работает как набор статических страниц.

export const BASE = import.meta.env.BASE_URL; // '/' или '/repo/'

export const url = (p = '/') => BASE + p.replace(/^\//, '');

export function normalizePath(p) {
  let path = p.split(/[?#]/)[0];
  if (BASE !== '/' && path.startsWith(BASE)) path = '/' + path.slice(BASE.length);
  else if (BASE !== '/' && path + '/' === BASE) path = '/';
  path = path.replace(/\/index\.html$/, '/');
  if (!path.endsWith('/')) path += '/';
  return path.replace(/\/{2,}/g, '/');
}

const RouterCtx = createContext({ path: '/', hash: '', navigate: () => {} });
export const useRouter = () => useContext(RouterCtx);

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function scrollToHash(hash) {
  if (!hash) return false;
  const id = decodeURIComponent(hash.slice(1));
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: 'start' });
  return true;
}

export function Router({ initialPath, children }) {
  const [loc, setLoc] = useState(() => ({
    path: normalizePath(initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')),
    hash: typeof window !== 'undefined' ? window.location.hash : '',
    key: 0,
  }));

  const navigate = useCallback((to, { replace = false } = {}) => {
    const u = new URL(to, window.location.href);
    const same = u.pathname === window.location.pathname;
    if (replace) window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    else window.history.pushState(null, '', u.pathname + u.search + u.hash);
    setLoc((l) => ({ path: normalizePath(u.pathname), hash: u.hash, key: l.key + 1, same }));
  }, []);

  // После смены страницы: к якорю или наверх.
  useIsoLayoutEffect(() => {
    if (loc.key === 0) return;
    if (!scrollToHash(loc.hash) && !loc.same) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Документация подгружается асинхронно, якорь может появиться чуть позже.
    if (loc.hash) {
      const t = setTimeout(() => scrollToHash(loc.hash), 120);
      return () => clearTimeout(t);
    }
  }, [loc.key]);

  useEffect(() => {
    const onPop = () =>
      setLoc((l) => ({ path: normalizePath(window.location.pathname), hash: window.location.hash, key: l.key + 1, same: true }));
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download') || a.dataset.native !== undefined) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || !u.pathname.startsWith(BASE)) return;
      if (/\.(xml|txt|png|svg|json|webmanifest)$/.test(u.pathname)) return;
      e.preventDefault();
      if (u.pathname === window.location.pathname && u.hash) {
        window.history.pushState(null, '', u.hash);
        scrollToHash(u.hash);
        return;
      }
      navigate(u.pathname + u.hash);
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, [navigate]);

  return <RouterCtx.Provider value={{ path: loc.path, hash: loc.hash, navigate }}>{children}</RouterCtx.Provider>;
}

// Сопоставление адреса со страницей.
export function matchRoute(path) {
  if (path === '/') return { page: 'home' };
  if (path === '/account/') return { page: 'account' };
  if (path === '/register/') return { page: 'register' };
  const simple = { '/features/': 'features', '/pricing/': 'pricing', '/download/': 'download', '/news/': 'news', '/about/': 'about', '/privacy/': 'privacy', '/terms/': 'terms' };
  if (simple[path]) return { page: simple[path] };
  let m = path.match(/^\/news\/([a-z0-9-]+)\/$/);
  if (m) return { page: 'post', slug: m[1] };
  if (path === '/docs/') return { page: 'docs', lang: 'ru', slug: 'index', alias: true };
  m = path.match(/^\/docs\/(ru|en)\/(?:([a-z-]+)\/)?$/);
  if (m) return { page: 'docs', lang: m[1], slug: m[2] || 'index' };
  return { page: '404' };
}
