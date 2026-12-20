import { h, reducedMotion, sprite } from '../../ui/dom';
import { LOOKS, planetCanvas } from '../../ui/pixelart';
import { starsRow } from '../../ui/widgets';
import type { Route, Screen } from '../app';
import { loop } from '../canvas';
import { PLANET_DEFS } from '../planets';
import { chapter2Unlocked, currentStop, isDone, isUnlocked, PLANETS, type StopId } from '../progress';
import { topBar } from '../topbar';
import { YEAR_2026 } from '../../content/year2026';

interface Body { key: StopId | 'y2026'; ring: number; a0: number; el: HTMLButtonElement }

export const mapScreen: Screen = (app, root) => {
  root.classList.add('map-screen');
  const wrap = h('div', { class: 'map-wrap' });
  const sky = h('div', { class: 'map-sky' });
  const orbits = document.createElement('canvas');
  orbits.className = 'orbits pixel';
  sky.append(orbits);
  wrap.append(sky);
  const p = app.progress;
  const cur = currentStop(p);
  const big = innerWidth >= 700 && innerHeight >= 600;
  const scale = big ? 3 : 2;

  const sun = planetCanvas(LOOKS.sun, 26, scale);
  sun.style.position = 'absolute';
  sun.style.animation = 'pulse 2.4s steps(4) infinite';
  sky.append(sun);

  const bodies: Body[] = [];
  const stops: [StopId | 'y2026', number, number][] = [
    ['birth', 0, 3.6], ['fuel', 0, 0.5],
    ['trust', 1, 2.3], ['bridge', 1, 4.4], ['gift', 1, 0.2],
    ['dojo', 2, 1.3], ['y2026', 2, 4.4],
  ];
  for (const [key, ring, a0] of stops) {
    const isY = key === 'y2026';
    const unlocked = isY ? chapter2Unlocked(p) : isUnlocked(p, key);
    const name = isY ? '2026' : key === 'dojo' ? 'Dojo' : PLANET_DEFS[key].name;
    const n = isY ? '' : key === 'dojo' ? '6' : String(PLANET_DEFS[key].n);
    const look = LOOKS[isY ? 'y2026' : key];
    const isCur = !isY && key === cur;
    const el = h('button', {
      class: `planet-btn ${unlocked ? '' : 'locked'} ${isCur ? 'current' : ''}`,
      'data-test': `planet-${key}`,
      'aria-label': `${name}${unlocked ? '' : ' (locked)'}`,
    }) as HTMLButtonElement;
    el.append(planetCanvas(look, key === 'dojo' || isY ? 22 : 20, scale));
    el.append(h('span', { class: `label ${isCur ? 'cur' : ''}`, text: `${n} ${name.toUpperCase()}` }));
    if (!isY && key !== 'dojo') el.append(starsRow(p.stars[key] ?? 0));
    else if (isY) {
      const got = YEAR_2026.filter((m) => isDone(p, m.id)).length;
      el.append(h('span', { class: 'footnote', text: unlocked ? `${got}/${YEAR_2026.length}` : 'after 5' }));
    }
    if (isCur) el.append(h('span', { class: 'here' }, sprite(p.avatar, 2)));
    el.addEventListener('click', () => {
      if (!unlocked) {
        app.sfx.fail();
        app.toast(isY ? 'Clear all five planets to open 2026 on Stellar' : 'Finish the planet before this one first');
        return;
      }
      app.sfx.select();
      app.sky.warp();
      const route: Route = isY ? { name: 'year' } : key === 'dojo' ? { name: 'dojo' } : { name: 'planet', id: key };
      app.go(route);
    });
    sky.append(el);
    bodies.push({ key, ring, a0, el });
  }

  // next-step hint: one clear action
  const curDef = cur === 'dojo' ? null : PLANET_DEFS[cur];
  const goBtn = h('button', { class: 'btn big', 'data-test': 'map-go', text: curDef ? `Fly to ${curDef.name}` : PLANETS.every((id) => isDone(p, id)) ? 'Enter the Dojo' : 'Play' });
  goBtn.addEventListener('click', () => { app.sfx.select(); app.sky.warp(); app.go(curDef ? { name: 'planet', id: curDef.id } : { name: 'dojo' }); });
  const hint = h('div', { class: 'map-hint' },
    h('div', { class: 'panel' }, curDef
      ? h('span', {}, h('span', { class: 'kicker', text: `PLANET ${curDef.n} OF 5` }), `${curDef.name}: ${curDef.topic}`)
      : h('span', {}, h('span', { class: 'kicker', text: 'CHAPTER 1 CLEARED' }), 'Visit the Dojo or explore 2026 on Stellar')),
    goBtn,
  );
  wrap.append(hint);
  root.append(topBar(app, 'ORBIT MAP', () => app.go({ name: 'title' })), wrap);

  let W = 0, H = 0;
  const radii = [0.4, 0.7, 0.98];
  const layout = () => {
    const r = sky.getBoundingClientRect();
    W = r.width;
    H = r.height;
    const s = 2;
    orbits.width = Math.ceil(W / s);
    orbits.height = Math.ceil(H / s);
    orbits.style.width = `${orbits.width * s}px`;
    orbits.style.height = `${orbits.height * s}px`;
    orbits.style.left = '0';
    orbits.style.top = '0';
    const ctx = orbits.getContext('2d') as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, orbits.width, orbits.height);
    const { cx, cy, rx, ry } = geom();
    for (const k of radii) {
      const steps = Math.round(k * 160);
      for (let i = 0; i < steps; i++) {
        if (i % 2) continue;
        const a = (i / steps) * Math.PI * 2;
        ctx.fillStyle = 'rgba(59,42,79,0.28)';
        ctx.fillRect(Math.round((cx + Math.cos(a) * rx * k) / s), Math.round((cy + Math.sin(a) * ry * k) / s), 1, 1);
      }
    }
    sun.style.left = `${cx - sun.offsetWidth / 2}px`;
    sun.style.top = `${cy - sun.offsetHeight / 2}px`;
  };
  const geom = () => {
    const hintH = hint.getBoundingClientRect().height + 20;
    const cy = (H - hintH) / 2 + 10;
    return { cx: W / 2, cy, rx: W / 2 - (big ? 70 : 44), ry: Math.max(60, (H - hintH) / 2 - 34) };
  };
  const ro = new ResizeObserver(layout);
  ro.observe(sky);
  layout();
  const still = reducedMotion();
  const speeds = [0.00005, 0.00003, 0.00002];
  const stop = loop((_, t) => {
    const { cx, cy, rx, ry } = geom();
    for (const b of bodies) {
      const a = b.a0 + (still ? 0 : t * speeds[b.ring]);
      const k = radii[b.ring];
      b.el.style.transform = `translate(${Math.round(cx + Math.cos(a) * rx * k)}px, ${Math.round(cy + Math.sin(a) * ry * k)}px) translate(-50%, -50%)`;
      b.el.style.zIndex = String(3 + Math.round(Math.sin(a) * 2 + 2));
    }
  });
  goBtn.focus();
  return () => { stop(); ro.disconnect(); };
};
