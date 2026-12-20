import type { PlanetId, Score } from '../../chain/types';
import { charInfo, charUrl } from '../../ui/chars';
import { h, shortKey, sprite } from '../../ui/dom';
import { dialogue, overlay } from '../../ui/widgets';
import type { Screen } from '../app';
import { PLANET_DEFS } from '../planets';
import { DOJO } from '../planets';
import { fmtTime, pendingScores, PLANETS, totalStars } from '../progress';
import { topBar } from '../topbar';
import { TxRunner } from '../tx';
import { recoverFor } from '../scene';
import { ERROR_TEXT } from '../tx';

export const dojoScreen: Screen = (app, root) => {
  const p = app.progress;
  let alive = true;
  const scroll = h('div', { class: 'scroll' });
  const stage = h('div', { class: 'stage', style: { flex: 'none', height: '170px', marginBottom: '12px', background: 'linear-gradient(#ffd9c7, #ffeedd)' } });
  stage.append(h('div', { class: 'actors', style: { bottom: '12px' } }, sprite(DOJO.npc, 4, 'npc'), sprite(p.avatar, 4, 'me')));
  root.append(topBar(app, '6 · DOJO', () => app.go({ name: 'map' })), h('div', { style: { position: 'relative' } }, stage), scroll);

  let tab: PlanetId = 'birth';
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const board = h('ol', { class: 'board', 'aria-live': 'polite' });
  const submitBox = h('div', { class: 'panel', style: { marginBottom: '12px' } });
  const mine = app.chain.publicKey();

  const renderTabs = () => {
    tabs.textContent = '';
    for (const id of PLANETS) {
      const b = h('button', { class: 'btn ghost', role: 'tab', 'aria-selected': id === tab ? 'true' : 'false', text: PLANET_DEFS[id].name, 'data-test': `tab-${id}` });
      b.addEventListener('click', () => { tab = id; app.sfx.tap(); renderTabs(); void loadBoard(); });
      tabs.append(b);
    }
  };
  const loadBoard = async () => {
    board.textContent = '';
    for (let i = 0; i < 4; i++) board.append(h('li', { style: { opacity: '.4' } }, h('span', { text: `${i + 1}.` }), h('span', { text: '············' }), h('span', { text: '--.--s' })));
    let rows: Score[] = [];
    try {
      rows = await app.chain.topScores(tab);
    } catch {
      board.textContent = '';
      const r = h('button', { class: 'btn ghost', text: 'Signal lost · retry' });
      r.addEventListener('click', () => void loadBoard());
      board.append(h('li', {}, h('span'), r, h('span')));
      return;
    }
    if (!alive) return;
    board.textContent = '';
    if (!rows.length) board.append(h('li', {}, h('span'), h('span', { text: 'No times yet. Be the first!' }), h('span')));
    rows.slice(0, 10).forEach((s, i) => {
      const me = s.player === mine;
      board.append(h('li', { class: me ? 'me' : '' }, h('span', { text: `${i + 1}.` }), h('span', { class: 'mono', text: me ? 'YOU' : shortKey(s.player, 4) }), h('span', { text: fmtTime(s.ms) })));
    });
  };

  const renderSubmit = () => {
    submitBox.textContent = '';
    const pend = pendingScores(p);
    const rows = PLANETS.map((id) => h('li', {}, h('span', { text: PLANET_DEFS[id].name }), h('span', { text: p.best[id] !== undefined ? fmtTime(p.best[id] as number) : '–' })));
    const send = h('button', { class: 'btn', 'data-test': 'submit-scores', text: pend.length ? `Send ${pend.length} time${pend.length > 1 ? 's' : ''} to Soroban` : 'All times on chain ✓' });
    if (!pend.length) send.setAttribute('disabled', '');
    const share = h('button', { class: 'btn cyan', text: 'Share card', 'data-test': 'share-card' });
    send.addEventListener('click', () => void submit());
    share.addEventListener('click', () => void shareCard());
    submitBox.append(
      h('span', { class: 'kicker', text: 'YOUR BEST TIMES' }),
      h('ul', { class: 'result-list' }, ...rows),
      h('div', { class: 'row' }, share, send),
    );
  };

  const submit = async () => {
    const pend = pendingScores(p);
    const status = h('p', { text: 'Sending…' });
    const o = overlay(stage.parentElement as HTMLElement, h('span', { class: 'kicker', text: 'SOROBAN LEADERBOARD' }), h('h2', { text: 'Writing to the contract' }), status);
    const tx = new TxRunner((e) => recoverFor(app, 'dojo', e.kind));
    tx.on(() => {
      if (tx.state === 'error' && tx.error) {
        const t = ERROR_TEXT[tx.error.kind];
        status.textContent = `${t.title} ${t.body}`;
        const r = h('button', { class: 'btn', text: 'Try again', 'data-test': 'retry' });
        r.addEventListener('click', () => { r.remove(); tx.retry(); });
        o.panel.append(r);
      }
    });
    let last = '';
    for (const [id, ms] of pend) {
      status.textContent = `${PLANET_DEFS[id].name}: ${fmtTime(ms)} → contract…`;
      const r = await tx.run(() => app.chain.submitScore(id, ms));
      if (!alive) return;
      p.submitted[id] = ms;
      app.save();
      last = r.explorerUrl;
      app.sfx.coin();
    }
    tx.dispose();
    status.textContent = 'Your times are on Stellar now.';
    const ok = h('button', { class: 'btn', text: 'Nice!', 'data-test': 'submit-ok' });
    o.panel.append(last ? h('a', { class: 'txlink', href: last, target: '_blank', rel: 'noopener', text: '↗ See the last tx on stellar.expert' }) : '', h('div', { class: 'row' }, ok));
    ok.addEventListener('click', () => { o.close(); renderSubmit(); void loadBoard(); });
    app.sfx.confirm();
    ok.focus();
  };

  const shareCard = async () => {
    app.sfx.tap();
    const blob = await makeCard(p.avatar, totalStars(p), p.best);
    const file = new File([blob], 'stellar-orbit.png', { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Stellar Orbit', text: 'I learned Stellar by flying through five planets!' }).catch(() => {});
      return;
    }
    const a = h('a', { href: URL.createObjectURL(blob), download: 'stellar-orbit.png' });
    a.click();
    app.toast('Card saved as PNG');
  };

  renderTabs();
  renderSubmit();
  scroll.append(submitBox, h('div', { class: 'panel' }, h('span', { class: 'kicker', text: 'FASTEST IN THE GALAXY' }), tabs, board));
  void loadBoard();

  if (!p.dojoVisited) {
    const d = dialogue(stage, DOJO.npcName, DOJO.lines, app.sfx, 0.9);
    void d.done.then(() => { p.dojoVisited = true; app.save(); });
  }
  return () => { alive = false; };
};

/** Renders a 600x315 share card PNG. */
async function makeCard(avatar: string, stars: number, best: Partial<Record<PlanetId, number>>): Promise<Blob> {
  await document.fonts.load("16px 'Press Start 2P'");
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 315;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  x.imageSmoothingEnabled = false;
  const g = x.createLinearGradient(0, 0, 0, 315);
  g.addColorStop(0, '#cfd8ff');
  g.addColorStop(0.5, '#ffe1cf');
  g.addColorStop(1, '#fff4df');
  x.fillStyle = g;
  x.fillRect(0, 0, 600, 315);
  x.strokeStyle = '#3b2a4f';
  x.lineWidth = 8;
  x.strokeRect(4, 4, 592, 307);
  const img = new Image();
  img.src = charUrl(avatar);
  await img.decode().catch(() => {});
  const ci = charInfo(avatar);
  const s = Math.floor(150 / ci.h);
  x.drawImage(img, 70 - (ci.w * s) / 2 + 40, 250 - ci.h * s, ci.w * s, ci.h * s);
  x.fillStyle = '#3b2a4f';
  x.font = "22px 'Press Start 2P'";
  x.fillText('STELLAR ORBIT', 210, 60);
  x.font = "12px 'Press Start 2P'";
  x.fillStyle = '#ff8a3d';
  x.fillText(`${stars} STARS COLLECTED`, 210, 92);
  x.fillStyle = '#3b2a4f';
  PLANETS.forEach((id, i) => {
    x.fillText(`${PLANET_DEFS[id].name.toUpperCase().padEnd(7, ' ')} ${best[id] !== undefined ? fmtTime(best[id] as number) : '--'}`, 210, 130 + i * 26);
  });
  x.font = "9px 'Press Start 2P'";
  x.fillStyle = '#8a7a9c';
  x.fillText('learn Stellar by playing · testnet', 210, 290);
  return new Promise((r) => c.toBlob((b) => r(b as Blob), 'image/png'));
}
