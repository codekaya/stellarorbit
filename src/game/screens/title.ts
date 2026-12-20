import { h, sprite } from '../../ui/dom';
import { LOOKS, drawPlanet } from '../../ui/pixelart';
import type { Screen } from '../app';
import { loop } from '../canvas';
import { hasProgress, totalStars } from '../progress';

export const titleScreen: Screen = (app, root) => {
  root.classList.add('title-screen');
  const orbit = h('div', { class: 'title-orbit' });
  const c = document.createElement('canvas');
  c.className = 'pixel';
  c.width = 160;
  c.height = 160;
  orbit.append(c, sprite(app.progress.avatar, 4));
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  const bodies = [
    { look: LOOKS.birth, r: 38, d: 12, sp: 0.0011, a: 0.5 },
    { look: LOOKS.bridge, r: 56, d: 16, sp: 0.0007, a: 2.4 },
    { look: LOOKS.gift, r: 72, d: 14, sp: 0.0005, a: 4.2 },
  ];
  const stop = loop((_, t) => {
    ctx.clearRect(0, 0, 160, 160);
    // orbit rings (dotted)
    for (const b of bodies) {
      ctx.fillStyle = 'rgba(59,42,79,0.25)';
      for (let i = 0; i < 90; i += 2) {
        const a = (i / 90) * Math.PI * 2;
        ctx.fillRect(Math.round(80 + Math.cos(a) * b.r), Math.round(80 + Math.sin(a) * b.r * 0.42), 1, 1);
      }
    }
    // sun with a soft pulse
    const pr = 13 + Math.round(Math.sin(t / 400));
    ctx.fillStyle = 'rgba(255,182,39,0.25)';
    ctx.beginPath();
    ctx.arc(80, 80, pr + 6, 0, Math.PI * 2);
    ctx.fill();
    const behind: typeof bodies = [], front: typeof bodies = [];
    for (const b of bodies) (Math.sin(b.a + t * b.sp) < 0 ? behind : front).push(b);
    const draw = (b: (typeof bodies)[number]) => {
      const a = b.a + t * b.sp;
      drawPlanet(ctx, Math.round(80 + Math.cos(a) * b.r), Math.round(80 + Math.sin(a) * b.r * 0.42), b.d, b.look, t / 2000);
    };
    behind.forEach(draw);
    drawPlanet(ctx, 80, 80, 26, LOOKS.sun);
    front.forEach(draw);
  });

  const returning = hasProgress(app.progress);
  const play = h('button', { class: 'btn big', 'data-test': 'play', text: returning ? 'Continue' : 'Play' });
  play.addEventListener('click', () => {
    app.sfx.unlock();
    app.sfx.select();
    app.sky.warp();
    app.go(returning ? { name: 'map' } : { name: 'avatar', next: { name: 'map' } });
  });
  const hero = h('button', { class: 'btn ghost', text: 'Choose hero', 'data-test': 'choose-hero' });
  hero.addEventListener('click', () => { app.sfx.unlock(); app.sfx.tap(); app.go({ name: 'avatar' }); });

  root.append(
    h('div', { style: { alignSelf: 'stretch', display: 'flex', justifyContent: 'flex-end' } }, app.controls()),
    h('h1', { class: 'logo' }, 'STELLAR', h('br'), 'ORBIT', h('small', { text: 'a tiny trip through Stellar' })),
    orbit,
    h('div', { class: 'title-actions' },
      play,
      returning ? hero : null,
      h('p', { class: 'footnote', text: returning ? `${totalStars(app.progress)} stars collected · real Stellar testnet` : 'Real Stellar testnet transactions. No wallet, no sign-up.' }),
      app.chainName === 'mock' ? h('p', { class: 'footnote', text: 'demo mode · simulated chain' }) : null,
    ),
  );
  play.focus();
  return stop;
};
