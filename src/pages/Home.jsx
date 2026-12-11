import { Tour } from '../components/Tour.jsx';
import { Bisect } from '../components/Bisect.jsx';
import { ReleaseFlow } from '../components/ReleaseFlow.jsx';
import { Shot } from '../components/Shot.jsx';
import { IconArrowUpRight, IconDownload, IconTelegram } from '../components/Icons.jsx';
import { url } from '../lib/router.jsx';
import { posts, formatDate } from '../lib/content.js';
import { site } from '../site.config.js';

const CRASHES = [
  'Мод для другой версии Minecraft',
  'Не тот загрузчик или версия Java',
  'Неприменившийся mixin',
  'Ошибка в скрипте KubeJS, со строкой',
  'Занятый порт сервера',
  'Недостающая библиотека, например Architectury или GeckoLib',
];

const IMPORTS = [
  ['.mrpack и .zip', 'сборки Modrinth и архивы CurseForge'],
  ['Prism и MultiMC', 'папка экземпляра'],
  ['packwiz', 'pack.toml или ссылка на него'],
  ['Код сборки', 'короткая строка из сообщения'],
  ['Lock-файл', '.sborka.lock с точными версиями'],
  ['Каталог', 'готовые сборки Modrinth и CurseForge'],
];
const EXPORTS = [
  ['.mrpack', 'Modrinth App, Prism, ATLauncher'],
  ['.zip для CurseForge', 'manifest.json и modlist.html'],
  ['Серверный пак', 'моды, ядро, start.bat и start.sh'],
  ['Экземпляр Prism', 'с метаданными для обновлений'],
  ['Папка packwiz', 'удобно хранить в git'],
  ['Папка экземпляра и 16Launcher', 'установка в один щелчок'],
  ['Список модов', 'Markdown, CSV или JSON'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-layout">
          <div>
            <h1>Редактор сборок Minecraft</h1>
            <p className="hero-lead">
              Добавляйте моды из Modrinth и CurseForge, проверяйте зависимости
              и экспортируйте сборку для игроков или сервера.
            </p>
            <div className="hero-cta">
              <a className="btn btn-primary btn-lg" href={url('/download/')}>
                <IconDownload /> Скачать Sborka
              </a>
              <a className="btn btn-ghost btn-lg" href="#bisect-title">Попробовать поиск мода</a>
            </div>
            <p className="hero-meta">Для Windows и Linux</p>
          </div>
          <figure className="hero-figure">
            <a className="hero-preview" href={url('/screenshots/analysis.png')} target="_blank" rel="noopener"
              aria-label="Открыть скриншот диагностики в новой вкладке">
              <img src={url('/screenshots/analysis.png')} width="1282" height="822"
                alt="В «Диагностике» появилась кнопка загрузки KotlinLangForge для мода Zoomify." />
              <span className="hero-preview-open"><IconArrowUpRight size={20} /></span>
            </a>
            <figcaption>Для Zoomify нужен KotlinLangForge. Его можно скачать прямо из «Диагностики».</figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="tour-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="tour-title">Сборка, проверка, выпуск</h2>
          </header>
          <Tour />
          <p className="section-more">
            <a className="btn btn-ghost" href={url('/features/')}>Все возможности Sborka</a>
          </p>
        </div>
      </section>

      <section className="section section-tint" aria-labelledby="bisect-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="bisect-title">Какой мод роняет игру</h2>
            <p>
              Sborka выключает половину подозреваемых, запускает тестовый сервер или клиент и смотрит, повторился ли краш.
              Каждый запуск отсекает половину. Для 200 модов хватает 8–9 запусков, для 32 — пяти.
            </p>
          </header>
          <Bisect />
        </div>
      </section>

      <section className="section" aria-labelledby="crash-title">
        <div className="wrap split">
          <div>
            <h2 id="crash-title">Анализатор краш-логов</h2>
            <p className="lead">
              Откройте crash-report, latest.log или hs_err_pid. Можно и просто вставить текст лога.
              Sborka ищет знакомые ошибки и сверяет их со списком модов. Если не хватает библиотеки,
              анализатор предложит её скачать. Если тестовый запуск упадёт, Sborka разберёт лог автоматически.
            </p>
            <a href={url('/docs/ru/check/#анализатор-краш-логов')}>Как работает анализатор</a>
          </div>
          <div>
            <h3 className="list-title">Примеры ошибок</h3>
            <ul className="ticks">
              {CRASHES.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-tint" aria-labelledby="release-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="release-title">Релиз одной кнопкой</h2>
            <p>
              «Выпустить релиз» проверяет сборку, собирает архивы и публикует версию. Отметьте шаги, как в окне релиза:
              выбор запоминается для каждого проекта.
            </p>
          </header>
          <ReleaseFlow />
        </div>
      </section>

      <section className="section" aria-labelledby="io-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="io-title">Импорт и экспорт сборок</h2>
            <p>Например, можно открыть сборку из Prism и упаковать её в .mrpack для Modrinth.</p>
          </header>
          <div className="io">
            <div className="io-col">
              <h3>Открывает</h3>
              <dl>
                {IMPORTS.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
            <div className="io-col">
              <h3>Выпускает</h3>
              <dl>
                {EXPORTS.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
            <Shot id="catalog" label="Каталог" className="io-shot" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="news-title">
        <div className="wrap">
          <header className="section-head section-head-row">
            <h2 id="news-title">Новости</h2>
            <a href={url('/news/')}>Все новости</a>
          </header>
          {posts.length ? <ul className="news-list">
            {posts.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <a href={url(`/news/${p.slug}/`)}>{p.title}</a>
                <p>{p.summary}</p>
              </li>
            ))}
          </ul> : <p>Скоро здесь будут новости.</p>}
        </div>
      </section>

      <section className="band" aria-labelledby="band-title">
        <div className="wrap band-row">
          <div>
            <h2 id="band-title">Sborka для Windows и Linux</h2>
            <p>Новые версии и новости проекта в Telegram.</p>
          </div>
          <div className="band-cta">
            <a className="btn btn-gold btn-lg" href={url('/download/')}>
              <IconDownload /> Скачать Sborka
            </a>
            <a className="btn btn-on-dark btn-lg" href={site.telegram} target="_blank" rel="noopener">
              <IconTelegram /> Telegram-канал
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
