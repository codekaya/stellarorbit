import type { Chain } from '../chain/types';
import type { Lesson, Resume } from '../game/types';

const ledgerUrl = 'https://stellar.expert/explorer/testnet/ledger/';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function sourceLabel(url: string) {
  return url.includes('developers.stellar.org') ? 'Stellar docs' : 'Source';
}

// One card for every lesson: a tx hash, caught ledgers, or the player's address.
export function proofCard(box: HTMLElement, lesson: Lesson, r: Resume, chain: Chain, mock: boolean) {
  const net = mock ? 'Mock' : 'Testnet';
  let kicker: string, title: string, body: string;
  const ledgers = r.result?.ledgers ?? [];
  if (r.tx) {
    kicker = `${net} · Transaction`;
    title = 'Written to the ledger';
    body = `<code>${esc(r.tx.hash)}</code>
      <a class="explorer" href="${esc(r.tx.explorerUrl)}" target="_blank" rel="noopener noreferrer">View on stellar.expert ↗</a>`;
  } else if (ledgers.length) {
    kicker = `${net} · Ledgers${mock ? ' (mock)' : ''}`;
    title = 'Pages you caught';
    body = `<ul class="ledgers">${ledgers.map(n => mock
      ? `<li>#${n.toLocaleString('en-US')}</li>`
      : `<li><a href="${ledgerUrl}${n}" target="_blank" rel="noopener noreferrer">#${n.toLocaleString('en-US')}</a></li>`).join('')}</ul>`;
  } else if (lesson.chainAction === 'ensureAccount') {
    kicker = `${net} · Public key`;
    title = 'Your Stellar address';
    body = `<code>${esc(chain.publicKey() ?? '')}</code>`;
  } else {
    kicker = 'Fact card';
    title = lesson.title;
    body = '';
  }
  box.innerHTML = `<div class="eyebrow">${kicker}</div><h1>${title}</h1>${body}<p>${lesson.proof}</p>
    <a href="${esc(lesson.sources[0])}" target="_blank" rel="noopener noreferrer">${sourceLabel(lesson.sources[0])} ↗</a>`;
}
