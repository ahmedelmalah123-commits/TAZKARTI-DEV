import { getState, markNoticeRead, markAllNoticesRead, unreadCount } from '../state.js';
import { icon, dayLong, clock } from '../ui.js';

const KIND = {
  booking: 'حجز',
  match: 'مباراة',
  system: 'النظام',
};

export default function notificationsPage() {
  const state = getState();
  const unread = unreadCount();

  return `
  <div class="page-head page-head-row">
    <div>
      <p class="page-kicker">التنبيهات</p>
      <h1 class="page-title">الإشعارات</h1>
      <p class="page-sub">${unread ? `${unread} إشعار غير مقروء` : 'كل الإشعارات مقروءة'}</p>
    </div>
    <button class="btn btn-ghost" type="button" data-read-all ${unread ? '' : 'disabled'}>تعليم الكل كمقروء</button>
  </div>

  <ul class="notice-list">
    ${state.notices.map(n => `
      <li class="notice${n.read ? ' is-read' : ''}">
        <button class="notice-body" type="button" data-notice="${n.id}" aria-label="${n.read ? 'مقروء' : 'غير مقروء'}: ${n.title}">
          <span class="notice-mark" aria-hidden="true">${icon('bell')}</span>
          <span class="notice-main">
            <span class="notice-top">
              <span class="notice-kind">${KIND[n.kind] || 'إشعار'}</span>
              <span class="notice-time">${dayLong(n.time)} · ${clock(n.time)}</span>
            </span>
            <span class="notice-title">${n.title}</span>
            <span class="notice-text">${n.body}</span>
          </span>
          ${n.read ? '' : '<i class="notice-dot" aria-hidden="true"></i>'}
        </button>
      </li>`).join('')}
  </ul>`;
}

export function afterNotifications(root) {
  const all = root.querySelector('[data-read-all]');
  if (all) all.addEventListener('click', () => markAllNoticesRead());

  root.querySelectorAll('[data-notice]').forEach(btn => {
    btn.addEventListener('click', () => markNoticeRead(btn.dataset.notice));
  });
}
