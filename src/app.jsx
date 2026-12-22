import { useState, useEffect } from 'preact/hooks';
import { applyTheme } from './themes.js';
import { initBack } from './back.js';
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
  useEffect(() => applyTheme(lang), [lang]);
  // Atrás del móvil: desde Perfil/Ajustes vuelve a Idioma; desde Idioma sale de la app
  initBack(() => { if (view !== 'home' && view !== 'practice') { setView('home'); return true; } return false; });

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
      {view !== 'home' && view !== 'practice' && (
        <header>
          <div class="brand"><span>{view === 'profile' ? 'Perfil' : 'Ajustes'}</span><small>{stats().streak} {stats().streak === 1 ? 'día' : 'días'} · Nv. {stats().level.lvl}</small></div>
        </header>
      )}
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
