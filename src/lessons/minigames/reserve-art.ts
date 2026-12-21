import { wanderer } from './island';
import { BASE_RESERVE, old, sites, type Kind, type Site } from './reserve';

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
  const top = `<path d="M${pt(...N)}L${pt(...E)}L${pt(...S)}L${pt(...W)}Z" fill="#ffefcd"/>
    <path d="M${pt(N[0], N[1] + 8)}L${pt(E[0] - 14, E[1])}L${pt(S[0], S[1] - 8)}L${pt(W[0] + 14, W[1])}Z" fill="#f7dcbc"/>`;
  return faces + shade + top;
}

export const KEEL = 262;
const SEA = 280, STEP = 79;
export const height = (amount: number) => SEA - KEEL - Math.max(0, amount / BASE_RESERVE) * STEP;
export const home = [-256, -4] as const;
export type Position = readonly [number, number];
export function destination(id: Site): Position {
  const [x,y] = tileCenter(sites[id].tile);
  return [x - 37, y + 23];
}

function keel() {
  const lock = (x: number) => `<g transform="translate(${x} 223)">
    <path d="M-40-26L-28-38H28L40-26V25L22 39H-22L-40 25Z" fill="#33475b" stroke="#283c4f" stroke-width="3"/>
    <path d="M-40-26L-28-38H28L40-26Z" fill="#59748a"/>
    <path d="M-8-7v-5a8 8 0 0 1 16 0v5" stroke="#ffca72" stroke-width="4" fill="none"/>
    <rect x="-12" y="-8" width="24" height="13" rx="3" fill="#ffca72"/>
    <text y="31" font-size="27" fill="#fff6e8">0.5</text></g>`;
  return `<g class="keel">${lock(-49)}${lock(39)}</g>`;
}

// Small wind-bent trees and a pennant frame the route without occupying a site.
function scenery() {
  const tree = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})">
    <ellipse rx="23" ry="8" cx="8" fill="#ae7356" opacity=".22"/>
    <path d="M0 0V-29" stroke="#825355" stroke-width="6"/>
    <path d="M-20-20L4-81L20-20L0-13Z" fill="#68aba2"/>
    <path d="M4-81L20-20L0-13Z" fill="#397879"/></g>`;
  return `${tree(-177,-61,.79)}${tree(-202,-49,.53)}${tree(74,76,.56)}
    <g transform="translate(22 111)">
      <ellipse cx="9" rx="17" ry="6" fill="#a16650" opacity=".22"/>
      <path d="M0 0V-69" stroke="#79525a" stroke-width="5"/>
      <path d="M1-67Q18-75 40-57L1-43Z" fill="#e36654"/>
      <circle cy="-70" r="5" fill="#ffbb5e"/>
    </g>`;
}

function clouds(front: boolean) {
  const y = SEA + (front ? 39 : 0);
  const scallops = Array.from({length: 35}, (_, i) => {
    const x = (i - 17) * 114 + (front ? 36 : 0);
    const r = 62 + Math.round(12 * Math.cos(i * 3.8));
    return `<ellipse cx="${x}" cy="${y + 40}" rx="${r+24}" ry="${r * .66}"/>`;
  }).join('');
  return `<g class="${front ? 'foam' : 'cloud-sea'}" fill="${front ? '#ffe4d5' : '#fff6e7'}">
    ${scallops}<rect x="-2200" y="${y+38}" width="4400" height="330"/></g>`;
}

function ruler() {
  return `<g class="height-rule">
    <path d="M254 ${SEA-3*STEP-12}V${SEA}" stroke="#81574e" stroke-width="3"/>
    ${[0,1,2,3].map(step => `<g transform="translate(254 ${SEA-step*STEP})">
      <path d="M-8 0H12" stroke="#81574e" stroke-width="4" stroke-linecap="round"/>
      <text x="43" y="8" fill="#674151" font-size="25">${step / 2}</text></g>`).join('')}
    <text x="278" y="${SEA-3*STEP-27}" font-size="23" fill="#674151">XLM</text>
    <g class="altitude"><path d="M246 0L216 -12V12Z" fill="#34766e"/>
      <path d="M87 0H210" stroke="#34766e" stroke-width="3" stroke-dasharray="6 7"/></g>
    </g>`;
}

export function cargo(built: Site[]) {
  return [...built].sort((a,b) => sites[a].tile - sites[b].tile).map(id => {
    const {tile, kind} = sites[id], [x, y] = tileCenter(tile);
    return `<g data-cargo="${id}" class="cargo">
      ${box(x, y, 61, 20, '#fff3d4', '#d99980', '#b56968')}
      ${itemArt(kind, x, y-20, old(id))}
      ${old(id) ? `<rect x="${x-32}" y="${y-135}" width="64" height="30" rx="15" fill="#76545d"/>
        <text x="${x}" y="${y-113}" font-size="22" fill="#fff5da">old</text>` : ''}
    </g>`;
  }).join('');
}

export function scene() {
  return `<svg class="island reserve" viewBox="-345 -385 690 720" role="img"
    aria-label="Wick's island floats above the clouds. Two fixed 0.5 XLM stones form its keel.">
    <defs>
      <g id="floating-platform">${slab()}</g>
      <g id="floating-keel">${keel()}</g>
    </defs>
    ${clouds(false)}
    <ellipse cx="-44" cy="${SEA+16}" rx="198" ry="17" fill="#c68e92" opacity=".24"/>
    <g class="raft">
      <use href="#floating-platform"/>
      <use href="#floating-keel"/>
      <path d="M-256 -4L-86 -70L98 36L6 89L-178 -17Z" fill="none" stroke="#e9b88c"
        stroke-width="8" stroke-linecap="round" stroke-dasharray="2 17"/>
      ${scenery()}
      <g class="cargo-layer"></g>
      <g class="wick">${wanderer}</g>
    </g>
    ${clouds(true)}
    ${ruler()}
    <g class="projection" visibility="hidden">
      <use href="#floating-platform" opacity=".24"/>
      <path d="M-292 -17L-86 -136L212 36L6 155L-292 -17V75L6 247L212 128V36M6 155V247"
        fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-dasharray="11 8"/>
      <path d="M78 ${KEEL}H241" stroke="currentColor" stroke-width="5" stroke-dasharray="9 7"/>
      <path d="M254 ${KEEL}l-20 -13v26Z" fill="currentColor"/>
      <g class="ghost-cargo"></g>
    </g>
    <g class="fee-puff"></g>
  </svg>`;
}
