import { useEffect, useState } from 'react';
import { site } from '../site.config.js';
import { IconDownload, IconWindows, IconLinux } from '../components/Icons.jsx';

const releasePage = `https://github.com/${site.releaseRepo}/releases/latest`;
const assetPrefix = `https://github.com/${site.releaseRepo}/releases/download/`;
const fallbackPrefix = `${assetPrefix}v${site.version}/`;
const fallback = {
  version: site.version,
  files: {
    exe: `${fallbackPrefix}Sborka_${site.version}_x64-setup.exe`,
    msi: `${fallbackPrefix}Sborka_${site.version}_x64_ru-RU.msi`,
    appimage: `${fallbackPrefix}Sborka_${site.version}_amd64.AppImage`,
    deb: `${fallbackPrefix}Sborka_${site.version}_amd64.deb`,
    rpm: `${fallbackPrefix}Sborka-${site.version}-1.x86_64.rpm`,
  },
};

const BUILDS = [
  { id: 'exe', os: 'windows', asset: /_x64-setup\.exe$/i, title: 'Установщик .exe', text: 'Обычная установка для Windows 10 и 11.', main: true },
  { id: 'msi', os: 'windows', asset: /_x64.*\.msi$/i, title: 'Пакет .msi', text: 'Для установки через групповые политики и скрипты.' },
  { id: 'appimage', os: 'linux', asset: /_(?:amd64|x86_64)\.appimage$/i, title: 'AppImage', text: 'Запуск без установки.', main: true },
  { id: 'deb', os: 'linux', asset: /_(?:amd64|x86_64)\.deb$/i, title: 'Пакет .deb', text: 'Ubuntu, Debian, Linux Mint и производные.' },
  { id: 'rpm', os: 'linux', asset: /\.x86_64\.rpm$/i, title: 'Пакет .rpm', text: 'Fedora, openSUSE, RHEL.' },
];

function detectOs() {
  const ua = `${navigator.userAgentData?.platform ?? ''} ${navigator.userAgent}`;
  if (/android|iphone|ipad|ipod/i.test(ua)) return null;
  if (/win/i.test(ua)) return 'windows';
  if (/linux|x11/i.test(ua) && !/android/i.test(ua)) return 'linux';
  if (/mac/i.test(ua)) return 'mac';
  return null;
}

export default function Download() {
  const [os, setOs] = useState(null);
  const [release, setRelease] = useState(fallback);
  useEffect(() => {
    setOs(detectOs());
    const request = new AbortController();
    fetch(`https://api.github.com/repos/${site.releaseRepo}/releases/latest`, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(6000)]),
    }).then(response => {
      if (!response.ok) throw new Error('release_unavailable');
      return response.json();
    }).then(({ assets, tag_name: tag }) => {
      if (request.signal.aborted || !/^v\d+\.\d+\.\d+$/.test(tag) || !Array.isArray(assets)) return;
      const files = {};
      for (const build of BUILDS) {
        const matches = assets.filter(asset => build.asset.test(asset.name) &&
          asset.browser_download_url?.startsWith(assetPrefix + tag + '/'));
        const asset = matches.find(item => /_ru-RU\.msi$/.test(item.name)) ?? matches[0];
        if (asset) files[build.id] = asset.browser_download_url;
      }
      if (Object.keys(files).length) setRelease({ version: tag.slice(1), files });
    }).catch(() => {});
    return () => request.abort();
  }, []);

  const recommended = BUILDS.find(build => build.os === os && build.main && release.files[build.id]);
  const order = os === 'linux' ? ['linux', 'windows'] : ['windows', 'linux'];

  return (
    <div className="page">
      <header className="page-head wrap">
        <h1>Скачать Sborka</h1>
        <p className="lead">
          Версия {release.version} для Windows 10 и 11 и для Linux (x64).
          {os === 'mac' && ' Версии для macOS пока нет.'}
        </p>
        <p className="page-actions">
          {recommended && <a className="btn btn-primary" href={release.files[recommended.id]} data-native>
            <IconDownload /> Скачать для {os === 'windows' ? 'Windows' : 'Linux'}
          </a>}
          <a className="btn btn-ghost" href={releasePage} data-native>Релиз на GitHub</a>
        </p>
      </header>

      <section className="wrap dl-grid" aria-label="Установщики">
        {order.map((o) => (
          <div key={o} className={`dl-os${os === o ? ' is-yours' : ''}`}>
            <h2>
              {o === 'windows' ? <IconWindows size={22} /> : <IconLinux size={22} />}
              {o === 'windows' ? 'Windows' : 'Linux'}
              {os === o && <span className="badge">Ваша система</span>}
            </h2>
            <ul>
              {BUILDS.filter((b) => b.os === o).map((b) => (
                <li key={b.id} className={b.main ? 'is-main' : ''}>
                  <div>
                    <strong>{b.title}</strong>
                    <span>{b.text}</span>
                  </div>
                  {release.files[b.id] && (
                    <a className={`btn ${b.main ? 'btn-primary' : 'btn-ghost'}`} href={release.files[b.id]} data-native>
                      <IconDownload /> Скачать
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="wrap split dl-info">
        <div>
          <h2>Что понадобится</h2>
          <dl className="req">
            <div>
              <dt>Система</dt>
              <dd>Windows 10 или 11, либо Linux с WebKitGTK 4.1. Эффект стекла есть только в Windows.</dd>
            </div>
            <div>
              <dt>Интернет</dt>
              <dd>Для каталогов Modrinth и CurseForge и скачивания модов. Без сети работает последний сохранённый ответ каталога.</dd>
            </div>
            <div>
              <dt>Java</dt>
              <dd>Для тестового сервера и клиента, поиска виновника и проверок перед релизом. Sborka найдёт её сама.</dd>
            </div>
            <div>
              <dt>Ключ CurseForge API</dt>
              <dd>Необязательно. Без него поиск работает только по Modrinth. Ключ берут на console.curseforge.com.</dd>
            </div>
            <div>
              <dt>ffmpeg</dt>
              <dd>Только для музыки в MP3, WAV и FLAC. Файлы .ogg добавляются без него.</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2>Где хранятся проекты</h2>
          <p>
            В папке данных программы: <code>%APPDATA%\dev.sborka.app</code> в Windows и{' '}
            <code>~/.local/share/dev.sborka.app</code> в Linux. Папки лаунчеров Sborka не трогает, пока вы сами не
            установите туда сборку.
          </p>
        </div>
      </section>
    </div>
  );
}
