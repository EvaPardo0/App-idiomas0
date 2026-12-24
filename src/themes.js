// Un color por idioma: misma luminosidad y saturación, distinto tono.
export const THEMES = {
  en: { hero: '#24398A', dark: '#1A2B6B', track: '#3D53A6', soft: '#CDD6F5', bg: '#F2F4F9', acc: '#2B42A3', tint: '#E2E7F7' },
  fr: { hero: '#4A2E8C', dark: '#38226E', track: '#6448A6', soft: '#DCD2F3', bg: '#F4F2F9', acc: '#5A3BA6', tint: '#ECE6F8' },
  it: { hero: '#8A2234', dark: '#6B1826', track: '#A43C4E', soft: '#F3CDD4', bg: '#F8F2F3', acc: '#A0283D', tint: '#F7E1E5' },
  de: { hero: '#8A6A12', dark: '#6B520C', track: '#A6852E', soft: '#F3E6C2', bg: '#F8F6EF', acc: '#8F6D0E', tint: '#F4EAD0' },
  zh: { hero: '#A0306E', dark: '#7C2255', track: '#B9508A', soft: '#F6D3E6', bg: '#F9F2F6', acc: '#A8326F', tint: '#F8E1EE' },
  ar: { hero: '#1E6A49', dark: '#155237', track: '#3A8563', soft: '#CDEBDC', bg: '#F1F6F3', acc: '#23794F', tint: '#DDEFE5' },
};
export function applyTheme(lang) {
  const t = THEMES[lang] || THEMES.en;
  const r = document.documentElement.style;
  r.setProperty('--hero', t.hero); r.setProperty('--heroD', t.dark); r.setProperty('--heroT', t.track); r.setProperty('--soft', t.soft);
  r.setProperty('--bg', t.bg); r.setProperty('--acc', t.hero); r.setProperty('--acc2', t.acc); r.setProperty('--tint', t.tint);
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', t.bg);
}
