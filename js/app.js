import { getState, set, setSeats, setBooking, subscribe } from './state.js';
import { startRouter } from './router.js';
import { MATCHES, NOTICES, findMatch } from './data/mock.js';
import { mountHeader } from './components/header.js';
import { toast } from './ui.js';

import homePage from './pages/home.js';
import matchesPage, { afterMatches } from './pages/matches.js';
import matchPage, { afterMatch } from './pages/match.js';
import ticketsPage from './pages/tickets.js';
import accountPage, { afterAccount } from './pages/account.js';
import notificationsPage, { afterNotifications } from './pages/notifications.js';
import notFoundPage from './pages/not-found.js';

const PAGES = {
  home: { render: homePage, title: 'الرئيسية' },
  matches: { render: matchesPage, after: afterMatches, title: 'المباريات' },
  match: { render: matchPage, after: afterMatch, title: 'تفاصيل المباراة' },
  tickets: { render: ticketsPage, title: 'تذاكري' },
  account: { render: accountPage, after: afterAccount, title: 'حسابي' },
  notifications: { render: notificationsPage, after: afterNotifications, title: 'الإشعارات' },
  notFound: { render: notFoundPage, title: 'صفحة غير موجودة' },
};

const shell = document.getElementById('app-shell');
const headerEl = document.getElementById('app-header');
const mainEl = document.getElementById('app-main');
const bookingView = document.getElementById('booking');
const backLink = document.getElementById('bookingBack');

/* ---------- mobile tab bar lives in the shell ---------- */

const tabbarEl = document.createElement('nav');
tabbarEl.id = 'app-tabbar';
tabbarEl.className = 'app-tabbar';
tabbarEl.setAttribute('aria-label', 'تنقل سريع');
shell.appendChild(tabbarEl);

mountHeader(headerEl, tabbarEl);

/* ---------- stadium ---------- */

let stadiumPromise = null;

function keepStadiumActive(on) {
  window.dispatchEvent(new CustomEvent('stadium:active', { detail: on }));
}

function ensureStadium() {
  if (!stadiumPromise) {
    stadiumPromise = import('./main.js')
      .then(() => keepStadiumActive(true))
      .catch(err => {
        console.error('[tazkarti] stadium failed to load', err);
        toast('تعذر تحميل خريطة الملعب. جرّب إعادة التحميل.');
      });
    return;
  }
  keepStadiumActive(true);
}

window.addEventListener('stadium:selection', (event) => {
  const detail = event.detail || {};
  setBooking({ matchId: getState().booking.matchId || getState().selectedMatchId || 'm1' });
  setSeats(detail.seats || []);
});

/* The skip link must not change the route; it only moves focus. */
document.querySelector('[data-skip-to-main]')?.addEventListener('click', () => {
  mainEl.focus();
  mainEl.scrollIntoView({ block: 'start' });
});

/* ---------- page rendering ---------- */

function drawPage() {
  const state = getState();
  const route = state.route;
  const page = PAGES[route.name] || PAGES.notFound;
  mainEl.innerHTML = page.render({ params: route.params, route });
  if (typeof page.after === 'function') page.after(mainEl, { params: route.params, route });
  document.title = `تذكرتي — ${page.title}`;
}

function enterBooking(on) {
  document.body.classList.toggle('is-booking', on);
  bookingView.hidden = !on;
  shell.hidden = on;
  keepStadiumActive(on);
}

/* ---------- routing ---------- */

startRouter((route) => {
  const state = getState();
  const sameBooking = state.route.name === 'booking' && route.name === 'booking'
    && state.route.params.id === route.params.id;

  const match = route.name === 'match' || route.name === 'booking' ? findMatch(route.params.id) : null;
  if (match) set({ selectedMatchId: match.id });

  const bookingRoute = route.name === 'booking';
  if (bookingRoute && match) setBooking({ matchId: match.id });
  if (bookingRoute) backLink.href = `#/matches/${route.params.id}`;

  enterBooking(bookingRoute);
  if (bookingRoute) {
    ensureStadium();
    if (!sameBooking) window.scrollTo(0, 0);
  } else {
    window.scrollTo(0, 0);
  }

  set({ route }, 'route');
});

/* Redraw a page when the shared state it reads changes. */
subscribe((state, reason) => {
  if (reason === 'route') {
    drawPage();
    return;
  }
  if (document.body.classList.contains('is-booking')) return;
  drawPage();
});

set({ matches: MATCHES, notices: NOTICES.map(n => ({ ...n })), tickets: [] });
