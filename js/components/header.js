import { getState, subscribe, unreadCount } from '../state.js';
import { isActive, icon, esc } from '../ui.js';

const NAV = [
  { key: 'home', label: 'الرئيسية', path: '/', icon: 'home' },
  { key: 'matches', label: 'المباريات', path: '/matches', icon: 'ball' },
  { key: 'tickets', label: 'تذاكري', path: '/tickets', icon: 'ticket' },
  { key: 'account', label: 'حسابي', path: '/account', icon: 'user' },
];

function headerHTML(state) {
  const route = state.route.name;
  const unread = unreadCount();
  const name = state.session.status === 'member' ? esc(state.session.name) : 'دخول';
  return `
  <div class="app-header-in">
    <a class="app-brand" href="#/" aria-label="تذكرتي، الصفحة الرئيسية">
      <span class="app-mark" aria-hidden="true">T</span>
      <span class="app-brand-text">
        <b>تذكرتي</b>
        <small>تذاكر المباريات</small>
      </span>
    </a>

    <nav class="app-nav" aria-label="التنقل الرئيسي">
      ${NAV.map(item => `
        <a class="app-nav-link${isActive(route, item.key) ? ' is-on' : ''}" href="#${item.path}"
           ${isActive(route, item.key) ? 'aria-current="page"' : ''}>${item.label}</a>`).join('')}
    </nav>

    <div class="app-actions">
      <a class="icon-btn${isActive(route, 'notifications') ? ' is-on' : ''}" href="#/notifications"
         aria-label="الإشعارات${unread ? `، ${unread} غير مقروء` : ''}">
        ${icon('bell')}
        ${unread ? `<span class="badge" aria-hidden="true">${unread.toLocaleString('ar-EG')}</span>` : ''}
      </a>
      <a class="account-chip" href="#/account">
        <span class="account-avatar" aria-hidden="true">${state.session.status === 'member' ? icon('user') : icon('user')}</span>
        <span class="account-name">${name}</span>
      </a>
    </div>
  </div>`;
}

function tabbarHTML(state) {
  const route = state.route.name;
  const unread = unreadCount();
  const tabs = [
    ...NAV,
    { key: 'notifications', label: 'الإشعارات', path: '/notifications', icon: 'bell', badge: unread },
  ];
  return tabs.map(item => `
    <a class="tab${isActive(route, item.key) ? ' is-on' : ''}" href="#${item.path}"
       ${isActive(route, item.key) ? 'aria-current="page"' : ''}>
      ${icon(item.icon, 'tab-ico')}
      <span>${item.label}</span>
      ${item.badge ? `<i class="tab-badge">${item.badge.toLocaleString('ar-EG')}</i>` : ''}
    </a>`).join('');
}

/** Renders the shared header and the mobile tab bar once, then on state change. */
export function mountHeader(headerEl, tabbarEl) {
  const draw = () => {
    const state = getState();
    headerEl.innerHTML = headerHTML(state);
    tabbarEl.innerHTML = tabbarHTML(state);
  };
  draw();
  return subscribe(draw);
}
