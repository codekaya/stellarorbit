import { h, reducedMotion, sprite } from '../../ui/dom';
import { ISLANDS, islandCanvas, drawSun } from '../../ui/art';
import { starsRow } from '../../ui/widgets';
import type { Route, Screen } from '../app';
import { loop } from '../canvas';
import { PLANET_DEFS } from '../planets';
import { chapter2Unlocked, currentStop, isDone, isUnlocked, PLANETS, totalStars, type StopId } from '../progress';
import { topBar } from '../topbar';
import { YEAR_2026 } from '../../content/year2026';

interface Body { key: StopId | 'y2026'; ring: number; a0: number; el: HTMLButtonElement }

export const mapScreen: Screen = (app, root) => {
  root.classList.add('map-screen');
  const wrap = h('div', { class: 'map-wrap' });
  const sky = h('div', { class: 'map-sky' });
  const orbits = document.createElement('canvas');
  orbits.className = 'orbits';
  sky.append(orbits);
  wrap.append(sky);
  const p = app.progress;
  const cur = currentStop(p);
  const big = innerWidth >= 700 && innerHeight >= 600;

  const sun = document.createElement('canvas');
  {
    const S = big ? 110 : 80, dpr = Math.min(2, devicePixelRatio || 1);
    sun.width = S * dpr;
    sun.height = S * dpr;
    sun.style.width = sun.style.height = `${S}px`;
    sun.style.position = 'absolute';
    const sc = sun.getContext('2d') as CanvasRenderingContext2D;
    sc.scale(dpr, dpr);
    drawSun(sc, S / 2, S / 2, S * 0.2);
  }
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
    const look = ISLANDS[isY ? 'y2026' : key];
    const isCur = !isY && key === cur;
    const el = h('button', {
      class: `planet-btn ${unlocked ? '' : 'locked'} ${isCur ? 'current' : ''}`,
      'data-test': `planet-${key}`,
      'aria-label': `${name}${unlocked ? '' : ' (locked)'}`,
    }) as HTMLButtonElement;
    el.append(islandCanvas(look, (key === 'dojo' || isY ? 62 : 56) * (big ? 1.35 : 1)));
    el.append(h('span', { class: `label ${isCur ? 'cur' : ''}`, text: `${n} ${name.toUpperCase()}` }));
    if (!isY && key !== 'dojo') el.append(starsRow(p.stars[key] ?? 0));
    else if (isY) {
      const got = YEAR_2026.filter((m) => isDone(p, m.id)).length;
      el.append(h('span', { class: 'footnote', text: unlocked ? `${got}/${YEAR_2026.length}` : 'after 5' }));
    }
    if (isCur) el.append(h('span', { class: 'here' }, sprite(p.avatar, big ? 3 : 2)));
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
  const got = totalStars(p), max = PLANETS.length * 3 + YEAR_2026.length;
  const circ = 2 * Math.PI * 22;
  const ring = h('div', { class: 'ring', title: 'Stars collected', html: `<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke="rgba(61,50,86,.1)" stroke-width="6"/><circle cx="26" cy="26" r="22" fill="none" stroke="#ffc94d" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - got / max)}"/></svg>` }, h('span', { text: String(got) }));
  const hint = h('div', { class: 'map-hint' },
    h('div', { class: 'panel' }, ring, curDef
      ? h('span', { class: 'goal-text' }, h('span', { class: 'kicker', text: `Planet ${curDef.n} of 5`, style: { marginBottom: '0' } }), `${curDef.name}: ${curDef.topic}`)
      : h('span', { class: 'goal-text' }, h('span', { class: 'kicker', text: 'Chapter 1 cleared', style: { marginBottom: '0' } }), 'Dojo or 2026 on Stellar')),
    goBtn,
  );
  wrap.append(hint);
  root.append(topBar(app, 'Orbit map', () => app.go({ name: 'title' })), wrap);

  let W = 0, H = 0;
  const radii = [0.4, 0.7, 0.98];
  const layout = () => {
    const r = sky.getBoundingClientRect();
    W = r.width;
    H = r.height;
    const dpr = Math.min(2, devicePixelRatio || 1);
    orbits.width = Math.ceil(W * dpr);
    orbits.height = Math.ceil(H * dpr);
    orbits.style.width = `${W}px`;
    orbits.style.height = `${H}px`;
    orbits.style.left = '0';
    orbits.style.top = '0';
    const ctx = orbits.getContext('2d') as CanvasRenderingContext2D;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const { cx, cy, rx, ry } = geom();
    ctx.strokeStyle = 'rgba(61,50,86,0.13)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 7]);
    ctx.lineCap = 'round';
    for (const k of radii) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * k, ry * k, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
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
