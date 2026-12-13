import { esc, money, dayLong, dayShort, clock, dayNumber, monthShort, icon } from '../ui.js';

export function matchCard(match) {
  return `
  <article class="mcard">
    <a class="mcard-link" href="#/matches/${esc(match.id)}" aria-label="${esc(match.home)} ضد ${esc(match.away)}، تفاصيل المباراة">
      <div class="mcard-top">
        <span class="mcard-comp">${esc(match.competitionName)}</span>
        <span class="mcard-date">${dayShort(match.kickoff)} · ${clock(match.kickoff)}</span>
      </div>
      <div class="mcard-teams">
        <span class="team"><i class="team-code">${esc(match.homeCode)}</i>${esc(match.home)}</span>
        <span class="mcard-x" aria-hidden="true">×</span>
        <span class="team"><i class="team-code">${esc(match.awayCode)}</i>${esc(match.away)}</span>
      </div>
      <div class="mcard-foot">
        <span class="mcard-venue">${icon('pin')}${esc(match.venue)}</span>
        <span class="mcard-price">من ${money(match.priceFrom)} ج.م</span>
      </div>
    </a>
  </article>`;
}

export function matchRow(match) {
  return `
  <a class="mrow" href="#/matches/${esc(match.id)}">
    <span class="mrow-date">
      <b>${dayNumber(match.kickoff)}</b>
      <small>${monthShort(match.kickoff)}</small>
    </span>
    <span class="mrow-main">
      <span class="mrow-teams">${esc(match.home)} <em>×</em> ${esc(match.away)}</span>
      <span class="mrow-meta">${esc(match.venue)} · ${clock(match.kickoff)} · ${esc(match.round)}</span>
    </span>
    <span class="mrow-end">
      <span class="mrow-price">من ${money(match.priceFrom)} ج.م</span>
      <span class="mrow-cta">${match.stadium3d ? 'خريطة ٣D' : 'تفاصيل'}</span>
    </span>
  </a>`;
}
