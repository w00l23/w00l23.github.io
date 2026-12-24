// Now Light 🎞️, its ghost side: the train, the flame horse, the sailboat and the grandmother orca; when one comes and
// how it moves (no browser needed), how each is painted, and createGhostSide, which sets them behind the film.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { NOWLIGHT, STRIP_M, rng, crAt, sstep, clamp01, deerPainter, createForest, createDeerWalk, DEER_BOX, createCrowSide } = parts;

// ---- The ghost side (no browser needed) -------------------------------------------
// Apparitions just behind the film: part sharp lines, part smoke. A ghost is
//   lines   a few small flat pictures of sharp glowing lines (a wheel, a rail),
//           cut from one sheet (GHOST_CELL)
//   puffs   soft round puffs of pale smoke, each held to a part of the ghost,
//           until the ghost breaks up: then each is let go as a speck of dust,
//           drifts slowly and fades out
// One pool of puffs serves every ghost (GHOST.POOL), used again each time.
// To add a ghost (a whale, a bird, a lantern): its lines get a place on the
// sheet (GHOST_SHEET and ghostCell; they are painted in ghostSheet, below), its shape a list like
// GHOST_TRAIN's, and its movement a step like `trains` in createGhosts.
const GHOST_CELL = { rail: 0, beam: 1, engine: 2, coach: 3, wheel: 4, puff: 5, window: 6 };   // the sheet: four across, two down
const GHOST_SHEET = [2048, 1024];
const GHOST_BOX = { engine: [-0.52, 0.64, -0.02, 0.66], coach: [-0.44, 0.44, 0.02, 0.52] };   // what of the train's own size the engine's and a car's painting covers: x0, x1, y0, y1
function ghostCell(cell, out){           // a place on the sheet, as the picture's own u0, v0, u1, v1 (a hair inside it)
  const cx = cell % 4, cy = (cell - cx)/4, pad = 2;
  out[0] = cx/4 + pad/GHOST_SHEET[0]; out[1] = 1 - (cy + 1)/2 + pad/GHOST_SHEET[1]; out[2] = (cx + 1)/4 - pad/GHOST_SHEET[0]; out[3] = 1 - cy/2 - pad/GHOST_SHEET[1];
  return out;
}
// The train, from its side, running to the right: x along it and y up from the
// rail, in its own size (1: about the engine's length). It is a ghost of smoke:
// each car is boxes of puffs [x0, x1, y0, y1, how many] for its body, `edge`
// lines [x, y, x, y, ...] that beads of smoke follow to form its shape, and
// `lit` windows [x, y] of warm smoke; its wheels are [x, radius].
// A coach: its arched roof and square ends.
const GHOST_COACH = [[-0.36, 0.14, -0.36, 0.385, -0.24, 0.412, -0.12, 0.428, 0, 0.433, 0.12, 0.428, 0.24, 0.412, 0.36, 0.385, 0.36, 0.14, -0.36, 0.14]];
// The engine: its cab and roof, boiler and round nose, chimney, dome and cowcatcher.
const GHOST_ENGINE = [
  [-0.44, 0.16, -0.44, 0.47, -0.12, 0.47, -0.12, 0.16], [-0.475, 0.49, -0.28, 0.525, -0.085, 0.49],
  [-0.12, 0.37, 0.265, 0.37], [0.355, 0.37, 0.4, 0.365, 0.44, 0.33, 0.45, 0.27, 0.43, 0.2, 0.4, 0.175], [-0.44, 0.155, 0.43, 0.155],
  [0.285, 0.37, 0.278, 0.475, 0.25, 0.54, 0.38, 0.54, 0.352, 0.475, 0.345, 0.37], [0.035, 0.37, 0.05, 0.41, 0.09, 0.428, 0.13, 0.41, 0.145, 0.37],
  [0.43, 0.155, 0.565, 0.045, 0.43, 0.045],
];
const GHOST_WINDOWS = [-0.24, -0.08, 0.08, 0.24].map(x => [x, 0.29]);
const GHOST_TRAIN = {
  cars: [
    { at: 0,     boxes: [[-0.44, -0.1, 0.17, 0.5, 17], [-0.1, 0.42, 0.17, 0.37, 20], [0.27, 0.36, 0.37, 0.54, 4], [0.03, 0.15, 0.37, 0.44, 2], [0.42, 0.55, 0.05, 0.2, 4]], wheels: [[-0.3, 0.085], [-0.08, 0.085], [0.14, 0.085], [0.41, 0.05]], edge: GHOST_ENGINE, lit: [[-0.335, 0.36], [-0.22, 0.36]] },   // the engine: its cab, boiler, chimney, dome and nose
    { at: -0.98, boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
    { at: -1.8,  boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
    { at: -2.62, boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
  ],
  chimney: [0.315, 0.56], lamp: [0.54, 0.3], front: 0.56, half: 0.4, ring: 0.78,   // half: from a car's middle to its end   // ring: a wheel's rim, as a share of its picture's half-width
  SPAN: 1.16, beam: 0.24,   // the beam's picture: this long, in the train's size, from the lamp; and of its height, each side of its middle
};
// The sentinel on his horse, a ghost of smoke as the train is. In his own
// units (1: about his horse's height at the withers), x forward and y up from
// the ground. riderPose(gait) is where he is at that moment of a gallop's
// stride (0..1; null: standing still): `bones`, each [x0, y0, r0, x1, y1, r1]
// with smoke held round it (r: how thick at each end), the four `hooves`, his
// horse's eye (`head`) and where he sits (`seat`). He rides: the horse rocks
// with its gallop, and he lifts out of the saddle and leans with it. RIDER_BONES says
// which bone is which, and how its smoke looks: n puffs, this bright, this gold.
const GHOST_RIDER = { front: 1.25, back: -1.35, hoof: 0.085 };
const RIDER_MAN = new Set(['torso', 'helm', 'thigh', 'shin', 'armUp', 'armLow', 'cape', 'capeEnd', 'plume', 'rein']);   // (the flame horse has no rider: these of riderPose's bones are not drawn)
const RIDER_BONES = [
  // name, puffs, light, gold
  ['rump', 44, 0.15, 0], ['chest', 40, 0.15, 0], ['neck', 34, 0.16, 0], ['head', 18, 0.2, 0], ['ear', 4, 0.2, 0],
  ['farHindUp', 9, 0.08, 0], ['farHindLow', 9, 0.09, 0], ['farForeUp', 9, 0.08, 0], ['farForeLow', 9, 0.09, 0],
  ['hindUp', 16, 0.15, 0], ['hindLow', 14, 0.18, 0], ['foreUp', 16, 0.15, 0], ['foreLow', 14, 0.18, 0],
  ['farHindFoot', 4, 0.1, 0], ['farForeFoot', 4, 0.1, 0], ['hindFoot', 5, 0.2, 0], ['foreFoot', 5, 0.2, 0],
  ['tail', 16, 0.13, 0], ['tailEnd', 18, 0.11, 0], ['mane', 20, 0.13, 0],
  ['torso', 30, 0.19, 0.15], ['helm', 12, 0.22, 0.15], ['thigh', 9, 0.18, 0.1], ['shin', 9, 0.18, 0.1], ['armUp', 8, 0.18, 0.1], ['armLow', 8, 0.2, 0.2],
  ['cape', 22, 0.11, 0], ['capeEnd', 20, 0.08, 0], ['plume', 14, 0.18, 0.9], ['rein', 8, 0.16, 0.7],
];
const TAIL_BONE = RIDER_BONES.findIndex(b => b[0] === 'tail'), TAIL_END = RIDER_BONES.findIndex(b => b[0] === 'tailEnd');   // (where its fire is born)
const tailDrop = te => te[4] - 0.1;
// where flames peel off the flame horse as it runs: [bone, how many in a hundred]
const FLARE_BONES = [['rump', 30], ['chest', 28], ['neck', 14], ['mane', 20], ['hindUp', 4], ['foreUp', 4]].map(([n, w]) => [RIDER_BONES.findIndex(b => b[0] === n), w]);   // how far its painted tail has fallen at its picture's edge, past its tail's tip (te: the tailEnd bone)
// A hoof through one stride, from the moment it lands: [when, x from the hip,
// y, the slope of its pastern]. It moves through these smoothly, never stopping
// dead: on the ground going back, tucked up behind, swung under and reached out.
const GALLOP = {
  fore: [[0, 0.38, 0.05, -1.05], [0.11, 0.1, 0.05, -0.9], [0.23, -0.2, 0.05, -1.1], [0.33, -0.38, 0.09, -1.7], [0.47, -0.3, 0.3, -2.5], [0.63, 0.0, 0.42, -2.3], [0.8, 0.38, 0.3, -1.2], [0.92, 0.48, 0.13, -0.85]],
  hind: [[0, 0.3, 0.05, -1.05], [0.12, 0.02, 0.05, -0.9], [0.25, -0.28, 0.05, -1.15], [0.36, -0.5, 0.11, -1.75], [0.51, -0.47, 0.27, -2.35], [0.67, -0.14, 0.31, -2.0], [0.83, 0.24, 0.23, -1.25], [0.93, 0.36, 0.11, -0.95]],
};
function gallopAt(keys, p){                              // [x, y, slope] at p (0..1), round and round
  const n = keys.length; let i = n - 1; while(i > 0 && keys[i][0] > p) i--;
  const key = k => { const w = Math.floor(k/n), q = keys[k - w*n]; return [q[0] + w, q[1], q[2], q[3]]; };
  const a = key(i), b = key(i + 1), z = key(i - 1), c = key(i + 2), h = b[0] - a[0], t = (p - a[0])/h, t2 = t*t, t3 = t2*t;
  return [1, 2, 3].map(j => (2*t3 - 3*t2 + 1)*a[j] + (t3 - 2*t2 + t)*h*(b[j] - z[j])/(b[0] - z[0]) + (3*t2 - 2*t3)*b[j] + (t3 - t2)*h*(c[j] - a[j])/(c[0] - a[0]));
}
function riderPose(gait){
  const TAU2 = Math.PI*2, run = gait !== null && gait !== undefined, ph = run ? gait : 0;
  const swing = at => run ? Math.cos(TAU2*(ph - at)) : 0, wave = (k, a) => run ? a*Math.sin(TAU2*(ph - k)) : 0;
  // the horse: highest as all four leave the ground, its nose up as its hind legs drive and down as its fore legs take it
  const bob = 0.045*swing(0.9), th = 0.075*swing(0.12), nod = 0.06*swing(0.7), ct = Math.cos(th), st = Math.sin(th);
  const on = (x, y) => [x*ct - (y - 0.9)*st, 0.9 + bob + x*st + (y - 0.9)*ct];          // a place on the horse
  const bone = (a, ra, b, rb) => [a[0], a[1], ra, b[0], b[1], rb];
  // A leg: its hoof on its way round the stride, the pastern above it, and the knee between that and the hip (forward in front, back behind).
  const leg = (hip, off, fore) => {
    const hx = hip[0], hy = hip[1], P = 0.11, L1 = 0.43, L2 = 0.4;
    const k_ = run ? gallopAt(fore ? GALLOP.fore : GALLOP.hind, (ph + off) % 1) : [(fore ? 0.07 : -0.08) + (off > 0.3 ? 0.05 : -0.05), 0.05, -1.2];
    const hoofY = Math.max(0.05, k_[1]), c = Math.cos(k_[2]), sn = Math.sin(k_[2]);
    let fx = hx + k_[0] - P*c, fy = hoofY - P*sn, dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy);
    if(d > L1 + L2 - 0.004){ dx *= (L1 + L2 - 0.004)/d; dy *= (L1 + L2 - 0.004)/d; d = L1 + L2 - 0.004; fx = hx + dx; fy = hy + dy; }
    const a = Math.acos(Math.max(-1, Math.min(1, (L1*L1 + d*d - L2*L2)/(2*L1*d)))), k = Math.atan2(dy, dx) + (fore ? a : -a);
    const kx = hx + L1*Math.cos(k), ky = hy + L1*Math.sin(k), tx = fx + P*c, ty = Math.max(0.04, fy + P*sn);
    return { up: [hx, hy, fore ? 0.11 : 0.15, kx, ky, 0.05], low: [kx, ky, 0.045, fx, fy, 0.032], foot: [fx, fy, 0.032, tx, ty, 0.045], hoof: [tx, ty] };
  };
  // (they land one after another: the two hind, the two fore, and then it is in the air)
  const hind = leg(on(-0.56, 0.86), 0.0, false), farHind = leg(on(-0.42, 0.9), 0.88, false), farFore = leg(on(0.5, 0.86), 0.64, true), fore = leg(on(0.36, 0.82), 0.52, true);
  // the man: he lifts out of the saddle and sits again, and leans forward as his horse's nose goes down
  const rise = run ? 0.045*(1 + swing(0.35)) : 0, lean = run ? 0.2 + 0.07*swing(0.6) : 0.02;
  const seat = on(-0.03, 1.13); seat[1] += rise;
  const up = (x, h) => [seat[0] + x + lean*h/0.55, seat[1] + h - 0.5*lean*lean*h];       // a place on him: x from his seat, h up from it
  const shoulder = up(0.12, 0.31), hand = on(0.42 + 0.5*nod, 1.27 + nod), mouth = on(1.08, 1.17 + 1.4*nod);
  const elbow = [(shoulder[0] + hand[0])/2 - 0.07, (shoulder[1] + hand[1])/2 - 0.09];
  const stirrup = on(0.16, 0.62), knee = [(seat[0] + stirrup[0])/2 + 0.19, (seat[1] + stirrup[1])/2 + 0.05];
  const lift = run ? 0 : -0.3, neckTop = on(0.8, 1.44 + nod), tailMid = on(-0.98, (run ? 1.1 : 0.9) + wave(0.25, 0.13));
  const capeMid = up(-0.38, 0.26 + lift*0.4 + wave(0.35, 0.12)), capeTip = up(-0.84 - lift*0.4, 0.2 + lift + wave(0.7, 0.2));
  const B = {
    rump: bone(on(-0.56, 0.9), 0.23, on(-0.06, 0.82), 0.22), chest: bone(on(-0.06, 0.82), 0.22, on(0.44, 0.87), 0.23),
    neck: bone(on(0.4, 0.98), 0.17, neckTop, 0.09), head: bone(on(0.82, 1.47 + nod), 0.1, on(1.13, 1.18 + 1.4*nod), 0.05), ear: bone(on(0.8, 1.55 + nod), 0.035, on(0.78, 1.72 + nod), 0.008),
    farHindUp: farHind.up, farHindLow: farHind.low, farForeUp: farFore.up, farForeLow: farFore.low, hindUp: hind.up, hindLow: hind.low, foreUp: fore.up, foreLow: fore.low,
    farHindFoot: farHind.foot, farForeFoot: farFore.foot, hindFoot: hind.foot, foreFoot: fore.foot,
    tail: bone(on(-0.72, 1.02), 0.06, tailMid, 0.1), tailEnd: bone(tailMid, 0.1, on(run ? -1.32 : -1.06, (run ? 0.86 : 0.42) + wave(0.55, 0.22)), 0.03),
    mane: bone(on(0.74, 1.66 + nod), 0.035, on(0.22, (run ? 1.24 : 1.14) + wave(0.4, 0.1)), 0.07),
    torso: bone(up(-0.02, 0.03), 0.12, up(0.12, 0.33), 0.14), helm: bone(up(0.17, 0.53), 0.11, up(0.2, 0.59), 0.09),
    thigh: bone(seat, 0.085, knee, 0.06), shin: bone(knee, 0.055, stirrup, 0.035),
    armUp: bone(shoulder, 0.065, elbow, 0.045), armLow: bone(elbow, 0.045, hand, 0.035),
    cape: bone(up(0.06, 0.31), 0.09, capeMid, 0.18), capeEnd: bone(capeMid, 0.18, capeTip, 0.07),
    plume: bone(up(0.18, 0.71), 0.045, up(-0.2, 0.71 + wave(0.3, 0.1)), 0.015),
    rein: bone(hand, 0.012, mouth, 0.008),
  };
  return { bones: RIDER_BONES.map(b => B[b[0]]), hooves: [hind.hoof, fore.hoof, farHind.hoof, farFore.hoof], head: on(0.93, 1.43 + nod), seat: seat };
}
// When one comes. step(dt, o) once a frame says 'rider', 'train' or null (the
// two take turns, he first); o: { on, playing, warm, ending, loud, quiet,
// solo, busy }:
//   on            the switch
//   loud, quiet   the dance's read: a loud part is on (its beginning is a big moment); the music has gone quiet again
//   solo          a solo is on (its beginning: a big moment too)
//   busy          a ghost is still there
// One comes at a big moment, but no sooner than GAP_S[0] after the last began.
// A big moment that falls sooner than that is kept in mind for as long as its
// part of the song lasts, so a chorus or a solo that begins too soon still
// gets its ghost, a little way into it. With no big moment by GAP_S[1], one
// comes anyway.
function ghostClock(){
  const N = NOWLIGHT.GHOST;
  const C = { since: N.GAP_S[0] - N.FIRST_S, loud: false, solo: false, train: false, lead: false, last: '', count: 0 };   // train, lead: a loud part's ghost, a solo's, is waited for
  function step(dt, o){
    o = o || {};
    if(o.solo && !C.solo) C.lead = true;
    if(o.loud && !C.loud) C.train = true;
    C.loud = !!o.loud; C.solo = !!o.solo;
    if(!o.solo) C.lead = false;                                                             // its part of the song is over: its moment has passed
    if(!o.loud) C.train = false;
    if(o.warm === false){ C.since = Math.min(C.since, N.GAP_S[0] - N.FIRST_S); C.train = C.lead = false; return null; }   // a new song: its first is FIRST_S in, at the soonest (and never sooner after the last song's last)
    if(!o.on || !o.playing || (o.ending || 0) > N.END[0]) return null;                   // (the wait is not counted through these)
    C.since += Math.max(0, dt || 0);
    if(C.since < N.GAP_S[0] || o.busy) return null;
    if(!(C.lead || (C.train && !o.quiet) || C.since >= N.GAP_S[1])) return null;          // (a loud part's ghost waits out a quiet dip in it; a solo's does not)
    C.since = 0; C.last = C.last === 'rider' ? 'crows' : C.last === 'crows' ? 'train' : C.last === 'train' ? 'deer' : 'rider'; C.count++; C.train = C.lead = false;
    return C.last;
  }
  return { state: C, step: step };
}
// The ghost sailboat's clock, and the sky whale's: rare, and never with another
// ghost; the two take turns, the whale first. step(dt, o) once a frame says
// 'whale', 'boat' or null; o: { on, playing, warm, ending, loud, busy }
// (busy: another ghost is there). The first comes FIRST_S into a song at the
// soonest, then GAP_S after the one before; it waits for a quiet part, but not
// for more than PATIENCE_S.
function boatClock(){
  const F = NOWLIGHT.GHOST.BOAT, E = NOWLIGHT.GHOST.END;
  const C = { since: F.GAP_S - F.FIRST_S, count: 0, last: '' };
  function step(dt, o){
    o = o || {};
    if(o.warm === false){ C.since = Math.min(C.since, F.GAP_S - F.FIRST_S); return null; }
    if(!o.on || !o.playing || (o.ending || 0) > E[0]) return null;
    C.since += Math.max(0, dt || 0);
    if(C.since < F.GAP_S || o.busy || (o.loud && C.since < F.GAP_S + F.PATIENCE_S)) return null;
    C.since = 0; C.count++; C.last = C.last === 'whale' ? 'boat' : 'whale';
    return C.last;
  }
  return { state: C, step: step };
}
// The ghosts themselves. start(kind, o) begins one; o: { c, left, right, reduce }
// (the eye's place on the strip, how far of the strip is in view either side of
// it, in frames; Reduce Motion). step(dt, c) once a frame while one is there (c:
// the eye's place now: a ghost goes along with the eye, so it stays in view).
// What is to be drawn is in pos, size, alpha, gold (the puffs: where, how wide,
// how bright, how gold) and qpos, quv, qalpha (the lines' pictures, `quads` of
// them: four corners each), and in `rider`, how far through its stride the
// sentinel's horse is.
function createGhosts(base, dance, seed){
  const N = NOWLIGHT.GHOST, T = N.TRAIN, BN = N.BOAT, RN = N.RIDER, R = GHOST_TRAIN, H = GHOST_RIDER, HB = RIDER_BONES, POOL = N.POOL, QUADS = 130, D = dance.state, M = base.M, r = rng(seed || 20261208), TAU2 = Math.PI*2;
  const G = { pos: new Float32Array(POOL*3), size: new Float32Array(POOL), alpha: new Float32Array(POOL), gold: new Float32Array(POOL),
              qpos: new Float32Array(QUADS*12), quv: new Float32Array(QUADS*8), qalpha: new Float32Array(QUADS*4), quads: 0, maxQuads: QUADS,
              active: false, kind: '', still: false, phase: '', bass: 0, beatAt: -1e9, plume: 0, t: 0, bt: 0, show: 0, shown: 0, head: 0, to: 0, pace: 0, cars: 0, c: 0, U: 0, bound: 0, live: 0, events: 0,
              rider: { on: false, gait: null, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, road: 0, run: 0, u: 0, unit: 0, rk: 1, bass: 0, front: 0, grow: 1 },
              boat: { on: false, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, road: 0, run: 0, u: 0, unit: 0, rk: 1, bass: 0 },
              whale: { on: false, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, sea: 0, run: 0, rise: 0, pitch: 0, calf: 0, wake: 0, u: 0, unit: 0 } };
  const RD = { on: false, head: 0, head0: 0, to: 0, pace: 0, phase: 'run', bt: 0, hoof: 0, fire: 0, flare: 0, tailY: -1, gait: 0, size: 1, age: 0 }, FR = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };
  const BT = { on: false, head: 0, head0: 0, age: 0, to: 0, pace: 0, phase: 'run', bt: 0, wake: 0, lanterns: 0, glints: 0, size: 1 };
  const WH = { on: false, head: 0, head0: 0, to: 0, pace: 0, phase: 'run', bt: 0, wake: 0, spout: 0, drips: 0, size: 1, age: 0 }, WN = N.WHALE, FI = RN.FIRE, WA = N.WHALE.WATER;
  // each puff: 0 gone, 1 held to a part of the ghost, 2 let go (dust)
  const mode = new Uint8Array(POOL), part = new Uint8Array(POOL), f32 = () => new Float32Array(POOL);
  const lx = f32(), ly = f32(), lz = f32(), a0 = f32(), s0 = f32(), wob = f32(), order = f32(), vx = f32(), vy = f32(), vz = f32(), dx = f32(), dy = f32(), dz = f32(), age = f32(), life = f32(), fin = f32(), g0 = f32(), g1 = f32();
  G.mode = mode; G.part = part; G.lx = lx; G.ly = ly;   // (each held puff: which car it is held to, and where on it)
  // The train, and its rows of places along the strip: for its bend (SEG + 1)
  // and for its rails.
  const SEG = T.BEND_SEGS, RS = T.RAIL_SEGS, PER = SEG + RS + 2;
  const TR = { on: false, head: 0, to: 0, pace: 0, phase: 'run', bt: 0, i1: 0, colours: 0, stardust: 0, born: new Int32Array(64), big: new Float32Array(64) };
  G.train = TR;
  const F = []; for(let i = 0; i < PER; i++) F.push({ o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 });   // the places: where, and their own along, up and toward-the-eye
  const p = [0, 0, 0], a = [0, 0, 0], q0 = [0, 0, 0], q1 = [0, 0, 0], rn = [0, 0, 0], uv = [0, 0, 0, 0], bent = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };
  let spare = 0;
  // The strip at U, as it is now: a place `across` it and just behind it, the
  // way it runs, its "up", the side that faces the eye, and how far it has
  // turned from how it lies at rest.
  const rs = [0, 0, 0];                                      // (where the strip lies at rest, for the parallax)
  function frameAt(U, across, f){
    const x = Math.max(0.2, Math.min(M - 1.2, (U - base.U0)/base.dU));
    crAt(D.P, M, x, p); crAt(D.A, M, x, a); crAt(D.P, M, x - 0.2, q0); crAt(D.P, M, x + 0.2, q1); crAt(base.N, M, x, rn);
    let tx = q1[0] - q0[0], ty = q1[1] - q0[1], tz = q1[2] - q0[2]; const tm = Math.sqrt(tx*tx + ty*ty + tz*tz) || 1; tx /= tm; ty /= tm; tz /= tm;
    const al = a[0]*tx + a[1]*ty + a[2]*tz; let bx = a[0] - tx*al, by = a[1] - ty*al, bz = a[2] - tz*al; const bm = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= bm; by /= bm; bz /= bm;
    const nx = ty*bz - tz*by, ny = tz*bx - tx*bz, nz = tx*by - ty*bx, rm = Math.sqrt(rn[0]*rn[0] + rn[1]*rn[1] + rn[2]*rn[2]) || 1;
    f.x[0] = tx; f.x[1] = ty; f.x[2] = tz; f.y[0] = bx; f.y[1] = by; f.y[2] = bz; f.z[0] = nx; f.z[1] = ny; f.z[2] = nz;
    for(let k = 0; k < 3; k++) f.o[k] = p[k] + a[k]*across - f.z[k]*N.BEHIND;
    // parallax: a ghost farther off follows less of the tape's dancing, a nearer one more (along its own up only, so no hoof slides)
    const DP = N.DEPTH[G.kind];
    if(DP && DP.SWAY && !G.still){ crAt(base.C, M, x, rs); const most = N.SWAY_MAX*base.filmH;
      const off = most*Math.tanh(-DP.SWAY*((p[0] - rs[0])*bx + (p[1] - rs[1])*by + (p[2] - rs[2])*bz)/most);
      f.o[0] += bx*off; f.o[1] += by*off; f.o[2] += bz*off; }
    { const cx = ny*rn[2] - nz*rn[1], cy = nz*rn[0] - nx*rn[2], cz = nx*rn[1] - ny*rn[0]; f.lean = Math.atan2(Math.sqrt(cx*cx + cy*cy + cz*cz), nx*rn[0] + ny*rn[1] + nz*rn[2]); }   // (the angle between the two, steady even when it is small)
    return f;
  }
  const reveal = lean => N.REST + (1 - N.REST)*sstep(0, N.LEAN, lean);   // how much of a ghost shows there
  function showing(dt, lean){ const to = reveal(lean); G.shown = dt > 0 ? G.shown + (to - G.shown)*(1 - Math.exp(-dt/N.REVEAL_S)) : to; return G.shown; }   // ...followed slowly: a ghost running along the strip does not shimmer for every small turn of it
  function clear(){ mode.fill(0); G.alpha.fill(0); G.size.fill(0); G.quads = 0; G.bound = 0; G.live = 0; G.plume = 0; G.beatAt = -1e9; spare = 0; TR.on = false; RD.on = false; G.rider.on = false; G.rider.a = 0; G.rider.front = 0; G.rider.grow = 1; G.rider.road = 0; G.rider.bass = 0; BT.on = false; G.boat.on = false; G.boat.a = 0; G.boat.road = 0; G.boat.bass = 0; WH.on = false; G.whale.on = false; G.whale.a = 0; G.whale.sea = 0; DE.clear(); }
  function beat(){ if(G.active && !G.still && G.t - G.beatAt >= T.WINDOW.GAP_S) G.beatAt = G.t; }   // a beat of the song: the windows flicker to it
  function hold(i, pt, x, y, z, size, bright, front){   // a puff, held to a part
    mode[i] = 1; part[i] = pt; lx[i] = x; ly[i] = y; lz[i] = z; s0[i] = size; a0[i] = bright; wob[i] = r()*TAU2; order[i] = front; G.gold[i] = 0;
  }
  function free(i, velX, velY, velZ, driftX, driftY, driftZ, secs, fadeIn, goldTo){   // ...let go, or born loose: a speck of dust
    mode[i] = 2; vx[i] = velX; vy[i] = velY; vz[i] = velZ; dx[i] = driftX; dy[i] = driftY; dz[i] = driftZ; age[i] = 0; life[i] = secs; fin[i] = fadeIn; g0[i] = G.gold[i]; g1[i] = goldTo;
  }
  function slot(){ for(let k = 0; k < POOL - G.bound; k++){ const i = G.bound + (spare + k) % (POOL - G.bound); if(!mode[i]){ spare = (i - G.bound + 1) % (POOL - G.bound); return i; } } return -1; }
  const dustS = () => N.DUST_S[0] + (N.DUST_S[1] - N.DUST_S[0])*r();
  function quad(cell, f, cx, cy, hw, hh, bright, x1, y1){   // one of the lines' pictures: about (cx, cy) of the part f, hw by hh (or, with x1, y1: from (cx, cy) to (x1, y1))
    const q = G.quads; if(q >= QUADS) return; G.quads = q + 1;
    const xa = x1 === undefined ? cx - hw : cx, xb = x1 === undefined ? cx + hw : x1, ya = y1 === undefined ? cy - hh : cy, yb = y1 === undefined ? cy + hh : y1;
    for(let c = 0; c < 4; c++){ const X = c & 1 ? xb : xa, Y = c & 2 ? yb : ya; for(let k = 0; k < 3; k++) G.qpos[q*12 + c*3 + k] = f.o[k] + f.x[k]*X + f.y[k]*Y; G.qalpha[q*4 + c] = bright; }
    ghostCell(cell, uv); G.quv.set([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]], q*8);
  }
  function spin(cell, f, cx, cy, hw, ang, bright){         // a picture about (cx, cy) of the part f, hw to each side, turned
    const q = G.quads; if(q >= QUADS) return; G.quads = q + 1; const co = Math.cos(ang)*hw, si = Math.sin(ang)*hw;
    for(let c = 0; c < 4; c++){ const u = c & 1 ? 1 : -1, v = c & 2 ? 1 : -1, X = cx + u*co - v*si, Y = cy + u*si + v*co; for(let k = 0; k < 3; k++) G.qpos[q*12 + c*3 + k] = f.o[k] + f.x[k]*X + f.y[k]*Y; G.qalpha[q*4 + c] = bright; }
    ghostCell(cell, uv); G.quv.set([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]], q*8);
  }
  // A picture laid along the train in n pieces that share their edges, so it
  // bends as the strip does, with no gap. at(j): the place of the j-th edge (0
  // to n); y0, y1: its foot and its top there, up from the rail; ua..ub, va..vb:
  // the part of the picture that is drawn (the rest of its place on the sheet
  // is empty: nothing of a ghost reaches where nothing is seen); bright(j): how
  // bright that edge is.
  const sB = [0, 0, 0], sT = [0, 0, 0];
  function strip(cell, n, at, y0, y1, ua, ub, va, vb, bright){
    ghostCell(cell, uv); const u0 = uv[0] + (uv[2] - uv[0])*ua, u1 = uv[0] + (uv[2] - uv[0])*ub, v0 = uv[1] + (uv[3] - uv[1])*va, v1 = uv[1] + (uv[3] - uv[1])*vb; let pa = 0;
    for(let j = 0; j <= n; j++){
      const f = at(j), al = bright(j);
      if(j > 0 && G.quads < QUADS){
        const q = G.quads++, a0_ = u0 + (u1 - u0)*(j - 1)/n, a1_ = u0 + (u1 - u0)*j/n;
        for(let c = 0; c < 3; c++){ G.qpos[q*12 + c] = sB[c]; G.qpos[q*12 + 3 + c] = f.o[c] + f.y[c]*y0; G.qpos[q*12 + 6 + c] = sT[c]; G.qpos[q*12 + 9 + c] = f.o[c] + f.y[c]*y1; }
        G.qalpha[q*4] = G.qalpha[q*4 + 2] = pa; G.qalpha[q*4 + 1] = G.qalpha[q*4 + 3] = al;
        G.quv.set([a0_, v0, a1_, v0, a0_, v1, a1_, v1], q*8);
      }
      for(let c = 0; c < 3; c++){ sB[c] = f.o[c] + f.y[c]*y0; sT[c] = f.o[c] + f.y[c]*y1; }
      pa = al;
    }
  }
  const FB = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };   // (a place on the strip ahead of a train, for its beam)
  // -- the train
  const trainBack = () => R.cars[G.cars - 1].at - R.half;    // where its last car ends
  const lastU = base.n + 0.7;                                // (no ghost goes past here: the strip's last place is just beyond)
  // The way one runs: from out of view on the left to where it breaks up. len:
  // its length, in frames; run: how far it runs when it has the room.
  function course(tr, o, len, run, how){
    const first = base.U0 + 0.4 + len;                       // the first place its nose can be with all of it on the strip
    tr.pace = Math.max(how.PACE[0], Math.min(how.PACE[1], (o.right - o.left)/how.RUN_S));
    tr.head = Math.max(first, G.still ? Math.min(base.n + 0.8, o.c + 0.25*(o.right - o.c) + len/2) : o.left - 0.3);   // (Reduce Motion: it stands in view)
    tr.to = Math.max(tr.head + 1, o.c + how.TO*(o.right - o.c), Math.min(tr.head + T.SHORT_RUN*run, o.right - 0.5));
    tr.pace = Math.max(how.FLOOR || how.PACE[0]*T.SHORT_RUN, tr.pace*Math.min(1, (tr.to - tr.head)/run));   // (with less far to go it goes slower: it is not over in a blink)
    return first;
  }
  // Puffs laid evenly over a box: the part is cut into rows of near-square
  // places, as many places as it has puffs, one puff somewhere in each; every
  // row has its share, within one, spread over its whole width.
  function fill(b, n, put){
    const w = b[1] - b[0], h = b[3] - b[2], cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n*w/Math.max(1e-6, h))))), rows = Math.ceil(n/cols);
    for(let row = 0; row < rows; row++){ const k0 = Math.floor(row*n/rows), cnt = Math.floor((row + 1)*n/rows) - k0;
      for(let col = 0; col < cnt; col++) put(b[0] + w*(col + 0.15 + 0.7*r())/cnt, b[2] + h*(row + 0.15 + 0.7*r())/rows); }
  }
  const between_ = a => a[0] + (a[1] - a[0])*r();
  function beads(line, step, put){                           // places along a line [x, y, x, y, ...], `step` apart
    let d = step/2;
    for(let j = 0; j + 3 < line.length; j += 2){ const dx = line[j + 2] - line[j], dy = line[j + 3] - line[j + 1], m = Math.hypot(dx, dy);
      for(; d < m; d += step) put(line[j] + dx*d/m + (r() - 0.5)*0.006, line[j + 1] + dy*d/m + (r() - 0.5)*0.006);
      d -= m; }
  }
  function beginRider(o, share){
    const short = o.right - o.left < T.SHORT_VIEW, S_ = RN.SHORT;
    RD.size = (short ? S_.SIZE : 1)*N.DEPTH.rider.SIZE;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: RN.RUN_S, TO: S_.TO } : RN;
    const len = (H.front - H.back)*base.filmH*RN.SIZE*RD.size/base.pitch;
    RD.on = true; RD.phase = 'run'; RD.bt = 0; RD.hoof = 0; RD.fire = 0; RD.flare = 0; RD.tailY = -1; RD.gait = 0; RD.age = 0;
    course(RD, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how); RD.pace *= N.DEPTH.rider.PACE; RD.head0 = RD.head; RD.fell = false;
    // his smoke, held to his bones: how far along its bone, how far across it, and how big
    let i = 0;
    HB.forEach((b, bi) => { if(RIDER_MAN.has(b[0])) return;   // (the flame horse has no rider)
      const n = Math.max(2, Math.round(b[1]*share));
      for(let j = 0; j < n; j++){ const u = (j + 0.15 + 0.7*r())/n, v = (((j*0.618034) % 1) - 0.5)*1.7 + 0.2*(r() - 0.5);
        hold(i++, bi, u, v, (r() - 0.5)*0.08, 0.85 + 0.3*r(), b[2]*RN.LIGHT*(0.85 + 0.3*r()), 0); G.gold[i - 1] = FI.BODY; } });
    G.bound = i;
  }
  // the boat: its places are shares of the square it is painted in, from its middle and up from its waterline
  function beginBoat(o, share){
    o = Object.assign({}, o, { left: Math.max(o.left, o.c - BN.NEAR) });   // (where the tape curls far off, the view counts many more frames on the left: it does not begin out there, edge on to the eye)
    const short = o.right - o.left < T.SHORT_VIEW, S_ = BN.SHORT;
    BT.size = (short ? S_.SIZE : 1)*N.DEPTH.boat.SIZE;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: BN.RUN_S, TO: S_.TO } : BN;
    const len = 0.8*base.filmH*BN.SIZE*BT.size/base.pitch;
    BT.on = true; BT.phase = 'run'; BT.bt = 0; BT.age = 0; BT.wake = 0; BT.lanterns = 0; BT.glints = 0;
    course(BT, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how); BT.pace *= N.DEPTH.boat.PACE; BT.to = BT.head + (BT.to - BT.head)*N.DEPTH.boat.REACH; BT.head0 = BT.head;
    // the specks it will break into, unseen till then: over its hull, and over its two sails (wider the lower)
    let i = 0;
    for(let j = 0, n = Math.round(BN.SPRAY*share); j < n; j++){
      let x, y;
      if(j % 3 === 0){ x = -0.33 + 0.65*r(); y = 0.02 + 0.13*r(); }
      else { const u = r(); y = 0.2 + 0.5*u; x = (r() - 0.5)*0.5*(1 - 0.35*u) + 0.04; }
      hold(i++, 0, x, y, (r() - 0.5)*0.05, 0.05 + 0.04*r(), 0, (0.4 - x)/0.8);
    }
    G.bound = i;
  }
  // the whale: its places are shares of its length, from its middle (X) and up from its belly's lowest (Y); see WHALE_BOX
  function beginWhale(o, share){
    const short = o.right - o.left < T.SHORT_VIEW, S_ = WN.SHORT;
    WH.size = short ? S_.SIZE : 1;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: WN.RUN_S, TO: S_.TO } : WN;
    const len = 0.9*base.filmH*WN.SIZE*WH.size/base.pitch;
    WH.on = true; WH.phase = 'run'; WH.bt = 0; WH.wake = 0; WH.spout = 0; WH.drips = 0; WH.age = 0;
    course(WH, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how); WH.head0 = WH.head;
    // the specks it will break into, unseen till then: over its body, thickest where it is deepest
    let i = 0;
    for(let j = 0, n = Math.round(WN.SPRAY*share); j < n; j++){
      const x = -0.35 + 0.82*r(), deep = 0.15*(1 - Math.pow((x - 0.12)/0.5, 2)), y = 0.23 + (r() - 0.5)*2*Math.max(0.04, deep);
      hold(i++, 0, x, y, (r() - 0.5)*0.05, 0.05 + 0.04*r(), 0, (0.47 - x)/0.85);
    }
    G.bound = i;
  }
  function begin(o, share){
    if(G.kind === 'rider') return beginRider(o, share);
    if(G.kind === 'boat') return beginBoat(o, share);
    if(G.kind === 'whale') return beginWhale(o, share);
    if(G.kind === 'deer') return DE.begin(o, share);
    G.cars = o.right - o.left < T.SHORT_VIEW ? T.SHORT_CARS : R.cars.length;      // (an upright phone sees few frames: a shorter train)
    const back = trainBack(), run = o.c + T.TO*(o.right - o.c) - (o.left - 0.3);          // how far it runs, when it has the room
    let i = 0;
    TR.on = true; TR.phase = 'run'; TR.bt = 0; TR.colours = 0; TR.stardust = 0; TR.born.fill(-1); TR.big.fill(1);
    course(TR, o, (R.front - back)*base.filmH*T.SIZE*N.DEPTH.train.SIZE/base.pitch, run, T); TR.pace *= N.DEPTH.train.PACE;
    R.cars.slice(0, G.cars).forEach((car, ci) => { for(const b of car.boxes) fill(b, Math.max(1, Math.round(b[4]*T.PUFFS*share)),
      (x, y) => { hold(i++, ci, x, y, (r() - 0.5)*0.1, between_(T.PUFF_SIZE), between_(T.PUFF_LIGHT), (R.front - (car.at + x))/(R.front - back)); });
      const order_ = x => (R.front - (car.at + x))/(R.front - back);
      for(const line of car.edge) beads(line, T.EDGE_STEP/share, (x, y) => { hold(i++, ci, x, y, 0, T.EDGE_SIZE*(0.85 + 0.3*r()), T.EDGE_LIGHT*(0.85 + 0.3*r()), order_(x)); }); });
    hold(i++, 0, R.lamp[0], R.lamp[1], 0, 0.14, 0.9, 0);                  // its lamp
    hold(i++, 0, R.lamp[0] + 0.03, R.lamp[1], 0, 0.42, 0.2, 0); G.gold[i - 1] = 0.75;   // ...and a warm halo round it
    TR.i1 = G.bound = i;
  }
  // The strip bends, so a train does: a row of places along it, tail to nose,
  // and each part of it lies between the two nearest (one flat place for a whole
  // car would poke its ends through the film where the strip curves away).
  function puffAt(U){ place(U, FB); for(let c = 0; c < 3; c++) FB.o[c] -= FB.z[c]*0.07; return FB; }   // (a puff is large and flat: a little farther back, so it stays well behind the film)
  let bK = 1, bBack = 0, bEach = 1;                          // (what `bend` is asked with)
  function bend(s){                                          // s: how far along the train, in its own size (a car's place + a place in the car)
    const u = Math.max(0, Math.min(SEG - 1e-6, (s - bBack)/bEach)), j = Math.floor(u), w = u - j, fa = F[j], fb = F[j + 1], da = (s - bBack - j*bEach)*bK, db = da - bEach*bK;
    for(let c = 0; c < 3; c++){ bent.o[c] = (fa.o[c] + fa.x[c]*da)*(1 - w) + (fb.o[c] + fb.x[c]*db)*w; bent.x[c] = fa.x[c] + (fb.x[c] - fa.x[c])*w; bent.y[c] = fa.y[c] + (fb.y[c] - fa.y[c])*w; bent.z[c] = fa.z[c] + (fb.z[c] - fa.z[c])*w; }
    return bent;
  }
  function place(U, f){ return frameAt(U, T.ACROSS, f); }
  function train(dt, along){
    const back = trainBack(), tr = TR;
    if(!appear(T.IN_S)) return;
    // where it is now
    const k = base.filmH*T.SIZE*N.DEPTH.train.SIZE, perFrame = k/base.pitch, each = (R.front - back)/SEG;
    if(!G.still){
      tr.to += along;                                       // (the place it breaks up at goes along with the eye, and so does it: it crosses the view as fast whatever the song's pace)
      tr.head = Math.min(lastU, tr.head + tr.pace*dt + along);
      if(tr.phase === 'run' && (tr.head >= tr.to || tr.head >= lastU - 1.4)){ tr.phase = 'break'; tr.bt = 0; }
      if(tr.phase === 'break') tr.bt += dt;
    }
    for(let j = 0; j <= SEG; j++) place(tr.head - (SEG - j)*each*perFrame, F[j]);
    { const tail = tr.head - (R.front - back)*perFrame, from = tail - T.RAIL_PAST, to = tr.head + T.RAIL_AHEAD;
      for(let j = 0; j <= RS; j++) place(from + (to - from)*j/RS, F[SEG + 1 + j]); }
    G.head = tr.head; G.to = tr.to; G.pace = tr.pace; G.phase = tr.phase; G.bt = tr.bt; G.U = tr.head;
    const shown = showing(dt, F[SEG >> 1].lean);
    // its smoke, then its painting
    G.quads = 0; G.plume = 0;
    const lines = G.show*(G.still || tr.phase === 'run' ? 1 : 1 - sstep(0, T.BREAK_S, tr.bt));
    const speed = G.still ? 0 : (tr.pace + (dt > 0 ? along/dt : 0))*base.pitch;   // in the scene's units a second
    bK = k; bBack = back; bEach = each;
    // its smoke: held, or let go from the front back as it breaks up
    for(let i = 0; i < tr.i1; i++){
      if(mode[i] !== 1) continue;
      const w = G.still ? 0 : 0.006, f = bend(R.cars[part[i]].at + lx[i] + w*Math.sin(G.t*0.7 + wob[i])), Y = (ly[i] + w*Math.sin(G.t*0.9 + wob[i]*1.7))*k, Z = lz[i]*k;
      for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y + f.z[c]*Z;
      G.size[i] = s0[i]*k; G.alpha[i] = a0[i]*G.show*shown;
      if(tr.phase === 'break' && tr.bt >= T.BREAK_S*order[i]){
        const c = speed*T.CARRY, j = 0.16;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*T.RISE, f.y[1]*T.RISE, f.y[2]*T.RISE, dustS(), 0, T.GOLD);
        a0[i] = G.alpha[i]; s0[i] = G.size[i];
      }
    }
    // its painting: the engine and cars, their windows and wheels and the rod;
    // the smoke from its chimney and through its cars; and two rails under it,
    // lit only round the train. (Every picture keeps its own place among the
    // lines' pictures, seen or not, so none takes over another's.)
    if(!(lines > 0.002)) return;
    const lit = lines*shown, br = lit*T.WHEELS, solid = lit*T.BODY, turn = G.still ? 0 : -G.t*TAU2*T.SPIN;
    const W = T.WINDOW, du = (G.t - G.beatAt)/W.DIP_S, dip = du >= 0 && du < 1 ? W.DIP*(0.5 - 0.5*Math.cos(TAU2*du)) : 0;
    for(let c = 0; c < G.cars; c++) for(const w of R.cars[c].wheels){ const rad = w[1]*(c ? 1.22 : 1.14); spin(GHOST_CELL.wheel, bend(R.cars[c].at + w[0]), 0, rad*k, rad*k/R.ring, turn, br); }   // (the wheels first: their places among the pictures are the first)
    for(let c = 0; c < G.cars; c++){
      const car = R.cars[c], name = c ? 'coach' : 'engine', bx = GHOST_BOX[name];
      strip(GHOST_CELL[name], 4, j => bend(car.at + bx[0] + (bx[1] - bx[0])*j/4), bx[2]*k, bx[3]*k, 0, 1, 0, 1, () => solid);
      car.lit.forEach((w, wi) => { const glow = G.still ? 1 : 1 - W.WANDER + W.WANDER*Math.sin(G.t*1.5 + wi*2.3 + c*1.7) - dip*(0.6 + 0.4*((wi + c) % 2));
        quad(GHOST_CELL.window, bend(car.at + w[0]), 0, w[1]*k, (c ? 0.066 : 0.056)*k, 0.075*k, lit*W.LIGHT*glow); });
    }
    { const car = R.cars[0], a_ = car.wheels[0], b_ = car.wheels[2], rx = T.CRANK*Math.cos(turn), y = (a_[1]*1.14 + T.CRANK*Math.sin(turn))*k;   // the rod on its driving wheels
      strip(GHOST_CELL.rail, 3, j => bend(car.at + a_[0] + rx + (b_[0] - a_[0])*j/3), y - 0.075*k, y + 0.075*k, 0.1, 0.9, 0, 1, () => br); }
    if(!G.still){
      // thick soft puffs from the chimney, drifting back, curling, fading
      const PL = T.PLUME, life = PL.LIFE, slots = Math.ceil(PL.LIFE/PL.EVERY) + 1, first = Math.floor(G.t/PL.EVERY);
      const chim = bend(R.chimney[0]), more = 1 + PL.BASS*sstep(PL.BASS_AT[0], PL.BASS_AT[1], G.bass);
      for(let n = 0; n < slots; n++){
        const m = first - (((first - n) % slots) + slots) % slots, age = G.t - m*PL.EVERY, x = age/life;
        if(m >= 0 && tr.born[n] !== m){ tr.born[n] = m; tr.big[n] = more; }   // (its size is settled as it is born)
        const on = m >= 0 && x < 1 && !(tr.phase === 'break' && age < tr.bt);
        if(!on){ spin(GHOST_CELL.puff, chim, 0, R.chimney[1]*k, 0, 0, 0); continue; }
        const h = Math.abs(Math.sin(m*127.1)*43758.5) % 1, side = m % 2 ? 1 : -1;
        const at = R.chimney[0] - 0.42*age - 0.06*age*age, up = R.chimney[1] + 0.05 + 0.19*Math.sqrt(age) + 0.045*Math.sin(age*2.2 + m)*side;
        const size = (PL.SIZE[0] + PL.SIZE[1]*Math.sqrt(x))*(0.85 + 0.3*h)*tr.big[n];
        spin(GHOST_CELL.puff, puffAt(tr.head - (R.front - at)*perFrame), 0, up*k, size*k, side*age*0.7 + h*6, Math.min(1, lit*1.5)*T.COLOURS.PALE*sstep(0, 0.12, age)*Math.pow(1 - x, 1.1));
        G.plume++;
      }
      // and wisps that drift back through its cars
      const SM = T.STEAM, len = R.front - back;
      for(let n = 0; n < SM.COUNT; n++){
        const u = (G.t*SM.SPEED/len + n/SM.COUNT) % 1, side = n % 2 ? 1 : -1;
        const at = R.front - 0.25 - u*(len - 0.2), up = 0.2 + 0.11*((n*0.618) % 1) + 0.03*Math.sin(G.t*0.8 + n);
        spin(GHOST_CELL.puff, puffAt(tr.head - (R.front - at)*perFrame), 0, up*k, (0.14 + 0.1*u)*k, side*G.t*0.35 + n, lit*SM.LIGHT*Math.sin(Math.PI*u));
      }
      if(tr.phase === 'run'){
        // a ribbon of coloured smoke from its chimney, left on the strip behind it: its colour moves slowly round, so it is in long bands
        const CO = T.COLOURS, hue = 3.5 + 2*(0.5 - 0.5*Math.cos(TAU2*G.t/CO.HUE_S));
        tr.colours += CO.RATE*dt;
        while(tr.colours >= 1){ tr.colours -= 1; const i = slot(); if(i < 0) break;
          const f = bend(R.chimney[0] - 0.04*r()), Y = (R.chimney[1] + 0.03 + CO.SPREAD*r())*k, Z = (r() - 0.5)*0.06*k;
          for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y + f.z[c]*Z;
          G.gold[i] = hue + 0.15*(r() - 0.5); a0[i] = CO.LIGHT*lit; s0[i] = (CO.SIZE[0] + (CO.SIZE[1] - CO.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
          const up = CO.RISE[0] + (CO.RISE[1] - CO.RISE[0])*r(), bk = -0.15*speed;
          free(i, f.x[0]*bk, f.x[1]*bk, f.x[2]*bk, f.y[0]*up, f.y[1]*up, f.y[2]*up, CO.LIFE[0] + (CO.LIFE[1] - CO.LIFE[0])*r(), 0.4, Math.min(6.5, G.gold[i] + 0.7)); }
        // stardust off its wheels, left along the rails
        const SD = T.STARDUST;
        tr.stardust += SD.RATE*dt;
        while(tr.stardust >= 1){ tr.stardust -= 1; const i = slot(); if(i < 0) break;
          const car = R.cars[Math.floor(r()*G.cars)], w = car.wheels[Math.floor(r()*car.wheels.length)], f = bend(car.at + w[0] + (r() - 0.5)*0.08), Y = (0.005 + 0.04*r())*k;
          for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y;
          G.gold[i] = 0.7 + 0.25*r(); a0[i] = SD.LIGHT*lit; s0[i] = (SD.SIZE[0] + (SD.SIZE[1] - SD.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
          const up = SD.RISE[0] + (SD.RISE[1] - SD.RISE[0])*r();
          free(i, 0, 0, 0, f.y[0]*up, f.y[1]*up, f.y[2]*up, SD.LIFE[0] + (SD.LIFE[1] - SD.LIFE[0])*r(), 0.15, 0.2); }
      }
    }
    { const tail = tr.head - (R.front - back)*perFrame, from = tail - T.RAIL_PAST, to = tr.head + T.RAIL_AHEAD, R0 = SEG + 1, hw = 0.11*k;
      for(let rail = 0; rail < 2; rail++) for(let j = 0; j < RS; j++){
        const fa = F[R0 + j], fb = F[R0 + j + 1], q = G.quads; if(q >= QUADS) break; G.quads = q + 1;
        const up = rail*0.035*k, far = rail*0.3;                            // the far rail: a little higher on the screen, and fainter
        for(let c = 0; c < 4; c++){ const f = c & 1 ? fb : fa, Y = up + (c & 2 ? hw : -hw), U = from + (to - from)*(j + (c & 1))/RS;
          for(let n = 0; n < 3; n++) G.qpos[q*12 + c*3 + n] = f.o[n] + f.y[n]*Y - f.z[n]*far;
          G.qalpha[q*4 + c] = lines*shown*T.RAILS*(rail ? 0.55 : 1)*sstep(from, from + 1, U)*(1 - sstep(to - 1, to, U)); }
        ghostCell(GHOST_CELL.rail, uv); const vm = (uv[1] + uv[3])/2, vh = (uv[3] - uv[1])/8; G.quv.set([uv[0], vm - vh, uv[2], vm - vh, uv[0], vm + vh, uv[2], vm + vh], q*8);
      } }
    // the beam of its lamp (after its wheels and its rails, which keep their
    // places among the line pictures): it goes out as it breaks up
    const glow = G.show*shown, breaking = !G.still && tr.phase === 'break';
    const lampU = tr.head - (R.front - R.lamp[0])*perFrame, nose = glow*T.BEAM*(breaking ? 1 - sstep(0, T.BEAM_OUT_S, tr.bt) : 1), bh = R.SPAN*R.beam;
    const room = Math.max(0, Math.min(1, (lastU - lampU)/(R.SPAN*perFrame))), cutoff = 1 - sstep(0.8, 1, room);   // (near the strip's end there is less room ahead: the beam is shorter, and fades out to its end, never squeezed)
    strip(GHOST_CELL.beam, 2, j => place(lampU + R.SPAN*perFrame*room*j/2, FB), (R.lamp[1] - bh)*k, (R.lamp[1] + bh)*k, 0, room, 0.5 - R.beam, 0.5 + R.beam, j => nose*(1 - cutoff*j/2));
  }
  // how much of one shows as it comes (false: Reduce Motion's still one has had its time, and is over)
  function appear(inS){
    const S = N.STILL;
    if(!G.still){ G.show = sstep(0, inS, G.t); return true; }
    G.show = sstep(0, S.IN_S, G.t)*(1 - sstep(S.IN_S + S.HOLD_S, S.IN_S + S.HOLD_S + S.OUT_S, G.t));
    if(G.t >= S.IN_S + S.HOLD_S + S.OUT_S){ clear(); G.active = false; return false; }
    return true;
  }
  // -- the sentinel
  function rider(dt, along){
    if(!appear(RN.IN_S)) return;
    const k = base.filmH*RN.SIZE*RD.size, perFrame = k/base.pitch;
    if(!G.still){
      RD.to += along;
      RD.head = Math.min(lastU, RD.head + RD.pace*dt + along);
      if(RD.phase === 'run' && (RD.head >= RD.to || RD.head >= lastU - 1.4)){ RD.phase = 'break'; RD.bt = 0; }
      if(RD.phase === 'break') RD.bt += dt;
    }
    G.head = RD.head; G.to = RD.to; G.pace = RD.pace; G.phase = RD.phase; G.bt = RD.bt; G.U = RD.head;
    // it runs on the tape all the way; (FRONT.ON: once in its run it would swing round in front, its hooves over the film's face, and go back up)
    const FT = RN.FRONT, was = G.rider.front, want = !FT.ON || G.still || RD.phase !== 'run' || RD.fell ? 0 : sstep(0, RD.pace*FT.IN, RD.head - RD.head0)*sstep(0, RD.pace*FT.OUT, G.c - 0.5 - RD.head);
    const near = was + Math.max(-FT.RATE*dt, Math.min(FT.RATE*dt, want - was)); if(was > 0.5 && near < was) RD.fell = true;   // (only once)
    const f = frameAt(RD.head - H.front*perFrame, RN.ACROSS + (FT.ACROSS - RN.ACROSS)*near, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*RN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (RD.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const P = G.rider; P.on = true; P.front = G.still ? 0 : near; if(!G.still) RD.gait = (RD.gait + dt*Math.max(1/RN.STRIDE_S[1], Math.min(1/RN.STRIDE_S[0], RD.pace/(RN.STRIDE*N.DEPTH.rider.SIZE)))) % 1;
    P.gait = G.still ? null : RD.gait;
    const pose = riderPose(P.gait), at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    // his smoke: held round his bones, or let go from the front back
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      let X, Y, size;
      if(part[i] < HB.length){ const b = pose.bones[part[i]], u = lx[i], dx = b[3] - b[0], dy = b[4] - b[1], m = Math.hypot(dx, dy) || 1, rad = b[2] + (b[5] - b[2])*u;
        X = b[0] + dx*u - dy/m*rad*ly[i]; Y = b[1] + dy*u + dx/m*rad*ly[i]; size = Math.abs(ly[i]) === 1 ? s0[i] : Math.max(0.1, Math.min(0.32, rad*1.4 + 0.08))*s0[i]; }
      else { X = pose.head[0]; Y = pose.head[1]; size = s0[i]; }
      const w = G.still ? 0 : 0.006; X += w*Math.sin(G.t*0.7 + wob[i]); Y += w*Math.sin(G.t*0.9 + wob[i]*1.7);
      at3(i, X, Y, lz[i]); G.size[i] = size*k; G.alpha[i] = a0[i]*lit*RN.WISP;
      if(RD.phase === 'break' && RD.bt >= RN.BREAK_S*Math.max(0, Math.min(1, (H.front - X)/(H.front - H.back)))){
        const c = speed*RN.CARRY, j = 0.14;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*RN.RISE, f.y[1]*RN.RISE, f.y[2]*RN.RISE, dustS(), 0, FI.EMBERS);
        a0[i] = G.alpha[i]; s0[i] = G.size[i];
      }
    }
    // burning hoofprints: little flames left on the strip where its lowest hoof is (a steady few a second, so the whole never pulses with its stride)
    if(!G.still && RD.phase === 'run'){
      RD.hoof += RN.HOOF*dt;
      let lo = pose.hooves[0]; for(const h of pose.hooves) if(h[1] < lo[1]) lo = h;
      while(RD.hoof >= 1){ RD.hoof -= 1; const i = slot(); if(i < 0) break;
        at3(i, lo[0] + 0.08*(r() - 0.5), Math.max(0.02, lo[1] - 0.02) + 0.04*r(), (r() - 0.5)*0.05);
        G.gold[i] = 1.15; a0[i] = 0.65*lit; s0[i] = (0.14 + 0.06*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.03*r(), up = 0.05 + 0.06*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, RN.TRAIL_S*(0.8 + 0.4*r()), 0.3, 2.5); }
      // its long tail of fire: puffs born off the end of its tail (where the painted tail ends) and left where they were born,
      // so as it runs on they stream behind it, burning from flame orange to red and on into rose smoke as they rise and fade
      RD.fire += FI.RATE*dt;
      const tb = pose.bones[TAIL_BONE], te = pose.bones[TAIL_END], more = 1 + FI.BASS*sstep(FI.BASS_AT[0], FI.BASS_AT[1], G.bass);
      // flames peeling off its body, from the top of it (fire rises), left behind as it runs on, burning out fast
      RD.flare += FI.FLARE*dt;
      while(RD.flare >= 1){ RD.flare -= 1; const i = slot(); if(i < 0) break;
        let w = r()*100, bi = FLARE_BONES[0][0]; for(const [b, n] of FLARE_BONES){ if(w < n){ bi = b; break; } w -= n; }
        const b = pose.bones[bi], u = r(), rad = b[2] + (b[5] - b[2])*u;
        at3(i, b[0] + (b[3] - b[0])*u - rad*0.3*r(), b[1] + (b[4] - b[1])*u + rad*(0.9 + 0.35*r()), (r() - 0.5)*0.08);   // (on its top edge: over its body the painting would dim them)
        const fz = 0.5 + 0.5*Math.sin(G.t*1.1 + 2);   // (its size wanders slowly, as the tail's does)
        G.gold[i] = 1.1; a0[i] = FI.FLARE_LIGHT*lit; s0[i] = (FI.FLARE_SIZE[0] + (FI.FLARE_SIZE[1] - FI.FLARE_SIZE[0])*fz)*more*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.03 - 0.05*r(), up = FI.FLARE_RISE[0] + (FI.FLARE_RISE[1] - FI.FLARE_RISE[0])*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, FI.FLARE_LIFE[0] + (FI.FLARE_LIFE[1] - FI.FLARE_LIFE[0])*r(), 0.15, FI.FLARE_TO); }
      RD.tailY = RD.tailY < 0 ? te[4] : RD.tailY + (te[4] - RD.tailY)*Math.min(1, dt/0.9);   // (its tip's height, followed slowly: the trail waves gently, not with each stride)
      while(RD.fire >= 1){ RD.fire -= 1; const i = slot(); if(i < 0) break;
        const u = r(), X = te[3] + (H.back - 0.12 - te[3])*u, Y = RD.tailY + (tailDrop(te) - te[4])*u + 0.06*(r() - 0.5);   // (from its tail's tip out to its picture's edge, along its droop)
        at3(i, X, Y, (r() - 0.5)*0.06);
        // (its size and how long it burns wander slowly, not puff by puff: so the whole of the fire never flickers)
        const sw = 0.5 + 0.5*Math.sin(G.t*1.3), lw = 0.5 + 0.5*Math.sin(G.t*0.7 + 1);
        G.gold[i] = FI.HOT; a0[i] = FI.LIGHT*lit; s0[i] = (FI.SIZE[0] + (FI.SIZE[1] - FI.SIZE[0])*sw)*more*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.06 - 0.08*r(), up = FI.DRIFT[0] + (FI.DRIFT[1] - FI.DRIFT[0])*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, FI.LIFE[0] + (FI.LIFE[1] - FI.LIFE[0])*lw, 0.5, FI.COOL); }
    }
    // where he is, for his painting (the horse, the cape and the man: each its own colour)
    G.quads = 0;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.grow = 1 + FT.GROW*P.front; P.k = k; P.a = lit*RN.BODY*(G.still || RD.phase === 'run' ? 1 : 1 - sstep(0, RN.BREAK_S, RD.bt));
    layRoad(P, RN.ROAD, RD, RD.head - H.front*perFrame, k, dt);   // its road, for a moment
  }
  // The lava on the tape under the flame horse (red) and the ghost ship (green), for a moment: P: the ghost's own state; RO: its numbers; tr: its run;
  // u: its own place on the strip; rk: how long one of the lava's units is
  function layRoad(P, RO, tr, u, rk, dt){
    P.run = (tr.head - tr.head0)*base.pitch;   // (how far it has run along the strip: the road keeps its place on the strip, so it flows back under it)
    P.u = u; P.unit = rk/base.pitch; P.rk = rk;   // (where the road is laid from)
    tr.age += dt; const r0_ = RO.AT, r1_ = r0_ + RO.IN + RO.HOLD;
    P.road = (G.still ? G.show : 1)*sstep(r0_, r0_ + RO.IN, tr.age)*(1 - sstep(r1_, r1_ + RO.OUT, tr.age))*(G.still || tr.phase === 'run' ? 1 : 1 - sstep(0, RO.OUT, tr.bt));   // (as it breaks up, its road fades slowly)
    const deep = G.still ? 0 : sstep(RO.BASS_AT[0], RO.BASS_AT[1], G.bass);
    P.bass += (deep - P.bass)*(1 - Math.exp(-dt/RO.BASS_S[deep > P.bass ? 0 : 1]));   // (the road's glow goes after the bass, soon up and slowly down: it swells, never flickers)
  }
  // -- the sailboat: it sails along the strip, throwing up a little spray, and breaks up from its bow back
  function boat(dt, along){
    if(!appear(BN.IN_S)) return;
    const k = base.filmH*BN.SIZE*BT.size, perFrame = k/base.pitch;
    if(!G.still){
      BT.to += along;
      BT.head = Math.min(lastU, BT.head + BT.pace*dt + along);
      if(BT.phase === 'run' && (BT.head >= BT.to || BT.head >= lastU - 1.4)){ BT.phase = 'break'; BT.bt = 0; }
      if(BT.phase === 'break') BT.bt += dt;
    }
    G.head = BT.head; G.to = BT.to; G.pace = BT.pace; G.phase = BT.phase; G.bt = BT.bt; G.U = BT.head;
    const f = frameAt(BT.head - 0.4*perFrame, BN.ACROSS, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*BN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (BT.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      at3(i, lx[i], ly[i], lz[i]); G.size[i] = s0[i]*k; G.alpha[i] = 0;
      if(BT.phase === 'break' && BT.bt >= BN.BREAK_S*order[i]){
        const c = speed*BN.CARRY, j = 0.14;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*BN.RISE, f.y[1]*BN.RISE, f.y[2]*BN.RISE, dustS(), 0.5, BN.GOLD);
        a0[i] = 0.3*lit; s0[i] = G.size[i];
      }
    }
    if(!G.still && BT.phase === 'run'){
      BT.wake += BN.WAKE*dt;
      while(BT.wake >= 1){ BT.wake -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.36 - 0.06*r(), 0.06*r(), 0);
        G.gold[i] = 0; a0[i] = 0.22*lit; s0[i] = 0.08*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        free(i, 0, 0, 0, f.y[0]*0.04*r(), f.y[1]*0.04*r(), f.y[2]*0.04, 2, 0.4, BN.GOLD); }
      // lanterns it lets go, rising slowly into the sky behind it: a warm core and its soft halo, going together
      const LA = BN.LANTERNS;
      BT.lanterns += LA.RATE*dt;
      while(BT.lanterns >= 1){ BT.lanterns -= 1; const i = slot(), h = slot(); if(i < 0 || h < 0){ if(i >= 0) mode[i] = 0; break; }
        const X = -0.25 + 0.45*r(), Y = 0.1 + 0.05*r(), up = LA.RISE[0] + (LA.RISE[1] - LA.RISE[0])*r(), sx = (r() - 0.5)*LA.SWAY, secs = LA.LIFE[0] + (LA.LIFE[1] - LA.LIFE[0])*r();
        at3(i, X, Y, 0.01); at3(h, X, Y, 0);
        G.gold[i] = 0.6; a0[i] = LA.LIGHT*lit; s0[i] = LA.SIZE*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        G.gold[h] = 1.05; a0[h] = LA.HALO_LIGHT*lit; s0[h] = LA.HALO*k; G.size[h] = s0[h]; G.alpha[h] = 0;
        for(const j of [i, h]) free(j, 0, 0, 0, f.y[0]*up + f.x[0]*sx, f.y[1]*up + f.x[1]*sx, f.y[2]*up + f.x[2]*sx, secs, 1.2, j === i ? 0.9 : 1.15); }
      // its wake: specks of moonlight along the waterline behind it
      const GL = BN.GLINTS;
      BT.glints += GL.RATE*dt;
      while(BT.glints >= 1){ BT.glints -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.3 - 0.08*r(), -0.005 + 0.025*r(), (r() - 0.5)*0.03);
        G.gold[i] = 0.05; a0[i] = GL.LIGHT*lit; s0[i] = (GL.SIZE[0] + (GL.SIZE[1] - GL.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        free(i, 0, 0, 0, 0, 0, 0, GL.LIFE[0] + (GL.LIFE[1] - GL.LIFE[0])*r(), 0.3, 0); }
    }
    G.quads = 0;
    const P = G.boat; P.on = true;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.k = k; P.a = lit*BN.BODY*(G.still || BT.phase === 'run' ? 1 : 1 - sstep(0, BN.BREAK_S, BT.bt));
    layRoad(P, BN.ROAD, BT, BT.head + (BN.ROAD.FROM_BOW - 0.4)*perFrame, k*BN.ROAD.UNIT, dt);   // slow green lava, for it to sail on
  }
  // her one slow breath: she rises a little, lets it go as a soft mist, and sinks back; her grandchild does the same a moment later.
  // t: seconds since hers (or its own) began. How far up (0..1), and how much mist is leaving (0..1), both eased: never a burst
  const BR = WN.BREATH, risen = t => sstep(0, BR.UP, t)*(1 - sstep(BR.UP + BR.STAY, BR.UP + BR.STAY + BR.DOWN, t));
  const misting = t => { const u = clamp01((t - BR.UP*0.7)/BR.OUT); return Math.pow(Math.sin(Math.PI*u), 2); };
  // -- the sky whale: it swims slowly along the strip, bubbles rising off its back, and breaks up from its head back
  function whale(dt, along){
    if(!appear(WN.IN_S)) return;
    const k = base.filmH*WN.SIZE*WH.size, perFrame = k/base.pitch;
    if(!G.still){
      WH.to += along;
      WH.head = Math.min(lastU, WH.head + WH.pace*dt + along);
      if(WH.phase === 'run' && (WH.head >= WH.to || WH.head >= lastU - 1.4)){ WH.phase = 'break'; WH.bt = 0; }
      if(WH.phase === 'break') WH.bt += dt;
    }
    G.head = WH.head; G.to = WH.to; G.pace = WH.pace; G.phase = WH.phase; G.bt = WH.bt; G.U = WH.head;
    const f = frameAt(WH.head - 0.5*perFrame, WN.ACROSS, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*WN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (WH.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      at3(i, lx[i], ly[i], lz[i]); G.size[i] = s0[i]*k; G.alpha[i] = 0;
      if(WH.phase === 'break' && WH.bt >= WN.BREAK_S*order[i]){
        const c = speed*WN.CARRY, j = 0.12;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*WN.RISE, f.y[1]*WN.RISE, f.y[2]*WN.RISE, dustS(), 0.5, WN.GOLD);
        a0[i] = 0.3*lit; s0[i] = G.size[i];
      }
    }
    const lift = G.still ? 0 : BR.RISE*risen(WH.age - BR.AT);
    if(!G.still && WH.phase === 'run'){
      // bubbles, left behind it, rising slowly
      WH.wake += WA.BUBBLES*dt;
      while(WH.wake >= 1){ WH.wake -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.35 + 0.5*r(), 0.16 + 0.14*r() + lift, (r() - 0.5)*0.04);
        G.gold[i] = WA.AQUA; a0[i] = 0.7*lit; s0[i] = (WA.BUBBLE_SIZE[0] + (WA.BUBBLE_SIZE[1] - WA.BUBBLE_SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const up = WA.BUBBLE_RISE[0] + (WA.BUBBLE_RISE[1] - WA.BUBBLE_RISE[0])*r();
        free(i, 0, 0, 0, f.y[0]*up, f.y[1]*up, f.y[2]*up, WA.BUBBLE_LIFE[0] + (WA.BUBBLE_LIFE[1] - WA.BUBBLE_LIFE[0])*r(), 0.5, -0.6); }
      // the mist of her breath, and of her grandchild's (smaller)
      const old = WH.age - BR.AT, hers = misting(old), its = misting(old - BR.CALF.AFTER)*BR.CALF.MIST;
      WH.spout += BR.MIST*(hers + its)*dt;
      while(WH.spout >= 1){ WH.spout -= 1; const i = slot(); if(i < 0) break;
        const calf = r()*(hers + its) >= hers, z_ = calf ? 0.5 : 1;
        at3(i, (calf ? -0.074 : 0.285) + 0.015*(r() - 0.5), (calf ? 0.42 + BR.CALF.RISE*risen(old - BR.CALF.AFTER) : 0.345) + lift, (r() - 0.5)*0.03);
        G.gold[i] = WA.AQUA; a0[i] = BR.LIGHT*lit; s0[i] = (BR.SIZE[0] + (BR.SIZE[1] - BR.SIZE[0])*r())*z_*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const sx = ((r() + r() - 1)*0.2)*z_ + speed*BR.WITH, up = (BR.GO[0] + (BR.GO[1] - BR.GO[0])*r())*z_;
        free(i, f.x[0]*sx, f.x[1]*sx, f.x[2]*sx, f.y[0]*up, f.y[1]*up, f.y[2]*up, BR.LIFE[0] + (BR.LIFE[1] - BR.LIFE[0])*r(), 0.35, -0.45); }
      // drops falling from its belly and fin
      WH.drips += WA.DRIPS*dt;
      while(WH.drips >= 1){ WH.drips -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.1 + 0.45*r(), 0.12 + 0.03*r() + lift, 0);
        G.gold[i] = WA.AQUA; a0[i] = lit; s0[i] = (0.045 + 0.02*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const dn = -0.13 - 0.06*r();
        free(i, 0, 0, 0, f.y[0]*dn, f.y[1]*dn, f.y[2]*dn, 1.4 + 0.5*r(), 0.3, -0.8); }
    }
    G.quads = 0;
    const P = G.whale; P.on = true;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.u = WH.head - 0.5*perFrame; P.unit = perFrame;   // (where her water is laid from: her own place on the strip)
    P.k = k; P.a = lit*WN.BODY*(G.still || WH.phase === 'run' ? 1 : 1 - sstep(0, WN.BREAK_S, WH.bt));
    // her breath (nose up as she rises, level again as she sinks), and the ribbons of water she leaves
    P.rise = lift; P.pitch = G.still ? 0 : 0.045*(risen(WH.age - BR.AT + 0.5) - risen(WH.age - BR.AT - 0.5)); P.calf = G.still ? 0 : BR.CALF.RISE*risen(WH.age - BR.AT - BR.CALF.AFTER);
    P.wake = G.still ? 0 : lit*(WH.phase === 'run' ? 1 : 1 - sstep(0, WN.BREAK_S, WH.bt));
    // the ocean under her, for a moment
    P.run = (WH.head - WH.head0)*base.pitch;   // (how far she has swum along the strip: the ocean under her keeps its place on the strip, so it flows back past her)
    WH.age += dt; const SE = WN.SEA, s0_ = SE.AT, s1_ = s0_ + SE.IN + SE.HOLD;
    P.sea = G.show*sstep(s0_, s0_ + SE.IN, WH.age)*(1 - sstep(s1_, s1_ + SE.OUT, WH.age))*(G.still || WH.phase === 'run' ? 1 : 1 - sstep(0, WN.BREAK_S, WH.bt));
  }
  // -- the stag and his fawn (deer.js)
  const DE = createDeerWalk({ G: G, base: base, r: r, frameAt: frameAt, showing: showing, appear: appear, hold: hold, free: free, slot: slot, lastU: lastU, a0: a0, s0: s0, lz: lz, order: order });
  // -- dust: every puff that has been let go
  function dust(dt){
    const drag = Math.exp(-dt/N.DRAG_S); let live = 0;
    for(let i = 0; i < POOL; i++){
      if(mode[i] === 1){ live++; continue; }
      if(mode[i] !== 2) continue;
      age[i] += dt; const x = age[i]/life[i];
      if(x >= 1){ mode[i] = 0; G.alpha[i] = 0; G.size[i] = 0; continue; }
      live++;
      vx[i] *= drag; vy[i] *= drag; vz[i] *= drag;
      G.pos[i*3] += (vx[i] + dx[i])*dt; G.pos[i*3 + 1] += (vy[i] + dy[i])*dt; G.pos[i*3 + 2] += (vz[i] + dz[i])*dt;
      G.alpha[i] = a0[i]*(fin[i] ? sstep(0, fin[i], age[i]) : 1)*(1 - sstep(0, 1, x));
      G.size[i] = s0[i]*(1 + N.DUST_GROW*x);
      G.gold[i] = g0[i] + (g1[i] - g0[i])*sstep(0, 0.35, x);
    }
    G.live = live;
  }
  function start(kind, o){
    o = o || {}; clear();
    const c = o.c === undefined ? base.n/2 : o.c, view = { c: c, left: o.left === undefined ? c - 3 : o.left, right: o.right === undefined ? c + 3 : o.right };
    if(view.right - view.left < 2){ view.left = c - 2; view.right = c + 2; }
    G.kind = kind === 'boat' || kind === 'rider' || kind === 'whale' || kind === 'deer' ? kind : 'train'; G.still = !!o.reduce; G.phase = 'run'; G.t = 0; G.bt = 0; G.show = 0; G.active = true; G.events++; G.c = c;
    begin(view, G.still ? N.STILL.SHARE : 1);
    step(0, c);
    return G;
  }
  function step(dt, c, bass){
    if(!G.active) return G;
    dt = Math.max(0, Math.min(0.1, dt || 0)); G.t += dt; G.bass = bass || 0;
    if(c !== undefined && c < G.c - N.LEFT){ clear(); G.active = false; return G; }   // the eye has gone back to the strip's beginning (a cut, in the dark): the ghost is left far behind, out of view, and is over
    let along = c === undefined || G.still ? 0 : c - G.c; if(c !== undefined) G.c = c;
    if(!(along > 0 && along < 0.1)) along = 0;               // how far the eye has gone along the strip since (not its leap back to the strip's beginning; and a ghost never goes back)
    if(G.kind === 'rider') rider(dt, along); else if(G.kind === 'boat') boat(dt, along); else if(G.kind === 'whale') whale(dt, along); else if(G.kind === 'deer') DE.step(dt, along); else train(dt, along);
    if(!G.active) return G;
    dust(dt);
    if(!G.still && G.live === 0 && (!TR.on || TR.phase === 'break') && (!RD.on || (RD.phase === 'break' && RD.bt >= RN.BREAK_S)) && (!BT.on || (BT.phase === 'break' && BT.bt >= BN.BREAK_S)) && (!WH.on || (WH.phase === 'break' && WH.bt >= WN.BREAK_S)) && DE.over()){ clear(); G.active = false; }
    return G;
  }
  return Object.assign(G, { start: start, step: step, beat: beat, frameAt: frameAt, reveal: reveal, partOf: i => part[i] });
}

// dust), added to what is behind them. And its lines: pictures from the sheet.
const GHOST_VS = [
  'attribute float aSize; attribute float aAlpha; attribute float aGold;',
  'uniform float uScale, uMax; varying float vA; varying float vGold;',
  'void main(){',
  '  vA = aAlpha; vGold = aGold;',
  '  vec4 mv = modelViewMatrix*vec4(position, 1.0);',
  '  gl_PointSize = min(uMax, aSize*uScale/max(0.5, -mv.z));',
  '  gl_Position = aAlpha > 0.0005 ? projectionMatrix*mv : vec4(2.0, 2.0, 2.0, 1.0);',   // (a puff that is gone is not drawn at all)
  '}'].join('\n');
// (where a ghost is in front of the tape it keeps off the light's card: uCard, its place on the screen in pixels, left, low,
// right, high; none where right is not beyond left. uEdge: how soft that cut is)
const OFF_CARD = 'uniform vec4 uCard; uniform float uEdge; float offCard(){ if(uCard.z <= uCard.x) return 1.0; vec2 d = max(uCard.xy - gl_FragCoord.xy, gl_FragCoord.xy - uCard.zw); return smoothstep(0.0, uEdge, max(d.x, d.y)); }';
const GHOST_FS = [
  'precision mediump float; uniform float uOpacity, uFog; varying float vA; varying float vGold;', OFF_CARD,
  'void main(){',
  '  float a = 1.0 - smoothstep(0.0, 1.0, length(gl_PointCoord - 0.5)*2.0);',
  '  vec3 c = vGold > 3.4 ? (vGold < 4.5 ? mix(vec3(1.0, 0.5, 0.85), vec3(0.64, 0.45, 1.0), clamp(vGold - 3.5, 0.0, 1.0)) : vGold < 5.5 ? mix(vec3(0.64, 0.45, 1.0), vec3(0.3, 0.6, 1.0), vGold - 4.5) : mix(vec3(0.3, 0.6, 1.0), vec3(0.3, 0.95, 0.82), min(1.0, vGold - 5.5))) : vGold < 0.0 ? (vGold > -1.0 ? mix(vec3(0.62, 0.95, 1.0), vec3(0.22, 0.5, 1.0), -vGold) : mix(vec3(0.22, 0.5, 1.0), vec3(0.36, 0.3, 0.9), min(1.0, -vGold - 1.0))) : vGold <= 1.0 ? mix(vec3(0.95, 0.93, 0.86), vec3(1.0, 0.76, 0.36), vGold) : vGold <= 2.0 ? mix(vec3(1.0, 0.76, 0.36), vec3(1.0, 0.3, 0.2), vGold - 1.0) : mix(vec3(1.0, 0.3, 0.2), vec3(0.62, 0.1, 0.3), min(1.0, vGold - 2.0));',   // (past gold: fire, burning to red and on into rose smoke; below 0: water, aqua to deep sea blue; from 3.5: the star train's colours, rose, violet, blue, teal)
  '  gl_FragColor = vec4(c*(a*vA*uOpacity), 1.0); gl_FragColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.58, 0.95), uFog); gl_FragColor *= offCard();',
  '}'].join('\n');
// A piece of water laid along the strip, so that its top follows the tape's curve (not a flat card in her plane). Each column
// starts on the tape and hangs straight along her own up, so where the tape turns sharply the water cannot fold over itself.
// uP, uA, uSpan: the strip's own places; uAt: where on the strip her middle is (U), one of her lengths in frames, across;
// uUp: one of her lengths up; uBox: its box in her lengths; uBack: how far behind the film; position: along the box, and up it.
const STRIP_RIBBON_VS = [
  'uniform vec3 uP[' + STRIP_M + ']; uniform vec3 uA[' + STRIP_M + ']; uniform vec2 uSpan; uniform mediump vec4 uBox; uniform vec3 uAt; uniform vec3 uUp; uniform float uBack;',
  'varying vec2 vUv;',
  'vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return b + 0.5*f*(c - a + f*(2.0*a - 5.0*b + 4.0*c - d + f*(3.0*(b - c) + d - a))); }',
  'vec3 crd(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return 0.5*(c - a + f*(2.0*(2.0*a - 5.0*b + 4.0*c - d) + f*3.0*(3.0*(b - c) + d - a))); }',
  'void main(){',
  '  vUv = position.xy;',
  '  float U = uAt.x + mix(uBox.x, uBox.y, vUv.x)*uAt.y, across = uAt.z;',
  '  float x = clamp((U - uSpan.x)*uSpan.y, 0.0, ' + (STRIP_M - 1).toFixed(1) + '), fi = min(floor(x), ' + (STRIP_M - 2).toFixed(1) + '), f = x - fi;',
  '  int i = int(fi), i0 = i > 0 ? i - 1 : 0, i3 = i < ' + (STRIP_M - 2) + ' ? i + 2 : ' + (STRIP_M - 1) + ';',
  '  vec3 pb = uP[i], pc = uP[i + 1], ab = uA[i], ac = uA[i + 1];',
  '  bool first = i == 0, last = i == ' + (STRIP_M - 2) + ';',
  '  vec3 p0 = first ? 2.0*pb - pc : uP[i0], p3 = last ? 2.0*pc - pb : uP[i3];',
  '  vec3 a = cr(first ? 2.0*ab - ac : uA[i0], ab, ac, last ? 2.0*ac - ab : uA[i3], f);',
  '  vec3 p = cr(p0, pb, pc, p3, f) + a*across + uUp*mix(uBox.z, uBox.w, vUv.y) - normalize(cross(crd(p0, pb, pc, p3, f), a))*uBack;',
  '  gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }'].join('\n');
const GHOST_LIVE_VS = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
// Its light is added, and what is behind it is dimmed a little wherever it is
// painted: so over the Nebula's bright clouds it keeps its colours and its shape,
// and still lets them through. (Over the dark sky the dimming shows nothing.)
// A painted ghost: uGain how bright, uFog how far its colour goes toward the sky's where it is (tNeb the Nebula's picture,
// else a soft violet), uSoft how far its edges are blurred (in its picture)
const GHOST_LIVE_FS = ['precision mediump float; uniform sampler2D tMap, tNeb; uniform float uOpacity, uDim, uGain, uFog, uSoft, uNeb; uniform vec2 uScr; varying vec2 vUv;', OFF_CARD,
  'vec4 ink(vec2 p){ vec4 t = texture2D(tMap, p); return vec4(t.rgb*t.a, t.a); }',
  'void main(){',
  '  vec4 s = ink(vUv);',
  '  if(uSoft > 0.0){ vec2 d = vec2(uSoft, -uSoft); s = s*0.36 + 0.16*(ink(vUv + d.xx) + ink(vUv + d.yy) + ink(vUv + d.xy) + ink(vUv + d.yx)); }',
  '  vec3 c = s.rgb/max(s.a, 0.001)*uGain;',
  '  if(uFog > 0.0) c = mix(c, uNeb > 0.5 ? max(texture2D(tNeb, gl_FragCoord.xy/uScr).rgb*1.5, vec3(0.3, 0.14, 0.4)) : vec3(0.36, 0.14, 0.42), uFog);',
  '  gl_FragColor = vec4(c*(s.a*uOpacity), smoothstep(0.0, 0.14, s.a)*min(1.0, uOpacity*1.3)*uDim)*offCard(); }'].join('\n');
// The ribbons of water the orca leaves behind her: smooth swells, one behind another, that keep their place on the strip as she swims
// on; each a soft bright edge with thin water hanging under it, aqua by her flukes and deep blue as it fades. vUv: across uBox, and
// up it (her lengths); uRun: how far she has swum; uW: a swell's length, its height, how far apart they are, how high the first is
const WAKE_FS = ['precision mediump float; uniform float uT, uRun, uO; uniform vec4 uBox, uW; varying vec2 vUv;',
  'void main(){ float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y), x = X + uRun;',
  '  float age = clamp((uBox.y - X)/(uBox.y - uBox.x), 0.0, 1.0);',   // (0 by her flukes, 1 where the water is still again)
  '  float there = smoothstep(0.0, 0.16, age)*(1.0 - smoothstep(0.45, 1.0, age))*smoothstep(-0.45, 0.1, x);',   // (and none where she has not been)
  '  vec3 col = vec3(0.0); float a = 0.0;',
  '  for(int i = 0; i < 3; i++){ float fi = float(i);',
  '    float y = uW.w + uW.z*fi + uW.y*(0.75 + 0.15*fi)*(1.0 - 0.45*age)*sin(6.2832*(x/uW.x + fi*0.13)) + 0.006*sin(x*9.0 + uT*0.5 + fi*2.0);',
  '    float d = y - Y, wide = 0.0065 + 0.0035*sin(x*4.0 + fi*1.9 + uT*0.2);',
  '    float edge = exp(-d*d/(wide*wide)), glow = exp(-abs(d)/0.018)*0.4, body = d > 0.0 ? exp(-d/0.05)*0.55*smoothstep(0.0, 0.006, d) : 0.0;',
  '    float thick = 0.68 + 0.32*sin(x*3.1 - uT*0.25 + fi*2.4);',   // (thicker here, thinner there: water, not a tube)
  '    vec3 c = mix(mix(vec3(0.62, 0.95, 1.0), vec3(0.2, 0.5, 1.0), smoothstep(0.0, 0.55, age)), vec3(0.36, 0.3, 0.9), smoothstep(0.5, 1.0, age));',
  '    float v = (edge*0.75 + glow + body)*thick*(0.7 + 0.15*fi); col += c*v; a = max(a, v*0.45); }',
  '  gl_FragColor = vec4(col*there*uO, min(1.0, a*there*uO)); }'].join('\n');
// The sea under the grandmother orca, for a moment: real water seen from the side, on the curve of a little planet. Three swells, the
// far ones darker and slower, each rolling with two or three long waves; foam breaking softly along the near crests, glints on the
// water, a haze of light above it; the water lifts a little under her and ripples in her wake. It all keeps its place on the strip
// and flows back past her as she swims (uRun, in her lengths). vUv: across her box, and up it; uBox: the box, in her lengths.
const SEA_FS = ['precision mediump float; uniform float uT, uRun, uO, uDim, uNeb, uK, uSong, uV0; uniform vec4 uBox, uWBox; uniform vec3 uMoon; uniform vec2 uScr; uniform sampler2D tNeb, tWhale; varying vec2 vUv;',
  'vec3 sky(vec2 p){ p = clamp(p, 0.0, 1.0); return uNeb > 0.5 ? texture2D(tNeb, p).rgb*1.5 : mix(vec3(0.5, 0.12, 0.42), vec3(0.16, 0.08, 0.42), p.y); }',   // (the Nebula's picture, where it is on the screen; else a soft violet space)
  'float hsh(float n){ return fract(sin(n)*43758.5453); }',
  'float vn(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f); return mix(hsh(i), hsh(i + 1.0), f); }',
  'float swell(float x, float t, float k){',   // (one swell's height at x: its long waves, rolling slowly)
  '  return 0.034*sin(x*2.3*k + t*0.55 + k*1.7) + 0.022*sin(x*4.1*k - t*0.42 + k*4.1) + 0.011*sin(x*7.7*k + t*0.9 + k*2.3); }',
  'void main(){',
  '  float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y);',
  '  float base = 0.0 - 0.085*X*X;',   // (the curve of the planet)
  '  float lift = 0.022*exp(-pow((X - 0.08)/0.32, 2.0)), wake = 0.009*sin(X*38.0 + uT*2.2)*exp((X + 0.25)*2.2)*(1.0 - smoothstep(-0.45, -0.25, X));',
  '  vec2 sc = gl_FragCoord.xy/uScr; vec3 col = vec3(0.0); float a = 0.0;',
  '  for(int i = 0; i < 3; i++){ float fi = float(i), x = X + uRun*(0.55 + 0.22*fi);',
  '    float s = base + 0.06*(2.0 - fi) + swell(x, uT, 1.0 + 0.23*fi)*(0.6 + 0.2*fi)*(1.0 + 0.5*uSong) + (fi > 1.5 ? lift + wake : 0.0);',   // (the swells breathe with the song: taller in its louder parts)   // (the far swells higher, as the sea looks from a little above it)
  '    float d = s - Y;',   // (how deep this point is under this swell)
  '    if(d > 0.0){ vec3 deep = mix(vec3(0.06, 0.1, 0.38), vec3(0.04, 0.2, 0.52), fi*0.5), top = mix(vec3(0.2, 0.36, 0.8), vec3(0.3, 0.85, 0.98), fi*0.5);',
  '      vec3 c = mix(top, deep, smoothstep(0.0, 0.45, d));',
  '      float crest = (swell(x, uT, 1.0 + 0.23*fi) + 0.04)/0.13;',   // (higher on its crests)
  '      float foam = smoothstep(0.03, 0.0, d)*smoothstep(0.35, 0.8, crest)*smoothstep(0.3, 0.7, vn(x*26.0 - uT*0.6 + fi*7.0))*(0.5 + 0.45*fi);',
  '      float edge = smoothstep(0.012, 0.0, d)*(0.35 + 0.3*fi);',
  '      float gl = 0.0; if(fi > 1.5){ float gx = floor(x*30.0), gy = floor(d*30.0); float r = hsh(gx*7.1 + gy*13.7); vec2 f = vec2(fract(x*30.0), fract(d*30.0)) - 0.5;',
  '        gl = step(0.93, r)*smoothstep(0.22, 0.0, length(f))*(0.5 + 0.5*sin(uT*0.8 + r*40.0))*smoothstep(0.35, 0.03, d); }',   // (glints, twinkling slowly)
  '      float up = smoothstep(0.16, 0.0, d)*(0.35 + 0.2*fi);',   // (its upper part mirrors the space above it, as water mirrors the sky)
  '      c = mix(c, sky(vec2(sc.x, sc.y + 2.0*d*uK))*0.85 + vec3(0.05, 0.18, 0.3), up);',
  '      float low = smoothstep(0.12, 0.7, d);',   // (and deep down it becomes the space itself: the Nebula, and stars)
  '      vec2 sg = vec2(x, Y)*vec2(26.0, 26.0); float sr = hsh(floor(sg.x)*7.3 + floor(sg.y)*19.1); vec2 sf = fract(sg) - 0.5;',
  '      float st = step(0.9, sr)*smoothstep(0.16, 0.0, length(sf))*(0.6 + 0.4*sin(uT*0.6 + sr*30.0));',
  '      c = mix(c, sky(sc)*0.9 + vec3(0.03, 0.02, 0.08), low*0.85) + vec3(1.0, 0.9, 0.97)*st*low;',
  '      if(fi > 1.5){ float wx = X + 0.014*sin(Y*48.0 + uT*1.2) + 0.008*sin(Y*90.0 - uT*0.9), wy = 2.0*s - Y;',   // (her reflection in the near water, wavering)
  '        vec2 wu = vec2((wx - uWBox.x)/(uWBox.y - uWBox.x), uV0 + (wy - uWBox.z)/(uWBox.w - uWBox.z)*(1.0 - uV0));',
  '        if(wu.x > 0.0 && wu.x < 1.0 && wu.y > uV0 && wu.y < 1.0){ vec4 wt = texture2D(tWhale, wu); c = mix(c, c*0.55 + wt.rgb*1.1, wt.a*0.85*smoothstep(0.55, 0.02, d)*(0.8 + 0.2*sin(Y*70.0 + uT*1.5))); }',
  '        if(uMoon.z > 0.0 && uMoon.y > sc.y){ float w = 0.02 + 0.12*(uMoon.y - sc.y), pth = exp(-pow((sc.x - uMoon.x)/w, 2.0))*smoothstep(0.6, 0.0, d);',   // (the moon lays a path of light on the water)
  '          vec2 g = vec2(x*30.0, d*46.0 + 0.6*sin(x*9.0 + uT*0.8)), gi = floor(g); float r = hsh(gi.x*3.7 + gi.y*11.3); vec2 f = fract(g) - 0.5 - (vec2(hsh(r*91.0), hsh(r*57.0)) - 0.5)*0.6;',   // (glitter scattered on the moving water, never a grid)
  '          float sp = step(0.55, r)*smoothstep(0.2, 0.0, length(f*vec2(0.6, 1.4)))*(0.5 + 0.5*sin(uT*0.9 + r*50.0));',
  '          c += vec3(0.92, 0.88, 1.0)*pth*(0.3 + 1.4*sp)*uMoon.z; } }',
  '      c += vec3(0.75, 0.95, 1.0)*(edge + foam) + vec3(1.0)*gl;',
  '      float al = mix(0.62, 0.88, fi*0.5);',
  '      col = mix(col, c, al); a = mix(a, 1.0, al); }',
  '    else if(fi < 0.5){ float h = smoothstep(0.09, 0.0, -d); col += vec3(0.3, 0.8, 1.0)*h*0.35; a = max(a, h*0.25); } }',   // (a haze of light just above the far water)
  '  float fade = smoothstep(0.02, 0.27, vUv.x)*smoothstep(0.98, 0.75, vUv.x)*smoothstep(0.0, 0.35, vUv.y);',
  '  a *= fade; col *= fade;',
  '  gl_FragColor = vec4(col*uO, a*min(1.0, uO*1.3)*uDim); }'].join('\n');
// The flame horse's road: for a moment the tape under it is slow lava. It is a ribbon laid on the strip's own curve (as the
// frames are: ROAD_VS), so it bends and dances as the tape does, set as far behind it as the horse is, so its lip stays under
// the hooves. uAt: the horse's place on the strip (U), one of its units in frames, and how far up the film its hooves are;
// uUnit: one of its units in film heights; position: how far along the box, and up it.
const ROAD_VS = [
  'uniform vec3 uP[' + STRIP_M + ']; uniform vec3 uA[' + STRIP_M + ']; uniform vec2 uSpan; uniform vec4 uBox; uniform vec3 uAt; uniform float uUnit, uBack;',
  'varying vec2 vUv;',
  'vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return b + 0.5*f*(c - a + f*(2.0*a - 5.0*b + 4.0*c - d + f*(3.0*(b - c) + d - a))); }',
  'vec3 crd(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return 0.5*(c - a + f*(2.0*(2.0*a - 5.0*b + 4.0*c - d) + f*3.0*(3.0*(b - c) + d - a))); }',
  'void main(){',
  '  vUv = position.xy;',
  '  float U = uAt.x + mix(uBox.x, uBox.y, vUv.x)*uAt.y, across = uAt.z + mix(uBox.z, uBox.w, vUv.y)*uUnit;',
  '  float x = clamp((U - uSpan.x)*uSpan.y, 0.0, ' + (STRIP_M - 1).toFixed(1) + '), fi = min(floor(x), ' + (STRIP_M - 2).toFixed(1) + '), f = x - fi;',
  '  int i = int(fi), i0 = i > 0 ? i - 1 : 0, i3 = i < ' + (STRIP_M - 2) + ' ? i + 2 : ' + (STRIP_M - 1) + ';',
  '  vec3 pb = uP[i], pc = uP[i + 1], ab = uA[i], ac = uA[i + 1];',
  '  bool first = i == 0, last = i == ' + (STRIP_M - 2) + ';',
  '  vec3 p0 = first ? 2.0*pb - pc : uP[i0], p3 = last ? 2.0*pc - pb : uP[i3];',
  '  vec3 a = cr(first ? 2.0*ab - ac : uA[i0], ab, ac, last ? 2.0*ac - ab : uA[i3], f);',
  '  vec3 p = cr(p0, pb, pc, p3, f) + a*across - normalize(cross(crd(p0, pb, pc, p3, f), a))*uBack;',
  '  gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }'].join('\n');
// Its lava, in the horse's own units (X, Y: its hooves at 0), its patterns held to the strip (x), so it stays where it lies
// as the horse runs on, from where it came onto the tape (uFrom) to just under its hooves, never ahead of them: a molten
// lip that wobbles, dark crust with glowing seams, hot spots that drift, embers rising, and
// its hoofprints cooling behind it. All of it is slow. No edge is a line: the noise bends every one, and colour and cover
// fade by the same mask, to nothing before the ribbon ends. (tNoise: roadNoise's tile, one lump to a unit at p/32)
const ROAD_FS = ['precision highp float; uniform float uT, uRun, uFrom, uO, uDim, uBass, uPrints; uniform mat3 uTint; uniform vec4 uBox; uniform sampler2D tNoise; varying vec2 vUv;',
  'float hsh(float n){ return fract(sin(n)*43758.5453); }',
  'float na(vec2 p){ return texture2D(tNoise, p/32.0).r; }',
  'float nb(vec2 p){ return texture2D(tNoise, p/32.0).g; }',
  'void main(){',
  '  float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y), x = X + uRun;',   // (x: where on the strip)
  '  float top = -0.11 + 0.34*(na(vec2(x*1.25 + uT*0.1, uT*0.09)) - 0.5) + 0.13*(nb(vec2(x*3.4 - uT*0.16, uT*0.12 + 5.0)) - 0.5), d = top - Y;',   // (its lip: wobbling, never straight)
  '  vec2 p = vec2(x*0.8 + uT*0.1, Y*1.25 + uT*0.07);',   // (it flows: back along the tape and down, slowly, swirled)
  '  vec2 w = vec2(na(p*0.7 + vec2(0.0, uT*0.05)), nb(p*0.7 + vec2(3.0, -uT*0.04))) - 0.5;',
  '  float q = na(p + w*1.6), f = nb(p*2.3 + w*1.2 + 9.0), body = clamp((q*0.65 + f*0.35 - 0.5)*1.7 + 0.52, 0.0, 1.0);',
  '  float seam = 1.0 - smoothstep(0.0, 0.13, abs(na(p*1.5 + w*2.0 + 17.0) - 0.5));',
  '  float hot = smoothstep(0.6, 0.82, nb(vec2(x*0.55 - uT*0.16, Y*0.9 + uT*0.05 + 21.0) + w));',   // (hot spots, drifting)
  '  float glow = 1.0 + uBass;',   // (the bass: a little more glow, never a flash)
  '  vec3 c = mix(vec3(0.13, 0.0, 0.015), vec3(0.72, 0.02, 0.055), smoothstep(0.22, 0.55, body));',   // (crust → deep red...)
  '  c = mix(c, vec3(1.0, 0.2, 0.03), smoothstep(0.55, 0.85, body)*0.85);',   // (...→ molten)
  '  float crust = smoothstep(0.56, 0.4, na(p*1.15 + w*1.3 + 31.0))*smoothstep(0.1, 0.5, d);',   // (dark plates of crust riding on it...)
  '  c = mix(c, vec3(0.07, 0.002, 0.01), crust*0.82);',
  '  c += vec3(0.95, 0.26, 0.03)*seam*seam*(0.3 + 0.5*crust)*glow;',   // (...and glowing seams that crack them)
  '  c += vec3(1.0, 0.5, 0.09)*hot*0.6*glow*(1.0 - 0.5*crust);',
  '  c += vec3(1.0, 0.34, 0.07)*smoothstep(0.42, 0.0, d)*(0.1 + 1.1*smoothstep(0.25, 0.75, q))*glow + vec3(1.0, 0.72, 0.3)*smoothstep(0.09, 0.0, d)*smoothstep(0.52, 0.78, f)*0.8;',   // (the lip: thick, brighter in places, dim in others)
  '  vec2 eg = vec2(x*9.0, (Y - uT*0.07)*9.0); float er = hsh(floor(eg.x)*3.7 + floor(eg.y)*11.3); vec2 ef = fract(eg) - 0.5 - (vec2(hsh(er*91.0), hsh(er*57.0)) - 0.5)*0.6;',
  '  c += vec3(1.0, 0.42, 0.15)*step(0.86, er)*smoothstep(0.12, 0.0, length(ef))*(0.5 + 0.5*sin(uT*0.7 + er*40.0))*smoothstep(0.05, 0.3, d)*smoothstep(1.6, 0.6, d);',   // (embers rising slowly)
  '  float cell = floor(x/0.75), fx = (fract(x/0.75) - 0.5)*0.75 + 0.1*(hsh(cell*5.3) - 0.5), r = hsh(cell*3.1);',   // (its hoofprints: where it has been, cooling behind it)
  '  float cool = step(0.2, r)*smoothstep(0.45, 0.1, X)*exp(min(0.0, X - 0.1)*0.55), pl = length(vec2(fx/0.2, (d - 0.07)/0.06));',
  '  c += (vec3(1.0, 0.6, 0.25)*smoothstep(1.0, 0.0, pl)*1.8 + vec3(1.0, 0.25, 0.1)*smoothstep(2.5, 0.0, pl)*0.3)*cool*uPrints;',
  '  float haze = smoothstep(0.36, 0.0, -d)*(0.25 + 0.75*na(vec2(x*2.0 + uT*0.05, Y*3.0 - uT*0.25)));',   // (a heat haze just over it)
  '  float lava = smoothstep(-0.1, 0.07, d);',
  '  vec3 col = mix(vec3(1.0, 0.3, 0.1)*haze*0.38, c, lava); float a = mix(haze*0.18, mix(0.86, 0.6, smoothstep(0.4, 2.4, d)), lava);',
  '  float n1 = na(vec2(x*0.7, Y*0.9 + uT*0.05) + 40.0) - 0.5, n2 = nb(vec2(x*1.9, Y*2.1 - uT*0.03) + 50.0) - 0.5;',   // (its edges: bent by noise, long and soft)
  '  float deep = smoothstep(3.35, 0.9, d + 1.4*n1 + 0.6*n2), Xw = X + 2.6*n1 + 1.2*n2;',
  '  float mask = deep*smoothstep(-10.5, -3.5, Xw)*smoothstep(1.15, 0.15, X + 0.7*n2 + 0.3*n1)*smoothstep(uFrom - 0.45, uFrom + 0.45, x + 0.9*n1 + 0.7*n2)',
  '    *smoothstep(0.0, 0.08, vUv.x)*smoothstep(1.0, 0.92, vUv.x)*smoothstep(0.0, 0.2, vUv.y)*smoothstep(1.0, 0.95, vUv.y);',   // (and nothing at all at the ribbon's own edges)
  '  col = uTint*col*mask; a *= mask;',   // (red as it is mixed; under the ghost ship its red is turned to a haunted green)
  '  gl_FragColor = vec4(col*uO, a*min(1.0, uO*1.3)*uDim); }'].join('\n');
// The lava's noise, worked out once: a tile that joins itself, 32 lumps a side, two of its own in red and green.
function roadNoise(){
  const S = 256, data = new Uint8Array(S*S*4), r = rng(20261222);
  const lattice = n => { const v = new Float32Array(n*n); for(let i = 0; i < n*n; i++) v[i] = r(); return (x, y) => {
    const gx = x*n/S, gy = y*n/S, ix = Math.floor(gx), iy = Math.floor(gy); let fx = gx - ix, fy = gy - iy; fx = fx*fx*(3 - 2*fx); fy = fy*fy*(3 - 2*fy);
    const a = v[(iy % n)*n + ix % n], b = v[(iy % n)*n + (ix + 1) % n], c = v[((iy + 1) % n)*n + ix % n], d = v[((iy + 1) % n)*n + (ix + 1) % n];
    return (a + (b - a)*fx)*(1 - fy) + (c + (d - c)*fx)*fy; }; };
  const big = [lattice(32), lattice(32)], fine = [lattice(64), lattice(64)];
  for(let y = 0; y < S; y++) for(let x = 0; x < S; x++){
    const o = (y*S + x)*4;
    for(let c = 0; c < 2; c++) data[o + c] = Math.round(255*(big[c](x, y)*0.75 + fine[c](x, y)*0.25));
    data[o + 3] = 255;
  }
  return data;
}
const GHOST_LINE_VS = 'attribute float aAlpha; varying vec2 vUv; varying float vA;\nvoid main(){ vUv = uv; vA = aAlpha; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
const GHOST_LINE_FS = 'precision mediump float; uniform sampler2D tSheet; uniform float uOpacity, uFog, uSoft; varying vec2 vUv; varying float vA;\nvoid main(){ vec3 c = texture2D(tSheet, vUv).rgb;\n  if(uSoft > 0.0){ vec2 d = vec2(uSoft, -uSoft); c = c*0.36 + 0.16*(texture2D(tSheet, vUv + d.xx).rgb + texture2D(tSheet, vUv + d.yy).rgb + texture2D(tSheet, vUv + d.xy).rgb + texture2D(tSheet, vUv + d.yx).rgb); }\n  c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15)))*vec3(1.05, 0.55, 1.25), uFog);\n  gl_FragColor = vec4(c*(vA*uOpacity), 1.0); }';
// The sheet of the ghosts' pictures, painted once, in their own colours on black
// (they are added to what is behind them). Its places are GHOST_CELL's: the
// rails in sharp pale gold and the lamp's soft beam; the engine and a car in
// moonlight blue, a soft glowing edge round a thin mist (never glass: no shine,
// no solid panel); a spoked wheel; a puff of smoke; a warm window.
const GHOST_INK = 'rgb(255,242,209)';
const GHOST_INKS = { moon: '214,230,255', shade: '150,172,232', violet: '188,156,255', warm: '255,214,150', gold: '255,190,90', lamp: '255,196,110',
                     water: '120,205,255', waterDeep: '70,120,255', aqua: '170,245,255', emberEdge: '255,104,72', emberFar: '190,60,80', ember: '230,44,70', flame: '255,110,60', flameHot: '255,220,140' };   // (the flame horse's)
function ghostSheet(doc){
  const c = doc.createElement('canvas'); c.width = GHOST_SHEET[0]; c.height = GHOST_SHEET[1];
  const g = c.getContext('2d'), S = GHOST_SHEET[0]/4, z = S/256, TAU2 = Math.PI*2, R_ = GHOST_TRAIN, P = S/R_.SPAN;
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // (w and blur in the sheet's own pixels, whatever the drawing's scale)
  const line = (w, blur, draw, col, a) => { const sc = g.getTransform ? Math.abs(g.getTransform().a) || 1 : 1; g.save(); g.strokeStyle = col || GHOST_INK; g.lineWidth = w*z/sc; g.globalAlpha = a === undefined ? 1 : a;
    g.save(); g.globalAlpha *= 0.6; g.shadowColor = col || GHOST_INK; g.shadowBlur = blur*z; g.beginPath(); draw(); g.stroke(); g.restore(); g.beginPath(); draw(); g.stroke(); g.restore(); };   // its glow, then the line itself
  const cell = (k, draw) => { const x = (k % 4)*S, y = Math.floor(k/4)*S; g.save(); g.beginPath(); g.rect(x, y, S, S); g.clip(); g.translate(x, y); draw(); g.restore(); };
  cell(GHOST_CELL.rail, () => line(6, 10, () => { g.moveTo(-8*z, S/2); g.lineTo(S + 8*z, S/2); }));
  // its lamp's beam: a soft cone of pale gold ahead of it, brightest at the lamp
  cell(GHOST_CELL.beam, () => { g.translate(0, S/2); g.scale(P, -P);
    for(let i = 0; i < 12; i++){ const half = 0.012 + 0.2*(1 - i/12), len = 0.55 + 0.4*(1 - i/12), gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,236,190,0.085)'); gr.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0.008); g.lineTo(len, half); g.lineTo(len, -half); g.lineTo(0, -0.008); g.closePath(); g.fill(); } });
  // the engine and a car
  const INK = '255,208,128', rnd = rng(7);   // (its ghost glass: gold)
  const body = (name, shapes, lines) => cell(GHOST_CELL[name], () => {
    const own = doc.createElement('canvas'); own.width = own.height = S; const q = own.getContext('2d');
    const b = GHOST_BOX[name], X = x => (x - b[0])/(b[1] - b[0])*S, Y = y => S - (y - b[2])/(b[3] - b[2])*S;
    const trace = pts => { q.beginPath(); pts.forEach((pt, i) => i ? q.lineTo(X(pt[0]), Y(pt[1])) : q.moveTo(X(pt[0]), Y(pt[1]))); q.closePath(); };
    q.lineJoin = q.lineCap = 'round';
    for(const pts of shapes){ q.save(); trace(pts); q.clip();
      q.fillStyle = 'rgba(200,135,40,0.11)'; q.fillRect(0, 0, S, S);
      for(let i = 0; i < 70; i++){ const x = rnd()*S, y = rnd()*S, rad = 18 + rnd()*55, gr = q.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(' + INK + ',0.06)'); gr.addColorStop(1, 'rgba(' + INK + ',0)'); q.fillStyle = gr; q.fillRect(x - rad, y - rad, 2*rad, 2*rad); }
      trace(pts); q.strokeStyle = 'rgba(' + INK + ',0.17)'; q.lineWidth = 26; q.shadowColor = 'rgb(' + INK + ')'; q.shadowBlur = 24; q.stroke(); q.restore(); }   // (light gathers just inside the edge)
    for(const pts of shapes){ q.save(); trace(pts); q.strokeStyle = 'rgba(' + INK + ',0.66)'; q.lineWidth = 4.5; q.shadowColor = 'rgb(255,186,80)'; q.shadowBlur = 16; q.stroke(); q.stroke(); q.restore(); }
    for(const l of lines){ q.save(); q.beginPath(); q.moveTo(X(l[0]), Y(l[1])); q.lineTo(X(l[2]), Y(l[3])); q.strokeStyle = 'rgba(' + INK + ',0.42)'; q.lineWidth = 4; q.shadowColor = 'rgb(' + INK + ')'; q.shadowBlur = 8; q.stroke(); q.restore(); }
    // the edge is broken here and there, more toward its foot: mist, not a pane
    q.globalCompositeOperation = 'destination-out';
    for(let i = 0; i < 90; i++){ const x = rnd()*S, y = S*Math.sqrt(rnd()), rad = 14 + rnd()*34, gr = q.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - rad, y - rad, 2*rad, 2*rad); }
    g.drawImage(own, 0, 0, S, S);
  });
  const dome = (cx, y, rad, n) => Array.from({ length: n + 1 }, (_, i) => [cx - rad*Math.cos(i*Math.PI/n), y + rad*1.15*Math.sin(i*Math.PI/n)]);
  body('engine', [
    [[-0.44, 0.16], [-0.44, 0.47], [-0.13, 0.47], [-0.13, 0.16]],                                         // its cab
    [[-0.49, 0.47], [-0.45, 0.515], [-0.29, 0.54], [-0.12, 0.515], [-0.08, 0.47]],                        // ...and roof
    [[-0.13, 0.19], [-0.13, 0.385], [0.40, 0.385], [0.445, 0.36], [0.47, 0.29], [0.445, 0.21], [0.40, 0.19]],   // boiler and round nose
    [[0.285, 0.385], [0.29, 0.49], [0.248, 0.575], [0.268, 0.6], [0.368, 0.6], [0.388, 0.575], [0.346, 0.49], [0.35, 0.385]],   // chimney
    dome(0.09, 0.385, 0.062, 10), dome(-0.045, 0.385, 0.033, 8),
    [[0.44, 0.165], [0.61, 0.025], [0.44, 0.025]],                                                        // cowcatcher
  ], [[0.02, 0.19, 0.02, 0.385], [0.2, 0.19, 0.2, 0.385], [0.4, 0.19, 0.4, 0.385], [-0.47, 0.158, 0.48, 0.158], [0.48, 0.16, 0.5, 0.035], [0.53, 0.1, 0.535, 0.035]]);
  body('coach', [
    [[-0.36, 0.13], [-0.36, 0.385], [0.36, 0.385], [0.36, 0.13]],
    [[-0.385, 0.385], [-0.34, 0.43], [-0.18, 0.455], [0.18, 0.455], [0.34, 0.43], [0.385, 0.385]],
    [[-0.2, 0.455], [-0.18, 0.49], [0.18, 0.49], [0.2, 0.455]],
  ], [[-0.36, 0.2, 0.36, 0.2], [-0.44, 0.15, -0.36, 0.15], [0.36, 0.15, 0.44, 0.15], [-0.3, 0.11, 0.3, 0.11]]);
  cell(GHOST_CELL.wheel, () => { const m = S/2, R = S/2*R_.ring;
    g.fillStyle = 'rgba(120,145,210,0.12)'; g.beginPath(); g.arc(m, m, R, 0, TAU2); g.fill();
    const st = (w, a, draw) => { g.save(); g.strokeStyle = 'rgba(' + INK + ',' + a + ')'; g.lineWidth = w; g.shadowColor = 'rgb(' + INK + ')'; g.shadowBlur = 18; g.beginPath(); draw(); g.stroke(); g.restore(); };
    st(34, 0.9, () => g.arc(m, m, R - 8, 0, TAU2));                         // the tyre
    st(9, 0.55, () => g.arc(m, m, R - 46, 0, TAU2));                        // the rim inside it
    st(20, 0.78, () => { for(let k = 0; k < 6; k++){ const a = k*TAU2/6; g.moveTo(m + Math.cos(a)*34, m + Math.sin(a)*34); g.lineTo(m + Math.cos(a)*(R - 46), m + Math.sin(a)*(R - 46)); } });
    g.fillStyle = 'rgba(' + INK + ',0.85)'; g.beginPath(); g.arc(m, m, 40, 0, TAU2); g.fill();   // the hub
    g.fillStyle = 'rgba(' + INK + ',0.5)'; g.beginPath(); g.arc(m, m, R - 46, 0.55, 2.6); g.closePath(); g.fill(); });   // its counterweight
  cell(GHOST_CELL.puff, () => ghostPuff(g, S/2, S/2, S/2));
  cell(GHOST_CELL.window, () => { g.shadowColor = 'rgb(255,190,90)'; g.shadowBlur = 90; g.fillStyle = 'rgba(255,200,110,0.95)';
    const x = S*0.22, y = S*0.2, w = S*0.56, h = S*0.6, rad = S*0.2;
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + rad); g.arcTo(x, y, x + rad, y, rad); g.arcTo(x + w, y, x + w, y + rad, rad); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.fill();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(60,35,20,0.75)'; g.lineWidth = 16; g.beginPath(); g.moveTo(S/2, y); g.lineTo(S/2, y + h); g.moveTo(x, S*0.52); g.lineTo(x + w, S*0.52); g.stroke(); });
  return c;
}
// A lumpy puff of smoke about (x, y), R to its edge: round blobs, and a faint curl.
function ghostPuff(g, x, y, R){
  const q = rng(31), INK = GHOST_INKS.moon;
  const blob = (bx, by, rad, a) => { const gr = g.createRadialGradient(bx, by, 0, bx, by, rad); gr.addColorStop(0, 'rgba(' + INK + ',' + a + ')'); gr.addColorStop(0.6, 'rgba(' + INK + ',' + a*0.55 + ')'); gr.addColorStop(1, 'rgba(' + INK + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, rad, 0, Math.PI*2); g.fill(); };
  blob(x, y, R*0.6, 0.42);
  for(let i = 0; i < 9; i++){ const a = i*Math.PI*2/9 + q(), d = R*(0.34 + 0.12*q()); blob(x + Math.cos(a)*d, y + Math.sin(a)*d, R*(0.28 + 0.14*q()), 0.4); }
  g.save(); g.strokeStyle = 'rgba(' + INK + ',0.09)'; g.lineWidth = R/16; g.shadowColor = 'rgb(' + INK + ')'; g.shadowBlur = R/18; g.beginPath();
  for(let i = 0; i <= 60; i++){ const t = i/60, a = t*7.5, d = R*(0.06 + 0.44*t); i ? g.lineTo(x + Math.cos(a)*d, y + Math.sin(a)*d) : g.moveTo(x + Math.cos(a)*d, y + Math.sin(a)*d); } g.stroke(); g.restore();
}

// ---- The painted ghosts (they need a browser): the sentinel and the sailboat -------
// One picture, painted again as they move. Each thing is painted in parts, each
// part a soft glowing edge round a thin mist, in its own colour; a part laid
// over another first cuts a dark gap into it, so the parts read apart.
const LIVE_PX = 448;                                      // the picture's side: about as sharp as a phone shows it
const RIDER_BOX = [-1.55, 1.5, -0.05, 2.05];             // what of his own space his picture covers: x0, x1, y0, y1
const BOAT_BOX = [-0.5, 0.5, -0.22, 0.78];                // ...and the sailboat's square, from its middle and up from its waterline
const WHALE_BOX = [-0.5, 0.5, -0.1, 0.56];                // ...and the whale's: its length across, from its middle; up from just under its belly (the picture's top part)
function ghostPainter(doc){
  const make = () => { const c = doc.createElement('canvas'); c.width = c.height = LIVE_PX; return c; };
  const TAU2 = Math.PI*2, INK = GHOST_INKS;
  const mist = make(), puff = doc.createElement('canvas'); puff.width = puff.height = 128;
  ghostPuff(puff.getContext('2d'), 64, 64, 64);
  { const m = mist.getContext('2d'), q = rng(19); for(let i = 0; i < 130; i++){ const x = q()*LIVE_PX, y = q()*LIVE_PX, rad = 14 + q()*44, gr = m.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(235,240,255,0.13)'); gr.addColorStop(1, 'rgba(235,240,255,0)'); m.fillStyle = gr; m.fillRect(x - rad, y - rad, 2*rad, 2*rad); } }
  const col = (ink, a) => 'rgba(' + ink + ',' + a + ')';
  // one part: shape(ctx) adds its outline to the path. o: { rim, fill, gap, w, limbs (made of limbs that overlap: no inner glow, which would trace each) }
  // (it is painted straight onto the picture, with no layer of its own: on a phone the picture is painted as it moves)
  function part(g, shape, ink, o){
    o = o || {};
    g.lineJoin = g.lineCap = 'round';
    g.beginPath(); shape(g);
    if(o.gap){ g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = o.gap; g.stroke(); g.fill(); g.globalCompositeOperation = 'source-over'; }
    g.strokeStyle = col(ink, 0.15); g.lineWidth = 16; g.stroke();                       // a soft glow round it...
    g.strokeStyle = col(ink, o.rim === undefined ? 0.7 : o.rim); g.lineWidth = o.w || 5; g.stroke();   // ...and its edge
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';   // (only the outer half of each: the limbs inside one another leave no lines)
    g.fillStyle = col(ink, o.fill === undefined ? 0.13 : o.fill); g.fill();
    if(!o.limbs){ g.save(); g.clip(); g.strokeStyle = col(ink, 0.17); g.lineWidth = 20; g.stroke(); g.restore(); }   // light gathers just inside its edge
  }
  // the mist in them all, laid once over what has been painted
  const misted = (g, h) => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.drawImage(mist, 0, 0, LIVE_PX, h, 0, 0, LIVE_PX, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  // a limb that tapers from one round end to the other
  function capsule(c, x0, y0, r0, x1, y1, r1){
    const d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), b = d > Math.abs(r0 - r1) ? Math.acos((r0 - r1)/d) : 0.01;
    c.moveTo(x0 + r0*Math.cos(a + b), y0 + r0*Math.sin(a + b)); c.arc(x0, y0, r0, a + b, a - b + TAU2); c.arc(x1, y1, r1, a - b, a + b); c.closePath();
  }
  const dot = (g, x, y, rad, ink, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col(ink, a)); gr.addColorStop(1, col(ink, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU2); g.fill(); };
  const line = (g, ink, a, w, draw) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col(ink, a*0.25); g.lineWidth = w*3.2; g.beginPath(); draw(g); g.stroke(); g.strokeStyle = col(ink, a); g.lineWidth = w; g.stroke(); g.restore(); };

  // a tongue of flame from (x0, y0) to its tip (x1, y1), w wide at its root, bending by b (pixels, across it): white-gold at its root, red, then gone
  function flame(g, x0, y0, x1, y1, w, b, a){
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, mx = (x0 + x1)/2 + nx*b, my = (y0 + y1)/2 + ny*b;
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, col(INK.flameHot, a)); gr.addColorStop(0.3, col(INK.flame, a*0.85)); gr.addColorStop(0.7, col(INK.ember, a*0.5)); gr.addColorStop(1, col(INK.ember, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 + nx*w, y0 + ny*w); g.quadraticCurveTo(mx + nx*w*0.7, my + ny*w*0.7, x1, y1); g.quadraticCurveTo(mx - nx*w*0.7, my - ny*w*0.7, x0 - nx*w, y0 - ny*w); g.closePath(); g.fill();
  }
  // a strand of fire along the points pts (pixels), w wide at its root and narrowing to nothing: ember at its root, flame along it, red to its tip
  function strand(g, pts, w, a){
    const n = pts.length - 1, L = [], R = [];
    for(let j = 0; j <= n; j++){ const p = pts[j], q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, ww = w*Math.pow(1 - j/n, 0.6)*(0.6 + 0.4*Math.sin(Math.PI*Math.min(1, 2.5*j/n)));
      L.push([p[0] - dy/d*ww, p[1] + dx/d*ww]); R.push([p[0] + dy/d*ww, p[1] - dx/d*ww]); }
    const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[n][0], pts[n][1]);
    gr.addColorStop(0, col(INK.emberEdge, a*0.5)); gr.addColorStop(0.3, col(INK.flame, a)); gr.addColorStop(0.65, col(INK.ember, a*0.75)); gr.addColorStop(1, col(INK.ember, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(L[0][0], L[0][1]); for(let j = 1; j <= n; j++) g.lineTo(L[j][0], L[j][1]); for(let j = n; j >= 0; j--) g.lineTo(R[j][0], R[j][1]); g.closePath(); g.fill();
  }
  // -- the flame horse: a shadow of a horse, an ember edge round its dark body; a mane of fire, a tail of fire streaming back
  // (the rest of its tail is left on the strip, as puffs: RIDER.FIRE), fire at its hooves, an ember for an eye. t: seconds
  // (its flames flicker slowly with it: under half a time a second)
  const NAME = {}; RIDER_BONES.forEach((b, i) => { NAME[b[0]] = i; });
  // (and its foal, of the same glass, running beside it, in front of it: smaller, its stride its own, its fire softer and its tail short)
  function rider(g, pose, t, gait){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX);
    const S0 = LIVE_PX/(RIDER_BOX[1] - RIDER_BOX[0]), FO = NOWLIGHT.GHOST.RIDER.FOAL, z = FO.SIZE;
    horse(g, pose, t, S0, RIDER_BOX[0], RIDER_BOX[3], 1);
    if(z > 0){   // (its gallop is painted once, FOAL_STEPS pictures of it, the first time each is needed, and then only laid on: a second horse painted every frame was too much for a phone)
      const n = FOAL_STEPS, i = gait === null || gait === undefined ? n : Math.floor((((t || 0)*FO.STRIDE + 0.4) % 1)*n) % n;
      if(!foalSteps) foalSteps = []; let c = foalSteps[i];
      if(!c){ c = foalSteps[i] = doc.createElement('canvas'); c.width = Math.ceil(LIVE_PX*z); c.height = Math.ceil((RIDER_BOX[3] - RIDER_BOX[2])*S0*z);
        horse(c.getContext('2d'), riderPose(i < n ? (i + 0.5)/n : null), 3.1 + i*0.37, S0*z, RIDER_BOX[0], RIDER_BOX[3], z); }
      g.drawImage(c, Math.round((FO.AT[0] + RIDER_BOX[0]*z - RIDER_BOX[0])*S0), Math.round((RIDER_BOX[3] - FO.AT[1] - RIDER_BOX[3]*z)*S0)); }
  }
  const FOAL_STEPS = 16; let foalSteps = null;
  function horse(g, pose, t, S, x0, y1, z){
    const X = x => (x - x0)*S, Y = y => (y1 - y)*S, big = z >= 1;
    const B = n => pose.bones[NAME[n]], ft = t || 0, fl = (k, hz) => 0.85 + 0.15*Math.sin(ft*hz + k*1.9);
    const limbs = names => c => { for(const n of names){ const b = B(n); capsule(c, X(b[0]), Y(b[1]), b[2]*S, X(b[3]), Y(b[4]), b[5]*S); } };
    const nk = B('neck'), hd = B('head'), tl = B('tail'), te = B('tailEnd'), rp = B('rump'), ch = B('chest');
    const nl = Math.hypot(nk[3] - nk[0], nk[4] - nk[1]), dx = (nk[3] - nk[0])/nl, dy = (nk[4] - nk[1])/nl, px = -dy, py = dx;   // along its neck, and across it (toward its crest)
    const at = (u, s) => [nk[0] + (nk[3] - nk[0])*u + px*s, nk[1] + (nk[4] - nk[1])*u + py*s];
    const wither = [at(0, 0.27)[0] - dx*0.2, at(0, 0.27)[1] - dy*0.2], poll = at(1, 0.07), throat = at(1, -0.09), breast = at(0, -0.21), crestC = at(0.45, 0.36), underC = at(0.6, -0.1);
    part(g, limbs(['farHindUp', 'farHindLow', 'farHindFoot', 'farForeUp', 'farForeLow', 'farForeFoot']), INK.emberFar, { rim: 0.45, fill: 0.08, limbs: true });
    // its tail of fire: a horse's tail, high from the dock, arching and falling back in long strands of flame that
    // fan a little and wave slowly, out to the picture's edge (behind its body; past it, the puffs carry it on)
    g.globalCompositeOperation = 'lighter';
    { const p0 = [tl[0] + 0.03, tl[1] - 0.02], c0 = [tl[3] + 0.06, tl[4] + 0.16], p1 = [te[3], te[4]], p2 = big ? [RIDER_BOX[0] + 0.03, tailDrop(te)] : [te[3] - 0.25, te[4] - 0.08];
      const along = s => { if(s < 0.7){ const u = s/0.7, v = 1 - u; return [v*v*p0[0] + 2*u*v*c0[0] + u*u*p1[0], v*v*p0[1] + 2*u*v*c0[1] + u*u*p1[1]]; }
        const u = (s - 0.7)/0.3; return [p1[0] + (p2[0] - p1[0])*u, p1[1] + (p2[1] - p1[1])*u]; };
      for(let k = 0; k < (big ? 9 : 5); k++){ const f = k/(big ? 8 : 4) - 0.5, a = (k % 3 === 1 ? 0.7 : 0.45)*fl(k, 1.6)*(big ? 1 : 0.7), w = (k % 3 === 1 ? 0.06 : 0.042)*S;
        const pts = []; for(let j = 0, J = big ? 18 : 10; j <= J; j++){ const sj = j/J, q = along(sj); pts.push([X(q[0]), Y(q[1] + f*0.22*sj + 0.05*sj*Math.sin(ft*1.3 - sj*4 + k*0.9))]); }
        strand(g, pts, w, a); } }
    g.globalCompositeOperation = 'source-over';
    // its body: the barrel, legs and head, the neck full and arched (from the withers along its crest to the poll, down its throat), its cheek.
    // It is red ghost glass, as the orca is glass: an intense red neon edge, and inside it a red glow (its edges drawn, then all inside
    // cleared and filled, so no line is left between limbs)
    const body = c => { limbs(['rump', 'chest', 'neck', 'head', 'ear', 'hindUp', 'hindLow', 'hindFoot', 'foreUp', 'foreLow', 'foreFoot'])(c);
      c.moveTo(X(wither[0]), Y(wither[1])); c.quadraticCurveTo(X(crestC[0]), Y(crestC[1]), X(poll[0]), Y(poll[1])); c.lineTo(X(throat[0]), Y(throat[1])); c.quadraticCurveTo(X(underC[0]), Y(underC[1]), X(breast[0]), Y(breast[1])); c.closePath();
      c.moveTo(X(hd[0] + 0.12), Y(hd[1] - 0.04)); c.arc(X(hd[0]), Y(hd[1] - 0.04), 0.12*S, 0, TAU2); c.closePath();
      capsule(c, X(hd[0] + 0.05), Y(hd[1] - 0.02), 0.085*S, X(hd[3]), Y(hd[4]), 0.062*S); };
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = big ? 9 : 6; g.beginPath(); body(g); g.stroke(); g.globalCompositeOperation = 'source-over';
    for(const [lw, a, ink] of [[16, 0.3, '255,40,64'], [5, 1, '255,105,105'], [2, 1, '255,232,220']]){ g.strokeStyle = col(ink, a); g.lineWidth = lw*(big ? 1 : 0.72); g.beginPath(); body(g); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); body(g); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(70,2,16,0.55)'; g.fill(); g.globalCompositeOperation = 'lighter'; { const lg = g.createLinearGradient(0, Y(1.35), 0, Y(0)); lg.addColorStop(0, 'rgba(255,64,84,0.55)'); lg.addColorStop(0.5, 'rgba(235,32,60,0.34)'); lg.addColorStop(1, 'rgba(200,20,50,0.12)'); g.fillStyle = lg; g.fill(); } g.globalCompositeOperation = 'source-over';   // (dark red glass, lit red within)
    line(g, INK.emberEdge, 0.3, 2.5, c => { c.moveTo(X(rp[0] - 0.08), Y(rp[1] + 0.17)); c.quadraticCurveTo(X(ch[0]), Y(ch[1] + 0.17), X(wither[0] - 0.02), Y(wither[1] - 0.02)); });   // embers along its back
    for(const n of ['hindLow', 'foreLow']){ const b = B(n); dot(g, X(b[0]), Y(b[1]), 0.07*S, INK.emberEdge, 0.22); }   // its knees and hocks
    // its mane of fire: a soft glow along its crest, and tongues of flame streaming back from it
    g.globalCompositeOperation = 'lighter';
    for(let k = 0; k < (big ? 5 : 3); k++){ const u = big ? 0.1 + 0.2*k : 0.2 + 0.3*k, p0 = at(u, 0.2 + 0.1*Math.sin(Math.PI*u)); dot(g, X(p0[0]), Y(p0[1]), 0.12*S, INK.flame, 0.16); }
    for(let k = 0, K = big ? 16 : 7; k < K; k++){ const u = 0.03 + 0.95*k/(K - 1), r0 = at(u, 0.15 + 0.1*Math.sin(Math.PI*u)), Ln = (0.22 + 0.2*Math.sin(Math.PI*(0.2 + 0.8*u)))*fl(k, 2.4)*(k % 2 ? 0.75 : 1);
      flame(g, X(r0[0]), Y(r0[1]), X(r0[0] - dx*Ln*1.2 + px*Ln*0.6), Y(r0[1] - dy*Ln*1.2 + py*Ln*0.6 + 0.05), 0.03*S, Math.sin(ft*1.7 + k*1.3)*12*z, big ? 0.5 : 0.4); }
    // fire at its hooves, trailing back
    // (each hoof wrapped in flames licking up and back from it, a glow beneath it, brighter as it nears the strip)
    for(let i = 0; i < 4; i++){ const h = pose.hooves[i], a = (i < 2 ? 0.8 : 0.4)*(0.75 + 0.25*sstep(0.35, 0.05, h[1]));
      dot(g, X(h[0] - 0.03), Y(h[1] - 0.01), 0.16*S, INK.flame, a*0.45);
      for(let j = 0; j < (big ? 4 : 2); j++){ const L = (0.3 + 0.09*j)*fl(i*4 + j, 2.2)*(big ? 1 : 0.8); flame(g, X(h[0] + 0.04 - 0.03*j), Y(h[1] - 0.02), X(h[0] - L*(0.6 + 0.15*j)), Y(h[1] + L*(0.85 - 0.2*j)), (0.055 - 0.008*j)*S, 7*Math.sin(ft*1.9 + i + j), a*(1 - 0.15*j)); }
      dot(g, X(h[0]), Y(h[1]), 10*z, INK.flameHot, a*(big ? 0.7 : 0.5)); }
    g.globalCompositeOperation = 'source-over';
    dot(g, X(hd[3] - 0.01), Y(hd[4] - 0.015), 5*z, INK.emberEdge, 0.6);   // its nostril
    dot(g, X(pose.head[0]), Y(pose.head[1]), 10*z, INK.ember, 1); dot(g, X(pose.head[0]), Y(pose.head[1]), 4*z, INK.flameHot, 1);   // its eye, an ember
    // (no mist over it: its glass is clear)
  }

  // -- the sky whale, a grandmother orca: a great slow ghost, swimming right; her flukes sweep and her paddle fin rolls. Her eye
  // patch and white belly are an orca's (the patch alone: no eye is drawn, on her or on her grandchild); her back fin an old female's (shorter, curved back, an old nick in it), and a few faint
  // scars from a long life. No mouth line (no smile: just an orca passing by). In the top of the
  // picture (WHALE_BOX): x across it 0..1, y down it (0.18 at the picture's top). t: seconds (Reduce Motion: still). R: where she is in
  // her breath (ghosts.whale)
  let whaleGalaxy = null;
  function whale(g, t, R){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX); g.lineJoin = g.lineCap = 'round';
    // She swims with one slow wave that runs through her from her head to her tail, hardly there at her head and largest at her flukes,
    // which follow it a moment late
    const sw = NOWLIGHT.GHOST.WHALE.SWIM, bob = 0.012*Math.sin(t*sw*0.5), pitch = R ? R.pitch : 0, TOP = 0.18;
    const wave = (x, ph) => (0.005 + 0.036*Math.pow(Math.max(0, 1 - x), 1.6))*Math.sin(ph - (1 - x)*2.7), fl = 0.032*Math.sin(t*sw - 3.3), fin = 0.05*Math.sin(t*sw + 1.2);
    const W = (x, y) => [P(x), P(y - TOP + bob - pitch*(x - 0.5) + wave(x, t*sw))];
    const hh = n => { const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v); };
    for(let i = 0; i < 9; i++){ const u = (t*0.08 + i/9) % 1, q = W(0.1 - 0.06*u + 0.02*Math.sin(i*2.1), 0.6 - 0.32*u + 0.04*Math.sin(i*3.7)); dot(g, q[0], q[1], P(0.008 + 0.012*((i*7) % 3)), i % 3 ? '255,170,225' : INK.lamp, 0.7*Math.sin(Math.PI*u)); }   // little pink and gold bubbles trailing off her
    // She is glass: a see-through body with a purple neon edge, and inside it a galaxy, soft swirls of violet and blue and tiny gold
    // stars drifting slowly through her. (Her flukes, back fin and body are one shape: their edges are drawn, then all inside them
    // is cleared and filled with the glass, so no line is left where one meets another.)
    const neon = (path, k) => { for(const [lw, a, ink] of [[30, 0.16, '150,80,255'], [14, 0.4, '178,112,255'], [6, 1, '214,170,255'], [2.4, 1, '250,240,255']]){ g.strokeStyle = col(ink, a); g.lineWidth = lw*k; g.beginPath(); path(g); g.stroke(); } };
    const glass = (path, inside) => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); path(g); g.fill(); g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(52,22,120,0.5)'; g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(100,55,210,0.22)'; g.fillRect(0, 0, LIVE_PX, LIVE_PX); inside(); g.restore(); g.globalCompositeOperation = 'source-over'; };
    // the galaxy in a body that M maps: swirls, a pale band of the Milky Way, its gold stars. (It is painted once, a strip twice her
    // length, and slides slowly through her; its stars in two sets that twinkle in turn)
    const galaxy = (M, k, n) => {
      if(!whaleGalaxy){ const GW = LIVE_PX*2, GH = Math.round(LIVE_PX*0.44), mk = () => { const c = doc.createElement('canvas'); c.width = GW; c.height = GH; return c; };
        whaleGalaxy = { sky: mk(), a: mk(), b: mk() }; const q = whaleGalaxy.sky.getContext('2d'), X = u => u*GW, Y = v => v*GH;
        for(let i = 0; i < 26; i++){ const r_ = LIVE_PX*(0.05 + 0.05*hh(i + 3.1)); dot(q, X(hh(i + 1.3)), Y(0.15 + 0.7*hh(i + 2.2)), r_, ['170,110,255', '90,130,255', '225,110,235', '130,90,255'][i % 4], 0.35 + 0.25*hh(i + 4.4)); }
        // its clouds: long soft drifts of light, painted very small and then drawn large, so no edge or line is left in them
        const lw = 128, lh = Math.round(GH*lw/GW), low = doc.createElement('canvas'); low.width = lw; low.height = lh; const z0 = low.getContext('2d'); z0.globalCompositeOperation = 'lighter';
        for(let j = 0; j < 9; j++) for(let i = 0; i < 26; i++){ const u = i/26, y = lh*(0.2 + 0.075*j + 0.06*Math.sin(u*TAU2*2 + j*1.7) + 0.03*Math.sin(u*TAU2*4 + j)), th = 0.5 + 0.5*Math.sin(u*TAU2*2*(1 + j % 3) + j*2.3);
          for(const x of [u*lw, (u - 1)*lw, (u + 1)*lw]) if(th > 0.05 && x > -9 && x < lw + 9) dot(z0, x, y, 3.2 + 2.6*hh(j + 0.6), ['150,165,255', '205,150,255', '235,130,235'][j % 3], 0.3*th*th); }
        q.globalCompositeOperation = 'lighter'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(low, 0, 0, GW, GH); q.globalCompositeOperation = 'source-over';
        [whaleGalaxy.a, whaleGalaxy.b].forEach((c, set) => { const z = c.getContext('2d');   // its gold stars, in two sets
          for(let i = 0; i < 40; i++){ const x = X(hh(i + set*50 + 0.7)), y = Y(0.08 + 0.84*hh(i + set*50 + 0.2)), r_ = 4 + 3*hh(i + set*50 + 0.1);
            dot(z, x, y, r_, INK.lamp, 0.9); z.fillStyle = col('255,246,220', 1); z.beginPath(); z.arc(x, y, 1.1 + 0.8*hh(i + set*50 + 0.5), 0, TAU2); z.fill(); } }); }
      const G = whaleGalaxy, a = M(0, 0.28), b = M(1, 0.72), dw = (b[0] - a[0])*1, off = ((t*0.012) % 1)*G.sky.width/2, sw_ = G.sky.width/2;
      const lay = (c, al) => { if(al <= 0.01) return; g.globalAlpha = al; g.drawImage(c, off, 0, sw_, c.height, a[0], a[1], dw, b[1] - a[1]); g.globalAlpha = 1; };
      lay(G.sky, 1); if(n){ lay(G.a, 0.55 + 0.4*Math.sin(t*0.7)); lay(G.b, 0.55 - 0.4*Math.sin(t*0.7)); } };
    const shape = (M, pts) => c => { let q = M(pts[0], pts[1]); c.moveTo(q[0], q[1]); for(let i = 2; i < pts.length; i += 4){ const a = M(pts[i], pts[i + 1]), b = M(pts[i + 2], pts[i + 3]); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); } c.closePath(); };
    // (her flukes, fin and body all run the same way round, or where one meets another there would be a hole in the glass, and a seam)
    const flukes = (M, f) => shape(M, [0.15, 0.53, 0.095, 0.552 + f, 0.03, 0.577 + f*1.15, 0.062, 0.535 + f, 0.078, 0.512 + f, 0.062, 0.492 + f, 0.028, 0.453 + f*1.15, 0.09, 0.47 + f, 0.15, 0.5]);
    const one = (M, f, big) => {   // an orca of glass, mapped by M: her (big) or her grandchild
      const k = big ? 1 : 0.62, fl_ = flukes(M, f.fl);
      const fin_ = big ? shape(M, [0.542, 0.41, 0.55, 0.37, 0.545, 0.338, 0.546, 0.36, 0.553, 0.33, 0.548, 0.31, 0.52, 0.298, 0.6, 0.315, 0.645, 0.386]) : shape(M, [0.545, 0.41, 0.565, 0.36, 0.55, 0.325, 0.6, 0.34, 0.63, 0.39]);
      const body_ = big ? shape(M, [0.12, 0.515, 0.32, 0.46, 0.5, 0.405, 0.62, 0.375, 0.74, 0.386, 0.868, 0.398, 0.927, 0.445, 0.957, 0.469, 0.971, 0.498, 0.982, 0.524, 0.955, 0.544, 0.905, 0.578, 0.8, 0.59, 0.6, 0.63, 0.38, 0.59, 0.24, 0.548, 0.12, 0.515]) : shape(M, [0.12, 0.515, 0.32, 0.45, 0.52, 0.4, 0.64, 0.366, 0.76, 0.382, 0.882, 0.396, 0.936, 0.448, 0.964, 0.476, 0.976, 0.505, 0.985, 0.532, 0.955, 0.55, 0.9, 0.584, 0.8, 0.597, 0.6, 0.635, 0.38, 0.59, 0.24, 0.548, 0.12, 0.515]);
      const all = c => { fl_(c); fin_(c); body_(c); };
      neon(fl_, k); neon(fin_, k); neon(body_, k);
      glass(all, () => { galaxy(M, k, big ? 34 : 12); g.strokeStyle = col('175,115,255', 0.3); g.lineWidth = 16*k; g.beginPath(); body_(g); g.stroke(); });
      // her markings, pale and see-through: the white belly sweeping up her flank, the eye patch, the soft grey saddle
      const pale = (path, a, w) => { g.save(); g.beginPath(); body_(g); g.clip(); g.beginPath(); path(g); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col('235,228,255', a); g.fill(); g.strokeStyle = col('255,250,255', a*0.9); g.lineWidth = 10*w; g.stroke(); g.restore(); };   // (milky glass: the galaxy still shows through)
      pale(big ? shape(M, [0.95, 0.54, 0.9, 0.59, 0.75, 0.605, 0.6, 0.625, 0.45, 0.592, 0.37, 0.56, 0.32, 0.535, 0.42, 0.56, 0.55, 0.57, 0.8, 0.572, 0.95, 0.54]) : shape(M, [0.95, 0.54, 0.88, 0.592, 0.72, 0.6, 0.52, 0.612, 0.36, 0.545, 0.55, 0.57, 0.95, 0.54]), 0.3, 2*k);
      // the eye patch: soft white light in the glass, longest behind her eye, no line round it
      { const patch = shape(M, big ? [0.692, 0.462, 0.722, 0.427, 0.785, 0.432, 0.838, 0.44, 0.83, 0.462, 0.8, 0.486, 0.752, 0.48, 0.715, 0.476, 0.692, 0.462] : [0.69, 0.462, 0.725, 0.425, 0.79, 0.432, 0.845, 0.442, 0.835, 0.466, 0.8, 0.49, 0.75, 0.482, 0.712, 0.476, 0.69, 0.462]);
        g.fillStyle = g.strokeStyle = '#fff'; g.beginPath(); patch(g); for(const [w, a] of [[22, 0.07], [13, 0.12], [6, 0.25]]){ g.globalAlpha = a; g.lineWidth = w*k; g.stroke(); } g.globalAlpha = 0.95; g.fill(); g.globalAlpha = 1; }
      if(big) pale(shape(M, [0.37, 0.44, 0.42, 0.405, 0.5, 0.4, 0.54, 0.4, 0.52, 0.425, 0.45, 0.45, 0.37, 0.44]), 0.07, 0.8);   // (the soft grey saddle behind her fin)
      // her paddle fin, its own piece of glass in front of her, rolling slowly
      const pad = shape(M, big ? [0.77, 0.582, 0.75, 0.65 + f.fin, 0.695, 0.68 + f.fin*1.3, 0.65, 0.68 + f.fin*1.3, 0.675, 0.625 + f.fin*0.6, 0.7, 0.595, 0.735, 0.588] : [0.77, 0.588, 0.75, 0.65 + f.fin, 0.7, 0.675 + f.fin*1.3, 0.66, 0.675 + f.fin*1.3, 0.68, 0.62 + f.fin*0.6, 0.7, 0.596, 0.735, 0.59]);
      neon(pad, k*0.8); glass(pad, () => galaxy(M, k*0.6, 0)); };
    one(W, { fl: fl, fin: fin }, true);
    // her grandchild, in front of her, close over her back just behind her fin, as calves ride in the slipstream: smaller, its flukes beating a
    // little quicker, drifting a little ahead and back of its place
    { const CA = NOWLIGHT.GHOST.WHALE.CALF, cx = CA.AT[0] + 0.015*Math.sin(t*0.23), cy = CA.AT[1] + 0.008*Math.sin(t*0.37 + 1), z_ = CA.SIZE;
      // (it swims its own slow wave, a moment behind hers, carried on hers)
      const ts = t*sw*CA.STROKE - 1, hx = cx - 0.05*z_, base_ = W(hx, 0)[1], up = R ? R.calf : 0;
      one((x, y) => [P(cx + (x - 0.55)*z_), base_ + P(cy + (y - 0.5)*z_ - up + wave(x, ts)*z_*1.1)], { fl: 0.036*Math.sin(ts - 3.3), fin: 0.04*Math.sin(ts + 1.2) }, false); }
    // (no mist over her: glass is clear)
  }

  // -- the ghost ship (haunted green, its sails rags flowing back): in a square of LIVE_PX, facing right
  const P = v => v*LIVE_PX;
  const smoke = (g, x, y, rad, a) => { g.globalAlpha = a; g.drawImage(puff, P(x - rad), P(y - rad), P(2*rad), P(2*rad)); g.globalAlpha = 1; };
  function boat(g, t){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX); g.lineJoin = g.lineCap = 'round';
    const TEAL = '165,255,185', panes = [], pane = (shape, o) => { part(g, shape, TEAL, o); panes.push(shape); };   // (its ghost glass: a haunted green)
    const full = 0.012*Math.sin(t*0.9), flap = 0.012*Math.sin(t*2.2), hh = n => { const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v); };
    for(let i = 0; i < 7; i++){ const u = (t*0.11 + i/7) % 1; smoke(g, 0.3 - 0.24*u, 0.78 + 0.025*Math.sin(i*1.7 + t*0.5), 0.06 + 0.08*u, 0.75*Math.sin(Math.PI*u)); }
    for(let i = 0; i < 3; i++) line(g, INK.shade, 0.45 - 0.1*i, 3, c => { const y = 0.8 + 0.035*i; for(let k = 0; k <= 24; k++){ const x = 0.1 + 0.032*k - 0.03*i, yy = y + 0.01*Math.sin(k*0.9 - t*1.4 + i); k ? c.lineTo(P(x), P(yy)) : c.moveTo(P(x), P(yy)); } });
    g.save(); g.translate(P(0.5), P(0.7)); g.rotate(0.035*Math.sin(t*0.8)); g.translate(P(-0.5), P(-0.7));
    // A haunted ghost ship: a galleon, its stern castle high, three masts whose sails are ripped to long rags that hang like curtains
    // and flow back in a wind no one feels; a torn jib, a black flag with a skull, a green lantern at its stern. All of it green ghost glass.
    const masts = [[0.3, 0.5, 0.2], [0.5, 0.6, 0.05], [0.68, 0.6, 0.12]];   // (each: across, foot, top)
    line(g, TEAL, 0.8, 4, c => { for(const m of masts){ c.moveTo(P(m[0]), P(m[1])); c.lineTo(P(m[0]), P(m[2])); } c.moveTo(P(0.86), P(0.56)); c.lineTo(P(0.98), P(0.47)); });   // masts and bowsprit
    line(g, TEAL, 0.3, 1.4, c => { c.moveTo(P(0.5), P(0.06)); c.lineTo(P(0.97), P(0.475)); c.moveTo(P(0.5), P(0.06)); c.lineTo(P(0.14), P(0.48)); c.moveTo(P(0.68), P(0.13)); c.lineTo(P(0.9), P(0.53)); c.moveTo(P(0.3), P(0.21)); c.lineTo(P(0.13), P(0.49)); });   // rigging
    const curtains = (cx, yt, yb, w, k) => c => {   // (a sail ripped to rags: strips hanging from its yard, each its own length, flowing back, slowest at the top)
      const n = 5, sw = w/n, M = 7;
      for(let j = 0; j < n; j++){
        const x0 = cx - w/2 + sw*(j + 0.06 + 0.08*hh(j + k*3.3)), x1 = x0 + sw*(0.72 + 0.12*hh(j*2.1 + k)), len = (yb - yt)*(0.7 + 0.5*hh(j*1.7 + k*5.1)), ph = j*0.9 + k*1.7;
        const at = v => -(0.008 + 0.05*v*v)*(1 + 0.35*Math.sin(t*1.1 + ph - v*2.4)) + 0.012*v*Math.sin(t*0.7 + ph*1.3);   // (how far back it has blown, this far down)
        const nar = v => 1 - 0.45*v;
        c.moveTo(P(x0), P(yt));
        for(let m = 1; m <= M; m++){ const v = m/M; c.lineTo(P(x0 + at(v) + (x1 - x0)*(1 - nar(v))/2), P(yt + len*v)); }
        c.lineTo(P((x0 + x1)/2 + at(1.08) - 0.004), P(yt + len*(1.06 + 0.06*hh(j + k))));   // its torn tip
        for(let m = M; m >= 1; m--){ const v = m/M; c.lineTo(P(x1 + at(v) - (x1 - x0)*(1 - nar(v))/2), P(yt + len*v - 0.012*hh(m + j*7 + k))); }
        c.lineTo(P(x1), P(yt)); c.closePath(); } };
    const SAILS = [[0.5, 0.09, 0.3, 0.17], [0.5, 0.33, 0.56, 0.24], [0.68, 0.16, 0.34, 0.14], [0.68, 0.37, 0.56, 0.19], [0.3, 0.24, 0.45, 0.13]];   // (across, top, foot, width)
    SAILS.forEach((q, k) => pane(curtains(q[0], q[1], q[2], q[3], k), { rim: 0.9, fill: 0.14, gap: 4, w: 3.5 }));
    line(g, TEAL, 0.7, 3, c => { for(const q of SAILS){ c.moveTo(P(q[0] - q[3]/2 - 0.015), P(q[1])); c.lineTo(P(q[0] + q[3]/2 + 0.015), P(q[1])); } });   // their yards
    pane(c => { c.moveTo(P(0.69), P(0.15)); c.quadraticCurveTo(P(0.85 + full), P(0.3), P(0.96), P(0.48)); c.lineTo(P(0.9), P(0.47 + 0.02*Math.sin(t*1.3))); c.lineTo(P(0.86), P(0.5)); c.lineTo(P(0.8), P(0.455 + 0.02*Math.sin(t*1.1 + 1))); c.lineTo(P(0.73), P(0.5)); c.quadraticCurveTo(P(0.74 + full), P(0.33), P(0.69), P(0.15)); c.closePath(); }, { rim: 0.9, fill: 0.12, gap: 5, w: 3.5 });   // its jib, torn
    part(g, c => { c.moveTo(P(0.5), P(0.03)); c.quadraticCurveTo(P(0.445), P(0.02 + flap), P(0.39), P(0.035 + flap)); c.lineTo(P(0.39), P(0.085 + flap)); c.quadraticCurveTo(P(0.445), P(0.07 + flap), P(0.5), P(0.078)); c.closePath(); }, '40,60,50', { rim: 0.8, fill: 0.75, w: 3 });   // its black flag...
    { const fx = P(0.443), fy = P(0.055 + flap*0.85), u = P(0.01); g.fillStyle = col('236,240,255', 0.85); g.strokeStyle = col('236,240,255', 0.8); g.lineWidth = u*0.45;   // ...a skull and crossed bones on it
      g.beginPath(); g.moveTo(fx - u*1.5, fy - u*0.4); g.lineTo(fx + u*1.5, fy + u*1.6); g.moveTo(fx + u*1.5, fy - u*0.4); g.lineTo(fx - u*1.5, fy + u*1.6); g.stroke();
      g.beginPath(); g.arc(fx, fy - u*0.5, u, 0, TAU2); g.fill(); g.fillRect(fx - u*0.55, fy + u*0.2, u*1.1, u*0.6);
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(fx - u*0.38, fy - u*0.55, u*0.28, 0, TAU2); g.arc(fx + u*0.38, fy - u*0.55, u*0.28, 0, TAU2); g.fill(); g.globalCompositeOperation = 'source-over'; }
    pane(c => { c.moveTo(P(0.12), P(0.49)); c.lineTo(P(0.27), P(0.49)); c.lineTo(P(0.29), P(0.6)); c.quadraticCurveTo(P(0.55), P(0.61), P(0.8), P(0.6)); c.lineTo(P(0.88), P(0.55));
      c.quadraticCurveTo(P(0.85), P(0.7), P(0.7), P(0.765)); c.quadraticCurveTo(P(0.45), P(0.795), P(0.24), P(0.765)); c.quadraticCurveTo(P(0.14), P(0.69), P(0.12), P(0.49)); c.closePath(); }, { rim: 1, fill: 0.15, gap: 8 });   // its hull, its stern castle high
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(70,255,140,0.36)'; g.beginPath(); for(const sh of panes) sh(g); g.fill(); g.restore();   // (teal light within its sails and hull)
    line(g, TEAL, 0.5, 2.5, c => { c.moveTo(P(0.29), P(0.585)); c.lineTo(P(0.81), P(0.585)); c.moveTo(P(0.13), P(0.505)); c.lineTo(P(0.27), P(0.505)); c.moveTo(P(0.2), P(0.69)); c.quadraticCurveTo(P(0.5), P(0.725), P(0.83), P(0.655)); });   // its rails and a wale
    g.strokeStyle = col(TEAL, 0.6); g.lineWidth = 2; for(const x of [0.37, 0.46, 0.55, 0.64, 0.73]) g.strokeRect(P(x) - 5, P(0.645) - 4, 10, 8);   // its gunports
    const GL = '170,255,150'; for(const x of [0.165, 0.225]) dot(g, P(x), P(0.55), 10, GL, 0.9);   // its stern windows, lit
    dot(g, P(0.115), P(0.465), 40, GL, 0.5); dot(g, P(0.115), P(0.465), 10, GL, 1);   // its stern lantern, green
    g.restore();
    line(g, '170,255,150', 0.5, 2.5, c => { for(let k = 0; k < 4; k++){ const y = 0.81 + 0.022*k, w = 0.05 - 0.008*k, x = 0.12 + 0.012*Math.sin(t*1.1 + k*1.7); c.moveTo(P(x - w), P(y)); c.quadraticCurveTo(P(x), P(y + 0.008*Math.sin(t*1.3 + k)), P(x + w), P(y)); } });   // its lamp, in the water
    misted(g, LIVE_PX);
  }
  let deer_ = null; const deer = (g, R, t, fresh) => { if(!deer_) deer_ = deerPainter(doc, { dot: dot, line: line, capsule: capsule, misted: misted, col: col }); return deer_.deer(g, R, t, fresh); };   // (the stag's: deer.js)
  return { rider: rider, boat: boat, whale: whale, deer: deer };
}


// The ghost side, for the scene that is being made (rig: what now-light.js lends each part). step: whether one comes
// now, and where the one that is there has got to; paintedStep: its painting, once the eye has been placed.
function createGhostSide(rig){
  const { THREE, doc, renderer, scene, camera, canvas, cam, small, base, dance, inView } = rig, N = NOWLIGHT;
  // the ghost side: its smoke and dust (points) and its lines (small flat
  // pictures), drawn after the light's glow and before the film and the frames,
  // and without depth: so wherever the film is, they are behind it (they show
  // faintly through the dark film, as the light's glow does, and clearly
  // through its sprocket holes and past its edges; never over a picture).
  const ghosts = createGhosts(base, dance), gclock = ghostClock(), ghost = { on: 0, same: 1, opacity: 0 };
  const gOpacity = { value: 0 }, gFog = { value: 0 }, gSoft = { value: 0 }, noCard = () => ({ value: new THREE.Vector4(0, 0, 0, 0) }), gDyn = (arr, k) => { const b = new THREE.BufferAttribute(arr, k); b.setUsage(THREE.DynamicDrawUsage); return b; };
  const gPuffGeo = new THREE.BufferGeometry();
  gPuffGeo.setAttribute('position', gDyn(ghosts.pos, 3)); gPuffGeo.setAttribute('aSize', gDyn(ghosts.size, 1)); gPuffGeo.setAttribute('aAlpha', gDyn(ghosts.alpha, 1)); gPuffGeo.setAttribute('aGold', gDyn(ghosts.gold, 1));
  const gPuffMat = new THREE.ShaderMaterial({ vertexShader: GHOST_VS, fragmentShader: GHOST_FS, uniforms: { uOpacity: gOpacity, uScale: { value: 1 }, uMax: { value: 64 }, uFog: gFog, uCard: noCard(), uEdge: { value: 1 } },
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
  const gPuffs = new THREE.Points(gPuffGeo, gPuffMat); gPuffs.frustumCulled = false; gPuffs.renderOrder = 1.5; gPuffs.visible = false; scene.add(gPuffs);
  // the same puffs again in front of the tape and its pictures, for the ghost that swings round there (it fades from the one to the other)
  const card = noCard(), cardEdge = { value: 1 }, fPuffMat = gPuffMat.clone();
  fPuffMat.uniforms = { uOpacity: { value: 0 }, uScale: gPuffMat.uniforms.uScale, uMax: gPuffMat.uniforms.uMax, uFog: gFog, uCard: card, uEdge: cardEdge };
  const fPuffs = new THREE.Points(gPuffGeo, fPuffMat); fPuffs.frustumCulled = false; fPuffs.renderOrder = 3.45; fPuffs.visible = false; scene.add(fPuffs);
  const gLineGeo = new THREE.BufferGeometry();
  gLineGeo.setAttribute('position', gDyn(ghosts.qpos, 3)); gLineGeo.setAttribute('uv', gDyn(ghosts.quv, 2)); gLineGeo.setAttribute('aAlpha', gDyn(ghosts.qalpha, 1));
  { const idx = []; for(let q = 0; q < ghosts.maxQuads; q++){ const v = q*4; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); } gLineGeo.setIndex(idx); }
  const gLineMat = new THREE.ShaderMaterial({ vertexShader: GHOST_LINE_VS, fragmentShader: GHOST_LINE_FS, uniforms: { uOpacity: gOpacity, tSheet: { value: new THREE.CanvasTexture(ghostSheet(doc)) }, uFog: gFog, uSoft: gSoft },
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
  const gLines = new THREE.Mesh(gLineGeo, gLineMat); gLines.frustumCulled = false; gLines.renderOrder = 1.5; gLines.visible = false; scene.add(gLines);
  { const gl = renderer.getContext(), range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE); gPuffMat.uniforms.uMax.value = Math.min(512, range && range[1] || 64); }   // (the widest a puff can be drawn here)
  // The painted ghosts (the sentinel, the sailboat): one picture, painted as
  // they move, and set on the strip. It is built the first time one comes.
  let live = null;
  function livePicture(){
    if(live) return live;
    const c = doc.createElement('canvas'); c.width = c.height = LIVE_PX;
    const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const geo = new THREE.BufferGeometry(), pos = gDyn(new Float32Array(12), 3), uvs = gDyn(new Float32Array(8), 2);
    geo.setAttribute('position', pos); geo.setAttribute('uv', uvs); geo.setIndex([0, 1, 2, 2, 1, 3]);
    const mat = new THREE.ShaderMaterial({ vertexShader: GHOST_LIVE_VS, fragmentShader: GHOST_LIVE_FS, uniforms: { tMap: { value: tex }, uOpacity: { value: 0 }, uDim: { value: N.GHOST.DIM_BEHIND }, uGain: { value: 1 }, uFog: gFog, uSoft: { value: 0 }, uNeb: { value: 0 }, tNeb: { value: null }, uScr: { value: new THREE.Vector2(1, 1) }, uCard: noCard(), uEdge: { value: 1 } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 1.6; mesh.visible = false; scene.add(mesh);
    const fMat = mat.clone(); fMat.uniforms = Object.assign({}, mat.uniforms, { uOpacity: { value: 0 }, uDim: { value: N.GHOST.RIDER.FRONT.DIM }, uCard: card, uEdge: cardEdge });
    const front = new THREE.Mesh(geo, fMat); front.frustumCulled = false; front.renderOrder = 3.46; front.visible = true; scene.add(front);
    renderer.compile(scene, camera); front.visible = false;                 // (made ready now, so nothing catches when it first swings round)
    live = { g: c.getContext('2d'), paint: ghostPainter(doc), tex: tex, pos: pos, uvs: uvs, mat: mat, mesh: mesh, fMat: fMat, front: front, at: -1, tAt: -1, of: '' };
    return live;
  }
  // the ocean under the grandmother orca: its own picture, set under her (built the first time it comes)
  let seaPic = null;
  function seaPicture(){
    if(seaPic) return seaPic;
    const SE = N.GHOST.WHALE.SEA, B = SE.BOX;
    const geo = ribbonGeo();
    const mat = new THREE.ShaderMaterial({ vertexShader: STRIP_RIBBON_VS, fragmentShader: SEA_FS, uniforms: Object.assign(onStrip(), { uT: { value: 0 }, uRun: { value: 0 }, uO: { value: 0 }, uDim: { value: N.GHOST.DIM_BEHIND }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, uScr: { value: new THREE.Vector2(1, 1) }, tNeb: { value: null }, uNeb: { value: 0 }, uK: { value: 0.1 }, uSong: { value: 0 }, tWhale: { value: null }, uWBox: { value: new THREE.Vector4(WHALE_BOX[0], WHALE_BOX[1], WHALE_BOX[2], WHALE_BOX[3]) }, uV0: { value: 1 - (WHALE_BOX[3] - WHALE_BOX[2])/(WHALE_BOX[1] - WHALE_BOX[0]) }, uMoon: { value: new THREE.Vector3() } }),
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);   // (over the tape, under the pictures: the tape under her turns to sea, and its pictures float in it)
    seaPic = { mat: mat, mesh: mesh };
    return seaPic;
  }
  // a ribbon of her water, in pieces along the strip, placed by STRIP_RIBBON_VS
  const onStrip = () => ({ uP: rig.strip.uP, uA: rig.strip.uA, uSpan: rig.strip.uSpan, uAt: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() }, uBack: { value: N.GHOST.BEHIND + N.GHOST.WHALE.BACK } });
  function ribbonGeo(){
    const steps = N.GHOST.WHALE.SEA.STEPS, at = new Float32Array((steps + 1)*6), idx = [];
    for(let k = 0; k <= steps; k++){ at.set([k/steps, 0, 0, k/steps, 1, 0], k*6); if(k < steps){ const v = k*2; idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3)); geo.setIndex(idx);
    return geo;
  }
  function layOnStrip(U, R){ U.uAt.value.set(R.u, R.unit, N.GHOST.WHALE.ACROSS); U.uUp.value.set(R.y[0]*R.k, R.y[1]*R.k, R.y[2]*R.k); }
  // the ribbons of water behind her, under all of it
  let wakePic = null;
  function wakePicture(){
    if(wakePic) return wakePic;
    const K = N.GHOST.WHALE.WATER, B = K.RIBBON.BOX;
    const geo = ribbonGeo();
    const mat = new THREE.ShaderMaterial({ vertexShader: STRIP_RIBBON_VS, fragmentShader: WAKE_FS, uniforms: Object.assign(onStrip(), { uT: { value: 0 }, uRun: { value: 0 }, uO: { value: 0 }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, uW: { value: new THREE.Vector4(K.WAVE_LEN, K.WAVE_AMP, K.WAVE_GAP, K.WAVE_Y) } }),
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);
    return wakePic = { mat: mat, mesh: mesh };
  }
  function wakeStep(base){
    const R = ghosts.whale, K = N.GHOST.WHALE.WATER.RIBBON, a = ghosts.active && ghosts.kind === 'whale' && R.on ? base*R.wake*K.LIGHT : 0;
    if(!(a > 0.002)){ if(wakePic) wakePic.mesh.visible = false; return; }
    const S = wakePicture(), U = S.mat.uniforms; layOnStrip(U, R); U.uT.value = ghosts.t; U.uRun.value = R.run/R.k; U.uO.value = a;
    S.mesh.visible = true;
  }
  // (the ocean and the bubbles are built, and their shaders made ready, as soon as she comes, while she is still faint: the
  // moment itself then blooms in with no hitch)
  let seaReady = false; const seaV0 = new THREE.Vector3(), seaV1 = new THREE.Vector3();
  function seaWarm(){
    if(seaReady) return; seaReady = true;
    const S = seaPicture(), W = underWater(), K = wakePicture();
    S.mat.uniforms.uO.value = K.mat.uniforms.uO.value = 0; W.mat.uniforms.uA.value = 0; W.tmat.uniforms.uA.value = 0;
    S.mesh.visible = K.mesh.visible = W.pts.visible = W.tint.visible = true; renderer.compile(scene, camera); S.mesh.visible = K.mesh.visible = W.pts.visible = W.tint.visible = false;
  }
  let seaSong = 0, seaAt = -1, floated = false;
  function seaStep(base, o){
    if(ghosts.active && ghosts.kind === 'whale') seaWarm();
    const R = ghosts.whale, a = ghosts.active && ghosts.kind === 'whale' && R.on ? base*R.sea*N.GHOST.WHALE.SEA.LIGHT : 0, SE = N.GHOST.WHALE.SEA;
    // the song, eased slowly (a passage, never a beat): the swells breathe with it
    const dt_ = seaAt < 0 ? 0 : Math.max(0, Math.min(0.1, ghosts.t - seaAt)); seaAt = ghosts.t;
    seaSong += ((o && o.playing ? clamp01(o.bass || 0) : 0) - seaSong)*(1 - Math.exp(-dt_/SE.SONG_S));
    // the cards ride her sea: they rise and fall gently with its swells while it is there
    const fl = a > 0.002 && !ghosts.still ? Math.min(1, a/SE.LIGHT)*SE.FLOAT*R.k : 0;
    if(fl > 0 || floated){ floated = fl > 0; for(const f of rig.frames) f.mat.uniforms.uFloat.value.set(R.y[0]*fl, R.y[1]*fl, R.y[2]*fl, ghosts.t*0.55); }
    if(!(a > 0.002)){ if(seaPic) seaPic.mesh.visible = false; return; }
    const S = seaPicture(), U = S.mat.uniforms; layOnStrip(U, R);
    U.uSong.value = seaSong*SE.SONG; U.tWhale.value = live ? live.tex : null; U.uWBox.value.z = WHALE_BOX[2] + R.rise; U.uWBox.value.w = WHALE_BOX[3] + R.rise;   // (her reflection, from where she is as she breathes)
    { const UN = N.GHOST.WHALE.UNDER, m = UN.MOONS[0], tt = ghosts.still ? 0 : ghosts.t, my = ((m[1] + 1.2 + tt*UN.MOON_RISE*2) % 2.4 + 2.4) % 2.4 - 1.2, mx = m[0] + 0.012*Math.sin(tt*0.7 + 100.4) + 0.006*Math.sin(tt*1.3 + 200.8);   // (where the big moon is: as its bubble rises)
      U.uMoon.value.set(0.5 + 0.5*mx, 0.5 + 0.5*my, live ? SE.MOON_PATH*sstep(-0.2, 0.1, my) : 0); }
    U.uT.value = ghosts.still ? 2 : ghosts.t; U.uRun.value = ghosts.still ? 0 : R.run/R.k;   // (how far she has swum, in her lengths)
    renderer.getDrawingBufferSize(U.uScr.value);
    const nebHere = !!(rig.neb.rt && rig.neb.on > 0.01); U.uNeb.value = nebHere ? 1 : 0; U.tNeb.value = nebHere ? rig.neb.rt.texture : null;
    seaV0.set(R.o[0], R.o[1], R.o[2]).project(camera); seaV1.set(R.o[0] + R.y[0]*R.k, R.o[1] + R.y[1]*R.k, R.o[2] + R.y[2]*R.k).project(camera);   // (how much of the screen, up it, one of her lengths is)
    U.uK.value = 0.5*Math.hypot(seaV1.x - seaV0.x, seaV1.y - seaV0.y);
    U.uO.value = Math.min(1, a); S.mesh.visible = true;
  }
  // the lava road, the flame horse's or the ghost ship's (built the first time either comes, and made ready while it is still faint)
  let roadPic = null, roadReady = false;
  function roadPicture(){
    if(roadPic) return roadPic;
    const RD_ = N.GHOST.RIDER, RO = RD_.ROAD, B = RO.BOX, steps = RO.STEPS;
    const at = new Float32Array((steps + 1)*6), idx = [];
    for(let k = 0; k <= steps; k++){ at.set([k/steps, 0, 0, k/steps, 1, 0], k*6); if(k < steps){ const v = k*2; idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3)); geo.setIndex(idx);
    const noise = new THREE.DataTexture(roadNoise(), 256, 256, THREE.RGBAFormat); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = noise.minFilter = THREE.LinearFilter; noise.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({ vertexShader: ROAD_VS, fragmentShader: ROAD_FS, uniforms: { uT: { value: 0 }, uRun: { value: 0 }, uFrom: { value: 0 }, uO: { value: 0 }, uBass: { value: 0 }, uPrints: { value: 1 }, uTint: { value: new THREE.Matrix3() }, uDim: { value: N.GHOST.DIM_BEHIND }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, tNoise: { value: noise },
      uP: rig.strip.uP, uA: rig.strip.uA, uSpan: rig.strip.uSpan, uAt: { value: new THREE.Vector3() }, uUnit: { value: RD_.SIZE }, uBack: { value: N.GHOST.BEHIND + RD_.BACK } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);   // (over the tape, under the pictures, as the orca's sea)
    roadPic = { mat: mat, mesh: mesh };
    return roadPic;
  }
  function roadStep(base){
    const ship = ghosts.kind === 'boat', here = ghosts.active && (ship || ghosts.kind === 'rider');
    if(here && !roadReady){ roadReady = true; const R_ = roadPicture(); R_.mat.uniforms.uO.value = 0; R_.mesh.visible = true; renderer.compile(scene, camera); R_.mesh.visible = false; }
    const GN = ship ? N.GHOST.BOAT : N.GHOST.RIDER, R = ship ? ghosts.boat : ghosts.rider, RO = GN.ROAD, a = here && R.on ? base*R.road*RO.LIGHT : 0;
    if(!(a > 0.002)){ if(roadPic) roadPic.mesh.visible = false; return; }
    const S = roadPicture(), U = S.mat.uniforms;
    U.uT.value = ghosts.still ? 2 : ghosts.t*RO.FLOW; U.uRun.value = ghosts.still ? 0 : R.run/R.rk; U.uFrom.value = ghosts.still ? RO.STILL_FROM : RO.FROM; U.uBass.value = R.bass*RO.BASS;
    U.uAt.value.set(R.u, R.unit, GN.ACROSS); U.uUnit.value = R.rk/rig.base.filmH; U.uBack.value = N.GHOST.BEHIND + GN.BACK;
    U.uTint.value.fromArray(RO.TINT); U.uPrints.value = ship ? 0 : 1;   // (a ship leaves no hoofprints)
    U.uO.value = Math.min(1, a); S.mesh.visible = true;
  }
  // ...and with it the sky deepens to purple, pink clouds at its edges (behind the tape and the cards), and bubbles rise all over
  // the screen, in front of everything, slowly (pink and gold, a shiny rim, a few large and most small; two hold a moon)
  let under = null;
  function underWater(){
    if(under) return under;
    const U = N.GHOST.WHALE.UNDER, count = small ? U.SMALL : U.BUBBLES, q = rng(57), pos = new Float32Array(count*3), ph = new Float32Array(count*2);
    for(let i = 0; i < count; i++){ const b = q(); pos[i*3] = q()*2.2 - 1.1; pos[i*3 + 1] = q()*2.4 - 1.2; pos[i*3 + 2] = U.SIZE[0] + (U.SIZE[1] - U.SIZE[0])*b*b*b; ph[i*2] = q()*6.283; ph[i*2 + 1] = U.RISE[0] + (U.RISE[1] - U.RISE[0])*q(); }
    U.MOONS.forEach((m, j) => { pos[j*3] = m[0]; pos[j*3 + 1] = m[1]; pos[j*3 + 2] = m[2]*(small ? 0.85 : 1); ph[j*2] = 100 + j*1.7 + 0.4; ph[j*2 + 1] = U.MOON_RISE; });   // (a moon in one or two bigger ones, rising slowest)
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 2));
    // (a bubble is a little round mirror, pink or gold: inside it, the Nebula's picture turned about and bent as a ball bends it, and a few stars; round it a
    // shiny rim; and in one or two bigger ones, a moon)
    const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 0 }, uPx: { value: 1 }, tNeb: { value: null }, uNeb: { value: 0 }, uSpan: { value: U.MIRROR }, uMirror: { value: U.MIRROR_LIGHT }, uGold: { value: U.GOLD } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,   // (added to what is behind; only a moon covers it)
      vertexShader: 'attribute vec2 ph; uniform float uT, uPx; varying float vS, vId, vMoon; varying vec2 vC;\nvoid main(){ float y = mod(position.y + 1.2 + uT*ph.y*2.0, 2.4) - 1.2; float x = position.x + 0.012*sin(uT*0.7 + ph.x) + 0.006*sin(uT*1.3 + ph.x*2.0);\n  vS = position.z; vMoon = step(50.0, ph.x); vId = ph.x - 100.0*vMoon; vC = vec2(x, y)*0.5 + 0.5; gl_PointSize = position.z*uPx; gl_Position = vec4(x, y, 0.0, 1.0); }',
      fragmentShader: ['precision mediump float; uniform float uA, uNeb, uSpan, uMirror, uGold; uniform sampler2D tNeb; varying float vS, vId, vMoon; varying vec2 vC;',
        'float star(vec2 p, vec2 at, float s){ return 1.0 - smoothstep(0.0, s, length(p - at)); }',
        'void main(){ vec2 d = gl_PointCoord - 0.5; d.y = -d.y; float r = length(d)*2.0; if(r > 1.0) discard;',
        '  vec2 m = vec2(-d.x, -d.y)*2.0*uSpan*(1.0 + 0.9*r*r);',   // (turned about, as a ball mirrors what is behind you, and bent most at its edge)
        '  vec3 space = uNeb > 0.5 ? texture2D(tNeb, clamp(vC + m, 0.0, 1.0)).rgb*1.6 : mix(vec3(0.55, 0.12, 0.45), vec3(0.2, 0.1, 0.5), 0.5 + 0.5*m.y/uSpan);',
        '  vec2 h = vec2(fract(vId*1.71), fract(vId*2.93)) - 0.5, h2 = vec2(fract(vId*3.37), fract(vId*0.77)) - 0.5, h3 = vec2(fract(vId*5.13), fract(vId*4.21)) - 0.5;',
        '  float st = star(d, h*0.6, 0.05) + 0.8*star(d, h2*0.55, 0.04) + 0.6*star(d, h3*0.5, 0.035);',
        '  float inside = (1.0 - smoothstep(0.75, 0.95, r))*uMirror;',
        '  float rim = (0.22 + 0.78*smoothstep(0.55, 0.92, r))*(1.0 - smoothstep(0.92, 1.0, r)), shine = 0.7*(1.0 - smoothstep(0.0, 0.22, length(d - vec2(-0.16, 0.16))*2.0));',
        '  bool gold = fract(vId*7.31) < uGold; vec3 tint = gold ? vec3(1.0, 0.7, 0.28) : vec3(1.0, 0.5, 0.84);',   // (pink, or gold)
        '  vec3 c = space*mix(vec3(1.0), tint, gold ? 0.75 : 0.45)*inside + tint*(gold ? 0.2 : 0.1)*inside + vec3(1.0, 0.92, 0.97)*st*inside + mix(vec3(1.0), tint, 0.4)*(rim*0.85 + shine);',
        '  float cover = 0.0; if(vMoon > 0.5){ vec2 md = (d - vec2(0.03, -0.02))/0.3; float mr = length(md);',   // (a moon inside: lit from above left, a few soft craters)
        '    if(mr < 1.0){ vec3 n = vec3(md, sqrt(1.0 - mr*mr)); float lit = 0.35 + 0.65*max(0.0, dot(n, normalize(vec3(-0.5, 0.5, 0.75))));',
        '      float cr = 0.0; for(int k = 0; k < 5; k++){ float fk = float(k); vec2 at = vec2(fract(sin(fk*12.9 + vId)*437.5), fract(sin(fk*78.2 + vId)*917.3))*1.2 - 0.6; cr += (0.12 + 0.06*fract(fk*0.37))*(1.0 - smoothstep(0.08, 0.2, length(md - at))); }',
        '      float mo = 1.0 - smoothstep(0.92, 1.0, mr); cover = 0.88*mo; c = c*(1.0 - mo) + vec3(0.95, 0.92, 1.0)*(0.5 + 0.6*lit)*(1.0 - 0.6*cr)*mo; }',
        '    c += vec3(0.7, 0.6, 1.0)*0.25*(1.0 - smoothstep(0.9, 1.5, mr))*step(1.0, mr); }',
        '  gl_FragColor = vec4(c*uA, cover*uA); }'].join('\n') });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false; scene.add(pts);
    const tmat = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uT: { value: 0 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'precision mediump float; uniform float uA, uT; varying vec2 vP;\nvoid main(){ float e = smoothstep(0.45, 1.35, length(vP*vec2(1.0, 0.85)));\n  float cl = 0.5 + 0.5*sin(vP.x*3.1 + vP.y*2.3 + 1.7 + uT*0.03)*sin(vP.y*4.2 - vP.x*1.3 - uT*0.02);\n  vec3 c = mix(vec3(0.09, 0.02, 0.19), vec3(0.62, 0.12, 0.42), e*(0.45 + 0.55*cl)); float a = uA*(0.5 + 0.5*e); gl_FragColor = vec4(c*a, a); }' });
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tmat); tint.frustumCulled = false; tint.renderOrder = 1.5;   // (deep purple space with pink clouds at its edges: behind the tape and the cards, over the Nebula's own picture)
    tint.visible = false; scene.add(tint);
    under = { pts: pts, mat: mat, tint: tint, tmat: tmat };
    return under;
  }
  function underStep(base){
    const R = ghosts.whale, a = ghosts.active && ghosts.kind === 'whale' && R.on ? base*R.sea : 0;
    if(!(a > 0.002)){ if(under){ under.pts.visible = false; under.tint.visible = false; } return; }
    const W = underWater(), U = N.GHOST.WHALE.UNDER;
    W.mat.uniforms.uT.value = ghosts.still ? 0 : ghosts.t; W.mat.uniforms.uA.value = Math.min(1, a*U.LIGHT/0.6); W.mat.uniforms.uPx.value = renderer.getPixelRatio();
    const nebHere = !!(rig.neb.rt && rig.neb.on > 0.01); W.mat.uniforms.uNeb.value = nebHere ? 1 : 0; W.mat.uniforms.tNeb.value = nebHere ? rig.neb.rt.texture : null;   // (its bubbles mirror the Nebula while it is there; else a soft slice of violet space)
    W.tmat.uniforms.uA.value = Math.min(1, a/0.6)*U.TINT; W.tmat.uniforms.uT.value = W.mat.uniforms.uT.value; W.pts.visible = W.tint.visible = true;
  }
  const forest = createForest(rig, ghosts);   // (the stag's: deer.js)
  const bclock = boatClock();   // (the sailboat and the whale, in turn)
  // once a frame, after the eye has been placed: the painting of the sentinel or the boat, where it has got to
  function paintedStep(o, e){
    const GS = N.GHOST, on = ghosts.active && (ghosts.kind === 'rider' || ghosts.kind === 'boat' || ghosts.kind === 'whale' || ghosts.kind === 'deer'), R = ghosts.kind === 'boat' ? ghosts.boat : ghosts.kind === 'whale' ? ghosts.whale : ghosts.kind === 'deer' ? ghosts.deer : ghosts.rider;
    const base = on && R.on ? ghost.on*ghost.same*(1 - sstep(GS.END[0], GS.END[1], e))*ghosts.shown : 0, show = GS.OPACITY*base*R.a*2.8*(ghosts.kind === 'whale' ? N.GHOST.WHALE.GLASS_LIGHT : ghosts.kind === 'deer' ? N.GHOST.DEER.GLASS_LIGHT : 1);   // (the painting is thin, so it is drawn the brighter)
    seaStep(base, o); wakeStep(base); underStep(base); roadStep(base); forest.step(base);
    if(!(show > 0.002)){ if(live) live.mesh.visible = live.front.visible = false; return; }
    const L = livePicture(), P = L.pos.array, T = L.uvs.array, isBoat = ghosts.kind === 'boat', isWhale = ghosts.kind === 'whale', isDeer = ghosts.kind === 'deer', clock = ghosts.still ? 2 : ghosts.t;
    // (it moves: painted thirty times a second; where it is moves every frame. The flame horse's gallop is painted
    // every frame when the screen runs slower than about 55 a second (a warm phone): at 40-50 frames a second its
    // thirty-a-second picture came only every other frame, 20-25 strides of its legs a second, and it looked to lag)
    const fdt = L.tAt >= 0 ? Math.max(0, ghosts.t - L.tAt) : 0; L.tAt = ghosts.t;
    if(L.at < 0 || L.of !== ghosts.kind || Math.abs(ghosts.t - L.at) >= 1/31 - (ghosts.kind === 'rider' ? 0.75*fdt : 0)){
      if(isBoat) L.paint.boat(L.g, clock); else if(isWhale) L.paint.whale(L.g, clock, R); else if(!isDeer) L.paint.rider(L.g, riderPose(R.gait), clock, R.gait);
      if(!isDeer || L.paint.deer(L.g, R, clock, L.of !== 'deer')) L.tex.needsUpdate = true;   // (the stag stands still for a while: the same picture is not handed over again)
      L.at = ghosts.t; L.of = ghosts.kind;
    }
    const B = isBoat ? BOAT_BOX : isWhale ? WHALE_BOX : isDeer ? DEER_BOX : RIDER_BOX, v0 = 1 - (B[3] - B[2])/(B[1] - B[0]);
    for(let c = 0; c < 4; c++){ const X = (c & 1 ? B[1] : B[0])*R.k, Y = ((c & 2 ? B[3] : B[2]) + (isWhale ? R.rise : 0))*R.k, grow = R.grow || 1; for(let i = 0; i < 3; i++) P[c*3 + i] = R.o[i] + (R.x[i]*X + R.y[i]*Y)*grow; T[c*2] = c & 1; T[c*2 + 1] = c & 2 ? 1 : v0; }
    L.pos.needsUpdate = L.uvs.needsUpdate = true;
    const DP = depthNow(), near = swung(), U = L.mat.uniforms, all = Math.min(1, show)*Math.min(1, DP.LIGHT);
    U.uGain.value = Math.max(1, DP.LIGHT); U.uSoft.value = DP.SOFT/LIVE_PX;
    const nebHere = !!(rig.neb.rt && rig.neb.on > 0.01); U.uNeb.value = nebHere ? 1 : 0; U.tNeb.value = nebHere ? rig.neb.rt.texture : null; renderer.getDrawingBufferSize(U.uScr.value);
    U.uOpacity.value = all*(1 - near); L.mesh.visible = near < 0.999;
    L.fMat.uniforms.uOpacity.value = all*near*N.GHOST.RIDER.FRONT.SEE; L.front.visible = near > 0.002;
  }
  // the light's card, where it is on the screen (pixels, from the lower left), with a little round it
  const cv = new THREE.Vector3(), scr = new THREE.Vector2(), cf = { o: [0, 0, 0] };
  function litCard(){
    const U = rig.lit, p = [0, 0, 0], a = [0, 0, 0]; if(U === undefined || U === null){ card.value.set(0, 0, 0, 0); return; }
    renderer.getDrawingBufferSize(scr);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for(const du of [-0.5, 0, 0.5]) for(const across of [-0.45, 0.45]){
      const x = Math.max(0, Math.min(base.M - 1, (U + du - base.U0)/base.dU)); crAt(dance.state.P, base.M, x, p); crAt(dance.state.A, base.M, x, a);
      cv.set(p[0] + a[0]*across, p[1] + a[1]*across, p[2] + a[2]*across).project(camera);
      const sx = (cv.x + 1)*0.5*scr.x, sy = (cv.y + 1)*0.5*scr.y; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    card.value.set(x0, y0, x1, y1); cardEdge.value = Math.max(1, scr.y*0.025);
  }
  const depthNow = () => N.GHOST.DEPTH[ghosts.kind] || N.GHOST.DEPTH.whale;
  const swung = () => ghosts.active && ghosts.kind === 'rider' && ghosts.rider.on ? ghosts.rider.front : 0;
  // the crows are a ghost of their own kind (crows.js): several small things on the tape's top edge, not one along the strip
  const crows = createCrowSide(rig);
  let lastFlock = false;
  const taken = () => ghosts.active || crows.flock.state.active || cam.c < 0;
  function ghostStart(kind, reduce, look){ const v = inView(true); ghost.same = 1; if(kind === 'crows') return crows.start({ reduce: !!reduce }); return ghosts.start(kind, { c: cam.c, left: v[0], right: v[1], reduce: !!reduce, look: look }); }
  function step(dt, o, e, reduce){
    const GS = N.GHOST, D = dance.state, to = o.ghost ? 1 : 0;
    if(ghost.on !== to){ ghost.on += (to - ghost.on)*(1 - Math.exp(-dt/GS.FADE_S)); if(Math.abs(to - ghost.on) < 0.004) ghost.on = to; }
    const kind = gclock.step(dt, { on: !!o.ghost, playing: !!o.playing, warm: o.warm, ending: e, loud: D.loud, quiet: D.quietT > 0.5, solo: D.soloT >= N.DANCE.SOLO_HOLD_S, busy: taken() });
    if(kind) ghostStart(kind, reduce);
    const sail = bclock.step(dt, { on: !!o.ghost, playing: !!o.playing, warm: o.warm, ending: e, loud: D.loud, busy: taken() });
    if(sail) ghostStart(sail, reduce);
    if(ghosts.active){
      ghosts.step(dt, cam.c, o.bass);
      const same = ghosts.still === reduce ? 1 : 0;        // (Reduce Motion switched on, or off, while one is there: that one fades away)
      if(ghost.same !== same){ ghost.same += (same - ghost.same)*(1 - Math.exp(-dt/GS.FADE_S)); if(Math.abs(same - ghost.same) < 0.004) ghost.same = same; }
    }
    // ...and the song's last flock, which comes in its ending and is gone into the tape before the end
    if(e <= 0.001) lastFlock = false;
    else if(!lastFlock && o.ghost && o.playing && e >= GS.CROWS.LAST_AT && e < 0.5 && !taken()){ lastFlock = true; crows.start({ reduce: reduce, last: true }); }
    const C = crows.flock.state;
    if(C.active){
      if(C.still !== reduce) crows.clear();
      else crows.step(dt, { level: o.bass, leaving: !C.last && e > GS.END[0], opacity: ghost.on });
    }
    ghost.opacity = ghosts.active ? GS.OPACITY*ghost.on*ghost.same*(1 - sstep(GS.END[0], GS.END[1], e)) : 0;
    const DP = depthNow(), near = swung(), lit = ghost.opacity*DP.LIGHT;
    gFog.value = DP.FOG; gSoft.value = DP.SOFT*0.0008;
    gOpacity.value = lit*(1 - near); fPuffMat.uniforms.uOpacity.value = lit*near*GS.RIDER.FRONT.SEE;
    const seen = ghost.opacity > 0.002;
    gPuffs.visible = gLines.visible = seen; fPuffs.visible = seen && near > 0.002; if(near > 0.002) litCard();
    if(seen){
      for(const k of ['position', 'aSize', 'aAlpha', 'aGold']) gPuffGeo.attributes[k].needsUpdate = true;
      for(const k of ['position', 'uv', 'aAlpha']) gLineGeo.attributes[k].needsUpdate = true;
      gLineGeo.setDrawRange(0, ghosts.quads*6);
      gPuffMat.uniforms.uScale.value = canvas.height/(2*Math.tan(camera.fov*Math.PI/360));
    }
  }
  return { crows: crows, ghosts: ghosts, clock: gclock, boatClock: bclock, ghost: ghost, start: ghostStart, step: step, paintedStep: paintedStep };
}

Object.assign(parts, { GHOST_CELL, ghostCell, GHOST_TRAIN, GHOST_RIDER, RIDER_BONES, GALLOP, gallopAt, riderPose, ghostClock, boatClock, createGhosts, createGhostSide, ghostPainter, LIVE_PX });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
