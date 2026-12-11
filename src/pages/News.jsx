import { posts, formatDate } from '../lib/content.js';
import { url } from '../lib/router.jsx';
import { site } from '../site.config.js';
import { IconRss, IconTelegram } from '../components/Icons.jsx';

export function News() {
  if (!posts.length) {
    return (
      <div className="page">
        <header className="page-head wrap">
          <h1>Новости</h1>
          <p className="lead">Скоро здесь будут новости.</p>
        </header>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head wrap">
        <h1>Новости</h1>
        <p className="lead">Что нового в Sborka. Короткие анонсы и версии для тестирования выходят в Telegram-канале.</p>
        <p className="page-actions">
          <a className="btn btn-ghost" href={site.telegram} target="_blank" rel="noopener"><IconTelegram /> Telegram</a>
          <a className="btn btn-ghost" href={url('/news/rss.xml')} data-native><IconRss /> RSS</a>
        </p>
      </header>

      <section className="wrap" aria-label="Публикации">
        <ol className="posts">
          {posts.map((p) => (
            <li key={p.slug}>
              <article>
                <p className="post-meta">
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  {p.tag && <span className="tag">{p.tag}</span>}
                </p>
                <h2><a href={url(`/news/${p.slug}/`)}>{p.title}</a></h2>
                <p>{p.summary}</p>
              </article>
            </li>
          ))}
        </ol>
      </section>

    </div>
  );
}

export function Post({ slug }) {
  const i = posts.findIndex((p) => p.slug === slug);
  const p = posts[i];
  const newer = posts[i - 1];
  const older = posts[i + 1];
  return (
    <div className="page">
      <article className="wrap post">
        <nav className="crumbs" aria-label="Путь">
          <a href={url('/news/')}>Новости</a>
        </nav>
        <header>
          <p className="post-meta">
            <time dateTime={p.date}>{formatDate(p.date)}</time>
            {p.tag && <span className="tag">{p.tag}</span>}
          </p>
          <h1>{p.title}</h1>
          <p className="lead">{p.summary}</p>
        </header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '') }} />
        <nav className="pager" aria-label="Другие новости">
          {older ? (
            <a href={url(`/news/${older.slug}/`)} rel="prev">
              <small>Раньше</small>
              {older.title}
            </a>
          ) : <span />}
          {newer && (
            <a href={url(`/news/${newer.slug}/`)} rel="next" className="pager-next">
              <small>Позже</small>
              {newer.title}
            </a>
          )}
        </nav>
      </article>
    </div>
  );
}
