// Botón «atrás» del móvil: vuelve a la pantalla anterior en vez de cerrar la app.
import { useEffect, useRef } from 'preact/hooks';
const stack = [];
let fallback = () => false;
export function initBack(fb) {
  fallback = fb;
  if (window.__backInit) return;
  window.__backInit = true;
  history.pushState({ idiomas: 1 }, '');
  addEventListener('popstate', () => {
    const fn = stack[stack.length - 1];
    if (fn) { fn(); history.pushState({ idiomas: 1 }, ''); }
    else if (fallback()) history.pushState({ idiomas: 1 }, '');
    else history.back();
  });
}
// Registra qué hacer al pulsar atrás mientras `active` sea verdadero (el último registrado manda).
export function useBack(active, fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return;
    const h = () => ref.current();
    stack.push(h);
    return () => { const i = stack.lastIndexOf(h); if (i >= 0) stack.splice(i, 1); };
  }, [active]);
}
