// Rose Black Hole 🌹 — a romantic black hole that slow-dances with the song.
//
// The look is Deep Field's rose black hole (w00l23/deep-field, black-hole/):
// one ray of light per pixel, traced backwards around a non-spinning black
// hole, so the disk's far side arches over the top and its underside shows
// below, as the real thing would. The rose, pink and warm gold are that
// page's own. The shader here is the same one, with three changes so it fits
// a studio frame:
//   the stars    are not in the shader any more: they are a flat sky, baked
//                once as a tile at the screen's own pixels. It leans and
//                slides as the eye moves, and the disk hides what is behind it
//   the disk     its far side arched over the hole, its haze: traced at the
//                window's size in points (half a Retina screen's pixels each
//                way; a phone a little finer), a solid picture of light on
//                black, added to the stars as light. About 4 ms a frame on
//                an M-series laptop. A streak thinner than one of its pixels
//                is left out (not drawn as dots). The dial below traces it
//                smaller when frames run long, down to the soft half-size
//                picture (about 1.5 ms) it first shipped with.
//   the ring     the thin bright line at the shadow's edge is drawn as a
//                true circle over the disk, crisp at any size (its soft
//                rose halo stays in the shader)
// Drawn with plain WebGL in a small picture of its own, which is laid into
// the studio's canvas each frame (so a take, Vision, Pop, the FX pad and the
// postcard see it as they see any room). Nothing is loaded from anywhere.
//
// THE DANCE. Everything is eased, in seconds; nothing answers a single kick,
// and nothing changes direction more than three times a second (createGate).
//   the tempo    the disk sways like breathing: one slow tilt and roll every
//                eight beats (sixteen in a quick song), nine seconds a breath
//                with no tempo to go by
//   the bass     the warm haze round the disk swells and softly fades, and
//                every band of the disk flows up to SPIN faster (taken up
//                over a phrase, never a beat)
//   the voice    the photon ring glows softer and brighter with the singer,
//                against the voice's own last few seconds: a heartbeat
//   the ring's colour   its thin line and the black just inside it carry
//                flowing, iridescent colour, like oil on metal: pink leads,
//                then slowly round all the colours and home to pink
//                (createIris). The bass: the flow a little faster. A chorus:
//                richer. Small glints slide along it.
//   the treble   small rose petals drift round the disk and spiral in; more
//                of them, and brighter, as the top of the song fills
//   a chorus     the whole picture turns a little warmer (more gold), and the
//                eye rises over the disk and draws closer, over a few seconds;
//                in a quiet part it sinks toward the disk's edge and draws back
//   the eye      goes slowly round the hole (once in four minutes; quicker on
//                a lively song), and leans in a little with each swell of the
//                bass. With nothing playing it waits a little way off; a song
//                draws it in. At a big change in the song (a chorus or a drop
//                landing) it takes one of its moments, in turn, each a slow
//                move of some twenty seconds, counted in beats, and home again:
//                  over the rose   it climbs high above the disk, and the rings
//                                  open like a rose seen from above
//                  the fall        a slow glide in toward the ring, the dark
//                                  growing, and back out
//                  the waltz       the picture leans to one side, then the other
//                  the blade       (a long quiet part) down to the disk's edge:
//                                  a thin line of light, the arch standing tall
//                One at a time, never cut short, gentler with lyrics on (and
//                the ring's top never goes up behind the words). See createCamera.
//   the ending   in the last ten seconds a soft gold flare swells and the eye
//                draws back and rises; it is calm again by the last note
// The Colour mood turns the outer disk's colour toward its own (TINT), the rim
// furthest, the cool way only: the outside is always pink to violet, never
// orange. The orange is on the inside only: the gold inner edge, which a warm
// album cover (the page's `core`) carries a little further out. The ring and
// the haze stay, so it is always a rose black hole.
// With lyrics on, the page lifts the words to just above the ring (wordsY),
// so the ring shows.
// With Reduce Motion: the sway is very slow and small, the glow, the ring and
// the petals hold steady, the eye keeps its seat (no moments, no going round,
// no drawing closer), and the ending's flare is half as strong.
//
// THE COST. The trace is the cost, and it goes with the number of pixels
// traced. The scene keeps a dial of its own (createDial): when frames run
// long the disk is traced a step smaller, four steps, and only after those
// are fewer petals drawn; the studio's governor asks the dial first, and
// shrinks the whole canvas only when the dial has nothing left to give. When
// frames have been clean for a while it climbs back the same way.
//
// The small hash that seeds the disk's streaks follows Dave Hoskins'
// "Hash without Sine" (MIT licence), as in Deep Field.
(function(root){
'use strict';

const TAU = Math.PI*2, DEG = Math.PI/180;
const B_CRIT = 2.598076;             // 3*sqrt(3)/2: the edge of the shadow, in Schwarzschild radii
const R_IN = 2.9;                    // the disk's inner edge (the shader's own R_IN)
const TURN_S = 3600;                 // the gas clock's one turn, seconds (every band goes round a whole number of times in it)
const BANDS = 13, BAND_LR0 = 0.9;    // the disk's bands: this many to each e-fold of radius (about eighteen from the inner edge to the rim), counted from this log-radius

const ROSE = {
  // --- the eye ---
  DIST_WIDE: 21, DIST_TALL: 25,      // ← how far the eye is from the hole, on a wide screen and on a tall one (Schwarzschild radii)
  PITCH: 11,                         // ← degrees above the disk
  YAW: 0.6,                          // which side the bright, approaching gas is on (radians)
  CLOSER: 0.14,                      // ← a chorus: this share nearer
  // --- the eye's moments (the camera goes with the song) ---
  RISE: 7, SINK: 3.5,                // ← degrees the eye rises over the disk as the song lifts (a chorus), and sinks toward its edge in a quiet part
  FAR: 0.07,                         // ← a quiet part: this share farther
  FOLLOW_S: 2.5,                     // seconds for the eye to follow the song's rise and fall
  LEAN: [0.018, 0.034],              // ← the bass: the eye leans in this share with each swell of the glow, on a calm song … on a lively one (0: never)
  CIRCLE_DIR: -1,                    // which way round: -1 the eye travels to its right (against the gas, so every band is seen to flow), 1 to its left
  CIRCLE_S: [240, 150],              // ← seconds for the eye to go once round the hole: on a calm song … on a lively one (0: it stays on one side)
  CIRCLE_IDLE_S: 420,                // ...and with nothing playing
  CALM_BPM: 100, LIVELY_BPM: 125,    // at or under the first a song is calm; by the second (and loud) it is lively
  // A big change in the song (a chorus or a drop landing) starts one of these, in turn; a long quiet part starts 'blade'.
  // Each is added to where the eye is: degrees of height and of lean, and the share nearer. One at a time, never cut short.
  MOMENT: {
    rose:  { beats: 32, pitch: 34,   roll: -5, closer: -0.05 },              // ← over the rose: the eye climbs high above the disk, and its rings open like a rose seen from above
    fall:  { beats: 32, pitch: -3,   roll: 4,  closer: 0.34 },               // ← the fall: a slow glide in toward the ring, the dark growing, and back out
    sweep: { beats: 32, pitch: 0,    roll: 0,  closer: 0.10, arc: 50 },      // ← the sweep: the eye flows on to the right, this many degrees further round the hole than it would have gone, a little nearer (Gentle's own; not in the turn below)
    waltz: { beats: 32, pitch: 5,    roll: 10, closer: 0.05, swing: true },  // ← the waltz: the whole picture leans to one side, then the other, once
    blade: { beats: 24, pitch: -6.5, roll: 5,  closer: -0.10 },              // ← the blade: down to the disk's edge and a little back: a thin line of light, the arch standing tall
  },
  MOMENT_ORDER: ['rose', 'fall', 'waltz'],
  MOMENT_MIN_S: 14, MOMENT_MAX_S: 26,   // ← a moment's length is counted in beats, and kept between these
  MOMENT_IN: 0.36, MOMENT_OUT: 0.42,    // the shares of its time spent arriving and leaving
  MOMENT_REST_S: 9,                     // ← at least this long at home between two
  MOMENT_AUTO_S: 38,                    // ← a song with no big change for this long: the next moment starts by itself
  QUIET: 0.36, QUIET_S: 5,              // a quiet part: the song this far under its own usual, for this long
  WORDS_MOMENT: 0.55,                   // ← with lyrics on, a moment is this share of itself (the words stay over a calmer picture)
  IDLE_FAR: 0.2, IDLE_LOW: 2,           // ← with nothing playing the eye waits this share farther off and this much lower; a song draws it in
  IDLE_S: 2.2,
  LEAVE_FAR: 0.28, LEAVE_RISE: 9,       // ← the ending: over its last seconds the eye draws back this share and rises this much
  EYE_S: 0.35,                          // everything the eye does is eased through this once more: nothing starts or stops at once
  PITCH_MIN: 3.8, PITCH_MAX: 58, ROLL_MAX: 14, NEAREST: 0.38, FARTHEST: -0.6,
  // How much the eye moves at all (the page's 🎥 Camera button). Each is a share of what is set above.
  //   still   the eye keeps its seat: a very small, slow lean, nothing else. The light does the dancing.
  //   gentle  the way one films someone beautiful: the best angle, held. No up and down at all (tilt 0): the eye only
  //           flows to the right round the hole and comes closer. Closer as the song lifts; and at a real big change
  //           one slow move, in turn: the fall (a glide in toward the ring) or the sweep (further round to the right).
  //           No lean on the bass, no rise, no dip, no waltz.
  //   full    all of it, up and down too
  // `tilt` is the share of everything that moves the eye up or down or leans it for a moment.
  DANCE: {
    still:  { sway: 0.4, tilt: 0, circle: 0,    follow: 0, lean: 0, moment: 0,    slow: 1,   idle: 0,   leave: 0,   only: [],                rest: 9,  auto: false, quiet: false },
    gentle: { sway: 0.4, tilt: 0, circle: 0.75, follow: 1, lean: 0, moment: 0.75, slow: 1.3, idle: 0.5, leave: 0.5, only: ['fall', 'sweep'], rest: 30, auto: false, quiet: false },
    full:   { sway: 1,   tilt: 1, circle: 1,    follow: 1, lean: 1, moment: 1,    slow: 1,   idle: 1,   leave: 1,   only: null,              rest: 9,  auto: true,  quiet: true },
  },
  DANCE_S: 1.5,                         // seconds to ease from one to another
  STAR_SLIDE: 0.6,                      // ← the stars slide this share of the eye's true turning (1: a real sky; 0: they hold still)
  // --- the sway (the tempo) ---
  SWAY_PITCH: 2.4, SWAY_ROLL: 1.5,   // ← degrees each way
  SWAY_BEATS: 8,                     // one breath is this many beats (doubled or halved to stay between the two below)
  SWAY_MIN_S: 5, SWAY_MAX_S: 12,     // ← a breath is never quicker or slower than this
  SWAY_REST_S: 9,                    // a breath with no tempo to go by
  SWAY_TEMPO_S: 4,                   // seconds for the sway to take up a new tempo
  SWAY_IDLE: 0.6,                    // the share of the sway left with nothing playing
  // --- the glow (the bass) ---
  GLOW_UP_S: 0.32, GLOW_DOWN_S: 1.4, // ← it swells over the first, fades over the second
  GLOW_HOLD_S: 0.7,                  // a kick is over in a tenth of a second: what it asked for is kept this long, so the swell has time to rise
  GLOW_REST: 0.22,                   // the glow with nothing playing
  GLOW_MID: 0.45, GLOW_GAIN: 6.5, GLOW_AVG_S: 3,   // ← with a song: where it sits, and how far the bass moves it from there, read against the bass's own last few seconds (a mastered song's bass is always near full: only its rise and fall is a swell)
  GLOW_HAZE: 0.7, GLOW_DISK: 0.12,   // ← at full glow the haze is this much brighter, and the disk
  FLOW_LAP_S: 30,                    // ← seconds for the disk's inmost band to go once round. Every band further out is slower by Kepler's law (twice as far: 2.8 times as long), so the rim takes about four minutes
  // Some of the disk's bands are purple, so the routes can be told apart (and each seen to flow at its own speed).
  PURPLE: [0.40, 0.20, 1.0],         // ← their colour (linear light; a third of the Colour mood's rim colour is mixed in)
  PURPLE_FROM: 0.56,                 // ← how many: 0 nearly every band … 1 none (about one in three as it is)
  PURPLE_RIM: 0.35,                  // ← the share of it left toward the rim
  PURPLE_MIX: 0.8,                  // ← how purple (the share of the band's own rose that gives way)
  PURPLE_DEEP: 0.22,                 // ← and how much deeper than the rose beside it (so it reads as purple, not as white)
  SPIN: 0.3,                         // ← with the bass at its fullest every band flows this much faster
  SPIN_S: 1.6,                       // ...taken up over this many seconds: the flow swells with a phrase, never with a single beat
  // --- the ring (the voice) ---
  RING_UP_S: 0.3, RING_DOWN_S: 0.9,
  RING_AVG_S: 5,                     // the voice is read against its own last few seconds
  RING_BEHIND: 0.4,                  // the ring where the near side of the disk passes in front of it
  RING_REST: 0.55, RING_LOW: 0.34, RING_HIGH: 1.0,   // ← its light at rest, at its softest, at its brightest
  RING_GAIN: 4.5,
  // --- the ring's living colour (flowing, iridescent: oil on metal with light inside it) ---
  IRI_CYCLE_S: 72,                   // ← seconds for the ring to go once round all the colours and back to pink
  IRI_HOME: 0.36,                    // ← the share of that it rests at pink (pink leads)
  IRI_SPREAD: 34, IRI_SPREAD_CHORUS: 62,   // ← degrees of other colours flowing either side of the leading one (a chorus: richer)
  IRI_SAT: 0.80, IRI_SAT_CHORUS: 1.0,      // ← how deep the colours are
  IRI_FLOW: [0.35, 0.23, 0.5, 0.14], // how fast the pattern drifts round the ring (radians a second, its four waves)
  IRI_BASS: 0.6,                     // ← at full bass glow the colours flow this much faster (they ease back with the glow)
  IRI_MOOD: 0.4,                     // ← how far patches of the ring lean toward the Colour mood's colour (0: not at all)
  IRI_IN: 0.20,                      // ← how far into the black the colour reaches (share of the shadow's radius)
  IRI_GAIN: 0.55,                    // ← how bright the colour in the black is
  IRI_STOPS: 72,                     // the ring's line is painted in this many colours round
  GLINTS: 3,                         // ← small bright glints sliding along the ring
  GLINT_BRIGHT: 0.8,
  // --- the petals (the treble) ---
  PETALS: 64, PETALS_PHONE: 34,      // ← how many, at most
  PETAL_UP_S: 0.5, PETAL_DOWN_S: 1.8,
  PETAL_BORN: 1.2,                   // a petal is born again up to this far beyond PETAL_OUT (so they do not all arrive together)
  PETAL_OUT: 13.5, PETAL_IN: 4.4,    // where one is born and where it is gone (radii)
  PETAL_DRIFT: 0.3,                  // ← radii a second inward (more with the treble)
  PETAL_BRIGHT: 0.6,                 // ← the petals' dimmer
  PETAL_WORDS: 0.3,                  // a petal behind the lyrics keeps this share of its light
  // --- a chorus ---
  CHORUS_IN: 0.52, CHORUS_FULL: 0.76, WARM_S: 2.5,
  WARM: 0.6,                         // ← how far a chorus turns the picture toward gold
  // --- the ending ---
  FLARE_FROM_S: 10, FLARE_FULL_S: 5, // the flare swells between these (seconds before the last note)...
  FLARE_FADE_S: 3.8, FLARE_CALM_S: 0.6,   // ...and fades between these
  FLARE_MIN_SONG_S: 45,              // a song shorter than this has no ending
  FLARE: 1,                          // ← 0: no flare
  FLARE_REDUCE: 0.5,
  // --- the colour mood ---
  TINT: 0.4,                         // ← how far the outer disk's colour turns toward the Colour mood's (0: not at all)
  TINT_REACH: [0.3, 1.0, 1.5],       // ...at the rose band, the mauve band and the rim: the rim turns furthest (times TINT)
  WORDS_CLEAR: 1.1,                  // ← the words keep above the ring's top by this share of its radius (1: touching it)
  WARM_MOOD: [20, 110],              // a mood whose hue is in here (orange, gold, yellow) is a warm one: it never tints the outer disk, which stays pink
  CORE: 0.07, CORE_WIDE: 0.12,       // ← a warm album cover: the inner edge's orange holds this much further out before the rose begins, and the rose is full this much later (shares of the disk). The inside only.
  TINT_S: 1.2,
  // --- Reduce Motion ---
  REDUCE_SWAY: 0.3, REDUCE_SLOW: 4,  // the sway's share and how many times slower
  REDUCE_SPIN: 0.25,                 // the gas's turning
  REDUCE_GLOW: 0.35, REDUCE_RING: 0.6, REDUCE_PETALS: 0.4,   // held steady at these
  REDUCE_FLOW: 0.12, REDUCE_CYCLE: 0.3,   // the ring's colours: a very slow drift (and no glints)
  // --- nothing flickers ---
  TURN_S: 0.36,                      // a light may change direction once in this long: under three times a second
  // --- the cost ---
  TRACE_PX: 1500000, TRACE_PX_PHONE: 440000,  // ← pixels traced a frame at the dial's top (a laptop's window at its full size in points; a phone a little over its own)
  TRACE_MIN: 0.3,
  TWO_STEP: 2.2,                     // stretched further than this to reach the screen, the trace goes up in two steps                    // never coarser than this many traced pixels per point
  DIAL_GLINTS: [1, 0],                    // the dial: first of all the ring's glints go...
  DIAL_TRACE: [1, 0.7, 0.5, 0.35, 0.25],  // ...then the share of those pixels (its last step is the soft half-size picture it used to start from)...
  DIAL_PETALS: [1, 0.6, 0.3],             // ...and only then the share of the petals
  DIAL_PETAL_S: 1.2, DIAL_CHECK_MS: 1500, DIAL_CLEAN: 1.045, DIAL_CALM_S: 6, DIAL_WAIT_MS: 2500, DIAL_RUN_MS: 2200,
  OPEN_S: 1.4, OPEN_AFTER_S: 4,                       // it comes out of the dark over this long
  STAR_AREA: 2300,                   // one star to this many square points
};

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a)/(b - a)); return t*t*(3 - 2*t); };
const follow = (cur, to, dt, upS, downS) => cur + (to - cur)*(1 - Math.exp(-dt/(to > cur ? upS : downS)));
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

// A light that never flickers: it follows what it is given, no faster than
// `rate` a second, and once it has changed direction it holds that direction
// for at least `turnS` (it waits, level, rather than turn back at once).
function createGate(turnS, rate){
  let out = null, dir = 0, turnedAt = -1e9, t = 0;
  return {
    step(x, dt){
      t += dt;
      if(out === null){ out = x; return out; }
      const lim = rate*dt;
      const d = clamp(x - out, -lim, lim);
      const s = d > 1e-5 ? 1 : d < -1e-5 ? -1 : 0;
      if(!s) return out;
      if(s !== dir){
        if(dir && t - turnedAt < turnS) return out;
        dir = s; turnedAt = t;
      }
      out += d;
      return out;
    },
    set(x){ out = x; dir = 0; },
    get value(){ return out === null ? 0 : out; },
  };
}

// The sway: a slow tilt and roll, one breath every few beats.
function swayPeriod(beatMs, playing, reduce){
  let s = ROSE.SWAY_REST_S;
  if(playing && beatMs > 250 && beatMs < 1600){
    s = beatMs*ROSE.SWAY_BEATS/1000;
    while(s < ROSE.SWAY_MIN_S) s *= 2;
    while(s > ROSE.SWAY_MAX_S) s /= 2;
  }
  return reduce ? s*ROSE.REDUCE_SLOW : s;
}
function createSway(){
  let ph = 0, rate = TAU/ROSE.SWAY_REST_S, amp = ROSE.SWAY_IDLE;
  return {
    step(dt, beatMs, playing, reduce){
      const want = TAU/swayPeriod(beatMs, playing, reduce);
      rate += (want - rate)*(1 - Math.exp(-dt/ROSE.SWAY_TEMPO_S));
      ph += rate*dt;
      if(ph > TAU*2) ph -= TAU*2;                              // (the roll goes at half the pace: two breaths is one whole round)
      const a = (playing ? 1 : ROSE.SWAY_IDLE)*(reduce ? ROSE.REDUCE_SWAY : 1);
      amp += (a - amp)*(1 - Math.exp(-dt/2));
      return { pitch: ROSE.PITCH + ROSE.SWAY_PITCH*amp*Math.sin(ph), roll: ROSE.SWAY_ROLL*amp*Math.sin(ph*0.5 + 0.9), phase: ph };
    },
  };
}

// The eye. Where the sway is the breath, this is the dance: the eye goes
// slowly round the hole, rises over the disk as the song lifts and sinks
// toward its edge as the song thins, leans in with each swell of the bass,
// and at a big change in the song takes one of its moments (ROSE.MOMENT).
// With nothing playing it waits a little way off; a song draws it in, and the
// ending sends it back out and up. step() is given the frame's step, what
// the page knows of the song (o), the scene's own ears (e) and the sway (sw).
// Everything is eased twice over (EYE_S), so nothing starts or stops at once.
// With Reduce Motion there is only the slow, small sway.
function createCamera(){
  const c = { yaw: ROSE.YAW, pace: 0, low: 0, loud: 0.5, lively: 0, away: 1, away2: 1, leave: 0, words: 0,
              m: null, next: 0, lastName: '', rest: 1e9, idle: 0, quiet: 0, surge: undefined,
              p1: null, p2: 0, r1: 0, r2: 0, c1: 0, c2: 0, d: null };
  const out = { yaw: ROSE.YAW, pitch: ROSE.PITCH, roll: 0, closer: 0, moment: '', lively: 0 };
  return {
    state: c, out: out,
    step(dt, o, e, sw){
      const playing = !!o.playing, reduce = !!o.reduce;
      const k = tau => 1 - Math.exp(-dt/tau);
      // how much it moves at all: the page's choice, eased
      const D = ROSE.DANCE[o.dance] || ROSE.DANCE.full;
      if(!c.d) c.d = { sway: D.sway, tilt: D.tilt, circle: D.circle, follow: D.follow, lean: D.lean, moment: D.moment, idle: D.idle, leave: D.leave };
      else for(const n in c.d) c.d[n] += (D[n] - c.d[n])*k(ROSE.DANCE_S);
      const d = c.d;
      const bpm = o.beatMs > 250 && o.beatMs < 1600 ? 60000/o.beatMs : 0, beatS = bpm ? 60/bpm : 0.75;
      // how lively the song is: its tempo and how loud it has been running (both must say so), read over seconds
      c.loud += (clamp01(0.35*clamp01(o.bass || 0) + 0.45*clamp01(o.voice || 0) + 0.5*clamp01(o.treble || 0)) - c.loud)*k(3);
      c.lively += ((playing && bpm ? sstep(ROSE.CALM_BPM, ROSE.LIVELY_BPM, bpm)*clamp01((c.loud - 0.35)/0.3) : 0) - c.lively)*k(6);
      // round the hole
      const circleS = playing ? ROSE.CIRCLE_S[0] + (ROSE.CIRCLE_S[1] - ROSE.CIRCLE_S[0])*c.lively : ROSE.CIRCLE_IDLE_S;
      c.pace += ((reduce || !(circleS > 0) ? 0 : TAU/circleS*d.circle) - c.pace)*k(4);
      // the song against its own usual: up in a chorus (the ears' `closer`), down in a quiet part
      const ch = playing && o.warm ? clamp01(o.chorus || 0) : 0.5;
      c.low += ((reduce ? 0 : sstep(0.44, 0.26, ch)) - c.low)*k(ROSE.FOLLOW_S);
      // waiting, with nothing playing; and the ending
      const awayTo = playing || reduce ? 0 : 1;
      if(c.p1 === null) c.away = c.away2 = awayTo;               // (it opens where it belongs: no first glide)
      c.away += (awayTo - c.away)*k(ROSE.IDLE_S); c.away2 += (c.away - c.away2)*k(ROSE.IDLE_S);
      const song = o.song && o.song.len >= ROSE.FLARE_MIN_SONG_S ? o.song : null;
      c.leave += ((song && playing && !reduce ? sstep(ROSE.FLARE_FROM_S, 1.5, song.len - song.at) : 0) - c.leave)*k(0.8);
      c.words += ((o.words ? 1 : 0) - c.words)*k(1.5);
      // the moments
      const may = playing && !reduce;
      const surge = o.surgeAt || 0;
      if(c.surge === undefined) c.surge = surge;
      let start = '';
      const order = D.only || ROSE.MOMENT_ORDER;
      const turn = () => { const n = order[c.next % order.length]; c.next++; return n; };
      const free = may && order.length > 0 && !c.m && c.rest >= Math.max(ROSE.MOMENT_REST_S, D.rest) && !(song && song.len - song.at < ROSE.FLARE_FROM_S + 6);   // (none begins in a song's last seconds: the ending is the eye's own)
      if(surge !== c.surge){ c.surge = surge; if(free) start = turn(); }
      c.quiet = may && o.warm && ch < ROSE.QUIET ? c.quiet + dt : 0;
      if(!c.m){ c.rest += dt; if(playing) c.idle += dt; }
      if(!start && free){
        if(D.quiet && c.quiet >= ROSE.QUIET_S && c.lastName !== 'blade') start = 'blade';
        else if(D.auto && c.idle >= ROSE.MOMENT_AUTO_S && o.warm) start = turn();
      }
      if(start){ const M = ROSE.MOMENT[start]; c.m = { name: start, t: 0, len: clamp(M.beats*beatS, ROSE.MOMENT_MIN_S, ROSE.MOMENT_MAX_S)*D.slow, M: M }; c.lastName = start; }
      let mp = 0, mr = 0, mc = 0, arc = 0;
      if(c.m && reduce) c.m = null;
      if(c.m){
        c.m.t += dt;
        const u = c.m.t/c.m.len, M = c.m.M;
        if(u >= 1){ c.m = null; c.rest = 0; c.idle = 0; }
        else {
          const env = sstep(0, ROSE.MOMENT_IN, u)*(1 - sstep(1 - ROSE.MOMENT_OUT, 1, u));
          mp = M.pitch*env; mc = M.closer*env;
          if(M.arc) arc = M.arc*DEG/((1 - 0.5*ROSE.MOMENT_IN - 0.5*ROSE.MOMENT_OUT)*c.m.len)*env;   // (the further turn, spread over the moment: a faster flow, never a step)
          mr = M.swing ? M.roll*Math.sin(TAU*u)*sstep(0, 0.2, u)*(1 - sstep(0.8, 1, u)) : M.roll*env;   // a swing: one way, then the other, and home
        }
      }
      const wk = (1 - (1 - ROSE.WORDS_MOMENT)*c.words)*(1 - c.leave)*d.moment;   // gentler with lyrics on; and one still going at the ending gives way to it
      c.yaw += ROSE.CIRCLE_DIR*(c.pace + arc*wk)*dt;             // (never wrapped: the sky slides by it)
      const lift = reduce ? 0 : e.closer*d.follow, low = c.low*d.follow, away = c.away2*d.idle, leave = c.leave*d.leave;
      const lean = may ? d.lean*(ROSE.LEAN[0] + (ROSE.LEAN[1] - ROSE.LEAN[0])*c.lively)*clamp01((e.glow - ROSE.GLOW_MID)/(1 - ROSE.GLOW_MID)) : 0;
      const pitchTo = clamp(ROSE.PITCH + d.tilt*((sw.pitch - ROSE.PITCH)*d.sway + ROSE.RISE*lift - ROSE.SINK*low + mp*wk - ROSE.IDLE_LOW*away + ROSE.LEAVE_RISE*leave), ROSE.PITCH_MIN, ROSE.PITCH_MAX);
      const rollTo = clamp(sw.roll*d.sway + mr*wk*d.tilt, -ROSE.ROLL_MAX, ROSE.ROLL_MAX);
      const closerTo = clamp(ROSE.CLOSER*lift - ROSE.FAR*low + mc*wk + lean - ROSE.IDLE_FAR*away - ROSE.LEAVE_FAR*leave, ROSE.FARTHEST, ROSE.NEAREST);
      if(c.p1 === null){ c.p1 = c.p2 = pitchTo; c.r1 = c.r2 = rollTo; c.c1 = c.c2 = closerTo; }
      const ke = k(ROSE.EYE_S);
      c.p1 += (pitchTo - c.p1)*ke; c.p2 += (c.p1 - c.p2)*ke;
      c.r1 += (rollTo - c.r1)*ke; c.r2 += (c.r1 - c.r2)*ke;
      c.c1 += (closerTo - c.c1)*ke; c.c2 += (c.c1 - c.c2)*ke;
      out.yaw = c.yaw; out.pitch = c.p2; out.roll = c.r2; out.closer = c.c2; out.moment = c.m ? c.m.name : ''; out.lively = c.lively;
      return out;
    },
  };
}

// The ending's flare, 0..1, for how many seconds are left of the song.
function flareAt(left, len){
  if(!(ROSE.FLARE > 0) || !(len >= ROSE.FLARE_MIN_SONG_S) || !(left >= 0)) return 0;
  return sstep(ROSE.FLARE_FROM_S, ROSE.FLARE_FULL_S, left)*(1 - sstep(ROSE.FLARE_FADE_S, ROSE.FLARE_CALM_S, left))*ROSE.FLARE;
}

// What the scene hears: the studio's settled bass, voice and treble. The bass
// and the voice are each read against their own last few seconds, the treble
// against its own recent loudest (so a quiet master and a loud one dance
// alike); all three eased, and kept from flickering.
function createEars(){
  const g = { bAvg: -1, bEnv: ROSE.GLOW_REST, peakT: 0.05, vAvg: -1, glow: ROSE.GLOW_REST, ring: ROSE.RING_REST, petals: 0.15, warm: 0, closer: 0, flare: 0, calm: 0, flow: 0 };
  const gate = { glow: createGate(ROSE.TURN_S, 2.2), ring: createGate(ROSE.TURN_S, 2.6), petals: createGate(ROSE.TURN_S, 1.6), flare: createGate(ROSE.TURN_S, 0.5) };
  const out = { glow: g.glow, ring: g.ring, petals: g.petals, warm: 0, closer: 0, flare: 0, calm: 0, spin: 1 };
  return {
    step(dt, o){
      const playing = !!o.playing, reduce = !!o.reduce;
      const bass = clamp01(o.bass || 0), voice = clamp01(o.voice || 0), treble = clamp01(o.treble || 0);
      // the treble's own recent loudest: up at once, down over about twenty seconds
      g.peakT = Math.max(0.02, treble > g.peakT ? treble : g.peakT + (treble - g.peakT)*(1 - Math.exp(-dt/20)));
      let glowTo = ROSE.GLOW_REST, ringTo = ROSE.RING_REST, petalsTo = 0.15;
      if(playing){
        if(g.bAvg < 0) g.bAvg = bass;
        g.bAvg += (bass - g.bAvg)*(1 - Math.exp(-dt/ROSE.GLOW_AVG_S));
        glowTo = clamp01(ROSE.GLOW_MID + (bass - g.bAvg)*ROSE.GLOW_GAIN);
        if(g.vAvg < 0) g.vAvg = voice;
        g.vAvg += (voice - g.vAvg)*(1 - Math.exp(-dt/ROSE.RING_AVG_S));
        const beat = clamp01(0.5 + (voice - g.vAvg)*ROSE.RING_GAIN);
        ringTo = ROSE.RING_LOW + (ROSE.RING_HIGH - ROSE.RING_LOW)*beat;
        petalsTo = 0.12 + 0.88*sstep(0.2, 0.95, treble/g.peakT);
      } else g.vAvg = g.bAvg = -1;
      if(reduce){ glowTo = ROSE.REDUCE_GLOW; ringTo = ROSE.REDUCE_RING; petalsTo = ROSE.REDUCE_PETALS; }   // no pulses: held steady
      // the ending: the flare, and the calm it leaves
      const song = o.song && o.song.len > 0 ? o.song : null;
      const left = song ? song.len - song.at : -1;
      const flareTo = song && playing ? flareAt(left, song.len)*(reduce ? ROSE.FLARE_REDUCE : 1) : 0;
      const calmTo = song && song.len >= ROSE.FLARE_MIN_SONG_S && left >= 0 ? sstep(ROSE.FLARE_FADE_S + 0.6, ROSE.FLARE_CALM_S, left) : 0;
      g.calm = follow(g.calm, calmTo, dt, 0.8, 2.5);
      glowTo *= 1 - 0.5*g.calm; petalsTo *= 1 - 0.6*g.calm;
      g.bEnv = follow(g.bEnv, glowTo, dt, 0.04, ROSE.GLOW_HOLD_S);     // what the bass asked for, kept a moment...
      g.glow = follow(g.glow, g.bEnv, dt, ROSE.GLOW_UP_S, ROSE.GLOW_DOWN_S);   // ...and the glow swelling toward it, never at once
      g.ring = follow(g.ring, ringTo, dt, ROSE.RING_UP_S, ROSE.RING_DOWN_S);
      g.petals = follow(g.petals, petalsTo, dt, ROSE.PETAL_UP_S, ROSE.PETAL_DOWN_S);
      g.flare = follow(g.flare, flareTo, dt, 0.5, 0.7);
      // a chorus, once this song has been read: warmer, and (unless motion is unwanted) closer
      const big = o.warm && playing ? sstep(ROSE.CHORUS_IN, ROSE.CHORUS_FULL, o.chorus || 0) : 0;
      g.warm += (big - g.warm)*(1 - Math.exp(-dt/ROSE.WARM_S));
      g.closer += ((reduce ? 0 : big) - g.closer)*(1 - Math.exp(-dt/ROSE.WARM_S));
      out.glow = gate.glow.step(g.glow, dt);
      out.ring = gate.ring.step(g.ring, dt);
      out.petals = gate.petals.step(g.petals, dt);
      out.flare = gate.flare.step(g.flare, dt);
      out.warm = g.warm; out.closer = g.closer; out.calm = g.calm;
      g.flow += ((playing ? out.glow : 0) - g.flow)*(1 - Math.exp(-dt/ROSE.SPIN_S));
      out.spin = (1 + ROSE.SPIN*g.flow)*(reduce ? ROSE.REDUCE_SPIN : 1);
      return out;
    },
    state: out,
  };
}

// The dial: what the scene gives when frames run long. The ring's glints go
// first; then the trace gives, all of its steps; the petals only after. give() is the studio's
// governor asking, each time its check finds frames running long (true:
// something was given, or this is the first slow check of a run, or the scene
// has only just opened, and a slow moment is not a pace; false: there is
// nothing left). From the second slow check running, each ask is a step;
// `alike(a, b)` says whether two levels trace the same size here, so a step
// that would give nothing is not counted as one.
// step() climbs back, one step at a time, after a calm spell; a step up that
// does not hold makes the next wait twice as long.
function createDial(){
  const G = ROSE.DIAL_GLINTS.length - 1, T = ROSE.DIAL_TRACE.length - 1, MAX = G + T + ROSE.DIAL_PETALS.length - 1;
  const d = { level: 0, max: MAX, ms: 16, checkedAt: 0, calm: 0, calmNeed: ROSE.DIAL_CALM_S, upAt: -1e9, born: -1, askedAt: -1e9, asks: 0 };
  return {
    state: d,
    glints(){ return ROSE.DIAL_GLINTS[Math.min(d.level, G)]; },
    trace(){ return ROSE.DIAL_TRACE[clamp(d.level - G, 0, T)]; },
    petals(){ return ROSE.DIAL_PETALS[Math.max(0, d.level - G - T)]; },
    open(now){ d.born = now; d.calm = 0; },
    give(now, alike){
      if(d.born >= 0 && now - d.born < ROSE.DIAL_WAIT_MS) return true;   // opening: the shader is being made ready, not a pace
      if(d.level >= MAX) return false;
      d.asks = now - d.askedAt < ROSE.DIAL_RUN_MS ? d.asks + 1 : 1;
      d.askedAt = now;
      if(d.asks < 2) return true;                                        // one slow check is a moment (a seek, a song starting): two running is a pace
      if(now - d.upAt < 4000) d.calmNeed = Math.min(60, d.calmNeed*2);
      const from = d.level;
      d.level++; d.calm = 0;
      // a step that would change nothing (a very large window is already traced as small as it goes) is passed over
      while(alike && d.level > G && d.level <= G + T && d.level < MAX && alike(from, d.level)) d.level++;
      return true;
    },
    step(now, gapMs, budgetMs, mayClimb){
      if(gapMs > 0 && gapMs < 100) d.ms += (gapMs - d.ms)*0.05;
      if(now - d.checkedAt < ROSE.DIAL_CHECK_MS) return;
      d.checkedAt = now;
      if(d.level > 0 && mayClimb && d.ms < budgetMs*ROSE.DIAL_CLEAN){
        d.calm += ROSE.DIAL_CHECK_MS/1000;
        if(d.calm >= d.calmNeed){ d.calm = 0; d.level--; d.upAt = now; }
      } else d.calm = Math.max(0, d.calm - ROSE.DIAL_CHECK_MS/1000);
    },
  };
}

// The Colour mood and the disk: the three outer colours of the disk (rose,
// mauve, the dark rim), each turned round the colour wheel toward the mood's
// own hue, the rim furthest. A turn, not a mix: rose mixed with its opposite
// is grey, and a turned rose is still a clear colour. A cool mood is reached
// the cool way round (rose, magenta, violet, blue, teal, green), never through
// red. A warm colour (orange, gold), red itself, and a mood with no colour of
// its own (grey) turn nothing: the outer disk is pink, never orange. The
// orange is the inside's (see uCore: a warm album cover widens it there).
const DISK_OUTER = [[0.96, 0.30, 0.48], [0.66, 0.20, 0.44], [0.34, 0.10, 0.30]];
function rgbToHsl(r, g, b){
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2, d = mx - mn;
  if(d < 1e-6) return [0, 0, l];
  const s = d/(1 - Math.abs(2*l - 1));
  let h = mx === r ? ((g - b)/d) % 6 : mx === g ? (b - r)/d + 2 : (r - g)/d + 4;
  h *= 60; if(h < 0) h += 360;
  return [h, Math.min(1, s), l];
}
function hslToRgb(h, s, l){
  const c = (1 - Math.abs(2*l - 1))*s, hp = ((h % 360) + 360) % 360/60, x = c*(1 - Math.abs(hp % 2 - 1)), m = l - c/2;
  const q = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  return [q[0] + m, q[1] + m, q[2] + m];
}
function tintStops(rgb255, amount){
  const out = DISK_OUTER.map(c => c.slice());
  if(!rgb255 || !(amount > 0)) return out;
  const th = rgbToHsl(rgb255[0]/255, rgb255[1]/255, rgb255[2]/255);
  if(th[1] < 0.15) return out;
  const warm = th[0] >= ROSE.WARM_MOOD[0] && th[0] < ROSE.WARM_MOOD[1];
  if(th[0] >= ROSE.WARM_MOOD[1] && th[0] < 145) th[0] = 145;     // a yellow-green is taken as the first green of the cool family (as the studio's own moods do): never lime
  for(let i = 0; i < 3; i++){
    const c = rgbToHsl(out[i][0], out[i][1], out[i][2]);
    if(warm) continue;                                         // a warm colour never tints the outer disk: it stays pink (the orange is the inside's)
    const turn = (c[0] - th[0] + 360) % 360;                   // degrees down the wheel, the cool way
    if(turn > 200) continue;                                   // red itself, or a rose like the disk's own: nothing to turn
    out[i] = hslToRgb(c[0] - turn*clamp01(amount*ROSE.TINT_REACH[i]), c[1], c[2]);
  }
  return out;
}

// The ring's living colour. The photon ring (its thin line, and the black just
// inside it) carries flowing, iridescent colour: pink leads, and slowly the
// lead goes round all the colours (violet, blue, aqua, green, gold) and comes
// home to pink. Either side of the lead, other colours flow in slow waves that
// drift round the ring. hueAt() is the colour at one place on the ring; the
// shader works the same sum (iriHue), so the line and the light inside it are
// one pattern. Bass: the flow a little faster, easing back with the glow.
// A chorus: richer (deeper colour, more of the other colours). The Colour
// mood: patches of the ring lean toward its colour. Reduce Motion: a very slow
// drift and no glints. Nothing here pulses: every term is a slow wave.
const IRIS_WHEEL = [322, 280, 228, 185, 140, 48, -38];   // pink, violet, blue, aqua, green, gold, and pink again (degrees)
function cycleHue(p){
  p -= Math.floor(p);
  if(p < ROSE.IRI_HOME) return IRIS_WHEEL[0];
  const u = (p - ROSE.IRI_HOME)/(1 - ROSE.IRI_HOME), n = IRIS_WHEEL.length - 1;
  const x = u*u*(3 - 2*u)*n;                                   // it eases out of pink and back into it
  const i = Math.min(n - 1, Math.floor(x));
  return IRIS_WHEEL[i] + (IRIS_WHEEL[i + 1] - IRIS_WHEEL[i])*(x - i);
}
function createIris(random){
  const rnd = random || Math.random;
  const s = { a: [0.4, 2.1, 4.4, 1.7], flow: 0, cyc: 0, hue: IRIS_WHEEL[0], lean: 0, spread: ROSE.IRI_SPREAD, sat: ROSE.IRI_SAT, glint: 0, glints: [] };
  for(let i = 0; i < ROSE.GLINTS; i++) s.glints.push({ th: (i + rnd())*TAU/ROSE.GLINTS, v: 0.16 + 0.14*rnd(), ph: rnd()*TAU, pv: TAU/(6 + 5*rnd()) });
  let fresh = true;
  return {
    state: s,
    // dt seconds on; glow and rich are the ears' bass glow and chorus (0..1); tint is the Colour mood's colour; share is the dial's say on the glints
    step(dt, glow, rich, tint, reduce, share){
      const pace = reduce ? ROSE.REDUCE_FLOW : 1 + ROSE.IRI_BASS*clamp01(glow);
      for(let i = 0; i < 4; i++){ s.a[i] += ROSE.IRI_FLOW[i]*pace*dt; if(s.a[i] > TAU) s.a[i] -= TAU; }
      s.flow += pace*dt; if(s.flow > 3600) s.flow -= 3600;
      s.cyc += dt*(reduce ? ROSE.REDUCE_CYCLE : 1)/ROSE.IRI_CYCLE_S; s.cyc -= Math.floor(s.cyc);
      s.hue = cycleHue(s.cyc);
      s.spread = ROSE.IRI_SPREAD + (ROSE.IRI_SPREAD_CHORUS - ROSE.IRI_SPREAD)*clamp01(rich);
      s.sat = ROSE.IRI_SAT + (ROSE.IRI_SAT_CHORUS - ROSE.IRI_SAT)*clamp01(rich);
      // the Colour mood: the shorter way round to its colour; nothing when it is grey, or straight across the wheel (so the lean never jumps sides)
      let lean = 0;
      if(tint){
        const th = rgbToHsl(tint[0]/255, tint[1]/255, tint[2]/255);
        if(th[1] >= 0.15){ const arc = ((th[0] - s.hue) % 360 + 540) % 360 - 180, x = arc/180; lean = arc*(1 - x*x*x*x)*ROSE.IRI_MOOD; }
      }
      s.lean = fresh ? lean : s.lean + (lean - s.lean)*(1 - Math.exp(-dt/ROSE.TINT_S));
      const g = reduce ? 0 : share;
      s.glint = fresh ? g : s.glint + (g - s.glint)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // the glints fade out and in, never cut
      for(const q of s.glints){ q.th += q.v*pace*dt; if(q.th > TAU) q.th -= TAU; q.ph += q.pv*dt; if(q.ph > TAU) q.ph -= TAU; }
      fresh = false;
    },
    // the colour (degrees) at `ang` round the ring: radians, anticlockwise from the right as the shader sees it
    hueAt(ang){
      const w = 0.55*Math.sin(ang + s.a[0]) + 0.30*Math.sin(2*ang - s.a[1]) + 0.15*Math.sin(3*ang + s.a[2]);
      return s.hue + s.lean*(0.5 + 0.5*Math.sin(2*ang + s.a[3])) + s.spread*w;
    },
    glintLight(q){ const k = Math.max(0, Math.sin(q.ph)); return k*k*s.glint; },   // each comes and goes over a few seconds
  };
}

// How big the trace is, for a frame of w x h points drawn at `dpr` pixels a
// point: `share` of the pixel budget, never finer than the canvas itself.
function traceSize(w, h, dpr, phone, share, forced){
  const budget = (phone ? ROSE.TRACE_PX_PHONE : ROSE.TRACE_PX)*share;
  let k = forced > 0 ? forced : Math.sqrt(budget/Math.max(1, w*h));
  k = clamp(k, ROSE.TRACE_MIN, Math.max(ROSE.TRACE_MIN, forced > 0 ? forced : dpr));
  return { k: k, w: Math.max(2, Math.round(w*k)), h: Math.max(2, Math.round(h*k)) };
}

// The view: half the field of view across the short side (a tall phone frames
// it a little tighter, as Deep Field does), and the shadow's radius on screen.
function tanHalfFor(w, h){ return 0.55*clamp(Math.sqrt(w/h), 0.72, 1); }
function distFor(w, h, closer){ return (h > w ? ROSE.DIST_TALL : ROSE.DIST_WIDE)*(1 - ROSE.CLOSER*closer); }
function shadowRadius(dist, tanHalf, shortSide){
  const s = Math.min(0.999, B_CRIT/dist);
  return Math.tan(Math.asin(s))/tanHalf*shortSide/2;
}
// ...and the other way: how far off the eye is when the shadow is R points across the middle
function distForRadius(R, tanHalf, shortSide){ return B_CRIT/Math.sin(Math.atan(Math.max(1e-6, R)*tanHalf*2/shortSide)); }
// the eye's distance when it is `share` nearer than its seat (less than 0: farther)
function eyeDist(w, h, share){ return (h > w ? ROSE.DIST_TALL : ROSE.DIST_WIDE)*(1 - share); }
// A camera looking at the hole from (yaw, pitch, dist), rolled about its view.
function basis(yaw, pitch, roll, dist){
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const P = [dist*cp*Math.cos(yaw), dist*sp, dist*cp*Math.sin(yaw)];
  const F = [-P[0]/dist, -P[1]/dist, -P[2]/dist];
  const rl = Math.hypot(F[2], F[0]);
  let R = [-F[2]/rl, 0, F[0]/rl];
  let U = [R[1]*F[2] - R[2]*F[1], R[2]*F[0] - R[0]*F[2], R[0]*F[1] - R[1]*F[0]];
  if(roll){
    const c = Math.cos(roll), s = Math.sin(roll);
    const R2 = [R[0]*c + U[0]*s, R[1]*c + U[1]*s, R[2]*c + U[2]*s];
    U = [U[0]*c - R[0]*s, U[1]*c - R[1]*s, U[2]*c - R[2]*s];
    R = R2;
  }
  return { P: P, R: R, U: U, F: F };
}

// The petals: each on a slow orbit just over the disk, drifting in. `thr` is
// how full the treble must be before it shows; the first of them always do.
function createPetals(n, random){
  const rnd = random || Math.random;
  const list = [];
  const born = (p, fresh) => {
    p.r = fresh ? ROSE.PETAL_IN + rnd()*(ROSE.PETAL_OUT - ROSE.PETAL_IN) : ROSE.PETAL_OUT + rnd()*ROSE.PETAL_BORN;   // born again just beyond the rim, where nothing of it shows yet: it comes in out of the dark, never at once
    p.th = rnd()*TAU;
    p.y = 0.12 + rnd()*0.7;
    return p;
  };
  for(let i = 0; i < n; i++){
    list.push(born({ thr: i < n*0.18 ? 0 : 0.05 + 0.8*(i - n*0.18)/Math.max(1, n*0.82), size: 0.6 + rnd()*0.8,
                     rot: rnd()*TAU, rotV: (rnd() - 0.5)*0.9, flip: rnd()*TAU, flipV: 0.5 + rnd()*0.7,
                     tw: rnd()*TAU, twV: (0.45 + rnd()*0.5)*TAU }, true));
  }
  return {
    list: list,
    step(dt, level, reduce){
      const pace = reduce ? 0.25 : 1;
      for(const p of list){
        p.r -= (ROSE.PETAL_DRIFT + 0.3*level)*pace*dt*Math.sqrt(p.r/9);
        p.th += 2.2/(p.r*Math.sqrt(p.r))*pace*dt;               // round the hole the way the gas goes, quicker close in
        p.rot += p.rotV*pace*dt; p.flip += p.flipV*pace*dt;
        if(!reduce) p.tw += p.twV*dt;                            // its twinkle: under one a second
        if(p.r < ROSE.PETAL_IN) born(p, false);
      }
    },
  };
}
// How much of a petal's light shows at radius r: in over the outer stretch, out before the hole.
function petalFade(r){ return sstep(ROSE.PETAL_OUT, ROSE.PETAL_OUT - 2.2, r)*sstep(ROSE.PETAL_IN, ROSE.PETAL_IN + 1.8, r); }

// ---- the shaders ----------------------------------------------------------
const VS = 'attribute vec2 aPos;\nvoid main(){ gl_Position = vec4(aPos, 0.0, 1.0); }\n';
/* One ray per pixel, traced backwards around a Schwarzschild black hole.
   Units: the Schwarzschild radius is 1. The photon sphere is at r = 1.5 and
   light with impact parameter under 3*sqrt(3)/2 falls in. The disk is a thin
   sheet in the y = 0 plane. Colours are worked in linear light and only
   turned to screen values at the end. What comes out is solid: light on
   black, which the page adds to the stars. */
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2  uRes;
uniform vec3  uCam, uRight, uUp, uFwd;
uniform float uTanHalf;   // half the field of view across the short side
uniform float uTurn;      // the gas's own clock: 0 to 1 once in ${TURN_S} seconds, then round again
uniform float uArm;       // how far round the two arms of light have swept, radians
uniform float uSeed;      // the dither's seed (held still with Reduce Motion)
uniform float uGlow;      // 0..1, the bass: the haze swells
uniform float uRing;      // 0..1, the voice: the ring's soft halo
uniform float uWarm;      // 0..1, a chorus: toward gold
uniform float uFlare;     // 0..1, the ending's gold flare
uniform float uCore;      // 0..1, a warm album cover: the inner edge's orange reaches a little further out
uniform vec3  uC2, uC3, uC4;   // the disk's three outer colours (rose, mauve, the rim), turned toward the Colour mood
uniform vec4  uIriA;      // the ring's living colour: its four waves, how far each has drifted (radians)
uniform vec4  uIri;       // ...its leading colour, its lean toward the Colour mood, its spread (all in turns of the wheel), and its depth
uniform float uIriFlow;   // ...the clock its swirls flow by
uniform float uIriGain;   // ...and how bright it is in the black just inside the ring

const float PI     = 3.14159265;
const float R_IN   = 2.9;      // the disk, just inside the last stable orbit
const float R_OUT  = 12.0;
const float R_FAR  = 16.0;     // march inside this sphere; bend analytically outside
const float B_CRIT = 2.598076; // 3*sqrt(3)/2: the edge of the shadow
const int   STEPS  = 150;
const float BANDS  = ${BANDS.toFixed(1)};     // the disk's bands, to each e-fold of radius
const float LAPS   = ${(TURN_S/ROSE.FLOW_LAP_S*Math.pow(R_IN, 1.5)).toFixed(3)};   // Kepler: a band at radius r goes round LAPS/r^1.5 times in the gas clock's one turn

/* a hash without a lattice in it (after Dave Hoskins' hash12) */
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
/* value noise wrapping every N cells in x, so a pattern around a circle has no seam */
float pnoise(vec2 p, float N){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  float x0 = mod(i.x, N), x1 = mod(i.x + 1.0, N);
  return mix(mix(h21(vec2(x0, i.y)), h21(vec2(x1, i.y)), f.x), mix(h21(vec2(x0, i.y + 1.0)), h21(vec2(x1, i.y + 1.0)), f.x), f.y);
}
/* erf, near enough: tanh(1.2x), written out since GLSL ES 1.0 has no tanh */
float erfa(float x){ return 1.0 - 2.0/(exp(2.4055*clamp(x, -8.0, 8.0)) + 1.0); }

/* fine streaks of gas: long around the disk, thin across it.
   fine = 0 leaves out the finest, for images that lensing squeezes too thin to hold them.
   q is how much of the disk (in log r) one pixel of the trace covers there: a streak
   thinner than a pixel is left out, gently, instead of being drawn as a row of dots.
   That is what keeps a small trace soft and not speckled. */
float streaks(float a, float lr, float seed, float fine, float q){
  float f1 = 1.0 - smoothstep(0.7, 1.4, q*20.0);
  float f2 = fine*(1.0 - smoothstep(0.7, 1.4, q*46.0));
  float f3 = fine*fine*(1.0 - smoothstep(0.7, 1.4, q*92.0));
  float n = mix(0.5, pnoise(vec2(a*6.0 + seed, lr*20.0 + seed), 6.0), f1)*0.5;
  n += (f2 > 0.0 ? mix(0.5, pnoise(vec2(a*12.0 + seed, lr*46.0), 12.0), f2) : 0.5)*0.32;
  n += (f3 > 0.0 ? mix(0.5, pnoise(vec2(a*24.0, lr*92.0 + seed), 24.0), f3) : 0.5)*0.18;
  return n;
}

/* hottest inner edge to cool outer rim: champagne white, gold, rose, soft mauve.
   A chorus and the ending's flare carry the gold further out; the three outer
   colours arrive already turned toward the Colour mood. */
vec3 palette(float u){
  float v = max(0.0, u - 0.10*uWarm - 0.14*uFlare);
  vec3 c = mix(vec3(1.0, .82, .80), vec3(1.0, .62, .40), smoothstep(0.0, 0.07, v));
  c = mix(c, uC2, smoothstep(0.05 + ${ROSE.CORE.toFixed(3)}*uCore, 0.2 + ${ROSE.CORE_WIDE.toFixed(3)}*uCore, v));   // a warm cover: the orange holds further out before the rose comes in (the inside only; the bands beyond are not moved)
  c = mix(c, uC3, smoothstep(0.30, 0.72, v));
  c = mix(c, uC4, smoothstep(0.70, 1.0, v));
  return mix(c, vec3(1.0, .72, .34)*max(c.r, max(c.g, c.b)), 0.45*uFlare);
}

/* The disk where a ray crosses its plane: colour and cover.
   s is how far the ray has come from the eye, to quiet the disk right underfoot;
   fine is how much fine detail the image can hold; pix is the angle one pixel covers. */
vec4 disk(vec3 p, vec3 dir, float s, float fine, float pix){
  float r = length(p.xz);
  if (r < R_IN - 0.3 || r > R_OUT) return vec4(0.0);
  // how far across the disk one pixel reaches here: its own width, stretched along the ray's lean
  float vy = max(abs(dir.y), 0.03);
  float c = dot(p.xz/r, dir.xz/max(length(dir.xz), 1e-4));
  float q = pix*s*sqrt(c*c/(vy*vy) + 1.0 - c*c)/r;
  float edge = smoothstep(R_IN - 0.3, R_IN + 0.3, r) * (1.0 - smoothstep(R_OUT - 5.0, R_OUT, r));
  float phi = atan(p.z, p.x);
  float lr = log(r);
  // The disk is bands, as Saturn's rings are, and each band orbits at the speed Kepler gives its own radius:
  // the inner ones lap the outer. Within a band the gas turns as one, so its streaks never wind up or smear;
  // where two bands meet the streaks fade out (no tearing), and some meet across a darker gap.
  // Each band goes round a whole number of times in the clock's one turn, so the clock starts again unseen.
  float soft = clamp(q*BANDS, 0.05, 0.5);                       // one pixel, in bands: nothing is drawn sharper than this
  float xb = (lr - ${BAND_LR0.toFixed(2)})*BANDS, bi = floor(xb), bf = xb - bi;
  float rc = exp(${BAND_LR0.toFixed(2)} + (bi + 0.5)/BANDS);
  float turn = fract(floor(LAPS/(rc*sqrt(rc)) + 0.5)*uTurn);
  float n = streaks(phi/(2.0*PI) - turn + h21(vec2(bi, 5.7)), lr, 0.0, fine, q);
  n = mix(0.5, n, smoothstep(0.0, 0.14 + soft, bf)*smoothstep(0.0, 0.14 + soft, 1.0 - bf));
  n = mix(0.5, smoothstep(0.18, 0.86, n), 0.25 + 0.75*fine);
  // how bright each band is, and the gaps: read about the nearest meeting of two bands
  float xs = xb + 0.5, bj = floor(xs), bg = xs - bj - 0.5;
  float gain = mix(0.70 + 0.60*h21(vec2(bj - 1.0, 7.3)), 0.70 + 0.60*h21(vec2(bj, 7.3)), smoothstep(-soft, soft, bg));
  float gw = 0.05 + 0.17*h21(vec2(bj, 11.7));
  float gap = 0.85*smoothstep(0.42, 0.92, h21(vec2(bj, 3.1)))*(1.0 - smoothstep(gw, gw + 2.0*soft, abs(bg)))*gw/(gw + 0.6*soft);
  float seen = 1.0 - smoothstep(0.5, 1.2, q*BANDS);            // bands thinner than a pixel melt into their average
  float band = mix(0.94, gain*(1.0 - gap), seen);
  // some bands are purple, a little deeper than the rose beside them: each route can be told from its neighbour, and seen to flow
  float pur = mix(smoothstep(${ROSE.PURPLE_FROM.toFixed(2)}, ${(ROSE.PURPLE_FROM + 0.22).toFixed(2)}, h21(vec2(bj - 1.0, 19.3))), smoothstep(${ROSE.PURPLE_FROM.toFixed(2)}, ${(ROSE.PURPLE_FROM + 0.22).toFixed(2)}, h21(vec2(bj, 19.3))), smoothstep(-soft, soft, bg))*seen;
  float u = clamp((r - R_IN)/(R_OUT - R_IN), 0.0, 1.0);
  // Doppler: gas coming towards us is brighter and hotter, gas going away dimmer and deeper
  vec3 t = vec3(-p.z, 0.0, p.x)/r;
  float beta = sqrt(0.5/max(r - 1.0, 0.6));
  float dop = sqrt(1.0 - beta*beta)/(1.0 - beta*dot(t, -dir));
  float boost = mix(1.0, dop*dop*dop, 0.45);
  vec3 col = palette(clamp(u - 0.1*(dop - 1.0), 0.0, 1.0));
  pur *= smoothstep(0.015, 0.10, u)*(1.0 - ${(1 - ROSE.PURPLE_RIM).toFixed(2)}*smoothstep(0.30, 0.70, u));   // (the gold inner edge stays gold; further out, where the disk is mauve already, the rose keeps the upper hand)
  col = mix(col, mix(vec3(${ROSE.PURPLE.map(v => v.toFixed(3)).join(', ')}), uC4, 0.3), ${ROSE.PURPLE_MIX.toFixed(2)}*pur);
  // two soft arms of light sweep round the disk together, a slow rose spiral
  float arm = 0.5 + 0.5*cos(2.0*(phi - uArm) - 3.2*lr);
  float sweep = 0.8 + 0.55*arm*arm;
  float bright = 2.4*pow(R_IN/r, 2.2) * (0.22 + 1.25*n) * boost * edge * sweep * band;
  bright *= 1.0 - ${ROSE.PURPLE_DEEP.toFixed(2)}*pur;
  bright *= 1.0 + ${ROSE.GLOW_DISK.toFixed(3)}*uGlow + 0.3*uFlare;   // the disk breathes a little with the bass, and lifts for the ending
  // close underfoot the near disk would fill the view: dim it and let it thin
  float near = smoothstep(0.8, 6.0, s);
  bright *= mix(0.07, 1.0, near);
  col = mix(vec3(.8, .3, .5), col, near);    // and keep what is left of it rose, not brown
  float alpha = edge * (0.95 - 0.45*u) * (0.55 + 0.45*n) * mix(0.55, 1.0, near) * (1.0 - 0.75*gap*seen);   // (a gap lets the sky and the dark through)
  return vec4(col*bright, clamp(alpha, 0.0, 1.0));
}

/* The ring's living colour: the same sum as the page's hueAt(), so the thin line
   (drawn by the page) and the light inside it are one pattern. warp is the swirl. */
float iriHue(float ang, float warp){
  float w = 0.55*sin(ang + uIriA.x) + 0.30*sin(2.0*ang - uIriA.y) + 0.15*sin(3.0*ang + uIriA.z);
  return uIri.x + uIri.y*(0.5 + 0.5*sin(2.0*ang + uIriA.w)) + uIri.z*(w + warp);
}
vec3 iriCol(float h, float sat){
  vec3 k = clamp(abs(mod(h*6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  k = mix(vec3(1.0), k, sat);
  return k*k;                               // to linear light, near enough
}

/* Linear light to screen. Dim and mid tones keep their hue (so rose stays rose);
   only the brightest light burns through to white, as film does. */
vec3 tone(vec3 c){
  float L = dot(c, vec3(.2126, .7152, .0722));
  vec3 hue = c*((1.0 - exp(-1.4*L))/max(L, 1e-4));
  hue /= max(1.0, max(hue.r, max(hue.g, hue.b)));
  vec3 burn = (1.0 - exp(-1.4*c))*vec3(1.0, .95, .94);   // white, with a blush in it
  return mix(hue, burn, smoothstep(0.8, 3.2, L));
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/(0.5*min(uRes.x, uRes.y))*uTanHalf;
  vec3 d = normalize(uFwd + uv.x*uRight + uv.y*uUp);
  vec3 p = uCam;
  vec3 col = vec3(0.0), glow = vec3(0.0);
  float T = 1.0;                             // how much of what lies behind still shows
  float s = 0.0;                             // distance travelled from the eye
  float b = length(cross(p, d));             // impact parameter, kept for the whole ray
  float ingoing = -dot(p, d);
  bool escaped = false;
  float pix = uTanHalf/(0.5*min(uRes.x, uRes.y));   // the angle one pixel of this trace covers
  float camDist = length(uCam);
  float pixB = pix*camDist;                         // ...and how much of b, at the hole
  vec2 camSide = normalize(uCam.xz);                // the side of the disk the eye is on
  vec3 hazeCol = mix(vec3(1.0, .42, .55), vec3(1.0, .60, .36), clamp(0.45*uWarm + uFlare, 0.0, 1.0));
  float hazeGain = 0.07*(1.0 + ${ROSE.GLOW_HAZE.toFixed(3)}*uGlow + 0.9*uFlare);

  if (b > R_FAR){
    escaped = true;                          // passes far from the hole: nothing of the disk is on its way
  } else {
    float r0 = length(p);
    if (r0 > R_FAR){                         // skip the empty space out to the far sphere
      float pd = dot(p, d);
      s = -pd - sqrt(max(pd*pd - (r0*r0 - R_FAR*R_FAR), 0.0));
      p += d*s;
    }
    float h2 = b*b;
    vec3 v = d;
    vec3 acc = -1.5*h2*p/pow(dot(p, p), 2.5);
    for (int i = 0; i < STEPS; i++){
      float r = length(p);
      float dt = clamp(0.13*(r - 1.0), 0.02, 0.9);  // small steps where space is steep, long ones where it is flat
      vec3 pp = p;
      p += v*dt + 0.5*acc*dt*dt;
      vec3 acc2 = -1.5*h2*p/pow(dot(p, p), 2.5);
      v += 0.5*(acc + acc2)*dt;
      acc = acc2;
      s += dt;
      // a soft rose haze either side of the disk plane; it is what makes the disk glow.
      // Its gaussian profile is integrated exactly across each step, so the steps never show as bands.
      float rz = length(0.5*(pp.xz + p.xz));
      float hh = 0.35 + 0.1*rz;
      float y0 = pp.y/hh, y1 = p.y/hh, dy = y1 - y0;
      float hz = abs(dy) > 1e-3 ? 0.8862*(erfa(y1) - erfa(y0))/dy : exp(-y0*y0);
      hz *= smoothstep(R_IN - 1.0, R_IN + 1.2, rz)*(1.0 - smoothstep(R_OUT - 4.0, R_OUT + 1.0, rz));
      glow += T*hazeCol*hz*hazeGain*dt/(rz*rz + 0.5)*smoothstep(0.5, 5.0, s);
      // crossing the disk plane
      if (pp.y*p.y < 0.0){
        float f = pp.y/(pp.y - p.y);
        vec3 hp = mix(pp, p, f);
        // the far side, arched over the hole, is squeezed by the bending: a pixel covers more of it
        float squeeze = 1.0 + (1.0 - smoothstep(-2.0, 0.0, dot(hp.xz, camSide)))*(1.1*(1.0 - smoothstep(3.0, 8.0, b)) + 2.5*(1.0 - smoothstep(3.0, 3.8, b)));   // most of all its underside, bent round below the hole
        float sc = s - dt*(1.0 - f);                   // how far the ray had come when it crossed
        vec4 dk = disk(hp, normalize(v), sc, smoothstep(0.04, 0.5, abs(b - B_CRIT)), pix*squeeze);
        // the images of light that wound round many times crowd into the ring's own
        // width, too fine for any pixel; the ring (drawn over this picture) stands in for them.
        // Not the near side of the disk, met before the hole: that passes in front of the ring, whole.
        if (sc > camDist) dk *= smoothstep(max(0.008, 0.6*pixB), max(0.045, 2.5*pixB), abs(b - B_CRIT));
        col += T*dk.rgb*dk.a;
        T *= 1.0 - dk.a;
      }
      r = length(p);
      if (r < 1.0) break;                              // fallen in
      if (r > R_FAR && dot(p, v) > 0.0){ escaped = true; break; }
      if (T < 0.02) break;
    }
  }

  // The haze only counts on rays that come back out or meet the disk:
  // a ray that falls in with nothing in front of it stays perfectly black.
  if (escaped || T < 0.97) col += glow;

  // the photon ring's soft halo, outside the shadow's edge (its crisp line is drawn over this picture)
  if (ingoing > 0.0){
    float db = b - B_CRIT;
    float halo = db > 0.0 ? exp(-db*7.0)*0.07*smoothstep(0.0, 2.0*pixB, db) : 0.0;   // it rises from nothing at the edge, over a pixel or two
    float ang = atan(uv.y, uv.x);
    vec3 lead = iriCol(iriHue(ang, 0.0), uIri.w);
    lead = mix(vec3(1.0, .55, .62), lead*(0.55/max(dot(lead, vec3(.2126, .7152, .0722)), 0.12)), 0.7);   // the halo takes the ring's colour there, at the light it always had
    col += T*T*halo*(0.45 + 1.1*uRing)*mix(lead, vec3(1.0, .70, .42), uFlare);
    // the black just inside the ring: colour like oil on metal, in slow swirls that drift round it,
    // brightest at the ring and gone a little way in. The hole's heart stays black.
    float rad = -db/(B_CRIT*${ROSE.IRI_IN.toFixed(3)});
    if (rad > 0.0 && rad < 1.0 && uIriGain > 0.0){
      float a = ang/(2.0*PI);
      float n1 = pnoise(vec2((a + 0.16*rad)*10.0 + uIriFlow*0.060, rad*2.6 - uIriFlow*0.080), 10.0);
      float n2 = pnoise(vec2((a - 0.22*rad + 0.04*n1)*16.0 - uIriFlow*0.100, rad*3.4 + uIriFlow*0.060 + 1.6*n1), 16.0);
      float n = 0.55*n1 + 0.45*n2;
      float vein = 1.0 - abs(2.0*n2 - 1.0); vein *= vein*vein;      // thin threads of light inside it
      float fall = 1.0 - rad; fall = fall*fall*(0.3 + 0.7*fall);
      vec3 c = iriCol(iriHue(ang + 0.9*rad, 3.0*(n - 0.5)*smoothstep(0.0, 0.25, rad)), 0.86*uIri.w);
      c = mix(c, vec3(1.0, .72, .34)*max(c.r, max(c.g, c.b)), 0.8*uFlare);
      float body = smoothstep(0.25, 0.8, n);                        // pools and gaps, like oil: not an even band
      col += T*T*c*uIriGain*fall*(0.16 + 1.25*body + 1.3*vein*fall)*smoothstep(0.0, 1.5*pixB, -db);
    }
  }

  col = tone(col*1.05);
  vec2 q = gl_FragCoord.xy/uRes - 0.5;
  col *= 1.0 - 0.35*dot(q, q);               // a little vignette
  // grade: richer colour and a toe, so faint haze sinks to black and the disk glows instead of looking chalky
  col = max(mix(vec3(dot(col, vec3(.2126, .7152, .0722))), col, 1.3), 0.0);
  col = col*col/(col + 0.03);
  col = pow(col, vec3(0.4545));
  // a grain of dither against banding, but not on true black
  if (col.r + col.g + col.b > 0.01) col += (h21(gl_FragCoord.xy + uSeed) - 0.5)/255.0;
  col = clamp(col, 0.0, 1.0);
  // solid: light on black, to be laid over the stars as light (no see-through pixels)
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---- the flat pictures ----------------------------------------------------
// The stars: a still sky, baked once as a square tile whose edges meet, so it
// can be laid side by side and the eye can turn any way under it: the sky
// leans with the eye's lean and slides as the eye goes round and over the
// hole. Solid on black (no see-through pixels: Safari keeps those poorly),
// most of them faint.
function starSide(w, h){ return clamp(Math.round(Math.max(w, h)*0.8), 500, 1300); }
function bakeStars(doc, S, dpr){
  const c = doc.createElement('canvas');
  c.width = c.height = Math.round(S*dpr);
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.scale(c.width/S, c.width/S);
  const rnd = mulberry32(20261211);
  const n = Math.round(S*S/ROSE.STAR_AREA);
  g.globalCompositeOperation = 'lighter';
  for(let i = 0; i < n; i++){
    const x = rnd()*S, y = rnd()*S;
    let m = rnd(); m = m*m*m*m;                                // most stars faint, a few bright
    const warm = rnd();
    const lum = 0.10 + 0.75*m;
    const r = Math.round(255*lum*(0.72 + 0.28*warm)), gg = Math.round(255*lum*(0.78 + 0.04*warm)), bb = Math.round(255*lum*(1.0 - 0.30*warm));
    const rad = 0.45 + 0.75*m;
    for(let ax = -1; ax <= 1; ax++) for(let ay = -1; ay <= 1; ay++){   // a star by an edge is drawn on the far edge too: the tile has no seam
      const X = x + ax*S, Y = y + ay*S;
      if(X < -4 || Y < -4 || X > S + 4 || Y > S + 4) continue;
      g.fillStyle = 'rgb(' + Math.round(r*0.22) + ',' + Math.round(gg*0.22) + ',' + Math.round(bb*0.22) + ')';
      g.beginPath(); g.arc(X, Y, rad*2.1, 0, TAU); g.fill();  // a soft skirt
      g.fillStyle = 'rgb(' + r + ',' + gg + ',' + bb + ')';
      g.beginPath(); g.arc(X, Y, rad, 0, TAU); g.fill();
    }
  }
  return c;
}
// Where the sky is for an eye at (yaw, pitch) leaning by roll: how far the tile has slid (points) and its lean (radians).
// `sc` is the screen's points per unit of tangent. (A star straight ahead moves the way a real one would.)
// How long the band of the disk that holds radius r takes to go once round, seconds (the shader's own sum, for the checks).
function bandLapS(r){
  const rc = Math.exp(BAND_LR0 + (Math.floor((Math.log(r) - BAND_LR0)*BANDS) + 0.5)/BANDS);
  return TURN_S/Math.floor(TURN_S/ROSE.FLOW_LAP_S*Math.pow(R_IN, 1.5)/(rc*Math.sqrt(rc)) + 0.5);
}
function skyAt(yaw, pitchDeg, rollDeg, sc){
  return { x: -(yaw - ROSE.YAW)*sc*ROSE.STAR_SLIDE, y: -(pitchDeg - ROSE.PITCH)*DEG*sc*ROSE.STAR_SLIDE, lean: rollDeg*DEG };
}
// A petal: a small leaf of soft light, solid on black, laid on with 'lighter'.
function bakePetal(doc, rgb){
  const S = 48, c = doc.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter';
  const leaf = (k, a) => {
    g.save(); g.translate(S/2, S/2); g.scale(k, k);
    g.beginPath(); g.moveTo(0, -19); g.bezierCurveTo(13, -9, 11, 10, 0, 19); g.bezierCurveTo(-11, 10, -13, -9, 0, -19); g.closePath();
    g.fillStyle = 'rgb(' + rgb.map(v => Math.round(v*a)).join(',') + ')'; g.fill(); g.restore();
  };
  leaf(1.0, 0.10); leaf(0.86, 0.14); leaf(0.72, 0.18); leaf(0.56, 0.24); leaf(0.38, 0.30);
  g.fillStyle = 'rgb(70,58,56)'; g.beginPath(); g.arc(S/2, S/2 - 2, 2.2, 0, TAU); g.fill();   // a small pale heart
  return c;
}

// A glint: a small soft spark of warm white, solid on black, laid on with 'lighter'.
function bakeGlint(doc){
  const S = 32, c = doc.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const gr = g.createRadialGradient(S/2, S/2, 0, S/2, S/2, S/2);
  gr.addColorStop(0, 'rgb(255,250,244)'); gr.addColorStop(0.18, 'rgb(190,176,170)'); gr.addColorStop(0.5, 'rgb(48,42,44)'); gr.addColorStop(1, 'rgb(0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return c;
}

// ---- the scene ------------------------------------------------------------
function create(doc){
  const cv = doc.createElement('canvas');
  const opts = { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' };   // a solid picture: Safari keeps see-through canvas pixels poorly
  let gl = cv.getContext('webgl', opts) || cv.getContext('experimental-webgl', opts);
  if(!gl) throw new Error('Rose Black Hole: no WebGL');
  let lost = false;
  const onLost = e => { e.preventDefault(); lost = true; };
  cv.addEventListener('webglcontextlost', onLost);
  const U = {};
  try {
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Rose Black Hole: ' + gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Rose Black Hole: ' + gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  for(const n of ['uRes','uCam','uRight','uUp','uFwd','uTanHalf','uTurn','uArm','uSeed','uGlow','uRing','uWarm','uFlare','uCore','uC2','uC3','uC4','uIriA','uIri','uIriFlow','uIriGain']) U[n] = gl.getUniformLocation(prog, n);
  } catch(e){                                                  // it could not be made (a lost context, a shader this GPU will not take): what was begun is given back
    cv.removeEventListener('webglcontextlost', onLost);
    try{ const ext = gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e2){}
    cv.width = cv.height = 1;
    throw e;
  }

  const ears = createEars(), sway = createSway(), dial = createDial(), camera = createCamera(), iris = createIris(mulberry32(11));
  const glintPic = bakeGlint(doc), ringHue = new Float32Array(ROSE.IRI_STOPS + 1), ringDim = new Float32Array(ROSE.IRI_STOPS + 1);
  const petalsRose = bakePetal(doc, [255, 132, 172]), petalsGold = bakePetal(doc, [255, 204, 128]);
  let petals = null, petalN = 0, petalShare = -1;
  let stars = null, starsKey = '';
  let mid = null, midCtx = null;                               // the trace at twice its size: the first of two steps up to the screen
  let veil = null, veilCtx = null;                             // how much of the sky shows through the disk: white where there is none of it, dark where it is bright
  let last = 0, tGas = 30, arm = 0, open = 0, tint = null, core = 0;
  let seen = null;                                             // the last frame's size, for the dial's question
  const stats = { k: 0, tw: 0, th: 0, level: 0, max: dial.state.max, petals: 0 };

  function frame(ctx, now, o){
    if(lost || gl.isContextLost()) throw new Error('Rose Black Hole: its 3D picture was lost');
    const w = o.w, h = o.h, dpr = Math.max(1, o.dpr || 1);
    if(!(w > 0 && h > 0)) return;                               // a window of no size: nothing to draw into
    const away = last ? now - last : Infinity;
    const fresh = away > 1000;                                  // just come on screen, or back after a pause
    const dt = fresh ? 0.016 : Math.min(0.1, away/1000);
    last = now;
    if(fresh) dial.open(now);
    if(away > ROSE.OPEN_AFTER_S*1000) open = 0;                 // a real arrival comes out of the dark; a stalled moment does not go dark again
    open = Math.min(1, open + dt/ROSE.OPEN_S);
    const reduce = !!o.reduce;
    const e = ears.step(dt, o);
    const sw = sway.step(dt, o.beatMs || 0, !!o.playing, reduce);
    dial.step(now, o.gapMs || 16, o.budgetMs || 16.7, o.mayClimb !== false);

    // the gas's clock and the arms' sweep (kept small, so a long evening loses no precision)
    tGas += dt*e.spin; if(tGas > TURN_S) tGas -= TURN_S;
    arm += 0.21*dt*e.spin; if(arm > Math.PI) arm -= Math.PI;

    // the Colour mood, eased
    const want = tintStops(o.tint, ROSE.TINT);
    if(!tint) tint = want;
    else { const k = 1 - Math.exp(-dt/ROSE.TINT_S); for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) tint[i][j] += (want[i][j] - tint[i][j])*k; }

    core += (clamp01(o.core || 0) - core)*(1 - Math.exp(-dt/ROSE.TINT_S));   // a warm album cover, eased the same way

    // the ring's living colour
    iris.step(dt, e.glow, e.warm, o.tint, reduce, dial.glints());
    const ir = iris.state;

    // the eye: where its dance has it (or, for a script, where it is told to be)
    const zone = o.zone && o.zone.bottom > o.zone.top ? o.zone : null;
    const tanHalf = tanHalfFor(w, h), short = Math.min(w, h), cx = w/2, cy = h/2;
    const eye = camera.step(dt, { playing: o.playing, reduce: reduce, beatMs: o.beatMs, bass: o.bass, voice: o.voice, treble: o.treble,
                                  chorus: o.chorus, warm: o.warm, song: o.song, surgeAt: o.surgeAt, words: !!zone, dance: o.dance }, e, sw);
    const at = o.cam || eye;
    let dist = eyeDist(w, h, at.closer);
    // with lyrics on, the ring's top never goes up behind the words: the eye comes no nearer than that
    if(zone && !o.cam){
      const room = Math.max(shadowRadius(eyeDist(w, h, ROSE.CLOSER), tanHalf, short), cy - zone.bottom - 8);
      dist = Math.max(dist, distForRadius(room, tanHalf, short));
    }
    const pitch = at.pitch, roll = at.roll, yaw = at.yaw === undefined ? ROSE.YAW : at.yaw;
    const B = basis(yaw, pitch*DEG, roll*DEG, dist);

    // the trace
    const tr = traceSize(w, h, dpr, !!o.phone, dial.trace(), o.trace || 0);
    seen = { w: w, h: h, dpr: dpr, phone: !!o.phone, forced: o.trace || 0 };
    if(cv.width !== tr.w || cv.height !== tr.h){ cv.width = tr.w; cv.height = tr.h; gl.viewport(0, 0, tr.w, tr.h); }
    gl.uniform2f(U.uRes, tr.w, tr.h);
    gl.uniform3f(U.uCam, B.P[0], B.P[1], B.P[2]);
    gl.uniform3f(U.uRight, B.R[0], B.R[1], B.R[2]);
    gl.uniform3f(U.uUp, B.U[0], B.U[1], B.U[2]);
    gl.uniform3f(U.uFwd, B.F[0], B.F[1], B.F[2]);
    gl.uniform1f(U.uTanHalf, tanHalf);
    gl.uniform1f(U.uTurn, tGas/TURN_S);
    gl.uniform1f(U.uArm, arm);
    gl.uniform1f(U.uSeed, reduce ? 0.37 : (now*0.001) % 1);
    gl.uniform1f(U.uGlow, e.glow);
    gl.uniform1f(U.uRing, e.ring);
    gl.uniform1f(U.uWarm, e.warm*ROSE.WARM);
    gl.uniform1f(U.uFlare, e.flare);
    gl.uniform1f(U.uCore, core);
    gl.uniform3f(U.uC2, tint[0][0], tint[0][1], tint[0][2]);
    gl.uniform3f(U.uC3, tint[1][0], tint[1][1], tint[1][2]);
    gl.uniform3f(U.uC4, tint[2][0], tint[2][1], tint[2][2]);
    gl.uniform4f(U.uIriA, ir.a[0], ir.a[1], ir.a[2], ir.a[3]);
    gl.uniform4f(U.uIri, ir.hue/360, ir.lean/360, ir.spread/360, ir.sat);
    gl.uniform1f(U.uIriFlow, ir.flow);
    gl.uniform1f(U.uIriGain, ROSE.IRI_GAIN*(0.45 + 0.75*e.ring)*(1 + 0.25*e.warm));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // the flat pictures, and the trace laid over them
    const key = w + 'x' + h + '@' + dpr.toFixed(3);
    const S = starSide(w, h);
    if(key !== starsKey){ if(stars) stars.width = stars.height = 0; stars = bakeStars(doc, S, Math.min(dpr, 2700/S)); starsKey = key; }
    const R = shadowRadius(dist, tanHalf, short), sc = short/2/tanHalf;
    ctx.save();
    try {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the sky: it leans with the eye and slides as the eye goes round and over the hole
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    {
      const sky = skyAt(yaw, pitch, roll, sc), half = Math.hypot(w, h)/2 + 2;
      const ox = ((sky.x % S) + S) % S, oy = ((sky.y % S) + S) % S;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(sky.lean);
      for(let ty = oy - S*Math.ceil((half + oy)/S); ty < half; ty += S)
        for(let tx = ox - S*Math.ceil((half + ox)/S); tx < half; tx += S) ctx.drawImage(stars, tx, ty, S, S);
      ctx.restore();
    }
    // The disk hides the stars behind it (they are laid on as light, and would shine through it, and slide
    // across it as the eye turns). A small grey picture of the trace does it: white where the trace is dark,
    // dark where it is bright (one less its brightness, four times over), and the sky is multiplied by it.
    {
      const vw = Math.max(2, tr.w >> 1), vh = Math.max(2, tr.h >> 1);
      if(!veil){ veil = doc.createElement('canvas'); veilCtx = veil.getContext('2d', { alpha: false }); }
      if(veil.width !== vw || veil.height !== vh){ veil.width = vw; veil.height = vh; }
      const v = veilCtx;
      v.globalAlpha = 1; v.imageSmoothingEnabled = true;
      v.globalCompositeOperation = 'source-over'; v.fillStyle = '#fff'; v.fillRect(0, 0, vw, vh);
      v.globalCompositeOperation = 'luminosity'; v.drawImage(cv, 0, 0, vw, vh);        // grey: the trace's brightness
      v.globalCompositeOperation = 'difference'; v.fillRect(0, 0, vw, vh);             // one less it
      v.globalCompositeOperation = 'multiply'; v.drawImage(veil, 0, 0); v.drawImage(veil, 0, 0);   // twice over, and twice again
      ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(veil, 0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    // the ending's flare: a soft gold light in the space round the hole, under the disk
    if(e.flare > 0.004){
      const fr = Math.min(w, h)*0.8, g = ctx.createRadialGradient(cx, cy, R*0.9, cx, cy, fr);
      g.addColorStop(0, 'rgba(255,206,138,' + (0.26*e.flare).toFixed(4) + ')');
      g.addColorStop(0.35, 'rgba(255,170,120,' + (0.10*e.flare).toFixed(4) + ')');
      g.addColorStop(1, 'rgba(255,150,120,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    // the shadow: true black, and round at any size
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, R - 0.4), 0, TAU); ctx.fill();
    // the disk, its far side arched over the hole, its haze: light, added to what is there. Small as
    // it is traced, it is brought up to the screen in two steps (to twice its size, then the rest):
    // one long stretch draws small stairs along every thin streak, two shorter ones draw them smooth.
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    if(w*dpr/tr.w > ROSE.TWO_STEP){
      if(!mid){ mid = doc.createElement('canvas'); midCtx = mid.getContext('2d', { alpha: false }); }
      if(mid.width !== tr.w*2 || mid.height !== tr.h*2){ mid.width = tr.w*2; mid.height = tr.h*2; }
      midCtx.imageSmoothingEnabled = true;
      midCtx.drawImage(cv, 0, 0, mid.width, mid.height);
      ctx.drawImage(mid, 0, 0, w, h);
    } else ctx.drawImage(cv, 0, 0, w, h);
    // the photon ring, over it: a crisp line of living colour, a soft one round it. The voice is its
    // light. Below where the near side of the disk crosses the hole it is behind the gas, and dimmer.
    const ring = e.ring*(1 + 0.25*e.flare);
    const cross = clamp01(0.5 + 0.5*R_IN*Math.sin(pitch*DEG)/(dist - R_IN*Math.cos(pitch*DEG))/(B_CRIT/dist));   // where it crosses, from the ring's top (0) to its foot (1)
    const behind = th => 1 - (1 - ROSE.RING_BEHIND)*clamp01((0.5 + 0.5*Math.sin(th) - (cross - 0.05))/0.12);   // th: round the ring as the canvas turns (clockwise from the right)
    const N = ROSE.IRI_STOPS, conic = typeof ctx.createConicGradient === 'function';
    for(let i = 0; i <= N; i++){ const th = TAU*i/N; ringHue[i] = iris.hueAt(-th); ringDim[i] = behind(th); }
    const gold = 0.8*e.flare;                                    // the ending: the ring goes gold with the flare, as it always did
    const paint = (i, sat, lit, a) => {
      const c = hslToRgb(ringHue[i], sat, lit);
      return 'rgba(' + Math.round(255*(c[0] + (1.0 - c[0])*gold)) + ',' + Math.round(255*(c[1] + (0.86 - c[1])*gold)) + ',' + Math.round(255*(c[2] + (0.66 - c[2])*gold)) + ',' + Math.min(1, a*ringDim[i]).toFixed(4) + ')';
    };
    const line = (width, sat, lit, a) => {
      ctx.lineWidth = width;
      if(conic){
        const gr = ctx.createConicGradient(0, cx, cy);
        for(let i = 0; i <= N; i++) gr.addColorStop(i/N, paint(i, sat, lit, a));
        ctx.strokeStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      } else for(let i = 0; i < N; i++){                         // an older browser: the same colours, a short arc each (added as light, the joins do not show)
        ctx.strokeStyle = paint(i, sat, lit, a); ctx.beginPath(); ctx.arc(cx, cy, R, TAU*(i - 0.5)/N, TAU*(i + 0.5)/N); ctx.stroke();
      }
    };
    line(5.5 + 2.5*ring, ir.sat, 0.60, 0.12*ring);
    line(2.6, ir.sat, 0.66, 0.28*ring);
    line(1.2, Math.min(1, ir.sat + 0.1), 0.80, 0.92*ring);
    // small glints slide along it, each coming and going over a few seconds
    let glintsOn = 0;
    if(ir.glint > 0.01){
      const gu = Math.max(0.8, Math.min(w, h)/900);
      for(const q of ir.glints){
        const a = iris.glintLight(q)*ROSE.GLINT_BRIGHT*(0.55 + 0.45*ring)*behind(-q.th)*(1 - 0.5*e.flare);
        if(a < 0.01) continue;
        ctx.save();
        ctx.translate(cx + R*Math.cos(q.th), cy - R*Math.sin(q.th)); ctx.rotate(-q.th + Math.PI/2);
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(glintPic, -11*gu, -3*gu, 22*gu, 6*gu);     // long along the ring...
        ctx.drawImage(glintPic, -3.2*gu, -3.2*gu, 6.4*gu, 6.4*gu);   // ...with a small round heart
        ctx.restore();
        glintsOn++;
      }
    }
    stats.glints = glintsOn;

    // the petals, over it all
    const wantN = o.phone ? ROSE.PETALS_PHONE : ROSE.PETALS;
    if(!petals || petalN !== wantN){ petals = createPetals(wantN, mulberry32(7)); petalN = wantN; }
    petals.step(dt, e.petals, reduce);
    if(petalShare < 0 || fresh) petalShare = dial.petals();
    petalShare += (dial.petals() - petalShare)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // the dial's step is eased: petals leave and come back over seconds
    const shareN = petalShare*wantN, shown = Math.min(wantN, Math.ceil(shareN + 5));
    const unit = Math.min(w, h)/900;                             // a petal's size goes with the screen
    ctx.globalCompositeOperation = 'lighter';
    let drawn = 0;
    for(let i = 0; i < shown; i++){
      const p = petals.list[i];
      let a = sstep(p.thr, p.thr + 0.14, e.petals)*petalFade(p.r)*sstep(i - 5, i + 1, shareN);   // the last few of the share are fainter, so one leaving is a fade
      if(a < 0.01) continue;
      const X = p.r*Math.cos(p.th), Z = p.r*Math.sin(p.th);
      const vx = X - B.P[0], vy = p.y - B.P[1], vz = Z - B.P[2];
      const z = vx*B.F[0] + vy*B.F[1] + vz*B.F[2];
      if(z < 2.5) continue;
      const x = cx + (vx*B.R[0] + vy*B.R[1] + vz*B.R[2])*sc/z, y = cy - (vx*B.U[0] + vy*B.U[1] + vz*B.U[2])*sc/z;
      if(x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      a *= sstep(R*1.15, R*1.9, Math.hypot(x - cx, y - cy));      // gone before the shadow: it falls in
      a *= sstep(2.5, 6, z);                                      // and one the eye comes right up to fades, it never sweeps across the view
      if(zone){ const inside = sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y)); a *= 1 - (1 - ROSE.PETAL_WORDS)*inside; }
      a *= ROSE.PETAL_BRIGHT*(0.78 + 0.22*Math.sin(p.tw));
      if(a < 0.01) continue;
      const size = (7 + 6*p.size)*unit*Math.min(2.6, eyeDist(w, h, 0)/z)*(0.75 + 0.25*e.petals);
      ctx.save();
      ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(0.45 + 0.55*Math.abs(Math.cos(p.flip)), 1);
      if(e.flare < 0.98){ ctx.globalAlpha = Math.min(1, a*(1 - e.flare)); ctx.drawImage(petalsRose, -size/2, -size/2, size, size); }
      if(e.flare > 0.02){ ctx.globalAlpha = Math.min(1, a*e.flare); ctx.drawImage(petalsGold, -size/2, -size/2, size, size); }
      ctx.restore();
      drawn++;
    }
    // it comes out of the dark
    if(open < 1){ const k = 1 - open; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k*k*(3 - 2*k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); }
    stats.k = tr.k; stats.tw = tr.w; stats.th = tr.h; stats.level = dial.state.level; stats.petals = drawn; stats.shown = Math.round(shareN);
    stats.R = R; stats.dist = dist; stats.pitch = pitch; stats.roll = roll; stats.yaw = yaw; stats.moment = eye.moment; stats.lively = eye.lively;
    stats.wordsY = cy - shadowRadius(eyeDist(w, h, ROSE.CLOSER), tanHalf, short)*ROSE.WORDS_CLEAR;   // the line the words keep above: the ring's top at its nearest, so it does not move with the dance
    } finally { ctx.restore(); }
  }

  function dispose(){
    cv.removeEventListener('webglcontextlost', onLost);
    try{ const ext = gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e){}
    cv.width = cv.height = 1;
    if(stars){ stars.width = stars.height = 0; stars = null; }
    if(mid){ mid.width = mid.height = 0; mid = midCtx = null; }
    if(veil){ veil.width = veil.height = 0; veil = veilCtx = null; }
    lost = true; gl = { isContextLost: () => true };
  }
  // do two levels of the dial trace the same size here? (they do once the trace is as small as it goes)
  const alike = (a, b) => {
    if(!seen) return false;
    const G = ROSE.DIAL_GLINTS.length - 1, T = ROSE.DIAL_TRACE.length - 1, at = l => traceSize(seen.w, seen.h, seen.dpr, seen.phone, ROSE.DIAL_TRACE[clamp(l - G, 0, T)], seen.forced);
    const x = at(a), y = at(b);
    return x.w === y.w && x.h === y.h;
  };
  return { frame: frame, dispose: dispose, give: now => dial.give(now, alike), ok: () => !lost, stats: stats, ears: ears.state, dial: dial.state, iris: iris.state, eye: camera.out, canvas: cv };
}

const api = { ROSE: ROSE, B_CRIT: B_CRIT, create: create, createGate: createGate, createSway: createSway, swayPeriod: swayPeriod, createEars: createEars, createCamera: createCamera, bandLapS: bandLapS, TURN_S: TURN_S,
              distForRadius: distForRadius, eyeDist: eyeDist, skyAt: skyAt, starSide: starSide,
              createDial: createDial, createIris: createIris, cycleHue: cycleHue, hslToRgb: hslToRgb, mulberry32: mulberry32, createPetals: createPetals, petalFade: petalFade, flareAt: flareAt, traceSize: traceSize, tanHalfFor: tanHalfFor,
              distFor: distFor, shadowRadius: shadowRadius, basis: basis, tintStops: tintStops, DISK_OUTER: DISK_OUTER, VS: VS, FS: FS };
if(typeof module === 'object' && module.exports) module.exports = api; else root.RoseHole = api;
})(typeof window !== 'undefined' ? window : this);
