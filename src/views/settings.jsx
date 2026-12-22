import { useState } from 'preact/hooks';
import { useStore, setSettings, exportData, importData, resetAll } from '../store.js';
import { Card, Err, Sheet } from '../ui.jsx';
import { speak } from '../speech.js';

const REGIONS = ['westeurope', 'northeurope', 'francecentral', 'eastus', 'westus2', 'uksouth', 'swedencentral'];

export function Settings() {
  const [askReset, setAskReset] = useState(false);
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
    try { await speak(st.settings.lang === 'fr' ? 'Bonjour Eva, tout fonctionne.' : 'Hi Eva, everything is working.', st.settings.lang); setMsg('Si has oído una voz natural, Azure funciona.'); } catch (e) { setErr(e.message); setMsg(''); }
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
              try { importData(await e.target.files[0].text()); setMsg('Copia importada.'); } catch (x) { setErr(x.message); }
            }} />
          </label>
          <button class="btn ghost sm" onClick={() => setAskReset(true)}>Borrar todo</button>
          {askReset && <Sheet title="¿Borrar todo?" text="Se borran todas tus notas y tarjetas. No se puede deshacer." ok="Borrar" cancel="Cancelar" danger onOk={() => { setAskReset(false); resetAll(); }} onCancel={() => setAskReset(false)} />}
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
