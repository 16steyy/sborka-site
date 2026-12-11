import { useEffect, useState } from 'react';
import { Mark } from './Logo.jsx';
import { url, useRouter } from '../lib/router.jsx';
import { IconSearch, IconMenu, IconClose, IconSun, IconMoon, IconTelegram } from './Icons.jsx';
import { site } from '../site.config.js';
import { useSession } from '../lib/session.js';

export const NAV = {
  ru: [
    ['/features/', 'Возможности'],
    ['/pricing/', 'Подписка'],
    ['/docs/ru/', 'Документация'],
    ['/news/', 'Новости'],
    ['/about/', 'О проекте'],
  ],
  en: [
    ['/features/', 'Features (RU)'],
    ['/pricing/', 'Pricing (RU)'],
    ['/docs/en/', 'Guide'],
    ['/news/', 'News (RU)'],
    ['/about/', 'About (RU)'],
  ],
};

const T = {
  ru: { search: 'Поиск', download: 'Скачать', menu: 'Меню', theme: 'Сменить тему', skip: 'Перейти к содержимому', home: 'Sborka, на главную' },
  en: { search: 'Search', download: 'Download', menu: 'Menu', theme: 'Toggle theme', skip: 'Skip to content', home: 'Sborka home' },
};

function toggleTheme() {
  const root = document.documentElement;
  const current = root.dataset.theme || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {}
}

export function Header({ lang, onSearch }) {
  const t = T[lang];
  const signedIn = Boolean(useSession());
  const { path } = useRouter();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', menu);
  }, [menu]);

  const isActive = (href) => (href === '/' ? path === '/' : path.startsWith(href.replace(/(ru|en)\/$/, '')));

  return (
    <header className="site-header">
      <a className="skip" href="#main">{t.skip}</a>
      <div className="wrap header-row">
        <a className="brand" href={url('/')} aria-label={t.home}>
          <Mark size={30} />
          <span>Sborka</span>
        </a>

        <nav className={`nav${menu ? ' is-open' : ''}`} aria-label={lang === 'en' ? 'Main' : 'Основное меню'}>
          <ul>
            {NAV[lang].map(([href, label]) => (
              <li key={href}>
                <a href={url(href)} aria-current={isActive(href) ? 'page' : undefined}>{label}</a>
              </li>
            ))}
          </ul>
          <a className="nav-tg" href={site.telegram} target="_blank" rel="noopener">
            <IconTelegram /> Telegram
          </a>
        </nav>

        <div className="header-tools">
          <button type="button" className="search-trigger" onClick={onSearch} aria-label={t.search}>
            <IconSearch />
            <span className="st-label">{t.search}</span>
            <kbd className="kbd">Ctrl K</kbd>
          </button>
          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
            <span className="i-sun"><IconSun /></span>
            <span className="i-moon"><IconMoon /></span>
          </button>
          <a className="header-sign-in" href={url('/account/')}
            aria-current={['/account/', '/register/'].includes(path) ? 'page' : undefined}>
            {lang === 'en' ? (signedIn ? 'Account' : 'Sign in') : (signedIn ? 'Кабинет' : 'Войти')}
          </a>
          <a className="btn btn-primary btn-sm header-dl" href={url('/download/')}>{t.download}</a>
          <button type="button" className="icon-btn menu-btn" aria-expanded={menu} aria-label={t.menu} onClick={() => setMenu((m) => !m)}>
            {menu ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
