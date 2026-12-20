import type { PlanetId } from '../chain/types';
import { h, isE2E, reducedMotion, sleep } from '../ui/dom';
import { countdown, dialogue, overlay, starIcon, txBar } from '../ui/widgets';
import type { App, Screen } from './app';
import { drawBackdrop, groundY } from './backdrop';
import { GameCanvas, loop } from './canvas';
import { MINIGAMES } from './minigames';
import type { MiniResult } from './minigames/types';
import { PLANET_DEFS, type PlanetDef, type Quiz } from './planets';
import { PLANETS, fmtTime, recordRun, totalStars, unlockedAvatars, currentStop } from './progress';
import { TxRunner } from './tx';
import { CHARS } from '../ui/chars';
import { topBar } from './topbar';
import { shared } from './cache';

export async function recoverFor(app: App, id: PlanetId | 'dojo', kind: string): Promise<void> {
  const c = app.chain;
  if (!c.publicKey()) await c.ensureAccount();
  if (kind === 'insufficient' || (kind === 'network' && id !== 'birth' && id !== 'fuel')) {
    await c.fundWithFriendbot().catch(() => undefined);
  }
  if (kind === 'no_path' && id === 'bridge') {
    const opts = await c.trustOptions();
    const real = opts.find((o) => o.isReal);
    if (real) await c.addTrustline(real);
  }
}

/** Quiz panel; resolves true if the first answer was right. */
export function quizPanel(stage: HTMLElement, quiz: Quiz, app: App, kicker = 'QUICK QUIZ'): Promise<boolean> {
  return new Promise((resolve) => {
    const opts = h('div', { class: 'quiz-opts' });
    const feedback = h('div');
    const o = overlay(stage, h('span', { class: 'kicker', text: kicker }), h('h2', { text: quiz.q }), opts, feedback);
    let answered = false;
    quiz.options.forEach((label, i) => {
      const b = h('button', { class: 'btn ghost', 'data-test': `quiz-${i}`, 'data-correct': i === quiz.answer ? '1' : '0' }, h('span', { class: 'k', text: `${'ABC'[i]})` }), label);
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const ok = i === quiz.answer;
        b.classList.add(ok ? 'right' : 'wrong');
        opts.children[quiz.answer]?.classList.add('right');
        for (const btn of opts.querySelectorAll('button')) btn.setAttribute('aria-disabled', 'true');
        if (ok) app.sfx.confirm();
        else { app.sfx.fail(); }
        feedback.append(
          h('p', { style: { marginTop: '14px' } }, h('strong', { text: ok ? 'Correct! ' : 'Not quite. ', style: { color: ok ? 'var(--green)' : 'var(--red)' } }), quiz.why),
          h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Continue', 'data-test': 'quiz-continue', on: { click: () => { app.sfx.tap(); o.close(); resolve(ok); } } })),
        );
        feedback.querySelector<HTMLElement>('button')?.focus();
      });
      opts.append(b);
    });
  });
}

function txLink(url: string | null): HTMLElement | null {
  if (!url) return null;
  return h('a', { class: 'txlink', href: url, target: '_blank', rel: 'noopener', 'data-test': 'explorer' }, '↗ See it on stellar.expert');
}

function waitClick(btn: HTMLElement): Promise<void> {
  return new Promise((r) => btn.addEventListener('click', () => r(), { once: true }));
}

export const planetScreen: Screen<{ id: PlanetId }> = (app, root, { id }) => {
  const def: PlanetDef = PLANET_DEFS[id];
  const reduced = reducedMotion();
  const e2e = isE2E();
  let alive = true;
  const cleanups: (() => void)[] = [];

  const timerChip = h('span', { class: 'chip timer', text: '0.00s' });
  const goalChip = h('span', { class: 'chip goal' });
  const hud = h('div', { class: 'hud' }, goalChip, timerChip);
  hud.hidden = true;
  const stage = h('div', { class: 'stage', 'data-test': 'stage' });
  root.append(
    topBar(app, `${def.n} · ${def.name.toUpperCase()}`, () => app.go({ name: 'map' })),
    h('div', { class: 'scene' }, stage),
  );
  root.classList.add('planet-screen');
  stage.append(hud);
  const gc = new GameCanvas(stage);

  const tx = new TxRunner((e) => recoverFor(app, id, e.kind));
  let txHash: string | null = null;
  cleanups.push(txBar(stage, tx, def.txPending, def.txDone, () => txHash, () => app.sfx.tap()));

  // clock
  let t0 = 0, running = false, stopped = 0;
  const stopTick = loop(() => {
    if (running) timerChip.textContent = fmtTime(performance.now() - t0);
  });
  cleanups.push(stopTick);

  // intro scene loop
  let intro: (() => void) | null = loop((_, t) => {
    drawBackdrop(gc, def.look, t);
    const gy = groundY(gc.H);
    const bob = reduced ? 0 : Math.round(Math.sin(t / 260) * 1.5);
    gc.drawChar(def.npc, gc.W * 0.28, gy + bob + 2, false, gc.unit + 1);
    gc.drawChar(app.progress.avatar, gc.W * 0.72, gy + 2, true, gc.unit + 1);
  });

  async function run(): Promise<void> {
    let lines = def.lines;
    if (id === 'trust') {
      // the real issuer's domain comes from the chain
      const opts = await app.chain.trustOptions().catch(() => []);
      const real = opts.find((o) => o.isReal);
      lines = lines.map((l) => l.replace('{domain}', real?.homeDomain ?? 'the official domain'));
      shared.trustOptions = opts;
    }
    const skipBtn = h('button', { class: 'btn ghost icon', text: 'Skip', 'aria-label': 'Skip dialogue', 'data-test': 'skip', style: { position: 'absolute', right: '8px', bottom: '8px', zIndex: '7', minHeight: '36px', fontSize: '.75em' } });
    stage.append(skipBtn);
    const d = dialogue(stage, def.npcName, lines, app.sfx, id === 'birth' ? 1.4 : id === 'fuel' ? 0.8 : 1);
    skipBtn.addEventListener('click', () => d.skip());
    await d.done;
    skipBtn.remove();
    if (!alive) return;
    hud.hidden = false;
    goalChip.textContent = def.goal;
    intro?.();
    intro = null;
    drawBackdrop(gc, def.look, 0);
    await countdown(stage, app.sfx, e2e || reduced);
    if (!alive) return;
    const game = MINIGAMES[id]({
      app, stage, gc, tx, def, reduced, e2e,
      setGoal: (t) => (goalChip.textContent = t),
      startClock: () => { t0 = performance.now(); running = true; },
      stopClock: () => { if (running) { running = false; stopped = performance.now() - t0; timerChip.textContent = fmtTime(stopped); } return stopped; },
      setTxHash: (hh) => (txHash = hh),
    });
    cleanups.push(() => game.destroy());
    const result = await game.done;
    if (!alive) return;
    hud.hidden = true;
    await sleep(reduced || e2e ? 50 : 500);
    if (result.giftLink) await giftPanel(result.giftLink);
    await cardPanel(result);
    if (!alive) return;
    const quizOk = await quizPanel(stage, def.quiz, app);
    if (!alive) return;
    resultPanel(result, quizOk);
  }

  async function giftPanel(link: string): Promise<void> {
    const input = h('input', { value: link, readonly: true, 'aria-label': 'Gift link', 'data-test': 'gift-link' });
    const copy = h('button', { class: 'btn cyan', text: 'Copy' });
    copy.addEventListener('click', async () => {
      input.select();
      try { await navigator.clipboard.writeText(link); app.toast('Gift link copied!'); } catch { app.toast('Select the link and copy it'); }
      app.sfx.coin();
    });
    const next = h('button', { class: 'btn', text: 'Done', 'data-test': 'gift-done' });
    const row = h('div', { class: 'row' });
    if (typeof navigator.share === 'function') {
      row.append(h('button', { class: 'btn pink', text: 'Share', on: { click: () => void navigator.share({ title: 'A Stellar gift for you', text: 'I sealed some test XLM in this link. Open it to claim it and play Stellar Orbit!', url: link }).catch(() => {}) } }));
    }
    row.append(next);
    const o = overlay(stage,
      h('span', { class: 'kicker', text: 'YOUR GIFT IS SEALED' }),
      h('h2', { text: 'Send this link to a friend' }),
      h('p', { text: 'Whoever opens it first claims the XLM inside and starts playing. Treat it like cash!' }),
      h('div', { class: 'linkbox' }, input, copy),
      row,
    );
    await waitClick(next);
    app.sfx.tap();
    o.close();
  }

  async function cardPanel(r: MiniResult): Promise<void> {
    const next = h('button', { class: 'btn', text: 'Quiz time →', 'data-test': 'card-next' });
    const pub = app.chain.publicKey();
    const o = overlay(stage,
      h('span', { class: 'kicker', text: 'WHAT JUST HAPPENED ON STELLAR' }),
      h('h2', { text: def.card.title }),
      h('p', { text: def.card.body }),
      id === 'birth' && pub ? h('p', {}, h('span', { class: 'kicker', text: 'YOUR ADDRESS' }), h('span', { class: 'mono', text: pub })) : null,
      txLink(r.txUrl) ?? h('span'),
      h('div', { class: 'row' }, next),
    );
    await waitClick(next);
    app.sfx.tap();
    o.close();
  }

  function resultPanel(r: MiniResult, quizOk: boolean): void {
    const before = unlockedAvatars(app.progress).length;
    const rec = recordRun(app.progress, id, { ms: r.ms, skill: r.skill, quizCorrect: quizOk });
    app.progress.txs[id] = r.txUrl ?? '';
    app.save();
    const newChars = unlockedAvatars(app.progress).length - before;
    const stars = h('div', { class: 'stars-row' });
    for (let i = 0; i < 3; i++) stars.append(starIcon(i < rec.stars, 'xl'));
    const nextStop = currentStop(app.progress);
    const idx = PLANETS.indexOf(id);
    const nextLabel = idx < PLANETS.length - 1 ? `Next: ${PLANET_DEFS[PLANETS[idx + 1]].name} →` : 'To the Dojo →';
    const nextBtn = h('button', { class: 'btn big', text: nextLabel, 'data-test': 'next' });
    const again = h('button', { class: 'btn ghost', text: 'Replay', 'data-test': 'replay' });
    const mapBtn = h('button', { class: 'btn ghost', text: 'Map', 'data-test': 'to-map' });
    const item = (label: string, ok: boolean) => h('li', {}, h('span', { text: label }), h('span', { class: ok ? 'ok' : 'no', text: ok ? '✓' : '–' }));
    overlay(stage,
      h('span', { class: 'kicker', text: `PLANET ${def.n} COMPLETE` }),
      h('h2', { text: rec.stars === 3 ? 'Perfect orbit!' : rec.stars === 2 ? 'Great flying!' : 'Planet cleared!', style: { textAlign: 'center' } }),
      stars,
      h('ul', { class: 'result-list' },
        item('Planet cleared', true),
        item(def.skillLabel, r.skill),
        item('Quiz', quizOk),
        h('li', {}, h('span', { text: 'Time' }), h('span', {}, rec.newBestTime ? h('span', { class: 'newbest', text: 'NEW BEST ' }) : '', fmtTime(r.ms))),
      ),
      newChars > 0 ? h('p', { style: { color: 'var(--green)', textAlign: 'center' }, text: `+${newChars} new hero${newChars > 1 ? 'es' : ''} unlocked! ${totalStars(app.progress)} of ${CHARS.length - 1} stars to unlock everyone.` }) : '',
      h('div', { class: 'row center' }, again, mapBtn, nextBtn),
    );
    app.sfx.fanfare();
    for (let i = 0; i < rec.stars; i++) setTimeout(() => app.sfx.star(i), 350 * i + 200);
    again.addEventListener('click', () => { app.sfx.tap(); app.go({ name: 'planet', id }); });
    mapBtn.addEventListener('click', () => { app.sfx.back(); app.go({ name: 'map' }); });
    nextBtn.addEventListener('click', () => {
      app.sfx.select();
      if (idx < PLANETS.length - 1) app.go({ name: 'planet', id: PLANETS[idx + 1] });
      else app.go(nextStop === 'dojo' ? { name: 'dojo' } : { name: 'map' });
    });
  }

  void run();

  return () => {
    alive = false;
    intro?.();
    for (const c of cleanups) c();
    tx.dispose();
    gc.destroy();
    delete window.__soWin;
  };
};
