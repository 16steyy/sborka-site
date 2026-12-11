import { useMemo, useState } from 'react';
import { allGroups, featureCount } from '../data/features.js';
import { url } from '../lib/router.jsx';
import { docPath } from '../lib/content.js';
import { Shot } from '../components/Shot.jsx';
import { TierTag } from '../components/TierTag.jsx';
import { plural } from '../lib/plural.js';

const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');

const FILTERS = [
  ['all', 'Все'],
  ['free', 'Standard'],
  ['pro', 'Pro'],
  ['ultra', 'Ultra'],
];

export default function Features() {
  const [q, setQ] = useState('');
  const [plan, setPlan] = useState('all');

  const groups = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return allGroups
      .map((g) => ({
        ...g,
        sections: g.sections
          .map((s) => ({
            ...s,
            items: s.items.filter((it) => {
              if (plan === 'free' && it.tier) return false;
              if (plan === 'pro' && it.tier !== 'pro' && !it.limit) return false;
              if (plan === 'ultra' && it.tier !== 'ultra') return false;
              const hay = norm(`${it.t} ${it.d} ${s.title}`);
              return words.every((w) => hay.includes(w));
            }),
          }))
          .filter((s) => s.items.length),
      }))
      .filter((g) => g.sections.length);
  }, [q, plan]);

  const shown = groups.reduce((n, g) => n + g.sections.reduce((m, s) => m + s.items.length, 0), 0);
  const filtered = q || plan !== 'all';

  return (
    <div className="page">
      <header className="page-head wrap">
        <h1>Возможности</h1>
        <p className="lead">
          {featureCount} функций в том порядке, в каком разделы идут в боковой панели программы. Пометки Pro и Ultra
          показывают, в какой тариф функция войдёт после беты. Сейчас доступно всё.
        </p>
      </header>

      <div className="wrap features-layout">
        <aside className="features-side">
          <div className="filter">
            <label htmlFor="feature-filter" className="filter-label">Фильтр</label>
            <input
              id="feature-filter"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Например, рецепт"
              autoComplete="off"
            />
            <div className="seg" role="group" aria-label="Тариф">
              {FILTERS.map(([id, label]) => (
                <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="filter-count" aria-live="polite">
              {filtered ? `Показано ${shown} ${plural(shown, 'функция', 'функции', 'функций')} из ${featureCount}` : `Всего ${featureCount}`}
            </p>
          </div>
          <nav className="toc" aria-label="Разделы">
            {groups.map((g) => (
              <div key={g.id}>
                <p className="toc-group">{g.title}</p>
                <ul>
                  {g.sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`}>{s.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <div className="features-main">
          {groups.length === 0 && (
            <p className="empty">
              Ничего не нашлось. Сбросьте фильтр или поищите в{' '}
              <a href={url('/docs/ru/')}>документации</a>.
            </p>
          )}
          {groups.map((g) => (
            <section key={g.id} className="fgroup" aria-labelledby={`g-${g.id}`}>
              <header className="fgroup-head">
                <h2 id={`g-${g.id}`}>{g.title}</h2>
                <p>{g.lead}</p>
              </header>
              {g.sections.map((s) => (
                <section key={s.id} id={s.id} className="fsection" aria-labelledby={`s-${s.id}`}>
                  <div className="fsection-text">
                    <h3 id={`s-${s.id}`}>{s.title}</h3>
                    <p>{s.lead}</p>
                    <a className="fsection-docs" href={url(docPath('ru', ...s.docs.split('#')))}>
                      Подробно в документации
                    </a>
                  </div>
                  <dl className="flist">
                    {s.items.map((it) => (
                      <div key={it.t}>
                        <dt>
                          {it.t}
                          <TierTag tier={it.tier} limit={it.limit} />
                        </dt>
                        <dd>{it.d}</dd>
                      </div>
                    ))}
                  </dl>
                  {!filtered && <Shot id={s.shot} label={s.title} className="fsection-shot" />}
                </section>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
