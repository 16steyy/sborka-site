import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { search, suggestions } from '../lib/search.js';
import { url, useRouter } from '../lib/router.jsx';
import { IconSearch, IconClose } from './Icons.jsx';

const T = {
  ru: {
    placeholder: 'Найти функцию или раздел',
    empty: 'Ничего не нашлось. Попробуйте другое слово или откройте документацию.',
    try: 'Например',
    label: 'Поиск по сайту',
    close: 'Закрыть поиск',
    hint: 'Enter открывает, стрелки выбирают',
  },
  en: {
    placeholder: 'Search the guide',
    empty: 'Nothing found. Try another word.',
    try: 'Try',
    label: 'Search',
    close: 'Close search',
    hint: 'Enter opens, arrows move',
  },
};

const tierName = { pro: 'Pro', ultra: 'Ultra' };

// Поиск в духе палитры команд Sborka: набираете слова в любом порядке, Enter открывает.
export function SearchBox({ lang = 'ru', autoFocus = false, onDone, variant = 'inline', cycle = false, limit = 7 }) {
  const t = T[lang];
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [ph, setPh] = useState(0);
  const { navigate } = useRouter();
  const inputRef = useRef(null);
  const listId = useId();
  const results = useMemo(() => search(q, lang, limit), [q, lang, limit]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // В главном поиске подсказка в поле меняется раз в несколько секунд.
  useEffect(() => {
    if (!cycle || q) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setPh((n) => (n + 1) % suggestions.length), 2600);
    return () => clearInterval(id);
  }, [cycle, q]);

  const go = (r) => {
    if (!r) return;
    navigate(url(r.href));
    setQ('');
    onDone && onDone();
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      if (q) setQ('');
      else onDone && onDone();
    }
  };

  const placeholder = cycle && lang === 'ru' ? `${t.try}: ${suggestions[ph]}` : t.placeholder;
  const open = q.length > 0;

  return (
    <div className={`search search-${variant}${open ? ' is-open' : ''}`}>
      <div className="search-field">
        <IconSearch size={20} />
        <input
          className="ym-disable-keys"
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder={placeholder}
          aria-label={t.label}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && results[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck="false"
        />
        {variant === 'dialog' ? (
          <button type="button" className="search-close" onClick={onDone} aria-label={t.close}>
            <IconClose size={18} />
          </button>
        ) : (
          <kbd className="kbd">Ctrl K</kbd>
        )}
      </div>

      {!open && variant === 'inline' && lang === 'ru' && (
        <div className="search-chips" aria-label={t.try}>
          {suggestions.slice(0, 6).map((s) => (
            <button key={s} type="button" className="chip" onClick={() => { setQ(s); inputRef.current?.focus(); }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {open && (
        <ul className="search-results" id={listId} role="listbox">
          {results.length === 0 && <li className="search-empty">{t.empty}</li>}
          {results.map((r, i) => (
            <li
              key={r.href + r.title + i}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(r)}
            >
              <span className="sr-kind">{r.kind}</span>
              <span className="sr-title">
                {r.title}
                {r.tier && <span className={`tier tier-${r.tier}`}>{tierName[r.tier]}</span>}
              </span>
              {r.hint && <span className="sr-hint">{r.hint}</span>}
            </li>
          ))}
        </ul>
      )}
      {open && results.length > 0 && <p className="search-help">{t.hint}</p>}
    </div>
  );
}

export function SearchDialog({ open, onClose, lang }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="search-dialog"
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-label={T[lang].label}
    >
      {open && <SearchBox lang={lang} variant="dialog" autoFocus onDone={onClose} limit={9} />}
    </dialog>
  );
}
