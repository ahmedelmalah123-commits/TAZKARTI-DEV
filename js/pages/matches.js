import { getState } from '../state.js';
import { COMPETITIONS } from '../data/mock.js';
import { matchRow } from '../components/match-card.js';
import { esc } from '../ui.js';

export default function matchesPage() {
  const state = getState();
  return `
  <div class="page-head">
    <p class="page-kicker">المواعيد والتذاكر</p>
    <h1 class="page-title">المباريات</h1>
    <p class="page-sub">كل المباريات المتاحة في النموذج. الأسعار توضيحية.</p>
  </div>

  <div class="chips" role="group" aria-label="تصفية حسب البطولة">
    ${COMPETITIONS.map((c, i) => `
      <button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-filter="${esc(c.id)}"
        aria-pressed="${i === 0}">${esc(c.name)}</button>`).join('')}
  </div>

  <div class="mlist" id="match-list" aria-live="polite">
    ${state.matches.map(matchRow).join('')}
  </div>`;
}

export function afterMatches(root) {
  const state = getState();
  const list = root.querySelector('#match-list');
  const chips = [...root.querySelectorAll('[data-filter]')];
  if (!list || !chips.length) return;

  const draw = (filter) => {
    const rows = filter === 'all' ? state.matches : state.matches.filter(m => m.competition === filter);
    list.innerHTML = rows.length
      ? rows.map(matchRow).join('')
      : '<p class="empty-line">مفيش مباريات في البطولة دي دلوقتي.</p>';
  };

  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => { c.classList.toggle('is-on', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
    draw(chip.dataset.filter);
  }));
}
