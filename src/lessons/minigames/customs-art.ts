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
