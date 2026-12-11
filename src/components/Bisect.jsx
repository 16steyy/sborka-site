import { useEffect, useState } from 'react';
import { plural } from '../lib/plural.js';

// Как работает поиск мода-виновника: половина подозреваемых выключается, сборка запускается,
// по результату остаётся та половина, в которой краш. Демонстрация на 32 модах.
const MODS = [
  'Sodium', 'Lithium', 'FerriteCore', 'Entity Culling', 'ModernFix', 'Iris Shaders', 'Create', "Farmer's Delight",
  'JEI', 'Jade', "Xaero's Minimap", 'Waystones', 'Supplementaries', 'Quark', 'Botania', 'Applied Energistics 2',
  'Mekanism', "Tinkers' Construct", "Biomes O' Plenty", 'Terralith', "YUNG's Better Dungeons", "Alex's Mobs", 'Twilight Forest', 'Immersive Engineering',
  'Storage Drawers', 'Sophisticated Backpacks', 'AppleSkin', 'Mouse Tweaks', 'Comforts', 'Corpse', 'FTB Quests', 'KubeJS',
];

const all = MODS.map((_, i) => i);

export function Bisect() {
  const [culprit, setCulprit] = useState(null);
  const [suspects, setSuspects] = useState(all);
  const [test, setTest] = useState(null); // { set: number[], crashed: boolean }
  const [log, setLog] = useState([]);

  const reset = () => {
    setCulprit(Math.floor(Math.random() * MODS.length));
    setSuspects(all);
    setTest(null);
    setLog([]);
  };
  useEffect(reset, []);

  const done = suspects.length === 1;

  const step = () => {
    if (done || culprit === null) return;
    const half = suspects.slice(0, Math.ceil(suspects.length / 2));
    const crashed = half.includes(culprit);
    const next = crashed ? half : suspects.slice(half.length);
    setTest({ set: half, crashed });
    setSuspects(next);
    setLog((l) => [
      ...l,
      {
        n: l.length + 1,
        on: half.length,
        crashed,
      },
    ]);
  };

  const stateOf = (i) => {
    if (done && i === suspects[0]) return 'culprit';
    const inTest = test && test.set.includes(i);
    if (inTest && !test.crashed) return 'on';
    if (!suspects.includes(i)) return 'cleared';
    if (inTest) return 'hit';
    return 'suspect';
  };

  const progress = log.length / Math.ceil(Math.log2(MODS.length));

  return (
    <div className="bisect">
      <div className="bisect-grid" role="list" aria-label="Моды сборки">
        {MODS.map((m, i) => (
          <span key={m} role="listitem" className={`mod mod-${stateOf(i)}`} title={m}>
            {m}
          </span>
        ))}
      </div>

      <div className="bisect-side">
        <div className="bisect-status" aria-live="polite">
          {done ? (
            <p>
              <strong>Виновник: {MODS[suspects[0]]}.</strong> Найден за {log.length} {plural(log.length, 'запуск', 'запуска', 'запусков')}.
              Sborka снова включает все моды и предлагает выключить этот.
            </p>
          ) : log.length === 0 ? (
            <p>Сборка из 32 модов падает при запуске. Какой мод виноват, неизвестно.</p>
          ) : (
            <p>
              Под подозрением {suspects.length} {plural(suspects.length, 'мод', 'мода', 'модов')}. Осталось
              не больше {Math.ceil(Math.log2(suspects.length))} {plural(Math.ceil(Math.log2(suspects.length)), 'запуска', 'запусков', 'запусков')}.
            </p>
          )}
        </div>

        <div className="bisect-progress" aria-hidden="true">
          <div style={{ '--progress': progress }} />
        </div>

        <div className="bisect-actions">
          <button type="button" className="btn btn-primary" onClick={done ? reset : step} disabled={culprit === null}>
            {done ? 'Начать заново' : log.length === 0 ? 'Запустить поиск' : 'Следующий запуск'}
          </button>
          {!done && log.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={reset}>Сбросить</button>
          )}
        </div>

        {log.length > 0 && (
          <ol className="bisect-log" aria-label="Результаты запусков">
            {log.map((r) => (
              <li key={r.n}>
                Запуск {r.n}: включено {r.on}.{' '}
                {r.crashed ? <span className="bad">Краш повторился.</span> : <span className="good">Запустилась.</span>}
              </li>
            ))}
          </ol>
        )}

        <dl className="bisect-legend">
          <div><dt><span className="sw sw-hit" /></dt><dd>включены, краш повторился</dd></div>
          <div><dt><span className="sw sw-on" /></dt><dd>включены, игра запустилась</dd></div>
          <div><dt><span className="sw sw-suspect" /></dt><dd>под подозрением</dd></div>
          <div><dt><span className="sw sw-cleared" /></dt><dd>точно не виноваты</dd></div>
        </dl>
      </div>
    </div>
  );
}
