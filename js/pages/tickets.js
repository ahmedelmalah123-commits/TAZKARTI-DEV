import { getState } from '../state.js';
import { findMatch } from '../data/mock.js';
import { esc, money, icon, dayLong, clock } from '../ui.js';

export default function ticketsPage() {
  const state = getState();
  const seats = state.booking.seats;
  const match = state.booking.matchId ? findMatch(state.booking.matchId) : null;

  const pending = seats.length && match ? `
    <section class="panel panel-wide pending" aria-labelledby="pending-title">
      <div class="pending-head">
        <span class="tag-status is-open">حجز غير مكتمل</span>
        <span class="pending-total">${money(state.booking.total)} ج.م</span>
      </div>
      <h2 class="panel-title" id="pending-title">${esc(match.home)} × ${esc(match.away)}</h2>
      <p class="panel-note">${dayLong(match.kickoff)} · ${clock(match.kickoff)} · ${esc(match.venue)}</p>
      <ul class="ticket-seats">
        ${seats.map(s => `
          <li>
            <span class="seat-tag">${esc(s.stand)} · <bdi>${esc(s.block)}</bdi></span>
            <span class="seat-pos">صف ${esc(String(s.row))} · مقعد ${esc(String(s.num))}</span>
            <span class="seat-price">${money(s.price)}</span>
          </li>`).join('')}
      </ul>
      <div class="pending-actions">
        <a class="btn btn-primary" href="#/booking/${esc(match.id)}">كمّل اختيار المقاعد</a>
        <span class="hint">${icon('clock')}المقاعد محفوظة في هذا المتصفح فقط.</span>
      </div>
    </section>` : '';

  return `
  <div class="page-head">
    <p class="page-kicker">التذاكر</p>
    <h1 class="page-title">تذاكري</h1>
    <p class="page-sub">التذاكر المؤكدة بتظهر هنا بعد الدفع. النموذج ده مابياخدش فلوس.</p>
  </div>

  ${pending}

  <section class="empty-state" aria-labelledby="empty-title">
    <div class="empty-art" aria-hidden="true">
      <span class="empty-ticket">${icon('ticket', 'empty-ico')}</span>
    </div>
    <h2 id="empty-title">مفيش تذاكر مؤكدة لسه</h2>
    <p>اختار مباراة، شوف المدرج، واختار مقعدك. أول ما تكمّل الحجز، التذكرة بتظهر هنا ببيانات المقعد والبوابة.</p>
    <div class="empty-actions">
      <a class="btn btn-primary" href="#/matches">شوف المباريات</a>
      <a class="btn btn-ghost" href="#/booking/m1">جرّب خريطة ستاد القاهرة</a>
    </div>
  </section>

  <section class="section" aria-labelledby="help-title">
    <div class="section-head"><h2 id="help-title">لو التذكرة مش ظاهرة</h2></div>
    <ul class="help-list">
      <li>${icon('check')}راجع إنك كمّلت خطوة الدفع في النموذج.</li>
      <li>${icon('check')}التذاكر بتتحفظ في نفس المتصفح، فمش بتظهر في متصفح تاني.</li>
      <li>${icon('check')}ده نموذج تصميم، مفيش تذاكر حقيقية ولا دفع فعلي.</li>
    </ul>
  </section>`;
}
