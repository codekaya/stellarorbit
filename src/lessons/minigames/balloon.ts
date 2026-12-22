// One unit of course distance is one second of normal flight. Y is the
// basket rim in a 720-unit sky, independent of screen width and frame rate.
export const STEP = 1 / 60;
export const TANK = 2.75;
export const checkpoints = [0, 15, 31, 47];
export type Asset = 'USDC' | 'EURC' | 'AQUA';
type Level = 1 | 2;
type Parcel = { at: number; y: number; asset: Asset };
type Bank = { at: number; top: number; bottom: number; hit?: number };
type Lumen = { at: number; y: number; taken?: number; scored?: boolean };
export interface Flight {
  level: Level;
  end: number;
  time: number;
  at: number;
  y: number;
  speed: number;
  burn: boolean;
  heat: number;
  swing: number;
  fuel: number;
  cargo: Asset[];
  parcels: Parcel[];
  falling: { asset: Asset; y: number; time: number }[];
  banks: Bank[];
  lumens: Lumen[];
  points: number;
  caption: string;
  until: number;
  held: number;
  hooked: boolean;
  dropped: boolean;
  warned: boolean;
  flash: number;
  checkpoint: number;
  returning: number;
  relaunch: number;
  landing: number;
  done: boolean;
}

export const reserve = (f: Flight) => 1 + .5 * f.cargo.length;
export const crateY = (index: number) => 47 + index * 40;

// Smooth turns leave time to change direction before the next arc.
const paths = {
  1: [[0,455],[5,343],[11,481],[16,360],[22,526],[29,343],[34,465],[37,403],[40,480]],
  2: [[0,451],[5,354],[9,460],[15,350],[20,484],[24,351],[31,469],[36,353],[40,474],[47,348],[52,475],[56,369],[60,480]],
};

export function line(level: Level, at: number) {
  const path = paths[level];
  for (let i = 1; i < path.length; i++) {
    const [end, to] = path[i];
    const [start, from] = path[i-1];
    if (at <= end) return from + (to-from) * (.5-.5*Math.cos(Math.PI*(at-start)/(end-start)));
  }
  return 480;
}

export function flight(level: Level): Flight {
  const first = level === 1;
  const end = first ? 40 : 60;
  const lumens: Lumen[] = [];
  for (let at = 1; at <= end - 3; at++) {
    if (first ? at >= 15 && at < 22 : [9,24,40,41,42,43].includes(at)) continue;
    lumens.push({ at, y: line(level, at) - 48 });
  }
  const banks = (first ? [10,29] : [5,19,29,36,45,55]).map(at => {
    const y = line(level, at);
    return { at, top: Math.max(123, y - 265), bottom: Math.min(554, y + 100) };
  });
  return {
    level, end, time: 0, at: 0, y: line(level,0), speed: 0,
    burn: false, heat: 0, swing: 0, fuel: TANK,
    cargo: [], falling: [], banks, lumens, points: 0,
    parcels: first ? [] : [
      { at: 9, y: 460, asset: 'USDC' },
      { at: 24, y: 450, asset: 'EURC' },
      { at: 40, y: 240, asset: 'AQUA' },
    ],
    caption: first ? 'Hold to rise' : 'Bring USDC to the gate.',
    until: 3, held: 0, hooked: false, dropped: false, warned: false, flash: 0,
    checkpoint: 0, returning: 0, relaunch: 0, landing: 0, done: false,
  };
}

function say(f: Flight, text: string) {
  f.caption = text;
  f.until = f.time + 3;
}

export function drop(f: Flight, index = f.cargo.findIndex(asset => asset !== 'USDC')) {
  if (f.returning || f.landing || !f.cargo.length) return;
  if (index < 0) index = f.cargo.length - 1;
  const [asset] = f.cargo.splice(index, 1);
  f.falling.push({ asset, y: f.y + crateY(index), time: f.time });
  f.flash = 0;
  f.warned = false;
  say(f, f.dropped ? '' : 'Lock released.');
  f.dropped = true;
}

function returnToLamp(f: Flight, why: string) {
  f.returning = 1.65;
  f.burn = false;
  say(f, why);
}

function restart(f: Flight) {
  f.at = f.checkpoint;
  f.relaunch = .3;
  f.y = line(f.level, f.at);
  f.speed = 0;
  f.fuel = TANK;
  f.warned = false;
  for (const l of f.lumens) if (l.at > f.at) l.taken = undefined;
  for (const b of f.banks) if (b.at > f.at) b.hit = undefined;
  // A second parachute comes down to meet the basket on the final approach.
  if (f.at === 47 && !f.cargo.includes('USDC') && !f.parcels.some(p => p.at === 52))
    f.parcels.push({ at: 52, asset: 'USDC', y: 370 });
}

function collect(f: Flight) {
  for (const l of f.lumens) {
    if (l.taken || Math.abs(l.at - f.at) > .42) continue;
    const rescue = f.level === 1 && l.at >= 22 && l.at <= 24;
    if (!rescue && Math.abs(l.y - f.y + 48) > 74) continue;
    l.taken = f.time;
    if (!l.scored) f.points += 10;
    l.scored = true;
    f.fuel = Math.min(TANK, f.fuel + (rescue ? .51 : .19));
  }
  for (const p of f.parcels) {
    if (p.at === 52 && p.at - f.at < 2) p.y += (f.y - p.y) * .065;
    if (Math.abs(p.at - f.at) > .32 || p.y - f.y > 55 || f.y - p.y > 202) continue;
    if (f.fuel < reserve(f) + .5) continue;
    f.cargo.push(p.asset);
    f.parcels.splice(f.parcels.indexOf(p), 1);
    if (!f.hooked) say(f, 'Each trustline locks 0.5 XLM.');
    f.hooked = true;
    f.warned = false;
    break;
  }
  for (const b of f.banks) {
    if (b.hit || Math.abs(b.at - f.at) > .72) continue;
    const above = f.y - 198 < b.top;
    if (!above && f.y + 22 < b.bottom) continue;
    b.hit = f.time;
    f.speed = above ? 113 : -137;
    f.fuel = Math.max(reserve(f), f.fuel - .13);
  }
}

export function step(f: Flight, hold: boolean, reduced = false) {
  if (f.done) return;
  f.time += STEP;
  if (f.time >= f.until) f.caption = '';
  f.heat += (Number(f.burn) - f.heat) * .24;
  f.swing += (f.speed / 110 - f.swing) * .055;
  if (f.falling.length && f.time - f.falling[0].time > 1.5) f.falling.shift();
  if (f.returning) {
    f.returning = Math.max(0, f.returning - STEP);
    f.y += (696 - f.y) * .052;
    if (!f.returning) restart(f);
    return;
  }
  f.relaunch = Math.max(0, f.relaunch - STEP);
  if (f.landing) {
    f.landing += STEP;
    if (f.landing >= 1.55) {
      f.done = true;
      if (f.level === 2 && f.cargo.length === 1) f.points += 200;
    }
    return;
  }

  const dt = STEP * (reduced ? .78 : 1);
  f.at = Math.min(f.end, f.at + dt);
  if (hold) f.held += STEP;
  if (f.held > .1 && f.caption === 'Hold to rise') f.caption = '';
  const first = f.level === 1;
  const approach = f.at >= f.end - 2.5;
  if (!first && approach && !f.cargo.includes('USDC')) {
    returnToLamp(f, 'Missing USDC. Back to the lantern.');
    return;
  }

  // The headwind burns through the last gold even on an idle first flight.
  const wind = first && f.at >= 16 && f.at < 20;
  const lock = reserve(f);
  const cost = wind ? .46 : hold ? (first ? .093 : .24) : .038;
  if (!approach) f.fuel = Math.max(lock, f.fuel - dt * cost);
  collect(f);
  if (!first) {
    for (const at of checkpoints) {
      if (at <= f.checkpoint || at > f.at) continue;
      f.checkpoint = at;
      f.fuel = TANK;
    }
    if (f.cargo.length && f.fuel - reserve(f) < .4 && !f.warned && !approach && !f.caption) {
      say(f, 'Tap a crate to drop it');
      f.warned = true;
    }
  }
  const empty = f.fuel <= reserve(f);
  if (empty && !f.flash) {
    f.flash = f.time;
    if (first && f.at <= 22) say(f, '1 XLM always stays locked.');
  }
  if (!empty) {
    if (f.flash && first) f.caption = '';
    f.flash = 0;
  }
  if (empty && !first && !approach && f.time - f.flash > 1.15) {
    returnToLamp(f, 'Only reserve left. Back to the lantern.');
    return;
  }
  f.burn = !empty && (hold || wind) && !approach;
  // Let the player read the first cue before the full downward drift.
  const sink = f.held || f.at > 2.5 ? 89 : 24;
  const target = approach ? 0 : hold && f.burn ? -124 : sink;
  f.speed += (target - f.speed) * (1 - Math.exp(-dt * 5.2));
  f.y = Math.max(304, Math.min(549, f.y + f.speed * dt));
  if (f.y === 304 || f.y === 549) f.speed = 0;
  if (approach) {
    f.y += (480 - f.y) * Math.min(1, dt * 5 / (f.end - f.at + dt));
    f.speed = 0;
  }
  if (f.at >= f.end) {
    f.landing = STEP;
    f.caption = '';
  }
}
