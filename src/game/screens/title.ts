import { h, sprite } from '../../ui/dom';
import { ISLANDS, drawIsland, drawSun } from '../../ui/art';
import type { Screen } from '../app';
import { loop } from '../canvas';
import { hasProgress, totalStars } from '../progress';

export const titleScreen: Screen = (app, root) => {
  root.classList.add('title-screen');
  const orbit = h('div', { class: 'title-orbit' });
  const c = document.createElement('canvas');
  const SZ = 320;
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = SZ * dpr;
  c.height = SZ * dpr;
  const hero = sprite(app.progress.avatar, 4, 'hero');
  orbit.append(c, hero);
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(dpr, dpr);
  const bodies = [
    { look: ISLANDS.fuel, r: 118, d: 22, sp: 0.00028, a: 0.6 },
    { look: ISLANDS.gift, r: 140, d: 18, sp: 0.0002, a: 2.6 },
    { look: ISLANDS.bridge, r: 128, d: 20, sp: 0.00024, a: 4.4 },
  ];
  const stop = loop((_, t) => {
    ctx.clearRect(0, 0, SZ, SZ);
    const cx = SZ / 2, cy = SZ * 0.5;
    ctx.strokeStyle = 'rgba(61,50,86,0.14)';
    ctx.setLineDash([2, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 138, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const pos = bodies.map((b) => {
      const a = b.a + t * b.sp;
      return { b, x: cx + Math.cos(a) * 138, y: cy + 10 + Math.sin(a) * 52, front: Math.sin(a) > 0 };
    });
    for (const p of pos) if (!p.front) drawIsland(ctx, p.x, p.y - 8, p.b.d, p.b.look, { t, prop: false });
    drawSun(ctx, SZ * 0.78, SZ * 0.16, 16, t);
    const bob = Math.sin(t / 900) * 4;
    drawIsland(ctx, cx, cy + bob, 84, ISLANDS.birth, { t, prop: false, depth: 0.9 });
    hero.style.transform = `translate(-50%, calc(-100% + ${bob}px))`;
    for (const p of pos) if (p.front) drawIsland(ctx, p.x, p.y - 8, p.b.d, p.b.look, { t, prop: false });
  });

  const returning = hasProgress(app.progress);
  const play = h('button', { class: 'btn big', 'data-test': 'play', text: returning ? 'Continue' : 'Play' });
  play.addEventListener('click', () => {
    app.sfx.unlock();
    app.sfx.select();
    app.sky.warp();
    app.go(returning ? { name: 'map' } : { name: 'avatar', next: { name: 'map' } });
  });
  const heroBtn = h('button', { class: 'btn ghost', text: 'Choose hero', 'data-test': 'choose-hero' });
  heroBtn.addEventListener('click', () => { app.sfx.unlock(); app.sfx.tap(); app.go({ name: 'avatar' }); });

  root.append(
    h('div', { style: { alignSelf: 'stretch', display: 'flex', justifyContent: 'flex-end' } }, app.controls()),
    h('h1', { class: 'logo' }, 'Stellar', h('br'), h('span', { class: 'o', text: 'Orbit' }), h('small', { text: 'a tiny trip through Stellar' })),
    orbit,
    h('div', { class: 'title-actions' },
      play,
      returning ? heroBtn : null,
      h('p', { class: 'footnote', text: returning ? `${totalStars(app.progress)} stars collected · real Stellar testnet` : 'Real Stellar testnet transactions. No wallet, no sign-up.' }),
      app.chainName === 'mock' ? h('p', { class: 'footnote', text: 'demo mode · simulated chain' }) : null,
    ),
  );
  play.focus();
  return stop;
};
