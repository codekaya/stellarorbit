import { figure } from './scene';
import { offers, type Level, type Money } from './coin';

// A polished plaza on a floating isle, seen from the front and a little above, so that
// a swipe to the right on the glass is a slide to the right on the ice.
export const W = 64, H = 56, RISE = 22;
export const centre = (l: Level, at: number): [number, number] =>
  [at % l.width * W + W / 2, Math.floor(at / l.width) * H + H / 2];

export const paint: Record<Money, [string, string, string]> = {
  XLM: ['#ffc53f', '#c98a22', '✦'], TRY: ['#ef7f6d', '#b9524d', '₺'],
  BRL: ['#6fb98f', '#3f8566', 'R$'], USDC: ['#5b9fd6', '#3b76ab', '$'],
};
export const chip = (money: Money, r = 11) => `<circle cy="${r * .16}" r="${r}" fill="${paint[money][1]}"/><circle r="${r}" fill="${paint[money][0]}"/>
  <text y="${(r * .38).toFixed(1)}" text-anchor="middle" font-size="${(r * (money === 'BRL' ? .86 : 1.15)).toFixed(1)}">${paint[money][2]}</text>`;

const box = (top: string, front: string, rise: number, inset = 3) => {
  const w = W / 2 - inset, h = H / 2 - inset;
  return `<path d="M${-w} ${h - rise}V${h}H${w}V${h - rise}Z" fill="${front}"/><rect x="${-w}" y="${-h - rise}" width="${w * 2}" height="${h * 2}" rx="5" fill="${top}"/>`;
};
const stones = [
  // domed pavilion
  `${box('#ffefcd', '#f2b3a3', 10)}<path d="M-14 4V-20H14V4Z" fill="#7cc2b4"/><path d="M4 4V-20H14V4Z" fill="#56a096"/><path d="M-17-20A17 17 0 0 1 17-20Z" fill="#e9857a"/><path d="M5-36A17 17 0 0 1 17-20H7Z" fill="#b95e60"/><path d="M0-37V-46" stroke="#435369" stroke-width="2.4"/><circle cy="-47" r="3" fill="#ffc53f"/><path d="M-6 4V-8A6 6 0 0 1 6-8V4Z" fill="#4a3349"/>`,
  // cypresses
  `${box('#ffefcd', '#e7a58f', 6)}<path d="M-18 4Q-17-28-9-40Q-1-28 0 4Q-9 9-18 4Z" fill="#7cb79a"/><path d="M-9-40Q-1-28 0 4Q-4 7-9 7Z" fill="#4f917b"/><path d="M2 8Q3-12 10-20Q17-12 18 8Q10 12 2 8Z" fill="#8dc3a4"/><path d="M10-20Q17-12 18 8Q14 10 10 10Z" fill="#5d9d85"/>`,
  // roofed tower
  `${box('#ffefcd', '#f2b3a3', 8)}<path d="M-13 5V-28H13V5Z" fill="#ffc87c"/><path d="M3 5V-28H13V5Z" fill="#e5a35a"/><path d="M-18-27L0-52L18-27Z" fill="#435369"/><path d="M0-52L18-27H4Z" fill="#303c51"/><path d="M-6-9V-16A4 4 0 0 1 2-16V-9Z" fill="#6a4358"/>`,
];

const scarf = `<path d="M-9-22Q0-17 9-22Q24-28 34-21L28-20L33-15Q21-22 10-17Q0-12-10-17Z" fill="#f66b46"/>
  <ellipse rx="16" ry="4.500" cy="-34" fill="#30465b"/><path d="M-10-37Q0-32 10-37" fill="none" stroke="#fbb64e" stroke-width="3.500"/>
  <path d="M-8-39L0-54L8-39Q0-35-8-39Z" fill="#435a6d"/><circle cy="-55" r="3" fill="#ffc052"/>`;
/** What stands on the ice throws a long soft shadow to the right. */
const shade = (rise: number) => `<path d="M${W / 2 - 3} ${-H / 2 + 3 - rise * .2}L${W / 2 + rise * .9} ${-H / 2 + 10 + rise * .3}V${H / 2 - 3}H${W / 2 - 3}Z" fill="#7a4a5c" opacity=".2"/>`;

function offer(key: string) {
  const { from, to, rate } = offers[key];
  const sign = `<g class="sign"><g transform="translate(-16 -8)">${chip(from, 11)}</g><path d="M-3-13L2-8L-3-3" fill="none" stroke="#33475b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(16 -8)">${chip(to, 11)}</g><text class="rate" y="19" text-anchor="middle">×${Math.round(rate * 1000) / 1000}</text></g>`;
  const w = W / 2 - 3, h = H / 2 - 3;
  return `<rect class="well" x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="6"/>
    <path class="face" d="M${-w} ${h - 5}V${h}Q${-w} ${h} ${-w + 5} ${h}H${w - 5}Q${w} ${h} ${w} ${h - 5}V${h - 5}Z"/>
    <g class="lid"><g class="cast">${shade(22)}</g><path class="front" d="M${-w} ${h - 6}V${h + RISE}H${w}V${h - 6}Z"/><rect class="top" x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="6"/>${sign}</g>`;
}

export function scene(l: Level) {
  const w = l.width * W, h = l.height * H;
  const at = (i: number) => centre(l, i).join(' ');
  const row = (i: number) => Math.floor(i / l.width);
  const bands = ['#7cc2b4', '#ffc87c', '#b3a0d6'];
  // The front of the isle: a wall with arches, lit on the left and dark on the right, over the coloured layers.
  const wall = h + 12, tall = 46, foot = wall + tall, n = l.width, step = (w + 28) / n;
  const arches = Array.from({ length: n }, (_, i) => { const x = -14 + step * (i + .5);
    return `<path d="M${x - 12} ${foot}V${wall + 24}A12 12 0 0 1 ${x + 12} ${wall + 24}V${foot}Z" fill="#6a4358"/><path d="M${x - 12} ${foot}V${wall + 24}A12 12 0 0 1 ${x - 4} ${wall + 12.7}V${foot}Z" fill="#ffc16b"/>`; }).join('');
  const post = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-9 0V-24H9V0Z" fill="#f2a08c"/><path d="M3 0V-24H9V0Z" fill="#b95e60"/><path d="M-13-23L0-44L13-23Z" fill="#435369"/><path d="M0-44L13-23H4Z" fill="#303c51"/><circle cy="-45" r="2.600" fill="#ffc53f"/></g>`;
  const things = l.cells.map((c, i) => c === '#' ? [row(i), `<g transform="translate(${at(i)})">${i % l.width < l.width - 1 ? shade(20) : ''}${stones[(i * 7 + row(i)) % 3]}</g>`]
    : offers[c] ? [row(i), `<g class="offer" data-offer="${i}" transform="translate(${at(i)})">${offer(c)}</g>`]
    : c === 'F' ? [row(i), `<g class="friend" transform="translate(${at(i)})"><rect class="spot" x="${-W / 2 + 4}" y="${-H / 2 + 4}" width="${W - 8}" height="${H - 8}" rx="9"/><g transform="translate(0 18) scale(1.18)">${figure('#8f7cb8', '#435369', scarf)}</g><g class="wish" transform="translate(0 ${row(i) ? -56 : -44})"><path d="M-6 10L0 18L6 10Z"/><rect x="-36" y="-12" width="72" height="24" rx="12"/><text y="5.500" text-anchor="middle">${l.min} USDC</text></g></g>`]
    : null).filter(x => x !== null) as [number, string][];
  const rows = Array.from({ length: l.height }, (_, r) => `<g data-row="${r}">${things.filter(t => t[0] === r).map(t => t[1]).join('')}</g>`).join('');
  return `<svg class="island plaza" viewBox="-22 -58 ${w + 44} ${h + 192}" role="group" aria-label="An icy plaza. Swipe to slide the coin.">
    <path d="M${w * .08} ${foot + 24}L${w * .3} ${foot + 66}L${w * .45} ${foot + 40}L${w * .62} ${foot + 74}L${w * .92} ${foot + 24}Z" fill="#a45b67"/><path d="M${w * .62} ${foot + 74}L${w * .92} ${foot + 24}H${w * .6}Z" fill="#76475b"/>
    ${bands.map((c, i) => `<path d="M${-14 + i * 6} ${foot + i * 10}H${w + 14 - i * 6}V${foot + 10 + i * 10}H${-14 + i * 6}Z" fill="${c}"/><path d="M${w * .72} ${foot + i * 10}H${w + 14 - i * 6}V${foot + 10 + i * 10}H${w * .72 - 6}Z" fill="#613f50" opacity=".16"/>`).join('')}
    <path d="M-14 ${wall - 8}H${w + 14}V${foot}H-14Z" fill="#ee9a86"/><path d="M${w * .72} ${wall - 8}H${w + 14}V${foot}H${w * .72}Z" fill="#c9706c"/>${arches}
    <path d="M-14 ${wall}H${w + 14}V${wall + 6}H-14Z" fill="#7a4a5c" opacity=".22"/>
    ${post(-8, -6)}${post(w + 8, -6)}
    <rect x="-14" y="-14" width="${w + 28}" height="${h + 26}" rx="8" fill="#ffefcd"/>
    <rect x="-5" y="-5" width="${w + 10}" height="${h + 10}" rx="7" fill="#e3b796"/>
    ${l.cells.map((_, i) => { const [x, y] = centre(l, i); const light = (i % l.width + row(i)) % 2; return `<rect x="${x - W / 2 + 1}" y="${y - H / 2 + 1}" width="${W - 2}" height="${H - 1}" rx="5" fill="${light ? '#dcae92' : '#c9b3b0'}"/><rect x="${x - W / 2 + 1}" y="${y - H / 2 + 1}" width="${W - 2}" height="${H - 7}" rx="5" fill="${light ? '#fbe9da' : '#f3f0e8'}"/>`; }).join('')}
    <path d="M${w * .12} 0H${w * .3}L${w * .06} ${h}H0V${h * .7}Z M${w * .72} 0H${w * .8}L${w * .56} ${h}H${w * .48}Z" fill="#fff" opacity=".38"/>
    <path d="M0 0H${w}V7H8V${h}H0Z" fill="#7a4a5c" opacity=".16"/>
    <g class="trail"></g><g class="spots"></g>
    ${rows}
    ${post(-8, h + 10)}${post(w + 8, h + 10)}
    <g class="marks"></g>
    <g class="fx" pointer-events="none"></g>
  </svg>`;
}

export const coinArt = `<g class="coin"><ellipse cy="13" rx="21" ry="8" fill="#613f50" opacity=".25"/><g class="face-up"></g><g class="tag" transform="translate(0 -34)"><rect x="-37" y="-12" width="74" height="24" rx="12"/><text y="5.500" text-anchor="middle"></text></g></g>`;
