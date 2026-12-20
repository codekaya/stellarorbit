import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { gameUrl, giftShareText, intentUrl, shareText } from './share';

const lesson = { title: 'Fuel & Reserve' };
const decode = (url: string) => Object.fromEntries(new URL(url).searchParams);

describe('Share on X', () => {
  it('links the game only: no hash, no query, never a gift link or key', () => {
    expect(gameUrl('https://codekaya.github.io', '/stellarorbit/')).toBe('https://codekaya.github.io/stellarorbit/');
    const url = intentUrl(giftShareText(), gameUrl('https://codekaya.github.io', '/stellarorbit/'));
    expect(url.startsWith('https://twitter.com/intent/tweet?')).toBe(true);
    const { text, url: link } = decode(url);
    expect(link).toBe('https://codekaya.github.io/stellarorbit/');
    for (const part of [text, link]) {
      expect(part).not.toMatch(/#|gift=|\bS[A-Z2-7]{55}\b|\bG[A-Z2-7]{55}\b|[0-9a-f]{64}/);
    }
  });

  it('claims a real testnet transaction only when one was sent', () => {
    expect(shareText(lesson, true)).toBe('I just finished Fuel & Reserve in Stellar Atlas and sent a real transaction on Stellar testnet. Learn Stellar by playing:');
    expect(giftShareText(true)).not.toContain('testnet');
    expect(shareText(lesson, false)).toBe('I just finished Fuel & Reserve in Stellar Atlas. Learn Stellar by playing:');
    expect(decode(intentUrl(shareText(lesson, false), 'https://x.test/')).text).toContain('Fuel & Reserve');
  });

  it('the page has Open Graph and Twitter card tags with a 1200x630 image', () => {
    const html = readFileSync('index.html', 'utf8');
    for (const tag of ['og:title" content="Stellar Atlas', 'og:image" content="https://codekaya.github.io/stellarorbit/og.png',
      'og:image:width" content="1200', 'og:image:height" content="630', 'twitter:card" content="summary_large_image']) {
      expect(html).toContain(tag);
    }
    // An icon in the page itself: no request to /favicon.ico, which 404s on GitHub Pages.
    expect(html).toMatch(/<link rel="icon" href="data:image\/svg\+xml,/);
    const png = readFileSync('public/og.png');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
