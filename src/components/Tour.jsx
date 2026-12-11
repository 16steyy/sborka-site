import { useState } from 'react';
import { url } from '../lib/router.jsx';
import { Shot } from './Shot.jsx';

const steps = [
  {
    label: 'Сборка',
    title: 'Добавьте моды в сборку',
    description: 'Ищите моды на Modrinth и CurseForge. Sborka отфильтрует файлы по версии Minecraft и загрузчику и добавит нужные зависимости.',
    section: 'mods',
    shot: 'catalog',
    caption: 'Каталог модов',
  },
  {
    label: 'Проверка',
    title: 'Разберитесь, почему сборка не запускается',
    description: 'Проверьте зависимости и разберите краш-лог. Если причина в одном из модов, запустите поиск виновника.',
    section: 'diagnostics',
    shot: 'diagnostics',
    caption: 'Анализ зависимостей',
  },
  {
    label: 'Выпуск',
    title: 'Подготовьте сборку для игроков и сервера',
    description: 'Запустите проверку перед релизом и сразу соберите нужные архивы.',
    section: 'export',
    shot: 'releaseOverview',
    caption: 'Экспорт и релиз',
  },
];

export function Tour() {
  const [current, setCurrent] = useState(0);
  const step = steps[current];

  return (
    <div className="tour">
      <div className="tour-controls" role="group" aria-label="Этап работы" style={{ '--tour-step': current }}>
        {steps.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={index === current}
            aria-controls="tour-panel" onClick={() => setCurrent(index)}>
            {label}
          </button>
        ))}
      </div>
      <div id="tour-panel" aria-live="polite">
        <article className="tour-panel" key={step.label}>
          <div className="tour-copy">
            <h3>{step.title}</h3>
            <p>{step.description}</p>
            <a href={url(`/features/#${step.section}`)}>Подробнее о возможностях</a>
          </div>
          <Shot id={step.shot} label={step.caption} />
        </article>
      </div>
    </div>
  );
}
