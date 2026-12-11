import { faq } from '../data/faq.js';
import { site } from '../site.config.js';
import { url } from '../lib/router.jsx';
import { IconTelegram } from '../components/Icons.jsx';

const HOTKEYS = [
  ['Ctrl+K', 'Палитра команд'],
  ['Ctrl+B', 'Показать или скрыть боковую панель'],
  ['Ctrl+,', 'Настройки'],
  ['/', 'Поиск в каталоге'],
  ['1 … 9', 'Разделы проекта по порядку'],
  ['Ctrl+Z, Ctrl+Y', 'Отменить и повторить правку списка модов'],
  ['Ctrl+S', 'Сохранить файл в редакторе'],
  ['Ctrl+F', 'Найти в файле'],
  ['Ctrl+Space', 'Подсказки в редакторе'],
  ['?', 'Все сочетания в программе'],
];

export default function About() {
  return (
    <div className="page">
      <header className="page-head wrap">
        <h1>О проекте</h1>
        <p className="lead">
          Sborka — редактор сборок Minecraft для Windows и Linux. В нём можно подготовить сборку
          для сервера или опубликовать её на Modrinth и CurseForge.
        </p>
      </header>

      <section className="wrap split about-intro">
        <div className="prose">
          <h2>Зачем она нужна</h2>
          <p>
            Обычно сборку делают в нескольких программах сразу: лаунчер, браузер с каталогом, текстовый редактор для
            конфигов, архиватор, а краш-логи читают глазами. Sborka собирает всё это в одном окне и помнит, что в сборке
            уже есть: версии, зависимости, ваши правки конфигов.
          </p>
          <p>
            Сборка в Sborka — проект. Он хранится в папке программы, а не в папке лаунчера, поэтому его можно спокойно
            ломать, откатывать по снапшотам и переносить на другую версию игры. В лаунчер он попадает, когда вы его
            экспортируете или устанавливаете.
          </p>
          <h2>Как она устроена</h2>
          <p>
            Интерфейс написан на React. За работу с файлами, архивами и запуском игры отвечает Rust.
            Для окна приложения используется Tauri. Интерфейс доступен на русском и английском.
          </p>
          <p>
            Ключи и токены для внешних каталогов хранятся на вашем компьютере в файле настроек.
          </p>
        </div>
        <aside className="about-side">
          <h2>Горячие клавиши</h2>
          <table className="keys">
            <tbody>
              {HOTKEYS.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k.split(/(, | … )/).map((p, i) => (/^(, | … )$/.test(p) ? p : <kbd key={i} className="kbd">{p}</kbd>))}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="about-links">
            <a className="btn btn-ghost" href={site.telegram} target="_blank" rel="noopener"><IconTelegram /> Telegram</a>
          </div>
        </aside>
      </section>

      <section className="wrap" aria-labelledby="support-title">
        <h2 id="support-title" className="h-section">Что поддерживается</h2>
        <div className="table-wrap support">
          <table>
            <tbody>
              <tr><th scope="row">Загрузчики</th><td>Fabric, Quilt, Forge, NeoForge, Vanilla</td></tr>
              <tr><th scope="row">Каталоги</th><td>Modrinth (без ключа), CurseForge (нужен свой API-ключ)</td></tr>
              <tr><th scope="row">Содержимое</th><td>Моды, ресурспаки, шейдеры, датапаки, готовые сборки</td></tr>
              <tr><th scope="row">Файлы в редакторе</th><td>TOML, JSON, YAML, CFG, JavaScript (KubeJS 5 и 6+), SNBT для FTB Quests</td></tr>
              <tr><th scope="row">Моды-помощники</th><td>KubeJS, MoreJS, Patchouli, Lithostitched, Paxi, FancyMenu, FTB Quests</td></tr>
              <tr><th scope="row">Просмотрщики рецептов</th><td>JEI, REI, EMI</td></tr>
              <tr><th scope="row">Импорт</th><td>.mrpack, .zip CurseForge, Prism, MultiMC, packwiz, код сборки, lock-файл</td></tr>
              <tr><th scope="row">Экспорт</th><td>.mrpack, .zip CurseForge, серверный пак, экземпляр Prism, packwiz, папка экземпляра, 16Launcher</td></tr>
              <tr><th scope="row">Публикация</th><td>Modrinth (версия, описание, скриншоты), CurseForge (версия)</td></tr>
              <tr><th scope="row">Системы</th><td>Windows 10 и 11, Linux (.deb, .rpm, AppImage)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="h-section">Вопросы и ответы</h2>
        <div className="faq-list">
          {faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="note">
          Не нашли ответ? Загляните в <a href={url('/docs/ru/settings/#частые-проблемы')}>частые проблемы</a> или
          напишите в <a href={site.telegram} target="_blank" rel="noopener">Telegram</a>.
        </p>
      </section>
    </div>
  );
}
