import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/geologica';
import '@fontsource-variable/golos-text';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/layout.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/docs.css';
import App, { resolveRoute } from './App.jsx';
import { normalizePath } from './lib/router.jsx';
import { loadDoc } from './lib/content.js';

async function start() {
  const root = document.getElementById('root');
  const route = resolveRoute(normalizePath(window.location.pathname));
  //загружаем текст до гидрации, чтобы первая отрисовка совпала со статической страницей
  if (route.page === 'docs') await loadDoc(route.lang, route.slug);
  const prerenderedPage = root.querySelector('main');
  //в старой сборке на месте документации ещё может быть заглушка
  if (prerenderedPage?.classList.contains(`main-${route.page}`)) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}

start();
