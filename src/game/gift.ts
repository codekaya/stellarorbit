import { ChainError, type Chain } from '../chain/types';
import './screens.css';

export interface GiftContext {
  fragment: string;          // '#gift=S…', already removed from the address bar
  getChain: () => Promise<Chain>;
  mock: boolean;
  signal: AbortSignal;
  sfx: (s: 'tap' | 'win' | 'loss') => void;
  start: () => void;         // Start your journey → galaxy
}

const parcel = `<svg class="parcel" viewBox="0 0 140 140" aria-hidden="true">
  <ellipse cx="70" cy="122" rx="46" ry="9" fill="#a45b67" opacity=".2"/>
  <path d="M24 56L70 78V124L24 102Z" fill="#f2a65a"/><path d="M116 56L70 78V124L116 102Z" fill="#d9864a"/>
  <path d="M24 56L70 34L116 56L70 78Z" fill="#ffc98a"/>
  <path d="M47 45L93 67V113" fill="none" stroke="#e0685a" stroke-width="9"/><path d="M93 45L47 67V113" fill="none" stroke="#c4525a" stroke-width="9" opacity=".85"/>
  <path d="M70 46Q50 20 44 36Q42 48 70 46Q98 48 96 36Q90 20 70 46Z" fill="#e0685a"/>
  <circle cx="70" cy="45" r="6" fill="#ffd36e"/>
</svg>`;

const failures: Record<string, [string, string]> = {
  gift_claimed: ['Already opened', 'Someone opened this parcel before you. Your journey starts anyway, and Friendbot will give you your own test XLM.'],
  gift_invalid: ['The seal is broken', 'This gift link is incomplete or damaged. Your journey starts anyway, with your own test XLM from Friendbot.'],
};

export function renderGift(el: HTMLElement, ctx: GiftContext) {
  const box = document.createElement('section');
  box.className = 'sheet panel gift';
  box.setAttribute('aria-live', 'polite');
  el.append(box);
  const startButton = (primary = true) => `<button class="${primary ? 'primary ' : ''}start">Start your journey</button>`;

  function intro(error?: string) {
    box.innerHTML = `${parcel}<div class="eyebrow">A parcel for you</div><h1>Someone sent you test XLM</h1>
      <p>A friend sealed some test XLM inside this link. Open it and the XLM lands in a new Stellar account that lives in this browser.</p>
      ${error ? `<p role="alert"><b>${error}</b></p>` : ''}
      <button class="primary open">${error ? 'Try again' : 'Open the parcel'}</button>${error ? startButton(false) : ''}`;
    box.querySelector<HTMLButtonElement>('.open')!.focus({ preventScroll: true });
  }

  async function open(btn: HTMLButtonElement) {
    btn.disabled = true;
    btn.textContent = 'Opening…';
    try {
      const chain = await ctx.getChain();
      await chain.ensureAccount();
      const tx = await chain.claimGift(ctx.fragment);
      if (ctx.signal.aborted) return;
      ctx.sfx('win');
      box.innerHTML = `${parcel}<div class="eyebrow">${ctx.mock ? 'Mock' : 'Testnet'} · Transaction</div><h1>The parcel is yours</h1>
        <code>${tx.hash}</code>
        <a class="explorer" href="${tx.explorerUrl}" target="_blank" rel="noopener noreferrer">View on stellar.expert ↗</a>
        <p>The XLM moved from the link into your own account. Next: learn what just happened, one island at a time.</p>${startButton()}`;
    } catch (e) {
      if (ctx.signal.aborted) return;
      ctx.sfx('loss');
      const kind = e instanceof ChainError ? e.kind : 'network';
      const known = failures[kind];
      if (!known) return intro('The parcel could not reach you. Check your connection and try again.');
      box.innerHTML = `${parcel}<div class="eyebrow">A parcel for you</div><h1>${known[0]}</h1><p>${known[1]}</p>${startButton()}`;
    }
    box.querySelector<HTMLButtonElement>('.start')?.focus({ preventScroll: true });
  }

  box.addEventListener('click', e => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!btn) return;
    ctx.sfx('tap');
    if (btn.classList.contains('open')) void open(btn);
    if (btn.classList.contains('start')) ctx.start();
  });
  intro();
}
