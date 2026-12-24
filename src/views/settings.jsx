import { useState } from 'preact/hooks';
import { useStore, setSettings, exportData, importData, resetAll, backupInfo, restoreBackup } from '../store.js';
import { Card, Err, Sheet } from '../ui.jsx';
import { speak } from '../speech.js';

const REGIONS = ['westeurope', 'northeurope', 'francecentral', 'eastus', 'westus2', 'uksouth', 'swedencentral'];

export function Settings() {
  const [askReset, setAskReset] = useState(0);
  const [pending, setPending] = useState(null);
  const [askRestore, setAskRestore] = useState(false);
  const st = useStore();
  const s = st.settings;
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const Field = ({ k, label, type = 'text', ph }) => (
    <label class="fld">
      <span>{label}</span>
      <input class="inp" type={type} value={s[k]} placeholder={ph} onChange={(e) => setSettings({ [k]: e.target.value.trim() })} autocomplete="off" />
    </label>
  );
  const test = async () => {
    setErr(''); setMsg('Probando voz…');
    try { await speak({ fr: 'Bonjour Eva, tout fonctionne.', it: 'Ciao Eva, funziona tutto.', ar: 'مَرْحَبًا إِيفَا', de: 'Hallo Eva, alles funktioniert.', zh: '你好，Eva，一切正常。' }[st.settings.lang] || 'Hi Eva, everything is working.', st.settings.lang); setMsg('Si has oído una voz natural, Azure funciona.'); } catch (e) { setErr(e.message); setMsg(''); }
  };
  return (
    <div>
      <Card>
        <h3>Azure Speech (gratis, F0)</h3>
        <div class="hint">Pronunciación por fonema, fluidez y voz nativa. Portal de Azure → Crear recurso «Speech» → plan de tarifa <b>Free F0</b> → «Claves y punto de conexión».</div>
        <Field k="azureKey" label="Clave" type="password" ph="KEY 1" />
        <label class="fld">
          <span>Región</span>
          <select class="inp" value={s.azureRegion} onChange={(e) => setSettings({ azureRegion: e.target.value })}>{REGIONS.map((r) => <option>{r}</option>)}</select>
        </label>
        <button class="btn sm" onClick={test}>Probar voz</button>
        {msg && <div class="hint">{msg}</div>}
        <Err msg={err} />
      </Card>
      <Card>
        <h3>IA para correcciones</h3>
        <label class="fld">
          <span>Proveedor</span>
          <select class="inp" value={s.provider} onChange={(e) => setSettings({ provider: e.target.value })}>
            <option value="gemini">Gemini (gratis)</option>
            <option value="anthropic">Anthropic (de pago)</option>
          </select>
        </label>
        {s.provider === 'gemini' ? (
          <>
            <div class="hint">Clave gratuita en aistudio.google.com → «Get API key». En la capa gratuita Google puede usar lo que envías para mejorar sus productos (solo se envían tus frases de práctica).</div>
            <Field k="geminiKey" label="Clave de Gemini" type="password" />
            <Field k="geminiModel" label="Modelo (correcciones)" />
            <Field k="geminiFast" label="Modelo rápido (tareas simples)" />
          </>
        ) : (
          <>
            <Field k="anthropicKey" label="Clave de Anthropic" type="password" />
            <Field k="model" label="Modelo" />
            <Field k="fastModel" label="Modelo rápido" />
          </>
        )}
      </Card>
      <Card>
        <h3>Sesión</h3>
        <label class="fld">
          <span>Minutos al día</span>
          <select class="inp" value={s.minutes} onChange={(e) => setSettings({ minutes: +e.target.value })}>{[10, 15, 20, 30, 45].map((m) => <option>{m}</option>)}</select>
        </label>
        <label class="fld">
          <span>Objetivo diario (XP)</span>
          <select class="inp" value={s.dailyGoal} onChange={(e) => setSettings({ dailyGoal: +e.target.value })}>{[80, 100, 150, 200, 300, 400].map((m) => <option>{m}</option>)}</select>
        </label>
        <label class="fld" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" checked={s.sound !== false} onChange={(e) => setSettings({ sound: e.target.checked })} /> <span>Sonidos de acierto y fallo</span>
        </label>
        <Field k="voiceEn" label="Voz inglés" />
        <Field k="voiceFr" label="Voz francés" />
      </Card>
      <Card>
        <h3>Tus datos</h3>
        <div class="hint">Todo se guarda en este dispositivo. Haz copia de vez en cuando (las claves no se incluyen).</div>
        <div class="row">
          <button class="btn sm" onClick={() => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
            a.download = 'idiomas-copia-' + new Date().toISOString().slice(0, 10) + '.json';
            a.click();
          }}>Exportar copia</button>
          <label class="btn sm">
            Importar copia
            <input type="file" accept="application/json" style={{ display: 'none' }} onChange={async (e) => {
              const f = e.target.files[0]; e.target.value = '';
              if (f) setPending(await f.text());
            }} />
          </label>
          <button class="btn ghost sm" onClick={() => setAskReset(1)}>Borrar todo</button>
          {backupInfo() && <button class="btn ghost sm" onClick={() => setAskRestore(true)}>Recuperar copia anterior</button>}
          {askReset === 1 && <Sheet title="¿Borrar todos tus datos?" text="Se borran tus notas, niveles, tarjetas, errores y racha de todos los idiomas." ok="Sí, continuar" cancel="Cancelar" danger onOk={() => setAskReset(2)} onCancel={() => setAskReset(0)} />}
          {askReset === 2 && <Sheet title="¿Estás segura?" text={`Vas a perder ${st.attempts.length} ejercicios hechos. Las claves de Azure y Gemini se mantienen.`} ok="Sí, estoy segura" cancel="No, mejor no" danger onOk={() => setAskReset(3)} onCancel={() => setAskReset(0)} />}
          {askReset === 3 && <Sheet title="Última confirmación" text="Escribe BORRAR para confirmar." typeWord="BORRAR" ok="Borrar todo" cancel="Cancelar" danger onOk={() => { setAskReset(0); resetAll(); setMsg('Datos borrados. Puedes recuperarlos con «Recuperar copia anterior».'); }} onCancel={() => setAskReset(0)} />}
          {pending && <Sheet title="¿Importar esta copia?" text="Sustituirá todos tus datos actuales. Antes se guarda una copia de lo que tienes ahora." ok="Importar" cancel="Cancelar" danger onOk={() => { try { importData(pending); setMsg('Copia importada.'); } catch (x) { setErr(x.message); } setPending(null); }} onCancel={() => setPending(null)} />}
          {askRestore && <Sheet title="¿Recuperar la copia anterior?" text={`Copia del ${new Date(backupInfo().at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} con ${backupInfo().n} ejercicios. Lo que tienes ahora queda guardado como copia.`} ok="Recuperar" cancel="Cancelar" onOk={() => { restoreBackup(); setAskRestore(false); setMsg('Copia recuperada.'); }} onCancel={() => setAskRestore(false)} />}
        </div>
      </Card>
      <div class="hint center">Versión {__BUILD__}</div>
      <button class="btn ghost wide" onClick={async () => {
        try { if (window.__checkForUpdate) await window.__checkForUpdate(); } catch {}
        try { const rs = await navigator.serviceWorker?.getRegistrations(); for (const r of rs || []) await r.update(); } catch {}
        setTimeout(() => location.reload(), 1500);
      }}>Buscar actualización</button>
    </div>
  );
}
