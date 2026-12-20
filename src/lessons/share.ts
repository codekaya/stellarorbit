// "Share on X": a plain web intent link. Only the lesson's name and the game's own
// address go out: never a key, an address, a hash or a gift link.
import type { Lesson } from '../game/types';

/** The game's public address: origin plus the build base, no query and no hash. */
export const gameUrl = (origin = location.origin, base = import.meta.env.BASE_URL) => origin + base;

export function shareText(lesson: Pick<Lesson, 'title'>, sentTx: boolean) {
  return sentTx
    ? `I just finished ${lesson.title} in Stellar Atlas and sent a real transaction on Stellar testnet. Learn Stellar by playing:`
    : `I just finished ${lesson.title} in Stellar Atlas. Learn Stellar by playing:`;
}

export const giftShareText = (mock = false) => mock
  ? 'I just sealed a gift in Stellar Atlas. Learn Stellar by playing:'
  : 'I just sealed a Stellar testnet gift in Stellar Atlas. Learn Stellar by playing:';

export function intentUrl(text: string, url = gameUrl()) {
  return 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text, url }).toString();
}

/** The button, opening X in a new tab. */
export function shareButton(text: string, url = gameUrl()) {
  const a = document.createElement('a');
  a.className = 'share-x';
  a.href = intentUrl(text, url);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8Zm-1.1 16.2h1.7L7.4 4.7H5.6Z"/></svg>Share on X';
  return a;
}
