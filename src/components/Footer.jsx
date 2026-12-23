import { Mark } from './Logo.jsx';
import { useState, useEffect } from 'react';
import { url, useRouter } from '../lib/router.jsx';
import { site } from '../site.config.js';
import { docNav, docPath } from '../lib/content.js';

export function Footer({ lang }) {
  const en = lang === 'en';
  const { path } = useRouter();
  const [analytics, setAnalytics] = useState(false);
  const preference = 'sborka-analytics-v1';
  useEffect(() => {
    function restore() {
      try { setAnalytics(localStorage.getItem(preference) === 'yes'); }
      catch { setAnalytics(false); }
    }
    restore();
    window.addEventListener('storage', restore);
    return () => window.removeEventListener('storage', restore);
  }, []);
  function choose(enabled) {
    try { localStorage.setItem(preference, enabled ? 'yes' : 'no'); } catch {}
    setAnalytics(enabled);
  }
  const counted = ['/', '/features/', '/news/', '/about/', '/download/'].includes(path);
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <a className="brand" href={url('/')}>
            <Mark size={30} />
            <span>Sborka</span>
          </a>
          <p>
            {en
              ? 'A desktop modpack editor for Minecraft. Windows and Linux.'
              : 'Настольный редактор сборок Minecraft для Windows и Linux.'}
          </p>
        </div>

        <nav aria-label={en ? 'Site' : 'Сайт'}>
          <h2>{en ? 'Site' : 'Сайт'}</h2>
          <ul>
            <li><a href={url('/features/')}>{en ? 'Features' : 'Возможности'}</a></li>
            <li><a href={url('/pricing/')}>{en ? 'Pricing' : 'Подписка'}</a></li>
            <li><a href={url('/download/')}>{en ? 'Download' : 'Скачать'}</a></li>
            <li><a href={url('/news/')}>{en ? 'News' : 'Новости'}</a></li>
            <li><a href={url('/about/')}>{en ? 'About' : 'О проекте'}</a></li>
          </ul>
        </nav>

        <nav aria-label={en ? 'Guide' : 'Документация'}>
          <h2>{en ? 'Guide' : 'Документация'}</h2>
          <ul>
            {Object.entries(docNav[lang]).map(([slug, label]) => (
              <li key={slug}><a href={url(docPath(lang, slug))}>{label}</a></li>
            ))}
          </ul>
        </nav>

        <nav aria-label={en ? 'Links' : 'Ссылки'}>
          <h2>{en ? 'Links' : 'Ссылки'}</h2>
          <ul>
            <li><a href={site.telegram} target="_blank" rel="noopener">Telegram</a></li>
            <li><a href={url('/news/rss.xml')} data-native>RSS</a></li>
            <li><a href={url(en ? '/docs/ru/' : '/docs/en/')} hrefLang={en ? 'ru' : 'en'}>{en ? 'Документация на русском' : 'Guide in English'}</a></li>
          </ul>
        </nav>
        <nav aria-label={en ? 'Support and policies' : 'Поддержка и документы'}>
          <h2>{en ? 'Support and policies' : 'Поддержка и документы'}</h2>
          <ul>
            <li><a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></li>
            <li><a href={url('/privacy/')}>{en ? 'Privacy policy' : 'Политика конфиденциальности'}</a></li>
            <li><a href={url('/terms/')}>{en ? 'Terms of service' : 'Пользовательское соглашение'}</a></li>
          </ul>
        </nav>
      </div>
      <div className="wrap">
        <label><input type="checkbox" checked={analytics} onChange={event => choose(event.target.checked)} />{' '}
          {en ? 'Allow Yandex Metrica to count public page views' : 'Разрешаю Яндекс Метрике считать просмотры публичных страниц'}
        </label>
        {analytics && counted && <img key={path} width="1" height="1" alt="" referrerPolicy="no-referrer"
          src={`https://mc.yandex.ru/watch/114979694?page-url=${encodeURIComponent(location.origin + url(path))}`} />}
      </div>
      <div className="wrap footer-legal">
        <p>
          {en
            ? 'Minecraft is a trademark of Mojang AB. Sborka is not affiliated with Mojang or Microsoft.'
            : 'Minecraft — товарный знак Mojang AB. Sborka не связана с Mojang и Microsoft.'}
        </p>
      </div>
    </footer>
  );
}
