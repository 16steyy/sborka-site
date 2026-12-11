import { url } from '../lib/router.jsx';

export function Mark({ size = 28, title }) {
  return <img className="brand-mark" src={url('/favicon.svg')} width={size} height={size} alt={title ?? ''} />;
}
