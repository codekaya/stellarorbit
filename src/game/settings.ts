import { fresh } from './progress';
import type { Progress } from './types';
import './screens.css';

export const SECRET_KEY = 'so.secret';
export const MOCK_STATE_KEY = 'so.mock.state';

export interface SettingsContext {
  p: Progress;
  persist: () => void;
  mock: boolean;
  setMotion: (mode: Progress['motion']) => void;
  setMuted: (muted: boolean) => void;
  tap: () => void;
  restart: () => void;   // back to the title with a fresh chain (after reset or forget)
}

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const remove = (...keys: string[]) => { try { keys.forEach(k => localStorage.removeItem(k)); } catch { /* nothing stored */ } };

export function renderSettings(el: HTMLElement, ctx: SettingsContext) {
  const { p } = ctx;
  const box = document.createElement('section');
  box.className = 'sheet panel settings';
  box.setAttribute('aria-labelledby', 'settings-title');
  el.append(box);

  function draw() {
    const secret = read(SECRET_KEY);
    box.innerHTML = `<div class="eyebrow">Stellar Atlas</div><h1 id="settings-title">Settings</h1>
      <div class="setting">
        <div><h2>Sound</h2><p>Soft tones for moves, wins and mistakes.</p></div>
        <button class="switch" role="switch" aria-checked="${!p.muted}" aria-label="Sound"><i></i></button>
      </div>
      <div class="setting">
        <div><h2>Motion</h2><p>Reduce turns off floating, drifting and swinging.</p></div>
        <div class="segmented" role="radiogroup" aria-label="Motion">
          ${(['system', 'reduce', 'full'] as const).map(m => `<button role="radio" data-motion="${m}" aria-checked="${p.motion === m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}
        </div>
      </div>
      <div class="setting stack">
        <div><h2>Browser key</h2><p>Your ${ctx.mock ? 'mock' : 'testnet'} account lives in this browser only. Testnet only: never put real money on this key.</p></div>
        ${secret ? `<div class="key-row"><code class="secret" data-hidden="true">${'•'.repeat(28)}</code>
          <button class="reveal">Reveal</button><button class="copy" hidden>Copy</button></div>`
        : '<p class="muted">No key yet. Two Keys, the first lesson, makes one.</p>'}
      </div>
      <div class="setting stack danger">
        <div><h2>Reset progress</h2><p>Clears stars, times and the lesson in progress. Your key stays.</p></div>
        <div class="confirm" data-action="reset"><button class="ask">Reset progress</button></div>
      </div>
      <div class="setting stack danger">
        <div><h2>Forget browser key</h2><p>Removes the key from this browser. Without a saved copy, that account is gone for good.</p></div>
        <div class="confirm" data-action="forget"><button class="ask" ${secret ? '' : 'disabled'}>Forget key</button></div>
      </div>`;
  }

  function confirm(row: HTMLElement) {
    const action = row.dataset.action!;
    row.innerHTML = `<span role="alert">${action === 'reset' ? 'Reset all progress?' : 'Forget the key for good?'}</span>
      <button class="cancel">Cancel</button><button class="primary yes">${action === 'reset' ? 'Reset' : 'Forget'}</button>`;
    row.querySelector<HTMLButtonElement>('.cancel')!.focus();
  }

  box.addEventListener('click', e => {
    const btn = (e.target as Element).closest('button');
    if (!btn) return;
    ctx.tap();
    if (btn.classList.contains('switch')) {
      p.muted = !p.muted;
      ctx.setMuted(p.muted);
      ctx.persist();
      btn.setAttribute('aria-checked', String(!p.muted));
    }
    if (btn.dataset.motion) {
      p.motion = btn.dataset.motion as Progress['motion'];
      ctx.persist();
      ctx.setMotion(p.motion);
      box.querySelectorAll('[data-motion]').forEach(b => b.setAttribute('aria-checked', String(b === btn)));
    }
    if (btn.classList.contains('reveal')) {
      const code = box.querySelector<HTMLElement>('.secret')!;
      const hidden = code.dataset.hidden === 'true';
      code.textContent = hidden ? read(SECRET_KEY) ?? '' : '•'.repeat(28);
      code.dataset.hidden = String(!hidden);
      btn.textContent = hidden ? 'Hide' : 'Reveal';
      box.querySelector<HTMLButtonElement>('.copy')!.hidden = !hidden;
    }
    if (btn.classList.contains('copy')) {
      void navigator.clipboard?.writeText(read(SECRET_KEY) ?? '').then(() => { btn.textContent = 'Copied'; }, () => { btn.textContent = 'Select and copy'; });
    }
    const row = btn.closest<HTMLElement>('.confirm');
    if (row && btn.classList.contains('ask')) confirm(row);
    if (row && btn.classList.contains('cancel')) { draw(); box.querySelector<HTMLButtonElement>(`[data-action=${row.dataset.action}] .ask`)?.focus(); }
    if (row && btn.classList.contains('yes')) {
      if (row.dataset.action === 'reset') {
        const { muted, motion } = p;
        Object.assign(p, fresh(), { muted, motion });
        delete p.giftLink;   // fresh() has no gift link, so assign would keep the old secret
        remove(MOCK_STATE_KEY);
      } else {
        // The old account's transactions and board times no longer belong to this browser.
        p.resume = null;
        p.txs = {};
        p.submitted = {};
        delete p.giftLink;
        remove(SECRET_KEY, MOCK_STATE_KEY);
      }
      ctx.persist();
      ctx.restart();
    }
  });
  draw();
}
