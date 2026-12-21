import { useState } from 'preact/hooks';
import { useStore, setSettings } from './store.js';
import { Run } from './views/run.jsx';
import { Practice } from './views/practice.jsx';
import { Settings } from './views/settings.jsx';
import { Profile } from './views/profile.jsx';
import { buildSession, buildDiagnostic } from './plan.js';
import { stats } from './game.js';

export function App() {
  const st = useStore();
  const lang = st.settings.lang;
  const [view, setView] = useState('home');
  const [run, setRun] = useState(null); // {blocks, diag, title}

  const go = (v) => {
    if (v === 'session') setRun({ blocks: buildSession(lang, st.settings.minutes), title: 'Sesión de hoy' });
    else if (v === 'quick') setRun({ blocks: buildSession(lang, 5), title: 'Rato corto' });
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
        <div class="brand"><span>Idiomas</span><small onClick={() => setView('profile')}>{stats().streak} {stats().streak === 1 ? 'día' : 'días'} · Nv. {stats().level.lvl}</small></div>
        {(view === 'home' || view === 'practice') && <div class="seg">
          {['en', 'fr'].map((l) => (
            <button class={lang === l ? 'on' : ''} onClick={() => setSettings({ lang: l })}>{l === 'en' ? 'Inglés · US' : 'Francés · FR'}</button>
          ))}
        </div>}
      </header>
      <main>
        {(view === 'home' || view === 'practice') && <Practice key={lang} lang={lang} go={go} start={(blocks, title, minutes) => setRun({ blocks, title, minutes })} />}
        {view === 'settings' && <Settings />}
        {view === 'profile' && <Profile openLang={(l) => { setSettings({ lang: l }); setView('home'); }} go={go} />}
      </main>
      <nav>
        {[['home', 'Idioma'], ['profile', 'Perfil'], ['settings', 'Ajustes']].map(([v, n]) => (
          <button class={view === v ? 'on' : ''} onClick={() => setView(v)}>{n}</button>
        ))}
      </nav>
    </div>
  );
}
