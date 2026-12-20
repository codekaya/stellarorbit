// Scene helpers shared by Exchange Bridges, Message in a Bottle and Contract Repair.
import './frame.css';

export const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

/** Typing into a field or a nav button must never trigger game keys. */
export function gameKey(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey) return false;
  const t = e.target as Element | null;
  return !t?.closest?.('nav, input, textarea, select, a');
}

// Low, layered drum islands like the Rotating Path base, for small islands.
const strata = ['#ffe1b9', '#ed9b82', '#518e91', '#ffc16d', '#cf6061', '#43566c', '#ae5a63'];
export function drum(cx: number, cy: number, r: number, tilt: number, top = '#ffefcd', depth = 1, tip = 1) {
  const layers = strata.slice(0, 5 + depth).map((colour, i) => {
    const y = cy + 6 + i * 7 * depth;
    const rr = r * (1 - i * .055);
    return `<ellipse cx="${cx}" cy="${y}" rx="${rr}" ry="${rr * tilt}" fill="${colour}"/>
      <ellipse cx="${cx}" cy="${y}" rx="${rr}" ry="${rr * tilt}" fill="url(#mg-drum)"/>`;
  }).reverse().join('');
  const tipY = cy + 6 + (5 + depth) * 7 * depth;
  return `<path d="M${cx - r * .55} ${tipY - 10}L${cx - r * .2} ${tipY + r * .6 * tip}L${cx} ${tipY + 4}L${cx + r * .25} ${tipY + r * .75 * tip}L${cx + r * .5} ${tipY - 8}Z" fill="#a45b67"/>
    ${layers}
    <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * tilt}" fill="${top}"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r - 7}" ry="${(r - 7) * tilt}" fill="none" stroke="#f1bb8d" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>`;
}

export const drumDefs = `<linearGradient id="mg-drum"><stop stop-color="#fff5da" stop-opacity=".36"/><stop offset=".35" stop-color="#fff5da" stop-opacity="0"/>
  <stop offset=".65" stop-color="#643346" stop-opacity=".12"/><stop offset="1" stop-color="#552738" stop-opacity=".42"/></linearGradient>`;

/** A small geometric figure in the wanderer style: cone body, round head, hat. No face. */
export function figure(body: string, hat: string, extra = '') {
  return `<ellipse rx="17" ry="5.5" cx="3" fill="#613f50" opacity=".22"/>
    <path d="M-5-25L-13-2Q0 5 13-2L5-25" fill="${body}"/>
    <path d="M3-25L5 0L13-2L5-25" fill="#00000022"/>
    <circle cy="-30" r="11" fill="#fff5d5"/>
    <path d="M-12-33L0-54L12-33Q0-28-12-33" fill="${hat}"/>
    <path d="M0-54L12-33L5-31" fill="#00000026"/>${extra}`;
}
