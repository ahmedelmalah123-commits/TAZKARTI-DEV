import { esc } from '../ui.js';

export default function notFoundPage(ctx) {
  const path = esc(ctx?.route?.path || '/');
  return `
  <div class="page-head">
    <p class="page-kicker">٤٠٤</p>
    <h1 class="page-title">الصفحة مش موجودة</h1>
    <p class="page-sub">الرابط <bdi>${path}</bdi> مش جزء من النموذج.</p>
    <div class="empty-actions">
      <a class="btn btn-primary" href="#/">الرئيسية</a>
      <a class="btn btn-ghost" href="#/matches">المباريات</a>
    </div>
  </div>`;
}
