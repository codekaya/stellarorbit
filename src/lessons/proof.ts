import type { Chain } from '../chain/types';
import type { Lesson, Resume } from '../game/types';

const ledgerUrl = 'https://stellar.expert/explorer/testnet/ledger/';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

// Full, readable titles for the docs pages the lessons cite.
const DOC_TITLES: Record<string, string> = {
  'lumens': 'Lumens and reserves',
  'fees-resource-limits-metering': 'Fees and surge pricing',
  'networks': 'Networks and Friendbot',
  'assets': 'Assets and trustlines',
  'liquidity-on-stellar-sdex-liquidity-pools': 'SDEX and liquidity pools',
  'list-of-operations': 'List of operations',
  'stellar-consensus-protocol': 'Stellar Consensus Protocol',
  'anchors': 'Anchors',
  'software-versions': 'Software versions',
};

export function sourceLabel(url: string) {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  const parts = pathname.split('/').filter(Boolean);
  if (host === 'developers.stellar.org') {
    let slug = parts.pop() ?? '';
    if (slug === 'overview') slug = parts.pop() ?? slug;
    const words = slug.split('-').join(' ');
    return 'Stellar docs: ' + (DOC_TITLES[slug] ?? words.charAt(0).toUpperCase() + words.slice(1));
  }
  if (host === 'stellar.org') return 'Stellar blog';
  if (host === 'github.com' && url.includes('stellar-docs')) return 'Stellar docs change';
  return host;
}

/** Every source of the lesson, de-duplicated labels numbered. */
export function sourceLinks(urls: string[]) {
  const seen = new Map<string, number>();
  return urls.map(url => {
    const label = sourceLabel(url);
    const n = (seen.get(label) ?? 0) + 1;
    seen.set(label, n);
    const text = urls.filter(u => sourceLabel(u) === label).length > 1 ? `${label} ${n}` : label;
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
  }).join('');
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
  // A contracts run that sent no score has nothing to say about checks on it.
  const proof = lesson.chainAction === 'submitScore' && !r.tx
    ? 'A Soroban contract checks every score it is sent before it keeps one.' : lesson.proof;
  box.innerHTML = `<div class="eyebrow">${kicker}</div><h1>${title}</h1>${body}<p>${proof}</p>
    <div class="sources" role="group" aria-label="Sources">${sourceLinks(lesson.sources)}</div>`;
}
