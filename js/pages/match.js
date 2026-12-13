import { CATS } from '../data.js';
import { findMatch } from '../data/mock.js';
import { esc, money, dayLong, clock, icon, toast } from '../ui.js';

export default function matchPage(ctx) {
  const match = findMatch(ctx.params.id);

  if (!match) {
    return `
    <div class="page-head">
      <p class="page-kicker">غير موجود</p>
      <h1 class="page-title">المباراة مش موجودة</h1>
      <p class="page-sub">يمكن الرابط قديم. ارجع لقايمة المباريات.</p>
      <a class="btn btn-primary" href="#/matches">كل المباريات</a>
    </div>`;
  }

  const priceOrder = ['vip', 'first', 'second', 'third'];

  return `
  <nav class="crumbs" aria-label="مسار الصفحة">
    <a href="#/matches">المباريات</a>
    <span aria-hidden="true">/</span>
    <span>${esc(match.home)} × ${esc(match.away)}</span>
  </nav>

  <header class="match-hero">
    <p class="match-hero-kicker">${esc(match.competitionName)} · ${esc(match.round)}</p>
    <h1 class="match-hero-title">
      <span>${esc(match.home)}</span>
      <em aria-hidden="true">×</em>
      <span>${esc(match.away)}</span>
    </h1>
    <p class="match-hero-meta">${dayLong(match.kickoff)} · ${clock(match.kickoff)}</p>
    <div class="match-hero-actions">
      ${match.stadium3d
        ? `<a class="btn btn-primary" href="#/booking/${esc(match.id)}">اختار مقعدك على الخريطة</a>`
        : `<button class="btn btn-primary" type="button" data-3d-blocked>اختار مقعدك على الخريطة</button>`}
      <span class="tag-status ${match.status === 'open' ? 'is-open' : 'is-soon'}">
        ${match.status === 'open' ? 'البيع مفتوح' : 'البيع يبدأ قريب'}
      </span>
    </div>
  </header>

  <div class="match-grid">
    <section class="panel" aria-labelledby="info-title">
      <h2 class="panel-title" id="info-title">بيانات المباراة</h2>
      <dl class="kv">
        <div><dt>الملعب</dt><dd>${esc(match.venue)} · ${esc(match.city)}</dd></div>
        <div><dt>البوابة</dt><dd>${esc(match.gate)}</dd></div>
        <div><dt>الموعد</dt><dd>${dayLong(match.kickoff)} · ${clock(match.kickoff)}</dd></div>
        <div><dt>البطولة</dt><dd>${esc(match.competitionName)}</dd></div>
      </dl>
      <p class="panel-note">${icon('spark')}${esc(match.note)}</p>
    </section>

    <section class="panel" aria-labelledby="price-title">
      <h2 class="panel-title" id="price-title">فئات التذاكر</h2>
      <ul class="price-list">
        ${priceOrder.map(key => `
          <li>
            <i class="cat-dot cat-${key}" aria-hidden="true"></i>
            <span class="price-name">${esc(CATS[key].name)}</span>
            <span class="price-val">${money(CATS[key].price)} ج.م</span>
          </li>`).join('')}
      </ul>
      <p class="panel-note">${icon('spark')}الأسعار توضيحية لنموذج غير رسمي.</p>
    </section>
  </div>

  <section class="panel panel-wide" aria-labelledby="venue-title">
    <h2 class="panel-title" id="venue-title">الملعب</h2>
    <div class="venue-art" aria-hidden="true">
      <div class="venue-art-bowl"></div>
      <div class="venue-art-pitch"></div>
    </div>
    <p class="panel-note">${esc(match.venue)} يتسع لحوالي ٧٢ ألف مقعد في النموذج.</p>
  </section>`;
}

export function afterMatch(root) {
  const blocked = root.querySelector('[data-3d-blocked]');
  if (blocked) {
    blocked.addEventListener('click', () => {
      toast('خريطة المقاعد ثلاثية الأبعاد متاحة لمباريات ستاد القاهرة فقط في النموذج.');
    });
  }
}
