// The gift link on the c1-gifts proof card, with copy and share.
import { giftShareText, shareButton } from './share';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

export function giftShare(box: HTMLElement, link: string | undefined, mock = false) {
  if (!link) return;
  const block = document.createElement('div');
  block.className = 'gift-link';
  block.innerHTML = `<p class="gift-note">Your gift: 5 XLM. Send this link to one friend only.</p>
    <code>${esc(link)}</code>
    <div class="gift-actions"><button class="primary copy">Copy link</button>
      ${'share' in navigator ? '<button class="share">Share…</button>' : ''}</div>
    <p class="copied" role="status"></p>`;
  box.querySelector('h1')?.after(block);
  // Sharing on X tells people about the game; the gift link itself never goes in the post.
  block.querySelector('.gift-actions')!.append(shareButton(giftShareText(mock)));
  const status = block.querySelector('.copied')!;
  block.querySelector<HTMLButtonElement>('.copy')!.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = 'Copied. Whoever opens it first gets the gift.';
    } catch {
      getSelection()?.selectAllChildren(block.querySelector('code')!);
      status.textContent = 'Select the link above and copy it.';
    }
  };
  const share = block.querySelector<HTMLButtonElement>('.share');
  if (share) share.onclick = () => { void navigator.share({ title: 'A Stellar gift for you', url: link }).catch(() => {}); };
}

// The c1-contracts proof card names the board and time that were submitted.
import { fastestBoard } from './actions';
import type { Progress } from '../game/types';

export function boardNote(box: HTMLElement, p: Progress) {
  const best = fastestBoard(p);
  const note = document.createElement('p');
  note.className = 'gift-note';
  note.textContent = best
    ? `Your best ${(best.ms / 1000).toFixed(1)} s from ${best.title} is now on its Soroban leaderboard.`
    : 'No board time yet. Finish Two Keys or Fuel & Reserve, then send your best from the Dojo.';
  box.querySelector('h1')?.after(note);
}
