import { entrance, gate, type Item, type Track, type Round } from './path';

const outer = 262, inner = 66;
export const tilt = .72;
const xy = (r: number, p: number) => [r * Math.cos(p * Math.PI / 4), r * Math.sin(p * Math.PI / 4)];
const at = (r: number, p: number) => xy(r, p).map(n => n.toFixed(2)).join(' ');
const circle = (r: number, fill: string, extra = '') => `<circle r="${r}" fill="${fill}" ${extra}/>`;

export const wanderer = `
  <ellipse rx="23" ry="7" cx="4" fill="#613f50" opacity=".24"/>
  <g class="traveler">
    <path d="M-5-27L-15-3Q0 6 15-3L5-27" fill="#ec4b45"/>
    <path d="M3-27L6 0L15-3L5-27" fill="#bd3943"/>
    <circle cy="-33" r="13" fill="#fff5d5"/><path d="M2-21Q11-26 9-40Q20-29 2-21" fill="#efb389"/>
    <path d="M-9-24Q0-20 9-24Q27-30 38-23L31-22L37-17Q23-25 10-19Q0-14-10-19" fill="#f66b46"/>
    <ellipse rx="19" ry="6.5" cy="-41" fill="#30465b"/>
    <path d="M-12-43L-3-58H3L12-43Q0-37-12-43" fill="#435a6d"/>
    <path d="M-11-46Q0-41 11-46" fill="none" stroke="#fbb64e" stroke-width="4"/>
    <path d="M0-69L3-63L10-62L5-57L6-50L0-54L-6-50L-5-57L-10-62L-3-63Z" fill="#ffc052"/>
  </g>`;

const courier = `
  <path d="M-6-26L-15-2Q0 5 15-2L6-26" fill="#435873"/>
  <circle cy="-32" r="12" fill="#fff8d8"/>
  <path d="M-15-36L-3-59L14-37Q0-30-15-36" fill="#e55446"/>
  <path d="M-3-59L14-37L5-35" fill="#b53940"/>
  <path d="M-13-36Q0-31 13-36" stroke="#ffaf66" stroke-width="4" fill="none"/>
  <path d="M2-17L20-21V-5L2-1Z" fill="#ffc566"/><path d="M4-15L11-11L18-18" fill="none" stroke="#a95c32" stroke-width="2"/>`;

export const sign = `<path d="M-3 0V-56H4V0" fill="#674151"/><path d="M-22-48H15L27-36L15-24H-22Z" fill="#ac493b"/>
  <path d="M-22-52H15L27-40L15-28H-22Z" fill="#f37650" stroke="#fff1cc" stroke-width="2"/>
  <path d="M-13-40H12M6-46L12-40L6-34" fill="none" stroke="#fffae5" stroke-width="3"/>`;
const chest = `<path fill="#854040" d="M-22-24L9-17V-1L-22-7Z"/>
  <path d="M9-17L24-24V-8L9-1Z" fill="#623749"/>
  <path d="M-22-24V-30Q-20-42-9-40L19-34Q24-33 24-24L9-17Z" fill="#f9aa46"/>
  <path d="M9-17Q8-32 19-34Q25-33 24-24Z" fill="#c96a3d"/>
  <path d="M-15-6V-26Q-13-36-8-38M3-3V-20Q4-32 10-34" fill="none" stroke="#ffcf71" stroke-width="4"/>
  <rect x="-10" y="-25" width="10" height="10" rx="2" fill="#ffef9a"/><circle cx="-5" cy="-20" r="2" fill="#533946"/>`;

const key = (colour: string) => `<g class="floating-key"><g transform="translate(-8 -19) rotate(34)" stroke="#fff8dd" stroke-width="11" fill="none">
  <path d="M0 0V-30a10 10 0 1 1 .01 0M0-5H11M0-15H8"/>
  <path d="M0 0V-30a10 10 0 1 1 .01 0M0-5H11M0-15H8" stroke="${colour}" stroke-width="6"/>
  </g></g>`;
const objects: Record<Item, string> = {
  public: key('#ec9226'), secret: key('#374968'), sign, chest, signature: courier, parcel: courier,
};

const tower = `
  <path fill="#d87361" d="M-33-2L-32-66L9-57V8Z"/>
  <path fill="#a74d51" d="M9 8V-57L33-69V-5Z"/>
  <path fill="#343f54" d="M-25 0V-31C-25-57 1-51 1-28V6Z"/>
  <path fill="#ffc16b" d="M-22 0V-28Q-20-43-14-43C-2-42-6-21-6 4Z"/>
  <path d="M19-21V-41Q21-51 24-43V-24" fill="#703b4e"/>
  <path d="M-37-67L9-55L37-71L-7-80Z" fill="#ffebba"/>
  <path d="M-37-67L0-124L9-55" fill="#435369"/><path d="M9-55L0-124L37-71" fill="#303c51"/>
  <path d="M0-120V-154" stroke="#324356" stroke-width="2.5"/><circle r="3" cy="-154" fill="#ffc25e"/>
  <path d="M1-150C20-154 30-138 59-144C36-128 22-143 1-136" fill="#ee584d"/>`;

// Front faces of a stack of shrinking elliptical drums.
function base() {
  const strata: [number, number, string][] = [
    [270, 18, '#ffe1b9'], [270, 32, '#ed9b82'], [265, 50, '#518e91'],
    [260, 56, '#ffc16d'], [256, 68, '#cf6061'], [245, 82, '#43566c'],
    [231, 100, '#ae5a63'], [202, 130, '#cb7472'], [163, 166, '#8e5362'],
  ];
  return strata.reverse().map(([r, y, colour]) => `<g transform="translate(0 ${y}) scale(1 ${tilt})">
    ${circle(r, colour)}${circle(r, 'url(#drum)')}</g>`).join('');
}

function trackShape(t: Track, r: number, width: number) {
  const a = t.entry, b = a + t.sweep;
  return `M${at(r + width / 2, a)}L${at(r, a)}A${r} ${r} 0 0 ${t.sweep > 0 ? 1 : 0} ${at(r, b)}L${at(r - width / 2, b)}`;
}

function path(d: string, w: number, index: number) {
  return `<g fill="none" stroke-linejoin="round">
    <path d="${d}" stroke="#397377" stroke-opacity=".6" stroke-width="${w+5}"/>
    <path d="${d}" stroke="#e6ad89" stroke-width="${w+1}" transform="translate(0 4)"/>
    <path d="${d}" class="walkway" data-track="${index}" stroke-width="${w}"/>
    <path d="${d}" stroke="#d6a073" stroke-width="3.5" stroke-dasharray="1 13" stroke-linecap="round"/>
  </g>`;
}

export function island(round: Round) {
  const width = (outer - inner) / round.rings.length;
  const w = Math.min(42, width * .54);
  const items: string[] = [];
  const rings = round.rings.map((ring, i) => {
    const r = outer - width * (i + .5);
    const paths = ring.tracks.map((t, j) => {
      for (const [pos, name] of t.items) {
        const angle = t.entry + t.sweep * pos;
        items.push(`<g data-item="${name}" data-ring="${i}" data-p="${angle}" data-r="${r}">
          <ellipse rx="22" ry="7" fill="#683f45" opacity=".23"/>
          ${objects[name]}</g>`);
      }
      return path(trackShape(t, r, width), w, j);
    });
    const rim = r + width / 2;
    const marks = Array.from({length: 32}, (_, k) =>
      `<path transform="rotate(${k*11.25})" d="M${rim-7} 0h${k % 4 ? -4 : -10}" stroke="#f8ffe3" stroke-width="2.4"/>`).join('');
    return `<g class="rotor" data-ring="${i}">
      ${circle(r, 'none', `stroke="${['#73bcad','#579e9d','#86c7b1','#52969b'][i]}" stroke-width="${width-5}"`)}
      ${marks}
      ${circle(rim-3, 'none', 'class="rim"')}
      ${paths.join('')}
    </g>`;
  });
  return `<svg class="island" viewBox="-320 -237 640 560" role="img" aria-label="Rotating paths from the traveler at the lower left to the gate in the center">
    <defs>
      <linearGradient id="drum"><stop stop-color="#fff5da" stop-opacity=".36"/><stop offset=".35" stop-color="#fff5da" stop-opacity="0"/>
        <stop offset=".65" stop-color="#643346" stop-opacity=".12"/><stop offset="1" stop-color="#552738" stop-opacity=".42"/></linearGradient>
    </defs>
    <path d="M-127 189L-102 286L-84 228L-48 247L0 315L54 233L108 265L134 191" fill="#a45b67"/>
    <path d="M0 315L0 238L54 233M108 265L108 226L134 191M-102 286L-102 221L-84 228" fill="#76475b"/>
    ${base()}
    <g transform="scale(1 ${tilt})">
      ${circle(270,'#ffefcd')}${circle(263,'#3f7679')}
      ${rings.join('')}
      ${circle(inner-2,'#f1bb8d')}${circle(inner-9,'#ffedcd')}
      ${path(`M${at(inner, gate)}L0 0`,w,-1)}
      ${path(`M${at(303, entrance)}L${at(outer, entrance)}`,w,-1)}
      <g transform="translate(${at(302, entrance)})">${circle(38,'#cd7161','cy="17"')}${circle(38,'#fcb891','cy="8"')}
        ${circle(38,'#fff2ce')}${circle(28,'none','stroke="#ef925a" stroke-width="3"')}</g>
    </g>
    <g class="gate" transform="translate(0 -5) scale(.87)">${tower}</g>
    ${items.join('')}
    <g class="walker">${wanderer}</g>
  </svg>`;
}

export function project(radius: number, p: number) {
  const [x, y] = xy(radius, p);
  return [x, y * tilt];
}

export function ringAt(round: Round, radius: number) {
  if (radius < inner || radius > outer) return -1;
  return Math.min(round.rings.length - 1, Math.floor((outer-radius) / (outer-inner) * round.rings.length));
}

// A fractional stop lies on the circular part of its track. Negative and >1
// fractions are the short radial approaches, so the walker never cuts a corner.
export function position(round: Round, index: number, track: Track, turns: number, fraction: number) {
  const width = (outer-inner) / round.rings.length;
  const r = outer - width * (index + .5);
  const angle = track.entry + 2 * turns + Math.max(0, Math.min(1, fraction)) * track.sweep;
  return project(r - (fraction < 0 ? fraction : Math.max(0, fraction-1)) * width, angle);
}

// "How to play" drawings for the Rotating Path.
const ringArt = (inner: string) => `<svg viewBox="0 0 160 120"><g transform="translate(80 64) scale(1 .62)">
  <circle r="54" fill="#73bcad"/><circle r="36" fill="#579e9d"/><circle r="18" fill="#ffedcd"/>${inner}</g></svg>`;
export const pathSteps = [
  {
    art: ringArt(`<g class="how-turn"><path d="M45 0A45 45 0 0 1 0 45" fill="none" stroke="#fff2cf" stroke-width="10" stroke-linecap="round"/></g>
      <circle r="58" fill="none" stroke="#ffca65" stroke-width="4"/>
      <path d="M-30-60A66 66 0 0 1 30-60" fill="none" stroke="#33475b" stroke-width="5" stroke-linecap="round"/>
      <path d="M24-68L32-60L22-55" fill="none" stroke="#33475b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
    text: 'Drag a ring, or pick its number and use the arrows. Each turn costs a move.',
  },
  {
    art: ringArt(`<path class="how-draw" pathLength="1" d="M-70 40L-45 20A45 45 0 0 1 0-45L0-27A27 27 0 0 1 18 0" fill="none" stroke="#ffcd67" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="-70" cy="40" r="9" fill="#ec4b45"/><path d="M8-14L18-30L28-14Z" fill="#435369"/>`),
    text: 'Line up one gold walkway from the traveler to the gate, past both keys and every stop. Then Walk.',
  },
  {
    art: `<svg viewBox="0 0 160 120">
      <g transform="translate(46 76)">${sign}</g><g transform="translate(118 80)">${chest}</g>
      <g class="how-drop" transform="translate(40 44) scale(.55)">${key('#ec9226')}</g>
      <g class="how-drop" transform="translate(112 46) scale(.55)">${key('#374968')}</g>
      <text x="46" y="108" text-anchor="middle" class="how-tag">Share G…</text>
      <text x="118" y="108" text-anchor="middle" class="how-tag">Lock S…</text></svg>`,
    text: 'At each stop choose: hang the public G… key, lock the secret S… key. Never hand S… to anyone.',
  },
];
