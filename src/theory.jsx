import { useState } from 'preact/hooks';
import { THEORY } from './util.js';
import { Listen } from './ui.jsx';

export function Theory({ lang, point, compact }) {
  const t = THEORY[lang][point];
  const [open, setOpen] = useState(!compact);
  if (!t) return null;
  if (!open) return <button class="btn ghost sm" onClick={() => setOpen(true)}>Ver la teoría: {point}</button>;
  return (
    <div class="theory">
      <div class="th-h">{point}</div>
      <p class="th-intro">{t.intro}</p>
      {t.rules.map(([r, ex], i) => (
        <div class="th-rule">
          <span class="th-n">{i + 1}</span>
          <div>
            <div>{r}</div>
            {ex && <div class="th-ex">{ex} {/[a-z]/i.test(ex) && !/^[«*]/.test(ex) && <Listen text={ex.split(' / ')[0].replace(/\(.*?\)/g, '')} lang={lang} slow={false} label="" />}</div>}
          </div>
        </div>
      ))}
      {t.traps && t.traps.length > 0 && (
        <div class="th-traps">
          <b>Trampas típicas</b>
          {t.traps.map((x) => <div>· {x}</div>)}
        </div>
      )}
    </div>
  );
}
