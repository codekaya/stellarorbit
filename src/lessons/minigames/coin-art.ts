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

function offer(key: string) {
  const { from, to } = offers[key];
  const sign = `<g class="sign"><g transform="translate(-15 0)">${chip(from, 12)}</g><path d="M-1-5L5 0L-1 5" fill="none" stroke="#33475b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(18 0)">${chip(to, 12)}</g></g>`;
  const w = W / 2 - 3, h = H / 2 - 3;
  return `<rect class="well" x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="6"/>
    <path class="face" d="M${-w} ${h - 5}V${h}Q${-w} ${h} ${-w + 5} ${h}H${w - 5}Q${w} ${h} ${w} ${h - 5}V${h - 5}Z"/>
    <g class="lid"><path class="front" d="M${-w} ${h - 6}V${h + RISE}H${w}V${h - 6}Z"/><rect class="top" x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" rx="6"/>${sign}</g>`;
}

export function scene(l: Level) {
  const w = l.width * W, h = l.height * H;
  const at = (i: number) => centre(l, i).join(' ');
  const row = (i: number) => Math.floor(i / l.width);
  const bands = ['#f2b3a3', '#7cc2b4', '#ffc87c', '#b3a0d6'];
  const things = l.cells.map((c, i) => c === '#' ? [row(i), `<g transform="translate(${at(i)})">${stones[(i * 7 + row(i)) % 3]}</g>`]
    : offers[c] ? [row(i), `<g class="offer" data-offer="${i}" transform="translate(${at(i)})">${offer(c)}</g>`]
    : c === 'F' ? [row(i), `<g class="friend" transform="translate(${at(i)})"><rect class="spot" x="${-W / 2 + 4}" y="${-H / 2 + 4}" width="${W - 8}" height="${H - 8}" rx="9"/><g transform="translate(0 18) scale(1.18)">${figure('#8f7cb8', '#435369')}</g><g class="wish" transform="translate(0 ${row(i) ? -56 : -44})"><path d="M-6 10L0 18L6 10Z"/><rect x="-36" y="-12" width="72" height="24" rx="12"/><text y="5.500" text-anchor="middle">${l.min} USDC</text></g></g>`]
    : null).filter(x => x !== null) as [number, string][];
  const rows = Array.from({ length: l.height }, (_, r) => `<g data-row="${r}">${things.filter(t => t[0] === r).map(t => t[1]).join('')}</g>`).join('');
  return `<svg class="island plaza" viewBox="-20 -58 ${w + 40} ${h + 168}" role="group" aria-label="An icy plaza. Swipe to slide the coin.">
    <path d="M${w * .08} ${h + 44}L${w * .3} ${h + 96}L${w * .45} ${h + 64}L${w * .62} ${h + 104}L${w * .92} ${h + 44}Z" fill="#a45b67"/><path d="M${w * .62} ${h + 104}L${w * .92} ${h + 44}H${w * .6}Z" fill="#76475b"/>
    ${bands.map((c, i) => `<path d="M${-14 + i * 5} ${h + 6 + i * 11}H${w + 14 - i * 5}V${h + 17 + i * 11}H${-14 + i * 5}Z" fill="${c}"/>`).join('')}
    <rect x="-14" y="-14" width="${w + 28}" height="${h + 26}" rx="12" fill="#ffefcd"/>
    <rect x="-5" y="-5" width="${w + 10}" height="${h + 10}" rx="7" fill="#e3b796"/>
    ${l.cells.map((_, i) => { const [x, y] = centre(l, i); return `<rect x="${x - W / 2 + 1}" y="${y - H / 2 + 1}" width="${W - 2}" height="${H - 2}" rx="4" fill="${(i % l.width + row(i)) % 2 ? '#fbe9da' : '#f3f0e8'}"/>`; }).join('')}
    <path d="M${w * .12} 0H${w * .3}L${w * .06} ${h}H0V${h * .7}Z M${w * .72} 0H${w * .8}L${w * .56} ${h}H${w * .48}Z" fill="#fff" opacity=".38"/>
    <g class="trail"></g><g class="spots"></g>
    ${rows}
    <g class="fx" pointer-events="none"></g>
  </svg>`;
}

export const coinArt = `<g class="coin"><ellipse cy="13" rx="21" ry="8" fill="#613f50" opacity=".25"/><g class="face-up"></g><g class="tag" transform="translate(0 -34)"><rect x="-37" y="-12" width="74" height="24" rx="12"/><text y="5.500" text-anchor="middle"></text></g></g>`;
