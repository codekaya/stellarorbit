import { wanderer } from './island';
import { neighbours, type Asset, type Level } from './isles';

// Isometric columns that rise from one cloud level, so a taller isle always shows
// more bands. A front isle at full height still leaves the one behind it visible.
const SX = 108, SY = 65, A = 62, B = 37;
export const STEP = 24;
const FOOT = 40;
const f = (n: number) => n.toFixed(1);
const quad = (points: number[][], fill: string, extra = '') =>
  `<path d="M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

export function centre(l: Level, isle: number, height = 0): [number, number] {
  const c = isle % l.width, r = Math.floor(isle / l.width);
  return [(c - r) * SX, (c + r) * SY - height * STEP];
}

const bands = [['#f2b3a3', '#d78f87'], ['#7cc2b4', '#56a096'], ['#ffc87c', '#e5a35a'], ['#b3a0d6', '#8f7cb8']];
export const coin: Record<Asset, [string, string]> = { USDC: ['#5b9fd6', '#3b76ab'], EURC: ['#a98bd0', '#7c5fa8'] };

/** Arched windows and doors cut into the ground band, so every column reads as a little building. */
function rooms(isle: number, x: number, y: number) {
  const arch = (cx: number, w: number, h: number, side: 1 | -1, fill: string, depth: string) => {
    const skew = -side * B / A, cy = y + B - Math.abs(cx - x) * B / A + 25;
    const shape = `M${-w} 0V${-h + w}A${w} ${w} 0 0 1 ${w} ${-h + w}V0Z`;
    return `<g transform="matrix(1 ${skew.toFixed(3)} 0 1 ${f(cx)} ${f(cy)})"><path d="${shape}" fill="${depth}"/><path d="${shape}" fill="${fill}" transform="translate(${side * 1.8} 0)"/></g>`;
  };
  const warm = '#ffd98a', dark = '#6a4358', deep = '#4a3349';
  const left = isle % 3 === 1 ? [arch(x - 42, 5, 17, -1, dark, deep), arch(x - 21, 5, 17, -1, warm, deep)] : [arch(x - 31, 8, 21, -1, isle % 2 ? warm : dark, deep)];
  const right = isle % 3 === 2 ? [arch(x + 31, 8, 21, 1, dark, deep)] : [arch(x + 21, 5, 17, 1, isle % 2 ? dark : warm, deep), arch(x + 42, 5, 17, 1, dark, deep)];
  return left.join('') + right.join('');
}

/** A small thing at the back corner of a plain isle; nothing here can be tapped. */
const props = [
  // domed kiosk
  `<path d="M-11 0V-15L0-9V6Z" fill="#7cc2b4"/><path d="M11 0V-15L0-9V6Z" fill="#56a096"/><path d="M-13-15A13 14 0 0 1 13-15L0-8Z" fill="#e9857a"/><path d="M0-29A13 14 0 0 1 13-15L0-8Z" fill="#b95e60" opacity=".6"/><path d="M0-29V-36" stroke="#435369" stroke-width="2"/><circle cy="-37" r="2.6" fill="#ffc53f"/><path d="M-7 1V-7A3 3 0 0 1-2-5V4Z" fill="#4a3349"/>`,
  // two cypresses
  `<ellipse cx="-7" cy="2" rx="9" ry="4" fill="#d9a47c" opacity=".5"/><path d="M-14 0Q-13-24-7-32Q-1-24 0 0Q-7 5-14 0Z" fill="#7cb79a"/><path d="M-7-32Q-1-24 0 0Q-4 3-7 2.500Z" fill="#4f917b"/><path d="M4 5Q5-11 10-17Q15-11 16 5Q10 9 4 5Z" fill="#8dc3a4"/><path d="M10-17Q15-11 16 5Q13 7 10 7Z" fill="#5d9d85"/>`,
  // stone arch
  `<path d="M-15-2V-24L-9-21V2Z" fill="#ffc87c"/><path d="M-9 2V-21L-5-23V0Z" fill="#e5a35a"/><path d="M5 8V-14L11-11V11Z" fill="#ffc87c"/><path d="M11 11V-11L15-13V9Z" fill="#e5a35a"/><path d="M-17-24L-13-32L13-19L13-10Z" fill="#ffd99b"/><path d="M13-10V-19L17-21V-12Z" fill="#d08f52"/><path d="M-13-32L-9-34L17-21L13-19Z" fill="#ffecc4"/>`,
];

/** The column under an isle: one band for the ground and one for every step of height. */
export function body(l: Level, isle: number, height: number) {
  const [x, y] = centre(l, isle), top = y - height * STEP, foot = y + FOOT;
  const face = (from: number, to: number, [left, right]: string[]) =>
    quad([[x - A, from], [x, from + B], [x, to + B], [x - A, to]], left) +
    quad([[x + A, from], [x, from + B], [x, to + B], [x + A, to]], right);
  let out = quad([[x - A + 8, foot], [x, foot + B - 5], [x - 6, foot + B + 34]], '#a45b67') +
    quad([[x + A - 8, foot], [x, foot + B - 5], [x - 6, foot + B + 34]], '#76475b') +
    face(foot - 12, foot, ['#43566c', '#303f52']);
  for (let step = 0; step <= Math.ceil(height); step++) {
    const to = step ? y - (step - 1) * STEP : foot - 12;
    const from = Math.max(top, y - step * STEP);
    if (from < to) out += face(from, to, bands[step % bands.length]);
    if (step && from < to) out += `<path d="M${f(x - A)} ${f(to)}L${f(x)} ${f(to + B)}L${f(x + A)} ${f(to)}" fill="none" stroke="#fff6e3" stroke-opacity=".75" stroke-width="2"/>`;
  }
  return out + rooms(isle, x, y);
}

const ground = `${quad([[0, -B], [A, 0], [0, B], [-A, 0]], '#ffefcd')}${quad([[0, -B + 7], [A - 12, 0], [0, B - 7], [-A + 12, 0]], '#f8debd')}`;
export const lock = `<g class="lock"><rect x="-7" y="-3" width="14" height="11" rx="3" fill="#33475b"/><path d="M-4-3v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#33475b" stroke-width="2.6"/></g>`;
const lamp = `<ellipse class="reach" rx="19" ry="11" cy="2"/>
  <path d="M-3 0L-2-26H2L3 0Z" fill="#435a6d"/><path d="M-9-25H9L6-20H-6Z" fill="#30465b"/>
  <circle class="halo" cy="-36" r="25"/><circle class="globe" cy="-36" r="11"/><path class="spark" d="M0-44L2-38L8-36L2-34L0-28L-2-34L-8-36L-2-38Z"/>
  <g class="padlock" transform="translate(0 -14)"><circle r="12" cy="1" fill="#fff6e3"/>${lock}</g>
  <circle class="hit" cy="-22" r="31"/>`;
export const token = (asset: Asset, r = 21) => `<ellipse cy="${r * .16}" rx="${r}" ry="${r}" fill="${coin[asset][1]}"/>
  <circle r="${r}" fill="${coin[asset][0]}"/><circle r="${r - 4}" fill="none" stroke="#fff6e3" stroke-opacity=".8" stroke-width="1.6"/>
  <text y="${(r * .19).toFixed(1)}" text-anchor="middle" font-size="${(r * .56).toFixed(1)}">${asset}</text>`;

const gateArt = (wants: Asset[]) => `<path d="M-27-1V-50L-17-45V4Z" fill="#e9857a"/><path d="M-17 4V-45L-10-48V0Z" fill="#b95e60"/>
  <path d="M12-1V-50L22-45V4Z" fill="#e9857a"/><path d="M22 4V-45L29-48V0Z" fill="#b95e60"/>
  <path class="door" d="M-13 0V-34Q1-56 15-34V0Z"/>
  <path d="M-34-48L-2-84L24-42Z" fill="#435369"/><path d="M24-42L-2-84L36-50Z" fill="#303c51"/>
  <path d="M-2-82V-104" stroke="#324356" stroke-width="2.5"/><path d="M-1-104Q12-110 27-101Q12-92-1-92" fill="#ee584d"/>
  <g class="wants">${wants.map((a, i) => `<g class="want" data-want="${a}" transform="translate(${(i - (wants.length - 1) / 2) * 36} -122)">${token(a, 16)}</g>`).join('')}</g>`;

/** A plank between two isles at the same height, or a short stub on each when they differ. */
export function link(l: Level, a: number, b: number, ha: number, hb: number) {
  const [ax, ay] = centre(l, a, ha), [bx, by] = centre(l, b, hb);
  const sx = Math.sign(bx - ax), w = .3;
  const ex = -sx * A / 2 * w, ey = B / 2 * w;                 // along the edge they share
  const plank = (x1: number, y1: number, x2: number, y2: number, fill: string, side: string) => {
    const front = ey > 0 ? 1 : -1;
    return quad([[x1 + ex * front, y1 + ey * front], [x2 + ex * front, y2 + ey * front], [x2 + ex * front, y2 + ey * front + 7], [x1 + ex * front, y1 + ey * front + 7]], side) +
      quad([[x1 - ex, y1 - ey], [x2 - ex, y2 - ey], [x2 + ex, y2 + ey], [x1 + ex, y1 + ey]], fill, 'stroke="#d9a47c" stroke-width="1.5"');
  };
  const start = [ax + sx * A / 2, ay + B / 2], end = [bx - sx * A / 2, by - B / 2];
  if (Math.abs(ha - hb) < .02) {
    const dots = [.25, .5, .75].map(t => `<circle cx="${f(start[0] + (end[0] - start[0]) * t)}" cy="${f(start[1] + (end[1] - start[1]) * t)}" r="2.2" fill="#d6a073"/>`).join('');
    return `<g class="bridge">${plank(start[0], start[1], end[0], end[1], '#ffcd67', '#d98f55')}${dots}</g>`;
  }
  const dx = sx * (SX - A) * .24, dy = (SY - B) * .24;
  return `<g class="stub">${plank(start[0], start[1], start[0] + dx, start[1] + dy, '#f3dcc0', '#c99a86')}${plank(end[0] - dx, end[1] - dy, end[0], end[1], '#f3dcc0', '#c99a86')}</g>`;
}

export function links(l: Level) {
  return l.isles.flatMap((isle, a) => isle ? neighbours(l, a).filter(b => b > a).map(b => [a, b] as const) : []);
}

export function scene(l: Level) {
  const wants = l.isles.flatMap(i => i?.asset ? [i.asset] : []).sort((a, b) => b.localeCompare(a));
  const depth = (i: number) => i % l.width + Math.floor(i / l.width);
  const parts: [number, string][] = l.isles.flatMap((isle, i) => !isle ? [] : [[depth(i), `<g class="isle" data-isle="${i}">
      <g class="body"></g>
      <g class="top" role="button" tabindex="0" data-walk="${i}">${ground}<path class="mark" d="M0 ${-B + 5}L${A - 9} 0L0 ${B - 5}L${-A + 9} 0Z"/></g>
      ${isle.lamp ? `<path class="rise" d="M${-A} 0V${-STEP}L0 ${-B - STEP}L${A} ${-STEP}V0M${-A} ${-STEP}L0 ${B - STEP}L${A} ${-STEP}M0 ${B - STEP}V${B}"/>` : ''}
      <g class="things">
        ${!isle.asset && i !== l.gate && i !== l.start ? `<g class="prop" transform="translate(-16 -13)">${props[i % 3]}</g>` : ''}
        ${isle.asset ? `<g class="slot" transform="translate(-30 -10)"><ellipse rx="19" ry="11" cy="8"/></g><g class="asset" data-asset="${i}" transform="translate(-30 -22)"><g class="bob">${token(isle.asset)}</g></g>` : ''}
        ${i === l.gate ? `<g class="gate">${gateArt(wants)}</g>` : ''}
        ${isle.lamp ? `<g class="lamp" role="button" tabindex="0" data-lamp="${i}" transform="translate(31 -1)">${lamp}</g>` : ''}
      </g></g>`] as [number, string]]);
  for (const [a, b] of links(l)) parts.push([depth(a) + .5, `<g class="link" data-link="${a}-${b}"></g>`]);
  parts.sort((a, b) => a[0] - b[0]);
  const spots = l.isles.flatMap((isle, i) => isle ? [centre(l, i)] : []);
  const xs = spots.map(p => p[0]), ys = spots.map(p => p[1]);
  const left = Math.min(...xs) - A - 14, right = Math.max(...xs) + A + 14;
  const gateTop = centre(l, l.gate, l.isles[l.gate]!.height)[1] - (wants.length ? 148 : 118);
  const top = Math.min(gateTop, Math.min(...ys) - 3 * STEP - 62), bottom = Math.max(...ys) + FOOT + B + 40;
  return `<svg class="island isles" viewBox="${left} ${top} ${right - left} ${bottom - top}" role="group" aria-label="Floating isles. Wick walks between isles of the same height.">
    ${parts.map(p => p[1]).join('')}
    <g class="walker"><g class="wick">${wanderer}</g><g class="carried"></g></g>
    <g class="fx" pointer-events="none"></g>
  </svg>`;
}
