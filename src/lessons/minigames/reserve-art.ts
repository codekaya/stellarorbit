import { wanderer } from './island';
import { BASE, type Kind, type Round, type State, XLM } from './reserve';

// Isometric 3 × 2 tile grid. Tile i runs east, row j runs south.
const SX = 92, SY = 53;
export function tileCenter(index: number): [number, number] {
  const i = index % 3, j = Math.floor(index / 3);
  return [(i - j) * SX - 46 - 40, (i + j) * SY - 80 + 10];
}
const pt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function diamond(cx: number, cy: number, a: number, b = a * SY / SX) {
  return `M${pt(cx, cy - b)}L${pt(cx + a, cy)}L${pt(cx, cy + b)}L${pt(cx - a, cy)}Z`;
}

/** Iso box standing on (cx, cy): footprint half-width a, height h. */
function box(cx: number, cy: number, a: number, h: number, top: string, left: string, right: string) {
  const b = a * SY / SX;
  return `<path d="M${pt(cx - a, cy - h)}L${pt(cx, cy - h + b)}L${pt(cx, cy + b)}L${pt(cx - a, cy)}Z" fill="${left}"/>
    <path d="M${pt(cx + a, cy - h)}L${pt(cx, cy - h + b)}L${pt(cx, cy + b)}L${pt(cx + a, cy)}Z" fill="${right}"/>
    <path d="${diamond(cx, cy - h, a)}" fill="${top}"/>`;
}

export const palette: Record<Kind, { name: string; short: string; colour: string; shade: string; dark: string }> = {
  trustline: { name: 'Trustline', short: 'Trustline', colour: '#7cc2b4', shade: '#56a096', dark: '#3f7f7c' },
  offer: { name: 'Offer', short: 'Offer', colour: '#f6a865', shade: '#e0844f', dark: '#b8603f' },
  data: { name: 'Data entry', short: 'Data', colour: '#b3a0d6', shade: '#8f7cb8', dark: '#6c5a94' },
};
const grey = { colour: '#e2cfc4', shade: '#c9ada3', dark: '#a98d86' };

function trustline(cx: number, cy: number, c = palette.trustline) {
  // Two posts tied by a rope: you trust an issuer before you hold its token.
  return `${box(cx - 34, cy + 2, 12, 58, c.colour, c.shade, c.dark)}
    ${box(cx + 34, cy - 2, 12, 46, c.colour, c.shade, c.dark)}
    <path d="M${pt(cx - 32, cy - 60)}Q${pt(cx, cy - 22)} ${pt(cx + 36, cy - 50)}" fill="none" stroke="#fff4dc" stroke-width="5" stroke-linecap="round"/>
    <path d="M${pt(cx - 32, cy - 60)}Q${pt(cx, cy - 22)} ${pt(cx + 36, cy - 50)}" fill="none" stroke="${c.dark}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>
    <path d="M${pt(cx - 34, cy - 78)}l14 6l-14 6z" fill="#ffc16d"/><path d="M${pt(cx - 34, cy - 60)}V${(cy - 80).toFixed(1)}" stroke="${c.dark}" stroke-width="2.5"/>`;
}

function offer(cx: number, cy: number, c = palette.offer) {
  // A market stall: an open order on the exchange.
  const stripes = [0, 1, 2, 3].map(k => {
    const x0 = cx - 44 + k * 22;
    return `<path d="M${pt(x0, cy - 58 + k * 0)}l22 0l-4 16l-22 0z" fill="${k % 2 ? '#fff4df' : c.colour}"/>`;
  }).join('');
  return `${box(cx, cy + 4, 36, 28, '#fff2da', '#ecc9a8', '#d9ad8c')}
    <path d="M${pt(cx - 38, cy - 22)}V${(cy - 58).toFixed(1)}M${pt(cx + 38, cy - 22)}V${(cy - 58).toFixed(1)}" stroke="${c.dark}" stroke-width="3"/>
    <path d="M${pt(cx - 48, cy - 58)}L${pt(cx, cy - 82)}L${pt(cx + 48, cy - 58)}Z" fill="${c.shade}"/>
    ${stripes}
    <circle cx="${cx + 8}" cy="${cy - 20}" r="7" fill="#ffd36e" stroke="${c.dark}" stroke-width="2"/>`;
}

function data(cx: number, cy: number, c = palette.data) {
  // A carved stone: a small note stored on the account.
  return `${box(cx, cy + 6, 30, 14, '#efe2f6', '#d8c4e6', '#c3abd6')}
    <path d="M${pt(cx - 20, cy - 8)}V${(cy - 62).toFixed(1)}Q${pt(cx, cy - 84)} ${pt(cx + 20, cy - 62)}V${(cy - 8).toFixed(1)}Z" fill="${c.colour}"/>
    <path d="M${pt(cx + 4, cy - 10)}V${(cy - 72).toFixed(1)}Q${pt(cx + 16, cy - 70)} ${pt(cx + 20, cy - 62)}V${(cy - 8).toFixed(1)}Z" fill="${c.shade}"/>
    <path d="M${pt(cx - 12, cy - 56)}h14M${pt(cx - 12, cy - 46)}h10M${pt(cx - 12, cy - 36)}h14" stroke="#fff6ff" stroke-width="3" stroke-linecap="round"/>`;
}

const art: Record<Kind, (cx: number, cy: number, c?: typeof palette.offer) => string> = { trustline, offer, data };

export function itemArt(kind: Kind, cx: number, cy: number, old = false) {
  return art[kind](cx, cy, old ? { ...palette[kind], ...grey } : palette[kind]);
}

export function icon(kind: Kind) {
  return `<svg viewBox="-60 -95 120 120" aria-hidden="true">${itemArt(kind, 0, 0)}</svg>`;
}

function slab() {
  // The plateau corners, a little outside the tile grid.
  const m = .62;
  const corner = (i: number, j: number): [number, number] => [(i - j) * SX - 86, (i + j) * SY - 70];
  const N = corner(-m, -m), E = corner(2 + m, -m), S = corner(2 + m, 1 + m), W = corner(-m, 1 + m);
  const bands: [number, string][] = [[0, '#fff0d4'], [14, '#f2b3a3'], [30, '#e59a92'], [44, '#d9837f'], [62, '#43566c'], [74, '#ae5a63']];
  const faces = bands.slice().reverse().map(([d, colour]) =>
    `<path d="M${pt(W[0], W[1] + d)}L${pt(S[0], S[1] + d)}L${pt(E[0], E[1] + d)}L${pt(E[0], E[1] + d + 18)}L${pt(S[0], S[1] + d + 18)}L${pt(W[0], W[1] + d + 18)}Z" fill="${colour}"/>`).join('');
  const shade = `<path d="M${pt(S[0], S[1])}L${pt(E[0], E[1])}L${pt(E[0], E[1] + 92)}L${pt(S[0], S[1] + 92)}Z" fill="#552738" opacity=".16"/>`;
  const rock = `<path d="M${pt(W[0] + 40, W[1] + 90)}L${pt(S[0] - 60, S[1] + 150)}L${pt(S[0] - 10, S[1] + 96)}L${pt(S[0] + 40, S[1] + 182)}L${pt(S[0] + 92, S[1] + 92)}L${pt(E[0] - 50, E[1] + 128)}L${pt(E[0] - 20, E[1] + 90)}Z" fill="#a45b67"/>
    <path d="M${pt(S[0] + 40, S[1] + 182)}L${pt(S[0] + 40, S[1] + 92)}L${pt(S[0] + 92, S[1] + 92)}Z" fill="#76475b"/>`;
  const top = `<path d="M${pt(...N)}L${pt(...E)}L${pt(...S)}L${pt(...W)}Z" fill="#ffefcd"/>
    <path d="M${pt(N[0], N[1] + 8)}L${pt(E[0] - 14, E[1])}L${pt(S[0], S[1] - 8)}L${pt(W[0] + 14, W[1])}Z" fill="#f7dcbc"/>`;
  return rock + faces + shade + top;
}

export interface Gauge { top: number; low: number }
export const gaugeX = 300, gaugeTop = -196, gaugeBottom = 176;

export function gaugeRange(round: Round): Gauge {
  return { low: BASE, top: round.pocket + XLM / 4 };
}
export function gaugeY(g: Gauge, v: number) {
  return gaugeBottom - (Math.max(g.low, Math.min(g.top, v)) - g.low) / (g.top - g.low) * (gaugeBottom - gaugeTop);
}

export function lantern() {
  // Wick's lantern: the glass column is the pocket, the stone foot is the 1 XLM base.
  const w = 34, x = gaugeX;
  return `<g class="lantern">
    <path d="M${x - 64} ${gaugeBottom + 66}L${x} ${gaugeBottom + 100}L${x + 64} ${gaugeBottom + 66}L${x} ${gaugeBottom + 32}Z" fill="#fff0d4"/>
    <path d="M${x - 64} ${gaugeBottom + 66}L${x} ${gaugeBottom + 100}V${gaugeBottom + 124}L${x - 64} ${gaugeBottom + 90}Z" fill="#e59a92"/>
    <path d="M${x + 64} ${gaugeBottom + 66}L${x} ${gaugeBottom + 100}V${gaugeBottom + 124}L${x + 64} ${gaugeBottom + 90}Z" fill="#c4737a"/>
    <path d="M${x} ${gaugeBottom + 124}L${x - 30} ${gaugeBottom + 104}L${x} ${gaugeBottom + 190}L${x + 30} ${gaugeBottom + 104}Z" fill="#a45b67"/>
    ${box(x, gaugeBottom + 70, 46, 36, '#43566c', '#384a5e', '#2f4052')}
    <text x="${x}" y="${gaugeBottom + 54}" class="base-label" text-anchor="middle">1 XLM</text>
    <rect x="${x - w}" y="${gaugeTop}" width="${w * 2}" height="${gaugeBottom - gaugeTop + 4}" rx="10" fill="#fff8ea" opacity=".78"/>
    <g class="fill"></g>
    <rect x="${x - w}" y="${gaugeTop}" width="${w * 2}" height="${gaugeBottom - gaugeTop + 4}" rx="10" fill="none" stroke="#384a5e" stroke-width="5"/>
    <path d="M${x - w + 10} ${gaugeTop + 14}V${gaugeBottom - 14}" stroke="#fffdf4" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <path d="M${x - w - 12} ${gaugeTop + 2}L${x} ${gaugeTop - 44}L${x + w + 12} ${gaugeTop + 2}Z" fill="#384a5e"/>
    <path d="M${x} ${gaugeTop - 44}L${x + w + 12} ${gaugeTop + 2}H${x}Z" fill="#2f4052"/>
    <circle cx="${x}" cy="${gaugeTop - 52}" r="7" fill="none" stroke="#384a5e" stroke-width="4"/>
    <g class="marks"></g>
  </g>`;
}

/** The locked reserve stacks from the base; the free XLM floats above the waterline. */
export function gaugeFill(g: Gauge, s: State, preview?: { minimum: number; falls: boolean }) {
  const x = gaugeX, w = 30;
  const y = (v: number) => gaugeY(g, v);
  let level = BASE;
  const bands = s.items.filter((k): k is Kind => !!k).map(k => {
    const from = level; level += XLM / 2;
    return `<rect x="${x - w}" y="${y(level)}" width="${w * 2}" height="${y(from) - y(level)}" fill="${palette[k].colour}"/>
      <path d="M${x - w} ${y(level)}h${w * 2}" stroke="#fff8ea" stroke-width="3"/>`;
  }).join('');
  const min = level;
  const over = s.balance < min;
  const free = over ? '' : `<rect x="${x - w}" y="${y(s.balance)}" width="${w * 2}" height="${y(min) - y(s.balance)}" fill="#ffc96d"/>
    <path d="M${x - w} ${y(s.balance)}h${w * 2}" stroke="#fff3c4" stroke-width="4"/>`;
  let ghost = '';
  if (preview && preview.minimum !== min) {
    const [a, b] = [Math.min(min, preview.minimum), Math.max(min, preview.minimum)];
    ghost = `<rect class="ghost ${preview.falls ? 'falls' : ''}" x="${x - w}" y="${y(b)}" width="${w * 2}" height="${y(a) - y(b)}"/>`;
  }
  return `<g clip-path="url(#glass)">${bands}${free}${ghost}</g>`;
}

export function gaugeMarks(g: Gauge, s: State, minimum: number, preview?: { minimum: number; falls: boolean }) {
  const x = gaugeX, y = gaugeY(g, minimum), by = gaugeY(g, s.balance);
  const fmt = (v: number) => (v / XLM).toFixed(v % (XLM / 2) ? 5 : 1);
  const next = preview && preview.minimum !== minimum ? `<g class="next ${preview.falls ? 'falls' : ''}">
      <path d="M${x - 50} ${gaugeY(g, preview.minimum)}H${x + 50}" stroke-dasharray="3 6"/>
    </g>` : '';
  return `<g class="waterline"><path d="M${x - 58} ${y}H${x + 58}" stroke-dasharray="10 7"/>
      <rect x="${x - 152}" y="${y - 15}" width="88" height="30" rx="15"/>
      <text x="${x - 108}" y="${y + 6}" text-anchor="middle">min ${fmt(minimum)}</text></g>
    <g class="balance-mark"><path d="M${x + 38} ${by}h14"/><text x="${x + 58}" y="${by + 6}">${(s.balance / XLM).toFixed(5)}</text></g>
    ${next}`;
}

export function scene(round: Round) {
  const tiles = round.tiles.map((t, i) => {
    const [cx, cy] = tileCenter(i);
    return `<g class="tile" data-tile="${i}">
      <path class="pad" d="${diamond(cx, cy, 80)}"/>
      <path class="cursor" d="${diamond(cx, cy, 84)}"/>
      ${t.need ? `<g class="plan">${itemArt(t.need, cx, cy)}</g>` : ''}
      <g class="item"></g>
    </g>`;
  }).join('');
  return `<svg class="island reserve" viewBox="-350 -262 740 560" role="img" aria-label="An island with six building tiles and a lantern that shows your balance and the minimum balance">
    <defs><clipPath id="glass"><rect x="${gaugeX - 30}" y="${gaugeTop + 4}" width="60" height="${gaugeBottom - gaugeTop - 4}" rx="7"/></clipPath>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="currentColor"/></pattern></defs>
    <g class="sea">${slab()}</g>
    <g class="tiles">${tiles}</g>
    <g class="walker" transform="translate(-268 -6) scale(.82)">${wanderer}</g>
    ${lantern()}
    <g class="busy-lane" aria-hidden="true">${[0, 1, 2, 3, 4].map(k =>
      `<path class="tx" style="animation-delay:-${k * .55}s" d="M-12-8L14 0L-12 8L-6 0Z"/>`).join('')}</g>
  </svg>`;
}

// "How to play" drawings: a small lantern tube, animated in coach.css / reserve.css.
const tube = (inner: string) => `<svg viewBox="0 0 160 120">
  <rect x="96" y="14" width="34" height="86" rx="7" fill="#fff8ea" stroke="#384a5e" stroke-width="3"/>
  <rect x="99" y="82" width="28" height="15" fill="#43566c"/>${inner}</svg>`;
export const reserveSteps = [
  {
    art: tube(`<g class="how-drop">${itemArt('offer', 0, 0)}</g>
      <rect class="how-grow" x="99" y="67" width="28" height="15" fill="#f6a865"/>
      <path class="how-line" d="M94 67H136" stroke="#2f6f73" stroke-width="3" stroke-dasharray="5 4"/>
      <rect x="99" y="30" width="28" height="37" fill="#ffc96d" opacity=".9"/>
      <text x="92" y="64" text-anchor="end" class="how-tag">+0.5</text>`).replace('<g class="how-drop">', '<g class="how-drop" transform="translate(34 94) scale(.6)">'),
    text: 'Every item you build locks 0.5 XLM. The dashed minimum line rises.',
  },
  {
    art: tube(`<rect x="99" y="52" width="28" height="30" fill="#b3a0d6"/>
      <rect x="99" y="42" width="28" height="10" fill="#ffc96d"/>
      <path class="how-line how-hit" d="M94 52H136" stroke="#2f6f73" stroke-width="3" stroke-dasharray="5 4"/>
      <g class="how-fall" transform="translate(40 96) scale(.6)">${itemArt('data', 0, 0)}</g>
      <text x="46" y="24" text-anchor="middle" class="how-tag warn">It falls!</text>`),
    text: 'Your balance (gold) must stay above the line. Each action also pays a tiny fee.',
  },
  {
    art: tube(`<g class="how-fade" transform="translate(34 96) scale(.6)">${itemArt('offer', 0, 0, true)}</g>
      <rect class="how-shrink" x="99" y="67" width="28" height="15" fill="#e2cfc4"/>
      <path class="how-line how-down" d="M94 67H136" stroke="#2f6f73" stroke-width="3" stroke-dasharray="5 4"/>
      <rect x="99" y="30" width="28" height="37" fill="#ffc96d" opacity=".9"/>
      <text x="92" y="64" text-anchor="end" class="how-tag">−0.5</text>`),
    text: 'Remove an old item to get its 0.5 XLM back before you build more.',
  },
];
