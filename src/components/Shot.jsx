import { useState } from 'react';
import { shots } from '../site.config.js';
import { url } from '../lib/router.jsx';

export function Shot({ id, label, className = '', eager = false }) {
  const src = shots[id];
  if (!src) return null;
  if (Array.isArray(src)) {
    return <ShotGallery key={id} paths={src} label={label} className={className} eager={eager} />;
  }
  return (
    <figure className={`shot ${className}`}>
      <img src={url('/' + src)} alt={`Sborka: ${label}`} loading={eager ? 'eager' : 'lazy'} decoding="async" width="1282" height="822" />
    </figure>
  );
}

function ShotGallery({ paths, label, className, eager }) {
  const [index, setIndex] = useState(0);
  const [changed, setChanged] = useState(false);
  const move = (step) => {
    setChanged(true);
    setIndex((current) => (current + step + paths.length) % paths.length);
  };

  return (
    <figure className={'shot shot-gallery ' + className} aria-label={label}>
      <img key={index} data-changed={changed || undefined} src={url('/' + paths[index])} alt={label}
        loading={eager || changed ? 'eager' : 'lazy'} decoding="async" width="1282" height="822" />
      <figcaption className="shot-controls">
        <button type="button" aria-label="Предыдущий скриншот" onClick={() => move(-1)}>←</button>
        <span aria-live="polite">{index + 1} / {paths.length}</span>
        <button type="button" aria-label="Следующий скриншот" onClick={() => move(1)}>→</button>
      </figcaption>
    </figure>
  );
}
