// "How to play" art for every Chapter 1 game: tiny isometric dioramas made of the
// same pieces as the 3D world (floating island slab with pastel bands, towers with
// dark roofs, the wanderer), lit the same way (light top, mid left, dark right).
// One short line per step. Animations are the shared .how-* classes in coach.css.
import type { Step } from './coach';

// Chapter 1 palette (chapters.ts ch1): roof, accent and the island bands.
const ROOF = '#2f4052', GOLD = '#ffc96d', GOLD_D = '#e9a743', TEAL = '#4f948b', INK = '#33475b';
const CORAL: Tone = ['#f7a28f', '#ef7f6c', '#d86a5c'];
const MINT: Tone = ['#a9d8cc', '#7fbcaf', '#5e9e92'];
const CREAM: Tone = ['#fff3e4', '#f5d9c2', '#e6bea3'];
const LILAC: Tone = ['#d9cdf0', '#b9a8df', '#9d89c9'];
const STONE: Tone = ['#ece3dc', '#d3c6bc', '#b9aba1'];
const GOLDBOX: Tone = ['#ffe08f', GOLD, GOLD_D];
type Tone = [top: string, left: string, right: string];

const CX = 80, CY = 54;
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Plane (u, v) and height z to screen, true isometric. */
const P = (u: number, v: number, z = 0) => `${r1(CX + .866 * (u - v))},${r1(CY + .5 * (u + v) - z)}`;
const XY = (u: number, v: number, z = 0) => P(u, v, z).split(',').map(Number) as [number, number];
const poly = (pts: string[], fill: string, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
/** Draw in the ground plane at (u, v, z): circles and lines come out as isometric ellipses. */
const flat = (u: number, v: number, z: number, body: string) =>
  `<g transform="translate(${P(u, v, z).replace(',', ' ')}) matrix(.866 .5 -.866 .5 0 0)">${body}</g>`;

function box(u: number, v: number, w: number, d: number, h: number, [top, left, right]: Tone, z = 0) {
  const u0 = u - w / 2, u1 = u + w / 2, v0 = v - d / 2, v1 = v + d / 2, t = z + h;
  return poly([P(u0, v1, z), P(u1, v1, z), P(u1, v1, t), P(u0, v1, t)], left)
    + poly([P(u1, v0, z), P(u1, v1, z), P(u1, v1, t), P(u1, v0, t)], right)
    + poly([P(u0, v0, t), P(u1, v0, t), P(u1, v1, t), P(u0, v1, t)], top);
}

/** The floating island every diorama stands on: top at z = 0, three pastel bands, rock keel. */
function island(s = 34, body = '', top = '#fde7d8', zoom = 1.5) {
  const bands = [['#f8d8c2', '#ecc0ab'], ['#f0b3a3', '#df9a8d'], ['#e59a92', '#cf7f7c']];
  const h = 15, band = h / 3;
  let sides = '';
  bands.forEach(([l, r], i) => {
    const z0 = -band * (i + 1), z1 = -band * i;
    sides += poly([P(-s, s, z0), P(s, s, z0), P(s, s, z1), P(-s, s, z1)], l)
      + poly([P(s, -s, z0), P(s, s, z0), P(s, s, z1), P(s, -s, z1)], r);
  });
  const [lx, ly] = XY(-s, s, -h), [mx, my] = XY(s, s, -h), [rx, ry] = XY(s, -s, -h);
  const keel = `<polygon points="${lx},${ly} ${mx},${my} ${mx},${my + 12}" fill="#c98c8c"/>`
    + `<polygon points="${mx},${my} ${rx},${ry} ${mx},${my + 12}" fill="#a96f78"/>`;
  // Pieces are drawn larger than the slab, as in a diorama: they must read at thumbnail size.
  return keel + sides + poly([P(-s, -s), P(s, -s), P(s, s), P(-s, s)], top)
    + `<g transform="translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})">${body}</g>`;
}

/** A tower with a dark pyramid roof, like the ones on the chapter islands. */
function tower(u: number, v: number, h: number, wall: Tone = CORAL, roof = ROOF, w = 10) {
  const a = w / 2, [px, py] = XY(u, v, h + w * 1.5);
  return box(u, v, w, w, h, wall)
    + `<polygon points="${P(u - a, v + a, h)} ${P(u + a, v + a, h)} ${px},${py}" fill="${roof}"/>`
    + `<polygon points="${P(u + a, v + a, h)} ${P(u + a, v - a, h)} ${px},${py}" fill="#1f2c3a"/>`;
}

/** The wanderer: cone body, round head, hat. No face. */
function wanderer(u: number, v: number, z = 0, coat = '#e0685a') {
  const [x, y] = XY(u, v, z);
  return `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" fill="#8c4a52" opacity=".18"/>
    <path d="M${x - 4.2} ${y}L${x} ${y - 13}L${x + 4.2} ${y}Z" fill="${coat}"/><path d="M${x} ${y - 13}L${x + 4.2} ${y}H${x}Z" fill="#000" opacity=".12"/>
    <circle cx="${x}" cy="${y - 15}" r="3.3" fill="#f6c3a4"/><path d="M${x} ${y - 18.3}a3.3 3.3 0 0 1 0 6.6Z" fill="#000" opacity=".1"/>
    <ellipse cx="${x}" cy="${y - 17.4}" rx="4.6" ry="1.4" fill="${ROOF}"/><path d="M${x - 2.4} ${y - 17.6}L${x} ${y - 22}L${x + 2.4} ${y - 17.6}Z" fill="${ROOF}"/>`;
}

const tile = (u: number, v: number, s: number, fill: string, extra = '') =>
  poly([P(u - s, v - s, .2), P(u + s, v - s, .2), P(u + s, v + s, .2), P(u - s, v + s, .2)], fill, extra);
const svg = (body: string) => `<svg viewBox="0 0 160 120">${body}</svg>`;
const g = (cls: string, body: string) => `<g class="${cls}">${body}</g>`;
const key = (x: number, y: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="${fill}" stroke-width="2.4"/><path d="M${x + 3.4} ${y}h8v3.4M${x + 8} ${y}v2.6" fill="none" stroke="${fill}" stroke-width="2.4" stroke-linecap="round"/>`;

// Inside island() pieces are zoomed 1.5x, so plane positions stay within about ±22.

// --- Two Keys (donen-yol): rings that turn, one gold walkway, two keys.
const rings = (gold: string) => flat(3, 0, 0, `<circle r="18" fill="none" stroke="#f3cdb5" stroke-width="5.5"/>
  <circle r="9" fill="none" stroke="#f3cdb5" stroke-width="5.5"/>${gold}`);
const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${r1(r * Math.cos(a * Math.PI / 180))} ${r1(r * Math.sin(a * Math.PI / 180))}`;
  return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
};
const twoKeys: Step[] = [
  { art: svg(island(36, rings(`<g class="how-turn"><path d="${arc(18, -35, 35)}" stroke="${GOLD}" stroke-width="5.5" fill="none"/></g>
      <path d="${arc(9, 60, 130)}" stroke="${GOLD}" stroke-width="5.5" fill="none"/>`) + wanderer(-18, 12))),
    text: 'Turn the rings' },
  { art: svg(island(36, flat(0, 0, 0, `<path class="how-draw" pathLength="1" d="M-18 0H16" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>`)
      + box(20, -4, 3, 3, 12, CREAM) + box(20, 4, 3, 3, 12, CREAM) + box(20, 0, 4, 11, 2.5, CORAL, 12)
      + wanderer(-18, 0))),
    text: 'Join one gold path' },
  { art: svg(island(36, box(-12, 8, 2.5, 2.5, 20, STONE)
      + box(10, -8, 13, 10, 7, CORAL) + box(10, -8, 13, 10, 1.6, [ROOF, '#26343f', '#1b2631'], 7)
      + `<g class="how-drop">${key(XY(-12, 8, 15)[0] + 2, XY(-12, 8, 15)[1], GOLD)}</g>`
      + `<g class="how-down">${key(XY(10, -8, 22)[0] - 6, XY(10, -8, 22)[1], INK)}</g>`)),
    text: 'Hang G, lock S away' },
];

// --- Fuel & Reserve (rezerv-butce): the lantern tube and items on the island.
/** Glass tube: gold balance, dashed minimum line on its front faces. */
function tube(fill: string, line: string, gold = 20, at = 13) {
  const u = -12, v = 8, w = 9, h = 28, a = w / 2;
  const glass = box(u, v, w, w, h, ['#fffaf2', '#fff1e4cc', '#f6e2d2cc']);
  const rim = box(u, v, w + 1.4, w + 1.4, 2, [ROOF, '#26343f', '#1b2631'], h);
  const goldBox = `<g class="${fill}">${box(u, v, w - 1.6, w - 1.6, gold, GOLDBOX)}</g>`;
  const [tx, ty] = XY(u - a, v + a, at);
  const dash = `<g class="${line}"><polyline points="${P(u - a, v + a, at)} ${P(u + a, v + a, at)} ${P(u + a, v - a, at)}" fill="none" stroke="${TEAL}" stroke-width="1.6" stroke-dasharray="3 2"/>
    <rect x="${tx - 15}" y="${ty - 4.6}" width="13" height="8" rx="4" fill="${TEAL}"/><text x="${tx - 8.5}" y="${ty + 1.6}" text-anchor="middle" class="how-min">min</text></g>`;
  return box(u, v, w + 2, w + 2, 2, [ROOF, '#26343f', '#1b2631']) + glass + goldBox + dash + rim;
}
const stall = (u: number, v: number, tone: Tone = CORAL) => box(u, v, 10, 9, 6, CREAM) + box(u, v, 12, 11, 3, tone, 6);
const reserve: Step[] = [
  { art: svg(island(36, tube('', 'how-line', 22, 12) + g('how-drop', stall(10, -6)))),
    text: 'Pick an item, tap its shape' },
  { art: svg(island(36, tube('how-shrink', '', 22, 14) + g('how-fall how-alarm', stall(10, -6, ['#ff8f7a', '#e8553f', '#c9412f'])
      + `<circle cx="${XY(10, -6, 16)[0]}" cy="${XY(10, -6, 16)[1]}" r="4.2" fill="#c9412f"/><text x="${XY(10, -6, 16)[0]}" y="${XY(10, -6, 16)[1] + 2.3}" text-anchor="middle" class="how-min">!</text>`))),
    text: 'Keep balance above min' },
  { art: svg(island(36, tube('', 'how-down', 22, 12) + g('how-fade', stall(10, -6, STONE)))),
    text: 'Remove to free reserve' },
];

// --- Five-Second Pages (yeter-cogunluk): towers, trust bridges, the bell.
const bridge = (a: [number, number, number], b: [number, number, number], cls = '') => {
  const [x1, y1] = XY(...a), [x2, y2] = XY(...b);
  return `<path class="${cls}" pathLength="1" d="M${x1} ${y1}Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 10)} ${x2} ${y2}" fill="none" stroke="${TEAL}" stroke-width="1.8" stroke-linecap="round"/>`;
};
const bell = (u: number, v: number) => {
  const [x, y] = XY(u, v, 16);
  return box(u, v, 9, 9, 14, CREAM) + box(u, v, 10, 10, 1.6, [ROOF, '#26343f', '#1b2631'], 14)
    + `<g transform="translate(${x} ${y - 9})"><g class="how-swing"><path d="M-3.4 7Q-3.4 0 0 0Q3.4 0 3.4 7Z" fill="${GOLD}"/><circle cy="7.6" r="1.2" fill="${GOLD_D}"/></g></g>`;
};
/** A small island of its own, drifting with `cls`. */
const half = (dx: number, dy: number, cls: string, body: string) =>
  `<g class="${cls}"><g transform="translate(${dx} ${dy})">${island(22, body, undefined, 1.3)}</g></g>`;
const quorum: Step[] = [
  { art: svg(island(36, tower(-12, 8, 12, CORAL, ROOF, 8) + tower(12, -8, 15, MINT, ROOF, 8) + bridge([-12, 8, 24], [12, -8, 27], 'how-draw'))),
    text: 'Link towers you trust' },
  { art: svg(half(-30, 4, 'how-split-a', tower(-7, 5, 10, CORAL, ROOF, 7) + tower(7, -5, 13, MINT, ROOF, 7) + bridge([-7, 5, 20], [7, -5, 23]))
      + half(30, -4, 'how-split-b', tower(-7, 5, 13, LILAC, ROOF, 7) + tower(7, -5, 10, CORAL, ROOF, 7) + bridge([-7, 5, 23], [7, -5, 20]))),
    text: 'Two groups: a split' },
  { art: svg(island(36, tower(-17, -2, 10, CORAL, ROOF, 7) + tower(-2, -18, 12, MINT, ROOF, 7) + tower(17, -4, 10, LILAC, ROOF, 7)
      + bell(4, 12) + bridge([-17, -2, 20], [4, 12, 18]) + bridge([-2, -18, 22], [4, 12, 18]) + bridge([17, -4, 20], [4, 12, 18]))),
    text: 'One network: it rings' },
];

// --- Check the Issuer (gumruk): ships with a USDC crate, a reference board, the pier.
function ship(u: number, v: number, flag: string, crate: Tone = GOLDBOX) {
  const [mx, my] = XY(u + 2, v, 6);
  return box(u, v, 17, 7, 4.5, ['#fff3e4', '#4f7f9e', '#3d6787']) + box(u - 3, v, 6, 5, 4.5, crate, 4.5)
    + `<path d="M${mx} ${my}V${my - 15}" stroke="${ROOF}" stroke-width="1.2"/><path d="M${mx} ${my - 15}l7 2.2-7 2.2Z" fill="${flag}"/>`;
}
/** The back half of the island is harbour water. */
const water = () => poly([P(-24, -24, .3), P(24, -24, .3), P(24, 2, .3), P(-24, 2, .3)], '#bfe3e0');
const board = (u: number, v: number, stripe: string) => box(u, v, 2, 2, 9, STONE) + box(u, v, 2.4, 13, 8, CREAM, 9)
  + poly([P(u + 1.3, v - 4.5, 12), P(u + 1.3, v + 4.5, 12), P(u + 1.3, v + 4.5, 14.5), P(u + 1.3, v - 4.5, 14.5)], stripe);
const customs: Step[] = [
  { art: svg(island(36, water() + ship(-8, -12, '#e0685a') + ship(11, -12, '#7fbcaf') + wanderer(2, 14, 0, TEAL))),
    text: 'Same name, two makers' },
  { art: svg(island(36, water() + board(-14, 12, '#e0685a') + ship(8, -12, '#e0685a')
      + `<g class="how-rise"><circle cx="${XY(8, -12, 12)[0] - 3}" cy="${XY(8, -12, 12)[1]}" r="5" fill="#ffffff66" stroke="${INK}" stroke-width="1.5"/></g>`)),
    text: 'Match the board' },
  { art: svg(island(36, water() + g('how-split-a', ship(-12, -12, '#b9a8df', STONE)) + g('how-split-b', ship(12, -12, '#e0685a'))
      + box(14, 10, 14, 8, 2.5, CREAM))),
    text: 'Right: in. Left: out' },
];

// --- Exchange Bridges (kur-koprusu): stops, bridges that turn, the gold route.
const coins = (u: number, v: number, n: number, gold = true, z = 0) =>
  Array.from({ length: n }, (_, i) => flat(u, v, z + i * 2.4, `<ellipse rx="4" ry="4" fill="${gold ? GOLD : '#efd9c6'}" stroke="${gold ? GOLD_D : '#dcc2ad'}" stroke-width="1"/>`)).join('');
const plank = (cls: string) => `<g class="${cls}"><rect x="-10" y="-2.8" width="20" height="5.6" rx=".8" fill="#fff2cf" stroke="${TEAL}" stroke-width="1.2"/></g>`;
const bridges: Step[] = [
  { art: svg(island(36, coins(-15, 9, 3, false) + coins(0, 0, 7) + coins(15, -9, 4, false))),
    text: 'Pick the best route' },
  { art: svg(island(36, box(-15, 0, 6, 6, 8, CORAL) + box(15, 0, 6, 6, 8, MINT) + flat(0, 0, 8, plank('how-turn')))),
    text: 'Tap to turn a bridge' },
  { art: svg(island(36, box(-18, 0, 6, 6, 6, CORAL) + box(0, 0, 6, 6, 6, CREAM) + box(18, 0, 6, 6, 6, MINT)
      + flat(0, 0, 6, `<path class="how-draw" pathLength="1" d="M-18 0H18" stroke="${GOLD}" stroke-width="3.6" stroke-linecap="round"/>`)
      + g('how-drop', coins(18, 0, 1, true, 7)))),
    text: 'All gold? Send' },
];

// --- Message in a Bottle (sise-mesaj): the bottle, the days, the visitors.
function bottle(u: number, v: number) {
  const [x, y] = XY(u, v, 0);
  return `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.2" fill="#8c4a52" opacity=".16"/>
    <path d="M${x - 5} ${y - 1}V${y - 14}Q${x - 5} ${y - 18} ${x - 2} ${y - 19}V${y - 23}H${x + 2}V${y - 19}Q${x + 5} ${y - 18} ${x + 5} ${y - 14}V${y - 1}Q${x} ${y + 1.6} ${x - 5} ${y - 1}Z" fill="#bfe3e0" stroke="${TEAL}" stroke-width="1.2"/>
    <path d="M${x + 1.5} ${y - 15}V${y - 3}" stroke="#fff" stroke-width="1.2" opacity=".7"/>
    <rect x="${x - 3.6}" y="${y - 13}" width="7.2" height="5.6" rx="1" fill="#fff3e4"/>`;
}
const cork = (u: number, v: number) => { const [x, y] = XY(u, v, 0); return `<rect x="${x - 1.9}" y="${y - 26}" width="3.8" height="3.6" rx=".8" fill="#c98c5a"/>`; };
const days = (lit: number[]) => Array.from({ length: 7 }, (_, i) =>
  tile(-21 + i * 7, 16, 2.6, lit.includes(i) ? GOLD : '#f1d3bf', lit.includes(i) ? `class="how-after" style="animation-delay:${i * .12}s"` : '')).join('');
const bottleSteps: Step[] = [
  { art: svg(island(36, bottle(2, -4) + cork(2, -4) + wanderer(-15, 10, 0, TEAL) + wanderer(16, 8, 0, '#b9a8df'))),
    text: 'Who opens it, when' },
  { art: svg(island(36, days([1, 2, 3]) + bottle(0, -8) + cork(0, -8))),
    text: 'Mark the days' },
  { art: svg(island(36, bottle(8, -4) + g('how-fade', cork(8, -4)) + g('how-rise', wanderer(-12, 6, 0, TEAL)))),
    text: 'Test every visit' },
];

// --- Fix the Contract (kontrat-tamiri): blocks in order, a switch, the fortress.
const block = (z: number, tone: Tone) => box(0, 0, 26, 13, 6, tone, z);
const contract: Step[] = [
  { art: svg(island(36, `<g class="how-before">${block(0, MINT) + block(6.6, CORAL) + block(13.2, LILAC)}</g>`
      + `<g class="how-after">${block(0, MINT) + block(6.6, LILAC) + block(13.2, CORAL)}</g>`)),
    text: 'Order the blocks' },
  { art: svg(island(36, block(0, MINT) + `<g class="how-before">${block(6.6, CORAL)}</g><g class="how-after">${block(6.6, STONE)}</g>` + block(13.2, LILAC))),
    text: 'Switch off the bad one' },
  { art: svg(island(36, box(0, 0, 14, 14, 6, STONE) + g('how-grow', `<g transform="translate(0 -6)">${tower(0, 0, 12, CREAM, ROOF, 10)}</g>`)
      + `<g class="how-fall"><circle cx="${XY(-18, 10, 22)[0]}" cy="${XY(-18, 10, 22)[1]}" r="3" fill="#9d89c9"/></g>`)),
    text: 'Stop every attack' },
];

export const howSteps = {
  'donen-yol': twoKeys,
  'rezerv-butce': reserve,
  'yeter-cogunluk': quorum,
  'gumruk': customs,
  'kur-koprusu': bridges,
  'sise-mesaj': bottleSteps,
  'kontrat-tamiri': contract,
} satisfies Record<string, Step[]>;
