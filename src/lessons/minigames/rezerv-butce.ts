// 1. Two fixed 0.5 XLM base reserves keep an account open.
// 2. A trustline, offer or data entry locks another 0.5 XLM.
// 3. Removing an unused entry frees its reserve.
// 4. Pay at least 100 stroops before every operation, even removal.
// 5. Busy networks raise fees. Waiting can keep a plan affordable.
// 6. Plan the order of removals, builds and fees across several stops.
import type { Minigame, MinigameResult } from '../../game/types';
import type { GameContext } from './donen-yol';
import { animator, frame, keys } from './frame';
import { howTo } from './coach';
import { howSteps } from './how-steps';
import { ease } from './scene';
import {
  available, failures, FEE, levels, network, points, preview, sites, spare, start, xlm,
  type Move, type Site,
} from './reserve';
import { cargo, destination, height, home, icon, KEEL, palette, scene, tileCenter, type Position } from './reserve-art';
import './reserve.css';

export function mount(el: HTMLElement, game: Minigame, ctx: GameContext): Promise<MinigameResult> {
  if (game.variant !== 'base' || game.rounds !== levels.length || Object.keys(game.params).length)
    throw new Error('Unsupported Reserve Budget configuration');

  return new Promise(resolve => {
    const controller = new AbortController();
    const { signal } = controller;
    const f = frame(el, ctx.title ?? 'Fuel & Reserve', 'reserve-game');
    const animate = animator(signal, ctx.reduced);
    let index = 0, lives = 3, score = 0, streak = 0;
    let level = levels[index], state = start(level);
    let phase: 'intro' | 'play' | 'moving' | 'lost' | 'won' = 'intro';
    let selected: Site | undefined, hover: Site | undefined;
    let wick: Position = home;
    let started = performance.now(), levelStart = started;
    let timer = 0, shownFee = FEE;

    function finish(won: boolean) {
      if (signal.aborted) return;
      clearInterval(timer);
      controller.abort();
      resolve({ won, score, ms: Math.round(performance.now() - started) });
    }
    ctx.signal.addEventListener('abort', () => finish(false), { once: true, signal });
    ctx.onWinHook?.(() => { score = game.goodScore + 100; finish(true); });

    const now = () => performance.now() - levelStart;
    const amount = (n: number) => xlm(n, !!level.showFees);
    const translate = (target: string, x: number, y: number) =>
      f.get<SVGElement>(target).setAttribute('transform', `translate(${x} ${y})`);

    function hud() {
      f.hud(index + 1, levels.length, lives, score);
      f.get('.round').textContent = `Level ${index + 1} / ${levels.length}`;
      const leg = Math.min(state.leg, level.legs.length - 1);
      const stop = level.legs.length > 1 ? `Stop ${leg+1}/${level.legs.length} · ` : '';
      f.prompt(stop + level.legs[leg].goal);
    }

    function position(y: number) {
      translate('.raft', 0, y);
      translate('.altitude', 0, y + KEEL);
    }

    function controls() {
      f.controls.classList.toggle('meters-first', level.focus === 'fee' || level.focus === 'spare');
      const buttons = level.choices.map((id, i) => {
        const { label, kind } = sites[id];
        return `<button data-site="${id}" aria-pressed="false" aria-keyshortcuts="${i+1}">
          ${icon(kind)}<strong>${label}</strong><small>${palette[kind].short}</small>
        </button>`;
      });
      f.controls.innerHTML = `<div class="wishes" role="group" aria-label="Island sites">${buttons.join('')}</div>
        <div class="flight">
          <span class="spare">Spare <b></b> XLM</span>
          ${level.showFees ? '<span class="bid"></span>' : ''}
          <small>example numbers</small>
        </div>
        <button class="primary confirm" disabled>Choose a site</button>`;
    }

    function paintSites() {
      for (const id of level.choices) {
        const b = f.get<HTMLButtonElement>(`[data-site="${id}"]`);
        b.disabled = !available(state, id);
        b.classList.toggle('standing', state.built.includes(id));
        const verb = b.disabled ? 'Gone' : state.built.includes(id) ? 'Remove' : 'Build';
        b.querySelector('small')!.textContent = b.disabled ? verb : palette[sites[id].kind].short;
        b.setAttribute('aria-label', `${verb} ${sites[id].label}, ${palette[sites[id].kind].name}`);
      }
    }

    // One caption, attached to the control it explains. The tip follows its
    // target even if the caption has to slide in from a phone's edge.
    function caption(text: string, target: HTMLElement) {
      clearCaption();
      const label = document.createElement('div');
      label.className = 'reserve-caption';
      label.setAttribute('role','status');
      label.textContent = text;
      f.controls.append(label);
      target.classList.add('spotlight');
      const place = () => {
        const box = f.controls.getBoundingClientRect(), anchor = target.getBoundingClientRect();
        const tip = anchor.left - box.left + anchor.width / 2;
        const left = Math.max(0, Math.min(box.width - label.offsetWidth, tip - label.offsetWidth / 2));
        label.style.left = left + 'px';
        label.style.setProperty('--tip', (tip - left) + 'px');
      };
      place();
      const observer = new ResizeObserver(place);
      observer.observe(f.controls);
      clearCaption = () => {
        observer.disconnect();
        label.remove();
        target.classList.remove('spotlight');
      };
    }
    let clearCaption = () => {};
    signal.addEventListener('abort', () => clearCaption(), { once: true });

    function showSpare(n: number) {
      f.get('.spare b').textContent = amount(n);
    }

    function project() {
      const id = hover ?? selected;
      const ghost = f.get<SVGGElement>('.projection');
      const confirm = f.get<HTMLButtonElement>('.confirm');
      f.root.querySelectorAll<HTMLButtonElement>('[data-site]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.site === selected));
      });
      confirm.disabled = !selected;
      ghost.setAttribute('visibility', id ? 'visible' : 'hidden');
      f.root.querySelectorAll('[data-cargo]').forEach(node => node.classList.remove('leaving'));
      confirm.classList.remove('risk');
      if (!id) {
        confirm.textContent = 'Choose a site';
        return;
      }
      const move = preview(level, state, id, shownFee);
      const after = spare(move.state);
      const y = move.fail ? height(0) + 10 : height(after);
      translate('.projection', 0, y);
      ghost.classList.toggle('risk', !!move.fail);
      f.get('.ghost-cargo').innerHTML = move.remove ? '' : cargo([id]);
      if (move.remove) f.get(`.raft [data-cargo="${id}"]`).classList.add('leaving');
      const verb = move.remove ? 'Remove' : 'Build';
      const result = move.fail ? (move.fail === 'fee' ? 'No fee left' : 'Sinks') : `Spare ${amount(after)} XLM`;
      confirm.classList.toggle('risk', !!move.fail);
      confirm.textContent = `${verb} ${sites[id].label}  ${move.remove ? '↑' : '↓'}  ·  ${result}`;
    }

    function price() {
      const {fee, remaining} = network(level, now());
      if (level.showFees) {
        const bid = f.get('.bid');
        const busy = fee !== FEE;
        bid.classList.toggle('busy', busy);
        const feeLabel = busy ? 'Busy · 0.05 XLM' : 'Fee · 100 stroops';
        bid.textContent = feeLabel + (level.surge ? ` · ${Math.ceil(remaining / 1000)}s` : '');
        bid.style.setProperty('--window', (remaining / (busy ? 3500 : 5500) * 100) + '%');
      }
      if (shownFee !== fee) {
        shownFee = fee;
        if (phase === 'play') project();
      }
    }

    function ready() {
      phase = 'play';
      levelStart = performance.now();
      shownFee = FEE;
      price();
      if (level.surge) timer = window.setInterval(price, 100);
      const focus = level.focus === 'fee' ? '.bid' : level.focus === 'spare' ? '.spare' : `[data-site="${level.focus}"]`;
      caption(level.caption, f.get(focus));
    }

    function reset() {
      level = levels[index];
      state = start(level);
      selected = hover = undefined;
      wick = home;
      hud();
      f.stage.innerHTML = scene();
      f.get('.cargo-layer').innerHTML = cargo(state.built);
      translate('.wick', ...wick);
      position(height(spare(state)));
      controls();
      showSpare(spare(state));
      paintSites();
      if (phase !== 'intro') ready();
      else price();
    }

    function select(id: Site) {
      if (phase !== 'play' || !available(state,id)) return;
      clearCaption();
      hover = undefined;
      selected = id;
      ctx.sfx('turn');
      project();
      if (index === 0) caption('Press Build Gate. The trustline lowers the island by 0.5 XLM.', f.get('[data-site=gate]'));
    }

    async function walk(id: Site) {
      const [x,y] = destination(id), [fromX,fromY] = wick;
      const distance = Math.hypot(x - fromX, y - fromY);
      if (distance < 1) return;
      await animate(380 + distance * 1.8, t => {
        const h = Math.abs(Math.sin(t * Math.max(3, Math.round(distance/34)) * Math.PI)) * 8;
        translate('.wick', fromX + (x-fromX)*ease(t), fromY + (y-fromY)*ease(t) - h);
      });
      wick = [x,y];
    }

    async function motion(move: Move, id: Site) {
      const from = height(spare(state)), to = height(spare(move.state));
      const [x,y] = tileCenter(sites[id].tile);
      const puff = f.get<SVGGElement>('.fee-puff');
      const feeText = !level.showFees ? 'Fee' : move.fee === FEE ? '−100 stroops' : '−0.05 XLM';
      puff.innerHTML = `<rect x="-92" y="-25" width="184" height="44" rx="22" fill="#fffaed"/>
        <text y="6" fill="#964936" font-size="24">${feeText}</text>
        <circle cx="-48" cy="28" r="7" fill="#fff5da"/><circle cx="-66" cy="38" r="4" fill="#fff5da"/>`;
      f.get('.cargo-layer').innerHTML = cargo(move.state.built);
      const placed = f.root.querySelector<SVGGElement>(`.raft [data-cargo="${id}"]`);
      await animate(800, t => {
        const fall = ease(Math.min(1,t * 1.6));
        position(from + (to-from)*fall + 8*Math.sin(t*Math.PI));
        showSpare(Math.round(spare(state) + (spare(move.state)-spare(state))*fall));
        placed?.setAttribute('transform', `translate(0 ${-62*(1-fall)})`);
        translate('.fee-puff', x, y+from-114-55*t);
        puff.style.opacity = String(Math.min(1,(1-t)*4));
      });
      if (signal.aborted) return;
      puff.replaceChildren();
      if (move.fail) {
        ctx.sfx('loss');
        f.get('.reserve').classList.add('sinking');
        await animate(720, t => position(to + (height(0)+160-to)*ease(t)));
      } else if (move.visit) {
        await walk(move.visit);
        if (!signal.aborted) ctx.sfx('pickup');
      }
    }

    function result(move: Move) {
      clearInterval(timer);
      let title, text, button;
      if (move.fail) {
        phase = 'lost';
        lives--;
        title = 'The island sank';
        text = failures[move.fail];
        button = lives ? 'Retry level' : 'Restart level';
        if (!lives) streak = 0;
      } else {
        phase = 'won';
        const award = points(state, now(), streak);
        score += award;
        title = `+${award} points`;
        text = level.learned;
        button = 'Continue';
        ctx.sfx('win');
      }
      hud();
      f.controls.classList.remove('meters-first');
      f.controls.innerHTML = `<div class="reserve-strip" role="${move.fail ? 'alert' : 'status'}">
        <h2>${title}</h2><p>${text}</p></div>
        <button class="primary ${move.fail ? 'retry' : 'continue'}">${button}</button>`;
      f.get<HTMLButtonElement>('.controls button').focus({preventScroll:true});
    }

    async function commit() {
      if (!selected || phase !== 'play') return;
      if (hover && hover !== selected) { select(hover); return; }
      // A price change just before a tap must not buy an unpreviewed surge.
      if (network(level, now()).fee !== shownFee) { price(); return; }
      clearCaption();
      const id = selected, move = preview(level, state, id, shownFee);
      phase = 'moving';
      selected = hover = undefined;
      project();
      f.controls.inert = true;
      const previousLeg = state.leg;
      await motion(move, id);
      if (signal.aborted) return;
      f.controls.inert = false;
      state = move.state;
      if (move.fail || move.won) { result(move); return; }
      // Switching the same site on and off must not farm points.
      if (previousLeg !== state.leg) streak = Math.max(streak, state.leg);
      hud();
      paintSites();
      phase = 'play';
      if (previousLeg !== state.leg && !ctx.reduced) {
        f.get('.prompt').animate([{ opacity: .35 }, {opacity:1}], 400);
      }
    }

    function advance() {
      if (phase === 'won') {
        if (index === levels.length - 1) { finish(true); return; }
        index++;
        lives = 3;
        streak = 0;
      } else if (phase === 'lost') {
        if (!lives) lives = 3;
      } else return;
      reset();
    }

    function target(e: Event) {
      return (e.target as Element).closest<HTMLElement>('[data-site], .raft [data-cargo]');
    }
    const siteOf = (b: HTMLElement) => (b.dataset.site ?? b.dataset.cargo) as Site;
    f.root.addEventListener('pointerover', e => {
      if (phase !== 'play' || e.pointerType !== 'mouse') return;
      const b = target(e);
      const id = b && available(state, siteOf(b)) ? siteOf(b) : undefined;
      if (id !== hover) { hover = id; project(); }
    }, {signal});
    f.root.addEventListener('pointerleave', () => {
      if (phase === 'play' && hover) { hover = undefined; project(); }
    }, {signal});
    f.root.addEventListener('click', e => {
      const b = target(e);
      if (b) select(siteOf(b));
      else if ((e.target as Element).closest('.confirm')) void commit();
      else if ((e.target as Element).closest('.retry, .continue')) advance();
    }, {signal});
    keys(signal, e => {
      if (phase === 'intro' || e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (phase !== 'play') advance();
        else {
          const b = target(e);
          if (b && siteOf(b) !== selected) select(siteOf(b));
          else void commit();
        }
        return true;
      }
      if (phase !== 'play') return;
      if (/^[1-5]$/.test(e.key)) {
        const id = level.choices[Number(e.key)-1];
        if (id && available(state,id)) {
          select(id);
          f.get<HTMLButtonElement>(`[data-site="${id}"]`).focus({preventScroll:true});
        }
        return true;
      }
      if (e.key.startsWith('Arrow')) {
        const choices = level.choices.filter(id => available(state,id));
        const step = ['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1;
        const cursor = selected ? choices.indexOf(selected) : step < 0 ? 0 : -1;
        const id = choices[(cursor + step + choices.length) % choices.length];
        select(id);
        f.get<HTMLButtonElement>(`[data-site="${id}"]`).focus({preventScroll:true});
        return true;
      }
    });
    reset();
    void howTo(f.root, howSteps['rezerv-butce'], signal).then(() => {
      if (signal.aborted) return;
      started = performance.now();
      ready();
    });
  });
}
