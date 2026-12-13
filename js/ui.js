// Small helpers shared by the page modules.

const TZ = 'Africa/Cairo';

export function esc(value) {
  return String(value).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

export function money(n) {
  return Number(n).toLocaleString('ar-EG');
}

const longDay = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, day: 'numeric', month: 'short' });
const time = new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });

export const dayLong = iso => longDay.format(new Date(iso));
export const dayShort = iso => shortDay.format(new Date(iso));
export const clock = iso => time.format(new Date(iso));
export const dayNumber = iso => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, day: 'numeric' }).format(new Date(iso));
export const monthShort = iso => new Intl.DateTimeFormat('ar-EG', { timeZone: TZ, month: 'short' }).format(new Date(iso));

/** A soft toast that the app shell owns. */
export function toast(message) {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('on'), 2600);
}

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="m12 7.6 3.6 2.6-1.4 4.2H9.8L8.4 10.2z"/>',
  ticket: '<path d="M3 8.5a2 2 0 0 0 0 7V19h18v-3.5a2 2 0 0 1 0-7V5H3z"/><path d="M13 5v14" stroke-dasharray="2 3"/>',
  bell: '<path d="M6.5 17V11a5.5 5.5 0 0 1 11 0v6"/><path d="M4.5 17h15"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.8 20c.9-3.6 3.7-5.5 7.2-5.5S18.3 16.4 19.2 20"/>',
  arrow: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowLeft: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  pin: '<path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  seat: '<path d="M6 10V6.5A1.5 1.5 0 0 1 7.5 5h9A1.5 1.5 0 0 1 18 6.5V10"/><path d="M6 10h12v6H6z"/><path d="M7 16v3M17 16v3"/>',
  spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
};

export function icon(name, cls = 'ico') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/** Reads a nav item's active flag from the current route name. */
export function isActive(routeName, key) {
  if (key === 'home') return routeName === 'home';
  if (key === 'matches') return routeName === 'matches' || routeName === 'match' || routeName === 'booking';
  return routeName === key;
}
