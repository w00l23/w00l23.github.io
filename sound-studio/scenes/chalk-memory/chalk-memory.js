// Chalk Memory 🖍️ — a Visual Style of Sound Studio.
// An old black-and-white film of an empty stage, seen through the rounded glass of an old television: grain,
// a slight flicker, dark corners. Over the film, white chalk drawings that glow, drawn by a hand that shakes a
// little. And ONE colour only: a soft violet figure in loose brush strokes, with no face, drifting slowly round
// the drawing. Everything is drawn here, with code: no picture, no video, no font, nothing from outside.
//
// What the song does:
//   a drawing draws itself, a stroke a beat. Which drawing is the song's feeling: tender is a heart, big and
//   bright is a star, heavy is a crow, quiet and airy is a dandelion (see feeling(), below);
//   a BIG beat (a kick well over the song's usual kick, or a chorus landing) and the one drawing bursts into
//   many: a heart into hearts, a crow into a flock, a star into stars, a dandelion into
//   its seeds. The many are small and far out; the middle stays open;
//   the song calms, and they fold back into the first shape;
//   in a chorus, big white brush sweeps cross behind the chalk;
//   the bass is the chalk's glow: it swells and thins with the bass (against the song's own usual bass), and a
//   kick lifts it for half a second;
//   the violet figure circles the drawing slowly, reaches out to it as she comes near and on a held note, and
//   in the song's last seconds her strokes leave one by one. She is back when a song begins again.
// CALM: no light here turns brighter or dimmer more than three times a second (TURN_MS: the chalk's glow and
// the film's own flicker both go through calm()). The many are few, small and slow.
// REDUCE MOTION: a still picture. One finished drawing, the figure standing beside it with her arm out; no
// drawing-on, no shake, no bursts, no sweeps, no drift, no flicker, the grain held still. A new drawing comes
// by a slow fade when the song changes section, and at the ending she fades gently.
//
// This file is the whole scene: it reads nothing of the page's. The page makes one (ChalkMemory.create(document))
// the first time the style is chosen, and each frame hands it the canvas and the frame as every scene is given
// it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h, phone, reduce, dpr, full    the screen; Reduce Motion; how fine the picture is
//   playing                          a song is playing, or the microphone is on
//   song { at, len }, player.ended   where the song is (none with the microphone: then there is no ending)
//   bass, voice, treble, level       the bands, settled: its loudness, and which of them leads
//   warm                             the page has heard enough of this song to read it
//   beatMs, beatAt                   the page's beat grid, when it has one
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
  BEAT_S: [0.6, 1.2],             // a stroke takes a beat: a faster song's beat is doubled until it is this long, and never longer
  REST_BEATS: 16,                 // a finished drawing rests this long before the next is begun
  RUB_S: 3.2,                     // what is left of a rubbed-out drawing fades over this long
  SMUDGE: 0.17,                   // how much of the one drawing is left while it is out as many
  BOIL_HZ: 5,                     // the line's shake: a new hand this many times a second
  LINE: 0.0042,                   // the chalk's width, as a share of the glass's short side (never under 1.7 px)
  // ---- one into many ----
  BURST: 8, MORE: 4,              // a first burst sends this many out; each big beat after, this many more...
  MOST: 24, MOST_SMALL: 16,       // ...up to this (a phone: SMALL)
  BURST_GAP_BEATS: 4,             // never two bursts nearer than this
  SEEN_BEATS: 4, AFTER_FOLD_BEATS: 8,   // a drawing is whole this long before it may burst; folded back, it rests this long before it may burst again (and then the next drawing may come)
  BIG: 1.25, BIG_SPREAD: 3.5,     // a big beat: a kick this many times the song's usual kick, and over it by this many times what its kicks usually differ by
  CHORUS_BEATS: 8,                // ...or any kick in a chorus, once this long has gone by without a burst (so a chorus landing is one)
  HOLD_BEATS: 8,                  // the many stay out at least this long
  FLY_S: 1.6, FOLD_S: 3,          // out to their places; back into the one
  // ---- the song ----
  LEARN_S: 25,                    // a song's first seconds: nothing is a chorus yet (the mind is learning the song's own loudness)
  SECTION_S: 2.5,                 // a passage's loudness: the loudness, settled over this long
  HIST_S: 240, MARKS: [0.2, 0.6], // the song as heard so far is kept this long; its two marks are the loudness it is under this share of the time
  CHORUS_IN: 0.35, CHORUS_MIN: 0.05, CHORUS_OUT: 0.5, DOWN_S: 2,   // a chorus is the song over its upper mark by this share of the gap between the marks, and by this share of the mark at least (a song all at one loudness has none); it is over when the song has been back down, this share of the way from the mark to where the chorus got to, for DOWN_S
  CHORUS_S: [6, 32], RISE_S: 8,   // a chorus is never shorter than the first (nor are two nearer than it) nor longer than the second; and the song has to have risen into it within RISE_S
  USUAL_S: 45, SWING: 0.16, HEAVY: 0.1,   // the song's usual mix of its three bands settles over this long; a band leads fully at half SWING over its usual share; the bass has taken over at HEAVY over its own
  MISSED: 0.6, MISSED_S: 60,      // a drawing not seen for MISSED_S is wanted this much more
  QUIET: 0.6, QUIET_HOLD_S: 1.6,  // calm: the loudness under this share of the song's own loud, for this long
  END_S: 18, END_MIN_S: 50,       // the ending: this much of the song is left (a shorter clip has no ending)
  SWEEP_BEATS: 8, SWEEPS: 2,      // a chorus: a white sweep this often, this many on the glass at most
  CHANGE_S: 20,                   // Reduce Motion: a new drawing no sooner than this after the last
  // ---- light ----
  TURN_MS: 340,                   // ← a light may change direction only this often: under three times a second
  KICK_MIN_MS: 700,               // a kick lifts the glow no more often than this
  GLOW: [0.55, 0.3, 0.42],        // the chalk's glow: at its least, what the bass adds (half of it at the song's usual bass, all of it well over), what a kick adds
  FILM: [0.94, 1],                // the film's own light flickers between these
  FILM_HZ: 12,                    // the grain, the dust and the gate's weave change this many times a second
  // ---- the figure ----
  ROUND_S: 48,                    // once round the drawing
  REST_AT: -0.95,                 // where on her round she stands when nothing plays (0: nearest, in the middle)
  TALL: [0.34, 0.45], TALL_SMALL: [0.38, 0.5],           // her height, far and near, as a share of the glass's short side
  ROUND: 0.36, ROUND_SMALL: 0.3,  // how far to each side she goes, as a share of the glass's width
  FLOOR: [0.8, 0.9], FLOOR_SMALL: [0.78, 0.86],        // where her feet are, far and near, down the glass
  FIG_HZ: 8,                      // she is painted again this many times a second (between, the same picture moves)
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
// ...and the hand's shake along it: two slow waves by the length drawn. Gives [x0, y0, x1, y1, ...].
function shaken(pts, R, shake){
  const out = new Float32Array(pts.length*2), a = R()*7, b = R()*7, f1 = 5 + R()*3, f2 = 13 + R()*5; let len = 0;
  for(let i = 0; i < pts.length; i++){
    if(i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    out[i*2] = pts[i][0] + (Math.sin(len*f1 + a) + 0.6*Math.sin(len*f2 + b))*shake;
    out[i*2 + 1] = pts[i][1] + (Math.cos(len*f1*1.1 + b) + 0.6*Math.sin(len*f2*1.2 + a))*shake;
  }
  return out;
}
// A drawing: its strokes (each { p: points, sharp }), in a box of about -1..1, made into `hands` versions of
// the same lines (the shake differs: stepping through them is the line's boil). `twice`: gone over a second time.
function drawing(def, o){
  const hands = [];
  for(let v = 0; v < o.hands; v++){
    const R = rng(o.seed*97 + v*13 + 1), lines = [], lens = [];
    for(let pass = 0; pass < (o.twice ? 2 : 1); pass++){
      const k = 1 + pass*0.04, ox = pass*0.03, oy = -pass*0.02;
      for(const s of def){
        const L = shaken(through(s.p.map(p => [p[0]*k + ox, p[1]*k + oy]), o.step, s.sharp), R, o.shake); let len = 0;
        for(let i = 2; i < L.length; i += 2) len += Math.hypot(L[i] - L[i - 2], L[i + 1] - L[i - 1]);
        lines.push(L); lens.push(len);
      }
    }
    hands.push({ lines: lines, lens: lens });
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
  const spark = [X([[0, -1], [0, 1]]), X([[-0.72, 0], [0.72, 0]])];
  const big = (def, seed, twice) => drawing(def, { seed: seed, step: 0.05, shake: 0.012, hands: 3, twice: twice });
  const little = (def, seed) => drawing(def, { seed: seed, step: 0.14, shake: 0.026, hands: 2 });
  const T = { heart: big(heart, 1, true), crow: big(crow, 2), star: big(star, 3), dandelion: big(dandelion, 4),
              heartS: little(heart, 11), starS: little(starOne, 12), spark: little(spark, 13), seed: little(seed, 14) };
  for(let i = 0; i < FLAPS; i++) T['bird' + i] = little(bird(-0.9 + 1.8*i/(FLAPS - 1)), 20 + i);
  return T;
}
const KINDS = ['heart', 'crow', 'star', 'dandelion'];

// A drawing's lines, laid into the path: at (x, y), sx by sy in size, turned (cs, sn), as far as `done`
// strokes (3.4: three strokes and four tenths of the fourth; the hand starts and stops each). Says where the chalk is.
const TIP = { on: false, x: 0, y: 0 };
function trace(ctx, H, x, y, sx, sy, cs, sn, done){
  const lines = H.lines; TIP.on = false;
  for(let i = 0; i < lines.length; i++){
    const part = done - i; if(part <= 0) break;
    const L = lines[i], n = L.length;
    let ax = L[0]*sx, ay = L[1]*sy;
    ctx.moveTo(x + ax*cs - ay*sn, y + ax*sn + ay*cs);
    if(part >= 1){ for(let k = 2; k < n; k += 2){ ax = L[k]*sx; ay = L[k + 1]*sy; ctx.lineTo(x + ax*cs - ay*sn, y + ax*sn + ay*cs); } continue; }
    let left = H.lens[i]*smooth(part), px = L[0], py = L[1];
    for(let k = 2; k < n; k += 2){
      const qx = L[k], qy = L[k + 1], d = Math.hypot(qx - px, qy - py);
      if(d >= left){ const u = d > 0 ? left/d : 0; px += (qx - px)*u; py += (qy - py)*u; k = n; }   // the chalk is here
      else { px = qx; py = qy; left -= d; }
      ax = px*sx; ay = py*sy; ctx.lineTo(x + ax*cs - ay*sn, y + ax*sn + ay*cs);
    }
    TIP.on = true; TIP.x = x + ax*cs - ay*sn; TIP.y = y + ax*sn + ay*cs;
  }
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
  // The song's feeling, as four leanings (each 0..1): which drawing suits it now.
  //   heart      the voice leads, at a verse's size (S.size about a half: the song at its usual loudness): tender
  //   star       big, and bright (the top end leads), and loud with it
  //   crow       heavy: the bass has taken over
  //   dandelion  gone quiet (against the song's own loud), and airy
  // A band leads when it is more of the sound than is usual IN THIS SONG (its share of the three bands now,
  // against its share over the song): 0.5 at its usual, 1 at SWING/2 over it. The crow asks for more: nothing
  // at the usual, all at HEAVY over it.
  function feeling(){
    const lead = i => clamp01(0.5 + ([S.bass, S.voice, S.treble][i] - S.usual[i])/C.SWING), v = lead(1), tr = lead(2), b = clamp01((S.bass - S.usual[0])/C.HEAVY);
    const big = S.size, loud = S.peak > 0.02 ? clamp01(S.loud/S.peak) : 0, quiet = clamp01((0.75 - loud)/0.5);
    return { heart: 0.5*v + 0.5*clamp01(1 - Math.abs(big - 0.5)*2), star: (0.35*tr + 0.65*big)*(0.4 + 0.6*loud), crow: b*(0.75 + 0.25*big), dandelion: 0.25*tr + 0.75*quiet };
  }
  // ...and the drawing it picks: the strongest leaning that is not the drawing already there (`not`). A
  // drawing not seen for a while is wanted a little more (`ago`: seconds since each was last on the film; up to
  // MISSED after MISSED_S), so in a song of one even feeling none is forgotten.
  function pick(not, ago){
    const F = feeling(); let best = null;
    for(const k of KINDS){ F[k] += C.MISSED*clamp01(((ago && ago[k]) || 0)/C.MISSED_S); if(k !== not && (best === null || F[k] > F[best])) best = k; }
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

// The figure's own space: her feet at 0,0, her head near -1, facing +x. Her picture holds this much of it.
const FIG = { X0: -0.66, Y0: -1.06, W: 1.32, H: 1.14 };
// Her body, down from the neck: [y, her back's x, her front's x]. A long coat, in at the waist, out to the hem.
const BODY = [[-0.838, -0.03, 0.03], [-0.812, -0.088, 0.082], [-0.74, -0.082, 0.086], [-0.62, -0.058, 0.06], [-0.5, -0.086, 0.08], [-0.3, -0.128, 0.1], [-0.1, -0.178, 0.124], [0.03, -0.215, 0.136]];

function create(doc){
  doc = doc || root.document;
  const T = shapes(), rnd = rng(20261222);
  let w = 0, h = 0, B = null, U = 0, small = false, lw = 2;
  // pictures made once (and again when the screen changes): given back on leaving
  let plate = null, vig = null, grainTile = null, chalkTile = null, tipGlow = null, ramp = null, grainPat = null, chalkPat = null, patFor = null;
  const fig = { c: null, g: null, soft: null, sg: null, q: 0, key: '', at: -1e9 };
  let last = null, t = 0, mind = createMind(), prev = 'rest';
  let one = null, old = null, many = [], manyMode = 'none', manySince = 0, lastBurst = -1e9, bursts = 0, folds = 0, changedAt = -1e9, wasChorus = false, wholeAt = -1e9, foldedAt = -1e9, shownAt = {}, songAt = 0, restBeat = 0.857;
  let sweeps = [], lastSweep = -1e9, kicks = [], usual = 0, spread = 0, kickN = 0, lastKick = -1e9, kickBeat = 0;
  const glow = { v: C.GLOW[0] + C.GLOW[1]*0.5, dir: 0, turnAt: -1e9 }, light = { v: 0.97, dir: 0, turnAt: -1e9 };
  let lift = 0, liftAt = -1e9, bassS = 0, bassUsual = -1, lightAim = 0.97, lightNext = 0, tick = -1, gx = 0, gy = 0, weave = 0, specks = [], scratch = null, dust = [], dustAt = 0;
  const her = { th: C.REST_AT, move: 0, reach: 0, gone: 0, x: 0, y: 0, z: 0, face: 1, tall: 0, held: 0 };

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
    for(let i = 0; i < N*N; i++){ const m = make((R() + R() + R())/3, R()); p[i*4] = p[i*4 + 1] = p[i*4 + 2] = m[0]; p[i*4 + 3] = m[1]; }
    g.putImageData(img, 0, 0);
    return c;
  }
  function bakeOnce(){
    grainTile = bakeTile(160, 3, v => [v > 0.5 ? 255 : 0, Math.min(255, Math.abs(v - 0.5)*2*255*0.17)]);       // the film's grain: light and dark specks
    chalkTile = bakeTile(96, 11, (v, r) => [255, r < 0.2 ? 40 : 150 + r*105]);                                   // chalk: white, with the dry gaps a stick leaves
    vig = canvas(96, 96);                                                                                        // the tube's dark corners
    let g = vig.getContext('2d'), rg = g.createRadialGradient(48, 48, 48*0.62, 48, 48, 48*1.5);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.62, 'rgba(0,0,0,0.36)'); rg.addColorStop(1, 'rgba(0,0,0,0.82)');
    g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
    tipGlow = canvas(32, 32);                                                                                    // the light at the chalk's tip
    g = tipGlow.getContext('2d'); rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.3, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 32, 32);
    ramp = canvas(1, 64);                                                                                        // her hem let go: nothing at the top, almost all at the bottom
    g = ramp.getContext('2d'); const lg = g.createLinearGradient(0, 0, 0, 64);
    lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.45, 'rgba(0,0,0,0.16)'); lg.addColorStop(0.8, 'rgba(0,0,0,0.62)'); lg.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = lg; g.fillRect(0, 0, 1, 64);
    grainPat = chalkPat = patFor = null;
  }
  function pictures(){ return [plate, vig, grainTile, chalkTile, tipGlow, ramp, fig.c, fig.soft].filter(Boolean).length; }
  function resize(f){
    w = f.w; h = f.h; small = !!f.phone || w < 600;
    B = glassFor(w, h); U = Math.min(B.w, B.h); lw = Math.max(1.7, U*C.LINE);
    plate = drop(plate); plate = bakePlate();
    if(!vig) bakeOnce();
    // her picture: for her nearest size, at the screen's own fineness (two at most), and never a huge one
    const tall = U*(small ? C.TALL_SMALL : C.TALL)[1], fine = Math.min(2, f.full || f.dpr || 1);
    fig.q = Math.min(tall*fine, Math.sqrt(1e6/(FIG.W*FIG.H)));
    fig.c = drop(fig.c); fig.soft = drop(fig.soft);
    fig.c = canvas(FIG.W*fig.q, FIG.H*fig.q); fig.g = fig.c.getContext('2d');
    fig.soft = canvas(fig.c.width/14, fig.c.height/14); fig.sg = fig.soft.getContext('2d');
    fig.key = '';
    sweeps.length = 0; dust.length = 0; specks.length = 0; scratch = null;
  }

  // ---- the one drawing, and the many ----
  function begin(kind, at){   // a new drawing: what is there is rubbed out, and this one draws itself
    if(one) old = { kind: one.kind, ax: one.ax, ay: one.ay, size: one.size, tilt: one.tilt, a: one.a*0.5, seed: one.seed };
    many.length = 0; manyMode = 'none';
    const P = small ? C.ONE_AT_SMALL : C.ONE_AT;
    one = { kind: kind, ax: P[0] + (rnd() - 0.5)*0.05, ay: P[1] + (rnd() - 0.5)*0.03, size: (small ? C.ONE_SIZE_SMALL : C.ONE_SIZE)*(kind === 'crow' ? 1.08 : 1),
            tilt: (rnd() - 0.5)*0.14, drawn: at === undefined ? 0 : at, a: 1, wait: 0, rested: 0, seed: Math.floor(rnd()*1000), n: T[kind].n };
    changedAt = t; wholeAt = at === undefined ? 1e9 : -1e9;
  }
  function ago(){ const A = {}; for(const k of KINDS) A[k] = t - (shownAt[k] === undefined ? songAt : shownAt[k]); return A; }   // how long since each drawing was on the film
  function smallKind(i){ const k = one.kind; return k === 'heart' ? 'heartS' : k === 'crow' ? 'bird' : k === 'star' ? (i % 3 === 2 ? 'spark' : 'starS') : 'seed'; }
  function burst(){   // one into many: they leave the drawing's middle for places far out, small ones farthest
    const most = small ? C.MOST_SMALL : C.MOST, add = Math.min(most - many.length, manyMode === 'out' ? C.MORE : C.BURST);
    lastBurst = t;
    if(add <= 0) return;
    if(manyMode !== 'out'){ manyMode = 'out'; manySince = t; }
    bursts++;
    for(let k = 0; k < add; k++){
      const i = many.length, far = Math.sqrt((i + 1.5)/(most + 1)), rad = lerp(0.4, 0.95, far) + (rnd() - 0.5)*0.06;
      let a = 0, hx = 0, hy = 0, free = -1;
      for(let tries = 0; tries < 6; tries++){   // of a few places round the drawing, the one farthest from the others
        const ta = i*2.39996 + rnd()*6.283, tx = Math.cos(ta)*rad*(small ? 0.42 : 0.45), ty = Math.sin(ta)*rad*(small ? 0.29 : 0.36) + (small ? 0.03 : -0.01); let d = 9;   // (all of it inside the glass)
        for(const m of many) d = Math.min(d, Math.hypot((m.hx - tx)*B.w, (m.hy - ty)*B.h)/U);
        if(d > free){ free = d; a = ta; hx = tx; hy = ty; }
      }
      many.push({ kind: smallKind(i), i: i, far: far, hx: hx, hy: hy,                                 // its place, as shares of the glass from the drawing's middle
                  cx: Math.cos(a + 1.1)*rad*0.3, cy: Math.sin(a + 1.1)*rad*0.3,                       // the bend of its way there
                  size: lerp(0.056, 0.028, far)*(0.85 + rnd()*0.35), ph: rnd()*6.283, turn: Math.cos(a)*0.4 + (rnd() - 0.5)*0.25,
                  u: 0, back: 0, wait: k*0.05, x: 0, y: 0, s: 0, done: 0, tilt: 0, flap: 0 });
    }
  }
  function fold(){   // back into the one: it draws itself again as they arrive
    if(manyMode !== 'out') return;
    manyMode = 'back'; manySince = t; folds++;
    for(const m of many){ m.back = 0; m.wait = m.i*0.045; }
    one.drawn = 0; one.a = 1; one.wait = 0;
    old = { kind: one.kind, ax: one.ax, ay: one.ay, size: one.size, tilt: one.tilt, a: C.SMUDGE, seed: one.seed };
  }
  function stepMany(dt, reduce){
    const ox = B.x + B.w*one.ax, oy = B.y + B.h*one.ay; let home = true;
    for(const m of many){
      if(m.wait > 0){ m.wait -= dt; home = false; if(manyMode === 'out') { m.s = 0; continue; } }
      if(manyMode === 'out') m.u = Math.min(1, m.u + dt/C.FLY_S);
      else if(m.wait <= 0) m.back = Math.min(1, m.back + dt/(C.FOLD_S*0.8));
      const e = manyMode === 'out' ? 1 - Math.pow(1 - m.u, 3) : 1 - smooth(m.back), k = 1 - e;
      if(manyMode !== 'out' && m.back < 1) home = false;
      const n = T[m.kind === 'bird' ? 'bird0' : m.kind].n;
      // along a bent way between the drawing's middle and its place
      const px = 2*k*e*m.cx + e*e*m.hx, py = 2*k*e*m.cy + e*e*m.hy;
      const fly = m.kind === 'bird' ? 2.4 : m.kind === 'seed' ? 1.6 : 1, amp = U*0.012*fly*e;
      m.x = ox + px*B.w + Math.sin(t*0.31*fly + m.ph)*amp;
      m.y = oy + py*B.h + Math.cos(t*0.27*fly + m.ph*1.7)*amp*0.8;
      m.s = U*m.size*(0.35 + 0.65*e);
      m.x = Math.max(B.x + m.s, Math.min(B.x + B.w - m.s, m.x)); m.y = Math.max(B.y + m.s, Math.min(B.y + B.h - m.s, m.y));   // (never over the glass's edge, on the way either)
      m.done = manyMode === 'out' ? Math.min(n, m.u*2.2*n) : n*clamp01(e*1.7);
      m.tilt = m.turn*e + (m.kind === 'starS' || m.kind === 'spark' ? t*0.12*(m.i % 2 ? 1 : -1) : m.kind === 'seed' ? Math.sin(t*0.5 + m.ph)*0.25 : Math.sin(t*0.4 + m.ph)*0.08);
      m.flap = Math.sin(t*(3.2 + (m.i % 5)*0.3) + m.ph);
      if(m.kind === 'heartS') m.s *= 1 + 0.05*lift;
    }
    if(manyMode === 'back' && home){ many.length = 0; manyMode = 'none'; foldedAt = t; one.rested = Math.max(0, C.REST_BEATS - C.AFTER_FOLD_BEATS)*restBeat; }   // (back in one: after a short rest the next drawing may come)
  }

  // ---- a chorus's white sweeps: a broad dry brush across the glass, behind the chalk ----
  const WAYS = [[[-0.06, 0.72], [0.25, 0.2], [0.7, 0.1], [1.06, 0.36]], [[-0.06, 0.24], [0.3, 0.52], [0.62, 0.12], [1.06, 0.3]], [[-0.06, 0.5], [0.3, 0.88], [0.72, 0.8], [1.06, 0.46]]];
  function sweep(beat){
    const way = WAYS[Math.floor(rnd()*WAYS.length)], flip = rnd() < 0.5, N = 28, n = small ? 30 : 42, width = U*(0.11 + rnd()*0.05);
    const P = way.map(p => [B.x + B.w*(flip ? 1 - p[0] : p[0]), B.y + B.h*p[1]]), mid = [];
    for(let i = 0; i < N; i++){ const k = i/(N - 1), m = 1 - k; mid.push([m*m*m*P[0][0] + 3*m*m*k*P[1][0] + 3*m*k*k*P[2][0] + k*k*k*P[3][0], m*m*m*P[0][1] + 3*m*m*k*P[1][1] + 3*m*k*k*P[2][1] + k*k*k*P[3][1]]); }
    const hairs = [];
    for(let b = 0; b < n; b++){
      const off = (b/(n - 1) - 0.5)*width, pts = new Float32Array(N*2), wob = rnd()*7;
      for(let i = 0; i < N; i++){
        const p = mid[i], a = mid[Math.max(0, i - 1)], c = mid[Math.min(N - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, o = off + Math.sin(i*0.5 + wob)*U*0.0012;
        pts[i*2] = p[0] - dy/d*o; pts[i*2 + 1] = p[1] + dx/d*o;
      }
      const from = Math.floor(rnd()*N*0.12), to = N - Math.floor(rnd()*N*0.36);
      hairs.push({ pts: pts, from: from, to: to, a: 0.028 + rnd()*0.055, hair: U*0.009*(0.7 + rnd()*0.9), gap: rnd() < 0.3 ? from + Math.floor(rnd()*(to - from)) : -1 });
    }
    const body = new Float32Array(N*2); for(let i = 0; i < N; i++){ body[i*2] = mid[i][0]; body[i*2 + 1] = mid[i][1]; }
    sweeps.push({ hairs: hairs, body: body, n: N, width: width, born: t, draw: Math.max(0.9, beat*1.5), hold: beat*2, fade: beat*3 });
    lastSweep = t;
  }
  function paintSweeps(ctx){
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for(let s = sweeps.length - 1; s >= 0; s--){
      const W = sweeps[s], age = t - W.born, done = smooth(clamp01(age/W.draw)), a = age < W.draw + W.hold ? 1 : 1 - (age - W.draw - W.hold)/W.fade;
      if(a <= 0){ sweeps.splice(s, 1); continue; }
      const upTo = Math.floor(2 + (W.n - 6)*done);                    // the paint under the bristles: thin, and short of both ends
      ctx.lineCap = 'butt';
      for(let b = 0; b < 2; b++){
        ctx.globalAlpha = (b ? 0.034 : 0.024)*a; ctx.lineWidth = W.width*(b ? 0.56 : 0.86); ctx.beginPath(); ctx.moveTo(W.body[4], W.body[5]);
        for(let i = 3; i < upTo; i++) ctx.lineTo(W.body[i*2], W.body[i*2 + 1]);
        if(upTo > 3) ctx.stroke();
      }
      ctx.lineCap = 'round';
      for(const H of W.hairs){
        const end = H.from + (H.to - H.from)*done; if(end - H.from < 1) continue;
        ctx.globalAlpha = H.a*a; ctx.lineWidth = H.hair; ctx.beginPath(); let pen = false;
        for(let i = H.from; i < end; i++){
          if(H.gap >= 0 && i >= H.gap && i < H.gap + 2){ pen = false; continue; }   // a dry gap
          if(pen) ctx.lineTo(H.pts[i*2], H.pts[i*2 + 1]); else { ctx.moveTo(H.pts[i*2], H.pts[i*2 + 1]); pen = true; }
        }
        ctx.stroke();
      }
    }
  }

  // ---- the figure: one colour, loose brush strokes, no face ----
  const TONES = [0.9, 0.97, 1.04, 1.11].map(k => 'rgb(' + C.VIOLET.map(v => Math.min(255, Math.round(v*k))).join(',') + ')');   // the one colour, a little lighter and darker: paint, not a flat fill
  const INK = 'rgb(' + C.VIOLET.join(',') + ')';
  // a brush stroke: a bundle of bristles along a line. Each bristle has its own weight and dry ends, and now and then a gap.
  function brush(g, pts, width, alpha, seed, dry, taper){
    const R = rng(seed), line = through(pts, 0.02), L = line.length, hair = 0.0075, n = Math.max(4, Math.round(width/(hair*0.62)));
    for(let b = 0; b < n; b++){
      const off = (b/(n - 1) - 0.5)*width, a0 = Math.floor(R()*L*0.14), a1 = L - Math.floor(R()*L*dry);
      g.strokeStyle = TONES[Math.floor(R()*TONES.length)]; g.globalAlpha = alpha*(0.35 + R()*0.65); g.lineWidth = hair*(0.7 + R()*0.9);
      const gap = R() < 0.3 ? a0 + Math.floor(R()*(a1 - a0)) : -1, gapN = L*0.07;
      g.beginPath(); let pen = false;
      for(let i = a0; i < a1; i++){
        if(gap >= 0 && i >= gap && i < gap + gapN){ pen = false; continue; }
        const p = line[i], q = line[Math.min(L - 1, i + 1)], r = line[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1;
        const o = off*(taper ? Math.sin(Math.PI*clamp01(i/(L - 1)))*0.55 + 0.45 : 1), x = p[0] - dy/d*o, y = p[1] + dx/d*o;
        if(pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = true; }
      }
      g.stroke();
    }
  }
  // Her picture, painted for a pose: `reach` 0..1 (the near arm), `sway` (the hem and the scarf, as she drifts),
  // `trail` 0..1 (how far they stream behind her), `gone` 0..1 (the ending: the strokes that have left).
  function paintFigure(reach, sway, trail, gone){
    const g = fig.g, q = fig.q;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, fig.c.width, fig.c.height);
    g.setTransform(q, 0, 0, q, -FIG.X0*q, -FIG.Y0*q);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const here = rank => gone < rank, body = Math.pow(1 - gone, 1.5), wave = k => Math.sin(sway + k)*0.012;
    const back = i => BODY[i][1] - (i > 4 ? (i - 4)*(0.012 + 0.036*trail) : 0) + (i > 3 ? wave(i*0.9)*(i - 3) : 0), front = i => BODY[i][2] + (i > 4 ? wave(i*0.9 + 1)*(i - 4)*0.6 : 0);
    // under the strokes: her shape, flat and thin, so she is a body and not a bundle of strings
    const edge = [];
    for(let i = 0; i < BODY.length; i++) edge.push([front(i), BODY[i][0]]);
    for(let i = BODY.length - 1; i >= 0; i--) edge.push([back(i), BODY[i][0]]);
    edge.push(edge[0]);
    g.fillStyle = INK; g.globalAlpha = 0.5*body;
    g.beginPath(); const E = through(edge, 0.03); g.moveTo(E[0][0], E[0][1]); for(let i = 1; i < E.length; i++) g.lineTo(E[i][0], E[i][1]); g.fill();
    g.fillRect(-0.016, -0.875, 0.034, 0.05);                                                 // her neck
    g.globalAlpha = 0.82*Math.pow(1 - gone, 0.6);
    g.beginPath(); g.ellipse(0.008, -0.918, 0.046, 0.055, 0, 0, 6.3); g.fill();              // her head: one plain shape. No face
    g.beginPath(); g.ellipse(-0.052, -0.95, 0.027, 0.025, -0.5, 0, 6.3); g.fill();           // her hair, gathered up behind
    // the coat's strokes, from the shoulders down to the hem and a little past it
    for(let i = 0; i < 9; i++){
      const k = i/8, rank = 0.5 + 0.34*(1 - Math.abs(k - 0.5)*2);
      if(!here(rank)) continue;
      const P = [];
      for(const j of [1, 3, 5, 6, 7]) P.push([lerp(back(j), front(j), 0.08 + 0.84*k), BODY[j][0] + (j === 1 ? 0.012 + Math.abs(k - 0.5)*0.03 : j === 7 ? -0.05 + ((i*37) % 10)*0.008 : 0)]);
      brush(g, P, 0.06, 0.6, 40 + i, 0.24, true);
    }
    for(let i = 0; i < 6; i++){   // the hem let go: wisps trailing behind her
      if(!here(0.1 + i*0.04)) continue;
      const k = (i + 0.5)/6, x = lerp(back(6), front(6), k*0.7), tx = 0.05 + 0.09*trail + (i % 3)*0.02;
      brush(g, [[x, -0.15 + (i % 2)*0.03], [x - tx*0.5 + wave(i), -0.07], [x - tx + wave(i + 2)*2, 0.0 + (i % 3)*0.01]], 0.028, 0.36, 80 + i, 0.5, true);
    }
    if(here(0.86)){ brush(g, [[0.0, -0.832], [0.065, -0.818], [0.112, -0.778]], 0.05, 0.62, 120, 0.1, true); brush(g, [[0.0, -0.832], [-0.07, -0.818], [-0.116, -0.778]], 0.05, 0.62, 121, 0.1, true); }   // her shoulders
    if(here(0.4)){   // her scarf: a thin ribbon from her neck, down her back. As she goes it lifts a little behind her and sways (never out level: there it reads as an arm)
      const P = [[0.02, -0.842]], hang = [[-0.085, -0.815], [-0.125, -0.74], [-0.138, -0.65], [-0.13, -0.56], [-0.14, -0.48]], out = [[-0.1, -0.835], [-0.21, -0.81], [-0.32, -0.825], [-0.43, -0.8], [-0.54, -0.815]], k = 0.3*trail;
      for(let i = 0; i < 5; i++) P.push([lerp(hang[i][0], out[i][0], k) + Math.sin(sway*1.2 - i*1.5)*0.006*(i + 1)*trail, lerp(hang[i][1], out[i][1], k)]);
      brush(g, P, 0.02, 0.5, 170, 0.3, true);
    }
    if(here(0.46)) brush(g, [[-0.092, -0.78], [-0.1, -0.63], [-0.088 + wave(5)*0.5, -0.5]], 0.03, 0.4, 180, 0.2, true);             // the far arm, in her coat
    if(here(0.58)){                                                                                                                // the near arm: at rest, or reaching
      const hx = lerp(0.118, 0.4, reach), hy = lerp(-0.49, -0.76, reach), ex = lerp(0.112, 0.235, reach), ey = lerp(-0.645, -0.705, reach);
      const dx = hx - ex, dy = hy - ey, d = Math.hypot(dx, dy) || 1;
      g.strokeStyle = INK; g.globalAlpha = 0.42*body; g.lineWidth = 0.028; g.beginPath(); g.moveTo(0.086, -0.785); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
      brush(g, [[0.094, -0.786], [ex, ey], [hx, hy]], 0.034, 0.66, 190, 0.12, false);
      brush(g, [[hx - dx/d*0.01, hy - dy/d*0.01], [hx + dx/d*0.045 + 0.012*reach, hy + dy/d*0.045 - 0.012*reach]], 0.022, 0.6, 195, 0.3, true);   // her hand: a dab, the way her arm goes
    }
    // the hem melts away downward
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
    g.drawImage(ramp, FIG.X0, -0.36, FIG.W, 0.39);
    g.fillStyle = '#000'; g.fillRect(FIG.X0, 0.028, FIG.W, 0.1);
    g.globalCompositeOperation = 'source-over';
    // her soft edge: the same picture, small, drawn under her
    fig.sg.setTransform(1, 0, 0, 1, 0, 0); fig.sg.globalCompositeOperation = 'copy'; fig.sg.drawImage(fig.c, 0, 0, fig.soft.width, fig.soft.height); fig.sg.globalCompositeOperation = 'source-over';
  }
  function stepFigure(dt, f, reduce, phase, S){
    const moving = !reduce && (phase === 'play' || phase === 'end');
    her.move += ((moving ? 1 : 0) - her.move)*ease(dt, 1.2);
    if(!moving && her.move < 0.01) her.move = 0;                 // (she comes to rest, and then is still)
    if(reduce) her.th = C.REST_AT; else her.th += dt*Math.PI*2/C.ROUND_S*her.move;
    const near = (Math.cos(her.th) + 1)/2, tallR = small ? C.TALL_SMALL : C.TALL, floor = small ? C.FLOOR_SMALL : C.FLOOR;
    her.z = Math.cos(her.th);
    her.x = B.x + B.w*(0.5 + (small ? C.ROUND_SMALL : C.ROUND)*Math.sin(her.th));
    her.y = B.y + B.h*lerp(floor[0], floor[1], near);
    her.tall = U*lerp(tallR[0], tallR[1], near);
    // she faces the way she goes: left to right on the near side, back again on the far side. At either end she turns
    const turn = Math.max(-1, Math.min(1, Math.cos(her.th)/0.22));
    her.face = (turn < 0 ? -1 : 1)*Math.max(0.45, Math.abs(turn));
    // she reaches out when the drawing is ahead of her, and further on a held note
    const ahead = (0.5 - (her.x - B.x)/B.w)/(small ? C.ROUND_SMALL : C.ROUND)*(her.face < 0 ? -1 : 1);
    her.held += (sstep(0.3, 0.6, f.voice || 0) - her.held)*ease(dt, 0.8);
    const want = reduce ? 0.85 : sstep(0.08, 0.34, ahead)*(1 - sstep(0.86, 1.0, ahead))*(0.6 + 0.4*her.held);
    her.reach = reduce ? want : her.reach + (want - her.reach)*ease(dt, 1.2);
    her.gone += (S.gone - her.gone)*ease(dt, S.gone > her.gone ? 0.6 : 1.5);
    if(her.gone < 0.002 && S.gone === 0) her.gone = 0;
    // her picture: again when her pose has moved, and no more often than FIG_HZ
    const sway = reduce ? 0 : t*1.1, trail = reduce ? 0 : her.move, lost = reduce ? 0 : her.gone;
    const key = Math.round(her.reach*24) + '|' + (reduce ? 0 : Math.floor(t*C.FIG_HZ)) + '|' + Math.round(lost*40) + '|' + Math.round(trail*8);
    if(key !== fig.key){ fig.key = key; paintFigure(her.reach, sway, trail, lost); }
  }
  function paintHer(ctx, reduce){
    const a = (reduce ? 1 - her.gone : 1)*lerp(0.66, 0.92, (her.z + 1)/2);
    if(a <= 0.01 || (!reduce && her.gone >= 0.995)) return;
    const s = her.tall/fig.q;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(her.x, her.y); ctx.scale(her.face*s, s);
    ctx.globalAlpha = a*0.55; ctx.drawImage(fig.soft, FIG.X0*fig.q, FIG.Y0*fig.q, fig.c.width, fig.c.height);
    ctx.globalAlpha = a; ctx.drawImage(fig.c, FIG.X0*fig.q, FIG.Y0*fig.q);
    ctx.restore();
  }

  // ---- chalk ----
  // What is in the path is stroked a few times: its light, from wide and faint to near (HALO: each a width, in
  // chalk widths, and how strong), and then the chalk itself.
  const HALO = [[11, 0.02], [7, 0.034], [4.2, 0.055], [2.4, 0.09]];
  let layWhat = null, layBucket = 0, layHand = 0;
  function layOne(ctx){ const o = layWhat, s = U*o.size; trace(ctx, T[o.kind].hands[layHand % T[o.kind].hands.length], B.x + B.w*o.ax, B.y + B.h*o.ay, s, s, Math.cos(o.tilt), Math.sin(o.tilt), o.drawn === undefined ? 99 : o.drawn); }
  function layMany(ctx, reduce){
    for(const m of many){
      if(m.s <= 0 || m.done <= 0 || (m.far < 0.45 ? 0 : m.far < 0.75 ? 1 : 2) !== layBucket) continue;
      const D = T[m.kind === 'bird' ? 'bird' + Math.max(0, Math.min(FLAPS - 1, Math.round((m.flap + 1)/2*(FLAPS - 1)))) : m.kind];
      trace(ctx, D.hands[(layHand + m.i) % D.hands.length], m.x, m.y, m.s, m.s, Math.cos(m.tilt), Math.sin(m.tilt), m.done);
    }
  }
  function chalk(ctx, lay, width, lit, reduce){
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#fff';
    for(const H of HALO){ ctx.globalAlpha = H[1]*lit*glow.v; ctx.lineWidth = width*H[0]; ctx.beginPath(); lay(ctx, reduce); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = chalkPat;
    ctx.globalAlpha = Math.min(1, 0.95*lit); ctx.lineWidth = width; ctx.beginPath(); lay(ctx, reduce); ctx.stroke();
  }

  // ---- a frame ----
  function beatS(f){   // a beat, in seconds, for the drawing's pace: the page's when it has one, never rushed
    let b = (kickBeat || f.beatMs || 857)/1000;
    if(!(b > 0.2)) b = 0.857;
    while(b < C.BEAT_S[0]) b *= 2;
    return Math.min(C.BEAT_S[1], b);
  }
  function step(dt, now, f, reduce){
    const phase = mind.step(dt, f), S = mind.S, beat = beatS(f), playing = phase === 'play' || phase === 'end';
    if(!one) begin(C.FIRST, 99);                                    // before any song: one finished drawing, resting on the film
    restBeat = beat;
    if(prev === 'rest' && playing){                                 // a song begins: its first drawing
      shownAt = {}; songAt = t; foldedAt = -1e9;
      if(reduce){ if(one.kind !== C.FIRST) begin(C.FIRST, 99); }
      else { begin(C.FIRST); if(f.beatMs > 0 && f.beatAt > 0) one.wait = (f.beatMs - (((now - f.beatAt) % f.beatMs) + f.beatMs) % f.beatMs)/1000; }   // (its first stroke starts on a beat)
    }
    prev = phase;
    // the beats that came since the last frame
    let big = false, kicked = false;
    for(const k of kicks){
      kicked = true; kickN++; lastKick = t;
      const r = k.ratio > 0 ? k.ratio : 1;
      if(kickN > 8 && r - usual > Math.max(usual*(C.BIG - 1), spread*C.BIG_SPREAD)) big = true;
      spread = kickN === 1 ? 0 : spread + (Math.abs(r - usual) - spread)*0.15;
      usual = kickN === 1 ? r : usual + (r - usual)*0.15;
      if(S.chorus && t - lastBurst > (C.CHORUS_BEATS - 0.5)*beat) big = true;   // (the beat that is CHORUS_BEATS after the last burst, not the one after it)
      if(!reduce && now - liftAt >= C.KICK_MIN_MS){ lift = 1; liftAt = now; }
    }
    kicks.length = 0;
    lift *= Math.exp(-dt/0.38);

    if(reduce){
      // a still picture: the drawing whole, and a new one by a slow fade when the song changes section
      if(many.length){ many.length = 0; manyMode = 'none'; }
      sweeps.length = 0; dust.length = 0;
      one.drawn = one.n; one.wait = 0;
      one.a = Math.min(1, one.a + dt/2);
      shownAt[one.kind] = t;
      if(phase === 'play' && S.chorus !== wasChorus && t - changedAt > C.CHANGE_S){ begin(mind.pick(one.kind, ago()), 99); one.a = 0; if(old) old.a = 1; }
      wasChorus = S.chorus;
      if(old){ old.a -= dt/2; if(old.a <= 0) old = null; }
    } else {
      const whole = one.drawn >= one.n;
      if(whole && wholeAt > t) wholeAt = t;
      shownAt[one.kind] = t;
      if(playing && one.wait > 0) one.wait -= dt;
      else if(playing && !whole) one.drawn = Math.min(one.n, one.drawn + dt/(manyMode === 'back' ? C.FOLD_S/one.n : S.chorus ? beat/3 : beat));   // (a chorus come in on a drawing half done: the hand hurries, three strokes a beat)
      if(manyMode === 'none' && whole && phase === 'play'){
        one.rested += dt;
        if(one.rested > C.REST_BEATS*beat && !S.chorus) begin(mind.pick(one.kind, ago()));           // rested long enough: the next drawing, by the song's feeling
      }
      const ready = manyMode === 'out' || (manyMode === 'none' && whole && one.drawn >= one.n && t - wholeAt > (S.chorus ? 0 : C.SEEN_BEATS*beat) && t - foldedAt > C.AFTER_FOLD_BEATS*beat);
      if(big && phase === 'play' && ready && t - lastBurst > C.BURST_GAP_BEATS*beat) burst();
      if(manyMode === 'out' && (phase === 'end' || phase === 'rest' || (t - manySince > C.HOLD_BEATS*beat && phase === 'play' && (S.calm || S.sinceChorus > C.HOLD_BEATS*beat)))) fold();
      // the one drawing is only a trace of itself while it is out as many
      const aim = manyMode === 'out' ? C.SMUDGE : 1;
      one.a += (aim - one.a)*ease(dt, aim < one.a ? 0.25 : 0.5);
      if(old){ old.a -= dt/C.RUB_S*0.5; if(old.a <= 0) old = null; }
      if(many.length) stepMany(dt, reduce);
      if(S.chorus && phase === 'play' && sweeps.length < C.SWEEPS && t - lastSweep > C.SWEEP_BEATS*beat && (kicked || t - lastKick > 2*beat)) sweep(beat);
    }

    // light: the chalk's glow by the bass, the film's own slight flicker. Both calm.
    bassS += ((f.bass || 0) - bassS)*ease(dt, 0.6);
    bassUsual = bassUsual < 0 || !playing ? bassS : bassUsual + (bassS - bassUsual)*ease(dt, 12);     // (the song's usual bass: the glow swells and thins round it, whatever the song's loudness)
    const swell = playing ? clamp01(0.5 + (bassS - bassUsual)/Math.max(0.08, bassUsual)) : 0.5;
    if(reduce){ const want = C.GLOW[0] + C.GLOW[1]*0.5 + 0.2*(S.chorus ? 1 : 0); glow.v = Math.abs(want - glow.v) < 0.002 ? want : glow.v + (want - glow.v)*ease(dt, 2); light.v = 0.97; }   // (steady, and then exactly still)
    else {
      calm(glow, C.GLOW[0] + C.GLOW[1]*swell + C.GLOW[2]*lift, now, dt, 0.09);
      if(now >= lightNext){ lightAim = lerp(C.FILM[0], C.FILM[1], rnd()); lightNext = now + C.TURN_MS + rnd()*400; }
      calm(light, Math.min(1, lightAim + 0.02*lift), now, dt, 0.12);
    }
    // the film's own wear, FILM_HZ times a second: the grain moves, the gate weaves, a speck or a scratch
    const tk = reduce ? 0 : Math.floor(t*C.FILM_HZ);
    if(tk !== tick){
      tick = tk;
      if(reduce){ gx = gy = weave = 0; specks.length = 0; scratch = null; }
      else {
        gx = Math.floor(rnd()*160); gy = Math.floor(rnd()*160); weave = (rnd() - 0.5)*0.9;
        specks.length = 0; const n = rnd() < 0.5 ? 0 : 1 + Math.floor(rnd()*2);
        for(let i = 0; i < n; i++) specks.push({ x: B.x + B.w*rnd(), y: B.y + B.h*rnd(), r: 0.5 + rnd()*1.5, k: rnd() < 0.6 ? 0 : 255, o: rnd()*3 });
        if(scratch && --scratch.left <= 0) scratch = null;
        if(!scratch && rnd() < 0.035) scratch = { x: B.x + B.w*(0.1 + rnd()*0.8), y: B.y + B.h*rnd()*0.3, len: B.h*(0.4 + rnd()*0.5), a: 0.06 + rnd()*0.07, left: 2 + Math.floor(rnd()*5) };
      }
    }
    stepFigure(dt, f, reduce, phase, S);
  }
  function paint(ctx, f, reduce){
    if(patFor !== ctx){ patFor = ctx; grainPat = ctx.createPattern(grainTile, 'repeat'); chalkPat = ctx.createPattern(chalkTile, 'repeat'); }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    // the film
    ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(B.x, B.y, B.w, B.h);
    ctx.globalAlpha = light.v; ctx.drawImage(plate, B.x, B.y - 1 + weave, B.w, B.h + 2);
    if(sweeps.length) paintSweeps(ctx);
    if(her.z < 0) paintHer(ctx, reduce);                         // far: behind the chalk
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(-gx, -gy); ctx.fillStyle = grainPat; ctx.fillRect(B.x + gx, B.y + gy, B.w, B.h); ctx.restore();
    // the chalk
    layHand = reduce ? 0 : Math.floor(t*C.BOIL_HZ);
    if(old){ layWhat = old; chalk(ctx, layOne, lw*(reduce ? 1 : 1.5), old.a, reduce); }
    layWhat = one; chalk(ctx, layOne, lw, one.a, reduce);
    const tip = TIP.on && one.a > 0.5 && !reduce, tx = TIP.x, ty = TIP.y;
    if(many.length) for(layBucket = 0; layBucket < 3; layBucket++) chalk(ctx, layMany, lw*[1, 0.86, 0.72][layBucket], [1, 0.85, 0.7][layBucket], reduce);
    if(tip){   // the chalk's tip, and a little dust falling from it
      const r = lw*5; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; ctx.drawImage(tipGlow, tx - r, ty - r, r*2, r*2);
      if(t - dustAt > 0.07 && dust.length < 22){ dustAt = t; dust.push({ x: tx + (rnd() - 0.5)*lw*3, y: ty, vx: (rnd() - 0.5)*6, vy: 6 + rnd()*14, life: 1 }); }
    }
    if(dust.length){
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff';
      for(let i = dust.length - 1; i >= 0; i--){ const d = dust[i]; d.life -= (f.dt || 0.016)*0.9; if(d.life <= 0){ dust.splice(i, 1); continue; } d.x += d.vx*(f.dt || 0.016); d.y += d.vy*(f.dt || 0.016); d.vy += 30*(f.dt || 0.016); ctx.globalAlpha = 0.55*d.life; ctx.fillRect(d.x, d.y, 1.2, 1.2); }
    }
    if(her.z >= 0) paintHer(ctx, reduce);                        // near: in front of it
    // the film's wear, the tube's dark corners, and everything outside the glass
    ctx.globalCompositeOperation = 'source-over';
    for(const s of specks){ ctx.globalAlpha = s.k ? 0.4 : 0.5; ctx.fillStyle = s.k ? '#fff' : '#000'; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r*0.7, s.o, 0, 6.3); ctx.fill(); }
    if(scratch){ ctx.globalAlpha = scratch.a; ctx.fillStyle = '#fff'; ctx.fillRect(scratch.x, scratch.y, 0.7, scratch.len); }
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
    mind = createMind(); prev = 'rest'; one = old = null; many.length = 0; manyMode = 'none'; sweeps.length = 0; dust.length = 0; kicks.length = 0;
    usual = spread = kickN = 0; bassUsual = -1; wholeAt = foldedAt = -1e9; shownAt = {}; songAt = t; lastBurst = lastSweep = lastKick = changedAt = -1e9; bursts = folds = 0; lift = 0; wasChorus = false;
    her.th = C.REST_AT; her.move = her.reach = her.gone = her.held = 0; fig.key = '';
  }
  function leave(){
    plate = drop(plate); vig = drop(vig); grainTile = drop(grainTile); chalkTile = drop(chalkTile); tipGlow = drop(tipGlow); ramp = drop(ramp);
    fig.c = drop(fig.c); fig.soft = drop(fig.soft); fig.g = fig.sg = null; fig.key = '';
    grainPat = chalkPat = patFor = null; w = h = 0; last = null; sweeps.length = 0; dust.length = 0;
  }
  function state(){
    const S = mind.S;
    return { phase: S.phase, chorus: S.chorus, calm: S.calm, kind: one ? one.kind : '', drawn: one ? one.drawn : 0, strokes: one ? one.n : 0, a: one ? one.a : 0, old: old ? old.kind : '',
             many: many.length, manyMode: manyMode, out: many.filter(m => m.u >= 1 && manyMode === 'out').length, far: many.map(m => m.far), sizes: many.map(m => m.size), places: many.map(m => [m.hx, m.hy]), spots: many.map(m => [m.x, m.y, m.s]),
             bursts: bursts, folds: folds, sweeps: sweeps.length, glow: glow.v, light: light.v, size: S.size, heard: S.heard, feel: mind.feeling(), bands: [S.bass, S.voice, S.treble], usual: S.usual.slice(), marks: [S.lo, S.hi, S.sect, S.peak],
             her: { x: her.x, y: her.y, z: her.z, face: her.face, reach: her.reach, gone: her.gone, tall: her.tall, move: her.move },
             glass: B ? { x: B.x, y: B.y, w: B.w, h: B.h, r: B.r } : null, pictures: pictures() };
  }
  return { frame: frame, kick: kick, fresh: fresh, leave: leave, state: state };
}

const api = { create: create, createMind: createMind, glassFor: glassFor, shapes: shapes, calm: calm, KINDS: KINDS, C: C };
if(typeof module === 'object' && module.exports) module.exports = api;
else root.ChalkMemory = api;
})(typeof window === 'object' ? window : this);
