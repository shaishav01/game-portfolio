import { useEffect, useRef, useState } from 'react';
import { PROFILE, STUDIOS, PROJECTS } from './data.js';
import { COVER_ICONS, LINK_ICONS } from './icons.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'game', label: 'Complete Games' },
  { id: 'arch', label: 'Architecture' },
];
const COINS = ['gold', 'felt', 'pool', 'apple', 'hippo'];

const studioById = (id) => STUDIOS.find((s) => s.id === id);
const count = (sid, f) => PROJECTS.filter((p) => p.s === sid && (f === 'all' || p.k === f)).length;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function initialTab() {
  const h = typeof location !== 'undefined' ? location.hash.slice(1) : '';
  return studioById(h) ? h : STUDIOS[0].id;
}

function initialTheme() {
  try { return localStorage.getItem('theme') || null; } catch { return null; }
}

function ProjectCard({ p }) {
  const studio = studioById(p.s);
  const style = { '--c': `var(--${p.color})`, '--ink': p.ink || '#FFFFFF' };
  return (
    <article className="card" style={style}>
      <div className="cover">
        <div className="cover-text">
          <div className="tags">
            <span className="genre">{p.genre}</span>
            <span className="kind">{p.k === 'arch' ? 'Architecture' : 'Complete Game'}</span>
          </div>
          <span className="org">{studio.full}</span>
        </div>
        <svg className="icon" viewBox="0 0 100 100" aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: COVER_ICONS[p.icon] }} />
      </div>
      <div className="body">
        <h2>{p.title}</h2>
        <p className="desc">{p.desc}</p>
        <div>
          <div className="label">Tech stack</div>
          <div className="chips">{p.tech.map((t) => <span key={t}>{t}</span>)}</div>
        </div>
        {p.links && p.links.length ? (
          <div className="links">
            {p.links.map(([type, label, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: LINK_ICONS[type] || LINK_ICONS.web }} />
                {label}
              </a>
            ))}
          </div>
        ) : (
          <div className="nolink">No public link</div>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [tab, setTab] = useState(initialTab);
  const [filter, setFilter] = useState('all');
  const [theme, setTheme] = useState(initialTheme);
  const tabRefs = useRef({});
  const focusNext = useRef(false);

  useEffect(() => {
    try { history.replaceState(null, '', `#${tab}`); } catch { /* ignore */ }
    if (focusNext.current) { tabRefs.current[tab]?.focus(); focusNext.current = false; }
  }, [tab]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.setAttribute('data-theme', theme); else root.removeAttribute('data-theme');
    try { theme ? localStorage.setItem('theme', theme) : localStorage.removeItem('theme'); } catch { /* ignore */ }
  }, [theme]);

  const isDark = theme ? theme === 'dark' : window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  const onTabKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = STUDIOS.findIndex((s) => s.id === tab);
    const next = (i + (e.key === 'ArrowRight' ? 1 : STUDIOS.length - 1)) % STUDIOS.length;
    focusNext.current = true;
    setTab(STUDIOS[next].id);
  };

  const studio = studioById(tab);
  const list = PROJECTS.filter((p) => p.s === tab && (filter === 'all' || p.k === filter));
  const g = count(tab, 'game');
  const a = count(tab, 'arch');

  return (
    <div className="wrap">
      <header>
        <div className="top">
          <div className="eyebrow">
            <span className="coins" aria-hidden="true">
              {COINS.map((c) => <i key={c} style={{ background: `var(--${c})` }} />)}
            </span>
            Game Portfolio · Selected Projects
          </div>
          <button className="theme" onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
            {isDark ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
        <h1>{PROFILE.name}</h1>
        <p className="role">{PROFILE.role}</p>
        <div className="contact">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </header>

      <section className="controls" aria-label="Browse projects">
        <div className="tabs" role="tablist" onKeyDown={onTabKey}>
          {STUDIOS.map((s) => {
            const sel = s.id === tab;
            return (
              <button key={s.id} ref={(el) => { tabRefs.current[s.id] = el; }}
                className="tab" role="tab" id={`tab-${s.id}`} aria-selected={sel}
                tabIndex={sel ? 0 : -1} onClick={() => setTab(s.id)}>
                {s.name}<span className="n">{count(s.id, filter)}</span>
              </button>
            );
          })}
        </div>
        <div className="filter-row">
          <div className="filters">
            {FILTERS.map((f) => (
              <button key={f.id} className="filter" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="studio-line">
            <b>{studio.full}</b> · {plural(g, 'game')}{a ? ` · ${plural(a, 'architecture')}` : ''}
          </div>
        </div>
      </section>

      <main className="grid" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {list.length ? list.map((p) => <ProjectCard key={p.title} p={p} />) : (
          <div className="empty">
            No {filter === 'arch' ? 'architecture projects' : 'games'} listed for {studio.full}. Switch the filter to see the rest.
          </div>
        )}
      </main>

      <footer>{PROFILE.name} · Game Portfolio</footer>
    </div>
  );
}
