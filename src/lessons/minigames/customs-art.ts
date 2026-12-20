// Harbor strip for `gumruk` and its How to play drawings.

const vera = `<g class="vera">
  <ellipse rx="20" ry="6" cy="2" fill="#613f50" opacity=".22"/>
  <path d="M-6-26L-15-1Q0 6 15-1L6-26" fill="#c97b8e"/><path d="M2-26L6 2L15-1L6-26" fill="#a65f74"/>
  <circle cy="-32" r="11" fill="#fff5d5"/>
  <path d="M-14-30Q-15-50 0-56Q15-50 14-30Q8-42 0-43Q-8-42-14-30" fill="#8c4f66"/>
  <g transform="translate(17 -20)"><circle r="8" fill="#e9f6f2" stroke="#384a5e" stroke-width="3"/><path d="M5 6L12 14" stroke="#384a5e" stroke-width="4" stroke-linecap="round"/></g>
</g>`;

export function ship(flag: string) {
  return `<g class="ship">
    <path d="M-92-6H96L72 30H-70Z" fill="#e2735f"/><path d="M-92-6H96L90 4H-86Z" fill="#fff1d6"/>
    <path d="M-70 30H72L68 36H-66Z" fill="#a45b67"/>
    <rect x="-56" y="-38" width="56" height="32" rx="4" fill="#f6c177"/><rect x="-56" y="-38" width="56" height="8" fill="#e0a254"/>
    <text x="-28" y="-14" text-anchor="middle" class="crate">USDC</text>
    <path d="M22-8V-110" stroke="#5a4048" stroke-width="5"/>
    <path d="M26-104Q74-80 70-16H26Z" fill="#fff6e6"/><path d="M26-104Q48-76 46-16H26Z" fill="#f3e2cb"/>
    <path d="M20-108L-10-98L20-90Z" fill="${flag}"/>
  </g>`;
}

export function harbor() {
  return `<svg class="harbor" viewBox="0 0 800 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M0 132H800V210H0Z" fill="#8ccabf"/><path d="M0 150H800V210H0Z" fill="#74b8b1"/>
    <path d="M0 176H800V210H0Z" fill="#5fa596"/>
    <g class="waves" stroke="#e8f7f0" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7">
      <path d="M300 146h30M520 160h40M660 142h26M420 188h34M720 182h30"/></g>
    <path d="M0 120H230L250 136H0Z" fill="#f6cdb8"/><path d="M0 136H250V150H0Z" fill="#d9837f"/>
    <path d="M40 150V196M110 150V196M180 150V196M235 150V190" stroke="#8e5362" stroke-width="8"/>
    <path d="M60 120V64L96 46L132 64V120Z" fill="#f2a65a"/><path d="M96 46L132 64V120H96Z" fill="#d9864a" opacity=".6"/>
    <path d="M52 66L96 24L140 66Z" fill="#435369"/><path d="M96 24L140 66H96Z" fill="#303c51"/>
    <rect x="80" y="80" width="30" height="40" rx="14" fill="#ffd36e"/>
    <g transform="translate(176 120)">${vera}</g>
    <g class="ship-slot" transform="translate(560 138)"></g>
  </svg>`;
}

// How to play: a board row and a ship row, compared.
const row = (y: number, a: string, b: string, colour: string, cls = '') =>
  `<g class="${cls}"><rect x="10" y="${y}" width="140" height="22" rx="6" fill="#fff8ec"/>
  <text x="18" y="${y + 15}" class="how-mono">${a}</text><text x="142" y="${y + 15}" text-anchor="end" class="how-mono" fill="${colour}">${b}</text></g>`;
export const customsSteps = [
  {
    art: `<svg viewBox="0 0 160 120">
      <g transform="translate(46 62)"><circle r="30" fill="#f6c177"/><circle r="23" fill="#ffe0a3"/><text y="5" text-anchor="middle" class="how-coin">USDC</text></g>
      <g transform="translate(114 62)"><circle r="30" fill="#f6c177"/><circle r="23" fill="#ffe0a3"/><text y="5" text-anchor="middle" class="how-coin">USDC</text></g>
      <text x="46" y="110" text-anchor="middle" class="how-tag">issuer GBLM…</text><text x="114" y="110" text-anchor="middle" class="how-tag warn">issuer GCT4…</text></svg>`,
    text: 'A token is a code plus its issuer. Anyone can name a token USDC, so the issuer decides.',
  },
  {
    art: `<svg viewBox="0 0 160 120"><text x="10" y="18" class="how-tag">Board</text>
      ${row(24, 'stellarorbit.github.io', '', '#33475b')}
      <text x="10" y="70" class="how-tag">Ship</text>
      ${row(76, 'stellar0rbit.github.io', '✕', '#c4422f', 'how-blink')}</svg>`,
    text: 'Compare every ship with the board: issuer, home domain, and the issuer its stellar.toml lists.',
  },
  {
    art: `<svg viewBox="0 0 160 120">
      <text x="80" y="34" text-anchor="middle" class="how-mono">GBLM AGZT KIMM</text>
      <text x="80" y="58" text-anchor="middle" class="how-mono">GBLM AGZT K<tspan fill="#c4422f">Q</tspan>MM</text>
      <g class="how-lens"><circle cx="104" cy="54" r="16" fill="#e9f6f2" fill-opacity=".35" stroke="#384a5e" stroke-width="3"/><path d="M115 66L126 78" stroke="#384a5e" stroke-width="5" stroke-linecap="round"/></g>
      <text x="40" y="104" text-anchor="middle" class="how-tag warn">← Reject</text><text x="122" y="104" text-anchor="middle" class="how-tag">Accept →</text></svg>`,
    text: 'Accept (→) exact matches only, reject (←) the rest. Press I to magnify: fakes can differ mid-string.',
  },
];
