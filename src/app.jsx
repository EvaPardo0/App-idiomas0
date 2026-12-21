import { useState } from 'preact/hooks';
import { useStore, setSettings } from './store.js';
import { Home } from './views/home.jsx';
import { Run } from './views/run.jsx';
import { Practice } from './views/practice.jsx';
import { Settings } from './views/settings.jsx';
import { buildSession, buildDiagnostic } from './plan.js';
import { stats } from './game.js';

export function App() {
  const st = useStore();
  const lang = st.settings.lang;
  const [view, setView] = useState('home');
  const [run, setRun] = useState(null); // {blocks, diag, title}

  const go = (v) => {
    if (v === 'session') setRun({ blocks: buildSession(lang, st.settings.minutes), title: 'Sesión de hoy' });
    else if (v === 'diag') setRun({ blocks: buildDiagnostic(lang), diag: true, title: 'Diagnóstico' });
    else setView(v);
  };

  if (run)
    return (
      <div class="app">
        <main>
          <Run key={run.title + lang} lang={lang} {...run} onExit={() => { setRun(null); setView('home'); }} />
        </main>
      </div>
    );

  return (
    <div class="app">
      <header>
        <div class="brand"><span>Idiomas</span><small>Nv. {stats().level.lvl} · {stats().total} XP</small></div>
        <div class="seg">
          {['en', 'fr'].map((l) => (
            <button class={lang === l ? 'on' : ''} onClick={() => setSettings({ lang: l })}>{l === 'en' ? 'Inglés · US' : 'Francés · FR'}</button>
          ))}
        </div>
      </header>
      <main>
        {view === 'home' && <Home lang={lang} go={go} />}
        {view === 'practice' && <Practice lang={lang} start={(blocks, title, minutes) => setRun({ blocks, title, minutes })} />}
        {view === 'settings' && <Settings />}
      </main>
      <nav>
        {[['home', 'Notas'], ['practice', 'Practicar'], ['settings', 'Ajustes']].map(([v, n]) => (
          <button class={view === v ? 'on' : ''} onClick={() => setView(v)}>{n}</button>
        ))}
      </nav>
    </div>
  );
}
