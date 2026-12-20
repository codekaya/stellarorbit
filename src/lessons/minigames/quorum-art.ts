import { need, type Round, type Slices } from './quorum';

const R = 250, RY = 205, TILT = .66;
const hues = ['#ef8f7c', '#f2b36b', '#7fbfb0', '#d98aa0', '#a99ad3', '#f4a36a', '#8fb8d6', '#e9c06b'];
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map(i =>
  Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

export function towerAt(i: number, n: number): [number, number] {
  const a = -Math.PI / 2 - Math.PI / n + i * 2 * Math.PI / n;
  return [R * Math.cos(a), RY * Math.sin(a) + 16];
}

function tower(colour: string) {
  return `<path d="M-22 0V-58L0-50V8Z" fill="${colour}"/><path d="M0 8V-50L22-58V0Z" fill="${shade(colour, .78)}"/>
    <path d="M-22-58L0-50L22-58L0-66Z" fill="#fff0d6"/>
    <path d="M-25-57L0-104L2-50Z" fill="#435369"/><path d="M0-104L25-57L2-50Z" fill="#303c51"/>
    <path class="window" d="M-14-10V-30Q-14-40-8-40Q-3-40-3-30V-6Z"/>
    <path d="M0-104V-118" stroke="#324356" stroke-width="2.5"/>`;
}

export const bellArt = `<g class="bell-tower">
  <path d="M-30 6V-62L0-52V18Z" fill="#f6cdb8"/><path d="M0 18V-52L30-62V6Z" fill="#d9a08f"/>
  <path d="M-36-60L0-48L36-60L0-74Z" fill="#ffefcd"/>
  <path d="M-26-60V-112M26-60V-112" stroke="#8d5a5f" stroke-width="5"/>
  <path d="M-38-112L0-150L38-112Z" fill="#435369"/><path d="M0-150L38-112H0Z" fill="#303c51"/>
  <g class="bell"><path d="M-17-70Q-17-104 0-104Q17-104 17-70L21-64H-21Z" fill="#f6b84e"/>
    <path d="M4-104Q17-102 17-70L21-64H6Z" fill="#d98e35"/><circle cy="-60" r="5" fill="#a8652c"/></g>
</g>`;

export function scene(round: Round) {
  const n = round.names.length;
  const towers = round.names.map((name, i) => {
    const [x, y] = towerAt(i, n);
    const c = hues[i % hues.length];
    const w = name.length * 11.5 + 76;
    return `<g class="tower ${i === round.dark ? 'unsteady' : ''}" data-tower="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"
        role="button" aria-label="${name}">
      <ellipse class="hit" rx="62" ry="70" cy="-40"/>
      <ellipse class="group" rx="44" ry="17" cy="6"/>
      <ellipse class="focus" rx="50" ry="20" cy="6"/>
      <g class="body">${tower(c)}</g>
      <g class="name" transform="translate(0 42)"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="17"/>
        <text x="${-w / 2 + 14}" y="6">${name}</text>
        <g class="badge" transform="translate(${w / 2 - 30} 0)"><rect x="-26" y="-13" width="52" height="26" rx="13"/><text y="6" text-anchor="middle"></text></g></g>
    </g>`;
  }).join('');
  const drum = [[0, 36, '#ffe1b9'], [0, 54, '#ed9b82'], [0, 70, '#cf6061'], [-14, 88, '#43566c'], [-40, 110, '#ae5a63'], [-90, 146, '#8e5362']]
    .reverse().map(([dr, y, col]) => `<ellipse rx="${330 + Number(dr)}" ry="${(330 + Number(dr)) * TILT}" cy="${y}" fill="${col}"/>`).join('');
  return `<svg class="island quorum" viewBox="-345 -300 690 630" role="img" aria-label="Validator towers on an island, linked by trust bridges">
    <defs><marker id="arrow-old" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#9b6f78"/></marker>
      <marker id="arrow-new" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#e5893a"/></marker>
      <marker id="arrow-ghost" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#3a5667"/></marker></defs>
    <path d="M-160 120L-80 300L-20 200L40 320L110 196L170 250L220 110Z" fill="#a45b67"/>
    ${drum}
    <ellipse rx="330" ry="${330 * TILT}" fill="#ffefcd"/><ellipse rx="306" ry="${306 * TILT}" fill="#f7dcbc"/>
    <ellipse rx="96" ry="${96 * TILT}" fill="#fbe6c9" stroke="#e7c39c" stroke-width="3"/>
    <g class="edges"></g>
    <g class="ghost-edge"></g>
    <g class="center">${bellArt}<g class="pop" transform="translate(0 -176)"></g></g>
    <g class="towers">${towers}</g>
  </svg>`;
}

/** Curved bridge from a to b, bowed toward the island centre, stopping short of the tower. */
export function edgePath(a: number, b: number, n: number, bow = 16) {
  const [x1, y1] = towerAt(a, n), [x2, y2] = towerAt(b, n);
  const mx = (x1 + x2) / 2 * .55, my = (y1 + y2) / 2 * .55 - 10;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const t0 = Math.min(.42, 38 / len), t1 = 1 - t0;
  const q = (t: number, p0: number, p1: number, p2: number) => (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
  // Re-parametrise the curve between t0 and t1 so the arrow clears both towers.
  const s = [q(t0, x1, mx, x2), q(t0, y1, my, y2)], e = [q(t1, x1, mx, x2), q(t1, y1, my, y2)];
  // Opposite directions bow to opposite sides, so a two-way trust shows two bridges.
  const c = [mx - (y2 - y1) / len * bow, my + (x2 - x1) / len * bow];
  return `M${s[0].toFixed(1)} ${s[1].toFixed(1)}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
}

export function edges(slices: Slices, built: Set<string>, n: number) {
  const out: string[] = [];
  const has = (a: number, b: number) => a !== b && !!(slices[a] >> b & 1);
  const kind = (a: number, b: number) => built.has(`${a}>${b}`) ? 'new' : 'old';
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
    if (!has(a, b)) continue;
    // Mutual trust of the same kind is one bridge with two arrowheads.
    if (has(b, a) && kind(a, b) === kind(b, a)) {
      if (a > b) continue;
      const k = kind(a, b);
      out.push(`<path class="edge ${k}" d="${edgePath(a, b, n, 0)}" marker-start="url(#arrow-${k})" marker-end="url(#arrow-${k})"/>`);
      continue;
    }
    const k = kind(a, b);
    out.push(`<path class="edge ${k}" data-edge="${a}>${b}" d="${edgePath(a, b, n)}" marker-end="url(#arrow-${k})"/>`);
  }
  return out.join('');
}

export function badge(slices: Slices, v: number) {
  let size = 0;
  for (let m = slices[v]; m; m &= m - 1) size++;
  return `${need(size)}/${size}`;
}

// "How to play" drawings.
const mini = (x: number, y: number, c: string, label = '') => `<g transform="translate(${x} ${y}) scale(.42)">${tower(c)}</g>
  ${label ? `<g transform="translate(${x} ${y + 16})"><rect x="-15" y="-9" width="30" height="18" rx="9" fill="#33475b"/>
  <text y="4" text-anchor="middle" class="how-badge">${label}</text></g>` : ''}`;
const arrow = (d: string, cls = '') => `<path class="${cls}" d="${d}" fill="none" stroke="#9b6f78" stroke-width="3" stroke-linecap="round" marker-end="url(#how-arrow)"/>`;
const defs = `<defs><marker id="how-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#9b6f78"/></marker></defs>`;
export const quorumSteps = [
  {
    art: `<svg viewBox="0 0 160 120">${defs}<ellipse cx="80" cy="82" rx="74" ry="30" fill="#f7dcbc"/>
      ${mini(80, 86, '#ef8f7c', '2/3')}${mini(34, 70, '#7fbfb0')}${mini(126, 70, '#a99ad3')}
      ${arrow('M68 70Q52 60 42 64')}${arrow('M92 70Q108 60 118 64')}</svg>`,
    text: 'A tower trusts a few towers, itself included. It accepts a ledger when 2/3 of them do.',
  },
  {
    art: `<svg viewBox="0 0 160 120"><ellipse cx="80" cy="82" rx="74" ry="30" fill="#f7dcbc"/>
      <g class="how-split-a"><ellipse cx="44" cy="84" rx="30" ry="12" fill="#f0806e" opacity=".5"/>${mini(32, 84, '#ef8f7c')}${mini(58, 78, '#f2b36b')}</g>
      <g class="how-split-b"><ellipse cx="116" cy="84" rx="30" ry="12" fill="#5fa596" opacity=".5"/>${mini(104, 78, '#7fbfb0')}${mini(130, 84, '#d98aa0')}</g>
      <text x="80" y="24" text-anchor="middle" class="how-tag warn">Two ledgers: a split</text></svg>`,
    text: 'If two groups can each reach their 2/3 alone, the network splits in two.',
  },
  {
    art: `<svg viewBox="0 0 160 120">${defs}<ellipse cx="80" cy="82" rx="74" ry="30" fill="#f7dcbc"/>
      ${mini(40, 84, '#ef8f7c')}${mini(120, 84, '#7fbfb0')}
      <path class="how-draw" d="M54 66Q80 46 106 66" fill="none" stroke="#e5893a" stroke-width="4" stroke-linecap="round" pathLength="1"/>
      <g transform="translate(40 100)"><rect x="-17" y="-9" width="34" height="18" rx="9" fill="#33475b"/>
        <text y="4" text-anchor="middle" class="how-badge"><tspan class="how-before">2/2</tspan><tspan class="how-after" x="0">3/4</tspan></text></g></svg>`,
    text: 'Tap a tower, then a tower it should trust. More trust raises its bar, so it needs the other group.',
  },
];
