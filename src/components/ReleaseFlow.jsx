import { useState } from 'react';
import { plural } from '../lib/plural.js';

// Шаги кнопки «Выпустить релиз». Отмеченные шаги идут по порядку;
// ошибка на проверке останавливает всё до того, как появятся файлы.
const GROUPS = [
  {
    id: 'checks',
    title: 'Проверки',
    steps: [
      ['analyzer', 'Проверка анализатором', 'Конфликты, зависимости, версии игры и загрузчика'],
      ['syntax', 'Синтаксис конфигов', 'Каждый TOML, YAML и JSON читается без ошибок'],
      ['licenses', 'Лицензии', 'Авторы разрешают класть файлы в архив'],
      ['server', 'Тестовый сервер', 'Должен дойти до строки Done'],
      ['client', 'Тестовый клиент', 'Должен дойти до главного меню'],
    ],
  },
  {
    id: 'files',
    title: 'Файлы',
    steps: [
      ['mrpack', 'Архив .mrpack', 'Для Modrinth App, Prism и ATLauncher'],
      ['cf', 'Архив CurseForge', 'manifest.json и modlist.html'],
      ['serverpack', 'Серверный пак', 'Серверные моды, ядро и start-скрипты'],
    ],
  },
  {
    id: 'publish',
    title: 'Публикация',
    steps: [
      ['shots', 'Скриншоты на Modrinth', 'Новые картинки из галереи проекта'],
      ['desc', 'Описание на Modrinth', 'Текст со страницы сборки'],
      ['modrinth', 'Версия на Modrinth', 'Нужен токен и slug проекта'],
      ['curseforge', 'Версия на CurseForge', 'Нужен токен загрузки и ID проекта'],
    ],
  },
];

const initial = Object.fromEntries(GROUPS.flatMap((g) => g.steps.map(([id]) => [id, !['client', 'curseforge'].includes(id)])));

export function ReleaseFlow() {
  const [on, setOn] = useState(initial);
  const [checksOnly, setChecksOnly] = useState(false);
  const [strict, setStrict] = useState(false);

  const count = GROUPS.reduce(
    (n, g) => n + (checksOnly && g.id !== 'checks' ? 0 : g.steps.filter(([id]) => on[id]).length),
    0,
  );

  let summary;
  if (count === 0) summary = 'Не выбрано ни одного шага. Отметьте хотя бы один.';
  else if (checksOnly) summary = `Только проверки: ${count} ${plural(count, 'шаг', 'шага', 'шагов')}. Без снапшота, файлов и публикации, отчёт CHECKS-<версия>.md всё равно появится.`;
  else summary = `${plural(count, 'Выполнится', 'Выполнятся', 'Выполнятся')} ${count} ${plural(count, 'шаг', 'шага', 'шагов')} по порядку. Ошибка на проверке остановит релиз до создания файлов, ничего не опубликуется. Удачный релиз отмечается в истории снапшотом.`;

  return (
    <div className="flow">
      <div className="flow-opts" role="group" aria-label="Режим релиза">
        <label className="switch">
          <input type="checkbox" checked={checksOnly} onChange={(e) => setChecksOnly(e.target.checked)} />
          <span>Только проверки</span>
        </label>
        <label className="switch">
          <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
          <span>Строгий режим</span>
        </label>
      </div>

      <ol className="flow-groups">
        {GROUPS.map((g, gi) => {
          const off = checksOnly && g.id !== 'checks';
          return (
            <li key={g.id} className={`flow-group${off ? ' is-off' : ''}`}>
              <h3>
                <span className="flow-n">{gi + 1}</span>
                {g.title}
              </h3>
              <ul>
                {g.steps.map(([id, title, text]) => (
                  <li key={id}>
                    <label className="check">
                      <input type="checkbox" checked={on[id]} disabled={off} onChange={(e) => setOn((s) => ({ ...s, [id]: e.target.checked }))} />
                      <span>
                        <strong>{title}</strong>
                        <small>{text}</small>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <p className="flow-summary" aria-live="polite">
        {summary}
        {strict && count > 0 && ' Строгий режим: шаг «с замечаниями» тоже останавливает релиз.'}
      </p>
    </div>
  );
}
