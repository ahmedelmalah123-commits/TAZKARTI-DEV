import { getState } from '../state.js';
import { findMatch } from '../data/mock.js';
import { esc, money, dayLong, clock, icon } from '../ui.js';
import { matchCard } from '../components/match-card.js';

export default function homePage() {
  const state = getState();
  const feature = findMatch('m1');
  const others = state.matches.filter(m => m.id !== feature.id).slice(0, 3);

  return `
  <section class="hero">
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="hero-body">
      <p class="hero-kicker">${esc(feature.competitionName)} · ${esc(feature.round)}</p>
      <h1 class="hero-title">
        <span>${esc(feature.home)}</span>
        <em aria-hidden="true">×</em>
        <span>${esc(feature.away)}</span>
      </h1>
      <p class="hero-meta">
        ${icon('clock')}${dayLong(feature.kickoff)} · ${clock(feature.kickoff)}
        <span class="dot-sep" aria-hidden="true">·</span>
        ${icon('pin')}${esc(feature.venue)}
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/booking/${esc(feature.id)}">اختار مقعدك</a>
        <a class="btn btn-ghost" href="#/matches/${esc(feature.id)}">تفاصيل المباراة</a>
      </div>
      <p class="hero-foot">الأسعار من ${money(feature.priceFrom)} إلى ${money(feature.priceTo)} ج.م · البوابة ${esc(feature.gate)}</p>
    </div>
    <div class="hero-seats" aria-hidden="true">
      <span></span><span></span><span></span><span></span><span></span><span></span>
      <span></span><span></span><span></span><span></span><span></span><span></span>
    </div>
  </section>

  <section class="section" aria-labelledby="next-title">
    <div class="section-head">
      <h2 id="next-title">مباريات قريبة</h2>
      <a class="link-more" href="#/matches">كل المباريات ${icon('arrow')}</a>
    </div>
    <div class="mcard-grid">
      ${others.map(matchCard).join('')}
    </div>
  </section>

  <section class="section" aria-labelledby="how-title">
    <div class="section-head">
      <h2 id="how-title">الحجز في تلات خطوات</h2>
    </div>
    <ol class="steps">
      <li>
        <span class="step-n">١</span>
        <b>اختار المباراة</b>
        <p>شوف المباريات المتاحة والملعب والموعد والأسعار.</p>
      </li>
      <li>
        <span class="step-n">٢</span>
        <b>شوف المدرج بحجمه الحقيقي</b>
        <p>خريطة ثلاثية الأبعاد لستاد القاهرة. تدور حوالين الملعب وتختار مقعدك.</p>
      </li>
      <li>
        <span class="step-n">٣</span>
        <b>أكّد تذاكرك</b>
        <p>راجع المقاعد والإجمالي. الدفع في النموذج ده تجريبي.</p>
      </li>
    </ol>
  </section>`;
}
