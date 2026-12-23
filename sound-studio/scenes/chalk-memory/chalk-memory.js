// Chalk Memory 🖍️ — a Visual Style of Sound Studio.
// An old black-and-white film of an empty stage, seen through the rounded glass of an old television: grain,
// a slight flicker, dark corners. Over the film, white chalk drawings that glow, drawn by a hand that shakes a
// little. To one side a singer in the same white chalk, with his microphone. And ONE colour only: a violet woman
// in broad, dry brush strokes, who walks round him. Neither has a face. Everything is drawn here, with code: no picture, no video, no font, nothing from outside.
//
// What the song does:
//   the scene keeps a beat of its own (see pulse): the page's tempo, set right by each kick it hears. On it
//   a drawing draws itself, a stroke a beat. Which drawing is the song's feeling: tender is a heart, big and
//   bright is a star, heavy is a crow, quiet and airy is a dandelion, a voice that carries a full song is a
//   plane (see feeling(), below), and one that has been on the film a lot waits for the others;
//   the forms make each other (see birth()): the last drawing's own line lets go, bends, and is the next, a
//   stroke a beat; the many come together as the next big one; the first is born at the singer's microphone;
//   and as she walks away her strokes leave her, turn from violet to chalk, and are a drawing. The plane is born
//   tiny and far off, and comes near, slowly;
//   a drawing is a moment: every second one crumbles, and the stage is bare for a few beats. Then a heart beats on
//   the singer's chest, swells until its lines fill the glass, and crumbles too (see swellUp(), crumble());
//   a BIG beat (a kick well over the song's usual kick, or a chorus landing) and the one drawing breaks: its
//   own lines come apart, fly out, and bend into many small ones: a heart into hearts, a crow into a flock, a
//   star into stars, a dandelion into its seeds. They are small and far out; the middle stays open;
//   the song calms, and on a beat they come together, each a piece of the next drawing's line, and it is whole;
//   in a chorus a big white brush sweeps across behind the chalk: heavy where it lands, dry where it leaves;
//   the bass is the chalk's glow: it swells and thins with the bass (against the song's own usual bass), and a
//   kick lifts it for half a second. Every kick also presses the chalk: the line is a little thicker;
//   the singer sways a beat to each side. The microphone is close at his mouth while the voice is there, and comes
//   down for a breath; on a long, strong note his head goes back; his free hand is open, out wide, on his heart or
//   at rest, a line of the song each; and he turns to her when she is by him (see stepHim);
//   she walks in as the song begins, a step to a beat, and stands and listens; puts her hair right; goes to him,
//   and all the way round him, her hand on his shoulder as she passes; stays by him; crosses the stage, looks at
//   the words, and goes to him again (see STORY). Part way through the song she walks away and her strokes leave
//   her as she goes, and the song goes on without her. She is back for its last chorus (the first to begin in
//   the song's last third), and stays; in the song's last seconds she walks away again, and he is left.
// DRAWN BY HAND: she, he and the chalk are each a wholly new drawing 12 times a second (FIG_HZ, HIM_HZ, BOIL_HZ), held
// between, as a film drawn on every second frame of 24. No two of her are alike, but there is as much paint in each,
// so she is alive and does not flash.
// CALM: no light here turns brighter or dimmer more than three times a second (TURN_MS: the chalk's glow and
// the film's own flicker both go through calm()). The many are few, small and slow.
// REDUCE MOTION: a still picture. One finished drawing, the two standing together, her hand on his shoulder; no
// drawing-on, no shake, no bursts, no sweeps, no drift, no flicker, the grain held still. A new drawing comes
// by a slow fade when the song changes section; she leaves, comes back and ends by a gentle fade where she is.
//
// This file is the whole scene: it reads nothing of the page's. The page makes one (ChalkMemory.create(document))
// the first time the style is chosen, and each frame hands it the canvas and the frame as every scene is given
// it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h, phone, reduce, dpr, full    the screen; Reduce Motion; how fine the picture is
//   playing                          a song is playing, or the microphone is on
//   song { at, len }, player.ended   where the song is (none with the microphone: then there is no ending)
//   bass, voice, treble, level       the bands, settled: its loudness, and which of them leads
//   warm                             the page has heard enough of this song to read it
//   beatMs, beatAt                   the song's beat, and a moment one fell on, when the page has them
// What it gives back:
//   frame(ctx, now, f)  steps the scene once and paints the whole screen
//   kick(hit, beatMs)   a beat
//   fresh()             from the start: the resting drawing, the figure standing
//   leave()             its pictures are let go
//   state()             what it holds, for a check
(function(root){
'use strict';

const C = {
  VIOLET: [186, 156, 255],        // ← the one colour: the figure. All else is black, white and grey
  // ---- the drawing ----
  FIRST: 'heart',                 // a song's first drawing, and the one that rests on the film before any song
  ONE_SIZE: 0.2, ONE_SIZE_SMALL: 0.25,                 // its half-size, as a share of the glass's short side (a phone: SMALL)
  ONE_AT: [0.5, 0.4], ONE_AT_SMALL: [0.5, 0.33],       // where it stands in the glass
  BEAT_S: [0.6, 1.2],             // a stroke is begun on a beat: a faster song's beat is doubled until it is this long, and never longer
  STROKE: 0.86,                   // ...and takes this much of it: the hand lifts, and is ready for the next
  REST_BEATS: 12,                 // a finished drawing rests this long before the next is made of it, or it crumbles
  BARE_BEATS: 6,                  // ...and then the stage is bare this long: a drawing is a moment, not a sign on the wall
  SWELL_BEATS: 10, SWELL: [0.022, 0.66], ECHO: 3, ECHO_LAG: 0.15,   // a form swells from his chest for so long, from this half-size to this one; with so many more of it inside, each this much behind
  CRUMBLE_S: 2.6, BITS: 56, BITS_SMALL: 36,   // and crumbles: over this long, into this many bits (a phone: SMALL)
  RUB_S: 1.3,                     // what is left of a drawing fades over this long
  CUT: 18, CUT_SMALL: 14,         // a drawing is made into the next one in this many pieces of its line (a phone: SMALL)
  FAR: 0.11, NEAR_BEATS: 9,       // the plane is born this small, far away, and takes this many beats to come near
  SMUDGE: 0.17,                   // how much of the one drawing is left while it is out as many
  BOIL_HZ: 12,                    // the line's shake: a new hand this many times a second
  LINE: 0.0066,                   // the chalk's width at its fullest, as a share of the glass's short side (never under 2.3 px)
  PRESS: 0.2,                     // a kick presses the chalk: the line this much thicker, for a moment
  // ---- one into many ----
  BURST: 8, MORE: 4,              // a first burst sends this many out; each big beat after, this many more...
  MOST: 24, MOST_SMALL: 16,       // ...up to this (a phone: SMALL)
  BURST_GAP_BEATS: 4,             // never two bursts nearer than this
  SEEN_BEATS: 4, AFTER_FOLD_BEATS: 8,   // a drawing is whole this long before it may burst; folded back, it rests this long before it may burst again (and then the next drawing may come)
  BIG: 1.25, BIG_SPREAD: 3.5,     // a big beat: a kick this many times the song's usual kick, and over it by this many times what its kicks usually differ by
  CHORUS_BEATS: 8,                // ...or any kick in a chorus, once this long has gone by without a burst (so a chorus landing is one)
  HOLD_BEATS: 8,                  // the many stay out at least this long
  FLY_S: 1.7, FOLD_S: 3.2,        // out to their places; back into the one
  // ---- the song ----
  LEARN_S: 25,                    // a song's first seconds: nothing is a chorus yet (the mind is learning the song's own loudness)
  SECTION_S: 2.5,                 // a passage's loudness: the loudness, settled over this long
  HIST_S: 240, MARKS: [0.2, 0.6], // the song as heard so far is kept this long; its two marks are the loudness it is under this share of the time
  CHORUS_IN: 0.35, CHORUS_MIN: 0.05, CHORUS_OUT: 0.5, DOWN_S: 2,   // a chorus is the song over its upper mark by this share of the gap between the marks, and by this share of the mark at least (a song all at one loudness has none); it is over when the song has been back down, this share of the way from the mark to where the chorus got to, for DOWN_S
  CHORUS_S: [6, 32], RISE_S: 8,   // a chorus is never shorter than the first (nor are two nearer than it) nor longer than the second; and the song has to have risen into it within RISE_S
  USUAL_S: 45, SWING: 0.16, HEAVY: 0.1,   // the song's usual mix of its three bands settles over this long; a band leads fully at half SWING over its usual share; the bass has taken over at HEAVY over its own
  MISSED: 0.6, MISSED_S: 60,      // a drawing not seen for MISSED_S is wanted this much more
  TIRED: 0.9,                     // ...and one that has had more than a quarter of the song is wanted less, down to this much less at half of it
  QUIET: 0.6, QUIET_HOLD_S: 1.6,  // calm: the loudness under this share of the song's own loud, for this long
  END_S: 18, END_MIN_S: 50,       // the ending: this much of the song is left (a shorter clip has no ending)
  SWEEP_BEATS: 8,                 // a chorus: a white sweep this often, one on the glass at a time
  CHANGE_S: 20,                   // Reduce Motion: a new drawing no sooner than this after the last
  // ---- light ----
  TURN_MS: 340,                   // ← a light may change direction only this often: under three times a second
  KICK_MIN_MS: 700,               // a kick lifts the glow no more often than this
  GLOW: [0.55, 0.3, 0.42],        // the chalk's glow: at its least, what the bass adds (half of it at the song's usual bass, all of it well over), what a kick adds
  FILM: [0.955, 1],               // the film's own light flickers between these
  FILM_HZ: 12,                    // the grain, the dust and the gate's weave change this many times a second
  // ---- the figure ----
  TALL: [0.42, 0.55], TALL_SMALL: [0.52, 0.68],          // her height, far and near, as a share of the glass's short side
  FLOOR: [0.8, 0.92], FLOOR_SMALL: [0.77, 0.86],       // where her feet are, far and near, down the glass
  FIG_HZ: 12,                     // she is a new drawing this many times a second, and is held between: a film drawn by hand, every second frame of 24
  LOOSE: 0.0075, LOOSE_HAIR: 0.013, LOOSE_WALK: 1.1,   // no two drawings of her are the same: each stroke lands this far off (of her height), her hair more
  STEP: 0.2,                      // her step, as a share of her height: a slow walk, one step to a beat
  CLOSE: 0.31,                    // how near him she walks, in her heights: a hand on his shoulder
  // what she does, one after another, each begun on a beat; after the last she goes to him again
  STORY: ['listen', 'hair', 'near', 'hold', 'round', 'lean', 'cross', 'words', 'hair'],
  STORY_BEATS: { listen: 5, hair: 7, hold: 6, lean: 8, words: 7 },   // ...and for how many beats (a walk takes the steps it takes)
  // ---- the singer ----
  HIM_AT: 0.2, HIM_AT_SMALL: 0.29,   // where he stands, across the glass
  LINE_BEATS: 8,                  // a line of his song: then his free hand does the next thing, and after every second line he takes a breath
  HIS: ['open', 'heart', 'open', 'rest', 'wide', 'heart'],
  HIM_HZ: 12,                     // he too is a new drawing this many times a second
  LEAVE_AT: 0.36, AWAY_S: 20,     // she leaves this far into the song (not in a chorus), and is gone for this long at least
  BACK_AT: 0.66, BACK_BY: 0.86,   // she is back with the first chorus this far into the song; and by the second if none came
  STAY_S: 90,                     // a song shorter than this keeps her all through
};

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, k) => a + (b - a)*k;
const smooth = k => k*k*(3 - 2*k);
const sstep = (a, b, v) => smooth(clamp01((v - a)/(b - a)));
const ease = (dt, s) => 1 - Math.exp(-dt/s);
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

// A light that never flickers: v follows `want`, but may change direction only every TURN_MS.
function calm(L, want, nowMs, dt, tau){
  const d = want - L.v;
  if(Math.abs(d) < 0.003) return L.v;
  const dir = d > 0 ? 1 : -1;
  if(dir !== L.dir){ if(nowMs - L.turnAt < C.TURN_MS) return L.v; L.dir = dir; L.turnAt = nowMs; }
  L.v += d*ease(dt, tau);
  return L.v;
}

// ---- lines ----
// A line through some points, a point about every `step`: smoothed (a hand's curve), or kept sharp (a ruled line).
function through(pts, step, sharp){
  const out = [], n = pts.length, P = i => pts[i < 0 ? 0 : i >= n ? n - 1 : i];
  for(let i = 0; i < n - 1; i++){
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), steps = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])/step));
    for(let s = 0; s < steps; s++){
      const k = s/steps, k2 = k*k, k3 = k2*k;
      if(sharp) out.push([p1[0] + (p2[0] - p1[0])*k, p1[1] + (p2[1] - p1[1])*k]);
      else out.push([0.5*(2*p1[0] + (p2[0] - p0[0])*k + (2*p0[0] - 5*p1[0] + 4*p2[0] - p3[0])*k2 + (3*p1[0] - p0[0] - 3*p2[0] + p3[0])*k3),
                     0.5*(2*p1[1] + (p2[1] - p0[1])*k + (2*p0[1] - 5*p1[1] + 4*p2[1] - p3[1])*k2 + (3*p1[1] - p0[1] - 3*p2[1] + p3[1])*k3)]);
    }
  }
  out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}
// ...and the hand's shake along it: two slow waves by the length drawn, which are the drawing's own, and a
// small one (`boil`) that is this hand's: so from one hand to the next the line only trembles, and never jumps.
// Gives [x0, y0, x1, y1, ...].
function shaken(pts, R, shake, Q, boil){
  const out = new Float32Array(pts.length*2), a = R()*7, b = R()*7, f1 = 5 + R()*3, f2 = 13 + R()*5, c = Q()*7, d = Q()*7; let len = 0;
  for(let i = 0; i < pts.length; i++){
    if(i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    out[i*2] = pts[i][0] + (Math.sin(len*f1 + a) + 0.6*Math.sin(len*f2 + b))*shake + Math.sin(len*9 + c)*boil;
    out[i*2 + 1] = pts[i][1] + (Math.cos(len*f1*1.1 + b) + 0.6*Math.sin(len*f2*1.2 + a))*shake + Math.cos(len*8 + d)*boil;
  }
  return out;
}
// How thick the chalk is along a line of n points: [left, right, left, right, ...] as shares of half its
// width. It lands, presses, eases, and lifts off thin; and its two edges are rough, each its own way.
function pressed(n, R, Q){
  const W = new Float32Array(n*2), a = R()*7, f = 1.2 + R()*1.6, last = Math.max(1, n - 1);
  for(let i = 0; i < n; i++){
    const u = i/last, p = (0.72 + 0.26*Math.sin(u*f*6.28 + a))*(0.45 + 0.55*clamp01(u/0.08))*(1 - 0.62*Math.pow(clamp01((u - 0.72)/0.28), 1.5));
    W[i*2] = p*(0.8 + 0.42*Q()); W[i*2 + 1] = p*(0.8 + 0.42*Q());
  }
  return W;
}
// A drawing: its strokes (each { p: points, sharp }), in a box of about -1..1, made into `hands` versions of
// the same lines (stepping through them is the line's boil). `twice`: gone over a second time, lighter.
function drawing(def, o){
  const hands = [];
  for(let v = 0; v < o.hands; v++){
    const Q = rng(o.seed*97 + v*13 + 1), R = rng(o.seed*31 + 5), lines = [], lens = [], wide = [];
    for(let pass = 0; pass < (o.twice ? 2 : 1); pass++){
      const k = 1 + pass*0.04, ox = pass*0.03, oy = -pass*0.02;
      for(const s of def){
        const L = shaken(through(s.p.map(p => [p[0]*k + ox, p[1]*k + oy]), o.step, s.sharp), R, o.shake, Q, o.boil), W = pressed(L.length/2, R, Q); let len = 0;
        for(let i = 2; i < L.length; i += 2) len += Math.hypot(L[i] - L[i - 2], L[i + 1] - L[i - 1]);
        if(pass) for(let i = 0; i < W.length; i++) W[i] *= 0.62;
        lines.push(L); lens.push(len); wide.push(W);
      }
    }
    hands.push({ lines: lines, lens: lens, wide: wide });
  }
  return { hands: hands, n: hands[0].lines.length };
}
// The drawings. Each is this file's own: the one (drawn large, stroke by stroke) and what it bursts into.
const FLAPS = 5;   // a small crow's wings: this many poses, down to up
function shapes(){
  const S = p => ({ p: p }), X = p => ({ p: p, sharp: true });
  const side = s => { const a = []; for(let i = 0; i <= 22; i++){ const u = Math.PI*(i/22)*1.04 - 0.06; a.push([s*16*Math.pow(Math.sin(u), 3)/17, -(13*Math.cos(u) - 5*Math.cos(2*u) - 2*Math.cos(3*u) - Math.cos(4*u))/17 - 0.08]); } return a; };
  const heartR = side(1); heartR.push([-0.05, 1.0]);                  // (the hand runs past the point a little)
  const heart = [S(side(-1).reverse()), S(heartR)];
  const pt = i => { const a = -Math.PI/2 + i*Math.PI*0.8; return [Math.cos(a), Math.sin(a)]; };   // a star's points, in the order a hand joins them
  const star = [0, 1, 2, 3, 4].map(i => { const a = pt(i), b = pt(i + 1), dx = (b[0] - a[0])*0.05, dy = (b[1] - a[1])*0.05; return X([[a[0] - dx, a[1] - dy], [b[0] + dx, b[1] + dy]]); });
  const starOne = [X([pt(0), pt(1), pt(2), pt(3), pt(4), pt(5)])];
  const crow = [
    S([[1.0, -0.4], [0.84, -0.5], [0.7, -0.6], [0.58, -0.72], [0.4, -0.74], [0.26, -0.6], [0.06, -0.38], [-0.3, -0.14], [-0.66, 0.06], [-1.04, 0.3]]),    // beak, crown, back, tail
    S([[1.0, -0.4], [0.82, -0.4], [0.68, -0.42], [0.64, -0.26], [0.66, -0.02], [0.5, 0.26], [0.16, 0.4], [-0.3, 0.3], [-0.7, 0.3], [-1.04, 0.3]]),       // under the beak, throat, breast, belly, under the tail
    S([[0.3, -0.4], [0.2, -0.1], [-0.1, 0.12], [-0.5, 0.2], [-0.84, 0.2], [-0.5, 0.02], [-0.1, -0.2]]),                                                  // the folded wing
    X([[0.2, 0.4], [0.24, 0.72], [0.4, 0.76], [0.24, 0.72], [0.1, 0.8]]), X([[-0.04, 0.36], [0.0, 0.72], [0.16, 0.76], [0.0, 0.72], [-0.14, 0.8]]),      // its legs
  ];
  const bird = p => {   // a small crow in the air; p: -1 wings down .. 1 wings up
    const wing = s => S([[s*0.07, -0.02], [s*0.36, -0.1 - 0.34*p], [s*0.72, -0.08 - 0.42*p], [s*1.0, 0.06 - 0.22*p], [s*0.7, 0.07 - 0.2*p], [s*0.4, 0.1 - 0.1*p], [s*0.1, 0.12]]);
    return [wing(-1), wing(1), S([[0.0, -0.2], [0.07, -0.1], [0.06, 0.12], [0.0, 0.3], [-0.06, 0.12], [-0.07, -0.1], [0.0, -0.2]]), S([[-0.05, 0.28], [-0.1, 0.44], [0.0, 0.4], [0.1, 0.44], [0.05, 0.28]])];
  };
  const head = [0.05, -0.36], spokes = (from, to) => { const a = [head]; for(let i = from; i < to; i++){ const g = -2.95 + i*0.57, tx = head[0] + Math.cos(g)*0.5, ty = head[1] + Math.sin(g)*0.5; a.push([tx, ty], [tx + Math.cos(g + 2.5)*0.1, ty + Math.sin(g + 2.5)*0.1], [tx, ty], [tx + Math.cos(g - 2.5)*0.1, ty + Math.sin(g - 2.5)*0.1], [tx, ty], head); } return X(a); };
  const ring = []; for(let i = 0; i <= 9; i++){ const g = i/9*Math.PI*2.1; ring.push([head[0] + Math.cos(g)*0.07, head[1] + Math.sin(g)*0.07]); }
  const dandelion = [S([[-0.12, 0.98], [-0.05, 0.5], [0.04, 0.05], head]), S([[-0.05, 0.62], [-0.32, 0.5], [-0.52, 0.3], [-0.3, 0.44], [-0.05, 0.56]]), S(ring), spokes(0, 6), spokes(6, 11)];
  const seed = [S([[0.06, 0.95], [0.0, 0.5], [0.0, 0.0]]), X([[0, 0], [-0.55, -0.6], [0, 0], [-0.2, -0.88], [0, 0], [0.2, -0.88], [0, 0], [0.55, -0.6]])];
  // a small old plane with two wings, seen from the front, coming; `p`: how its propeller stands
  const loop = (cx, cy, rx, ry, a0, turns) => { const a = []; for(let i = 0; i <= 14; i++){ const g = a0 + i/14*6.283*turns; a.push([cx + Math.cos(g)*rx, cy + Math.sin(g)*ry]); } return a; };
  const plane = p => [
    S([[0.0, -0.36], [-0.6, -0.4], [-1.18, -0.47], [-1.27, -0.43], [-1.17, -0.39], [-0.6, -0.31], [0.0, -0.27], [0.6, -0.31], [1.17, -0.39], [1.27, -0.43], [1.18, -0.47], [0.6, -0.4], [0.0, -0.36]]),   // the upper wing
    S(loop(0, 0.02, 0.2, 0.21, -1.9, 1.06)),                                                                                                                                                             // its round nose
    S([[-0.19, 0.1], [-0.6, 0.1], [-0.98, 0.05], [-1.05, 0.09], [-0.97, 0.13], [-0.58, 0.18], [-0.15, 0.18]]), S([[0.19, 0.1], [0.6, 0.1], [0.98, 0.05], [1.05, 0.09], [0.97, 0.13], [0.58, 0.18], [0.15, 0.18]]),   // the lower wings
    X([[-0.84, -0.36], [-0.74, 0.07], [-0.36, -0.33], [-0.3, 0.1], [-0.13, -0.29], [-0.11, -0.16]]), X([[0.84, -0.36], [0.74, 0.07], [0.36, -0.33], [0.3, 0.1], [0.13, -0.29], [0.11, -0.16]]),           // the struts
    S([[-0.09, 0.22], [-0.25, 0.46], [-0.3, 0.52], [-0.29, 0.64], [-0.22, 0.65], [-0.2, 0.53], [-0.25, 0.47], [0.25, 0.47], [0.2, 0.53], [0.22, 0.65], [0.29, 0.64], [0.3, 0.52], [0.25, 0.46], [0.09, 0.22]]),   // its wheels
    X([[Math.cos(p)*0.34, 0.02 + Math.sin(p)*0.34], [-Math.cos(p)*0.34, 0.02 - Math.sin(p)*0.34]]),                                                                                                     // the propeller
  ];
  const planeS = [S([[-1, -0.16], [-0.4, -0.06], [0, -0.04], [0.4, -0.06], [1, -0.16], [0.4, 0.04], [0, 0.08], [-0.4, 0.04], [-1, -0.16]]), S(loop(0, 0.04, 0.17, 0.17, 0, 1.04)), X([[-0.24, 0.42], [-0.08, 0.2], [0.08, 0.2], [0.24, 0.42]])];
  const spark = [X([[0, -1], [0, 1]]), X([[-0.72, 0], [0.72, 0]])];
  const big = (def, seed, twice) => drawing(def, { seed: seed, step: 0.035, shake: 0.011, boil: 0.0035, hands: 3, twice: twice });
  const little = (def, seed) => drawing(def, { seed: seed, step: 0.11, shake: 0.024, boil: 0.011, hands: 3 });
  const T = { heart: big(heart, 1, true), crow: big(crow, 2), star: big(star, 3), dandelion: big(dandelion, 4),
              heartS: little(heart, 11), starS: little(starOne, 12), spark: little(spark, 13), seed: little(seed, 14) };
  const turning = [0.5, 1.55, 2.6].map(p => big(plane(p), 5)); T.plane = { hands: turning.map((D, i) => D.hands[i]), n: turning[0].n };   // (each hand with its propeller further on)
  T.planeS = little(planeS, 15);
  for(let i = 0; i < FLAPS; i++) T['bird' + i] = little(bird(-0.9 + 1.8*i/(FLAPS - 1)), 20 + i);
  return T;
}
const KINDS = ['heart', 'crow', 'star', 'dandelion', 'plane'];

// ---- a chalk line, laid into a path ----
// The line's points wait in PB (n of them, x and y in turn). With `hw` it is laid as the chalk leaves it, a
// ribbon as wide as `W` says (see pressed) of hw; without, only its middle, for the light round it. Where the
// hand turns sharply the ribbon is ended and begun again, so a corner keeps its width.
const PB = new Float32Array(2048);
function lay(ctx, n, W, from, hw){
  if(n < 2) return;
  if(!hw){ ctx.moveTo(PB[0], PB[1]); for(let i = 2; i < n - 1; i += 2) ctx.lineTo(PB[i*2], PB[i*2 + 1]); ctx.lineTo(PB[n*2 - 2], PB[n*2 - 1]); return; }
  let a = 0;
  while(a < n - 1){
    let b = a + 1, dx = PB[b*2] - PB[a*2], dy = PB[b*2 + 1] - PB[a*2 + 1];
    while(b < n - 1){   // as far as the next corner
      const ex = PB[b*2 + 2] - PB[b*2], ey = PB[b*2 + 3] - PB[b*2 + 1], d = Math.hypot(dx, dy)*Math.hypot(ex, ey);
      if(d > 0 && (dx*ex + dy*ey) < 0.35*d) break;
      dx = ex; dy = ey; b++;
    }
    for(let side = 0; side < 2; side++) for(let k = 0; k <= b - a; k++){
      const i = side ? b - k : a + k, p = Math.max(a, i - 1), q = Math.min(b, i + 1), nx = PB[q*2] - PB[p*2], ny = PB[q*2 + 1] - PB[p*2 + 1], d = Math.hypot(nx, ny) || 1;
      const o = hw*W[Math.min(W.length - 2, (from + i)*2) + side]*(side ? -1 : 1), x = PB[i*2] - ny/d*o, y = PB[i*2 + 1] + nx/d*o;
      if(side || k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
    a = b;
  }
}
// A drawing's lines, laid into the path: at (x, y), s in size, turned (cs, sn), as far as `done` strokes
// (3.4: three strokes and four tenths of the fourth; the hand starts and stops each). Says where the chalk is.
const TIP = { on: false, x: 0, y: 0 };
function trace(ctx, H, x, y, s, cs, sn, done, hw){
  const lines = H.lines; TIP.on = false;
  for(let i = 0; i < lines.length; i++){
    const part = done - i; if(part <= 0.001) break;
    const L = lines[i], n = L.length; let m = 0, left = part >= 1 ? Infinity : H.lens[i]*smooth(part), px = L[0], py = L[1];
    for(let k = 0; k < n; k += 2){
      let qx = L[k], qy = L[k + 1]; const d = Math.hypot(qx - px, qy - py), end = d >= left;
      if(end){ const u = d > 0 ? left/d : 0; qx = px + (qx - px)*u; qy = py + (qy - py)*u; }   // the chalk is here
      PB[m*2] = x + (qx*cs - qy*sn)*s; PB[m*2 + 1] = y + (qx*sn + qy*cs)*s; m++;
      if(end) break;
      left -= d; px = L[k]; py = L[k + 1];
    }
    lay(ctx, m, H.wide[i], 0, hw);
    if(part < 1){ TIP.on = true; TIP.x = PB[m*2 - 2]; TIP.y = PB[m*2 - 1]; }
  }
}
// A drawing's whole line cut into n pieces, each GRAIN points along it: what it breaks into, and what the many
// flow back to. No piece runs from one stroke into the next: each stroke gets its share of them, one at least.
const GRAIN = 20;
function pieces(H, n){
  const m = H.lines.length, all = H.lens.reduce((a, b) => a + b, 0), share = H.lens.map(l => Math.max(1, Math.floor(l/all*n))); let sum = share.reduce((a, b) => a + b, 0);
  while(sum < n){ let k = 0; for(let i = 1; i < m; i++) if(H.lens[i]/share[i] > H.lens[k]/share[k]) k = i; share[k]++; sum++; }
  while(sum > n){ let k = -1; for(let i = 0; i < m; i++) if(share[i] > 1 && (k < 0 || H.lens[i]/share[i] < H.lens[k]/share[k])) k = i; if(k < 0) break; share[k]--; sum--; }
  const out = [];
  for(let i = 0; i < m; i++){
    const L = H.lines[i], last = L.length/2 - 1;
    for(let j = 0; j < share[i]; j++){
      const P = new Float32Array(GRAIN*2);
      for(let k = 0; k < GRAIN; k++){ const u = (j + k/(GRAIN - 1))/share[i]*last, a = Math.min(last - 1, Math.floor(u)), v = u - a; P[k*2] = lerp(L[a*2], L[a*2 + 2], v); P[k*2 + 1] = lerp(L[a*2 + 1], L[a*2 + 3], v); }
      P.stroke = i; out.push(P);
    }
  }
  return out;
}

// ---- the song, read: kept apart from the drawing, so a check can walk a song through it ----
//   phase   'rest'  nothing has played yet, or the song is over
//           'play'  a song is playing        'hold'  paused part way
//           'end'   the song's last END_S seconds
//   chorus  the song is at its own big just now (see below)      calm  it has gone quiet
//   size    how big this passage is for this song, 0..1 (about a half at the song's usual loudness, 1 in a chorus, 0 in a hush)
//   gone    how far the figure has left (0..1): she goes through the ending, and stays gone when it is over
//   fresh   true for one step when a song begins again
// A CHORUS is judged against the song itself, not against a fixed loudness: the mind keeps a reading a second
// of the song's loudness as heard so far, and from it the loudness the song is under 20% of the time (lo) and
// 60% of the time (hi). A chorus is the song risen, from its usual, clear of hi. It is over when the song is
// halfway back down, and after CHORUS_S[1] at the latest; a loudness the song stays at becomes its usual. So a
// quiet song and a loud one read alike, about a third of a song reads as chorus, in whole passages (never
// shorter than CHORUS_S[0]), and a song all at one loudness has none.
// Nothing is a chorus in a song's first LEARN_S seconds: there is nothing yet to judge it against.
// (The page's own `chorus` is not used: it is a quick reading that swings in every phrase.)
function createMind(){
  const S = { phase: 'rest', started: false, loud: 0, peak: 0, sect: 0, hi: 0, lo: 0, heard: 0, size: 0.25, quietFor: 0, chorus: false, chorusFor: 0, sinceChorus: 1e9, upFor: 0, downFor: 0, top: 0, low: false, calm: false, gone: 0, at: -1, fresh: false, bass: 1/3, voice: 1/3, treble: 1/3, usual: [1/3, 1/3, 1/3] };
  // (the song as heard so far: a reading of its section loudness a second, the last HIST_S of them, and the same put in order)
  const hist = new Float32Array(C.HIST_S), order = new Float32Array(C.HIST_S); let histN = 0, histI = 0, histT = 0;
  function marks(){
    for(let i = 0; i < histN; i++){ const v = hist[i]; let j = i - 1; while(j >= 0 && order[j] > v){ order[j + 1] = order[j]; j--; } order[j + 1] = v; }
    S.lo = order[Math.floor((histN - 1)*C.MARKS[0])]; S.hi = order[Math.floor((histN - 1)*C.MARKS[1])];
  }
  function forget(){ histN = histI = histT = 0; S.upFor = S.downFor = 0; S.low = false; S.started = false; S.loud = S.peak = S.sect = S.hi = S.lo = S.heard = S.quietFor = S.chorusFor = 0; S.size = 0.25; S.chorus = false; S.sinceChorus = 1e9; S.calm = false; S.bass = S.voice = S.treble = 1/3; S.usual = [1/3, 1/3, 1/3]; S.fresh = true; }
  function step(dt, f){
    S.fresh = false;
    const song = f.song || null, over = !!(f.player && f.player.ended);
    if(song){ if(S.at >= 0 && S.at - song.at > 3) forget(); S.at = song.at; } else S.at = -1;   // gone back: a song begins again
    if(song && song.at < 0.5 && !f.playing && S.started) forget();
    if(f.playing) S.started = true;
    const loud = clamp01((f.level || 0)*0.5 + (f.bass || 0)*0.25 + (f.voice || 0)*0.25);
    S.loud += (loud - S.loud)*ease(dt, 0.7);
    S.peak = Math.max(S.loud, S.peak*Math.exp(-dt/40));
    const sum = (f.bass || 0) + (f.voice || 0) + (f.treble || 0), k = ease(dt, 5);
    if(sum > 0.02){ S.bass += ((f.bass || 0)/sum - S.bass)*k; S.voice += ((f.voice || 0)/sum - S.voice)*k; S.treble += ((f.treble || 0)/sum - S.treble)*k; }
    const ending = !!(song && song.len >= C.END_MIN_S && song.len - song.at <= C.END_S);
    S.phase = over || !S.started ? 'rest' : ending ? 'end' : f.playing ? 'play' : 'hold';
    S.gone = over && S.started ? 1 : ending ? clamp01(1 - (song.len - song.at - 2)/(C.END_S - 2)) : 0;
    if(S.phase === 'play' || S.phase === 'end'){
      if(S.heard > 0 || (loud > 0.01 && f.warm !== false)){   // (not before the page has heard enough of the song to read it)
        S.heard += dt;
        S.sect = S.heard < 1 ? S.loud : S.sect + (S.loud - S.sect)*ease(dt, C.SECTION_S);
        // the song's own two marks, from the song as heard so far (a reading a second): the loudness it is under
        // MARKS[0] of the time, and MARKS[1] of the time. A chorus is the song risen clear of the upper one.
        histT += dt;
        if(histT >= 1){ histT -= 1; hist[histI] = S.sect; histI = (histI + 1) % hist.length; if(histN < hist.length) histN++; marks(); }
        if(histN < 8) S.hi = S.lo = S.sect;
        const over = Math.max(C.CHORUS_IN*(S.hi - S.lo), C.CHORUS_MIN*S.hi);
        // which band leads is against the song's own usual mix too (the page's bass is always its biggest band, its top end its smallest)
        const now3 = [S.bass, S.voice, S.treble], k3 = S.heard < 20 ? 1 : ease(dt, C.USUAL_S);
        for(let i = 0; i < 3; i++) S.usual[i] += (now3[i] - S.usual[i])*k3;
        S.size = clamp01(0.5 + 0.5*(S.sect - S.hi)/Math.max(S.hi - S.lo, 2*C.CHORUS_MIN*S.hi, 0.001));
        S.upFor = S.loud > S.hi + over && S.sect > S.hi + over*0.6 ? S.upFor + dt : 0;                 // (how long it has been clear of the mark)
        if(S.loud < S.hi + over*0.3) S.low = true;                                                      // (and it has been down at its usual since the last chorus)
        if(S.chorus){
          S.chorusFor += dt;
          if(S.sect > S.top) S.top = S.sect;
          S.downFor = S.loud < S.hi + Math.max(over*C.CHORUS_OUT, (S.top - S.hi)*C.CHORUS_OUT) ? S.downFor + dt : 0;   // (back down: most of the way from where the chorus got to)
          if(S.chorusFor > C.CHORUS_S[1] || (S.chorusFor > C.CHORUS_S[0] && S.downFor > C.DOWN_S)){ S.chorus = false; S.sinceChorus = 0; }
        } else if(S.heard >= C.LEARN_S && S.low && S.sinceChorus > C.CHORUS_S[0] && S.upFor > 0.4 && S.upFor < C.RISE_S){ S.chorus = true; S.low = false; S.chorusFor = S.downFor = 0; S.top = S.sect; }   // (it rose into it: a song that has been this loud all along has no chorus in that)
      }
      S.quietFor = S.loud < Math.max(0.05, S.peak*C.QUIET) ? S.quietFor + dt : 0;
    } else { S.chorus = false; S.quietFor = 0; }
    S.sinceChorus = S.chorus ? 0 : S.sinceChorus + dt;
    S.calm = S.quietFor >= C.QUIET_HOLD_S;
    return S.phase;
  }
  // The song's feeling, as five leanings (each 0..1): which drawing suits it now.
  //   heart      the voice leads, at a verse's size (S.size about a half: the song at its usual loudness): tender
  //   star       big, and bright (the top end leads), and loud with it
  //   crow       heavy: the bass has taken over
  //   dandelion  gone quiet (against the song's own loud), and airy
  //   plane      setting off: the song is bigger than its usual, and the voice carries it
  // A band leads when it is more of the sound than is usual IN THIS SONG (its share of the three bands now,
  // against its share over the song): 0.5 at its usual, 1 at SWING/2 over it. The crow asks for more: nothing
  // at the usual, all at HEAVY over it.
  function feeling(){
    const lead = i => clamp01(0.5 + ([S.bass, S.voice, S.treble][i] - S.usual[i])/C.SWING), v = lead(1), tr = lead(2), b = clamp01((S.bass - S.usual[0])/C.HEAVY);
    const big = S.size, loud = S.peak > 0.02 ? clamp01(S.loud/S.peak) : 0, quiet = clamp01((0.75 - loud)/0.5);
    return { heart: 0.5*v + 0.5*clamp01(1 - Math.abs(big - 0.5)*2), star: (0.35*tr + 0.65*big)*(0.4 + 0.6*loud), crow: b*(0.75 + 0.25*big), dandelion: 0.25*tr + 0.75*quiet, plane: v*clamp01((big - 0.35)/0.5)*(0.35 + 0.55*loud) };
  }
  // ...and the drawing it picks: the strongest leaning that is not the drawing already there (`not`). A
  // drawing not seen for a while is wanted a little more (`ago`: seconds since each was last on the film; up to
  // MISSED after MISSED_S), so in a song of one even feeling none is forgotten; and one that has had more than
  // its quarter of the song so far (`had`: each one's share of it) is wanted less.
  function pick(not, ago, had){
    const F = feeling(); let best = null;
    for(const k of KINDS){ F[k] += C.MISSED*clamp01(((ago && ago[k]) || 0)/C.MISSED_S) - C.TIRED*clamp01((((had && had[k]) || 0) - 0.25)/0.25); if(k !== not && (best === null || F[k] > F[best])) best = k; }
    return best;
  }
  return { S: S, step: step, feeling: feeling, pick: pick };
}

// The glass: an old television's picture. On a wide screen it is 4:3 in the middle, the dark to either side;
// on a screen taller than wide (a phone upright) it fills the screen.
function glassFor(w, h){
  if(w >= h){ const bh = h*0.95, bw = Math.min(w*0.96, bh*4/3); return { x: (w - bw)/2, y: (h - bh)/2, w: bw, h: bh, r: bh*0.035 }; }
  const m = Math.max(6, w*0.018);
  return { x: m, y: m + h*0.015, w: w - 2*m, h: h - 2*m - h*0.03, r: w*0.075 };
}
function roundInto(c, x, y, w, h, r){ c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ---- the figure's body ----
// A skeleton in her own space: x to our right, y up from the floor, z towards us; she is 1 tall. It stands and
// walks as a person does (hips over the standing leg, shoulders against the hips, a foot that stays where it is
// set down), and is then painted. From this she can be turned any way and is never thin.
const FIG = { X0: -0.46, Y0: -1.06, W: 0.92, H: 1.16 };   // her picture holds this much of it (y down, her feet at 0)
const V3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// two bones from a to t: where the joint between them is, bent towards `pole`
function bones(a, t, l1, l2, pole){
  let dx = t[0] - a[0], dy = t[1] - a[1], dz = t[2] - a[2]; const d = Math.hypot(dx, dy, dz) || 1e-6, D = Math.max(Math.abs(l1 - l2) + 0.01, Math.min((l1 + l2)*0.997, d));
  dx /= d; dy /= d; dz /= d;
  const p = pole[0]*dx + pole[1]*dy + pole[2]*dz; let px = pole[0] - p*dx, py = pole[1] - p*dy, pz = pole[2] - p*dz; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const al = (l1*l1 - l2*l2 + D*D)/(2*D), h = Math.sqrt(Math.max(0, l1*l1 - al*al));
  return [[a[0] + dx*al + px*h, a[1] + dy*al + py*h, a[2] + dz*al + pz*h], [a[0] + dx*D, a[1] + dy*D, a[2] + dz*D]];
}
const LEG = [0.246, 0.236], ARM = [0.152, 0.135];
// Her hand on its way through her hair, over HAIR_S seconds: up to her brow, back over her hair, down behind her
// neck to its ends, and away. [when, across, up, forward] (from her head's middle, across: to the hand's side)
const HAIR_WAY = [[0, 0.05, -0.02, 0.085], [0.2, 0.032, 0.05, 0.07], [0.45, 0.05, 0.085, 0.0], [0.66, 0.062, 0.02, -0.055], [0.86, 0.075, -0.1, -0.05], [1, 0.08, -0.16, -0.02]];
function along(way, u){ let i = 0; while(i < way.length - 2 && u > way[i + 1][0]) i++; const a = way[i], b = way[i + 1], k = smooth(clamp01((u - a[0])/(b[0] - a[0]))); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; }
// P: th (the way she faces: 0 us, PI/2 our right), walk (0 stands .. 1 walks), ph (steps so far: a foot comes down at
// each whole one), step (its length), stand (-1..1: which leg she stands on), t (her own seconds), look, nod, tilt (her
// head: turned from her body, down, to her side), does, w (what her arms do, and how much), u (how far through it),
// side (the arm that does it), hand (a place to touch: x, y, z)
function body(P){
  const cs = Math.cos(P.th), sn = Math.sin(P.th), W = P.walk, st = P.stand*(1 - W), br = Math.sin(P.t*1.5)*0.003, sway = Math.sin(P.t*0.75)*(1 - W);
  const spin = (x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [x*c + z*s, y, -x*s + z*c]; }, out = (p) => [p[0]*cs + p[2]*sn, p[1], -p[0]*sn + p[2]*cs];
  // the hips: over the leg that carries her, that side higher, the other foot's side forward
  const sw = Math.cos(Math.PI*(P.ph - 0.6)), hx = 0.016*sw*W + 0.014*st + 0.008*sway, roll = 0.12*sw*W + 0.12*st + 0.03*sway, hy = 0.523 - 0.006*(1 + Math.cos(2*Math.PI*P.ph))*W - 0.002*Math.abs(st), yawH = 0.2*Math.cos(Math.PI*P.ph)*W + 0.12*st, yawS = -0.55*yawH, rollS = -0.55*roll;
  const pel = [hx, hy, 0], legs = [], arms = [];
  for(const s of [1, -1]){   // s: 1 her left, on our right when she faces us
    const j = spin(s*0.043, 0, 0, yawH), hip = [hx + j[0], hy + s*0.043*roll, j[2]];
    // where the foot is: walking, set down and left there while she passes over it, then carried forward
    const cyc = (((P.ph + (s > 0 ? 0 : 1))/2) % 1 + 1) % 1, on = 0.6, k = cyc < on ? 0 : (cyc - on)/(1 - on), far = on*P.step;
    const fz = cyc < on ? far - 2*P.step*cyc : lerp(-far, far, smooth(k)), up = cyc < on ? 0.05*smooth(clamp01((cyc - 0.42)/0.18)) : 0.05*(1 - smooth(clamp01(k/0.7))) + 0.022*Math.sin(Math.PI*k), toe = cyc < on ? -0.9*smooth(clamp01((cyc - 0.4)/0.2)) : lerp(-0.9, 0.25, smooth(clamp01(k/0.8)));
    const free = clamp01(0.5 - s*st*0.5)*Math.abs(st);                                       // (standing, the leg that rests: its knee soft, its foot a little out and on its toe)
    const F = V3([s*(0.036 + 0.014*free), 0.045 + 0.022*free, -0.004 + 0.03*free], [s*0.012 + hx*0.35, 0.045 + up, fz], W), pitch = lerp(-0.45*free, toe, W);
    const L = bones(hip, F, LEG[0], LEG[1], [-s*0.06*free, 0, 1]), ft = [F[0] + s*lerp(0.018, 0.006, W), Math.max(0.006, F[1] - 0.035 + Math.sin(pitch)*0.075), F[2] + Math.cos(pitch)*0.085];
    legs.push([hip, L[0], L[1], ft].map(out));
  }
  const lean = 0.012*W, bow = P.nod*0.02;
  const waist = [hx*0.45, 0.625, -0.004 + lean*0.4], chest = [-hx*0.35 - 0.02*st, 0.735 + br, 0.004 + lean + bow*0.5], neck = [-hx*0.3 - 0.018*st, 0.838 + br, -0.002 + lean + bow];
  const hTh = P.look, hc = Math.cos(hTh), hs = Math.sin(hTh), til = P.tilt - 0.35*rollS, nod = P.nod;
  const head0 = [neck[0] + Math.sin(til)*0.09, neck[1] + 0.094*Math.cos(til), neck[2] + 0.014 + nod*0.05];
  const head = (a, u, d) => { const y1 = u*Math.cos(nod) - d*Math.sin(nod)*0.9, d1 = d*Math.cos(nod) + u*Math.sin(nod)*0.9, x1 = a*Math.cos(til) + y1*Math.sin(til), y2 = y1*Math.cos(til) - a*Math.sin(til); return out([head0[0] + x1*hc + d1*hs, head0[1] + y2, head0[2] - x1*hs + d1*hc]); };
  for(const s of [1, -1]){
    const j = spin(s*0.086, 0, 0, yawS), sh = [chest[0]*0.8 + neck[0]*0.2 + j[0], 0.806 + br + s*0.086*rollS, chest[2] + j[2]];
    const swing = -Math.cos(Math.PI*P.ph)*s*W, mine = s === P.side, k = d => P.does === d ? P.w : 0;
    let T = [sh[0] + s*(0.03 + 0.01*Math.abs(swing)), sh[1] - 0.272 + 0.02*Math.max(0, swing), sh[2] + 0.022 + 0.1*swing + 0.004*sway], pole = [s*0.35, 0, -1];
    const go = (to, pl, w) => { T = V3(T, to, w); pole = V3(pole, pl, clamp01(w*1.5)); };
    if(k('hold')) mine ? go([chest[0] - s*0.012, 0.79 + br, 0.066], [s*0.8, -1, 0.1], P.w) : go([chest[0] - s*0.05, 0.655 + br, 0.078], [s*0.9, -0.7, -0.4], P.w);     // one hand at her collar, the other arm across her waist
    if(k('hair') && mine){ const q = along(HAIR_WAY, P.u), hx0 = q[0]*s; const x = hx0*hc + q[2]*hs, z = -hx0*hs + q[2]*hc; go([head0[0] + x + Math.sin(til)*q[1], head0[1] + q[1], head0[2] + z], [s*lerp(0.35, 1, P.u), -0.5, lerp(1, 0.25, P.u)], P.w); }
    if(k('hair') && !mine) go([chest[0] - s*0.03, 0.665 + br, 0.076], [s*0.9, -0.7, -0.4], P.w*smooth(clamp01((0.45 - Math.abs(P.u - 0.4))/0.2))*0.9);
    if(k('touch') && mine && P.hand){ const h = P.hand, l = [h[0]*cs - h[2]*sn, h[1], h[0]*sn + h[2]*cs]; go(l, [s*0.6, -1, -0.15], P.w); }
    const A = bones(sh, T, ARM[0], ARM[1], pole), dx = A[1][0] - A[0][0], dy = A[1][1] - A[0][1], dz = A[1][2] - A[0][2], d = Math.hypot(dx, dy, dz) || 1, soft = k('touch') && mine ? P.w : 0;   // (a hand laid on something bends over it)
    let tip = [A[1][0] + dx/d*0.046, A[1][1] + lerp(dy/d*0.046, -0.022, soft), A[1][2] + dz/d*0.046];
    if(k('hair') && mine){ const q = along(HAIR_WAY, P.u), r = along(HAIR_WAY, Math.min(1, P.u + 0.16)), v = [(r[0] - q[0])*s - s*0.012, r[1] - q[1], r[2] - q[2]], x = v[0]*hc + v[2]*hs, z = -v[0]*hs + v[2]*hc, l = Math.hypot(x, v[1], z) || 1; tip = V3(tip, [A[1][0] + x/l*0.042, A[1][1] + v[1]/l*0.042, A[1][2] + z/l*0.042], P.w); }   // (her fingers go the way her hand goes, into her hair)
    arms.push({ s: s, p: [sh, A[0], A[1], tip].map(out) });
  }
  // the trunk by its levels: [middle, half across, half deep, turned], from her shoulders to her hips
  const lev = [[[V3(chest, neck, 0.75)[0], 0.818 + br, neck[2]], 0.07, 0.034, yawS, rollS], [[chest[0], 0.775 + br, chest[2] + 0.004], 0.076, 0.046, yawS, rollS], [[chest[0], 0.722 + br, chest[2] + 0.012], 0.068, 0.06, yawS*0.8, rollS*0.8], [waist, 0.049, 0.042, 0, 0], [[hx*0.9, 0.555, 0.002], 0.056, 0.043, yawH, roll*0.8], [[hx, 0.5, 0.004], 0.06, 0.045, yawH, roll*0.6]];
  return { legs: legs, arms: arms, neck: out(neck), head: head, out: out, lev: lev, pel: pel, W: W };
}
// How small the light round the chalk is painted: the glass's short side, in px of it. And its strokes: how wide (a share
// of the short side), how strong.
const HALO_N = 120, HALO = [[0.085, 0.03], [0.058, 0.05], [0.036, 0.08], [0.02, 0.16], [0.01, 0.34]];
const GRAIN_N = 200;   // the film's grain: a tile this many px each way

function create(doc){
  doc = doc || root.document;
  const T = shapes(), rnd = rng(20261222);
  let w = 0, h = 0, B = null, U = 0, small = false, lw = 2, fine = 1;
  // pictures made once (and again when the screen changes): given back on leaving
  let plate = null, vig = null, grainTile = null, chalkTile = null, tipGlow = null, grainPat = null, chalkPat = null, patFor = null;
  const fig = { c: null, g: null, q: 0, key: '' }, halo = { c: null, g: null, k: 1, at: 0 }, swept = { c: null, g: null, k: 1 };
  let last = null, t = 0, mind = createMind(), prev = 'rest';
  let one = null, old = null, many = [], manyMode = 'none', manySince = 0, lastBurst = -1e9, bursts = 0, folds = 0, swells = 0, crumbles = 0, changedAt = -1e9, wasChorus = false, wholeAt = -1e9, foldedAt = -1e9, shownAt = {}, shownFor = {}, songAt = 0, restBeat = 0.857;
  let sweep = null, lastSweep = -1e9, kicks = [], usual = 0, spread = 0, kickN = 0, lastKick = -1e9, kickBeat = 0;
  const glow = { v: C.GLOW[0] + C.GLOW[1]*0.5, dir: 0, turnAt: -1e9 }, light = { v: 0.97, dir: 0, turnAt: -1e9 };
  let lift = 0, liftAt = -1e9, press = 0, pressAt = -1e9, bassS = 0, bassUsual = -1, lightAim = 0.97, lightNext = 0, tick = -1, gx = 0, gy = 0, weave = 0, specks = [], scratch = null, dust = [], dustAt = 0;
  const pulse = { at: 0, from: 0, kickAt: -1e9, sure: 0, n: 0, waited: false };
  const her = { x: 0, y: 0, z: 0, zp: 0, tall: 1, here: 1, drag: [0, 0] };   // (the rest is set in fresh())

  function canvas(cw, ch){ const c = doc.createElement('canvas'); c.width = Math.max(1, Math.round(cw)); c.height = Math.max(1, Math.round(ch)); return c; }
  function drop(c){ if(c){ c.width = c.height = 0; } return null; }

  // ---- the film: an empty old stage, out of focus. Painted small and shown large: that is its soft focus. ----
  function bakePlate(){
    const c = canvas(B.w/5, B.h/5), g = c.getContext('2d'), pw = c.width, ph = c.height, R = rng(7);
    let lg = g.createLinearGradient(0, 0, 0, ph);
    lg.addColorStop(0, '#3f3f3f'); lg.addColorStop(0.42, '#6a6a6a'); lg.addColorStop(0.72, '#585858'); lg.addColorStop(0.74, '#3c3c3c'); lg.addColorStop(1, '#1d1d1d');
    g.fillStyle = lg; g.fillRect(0, 0, pw, ph);
    let rg = g.createRadialGradient(pw*0.5, ph*0.34, 0, pw*0.5, ph*0.34, Math.max(pw, ph)*0.62);   // the lamp's pool on the back wall
    rg.addColorStop(0, 'rgba(255,255,255,0.30)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.08)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, pw, ph);
    for(let s = 0; s < 2; s++) for(let i = 0; i < 6; i++){   // the drapes to either side: soft dark folds
      const u = (i + 0.3 + R()*0.5)/6*0.2, x = s ? pw*(1 - u) : pw*u, fw = pw*(0.012 + R()*0.02);
      g.fillStyle = 'rgba(0,0,0,' + (0.16 + R()*0.2).toFixed(3) + ')';
      g.beginPath(); g.moveTo(x - fw, 0);
      for(let k = 0; k <= 10; k++) g.lineTo(x - fw + Math.sin(k*0.9 + i)*fw*0.5, ph*0.76*k/10);
      for(let k = 10; k >= 0; k--) g.lineTo(x + fw + Math.sin(k*0.9 + i + 1)*fw*0.5, ph*0.76*k/10);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,' + (0.03 + R()*0.05).toFixed(3) + ')'; g.fillRect(x + fw, 0, fw*0.6, ph*0.75);
    }
    for(let i = 0; i < 54; i++){   // little lights on the back wall, out of focus
      const x = pw*(0.16 + R()*0.68), y = ph*(0.05 + R()*0.6), r = pw*(0.004 + R()*0.012), a = 0.05 + R()*0.2;
      rg = g.createRadialGradient(x, y, 0, x, y, r*2.2);
      rg.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(3) + ')'); rg.addColorStop(0.5, 'rgba(255,255,255,' + (a*0.6).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(x - r*3, y - r*3, r*6, r*6);
    }
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, ph*0.735, pw, Math.max(1, ph*0.006));   // the stage's edge
    g.save(); g.translate(pw*0.5, ph*0.87); g.scale(1, 0.22);                                      // the lamp's shine on the boards
    rg = g.createRadialGradient(0, 0, 0, 0, 0, pw*0.42); rg.addColorStop(0, 'rgba(255,255,255,0.20)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, pw*0.42, 0, 7); g.fill(); g.restore();
    return c;
  }
  // a tile of specks: `make(v)` gives a speck's [grey, alpha] from a number 0..1
  function bakeTile(N, seed, make){
    const c = canvas(N, N), g = c.getContext('2d'), img = g.createImageData(N, N), p = img.data, R = rng(seed);
    for(let i = 0; i < N*N; i++){ const m = make((R() + R() + R())/3, R(), i % N, Math.floor(i/N)); p[i*4] = p[i*4 + 1] = p[i*4 + 2] = m[0]; p[i*4 + 3] = m[1]; }
    g.putImageData(img, 0, 0);
    return c;
  }
  function bakeOnce(){
    grainTile = bakeTile(GRAIN_N, 3, v => [v > 0.5 ? 255 : 0, Math.min(255, Math.abs(v - 0.5)*2*255*0.24)]);      // the film's grain: light and dark specks, as fine as the screen
    chalkTile = bakeTile(128, 11, (v, r, x, y) => { const gap = Math.sin(x*0.39 + Math.sin(y*0.098)*2.2)*Math.sin(y*0.343 + Math.sin(x*0.147)*1.7); return [255, r < 0.14 + 0.24*Math.max(0, gap) ? 30 : 165 + r*90]; });   // chalk: white, with the dry gaps a stick leaves, more in some places than in others
    vig = canvas(96, 96);                                                                                        // the tube's dark corners
    let g = vig.getContext('2d'), rg = g.createRadialGradient(48, 48, 48*0.62, 48, 48, 48*1.5);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.3, 'rgba(0,0,0,0.13)'); rg.addColorStop(0.62, 'rgba(0,0,0,0.36)'); rg.addColorStop(1, 'rgba(0,0,0,0.82)');
    g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
    tipGlow = canvas(32, 32);                                                                                    // the light at the chalk's tip
    g = tipGlow.getContext('2d'); rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.3, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 32, 32);
    grainPat = chalkPat = patFor = null;
  }
  function pictures(){ return [plate, vig, grainTile, chalkTile, tipGlow, fig.c, halo.c, swept.c].filter(Boolean).length; }
  function resize(f){
    w = f.w; h = f.h; small = !!f.phone || w < 600; fine = Math.max(1, Math.min(2, f.full || f.dpr || 1));
    B = glassFor(w, h); U = Math.min(B.w, B.h); lw = Math.max(2.3, U*C.LINE);
    plate = drop(plate); plate = bakePlate();
    if(!vig) bakeOnce();
    // her picture: for her nearest size, at the screen's own fineness (two at most), and never a huge one
    const tall = U*(small ? C.TALL_SMALL : C.TALL)[1];
    fig.q = Math.min(tall*fine, Math.sqrt(9e5/(FIG.W*FIG.H)));
    fig.c = drop(fig.c); fig.c = canvas(FIG.W*fig.q, FIG.H*fig.q); fig.g = fig.c.getContext('2d'); fig.key = '';
    // the light round the chalk: painted very small and shown large, which is what makes it soft
    halo.k = HALO_N/U; halo.c = drop(halo.c); halo.c = canvas(B.w*halo.k, B.h*halo.k); halo.g = halo.c.getContext('2d');
    // a sweep's own picture: each bristle is laid on it once, as the brush goes, and it is shown whole
    swept.k = Math.min(1, Math.sqrt((small ? 2.6e5 : 6e5)/(B.w*B.h))); swept.c = drop(swept.c); swept.c = canvas(B.w*swept.k, B.h*swept.k); swept.g = swept.c.getContext('2d'); her.go = null; her.placed = her.wait < 0;
    sweep = null; dust.length = 0; specks.length = 0; scratch = null;
    if(born.length){ one.drawn = one.upTo = one.n; born = []; } bits = null;
  }

  // ---- the scene's own beat ----
  // About every pulse.ms (the page's tempo), but on what is heard: a loose old song stands well off any even grid,
  // and what an eye checks a stroke against is the hit it hears. So when a beat is about due the next kick is the
  // beat, there and then; if none comes it is waited for a little, and then the beat goes by without it. Once the
  // kicks have kept time for a while only one near its place will do (so a kick between two beats does not pull it
  // over). A song with no kicks to hear goes by the page's own grid (`grid`: a moment a beat fell on).
  function stepPulse(now, kicked, ms, grid){
    if(kicked) pulse.kickAt = now;
    if(!pulse.at){ if(!kicked && now - pulse.from < ms) return false; pulse.at = now; pulse.n++; return true; }
    const since = now - pulse.at, heard = now - pulse.kickAt < ms*3.2, sure = pulse.sure >= 3;
    if(kicked && since >= ms*(sure ? 0.78 : 0.62)){
      pulse.sure = Math.abs(since/ms - Math.max(1, Math.round(since/ms))) < 0.13 ? Math.min(5, pulse.sure + 1) : Math.max(0, pulse.sure - 1);
      pulse.at = now; pulse.n++; return true;
    }
    if(heard){ if(since < ms*(sure ? 1.2 : 1.42)) return false; pulse.at += ms; pulse.sure = Math.max(0, pulse.sure - 0.5); pulse.n++; return true; }
    let due = pulse.at + ms;
    if(grid > 0){ const off = (due - grid)/ms; due -= (off - Math.round(off))*ms*0.5; }   // (drawn over to the page's grid, half the way a beat)
    if(now < due) return false;
    pulse.at = now; pulse.sure = 0; pulse.n++; return true;
  }

  // ---- the one drawing, and the many ----
  // Every drawing is born of something: of the line of the last one (`from` 'line'), of the many (see fold), of the
  // singer's microphone (a song's first: 'song'), of her, as she walks away ('her'). The line it is born of is cut into
  // pieces, and on each beat the pieces of one stroke of the new drawing let go, bend, and are that stroke. So it is
  // still a stroke to a beat. (Before a song, and with Reduce Motion: only a fade.)
  // The stage has a turn of its own: a drawing is sung; its line is made into another; that one crumbles, and the stage
  // is bare; a heart beats on his chest, swells until its lines fill the glass, and crumbles; bare; and again.
  let born = [];   // the pieces on their way: { s: the stroke it will be; F, fx, fy: its points now, round where they are; G, gx, gy: ...and will be }
  let bits = null, bare = 0, turns = 0, swellNext = true, lastSwell = -1e9;   // what is left of a drawing that crumbles; the beats of bare stage to come; and where in its turn the stage is
  function geo(o){   // where a drawing stands, how large, how turned: a plane comes from far off, and banks a little; a swelling form starts on his chest
    if(o.swell !== undefined){ const g = clamp01(o.swell), e = smooth(clamp01(g*1.25)), s = U*C.SWELL[0]*Math.pow(C.SWELL[1]/C.SWELL[0], g)*(1 + 0.1*lift*(1 - g)); return { x: lerp(him.x + him.tall*0.012, B.x + B.w*o.ax, e), y: lerp(him.y - him.tall*0.69, B.y + B.h*o.ay, e), s: s, tilt: o.tilt*e }; }
    if(o.kind !== 'plane' || o.near === undefined) return { x: B.x + B.w*o.ax, y: B.y + B.h*o.ay, s: U*o.size, tilt: o.tilt };
    const u = smooth(clamp01(o.near)), z = lerp(1/C.FAR, 1, u), k = 1/z, off = 1 - k, sway = o.sway || 0;
    return { x: B.x + B.w*(o.ax + o.side*0.2*off + 0.012*Math.sin(sway*0.7)*k), y: B.y + B.h*(o.ay - 0.13*off + 0.008*Math.sin(sway)*k), s: U*o.size*k, tilt: o.tilt*0.5 + o.side*0.2*Math.sin(Math.PI*u) + 0.045*Math.sin(sway*0.6) };
  }
  function cutLine(o, n){ const G = geo(o); return pieces(T[o.kind].hands[layHand % T[o.kind].hands.length], n).map(P => Object.assign(around(P, G.x, G.y, G.s, Math.cos(G.tilt), Math.sin(G.tilt)), { stroke: P.stroke })); }
  function birth(from, was){
    const n = small ? C.CUT_SMALL : C.CUT, to = cutLine(one, n), src = from === 'line' ? cutLine(was, to.length) : null; born = [];
    // the old line goes over into the new one in its own order, begun where that is the shortest way; so it stays one thread
    let turn = 0, least = 1e12; if(src) for(let k = 0; k < src.length; k++){ let d = 0; to.forEach((P, j) => { const Q = src[(j + k) % src.length]; d += Math.hypot(P.x - Q.x, P.y - Q.y); }); if(d < least){ least = d; turn = k; } }
    to.forEach((P, j) => { const Q = src && src[(j + turn) % src.length]; born.push({ s: P.stroke, i: j, G: P.P, gx: P.x, gy: P.y, F: Q ? straight(Q.P, P.P) : null, fx: Q ? Q.x : 0, fy: Q ? Q.y : 0, from: from, bend: (j % 2 ? -1 : 1)*(0.05 + rnd()*0.08)*U }); });
  }
  function straight(F, G){   // the same piece, its ends the way round that turns it least
    const e = GRAIN*2 - 2; if((F[e] - F[0])*(G[e] - G[0]) + (F[e + 1] - F[1])*(G[e + 1] - G[1]) >= 0) return F;
    const R = new Float32Array(F.length); for(let k = 0; k < GRAIN; k++){ R[k*2] = F[(GRAIN - 1 - k)*2]; R[k*2 + 1] = F[(GRAIN - 1 - k)*2 + 1]; } return R;
  }
  function source(m){   // a piece of her, or of his song, as it lets go: where that is now
    const F = new Float32Array(GRAIN*2), R = rng(m.i*71 + 5); let len, x, y, lean;
    if(m.from === 'her'){ const up = 0.16 + 0.78*((m.i*0.61803) % 1); len = her.tall*0.2; x = her.x + (R() - 0.5)*her.tall*0.1; y = her.y - her.tall*up; lean = (R() - 0.5)*0.5; }
    else { len = U*0.03; x = him.x + him.tall*0.1; y = him.y - him.tall*0.9; lean = 1.2 + R(); }
    for(let k = 0; k < GRAIN; k++){ const v = k/(GRAIN - 1) - 0.5; F[k*2] = (Math.sin(lean)*v + 0.05*Math.sin(v*5))*len; F[k*2 + 1] = Math.cos(lean)*v*len; }
    m.F = straight(F, m.G); m.fx = x; m.fy = y;
  }
  const BW = pressed(GRAIN, rng(5), rng(6)).map(v => 0.62 + v*0.28);
  function layBorn(g, hw, tint){   // tint: -1 all of them; else only those of her, this far (0, 1, 2) from violet to chalk
    for(const m of born){
      const u = clamp01(one.drawn - m.s); if(u >= 1 && one.drawn >= m.s + 1) continue;
      if(!m.F){ if(u <= 0) continue; source(m); }
      const lag = (m.i % 4)*0.05, e = smooth(clamp01((u - lag)/(1 - 0.15))), hue = m.from === 'her' ? Math.min(2, Math.floor(e*2.7)) : 2; if(tint >= 0 && hue !== tint) continue;
      const dx = m.gx - m.fx, dy = m.gy - m.fy, d = Math.hypot(dx, dy) || 1, k = 4*e*(1 - e), arc = k*(m.bend*0.5 + d*0.16*(m.i % 2 ? -1 : 1)), x = m.fx + dx*e - dy/d*arc, y = m.fy + dy*e + dx/d*arc, soft = k*U*0.012, shake = U*0.0011;
      for(let j = 0; j < GRAIN; j++){ PB[j*2] = x + lerp(m.F[j*2], m.G[j*2], e) + soft*Math.sin(j*0.5 + m.i + e*4) + shake*Math.sin(j*0.8 + m.i*2 + layHand*2.1); PB[j*2 + 1] = y + lerp(m.F[j*2 + 1], m.G[j*2 + 1], e) + soft*Math.cos(j*0.43 + m.i*1.7 + e*3) + shake*Math.cos(j*0.7 + m.i + layHand*1.7); }
      if(u > 0 && u < 1 && !TIP.on){ TIP.on = true; TIP.x = PB[GRAIN*2 - 2]; TIP.y = PB[GRAIN*2 - 1]; }
      lay(g, GRAIN, BW, 0, hw);
    }
  }
  function swellUp(){   // a heart on his chest (or, the last one a heart, a star)
    begin(one.kind === 'heart' ? 'star' : 'heart', 99); one.drawn = one.upTo = one.n; one.swell = 0; lastSwell = t; swells++;
  }
  function crumble(beats){   // a drawing comes to bits: short ends of its line, that fall a little and are gone; then the stage is bare
    const n = small ? C.BITS_SMALL : C.BITS, all = [], many = one.swell === undefined ? 1 : C.ECHO + 1;
    for(let k = 0; k < many; k++){ const o = k ? Object.assign({}, one, { swell: one.swell - k*C.ECHO_LAG }) : one; for(const m of cutLine(o, Math.round(n/many))) all.push(m); }
    bits = { at: 0, list: all.map(m => { const d = Math.hypot(m.x - B.x - B.w/2, m.y - B.y - B.h/2) || 1; return { x: m.x, y: m.y, P: m.P, vx: (m.x - B.x - B.w/2)/d*U*0.02 + (rnd() - 0.5)*U*0.03, vy: U*(0.015 + rnd()*0.05), turn: (rnd() - 0.5)*1.6, wait: rnd()*0.35 }; }) };
    one.a = 0; one.gone = true; bare = beats; old = null; crumbles++;
  }
  const BITW = pressed(7, rng(15), rng(16)).map(v => 0.7 + v*0.3);
  function layBits(g, hw){
    for(let i = 0; i < bits.list.length; i++){
      const b = bits.list[i], e = clamp01((bits.at - b.wait)/(1 - b.wait)), len = 0.8*(1 - smooth(e)); if(len < 0.04) continue;
      const x = b.x + b.vx*e*2.4, y = b.y + b.vy*e*e*2.4, a = b.turn*e + (layHand % 2 ? 0.05 : -0.05), cs = Math.cos(a)*len, sn = Math.sin(a)*len, sh = U*0.0016;
      for(let j = 0; j < 7; j++){ const q = Math.round((0.5 + (j/6 - 0.5)*len)*(GRAIN - 1)), px = b.P[q*2], py = b.P[q*2 + 1]; PB[j*2] = x + px*cs - py*sn + sh*Math.sin(layHand*2.3 + i + j); PB[j*2 + 1] = y + px*sn + py*cs + sh*Math.cos(layHand*1.9 + i*2 + j); }
      lay(g, 7, BITW, 0, hw);
    }
  }
  function gift(){   // she walks away, and is the next drawing: her brush strokes leave her, turn to chalk, and are a heart (or, a heart there already, a dandelion)
    if(manyMode !== 'none' || born.length || one.swell !== undefined && !one.gone || one.drawn < one.n || (one.near !== undefined && one.near < 1)) return false;
    begin(one.kind === 'heart' ? 'dandelion' : 'heart', undefined, 1, 'her'); return true;
  }
  function begin(kind, at, hold, from){   // a new drawing, born of what is there
    const was = one;
    if(one && from !== 'line' && one.a > 0.02 && !one.gone) old = Object.assign({}, one, { a: one.a*0.7, from: one.a*0.7 });
    many.length = 0; manyMode = 'none'; born = [];
    const P = small ? C.ONE_AT_SMALL : C.ONE_AT;
    one = { kind: kind, ax: P[0] + (rnd() - 0.5)*0.05, ay: P[1] + (rnd() - 0.5)*0.03, size: (small ? C.ONE_SIZE_SMALL : C.ONE_SIZE)*(kind === 'crow' ? 1.08 : kind === 'plane' ? 1.25 : 1), near: kind === 'plane' ? (from ? 0 : 1) : undefined, side: rnd() < 0.5 ? -1 : 1, sway: 0,
            tilt: (rnd() - 0.5)*0.14, drawn: at === undefined ? 0 : at, upTo: at === undefined ? 0 : at, pace: 1, a: 1, hold: hold || 0, rested: 0, n: T[kind].n };
    changedAt = t; wholeAt = at === undefined ? 1e9 : -1e9;
    if(from) birth(from, was);
  }
  function ago(){ const A = {}; for(const k of KINDS) A[k] = t - (shownAt[k] === undefined ? songAt : shownAt[k]); return A; }   // how long since each drawing was on the film
  function had(){ const A = {}; let all = 0; for(const k of KINDS) all += shownFor[k] || 0; for(const k of KINDS) A[k] = all > 20 ? (shownFor[k] || 0)/all : 0; return A; }   // ...and each one's share of the song so far
  function next(){ return mind.pick(one.kind, ago(), had()); }
  function smallKind(i){ const k = one.kind; return k === 'heart' ? 'heartS' : k === 'crow' ? 'bird' : k === 'star' ? (i % 3 === 2 ? 'spark' : 'starS') : k === 'plane' ? 'planeS' : 'seed'; }
  function poseOf(m){ return T[m.kind === 'bird' ? 'bird' + Math.max(0, Math.min(FLAPS - 1, Math.round((m.flap + 1)/2*(FLAPS - 1)))) : m.kind]; }
  // One of the many is a line on its way: `from` is its piece of the big line (GRAIN points, in px, round its own
  // middle), `g` how far it has bent into its small shape (0: still the piece, 1: the shape).
  function around(P, x, y, s, cs, sn){   // a piece in the drawing's box, put on the glass: its middle, and its points round it
    let cx = 0, cy = 0; const Q = new Float32Array(P.length), n = P.length/2;
    for(let i = 0; i < n; i++){ Q[i*2] = x + (P[i*2]*cs - P[i*2 + 1]*sn)*s; Q[i*2 + 1] = y + (P[i*2]*sn + P[i*2 + 1]*cs)*s; cx += Q[i*2]/n; cy += Q[i*2 + 1]/n; }
    for(let i = 0; i < n; i++){ Q[i*2] -= cx; Q[i*2 + 1] -= cy; }
    return { x: cx, y: cy, P: Q };
  }
  function cutOne(n){ return cutLine(one, n); }
  function pointsOf(m){   // one of the many as it stands now: GRAIN points along its line, round its own middle (one that is asked to part in two)
    const D = poseOf(m), H = D.hands[0], P = new Float32Array(GRAIN*2), cs = Math.cos(m.tilt), sn = Math.sin(m.tilt);
    for(let k = 0; k < GRAIN; k++){ const u = Math.min(0.9999, k/(GRAIN - 1))*H.lines.length, i = Math.floor(u), L = H.lines[i], j = Math.round((u - i)*(L.length/2 - 1)); P[k*2] = (L[j*2]*cs - L[j*2 + 1]*sn)*m.s; P[k*2 + 1] = (L[j*2]*sn + L[j*2 + 1]*cs)*m.s; }
    return P;
  }
  function burst(){   // one into many: its line breaks into pieces, and they leave for places far out, the small ones farthest
    const most = small ? C.MOST_SMALL : C.MOST, first = manyMode !== 'out', add = Math.min(most - many.length, first ? C.BURST : C.MORE);
    lastBurst = t;
    if(add <= 0) return;
    const cuts = first ? cutOne(add) : null, had = many.length;
    if(first){ manyMode = 'out'; manySince = t; one.a = C.SMUDGE; }   // (the line itself has gone: what is left is its trace)
    bursts++;
    for(let k = 0; k < add; k++){
      const i = many.length, far = Math.sqrt((i + 1.5)/(most + 1)), rad = lerp(0.42, 0.95, far) + (rnd() - 0.5)*0.06, par = first ? null : many[Math.floor(rnd()*had)], P = first ? cuts[k] : { x: par.x, y: par.y, P: pointsOf(par) };
      const ox = B.x + B.w*one.ax, oy = B.y + B.h*one.ay, out = Math.atan2(P.y - oy, P.x - ox);
      let a = 0, hx = 0, hy = 0, free = -9;
      for(let tries = 0; tries < 16; tries++){   // of a few places round the drawing, one free of the others, and not across the glass from where its piece was
        const ta = i*2.39996 + rnd()*6.283, tx = Math.cos(ta)*rad*(small ? 0.42 : 0.45), ty = Math.sin(ta)*rad*(small ? 0.29 : 0.36) + (small ? 0.03 : -0.01); let d = 9;   // (all of it inside the glass)
        for(const m of many) d = Math.min(d, Math.hypot((m.hx - tx)*B.w, (m.hy - ty)*B.h)/U);
        d = Math.min(d, 0.5) + 0.09*Math.cos(ta - out); if(Math.abs(ox + tx*B.w - him.x) < him.tall*0.2 && oy + ty*B.h > him.y - him.tall*1.12) d -= 0.4;   // (and not over him)
        if(d > free){ free = d; a = ta; hx = tx; hy = ty; }
      }
      many.push({ kind: smallKind(i), i: i, far: far, hx: hx, hy: hy,                                 // its place, as shares of the glass from the drawing's middle
                  from: P.P, fx: P.x, fy: P.y, bend: (rnd() < 0.5 ? -1 : 1)*(0.04 + rnd()*0.05)*U,       // the piece it is, where that was, and the bend of its way
                  size: lerp(0.056, 0.03, far)*(0.85 + rnd()*0.35), ph: rnd()*6.283, turn: Math.cos(a)*0.4 + (rnd() - 0.5)*0.25,
                  u: 0, back: 0, wait: first ? rnd()*0.12 : k*0.08, x: P.x, y: P.y, s: 0, g: 0, tilt: 0, flap: 0 });
    }
  }
  function begin2(kind){ const M = many; many = []; begin(kind, 99); one.drawn = one.upTo = one.n; if(one.near !== undefined) one.near = 0; many = M; manyMode = 'back'; }   // (a drawing whole at once, and the many kept)
  function fold(){   // together again: the line of the next drawing is cut into as many pieces as are out, and each goes to the nearest still free
    if(manyMode !== 'out') return;
    manyMode = 'back'; manySince = t; folds++;
    if(mind.S.phase !== 'rest'){   // they do not go back: they come together as the next drawing
      const was = one, kind = mind.pick(one.kind, ago(), had()); begin2(kind); one.a = 0; old = Object.assign({}, was, { a: was.a, from: was.a });
    }
    const cuts = cutOne(many.length), free = many.slice();
    cuts.forEach((P, j) => {
      let b = 0; for(let i = 1; i < free.length; i++) if(Math.hypot(free[i].x - P.x, free[i].y - P.y) < Math.hypot(free[b].x - P.x, free[b].y - P.y)) b = i;
      const m = free.splice(b, 1)[0]; if(!m) return;
      m.back = 0; m.wait = j/cuts.length*C.FOLD_S*0.32; m.sx = m.x; m.sy = m.y; m.g0 = m.g; m.from = P.P; m.fx = P.x; m.fy = P.y;
    });
  }
  function stepMany(dt){
    const ox = B.x + B.w*one.ax, oy = B.y + B.h*one.ay; let home = true;
    for(const m of many){
      if(m.wait > 0) m.wait -= dt;
      const go = m.wait <= 0;
      m.flap = Math.sin(t*(3.2 + (m.i % 5)*0.3) + m.ph); m.s = U*m.size*(m.kind === 'heartS' ? 1 + 0.05*lift : 1);
      const fly = m.kind === 'bird' ? 2.4 : m.kind === 'seed' ? 1.6 : 1, amp = U*0.012*fly, dx = Math.sin(t*0.31*fly + m.ph)*amp, dy = Math.cos(t*0.27*fly + m.ph*1.7)*amp*0.8;
      if(manyMode === 'out'){
        if(go) m.u = Math.min(1, m.u + dt/C.FLY_S);
        const e = 1 - Math.pow(1 - m.u, 2.6), hx = ox + m.hx*B.w + dx*e, hy = oy + m.hy*B.h + dy*e, d = Math.hypot(hx - m.fx, hy - m.fy) || 1, k = 4*e*(1 - e)*m.bend;
        m.g = smooth(clamp01((m.u - 0.06)/0.62));                                                                                    // (it comes away first, and bends as it goes)
        m.x = lerp(m.fx, hx, e) - (hy - m.fy)/d*k; m.y = lerp(m.fy, hy, e) + (hx - m.fx)/d*k;
      } else {
        if(go) m.back = Math.min(1, m.back + dt/(C.FOLD_S*0.68));
        if(m.back < 1) home = false;
        const e = smooth(m.back), sx = m.sx + dx*(1 - e)*0.4, sy = m.sy + dy*(1 - e)*0.4, d = Math.hypot(m.fx - sx, m.fy - sy) || 1, k = 4*e*(1 - e)*m.bend;
        m.g = m.g0*(1 - smooth(clamp01((m.back - 0.25)/0.75)));
        m.x = lerp(sx, m.fx, e) - (m.fy - sy)/d*k; m.y = lerp(sy, m.fy, e) + (m.fx - sx)/d*k;
      }
      const keep = m.g*m.s; m.x = Math.max(B.x + keep, Math.min(B.x + B.w - keep, m.x)); m.y = Math.max(B.y + keep, Math.min(B.y + B.h - keep, m.y));   // (never over the glass's edge, on the way either)
      m.tilt = m.turn + (m.kind === 'starS' || m.kind === 'spark' ? Math.sin(t*0.16 + m.ph)*0.5 : m.kind === 'seed' ? Math.sin(t*0.5 + m.ph)*0.25 : Math.sin(t*0.4 + m.ph)*0.08);
    }
    if(manyMode === 'back') one.a = Math.min(C.SMUDGE, one.a + dt*0.1);   // (its trace comes up before them)
    if(manyMode === 'back' && home){ many.length = 0; manyMode = 'none'; foldedAt = t; one.a = 1; one.drawn = one.upTo = one.n; wholeAt = t; one.rested = Math.max(0, C.REST_BEATS - C.AFTER_FOLD_BEATS)*restBeat; }   // (back in one: after a short rest the next drawing may come)
  }

  // ---- a chorus's white sweep: a broad dry brush across the glass, behind the chalk ----
  const WAYS = [[[-0.06, 0.72], [0.25, 0.2], [0.7, 0.1], [1.06, 0.36]], [[-0.06, 0.24], [0.3, 0.52], [0.62, 0.12], [1.06, 0.3]], [[-0.06, 0.5], [0.3, 0.88], [0.72, 0.8], [1.06, 0.46]]];
  const LAYS = [0.035, 0.1, 0.19, 0.32];   // how strong its bristles are: the thin paint under them, and three of bristle
  function newSweep(beat){
    const way = WAYS[Math.floor(rnd()*WAYS.length)], flip = rnd() < 0.5, N = 90, n = small ? 52 : 84, width = U*(small ? 0.17 : 0.13)*(0.9 + rnd()*0.3);
    const P = way.map(p => [B.w*(flip ? 1 - p[0] : p[0]), B.h*p[1]]), hairs = [], nx = [], ny = [], mid = [];
    for(let i = 0; i < N; i++){ const k = i/(N - 1), m = 1 - k; mid.push([m*m*m*P[0][0] + 3*m*m*k*P[1][0] + 3*m*k*k*P[2][0] + k*k*k*P[3][0], m*m*m*P[0][1] + 3*m*m*k*P[1][1] + 3*m*k*k*P[2][1] + k*k*k*P[3][1]]); }
    for(let i = 0; i < N; i++){ const a = mid[Math.max(0, i - 1)], c = mid[Math.min(N - 1, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; nx.push(-(c[1] - a[1])/d); ny.push((c[0] - a[0])/d); }
    const hair = (side, from, to, lay, wide) => {
      const pts = new Float32Array(N*2), wob = rnd()*7;
      for(let i = 0; i < N; i++){ const k = i/(N - 1), o = side*width*(1.16 - 0.42*k + 0.08*Math.sin(k*5 + 1)) + Math.sin(i*0.17 + wob)*U*0.002; pts[i*2] = mid[i][0] + nx[i]*o; pts[i*2 + 1] = mid[i][1] + ny[i]*o; }
      hairs.push({ pts: pts, at: from, to: to, lay: lay, wide: wide, lag: rnd()*rnd()*12, gap: rnd() < 0.3 + Math.abs(side)*0.8 ? Math.floor(N*(0.12 + rnd()*0.75)) : 999, gapN: 2 + Math.floor(rnd()*rnd()*26) });   // (each bristle a little behind the brush's front, by its own: the front is ragged)
    };
    for(let b = 0; b < 9; b++) hair((b/8 - 0.5)*0.8, Math.floor(rnd()*6), N - 3 - Math.floor(rnd()*N*0.4), 0, width*0.17);
    for(let b = 0; b < n; b++){ const side = b/(n - 1) - 0.5, thin = Math.abs(side)*2; hair(side + (rnd() - 0.5)*0.03, Math.floor(rnd()*6), Math.floor(N*(1 - rnd()*0.34 - thin*0.3*rnd())), rnd() < 0.36 - thin*0.22 ? 3 : rnd() < 0.5 ? 2 : 1, U*0.0034*(0.5 + rnd()*1.1)); }
    for(let b = 0; b < n*0.6; b++) hair((rnd() - 0.5)*0.9, 0, Math.floor(N*(0.1 + rnd()*rnd()*0.45)), 3, U*0.004*(0.6 + rnd()));     // where it lands it is full of paint
    swept.g.setTransform(1, 0, 0, 1, 0, 0); swept.g.clearRect(0, 0, swept.c.width, swept.c.height);
    sweep = { hairs: hairs, n: N, born: t, draw: Math.max(0.9, beat*1.4), hold: beat*2, fade: beat*3.4 };
    lastSweep = t;
  }
  function stepSweep(){   // the brush goes on: only the new part of each bristle is laid
    const S = sweep, x = clamp01((t - S.born)/S.draw), front = (1 - Math.pow(1 - x, 1.9))*(S.n + 12), g = swept.g;
    if(t - S.born > S.draw + S.hold + S.fade){ sweep = null; return; }
    if(S.whole) return;
    g.setTransform(swept.k, 0, 0, swept.k, 0, 0); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.lineCap = 'butt'; g.lineJoin = 'round';
    for(let l = 0; l < LAYS.length; l++) for(let z = 0; z < 2; z++){
      g.globalAlpha = LAYS[l]; g.beginPath(); let wide = 0, any = false;
      for(const H of S.hairs){
        if(H.lay !== l || (l ? (H.wide > U*0.0036 ? 1 : 0) !== z : z)) continue;
        const end = Math.min(H.to, S.n - 1, Math.floor(front - H.lag)); if(end <= H.at) continue;
        let pen = false; wide = Math.max(wide, H.wide);
        for(let i = H.at; i <= end; i++){ if(i > H.gap && i <= H.gap + H.gapN){ pen = false; continue; } if(pen) g.lineTo(H.pts[i*2], H.pts[i*2 + 1]); else { g.moveTo(H.pts[i*2], H.pts[i*2 + 1]); pen = true; } }
        H.at = end; any = true;
      }
      if(any){ g.lineWidth = wide*(l ? 0.86 : 1); g.stroke(); }
    }
    if(x >= 1) S.whole = true;
  }
  function paintSweep(ctx){
    const a = 1 - smooth(clamp01((t - sweep.born - sweep.draw - sweep.hold)/sweep.fade));
    if(a <= 0.004) return;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.62*a; ctx.drawImage(swept.c, B.x, B.y, B.w, B.h);
  }

  // ---- the figure: one colour, all of her brush strokes, no face ----
  // A broad, dry brush. A stroke is a body of paint with rough edges; past its end, and along its sides, only
  // single bristles still mark; and here and there along it the brush missed. All the paint of one part and one
  // shade is laid in one go.
  const TONES = [0.86, 0.95, 1.02, 1.07].map(k => 'rgb(' + C.VIOLET.map(v => Math.min(255, Math.round(v*k))).join(',') + ')');   // the one colour, a little lighter and darker: paint, not a flat fill
  const BRISTLE = 0.0048, bodies = [[], [], [], []], bristles = [[], [], [], []], dry = [];
  let pen = null, nth = 0;   // the pose being painted; and which stroke of her this is
  const flat = p => [p[0], -p[1] + p[2]*0.1];   // (seen from a little above: what is nearer is lower)
  function stroke(pts, w0, w1, tint, seed, o){
    // her strokes come one after another, and leave so, each along its own length; which goes when is the stroke's own
    nth++; o = o || {};
    const R = rng(seed*7 + 3 + pen.boil*1013), Q = rng(seed*31 + pen.boil*977), rank = ((seed*0.61803) % 1), on = clamp01(pen.here*3 - rank*2); if(on <= (pen.way > 0 ? 0 : 0.14)) return;
    const loose = pen.boil ? (seed >= 300 && seed < 400 ? C.LOOSE_HAIR : C.LOOSE)*(o.dry === undefined ? 1 : 0.4 + 0.6*o.dry)*(1 + C.LOOSE_WALK*clamp01(pen.walk || 0)) : 0, lx = (Q() - 0.5)*loose, wide = pen.boil ? 0.82 + 0.36*Q() : 1; w0 *= wide; w1 *= wide;
    const line = through(pts.map(p => { const f = p.length > 2 ? flat(p) : p; return [f[0] + lx + (Q() - 0.5)*loose, f[1] + (Q() - 0.5)*loose]; }), 0.036), L = line.length - 1, a = pen.way > 0 ? 0 : (1 - on)*L, b = pen.way > 0 ? on*L : L; if(b - a < 0.4) return;
    const tone = Math.max(0, Math.min(3, tint + (R() < 0.3 ? 1 : 0) - (R() < 0.15 ? 1 : 0))), dryness = o.dry === undefined ? 1 : o.dry, N = [];
    for(let i = 0; i <= L; i++){ const p = line[Math.max(0, i - 1)], q = line[Math.min(L, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; N.push([-dy/d, dx/d]); }
    const at = i => { const j = Math.min(L - 1, Math.floor(i)), v = i - j; return [lerp(line[j][0], line[j + 1][0], v), lerp(line[j][1], line[j + 1][1], v), N[j][0], N[j][1], lerp(w0, w1, i/L)*(o.belly ? 1 + o.belly*Math.sin(Math.PI*i/L) : 1)]; };
    // the body of paint
    const e0 = a + 0.03*L, e1 = Math.min(b, L*(1 - (0.05 + 0.1*Q())*dryness)), n = Math.max(3, Math.ceil((e1 - e0)*1.3)), left = [], right = [];
    if(e1 > e0) { for(let k = 0; k <= n; k++){ const m = at(lerp(e0, e1, k/n)), end = k === 0 || k === n ? 0.6 : k === 1 || k === n - 1 ? 0.88 : 1, h1 = m[4]/2*end*(0.86 + 0.16*Q()), h2 = m[4]/2*end*(0.86 + 0.16*Q()); left.push(m[0] - m[2]*h1, m[1] - m[3]*h1); right.push(m[0] + m[2]*h2, m[1] + m[3]*h2); } bodies[tone].push([left, right]); }
    // the bristles: all of them past both ends, the outer ones all along
    const w = Math.max(w0, w1), m = Math.max(3, Math.round(w/0.0066));
    for(let k = 0; k < m; k++){
      const side = m > 1 ? k/(m - 1) - 0.5 : 0, edge = Math.abs(side) > 0.38, B = bristles[Math.min(3, tone + (R() < 0.35 ? 1 : 0))];
      const run = (i0, i1) => { i0 = Math.max(a, i0); i1 = Math.min(b, i1); if(i1 - i0 < 0.25) return; let down = 0; for(let i = i0; ; i = Math.min(i1, i + 1.7)){ const p = at(i), off = side*p[4]*1.05; B.push(down, p[0] + p[2]*off, p[1] + p[3]*off); down = 1; if(i >= i1) break; } };
      if(edge && L > 2){ const g = Q()*L; run(0, g); run(g + L*(0.05 + 0.2*Q()), L*(1 - 0.1*Q())); } else { if(k & 1) run(0, 0.12*L); run(L*0.8, L*(1 - Q()*Q()*0.16*dryness)); }
    }
    // where it was dry
    if(dryness > 0.3 && w > 0.02 && L > 3) for(let k = 0, many = Q() < 0.85*dryness ? 1 + Math.floor(Q()*2.6) : 0; k < many; k++){
      const side = (R() - 0.5)*0.8, i0 = L*(0.12 + 0.55*Q()), i1 = Math.min(b, i0 + L*(0.08 + 0.2*Q())); if(i0 < a || i1 - i0 < 0.5) continue;
      const thick = 0.0022 + Q()*Q()*0.0075, A = [], Z = []; for(let k2 = 0; k2 <= 4; k2++){ const p = at(lerp(i0, i1, k2/4)), off = side*p[4], h = thick*Math.sin(Math.PI*(0.04 + 0.92*k2/4))*(0.6 + 0.8*Q()); A.push(p[0] + p[2]*(off - h), p[1] + p[3]*(off - h)); Z.push(p[0] + p[2]*(off + h), p[1] + p[3]*(off + h)); } dry.push([A, Z]);
    }
  }
  function lines(g, bin){ g.beginPath(); for(let i = 0; i < bin.length; i += 3) if(bin[i]) g.lineTo(bin[i + 1], bin[i + 2]); else g.moveTo(bin[i + 1], bin[i + 2]); g.stroke(); }
  function bands(g, list){ g.beginPath(); for(const S of list){ const A = S[0], Z = S[1]; g.moveTo(A[0], A[1]); for(let k = 2; k < A.length; k += 2) g.lineTo(A[k], A[k + 1]); for(let k = Z.length - 2; k >= 0; k -= 2) g.lineTo(Z[k], Z[k + 1]); g.closePath(); } g.fill(); }
  function flush(g){   // what has been asked for so far, laid on her picture
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; g.lineWidth = BRISTLE;
    for(let i = 0; i < 4; i++){
      if(bodies[i].length){ g.fillStyle = TONES[i]; bands(g, bodies[i]); bodies[i].length = 0; }
      if(bristles[i].length){ g.strokeStyle = TONES[i]; lines(g, bristles[i]); bristles[i].length = 0; }
    }
    if(dry.length){ g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.globalAlpha = 0.62; bands(g, dry); dry.length = 0; g.globalCompositeOperation = 'source-over'; }
  }
  function clear(g, pts, width, k){   // a little film shows round a limb that crosses her, so it is seen
    if(pen.here < 0.9) return;
    const line = through(pts.map(flat), 0.03); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.globalAlpha = k; g.lineWidth = width; g.lineCap = 'butt'; g.beginPath(); g.moveTo(line[0][0], line[0][1]); for(let i = 1; i < line.length; i++) g.lineTo(line[i][0], line[i][1]); g.stroke(); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
  }
  function paintFigure(P){   // P: a pose for body(), and here (how much of her there is), way (coming or going), boil (the hand's), drag (how her hair and dress trail: across, in or out)
    const g = fig.g, q = fig.q, S = body(P); pen = P; nth = 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, fig.c.width, fig.c.height);
    g.setTransform(q, 0, 0, q, -FIG.X0*q, -FIG.Y0*q); g.lineCap = 'round'; g.lineJoin = 'round';
    const drag = P.drag || [0, 0], wave = (k, n) => Math.sin(P.t*2.1 + n)*k*(0.4 + P.walk);
    // a place on her trunk or skirt, k across what we see of it
    const cs = Math.cos(P.th), sn = Math.sin(P.th);
    const on = (l, k) => { const c = S.out(l[0]), a = P.th + l[3], x = Math.hypot(l[1]*Math.cos(a), l[2]*Math.sin(a)), tip = l[1]*Math.cos(a)*l[4]; return [c[0] + k*x, c[1] + k*tip, c[2] + 0.02]; };
    // her hair: broad strokes from the crown, over her head and down to her shoulders, a mass of it
    const hair = front => { for(let i = 0; i < 15; i++){
      const b = (i/7 - 1)*2.2, sb = Math.sin(b), cb = -Math.cos(b), probe = S.head(0.07*sb, 0, 0.07*cb), z = probe[2] - S.head(0, 0, 0)[2]; if((z > 0.004) !== front) continue;
      const face = Math.abs(i - 7) > 5 ? 1 : 0, low = -0.135 - ((i*37) % 10)*0.0075 + 0.025*face, sway = 0.7 + 0.3*Math.sin(i);
      const e = S.head(0.074*sb + 0.012*Math.sin(i*2.4), low, 0.056*cb - 0.026), m = S.head(0.074*sb, -0.06, 0.066*cb - 0.012);
      e[0] -= drag[0]*0.022*sway; e[2] -= drag[1]*0.022; e[0] += wave(0.005, i); m[0] -= drag[0]*0.007;
      stroke([S.head(-0.012*sb, 0.071, -0.012*cb), S.head(0.034*sb, 0.066, 0.036*cb), S.head(0.061*sb, 0.022, 0.061*cb), m, e], 0.031, 0.02, i % 3 === 0 ? 0 : 1, 300 + i, { belly: 0.5, dry: 1 });
    } };
    const arm = (A, seed) => {
      const p = A.p; stroke([p[0], V3(p[0], p[1], 0.5), p[1], V3(p[1], p[2], 0.12)], 0.036, 0.029, 1, seed, { dry: 0.8 });
      stroke([V3(p[0], p[1], 0.9), p[1], V3(p[1], p[2], 0.55), p[2]], 0.035, 0.024, 2, seed + 1, { dry: 0.6 }); stroke([V3(p[1], p[2], 0.9), p[2], p[3]], 0.024, 0.014, 2, seed + 2, { dry: 0.8 });
    };
    const mz = A => (A.p[1][2]*0.6 + A.p[2][2]*0.6 - A.p[0][2]*0.2), arms = S.arms.slice().sort((a, b) => mz(a) - mz(b)), over = A => mz(A) > 0.012;
    hair(false); flush(g);
    for(const A of arms) if(!over(A)) arm(A, 400 + A.s*20);
    flush(g);
    // her legs, seen under the hem
    for(const L of S.legs.slice().sort((a, b) => a[1][2] - b[1][2])){ const s = S.legs.indexOf(L); stroke([V3(L[1], L[2], 0.3), V3(L[1], L[2], 0.62), L[2]], 0.04, 0.026, s, 440 + s*4, { dry: 0.6, belly: 0.12 }); stroke([[L[2][0], L[2][1] + 0.012, L[2][2]], V3(L[2], L[3], 0.5), L[3]], 0.027, 0.015, 1, 442 + s*4, { dry: 0.7 }); }
    flush(g);
    // the skirt: it hangs from her hips, over both her legs, and her knees move it
    const K = 16, hem = 0.165, fold = [];
    for(let i = 0; i < K; i++){
      const a = i/K*6.283 + 0.24, dx = Math.sin(a), dz = Math.cos(a), hull = (f, r, sharp) => { const A = f(S.legs[0]), Z = f(S.legs[1]), k = 1/(1 + Math.exp(-((A[0] - Z[0])*dx + (A[2] - Z[2])*dz)*sharp)); const c = V3(Z, A, k); return [c[0] + dx*r, c[1], c[2] + dz*r]; };
      const h = S.out(S.lev[4][0]), top = [h[0] + dx*Math.hypot(0.048*cs, 0.036*sn), 0.575, h[2] + dz*0.038], hip = [h[0] + dx*Math.hypot(0.057*cs, 0.043*sn), 0.49, h[2] + dz*0.046], kn = hull(L => L[1], 0.042, 16), bt = hull(L => V3(L[1], L[2], 0.62), 0.056, 11);
      const falls = lerp(0.68, 0.2, clamp01(P.walk || 0)); for(const p of [kn, bt]) for(const x of [0, 2]) p[x] = lerp(p[x], h[x] + (x ? dz : dx)*(p === kn ? 0.048 : 0.062), falls);   // (standing, the cloth falls straight from her hips, whatever her knee does; walking, her knees move it)
      kn[1] = 0.29; bt[1] = hem - ((i*29) % 7)*0.006 + 0.012*Math.sin(a + 1); bt[0] += -drag[0]*0.03 + wave(0.007, a*2); bt[2] -= drag[1]*0.03; kn[0] -= drag[0]*0.012;
      fold.push([top, hip, kn, bt, i]);
    }
    fold.sort((a, b) => a[2][2] - b[2][2]);
    fold.forEach((f, n) => { stroke(f.slice(0, 4), 0.026, 0.037, n < K*0.4 ? 0 : f[4] % 4 === 0 ? 2 : 1, 500 + f[4], { dry: 1 }); if(n === Math.floor(K*0.45)) flush(g); });
    // her trunk, from her shoulders to her hips, and the line of her shoulders and neck
    for(let i = 0; i < 8; i++){ const k = (i/7 - 0.5)*1.66; stroke([0, 1, 2, 3, 4, 5].map(l => on(S.lev[l], k*(l === 0 ? 0.8 : l === 1 ? 0.94 : 1))), 0.023, 0.026, i === 1 || i === 5 ? 2 : 1, 540 + i, { dry: 1 }); }
    const nk = S.neck, hd = S.head(0, -0.04, -0.005); stroke([hd, V3(hd, nk, 0.6), [nk[0], nk[1] - 0.03, nk[2]]], 0.034, 0.042, 1, 580, { dry: 0.3 });
    for(const A of S.arms) stroke([[nk[0], nk[1] - 0.004, nk[2]], [lerp(nk[0], A.p[0][0], 0.6), lerp(nk[1], A.p[0][1], 0.55), A.p[0][2]], [A.p[0][0], A.p[0][1] - 0.004, A.p[0][2]], V3(A.p[0], A.p[1], 0.16)], 0.026, 0.038, 1, 560 + A.s, { dry: 0.4 });
    flush(g);
    // her head: a few strokes down. No face
    for(let i = 0; i < 5; i++){ const k = i/2 - 1, w = 1 - 0.32*k*k; stroke([S.head(0.024*k, 0.054*w, 0.036), S.head(0.036*k, 0.004, 0.046*Math.sqrt(1 - 0.6*k*k)), S.head(0.018*k, -0.062*w, 0.044)], 0.034, 0.027, i % 2 ? 2 : 1, 600 + i, { dry: 0.15 }); }
    flush(g);
    hair(true); flush(g);
    for(const A of arms) if(over(A)){ clear(g, [V3(A.p[0], A.p[1], 0.35), A.p[1], V3(A.p[1], A.p[2], 0.5), A.p[2]], 0.05, 0.75); arm(A, 400 + A.s*20); flush(g); }
  }
  // ---- the singer: white chalk, a few lines, no face ----
  // He stands to one side and hardly moves his feet; it is his head, his microphone and his free hand that sing.
  // Singing, the microphone is close at his mouth and that elbow out; on a long, strong note his head goes back; at
  // the end of a line (LINE_BEATS) it comes down to his chest for a breath, and he looks round. His free hand is
  // open at his waist, out wide, on his heart, or at rest, a line of the song each (HIS). She near him, he turns to her.
  const him = { x: 0, y: 0, tall: 1, ph: 0, open: 0, H: null, S: null, key: '' };
  const HAND = { rest: [-0.126, 0.556, 0.05, -1], open: [-0.236, 0.64, -0.8, 0.5], wide: [-0.29, 0.765, -0.9, 0.5], heart: [0.012, 0.742, 0.96, 0.22] };   // where his free hand is, and the way its fingers point
  function drawHim(boil){
    const s = Math.sin(him.ph*Math.PI/2), up = Math.sin(him.ph*Math.PI), T3 = (him.turn < 0 ? -1 : 1)*Math.max(0.6, Math.abs(him.turn)), sing = him.sing, back = him.back, bow = him.bow;
    const hip = him.leg*0.017;
    const at = (x, y) => [x + hip*Math.sin(Math.PI*clamp01((y - 0.04)/0.8)) + s*0.03*Math.pow(clamp01(y), 1.5) - 0.022*back*T3*clamp01((y - 0.5)/0.5) + 0.014*bow*T3*clamp01((y - 0.6)/0.4), -(y + 0.004*up*clamp01(y*2))];
    const L = [], line = (pts, w) => L.push({ p: pts.map(p => at(p[0], p[1])), w: w || 1 });
    // his head, on its own neck: turned to one side or the other, thrown back, or bent down
    const ha = (-0.42*back + 0.3*bow)*T3, hc = Math.cos(ha), hs = Math.sin(ha), HD = (x, y) => { const X = x, Y = y - 0.862; return [0.006 + X*hc + Y*hs, 0.862 + 0.008*back - X*hs + Y*hc]; };
    const head = (pts, w) => line(pts.map(p => HD(p[0]*T3 + (p[2] || 0), p[1])), w);   // (a point: how far towards where he looks, how high; a third: that much to our right whichever way he looks)
    head([[0.058, 0.965], [0.071, 0.942], [0.065, 0.926], [0.067, 0.903], [0.048, 0.873], [0.024, 0.862], [-0.002, 0.872], [-0.016, 0.892]]);                                     // brow, cheek, jaw
    head([[0.062, 0.966], [0.066, 0.998], [0.032, 1.02], [-0.016, 1.018], [-0.056, 0.992], [-0.07, 0.95], [-0.062, 0.905], [-0.074, 0.868], [-0.05, 0.838]], 1.2);               // his hair, to his shoulders
    head([[0.062, 0.972], [0.026, 0.988], [-0.004, 0.972], [-0.02, 0.935], [-0.012, 0.9], [-0.024, 0.864]]); head([[0.032, 1.006], [-0.01, 0.998], [-0.042, 0.965], [-0.044, 0.92], [-0.058, 0.88], [-0.036, 0.846]], 0.7);
    const mouth = HD(0.066*T3, 0.9);
    line([[-0.02, 0.868], [-0.018, 0.846], [-0.056, 0.83], [-0.1, 0.808], [-0.112, 0.785]]); line([[0.034, 0.862], [0.036, 0.84], [0.074, 0.822], [0.1, 0.8], [0.11, 0.78]]);        // neck and shoulders
    line([[-0.022, 0.846], [-0.036, 0.812], [-0.004, 0.79], [0.012, 0.7]]); line([[0.038, 0.84], [0.046, 0.806], [0.026, 0.784], [0.012, 0.7]]);                                  // his collar, open
    line([[0.012, 0.7], [0.018, 0.61], [0.008, 0.528]], 0.8); line([[-0.02, 0.7], [-0.03, 0.65], [-0.026, 0.6]], 0.45);
    line([[-0.08, 0.768], [-0.066, 0.68], [-0.062, 0.6], [-0.076, 0.522]], 1.1); line([[0.078, 0.77], [0.07, 0.68], [0.064, 0.6], [0.066, 0.53]], 1.1); line([[-0.076, 0.522], [-0.02, 0.506], [0.03, 0.51], [0.068, 0.53]]);   // his jacket
    line([[-0.074, 0.52], [-0.084, 0.4], [-0.07, 0.25], [-0.078, 0.12], [-0.084, 0.034]], 1.15); line([[0.004, 0.5], [-0.012, 0.4], [-0.018, 0.26], [-0.02, 0.12], [-0.026, 0.034]]);   // the leg he stands on
    line([[0.064, 0.52], [0.082, 0.41], [0.098, 0.275], [0.1, 0.14], [0.118, 0.04]], 1.1); line([[0.004, 0.48], [0.032, 0.38], [0.044, 0.27], [0.05, 0.14], [0.062, 0.042]]);           // the other, its knee soft
    line([[-0.06, 0.29], [-0.04, 0.275], [-0.024, 0.285]], 0.5); line([[0.052, 0.29], [0.074, 0.272], [0.092, 0.28]], 0.5);                                                          // folds
    line([[-0.084, 0.034], [-0.096, 0.004], [-0.03, 0.0], [-0.022, 0.034]]); line([[0.062, 0.042], [0.068, 0.008], [0.128, -0.006], [0.156, 0.004], [0.12, 0.042]]);
    // an arm: a full sleeve from the shoulder, over the elbow (bent towards `out`), gathered at the wrist
    const arm = (S, H, ox, oy) => {
      const dx = H[0] - S[0], dy = H[1] - S[1], r0 = Math.hypot(dx, dy) || 1, ux = dx/r0, uy = dy/r0, d = Math.min(0.252, Math.max(0.095, r0, ox ? 0 : 0.252*(1 - Math.max(0, Math.abs(ux) - 0.12)/0.45))), l1 = 0.13, l2 = 0.125, a = (l1*l1 - l2*l2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, l1*l1 - a*a)), side = ox ? ((-uy*ox + ux*oy) > 0 ? 1 : -1) : ux < 0 ? 1 : -1;   // (the free arm, no `ox`: its elbow hangs below, and it goes from one side to the other by way of hanging straight)
      const E = [S[0] + ux*a - uy*h*side, S[1] + uy*a + ux*h*side], W = [S[0] + ux*d, S[1] + uy*d], mid = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], pts = [S, mid(S, E, 0.6), E, mid(E, W, 0.5), mid(E, W, 0.86)], fold = clamp01((d - 0.1)/0.1), wide = [0.05, lerp(0.036, 0.05, fold), lerp(0.03, 0.052, fold), lerp(0.036, 0.056, fold), 0.03];
      for(const k of [-1, 1]) line(pts.map((p, i) => { const q = pts[Math.min(4, i + 1)], r = pts[Math.max(0, i - 1)], ex = q[0] - r[0], ey = q[1] - r[1], e = Math.hypot(ex, ey) || 1, w = wide[i]/2*k; return [p[0] - ey/e*w, p[1] + ex/e*w]; }));
      const cx = W[0] - E[0], cy = W[1] - E[1], c = Math.hypot(cx, cy) || 1; line([[pts[4][0] - cy/c*0.017, pts[4][1] + cx/c*0.017], [pts[4][0] + cy/c*0.017, pts[4][1] - cx/c*0.017]], 0.8);   // the cuff
      return W;
    };
    // the arm that holds the microphone: at his mouth, or down at his chest
    const near = [mouth[0] + 0.046*T3 + 0.012, mouth[1] - 0.052 + 0.03*back], low = [0.062, 0.716], M = [lerp(low[0], near[0], sing), lerp(low[1], near[1], sing)], G = arm([0.1, 0.785], M, T3 > 0 ? 1 : 0.25, T3 > 0 ? -0.55 + 0.25*sing : -1);
    const tx = lerp(-0.05, mouth[0] + 0.016*T3 - G[0], sing), ty = lerp(0.06, mouth[1] + 0.003 - G[1], sing), tl = Math.hypot(tx, ty) || 1, ex = tx/tl, ey = ty/tl, tip = [G[0] + ex*0.062, G[1] + ey*0.062];
    line([[G[0] - ex*0.03, G[1] - ey*0.03], [tip[0] - ex*0.008, tip[1] - ey*0.008]], 2.4);
    line([0, 1, 2, 3, 4, 5, 6].map(i => { const g = i/6*6.5; return [tip[0] + ex*0.005 + Math.cos(g)*0.0125, tip[1] + ey*0.005 + Math.sin(g)*0.0125]; }), 1.3);
    line([[G[0] - ey*0.016, G[1] + ex*0.016], [G[0] + ex*0.014 - ey*0.018, G[1] + ey*0.014 + ex*0.018], [G[0] + ex*0.018 + ey*0.014, G[1] + ey*0.018 - ex*0.014], [G[0] - ex*0.006 + ey*0.02, G[1] - ey*0.006 - ex*0.02], [G[0] - ex*0.016, G[1] - ey*0.016]]);   // his fingers round it
    line([[G[0] - ex*0.03, G[1] - ey*0.03], [lerp(0.13, 0.17, sing), 0.58], [0.142, 0.32], [0.2, 0.07], [0.29, -0.012], [0.4, 0.004]], 0.5);                                        // its cord
    // the other, and its open hand
    const F = him.hand, W = arm([-0.1, 0.785], F, 0, 0), hand = (a, l, w) => { const n = Math.hypot(F[2], F[3]) || 1, c = Math.cos(a), k = Math.sin(a), d = [(F[2]*c - F[3]*k)/n, (F[2]*k + F[3]*c)/n]; line([W, [W[0] + d[0]*l*0.55, W[1] + d[1]*l*0.55], [W[0] + d[0]*l, W[1] + d[1]*l - 0.005]], w); };
    hand(-0.34, 0.054, 0.8); hand(-0.1, 0.064, 0.9); hand(0.14, 0.062, 0.9); hand(0.4, 0.052, 0.8); hand(1.05, 0.036, 0.8);
    const out = { lines: [], lens: [], wide: [] };
    L.forEach((l, i) => { const R = rng(900 + i), Q = rng(900 + i*13 + boil*101), ox = boil ? (Q() - 0.5)*0.005 : 0, oy = boil ? (Q() - 0.5)*0.004 : 0, P = shaken(through(l.p.map(p => [p[0] + ox, p[1] + oy]), 0.03), R, 0.0016, Q, boil ? 0.0027 : 0.0012), W2 = pressed(P.length/2, R, Q); let len = 0; for(let k = 2; k < P.length; k += 2) len += Math.hypot(P[k] - P[k - 2], P[k + 1] - P[k - 1]); for(let k = 0; k < W2.length; k++) W2[k] *= l.w; out.lines.push(P); out.lens.push(len); out.wide.push(W2); });
    him.H = out;
    const hd = [[-0.05, 0.85], [-0.07, 0.94], [-0.045, 1.0], [0.01, 1.02], [0.06, 0.995], [0.068, 0.93], [0.045, 0.87]].map(p => HD(p[0]*T3, p[1])); if(T3 < 0) hd.reverse();   // (what he hides)
    him.S = hd.concat([[0.034, 0.845], [0.1, 0.8], [0.078, 0.7], [0.066, 0.53], [0.1, 0.27], [0.12, 0.01], [0.062, 0.01], [0.044, 0.27], [0.004, 0.48], [-0.018, 0.26], [-0.026, 0.0], [-0.09, 0.0], [-0.074, 0.25], [-0.084, 0.4], [-0.074, 0.52], [-0.064, 0.66], [-0.1, 0.8]]).map(p => at(p[0], p[1]));
  }
  function stepHim(dt, f, reduce, phase, beat, onBeat){
    const live = !reduce && (phase === 'play' || phase === 'end'), v = f.voice || 0;
    him.x = B.x + B.w*(small ? C.HIM_AT_SMALL : C.HIM_AT); him.y = floorAt(0); him.tall = tallAt(0)*1.05;
    if(live){
      him.ph += dt/beat;
      him.v += (v - him.v)*ease(dt, 0.25); him.usual = him.usual < 0 ? v : him.usual + (him.v - him.usual)*ease(dt, 10);
      him.open += (sstep(0.32, 0.62, v) - him.open)*ease(dt, 0.9);
      if(onBeat && ++him.beats >= C.LINE_BEATS){ him.beats = 0; him.nth++; }
      him.leg += ((him.nth % 2 ? 1 : -1) - him.leg)*ease(dt, 1.3);
      const strong = him.v/Math.max(0.08, him.usual), hush = him.v < Math.max(0.06, him.usual*0.7), breath = him.beats >= C.LINE_BEATS - 2 && him.nth % 2 === 1 && strong < 1.05;
      if(strong > 1.13) him.long = 1.1; else him.long -= dt;                                                                      // (a head that has gone back stays there a while)
      const with0 = her.here > 0.4 && her.touch > 0.35, close = her.here > 0.4 && Math.abs(her.x - him.x) < him.tall*0.9, sing = hush || breath ? 0 : 1, over = him.long > 0 && sing ? 1 : 0;
      if(close || her.act === 'enter') him.dir = her.x < him.x - him.tall*0.14 && her.here > 0.4 ? -1 : her.x > him.x + him.tall*0.14 ? 1 : him.dir; else if(onBeat && him.beats === 0) him.dir = 1;
      let h = with0 ? 'heart' : !sing ? 'rest' : mind.S.chorus || over ? 'wide' : C.HIS[him.nth % C.HIS.length]; if(h === 'open' && him.open < 0.2) h = 'rest'; him.does = h;
      const to = HAND[h], k = ease(dt, 0.55), ease2 = (key, want, s) => { him[key] += (want - him[key])*ease(dt, s); };
      for(let i = 0; i < 4; i++) him.hand[i] += (to[i] + (i === 1 && h !== 'rest' ? 0.01*Math.sin(him.ph*Math.PI) : 0) - him.hand[i])*k;
      ease2('sing', sing, sing ? 0.3 : 0.45); ease2('back', over, over ? 0.5 : 0.8); ease2('bow', sing ? 0.12 : 0.8, 0.7); ease2('turn', him.dir, 0.4);
    }
    const boil = reduce ? 0 : 1 + Math.floor(t*C.HIM_HZ) % 997, key = (live ? Math.floor(t*C.HIM_HZ) : 'still') + '|' + boil + '|' + him.x + '|' + him.y + '|' + him.tall;
    if(key !== him.key || !him.H){ him.key = key; drawHim(boil); }
  }
  function outHim(g){ him.S.forEach((p, i) => { const x = him.x + p[0]*him.tall, y = him.y + p[1]*him.tall; if(i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
  function layHim(g, hw){ trace(g, him.H, him.x, him.y, him.tall, 1, 0, 99, hw); }
  function paintHim(ctx, half){
    // what is behind him is a little darker: so he stands before it, and she can go behind him
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1c1c1c'; ctx.globalAlpha = 0.45; ctx.beginPath(); outHim(ctx); ctx.fill();
    ctx.fillStyle = chalkPat; ctx.globalAlpha = 0.95; ctx.beginPath(); layHim(ctx, half*0.62); ctx.fill();
  }
  // ---- her story with him ----
  // She lives on the stage's floor: x across it, z towards us (both in px; his feet are at z 0). What she does
  // comes one after another (C.STORY), each begun on a beat. She walks a step to a beat, and a foot that is down
  // stays down: how far she goes is what her steps have carried her, never the other way round.
  function floorAt(z){ const F = small ? C.FLOOR_SMALL : C.FLOOR; return B.y + B.h*lerp(F[0], F[1], (z + 1)/2); }
  function tallAt(z){ const T2 = small ? C.TALL_SMALL : C.TALL; return U*lerp(T2[0], T2[1], (z + 1)/2); }
  const deep = () => tallAt(0)*0.9;   // the floor's depth, from his feet to the front of it
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function walkTo(pts){   // a way over the floor, through some places
    const line = through([[her.x, her.zp]].concat(pts), 6), far = [0]; for(let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const len = far[far.length - 1], want = C.STEP*tallAt(0), n = Math.max(2, Math.round(len/want) + 1);
    her.go = { line: line, far: far, len: len, s: 0, i: 0, step: len/(n - 1) }; her.ph = Math.round(her.ph);
  }
  function start(kind){
    const H = tallAt(0), D = deep(), at = k => B.x + B.w*k, edge = small ? 0.17 : 0.12;
    her.act = kind; her.since = 0; her.go = null; her.beats = C.STORY_BEATS[kind] || 1; her.nth++;
    if(kind !== 'lean') her.stand = her.nth % 2 ? 1 : -1;
    if(kind === 'enter') { her.x = at(1 - edge*0.6); her.zp = D*0.55; her.th = -1.2; her.here = 0; her.way = 1; walkTo([[at(0.86), D*0.5], [at(small ? 0.74 : 0.7), D*0.25]]); }
    if(kind === 'near') walkTo([[lerp(her.x, him.x, 0.55), D*0.42], [him.x + H*0.38, D*0.13]]);
    if(kind === 'round'){   // behind him, and round, her hand on his shoulder as she goes
      const dx = her.x - him.x, r0 = Math.hypot(dx, her.zp), a0 = Math.atan2(-her.zp, dx), pts = [];
      for(let i = 1; i <= 16; i++){ const a = a0 + (6.283 + (-0.35 - a0))*i/16, r = lerp(r0, H*C.CLOSE, smooth(clamp01(i/4))); pts.push([him.x + Math.cos(a)*r, -Math.sin(a)*r*0.92]); }
      walkTo(pts);
    }
    if(kind === 'cross') walkTo([[lerp(her.x, at(0.82), 0.35), D*0.62], [lerp(her.x, at(0.82), 0.7), D*0.62], [at(1 - edge*1.4), D*0.3]]);
    if(kind === 'leave'){ her.way = -1; const right = at(1 - edge*0.7); if(right - her.x > H*0.9) walkTo([[lerp(her.x, right, 0.35), D*0.5], [lerp(her.x, right, 0.7), D*0.55], [right, D*0.4]]); else walkTo([[her.x - H*0.4, D*0.62], [her.x - H*0.9, D*0.8], [her.x - H*1.35, D*0.86]]); }
    if(kind === 'hair') her.arm = her.th < 0 ? -1 : 1;
    if(kind === 'hold') her.arm = -her.arm;
  }
  function rest(){   // standing by him, her hand on his shoulder: before any song, and with Reduce Motion
    her.x = him.x + tallAt(0)*0.31; her.zp = deep()*0.1; her.act = 'lean'; her.go = null; her.walk = 0; her.stand = 1; her.touch = 1; her.w = 0; her.look = 0.05; her.nod = 0.06; her.tilt = 0.12; her.th = facing(him.x, 0, 0.75); her.live = 0;
  }
  function facing(x, z, us){ const dx = x - her.x, dz = z - her.zp, d = Math.hypot(dx, dz) || 1; return Math.atan2(dx, dz + d*us); }   // the way to a place, turned `us` towards us
  function stepFigure(dt, f, reduce, phase, S, beat, onBeat){
    const playing = phase === 'play' || phase === 'end', H = tallAt(0), D = deep();
    // is she here? She comes in as a song begins; part way through she walks away and is gone; for its last chorus she comes back
    const song = f.song, long = song && song.len >= C.STAY_S, at = song ? song.at/song.len : 0;
    if(!S.chorus) her.sung = -1; else if(her.sung < 0) her.sung = at;      // (how far into the song the chorus now sung began: she does not come in on the tail of one)
    if(!her.placed){ rest(); her.placed = true; }
    if(playing && !(S.gone > 0)){
      if(long && !her.left && at >= C.LEAVE_AT && at < C.BACK_AT - 0.08 && !S.chorus && her.here >= 1 && her.wait < 0){ her.left = true; her.leftAt = t; }
      if(her.left && !her.back && t - her.leftAt > C.AWAY_S && ((S.chorus && her.sung >= C.BACK_AT) || at >= C.BACK_BY)) her.back = true;
      if(her.left && !her.back && at < C.LEAVE_AT - 0.02) her.left = false;                    // (the song was taken back to before she left)
    }
    const want = (her.left && !her.back) || S.gone > 0 ? 0 : 1;
    if(reduce){
      rest(); her.way = 1; const to = S.gone > 0 ? 1 - S.gone : want; her.here = to > her.here ? Math.min(to, her.here + dt/3) : Math.max(to, her.here - dt/3);
    } else {
      her.live += ((playing ? 1 : 0) - her.live)*ease(dt, 0.25); if(!playing && her.live < 0.01) her.live = 0;   // (paused, the film holds: so does she)
      const q = dt*her.live; her.t += q;
      if(playing){
        if(her.wait >= 0){ her.way = -1; her.here = Math.max(0, her.here - dt/0.9); if(onBeat && --her.wait < 0){ start('enter'); her.next = 0; } }   // (from the picture before the song: she is wiped, and then walks in)
        else {
          her.since += q; if(onBeat) her.beats--;
          const done = her.go ? her.go.s >= her.go.len - 0.5 : her.beats <= 0;
          if(want === 0){ if(her.here > 0 && her.act !== 'leave' && onBeat && (S.gone > 0 || done)){ her.hang++; if(gift() || her.hang > (S.gone > 0 ? 7 : 14)){ start('leave'); her.hang = 0; } } if(her.act === 'leave' && her.go) her.here = Math.min(her.here, 1 - smooth(clamp01((her.go.s/her.go.len - 0.12)/0.8))); if(S.gone > 0) her.here = Math.min(her.here, 1 - smooth(clamp01((S.gone - 0.55)/0.4)));
            if(her.act === 'leave' && born.length && born[0].from === 'her') her.here = Math.min(her.here, 1 - 0.96*clamp01((one.drawn - 0.2)/one.n)); }   // (as her strokes go, there is less of her)
          else if(her.here <= 0 && (her.act === 'leave' || her.act === '')){ if(onBeat){ start('enter'); her.next = C.STORY.indexOf('near'); } }                    // (back: and straight to him)
          else if(her.act === 'leave'){ if(done) her.here = 0; }
          else if(done && onBeat){ start(C.STORY[her.next]); her.next++; if(her.next >= C.STORY.length) her.next = C.STORY.indexOf('near'); }
          if(her.act === 'enter' && her.go) her.here = Math.max(her.here, clamp01(her.go.s/her.go.len*1.25));
          if(her.act === 'enter' && done) her.here = 1;
        }
      }
      // her steps: one to a beat, a foot coming down on it
      const G = her.go, going = G && G.s < G.len - 0.5, was = [her.x, her.zp];
      if(onBeat && going) her.fix = Math.max(-0.3, Math.min(0.3, Math.round(her.ph) - her.ph));
      if(going){
        const turn = Math.abs(wrap(her.way0 - her.th)), m = Math.min(1, 0.45 + G.s/G.step*0.55, 0.4 + (G.len - G.s)/G.step*0.6)*(1 - 0.7*clamp01((turn - 0.35)/0.9)), dp = q/beat*(1 + (her.fix || 0)*1.4);
        her.ph += dp; her.step = G.step*m/her.tall; G.s = Math.min(G.len, G.s + dp*G.step*m); her.fix *= 1 - ease(q, beat*0.5);
        while(G.i < G.line.length - 2 && G.far[G.i + 1] < G.s) G.i++;
        const a = G.line[G.i], b = G.line[G.i + 1], k = clamp01((G.s - G.far[G.i])/((G.far[G.i + 1] - G.far[G.i]) || 1)); her.x = lerp(a[0], b[0], k); her.zp = lerp(a[1], b[1], k);
        const n = G.line[Math.min(G.line.length - 1, G.i + 5)]; if(Math.hypot(n[0] - her.x, n[1] - her.zp) > 2) her.way0 = Math.atan2(n[0] - her.x, n[1] - her.zp);
      }
      her.walk += ((going ? 1 : 0) - her.walk)*ease(q, going ? 0.22 : 0.3);
      if(q > 0){ const v = [(her.x - was[0])/q/H, (her.zp - was[1])/q/D], sp = Math.max(0.25, Math.hypot(v[0], v[1])); for(let i = 0; i < 2; i++) her.drag[i] += (v[i]/sp*her.walk - her.drag[i])*ease(q, 0.45); }
      // where she faces, and what she looks at: him, the words in the middle of the film, or nothing much, her own hair
      const A = her.act, back = A === 'leave' || A === 'cross' ? sstep(0.3, 0.42, G ? G.s/G.len : 1)*(1 - sstep(0.62, 0.74, G ? G.s/G.len : 1)) : 0;
      const face = going ? her.way0 : A === 'words' ? facing(B.x + B.w/2, -D, 0.9) : A === 'hair' ? facing(him.x, 0, 1.5) : facing(him.x, 0, A === 'lean' ? 0.75 : 0.6);
      const by = wrap(face - her.th)*ease(q, going ? 0.3 : 0.55), most = 2.3*q; her.th = wrap(her.th + Math.max(-most, Math.min(most, by)));
      let to = A === 'words' ? facing(B.x + B.w/2, -D, 0.25) : A === 'hair' ? her.th + 0.25*her.arm : A === 'round' || A === 'near' || A === 'enter' || A === 'lean' || A === 'hold' || A === 'listen' || back > 0.5 ? facing(him.x, 0, 0.2) : her.th;
      const rel = Math.max(-1.2, Math.min(1.2, wrap(to - her.th)));
      her.look += (rel - her.look)*ease(q, 0.6); her.nod += ((A === 'hair' ? 0.2 : A === 'words' ? -0.1 : A === 'lean' ? 0.1 : 0.04) - her.nod)*ease(q, 0.8); her.tilt += ((A === 'lean' ? 0.15*Math.sign(him.x - her.x) : A === 'hair' ? 0.16*her.arm : 0) - her.tilt)*ease(q, 0.9);
      // her arms
      const gap = Math.hypot(her.x - him.x, her.zp)/H, near = gap < C.CLOSE + 0.07, hand = (A === 'round' || A === 'lean') && near ? 1 : 0;
      her.touch += (hand - her.touch)*ease(q, hand ? 0.45 : 0.6);
      her.u = A === 'hair' ? clamp01(her.since/(C.STORY_BEATS.hair*beat*0.92)) : her.u;
      const does = A === 'hold' ? 1 : A === 'hair' ? sstep(0, 0.1, her.u)*(1 - sstep(0.88, 1, her.u)) : 0;
      if(does > 0 && her.kind !== A){ if(her.w < 0.03) her.kind = A; }
      her.w += ((her.kind === A ? does : 0) - her.w)*ease(q, 0.4);
    }
    her.gone = 1 - her.here; her.z = her.zp/D; her.y = floorAt(her.z); her.tall = tallAt(her.z);
    if(her.here <= 0) return;
    // her picture: again FIG_HZ times a second while there is anything to move
    const n = Math.floor(t*C.FIG_HZ), key = reduce ? 'still' : (her.live > 0 ? n : 0) + '|' + Math.round(her.here*90) + '|' + (her.live > 0 ? '' : Math.round(her.x));
    if(key !== fig.key){
      fig.key = key;
      const sh = Math.max(-1, Math.min(1, (her.x - him.x)/(him.tall*0.085))), hx = him.x + sh*him.tall*0.085 + Math.sin(him.ph*Math.PI/2)*0.02*him.tall, hy = him.y - him.tall*0.818, touching = her.touch > her.w;
      const a = her.th, side = Math.cos(a)*(hx - her.x) - Math.sin(a)*(-her.zp) > 0 ? 1 : -1; if(her.touch < 0.05) her.side = side;
      paintFigure({ th: her.th, walk: smooth(clamp01(her.walk)), ph: her.ph, step: her.step, stand: her.stand, t: her.t, look: her.look, nod: her.nod, tilt: her.tilt, does: touching ? 'touch' : her.kind, w: smooth(clamp01(touching ? her.touch : her.w)), u: her.u, side: touching ? her.side : her.arm,
                    hand: [(hx - her.x)/her.tall, (her.y - hy)/her.tall, -her.zp/her.tall*0.9], drag: her.drag, here: reduce ? 1 : her.here, way: her.way, boil: reduce ? 0 : 1 + n % 997 }); fig.x = her.x; fig.y = her.y; fig.tall = her.tall;   // (and she stands where she was drawn, until the next)
     
    }
  }
  function paintHer(ctx, reduce){
    if(her.here <= 0.005) return;
    const s = fig.tall/fig.q;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (reduce ? her.here : 1)*0.95;
    ctx.drawImage(fig.c, fig.x + FIG.X0*fig.tall, fig.y + FIG.Y0*fig.tall, fig.c.width*s, fig.c.height*s);
  }

  // ---- chalk ----
  let layHand = 0;
  function layOne(g, o, hw){
    const H = T[o.kind].hands; if(o.swell !== undefined) for(let k = C.ECHO; k > 0; k--){ const v = o.swell - k*C.ECHO_LAG; if(v > 0.02){ const E = geo(Object.assign({}, o, { swell: v })); trace(g, H[(layHand + k) % H.length], E.x, E.y, E.s, Math.cos(E.tilt), Math.sin(E.tilt), 99, hw*0.8); } }
    const G = geo(o); trace(g, H[layHand % H.length], G.x, G.y, G.s, Math.cos(G.tilt), Math.sin(G.tilt), o === one && born.length ? Math.floor(o.drawn + 1e-6) : o.drawn === undefined ? 99 : o.drawn, hw); }
  const depth = m => m.far < 0.45 ? 0 : m.far < 0.75 ? 1 : 2, FAR_WIDE = [0.68, 0.6, 0.52], FAR_LIT = [1, 0.88, 0.76];
  function layMany(g, which, hw){
    for(const m of many){
      if(depth(m) !== which) continue;
      const D = poseOf(m), H = D.hands[(layHand + m.i) % D.hands.length], N = H.lines.length, cs = Math.cos(m.tilt)*m.s, sn = Math.sin(m.tilt)*m.s, k = m.g, F = m.from, half = hw*lerp(manyMode === 'back' && one.near === 0 ? 0.26 : 1, FAR_WIDE[which], k);
      for(let i = 0; i < N; i++){
        const L = H.lines[i], n = L.length/2;
        for(let j = 0; j < n; j++){
          let x = L[j*2]*cs - L[j*2 + 1]*sn, y = L[j*2]*sn + L[j*2 + 1]*cs;
          if(k < 1){ const u = Math.min(GRAIN - 1.001, (i + j/(n - 1))/N*(GRAIN - 1)), a = Math.floor(u), v = u - a; x = lerp(lerp(F[a*2], F[a*2 + 2], v), x, k); y = lerp(lerp(F[a*2 + 1], F[a*2 + 3], v), y, k); }
          PB[j*2] = m.x + x; PB[j*2 + 1] = m.y + y;
        }
        lay(g, n, H.wide[i], 0, half);
      }
    }
  }
  // The light round the chalk: its lines, stroked wide and faint, then nearer and stronger, on a picture HALO_N
  // small. Shown large it has no edge anywhere. (How bright it is, the glow, is set where it is shown.)
  function paintHalo(){
    const g = halo.g, k = halo.k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, halo.c.width, halo.c.height);
    g.setTransform(k, 0, 0, k, -B.x*k, -B.y*k); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
    const rings = (a, layIt) => { if(a > 0.01) for(const H of HALO){ g.globalAlpha = Math.min(1, H[1]*a); g.lineWidth = U*H[0]; g.beginPath(); layIt(); g.stroke(); } };
    if(him.S){ g.globalAlpha = 0.085; g.lineWidth = U*0.03; g.beginPath(); outHim(g); g.stroke(); g.globalAlpha = 0.11; g.lineWidth = U*0.013; g.stroke(); }   // (his: round his outline only)
    if(old) rings(old.a, () => layOne(g, old, 0));
    if(bits) rings(0.7*(1 - bits.at), () => layBits(g, 0));
    rings(one.a, () => { layOne(g, one, 0); if(born.length) layBorn(g, 0, -1); });
    for(let d = 0; many.length && d < 3; d++) rings(FAR_LIT[d]*0.6, () => layMany(g, d, 0));   // (a small shape's lines stand close: less light each, or it clots)
  }
  const HERS = [0, 0.45].map(k => 'rgb(' + C.VIOLET.map(v => Math.round(lerp(v, 255, k))).join(',') + ')');   // a stroke of hers: violet as it leaves, then paler, then chalk
  function chalk(ctx, a, layIt){ ctx.globalAlpha = Math.min(1, a); ctx.beginPath(); layIt(); ctx.fill(); }

  // ---- a frame ----
  function beatS(f){   // a beat, in seconds, for the drawing's pace: the page's when it has one, never rushed
    let b = (f.beatMs || kickBeat || 857)/1000;
    if(!(b > 0.2)) b = 0.857;
    while(b < C.BEAT_S[0]) b *= 2;
    return Math.min(C.BEAT_S[1], b);
  }
  function step(dt, now, f, reduce){
    const phase = mind.step(dt, f), S = mind.S, beat = beatS(f), playing = phase === 'play' || phase === 'end';
    restBeat = beat;
    if(!one) begin(C.FIRST, 99);                                    // before any song: one finished drawing, resting on the film
    if(prev === 'rest' && playing){                                 // a song begins: its first drawing, and she is painted in
      shownAt = {}; shownFor = {}; songAt = t; foldedAt = -1e9; her.left = her.back = false; her.wait = 2; pulse.at = 0; pulse.from = now; pulse.sure = 0;
      if(reduce){ if(one.kind !== C.FIRST) begin(C.FIRST, 99); }
      else { begin(C.FIRST, undefined, 1, 'song'); turns = bare = 0; swellNext = true; bits = null; }
    }
    prev = phase;
    if(one.gone && phase === 'rest'){ begin(C.FIRST, 99); one.a = 0; one.fade = true; bits = null; }   // (the song over on a bare stage: its resting drawing comes up)
    // the kicks that came since the last frame, and the beat
    let big = false, kicked = false;
    for(const k of kicks){
      kicked = true; kickN++; lastKick = t;
      const r = k.ratio > 0 ? k.ratio : 1;
      if(kickN > 8 && r - usual > Math.max(usual*(C.BIG - 1), spread*C.BIG_SPREAD)) big = true;
      spread = kickN === 1 ? 0 : spread + (Math.abs(r - usual) - spread)*0.15;
      usual = kickN === 1 ? r : usual + (r - usual)*0.15;
      if(S.chorus && t - lastBurst > (C.CHORUS_BEATS - 0.5)*beat) big = true;   // (the beat that is CHORUS_BEATS after the last burst, not the one after it)
      if(!reduce && now - liftAt >= C.KICK_MIN_MS){ lift = 1; liftAt = now; }
      if(!reduce && now - pressAt >= C.TURN_MS){ press = 1; pressAt = now; }
    }
    kicks.length = 0;
    lift *= Math.exp(-dt/0.38); press *= Math.exp(-dt/0.2);
    const onBeat = playing && stepPulse(now, kicked, beat*1000, f.beatAt);
    // What an eye checks against an ear (a stroke, a fold, a new drawing) waits, where hits are being heard, one beat
    // for one: a beat that passed in silence is let go by.
    let cue = onBeat;
    if(onBeat){ if(!kicked && t - lastKick < 3.2*beat && !pulse.waited) { cue = false; pulse.waited = true; } else pulse.waited = false; }
    if(onBeat && S.chorus && t - lastKick > 4*beat && t - lastBurst > (C.CHORUS_BEATS - 0.5)*beat) big = true;   // (a song with no kicks to hear: its choruses still burst, on the beat)

    if(reduce){
      // a still picture: the drawing whole, and a new one by a slow fade when the song changes section
      if(many.length){ many.length = 0; manyMode = 'none'; }
      sweep = null; dust.length = 0; press = 0; bits = null; if(one.gone || one.swell !== undefined) begin(next(), 99);
      one.drawn = one.upTo = one.n;
      one.a = Math.min(1, one.a + dt/2);
      shownAt[one.kind] = t;
      if(phase === 'play' && S.chorus !== wasChorus && t - changedAt > C.CHANGE_S){ begin(next(), 99); one.a = 0; if(old) old.a = 1; }
      wasChorus = S.chorus;
      if(old){ old.a -= dt/2; if(old.a <= 0) old = null; }
    } else {
      if(born.length && one.drawn >= one.n) born = [];
      if(one.near !== undefined){ if(playing) one.sway += dt; if(one.drawn >= one.n && one.near < 1 && playing && manyMode === 'none') one.near = Math.min(1, one.near + dt/(C.NEAR_BEATS*beat)); }   // (made, it comes)
      if(one.fade && one.a < 1) one.a = Math.min(1, one.a + dt/1.8);
      if(bits){ bits.at += playing ? dt/C.CRUMBLE_S : 0; if(bits.at >= 1) bits = null; }
      if(one.gone){ if(S.chorus && bare > 1) bare = 1; if(cue && !bits && --bare <= 0){ if((swellNext || S.chorus) && t - lastSwell > 24*beat && phase === 'play') { swellNext = false; swellUp(); } else { swellNext = true; begin(next(), undefined, 0, 'song'); } } }
      else if(one.swell !== undefined && playing){ one.swell = Math.min(1, one.swell + dt/(C.SWELL_BEATS*beat)); if(one.swell >= 1 && cue) crumble(C.BARE_BEATS - 2); }
      const whole = one.drawn >= one.n && !(one.near < 1) && !one.gone && one.swell === undefined;
      if(whole && wholeAt > t) wholeAt = t;
      if(!one.gone) shownAt[one.kind] = t; if(phase === 'play' && !one.gone) shownFor[one.kind] = (shownFor[one.kind] || 0) + dt;
      // the hand: a stroke is begun on a beat (in a chorus two), and is done before the next
      if(cue && one.drawn < one.n && !one.gone && manyMode === 'none'){
        if(one.hold > 0) one.hold--;
        else if(one.drawn >= one.upTo - 1e-6){ const many = S.chorus && !(born.length && born[0].from === 'her') ? 2 : 1; one.upTo = Math.min(one.n, Math.round(one.drawn) + many); one.pace = many/(beat*C.STROKE); }
      }
      if(playing && one.drawn < one.upTo) one.drawn = Math.min(one.upTo, one.n, one.drawn + dt*one.pace);
      if(manyMode === 'none' && whole && phase === 'play'){
        one.rested += dt;
        if(cue && one.rested > (C.REST_BEATS - 0.5)*beat && !S.chorus){ if(turns++ % 2 === 0) begin(next(), undefined, 0, 'line'); else crumble(C.BARE_BEATS); }           // rested long enough: its line is made into the next drawing, by the song's feeling; or, every other time, it crumbles
      }
      const ready = !one.gone && (manyMode === 'out' || (manyMode === 'none' && whole && one.drawn >= one.n && t - wholeAt > (S.chorus ? 0 : C.SEEN_BEATS*beat) && t - foldedAt > C.AFTER_FOLD_BEATS*beat));
      if(big && phase === 'play' && ready && t - lastBurst > C.BURST_GAP_BEATS*beat) burst();
      if(manyMode === 'out' && (phase === 'rest' || (cue && (phase === 'end' || (t - manySince > C.HOLD_BEATS*beat && phase === 'play' && (S.calm || S.sinceChorus > C.HOLD_BEATS*beat)))))) fold();
      if(old){ old.a -= dt/(born.length ? C.RUB_S*2.2 : C.RUB_S)*old.from;   // (one being born of her, or of the song: the old one waits for it, so the film is never empty)
        if(old.a <= 0) old = null; }
      if(many.length) stepMany(dt);
      if(S.chorus && phase === 'play' && !sweep && t - lastSweep > (C.SWEEP_BEATS - 0.5)*beat && (kicked || (onBeat && t - lastKick > 2*beat))) newSweep(beat);
      if(sweep) stepSweep();
    }

    // light: the chalk's glow by the bass, the film's own slight flicker. Both calm.
    bassS += ((f.bass || 0) - bassS)*ease(dt, 0.6);
    bassUsual = bassUsual < 0 || !playing ? bassS : bassUsual + (bassS - bassUsual)*ease(dt, 12);     // (the song's usual bass: the glow swells and thins round it, whatever the song's loudness)
    const swell = playing ? clamp01(0.5 + (bassS - bassUsual)/Math.max(0.08, bassUsual)) : 0.5;
    if(reduce){ const want = C.GLOW[0] + C.GLOW[1]*0.5 + 0.2*(S.chorus ? 1 : 0); glow.v = Math.abs(want - glow.v) < 0.002 ? want : glow.v + (want - glow.v)*ease(dt, 2); light.v = 0.97; }   // (steady, and then exactly still)
    else {
      calm(glow, C.GLOW[0] + C.GLOW[1]*swell + C.GLOW[2]*lift, now, dt, 0.09);
      if(now >= lightNext){ lightAim = lerp(C.FILM[0], C.FILM[1], rnd()); lightNext = now + C.TURN_MS + rnd()*700; }
      calm(light, Math.min(1, lightAim + 0.015*lift), now, dt, 0.2);
    }
    // the film's own wear, FILM_HZ times a second: the grain moves, the gate weaves, dust, a hair, a scratch
    const tk = reduce ? 0 : Math.floor(t*C.FILM_HZ);
    if(tk !== tick){
      tick = tk;
      if(reduce){ gx = gy = weave = 0; specks.length = 0; scratch = null; }
      else {
        gx = Math.floor(rnd()*GRAIN_N); gy = Math.floor(rnd()*GRAIN_N); weave += ((rnd() - 0.5)*1.4 - weave)*0.4;
        specks.length = 0; const n = rnd() < 0.45 ? 0 : 1 + Math.floor(rnd()*3);
        for(let i = 0; i < n; i++) specks.push({ x: B.x + B.w*rnd(), y: B.y + B.h*rnd(), r: 0.35 + rnd()*rnd()*1.5, k: rnd() < 0.55 ? 0 : 255, o: rnd()*3, long: rnd() < 0.12 ? U*(0.012 + rnd()*0.02) : 0 });
        if(scratch && --scratch.left <= 0) scratch = null;
        if(!scratch && rnd() < 0.03) scratch = { x: B.x + B.w*(0.1 + rnd()*0.8), y: B.y + B.h*rnd()*0.3, len: B.h*(0.3 + rnd()*0.5), a: 0.05 + rnd()*0.06, left: 2 + Math.floor(rnd()*5) };
        else if(scratch) scratch.x += (rnd() - 0.5)*1.2;
      }
    }
    stepHim(dt, f, reduce, phase, beat, onBeat);
    stepFigure(dt, f, reduce, phase, S, beat, onBeat);
  }
  function paint(ctx, f, reduce){
    if(patFor !== ctx){ patFor = ctx; grainPat = ctx.createPattern(grainTile, 'repeat'); chalkPat = ctx.createPattern(chalkTile, 'repeat'); }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    // the film
    ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(B.x, B.y, B.w, B.h);
    ctx.globalAlpha = light.v; ctx.drawImage(plate, B.x, B.y - 1 + weave, B.w, B.h + 2);
    if(sweep) paintSweep(ctx);
    const gs = 1.15/fine;                                        // (the grain as fine as the screen shows, near enough)
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(B.x - gx*gs, B.y - gy*gs); ctx.scale(gs, gs); ctx.fillStyle = grainPat; ctx.fillRect(gx, gy, B.w/gs, B.h/gs); ctx.restore();
    // the chalk: its light, and then the chalk itself
    layHand = reduce ? 0 : Math.floor(t*C.BOIL_HZ);
    if(!reduce || halo.at !== -1 || one.a < 1 || old){ if(!small || manyMode === 'back' || one.swell < 0.2 || (halo.at++ & 1) === 0 || reduce) paintHalo(); if(reduce) halo.at = -1; else if(halo.at < 0) halo.at = 0; }   // (a phone paints it every second frame; Reduce Motion, only when the drawing changes)
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, glow.v*0.8); ctx.drawImage(halo.c, B.x, B.y, B.w, B.h);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = chalkPat;
    const half = lw/2*(1 + C.PRESS*press);
    if(old) chalk(ctx, old.a, () => layOne(ctx, old, half*(reduce ? 1 : 1 + 0.8*(1 - old.a/old.from))));
    const thin = half*(one.near === undefined ? 1 : lerp(0.26, 1, smooth(clamp01(one.near*1.15 - 0.15))));   // (far away, the chalk is finer)
    if(one.swell === undefined) chalk(ctx, one.a*0.98, () => layOne(ctx, one, thin));
    if(bits) chalk(ctx, 0.96*(1 - smooth(clamp01((bits.at - 0.55)/0.45))), () => layBits(ctx, half));
    if(born.length){
      if(born[0].from === 'her') for(let k = 0; k < 2; k++){ ctx.fillStyle = HERS[k]; chalk(ctx, 0.95, () => layBorn(ctx, her.tall*(0.0125 - 0.006*k), k)); }
      ctx.fillStyle = chalkPat; chalk(ctx, 0.98, () => layBorn(ctx, half, 2));
    }
    const tip = TIP.on && one.a > 0.5 && !reduce, tx = TIP.x, ty = TIP.y;
    for(let d = 0; many.length && d < 3; d++) chalk(ctx, FAR_LIT[d], () => layMany(ctx, d, half));
    if(tip){   // the chalk's tip, and a little dust falling from it
      const r = lw*4; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75; ctx.drawImage(tipGlow, tx - r, ty - r, r*2, r*2);
      if(t - dustAt > 0.06 && dust.length < 26){ dustAt = t; dust.push({ x: tx + (rnd() - 0.5)*lw*2, y: ty, vx: (rnd() - 0.5)*7, vy: 5 + rnd()*14, life: 1, r: 0.7 + rnd()*0.9 }); }
    }
    if(dust.length){
      const dt = f.dt || 0.016; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff';
      for(let i = dust.length - 1; i >= 0; i--){ const d = dust[i]; d.life -= dt*0.8; if(d.life <= 0){ dust.splice(i, 1); continue; } d.x += d.vx*dt; d.y += d.vy*dt; d.vy += 26*dt; ctx.globalAlpha = 0.6*d.life; ctx.fillRect(d.x, d.y, d.r, d.r); }
    }
    // the two of them, in front of the drawing: she behind him, or before him
    if(her.zp < 0) paintHer(ctx, reduce);
    paintHim(ctx, half);
    if(her.zp >= 0) paintHer(ctx, reduce);
    if(one.swell !== undefined && !one.gone){ ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = chalkPat; chalk(ctx, 0.96, () => layOne(ctx, one, half*lerp(0.55, 1, clamp01(one.swell*2.2)))); }   // (from his chest, so before him)
    // the film's wear, the tube's dark corners, and everything outside the glass
    ctx.globalCompositeOperation = 'source-over';
    for(const s of specks){
      ctx.globalAlpha = s.k ? 0.4 : 0.5;
      if(s.long){ ctx.strokeStyle = s.k ? '#fff' : '#000'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.quadraticCurveTo(s.x + Math.cos(s.o)*s.long, s.y + Math.sin(s.o)*s.long, s.x + Math.cos(s.o + 0.9)*s.long*1.5, s.y + Math.sin(s.o + 0.9)*s.long*1.5); ctx.stroke(); continue; }
      ctx.fillStyle = s.k ? '#fff' : '#000'; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r*0.7, s.o, 0, 6.3); ctx.fill();
    }
    if(scratch){ ctx.globalAlpha = scratch.a; ctx.fillStyle = '#fff'; ctx.fillRect(scratch.x, scratch.y, 0.6, scratch.len); }
    ctx.globalAlpha = 1; ctx.drawImage(vig, B.x, B.y, B.w, B.h);
    ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.rect(0, 0, w, h); roundInto(ctx, B.x, B.y, B.w, B.h, B.r); ctx.fill('evenodd');
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); roundInto(ctx, B.x - 0.5, B.y - 0.5, B.w + 1, B.h + 1, B.r); ctx.stroke();
    ctx.restore();
  }
  function frame(ctx, now, f){
    const dt = last === null ? 0 : Math.max(0, Math.min(0.1, (now - last)/1000)); last = now;
    if(f.w !== w || f.h !== h || !plate) resize(f);
    t += dt;
    step(dt, now, f, !!f.reduce);
    paint(ctx, f, !!f.reduce);
  }
  function kick(hit, beatMs){ kicks.push({ ratio: hit && hit.ratio }); if(beatMs > 0) kickBeat = beatMs; if(kicks.length > 8) kicks.shift(); }
  function fresh(){
    mind = createMind(); prev = 'rest'; one = old = null; born = []; many.length = 0; manyMode = 'none'; sweep = null; dust.length = 0; kicks.length = 0;
    usual = spread = kickN = 0; bassUsual = -1; wholeAt = foldedAt = -1e9; shownAt = {}; shownFor = {}; songAt = t; lastBurst = lastSweep = lastKick = changedAt = -1e9; bursts = folds = swells = crumbles = 0; bits = null; bare = turns = 0; swellNext = true; lastSwell = -1e9; lift = press = 0; wasChorus = false; pulse.at = pulse.sure = pulse.n = 0; pulse.kickAt = -1e9; halo.at = 0;
    Object.assign(her, { placed: false, here: 1, way: 1, gone: 0, live: 0, t: 0, wait: 2, left: false, back: false, leftAt: 0, sung: -1, hang: 0, act: 'lean', next: 0, nth: 0, beats: 0, since: 0, go: null, ph: 0, step: C.STEP, fix: 0, walk: 0, way0: 0, stand: 1, th: 0, look: 0, nod: 0, tilt: 0, kind: '', w: 0, u: 0, arm: 1, side: 1, touch: 1, drag: [0, 0] });
    Object.assign(him, { ph: 0, leg: -1, open: 0, key: '', v: 0, usual: -1, beats: 0, nth: 0, long: 0, dir: 1, sing: 1, back: 0, bow: 0.12, turn: 1, does: 'rest', hand: HAND.rest.slice() }); fig.key = '';
  }
  function leave(){
    plate = drop(plate); vig = drop(vig); grainTile = drop(grainTile); chalkTile = drop(chalkTile); tipGlow = drop(tipGlow);
    fig.c = drop(fig.c); fig.g = null; fig.key = ''; halo.c = drop(halo.c); halo.g = null; halo.at = 0; swept.c = drop(swept.c); swept.g = null;
    grainPat = chalkPat = patFor = null; w = h = 0; last = null; sweep = null; dust.length = 0;
  }
  function state(){
    const S = mind.S;
    return { phase: S.phase, chorus: S.chorus, calm: S.calm, kind: one ? one.kind : '', drawn: one ? one.drawn : 0, upTo: one ? one.upTo : 0, strokes: one ? one.n : 0, near: one && one.near !== undefined ? one.near : 1, born: born.length, bornOf: born.length ? born[0].from : '', letGo: born.filter(m => m.F).map(m => [m.fx, m.fy]), a: one ? one.a : 0, old: old ? old.kind : '', oldA: old ? old.a : 0,
             many: many.length, manyMode: manyMode, out: many.filter(m => m.u >= 1 && manyMode === 'out').length, far: many.map(m => m.far), sizes: many.map(m => m.size), places: many.map(m => [m.hx, m.hy]), spots: many.map(m => [m.x, m.y, m.g*m.s]), bent: many.map(m => m.g),
             at: one && B ? (G => [G.x, G.y, G.s/U])(geo(one)) : [0, 0, 0], gone: !!one && !!one.gone, bare: bare, swell: one && one.swell !== undefined && !one.gone ? one.swell : -1, swells: swells, crumbles: crumbles, bits: bits ? bits.list.length : 0,
             bursts: bursts, folds: folds, sweeps: sweep ? 1 : 0, glow: glow.v, press: press, light: light.v, size: S.size, heard: S.heard, feel: mind.feeling(), had: had(), beats: pulse.n, bands: [S.bass, S.voice, S.treble], usual: S.usual.slice(), marks: [S.lo, S.hi, S.sect, S.peak],
             her: { x: her.x, y: her.y, z: her.z, zp: her.zp, th: her.th, look: her.look, does: her.act, w: her.w, touch: her.touch, gone: her.gone, tall: her.tall, move: her.walk*her.live, ph: her.ph, step: her.step, walking: !!(her.go && her.go.s < her.go.len - 0.5) },
             him: { x: him.x, y: him.y, tall: him.tall, open: him.open, sing: him.sing, back: him.back, turn: him.turn, does: him.does },
             glass: B ? { x: B.x, y: B.y, w: B.w, h: B.h, r: B.r } : null, pictures: pictures() };
  }
  fresh();
  return { frame: frame, kick: kick, fresh: fresh, leave: leave, state: state, pose: P => { paintFigure(P); return fig.c; } };
}

const api = { create: create, createMind: createMind, glassFor: glassFor, shapes: shapes, calm: calm, KINDS: KINDS, C: C };
if(typeof module === 'object' && module.exports) module.exports = api;
else root.ChalkMemory = api;
})(typeof window === 'object' ? window : this);
