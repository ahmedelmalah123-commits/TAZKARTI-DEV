import { getState, signInMock, signOut, set } from '../state.js';
import { esc, icon, toast } from '../ui.js';

export default function accountPage() {
  const state = getState();
  const member = state.session.status === 'member';

  return `
  <div class="page-head">
    <p class="page-kicker">الحساب</p>
    <h1 class="page-title">حسابي</h1>
    <p class="page-sub">إدارة بياناتك وتفضيلاتك. الدخول هنا تجريبي ولا يتحقق من أي خدمة.</p>
  </div>

  ${member ? `
  <section class="account-card" aria-label="بيانات الحساب">
    <div class="account-face" aria-hidden="true">${icon('user', 'account-ico')}</div>
    <div class="account-body">
      <h2>${esc(state.session.name)}</h2>
      <p>${esc(state.session.email)}</p>
      <span class="tag-status is-open">عضو نموذجي</span>
    </div>
    <button class="btn btn-ghost" type="button" data-signout>تسجيل الخروج</button>
  </section>` : `
  <section class="account-card is-guest" aria-label="حالة الزائر">
    <div class="account-face" aria-hidden="true">${icon('user', 'account-ico')}</div>
    <div class="account-body">
      <h2>إنت داخل كزائر</h2>
      <p>تقدر تتصفح المباريات وتختار مقعدك من غير حساب. الدخول يفتح حفظ التذاكر واسترجاعها.</p>
      <span class="tag-status is-soon">غير مسجل</span>
    </div>
    <div class="account-actions">
      <button class="btn btn-primary" type="button" data-signin>تسجيل الدخول</button>
      <a class="btn btn-ghost" href="#/matches">تصفح كزائر</a>
    </div>
  </section>`}

  <div class="panel-grid">
    <section class="panel" aria-labelledby="pref-title">
      <h2 class="panel-title" id="pref-title">التفضيلات</h2>
      <dl class="kv">
        <div><dt>اللغة</dt><dd>العربية (افتراضي)</dd></div>
        <div><dt>الاتجاه</dt><dd>من اليمين لليسار</dd></div>
        <div><dt>العملة</dt><dd>الجنيه المصري</dd></div>
      </dl>
      <p class="panel-note">${icon('spark')}التفضيلات ثابتة في هذا الإصدار.</p>
    </section>

    <section class="panel" aria-labelledby="soon-title">
      <h2 class="panel-title" id="soon-title">قريبًا</h2>
      <ul class="soon-list">
        <li><span>طرق الدفع</span><em>قريبًا</em></li>
        <li><span>حفظ التذاكر على حساب</span><em>قريبًا</em></li>
        <li><span>تنبيهات المباريات</span><em>قريبًا</em></li>
      </ul>
      <p class="panel-note">${icon('spark')}مفيش خدمات خارجية متوصلة بالنموذج.</p>
    </section>
  </div>`;
}

export function afterAccount(root) {
  const inBtn = root.querySelector('[data-signin]');
  if (inBtn) {
    inBtn.addEventListener('click', () => {
      signInMock();
      toast('دخول تجريبي. مفيش تحقق حقيقي.');
    });
  }
  const outBtn = root.querySelector('[data-signout]');
  if (outBtn) {
    outBtn.addEventListener('click', () => {
      signOut();
      toast('خرجت من الحساب التجريبي.');
    });
  }
}
