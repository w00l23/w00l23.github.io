// Mood Mode 🎶 — a generative scene that reads the song's mood, for Sound Studio.
//
// A switch in the panel (Shift+M), off by default. While it is on, this scene
// has the frame in place of the chosen Visual Style; switched off, the style
// comes back exactly as it was. Nothing here runs while it is off.
// In any kind of Curtains the room stays: the same reading steers it instead
// (its colours, its pace, how many cords light and how far they reach, its
// drips and its flowers; see CURTAIN below), and this scene is not painted.
//
// LISTENING (all of it here, on this machine: no service is asked anything).
// Each frame the analyser's spectrum is read for four things:
//   energy  how full the sound is, and above all how it stands against the
//           song's own running level (a chorus lifts it, a verse lets it fall)
//   balance the bass's, the middle's and the treble's share of the sound
//   change  how much new sound arrives, band by band: drums, plucks, chords
//   tempo   the studio's own beat read (the kicks, or its tempo listener)
// Those are settled over a couple of seconds and scored as four moods:
//   calm    low drive, sparse and steady, with some air in it
//   sad     low drive and dark (little treble)
//   dreamy  full and airy without driving: sustained, washed
//   epic    driving: a surge over the song's own level, or loud and fast
// Measured on real recordings, loudness alone cannot tell a full-band ballad
// from a hard track (mastered songs are all loud), so "drive" leans on the
// lift and the tempo, and a slow song's surge is epic only in part.
// The scores become a blend (never a switch: a soft maximum, eased over
// MM.BLEND_S seconds), and the blend sets everything the scene is made of:
// its three colours, how fast things move, how many there are, and which
// shapes they are (orbs, slow falling drops, rays from a wandering centre,
// wide soft discs). A shape is chosen as each light is born, so a new mood
// arrives as the old lights go out and the new ones come up, over seconds.
//
// MEMORY. While a song plays with the switch on, what was heard is kept
// second by second (four small numbers a second; see createMemory). Once
// most of a song is known, the mood is read from the memory a few seconds
// AHEAD of where the song is, and against the whole song's level instead of
// a running one: the colours begin to turn as a chorus approaches, not after
// it lands, and a long chorus stays a chorus. The studio keeps the memories
// in the browser, under the song's name, and draws them as a strip on the
// seek bar.
//
// WORDS. If the song has lyrics, the lines being sung (and the next few
// seconds of them) are looked up in four short word lists, Spanish and
// English, here in this file. A match leans the blend toward that mood: a
// nudge, MM.WORDS of a score, never a verdict. No negation is understood
// ("no llores" still counts), and nothing leaves this machine.
//
// GENERATIVE. Nothing is on a fixed loop: the currents the lights drift on
// are four slow waves whose pace is set by the song (its change, its energy,
// its bass, its air), so where they are depends on everything the song has
// done so far; each light has its own life, place and breath, drawn at random.
//
// LIGHT. The house rules: glow from 'lighter' compositing and sprites baked
// once per colour, never shadowBlur; no gradient built per light; every list
// capped. The one brightness that follows the beat (the pulse) may change
// direction at most once in MM.TURN_MS, so the picture never flickers more
// than three times a second; each light's own breath is slower than 1 Hz.
// With Reduce Motion nothing moves at all: only the colour wash is painted,
// and it turns from one mood's colours to the next twice as slowly.
(function(root){
'use strict';
const MOODS = ['calm', 'sad', 'epic', 'dreamy'];
const SHAPES = ['orb', 'drop', 'ray', 'bokeh'];
const TAU = Math.PI*2;
const MM = {
  BLEND_S: 5,          // ← seconds for the blend to follow a new reading (twice this with Reduce Motion)
  READ_S: 2.5,         // seconds a reading settles over before it is scored
  SLOW_S: 45,          // the song's own running level, to hear a chorus against
  SHARP: 5,            // how decisively the leading mood takes the blend (a soft maximum)
  QUIET: 0.03,         // below this level there is no song to read
  WORDS: 0.5,          // ← how far a mood's words in the lyrics lean its score (the scores run 0 to about 1): enough to settle a near tie, not to overrule a clear reading
  LEAD_S: 4,           // ← with a song remembered, the mood is read this many seconds ahead
  KNOWN: 0.6,          // the share of a song that must have been heard before its memory is trusted
  TURN_MS: 200,        // ← the pulse may change direction only this often: at most five turns in any second, so under three flickers
  PULSE_TAU: 0.22,     // seconds: how quickly the pulse follows the bass
  BREATH_HZ: [0.18, 0.7],   // each light's own breath, slowest and quickest
  LIGHT: 0.92,              // ← the master dimmer: every light and the colour in the air
  COUNT_PER_PX: 1/6500,     // ← lights per CSS pixel of screen at full density
  COUNT: [110, 300],        // ...never fewer or more than this at full density
  RINGS: 5, RING_GAP_MS: 600,   // an epic kick's ring: how many at once, how often at most
  DARK: [5, 5, 12],         // the studio's own dark
  // Where each reading starts and tops out (the analyser's bytes, 0..1),
  // set from five real songs and four made ones (see the pull request).
  FULL: [0.30, 0.62],                  // level: from a sparse sound to a full one
  LIFT: 1.6,                           // how far a lift over the song's own level moves the energy
  BRIGHT: [0.10, 0.24],                // the treble's share of the three bands
  BASS: [0.42, 0.58],                  // the bass's share
  CHANGE: [0.012, 0.036],              // new sound arriving, band by band, per frame
  TEMPO: [70, 130],                    // BPM: from slow to driving
  SLOW_BPM: [84, 124], SLOW_EPIC: 0.25, // below the first a surge counts only this much as epic, rising to all of it by the second (the tempo read wanders: one 61 BPM ballad came back as 78 and 90)
  NO_TEMPO_EPIC: 0.5                   // ...and this much while no tempo is known
};
// What each mood sets. rgb: its three colours. speed, density, size: of the
// lights. veil: how much of the last frame the dark takes back each frame
// (less is longer trails). pulse: how far the beat moves the brightness.
// wash: the colour in the air. shapes: the share of each kind of light.
const LOOK = {
  calm:   { rgb: [[86, 170, 235], [64, 206, 200], [190, 222, 255]], speed: 0.30, density: 0.34, size: 1.00, veil: 0.30, pulse: 0.06, wash: 0.12,
            shapes: { orb: 0.78, drop: 0, ray: 0, bokeh: 0.22 } },
  sad:    { rgb: [[70, 92, 190], [92, 120, 170], [120, 96, 200]],  speed: 0.22, density: 0.30, size: 0.90, veil: 0.26, pulse: 0.04, wash: 0.10,
            shapes: { orb: 0.26, drop: 0.70, ray: 0, bokeh: 0.04 } },
  epic:   { rgb: [[160, 84, 255], [255, 72, 170], [70, 150, 255]], speed: 0.65, density: 0.62, size: 1.10, veil: 0.36, pulse: 0.16, wash: 0.14,
            shapes: { orb: 0.35, drop: 0, ray: 0.60, bokeh: 0.05 } },
  dreamy: { rgb: [[186, 140, 255], [110, 220, 230], [255, 150, 215]], speed: 0.42, density: 0.42, size: 1.15, veil: 0.22, pulse: 0.08, wash: 0.15,
            shapes: { orb: 0.60, drop: 0, ray: 0, bokeh: 0.40 } }
};
// What each mood asks of the Curtains, when that room is the style. hue: the
// colour the whole family gathers round, and spread: how wide the family is
// (1 is the room's own width); lift: lighter or darker. The rest multiply what
// the room already does (1 leaves it alone): pace of the sway, fill (the share
// of cords that light), reach (their length), light, thick, drips (how often
// light lets go of a tip), blooms (the flowers), glow (the field behind).
// Calm and sad only ever take away; epic adds a little; dreamy opens the
// family wide and brings the flowers out.
const CURTAIN = {
  calm:   { hue: 195, spread: 0.9, lift: 0,     pace: 0.80, fill: 0.70, reach: 0.92, light: 0.85, thick: 0.85, drips: 0.6, blooms: 0.8, glow: 0.8 },
  sad:    { hue: 236, spread: 0.6, lift: -0.05, pace: 0.65, fill: 0.55, reach: 0.85, light: 0.72, thick: 0.80, drips: 2.2, blooms: 0.3, glow: 0.6 },
  epic:   { hue: 292, spread: 1.0, lift: 0.02,  pace: 1.20, fill: 1.12, reach: 1.08, light: 1.08, thick: 1.10, drips: 0.5, blooms: 0.6, glow: 1.0 },
  dreamy: { hue: 258, spread: 1.7, lift: 0.03,  pace: 0.90, fill: 0.90, reach: 1.00, light: 0.95, thick: 1.00, drips: 1.0, blooms: 2.5, glow: 1.25 }
};
const CURTAIN_KEYS = ['hue', 'spread', 'lift', 'pace', 'fill', 'reach', 'light', 'thick', 'drips', 'blooms', 'glow'];
function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function sstep(a, b, x){ const u = clamp01((x - a)/(b - a)); return u*u*(3 - 2*u); }

// ---- The words --------------------------------------------------------------
// Lower case, accents and ñ taken off (the lyrics are folded the same way). A
// trailing - is a stem: llor- is llorar, lloro, lloré, llorando.
const WORDS = {
  calm:   ['paz', 'calma', 'tranquil-', 'suave-', 'silencio', 'despacio', 'quiet-', 'lento', 'ternura', 'abraz-', 'descans-',
           'peace-', 'calm', 'quiet', 'gentle', 'gently', 'soft', 'softly', 'slow', 'slowly', 'still', 'rest', 'home', 'breathe', 'warm'],
  sad:    ['llor-', 'lagrima-', 'adios', 'dolor', 'soledad', 'sola', 'triste-', 'olvid-', 'sufr-', 'pena', 'penas', 'extran-', 'perdi', 'perdido', 'perdida',
           'muero', 'morir', 'herida', 'vacio', 'lejos', 'despedida',
           'cry', 'crying', 'cried', 'tears', 'goodbye', 'alone', 'lonely', 'pain', 'sorrow', 'sad', 'broken', 'miss', 'missing', 'lost', 'gone', 'hurt', 'hurts', 'empty'],
  epic:   ['fuego', 'fuerza', 'grit-', 'eterno', 'eterna', 'gloria', 'libre', 'libertad', 'vivir', 'tormenta', 'trueno', 'volcan',
           'fire', 'forever', 'alive', 'rise', 'rising', 'power', 'free', 'freedom', 'glory', 'thunder', 'storm', 'burn-', 'run', 'running', 'wild'],
  dreamy: ['sueno', 'suenos', 'sonar', 'sonando', 'sone', 'cielo', 'cielos', 'estrella-', 'luna', 'mar', 'nube-', 'volar', 'vuelo', 'magia', 'beso', 'besos',
           'dream-', 'sky', 'skies', 'star', 'stars', 'moon', 'heaven', 'night', 'fly', 'flying', 'float-', 'kiss', 'magic', 'cloud-', 'ocean']
};
const WORD_SETS = MOODS.map(m => ({ whole: new Set(WORDS[m].filter(w => !w.endsWith('-'))), stems: WORDS[m].filter(w => w.endsWith('-')).map(w => w.slice(0, -1)) }));
function foldWords(text){ return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(Boolean); }
// How many of each mood's words a line holds: [calm, sad, epic, dreamy].
function wordMoods(text){
  const out = [0, 0, 0, 0];
  for(const w of foldWords(text)) for(let m = 0; m < 4; m++){
    if(WORD_SETS[m].whole.has(w) || WORD_SETS[m].stems.some(st => w.length > st.length && w.startsWith(st))) out[m]++;
  }
  return out;
}

// ---- The song's memory ------------------------------------------------------
// One slot a second, four bytes in it: the level (0 means that second was
// never heard), the new sound arriving, the treble's share and the bass's.
// A four-minute song is under a kilobyte and a half once packed.
const ONSET_TOP = 0.06;
function b64(bytes){ let t = ''; for(let i = 0; i < bytes.length; i++) t += String.fromCharCode(bytes[i]); return btoa(t); }
function unb64(text, into){ try{ const t = atob(text); if(t.length !== into.length) return false; for(let i = 0; i < t.length; i++) into[i] = t.charCodeAt(i); return true; }catch(e){ return false; } }
function createMemory(dur, saved){
  const n = Math.max(1, Math.ceil(dur));
  const lv = new Uint8Array(n), on = new Uint8Array(n), br = new Uint8Array(n), bs = new Uint8Array(n);
  if(saved && saved.n === n && !(unb64(saved.lv, lv) && unb64(saved.on, on) && unb64(saved.br, br) && unb64(saved.bs, bs))){ lv.fill(0); on.fill(0); br.fill(0); bs.fill(0); }
  let meanFor = -1, meanIs = 0, heardIs = 0;
  function tally(){ let s = 0, c = 0; for(let i = 0; i < n; i++) if(lv[i]){ s += lv[i]; c++; } heardIs = c; meanIs = c ? s/c/255 : 0; meanFor = 1; }
  const mem = {
    dur, n,
    // raw: { level, onset, bright, bass } as the ear has them, at t seconds into the song
    note(t, raw){
      const i = Math.floor(t); if(i < 0 || i >= n || !(raw.level > MM.QUIET)) return;
      lv[i] = Math.max(1, Math.min(255, Math.round(raw.level*255))); on[i] = Math.round(clamp01(raw.onset/ONSET_TOP)*255);
      br[i] = Math.round(clamp01(raw.bright)*255); bs[i] = Math.round(clamp01(raw.bass)*255); meanFor = -1;
    },
    cover(){ if(meanFor < 0) tally(); return heardIs/n; },
    mean(){ if(meanFor < 0) tally(); return meanIs; },          // the whole song's level, as far as it is known
    known(){ return mem.cover() >= MM.KNOWN; },
    // What was heard around t (two seconds either side), or null where nothing was.
    at(t){
      let L = 0, O = 0, B = 0, S = 0, c = 0;
      for(let i = Math.max(0, Math.floor(t) - 2), e = Math.min(n - 1, Math.floor(t) + 2); i <= e; i++) if(lv[i]){ L += lv[i]; O += on[i]; B += br[i]; S += bs[i]; c++; }
      return c < 2 ? null : { level: L/c/255, onset: O/c/255*ONSET_TOP, bright: B/c/255, bass: S/c/255 };
    },
    // The readings at t, against the whole song's level: what listen() would have settled on there.
    features(t, bpm){
      const r = mem.at(t); if(!r) return null;
      const f = readings(r.level, mem.mean(), r.onset, r.bright, r.bass);
      f.tempo = bpm > 0 ? sstep(MM.TEMPO[0], MM.TEMPO[1], bpm) : -1; f.bpm = bpm > 0 ? bpm : 0;
      return f;
    },
    weights(t, bpm){ const f = mem.features(t, bpm); return f ? moodBlend(moodScores(f)) : null; },
    pack(){ return { n, lv: b64(lv), on: b64(on), br: b64(br), bs: b64(bs) }; }
  };
  return mem;
}
// The readings from the ear's numbers: the level, the level it is held against
// (the running one, or a remembered song's own), new sound, and the two shares.
function readings(level, ref, onset, bright, bass){
  const lift = (level - ref)/Math.max(0.08, ref), full = sstep(MM.FULL[0], MM.FULL[1], level);
  return {
    energy: clamp01(0.35*full + 0.65*clamp01(0.5 + MM.LIFT*lift)),   // mostly the lift: a song's own norm sits in the middle
    full,
    bright: sstep(MM.BRIGHT[0], MM.BRIGHT[1], bright),
    bass:   sstep(MM.BASS[0], MM.BASS[1], bass),
    change: sstep(MM.CHANGE[0], MM.CHANGE[1], onset)
  };
}

// ---- The reading: the song's numbers in, four moods out ------------------------
// f: { energy, full, bright, bass, change } each 0..1, tempo 0..1 (under 0: not
// known), bpm (0: not known).
function moodDrive(f){
  const T = f.tempo < 0 ? 0 : f.tempo;
  return clamp01(0.5*f.energy + 0.25*f.change + 0.2*T + 0.10*f.full*f.change);   // the last: loud AND percussive
}
function moodScores(f){
  const A = moodDrive(f), F = f.full, C = f.change, Br = f.bright;
  const low = 1 - sstep(0.35, 0.65, A), high = sstep(0.5, 0.8, A);
  const slow = f.bpm > 0 ? MM.SLOW_EPIC + (1 - MM.SLOW_EPIC)*sstep(MM.SLOW_BPM[0], MM.SLOW_BPM[1], f.bpm) : MM.NO_TEMPO_EPIC;
  return [
    low*(1 - 0.75*F)*(0.4 + 0.6*Br)*(1 - 0.5*C),            // calm: low drive, sparse, steady, not dark
    low*(1 - Br)*(1 - 0.3*F)*(1 - 0.3*C)*1.1,                // sad: low drive, dark
    high*(0.75 + 0.25*f.bass)*slow,                          // epic: driving, with weight (a slow song's surge only in part)
    (1 - 0.7*high)*F*(0.35 + 0.65*Br)*(1 - 0.35*C)*1.1       // dreamy: full and airy (it keeps a share when the song drives, so a slow song's surge is a blend)
  ];
}
function moodBlend(scores, sharp){
  const k = sharp === undefined ? MM.SHARP : sharp;
  let m = -Infinity; for(const s of scores) if(s > m) m = s;
  const e = scores.map(s => Math.exp(k*(s - m)));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map(v => v/sum);
}

function create(){
  const ear = { B: 0, M: 0, T: 0, level: 0, slow: 0, heard: 0, pB: 0, pM: 0, pT: 0, onset: 0, bpm: 0,
                f: { energy: 0, full: 0, bright: 0.6, bass: 0.5, change: 0, tempo: -1, bpm: 0 } };
  const w = [1, 0, 0, 0];                      // the blend: calm, sad, epic, dreamy
  let scores = [1, 0, 0, 0];
  const lean = [0, 0, 0, 0], leanWant = [0, 0, 0, 0];   // the lyrics' nudge, eased, and where it is heading
  const look = { rgb: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], speed: 0, density: 0, size: 1, veil: 0.3, pulse: 0, wash: 0, shapes: { orb: 1, drop: 0, ray: 0, bokeh: 0 } };
  const S = { parts: [], rings: [], P: [Math.random()*TAU, Math.random()*TAU, Math.random()*TAU, Math.random()*TAU], evo: Math.random()*40,
              fx: 0.5, fy: 0.56, pulse: 0.5, dir: 0, turnAt: 0, bassAvg: 0, ringAt: 0, words: 0,
              glow: null, disc: null, tints: [null, null, null], discs: [null, null, null], keys: ['', '', ''], pool: null, poolFor: '' };

  function blendLook(){
    for(let k = 0; k < 3; k++) for(let c = 0; c < 3; c++){
      let v = 0; for(let m = 0; m < 4; m++) v += w[m]*LOOK[MOODS[m]].rgb[k][c];
      look.rgb[k][c] = v;
    }
    for(const key of ['speed', 'density', 'size', 'veil', 'pulse', 'wash']){
      let v = 0; for(let m = 0; m < 4; m++) v += w[m]*LOOK[MOODS[m]][key];
      look[key] = v;
    }
    for(const sh of SHAPES){
      let v = 0; for(let m = 0; m < 4; m++) v += w[m]*LOOK[MOODS[m]].shapes[sh];
      look.shapes[sh] = v;
    }
  }
  blendLook();

  // Each frame while the switch is on: the spectrum (the analyser's bytes, or
  // null for silence), how many Hz a bin is, the tempo if the studio has one,
  // the frame's seconds, and whether motion is reduced.
  // ahead: a remembered song's readings a few seconds on (see createMemory), which then stand in for the live ones.
  function listen(freq, binHz, bpm, dt, reduce, ahead){
    dt = Math.max(0.001, Math.min(0.1, dt || 0.016));
    let B = 0, M = 0, T = 0;
    if(freq && freq.length){
      const n = freq.length, hz = binHz || 21.5;
      const b0 = Math.max(1, Math.floor(20/hz)), b1 = Math.max(b0 + 1, Math.ceil(250/hz));
      const m1 = Math.max(b1 + 1, Math.ceil(2000/hz)), t1 = Math.min(n, Math.max(m1 + 1, Math.ceil(12000/hz)));
      let sb = 0, sm = 0, st = 0;
      for(let i = b0; i < b1; i++) sb += freq[i];
      for(let i = b1; i < m1; i++) sm += freq[i];
      for(let i = m1; i < t1; i++) st += freq[i];
      B = sb/((b1 - b0)*255); M = sm/((m1 - b1)*255); T = st/((t1 - m1)*255);
    }
    // New sound band by band (the bins averaged first, so the spectrum's own
    // shimmer cancels and what is left is a drum, a pluck, a chord arriving).
    const on = (Math.max(0, B - ear.pB) + Math.max(0, M - ear.pM) + Math.max(0, T - ear.pT))/(dt*60);
    ear.pB = B; ear.pM = M; ear.pT = T;
    ear.onset += (on - ear.onset)*Math.min(1, dt/1.5);
    const kf = Math.min(1, dt/0.35);
    ear.B += (B - ear.B)*kf; ear.M += (M - ear.M)*kf; ear.T += (T - ear.T)*kf;
    ear.level += ((B + M + T)/3 - ear.level)*kf;
    const live = ear.level > MM.QUIET;
    ear.heard = live ? Math.min(1, ear.heard + dt/3) : Math.max(0, ear.heard - dt/6);
    // the song's own level: quick to find it as a song starts, patient after
    ear.slow += (ear.level - ear.slow)*Math.min(1, dt/(ear.heard < 1 ? 1.5 : MM.SLOW_S));
    ear.bpm = bpm > 0 ? bpm : 0;
    const sum = ear.B + ear.M + ear.T + 1e-6, f = ear.f, kr = Math.min(1, dt/MM.READ_S);
    const want = !live ? { energy: 0, full: 0, bright: 0.6, bass: 0.5, change: 0 }   // no song: the room rests in calm
               : ahead || readings(ear.level, ear.slow, ear.onset, ear.T/sum, ear.B/sum);
    ear.ahead = !!(live && ahead);
    f.energy += (want.energy - f.energy)*kr; f.full += (want.full - f.full)*kr; f.bright += (want.bright - f.bright)*kr;
    f.bass += (want.bass - f.bass)*kr; f.change += (want.change - f.change)*kr;
    f.tempo = ear.bpm ? sstep(MM.TEMPO[0], MM.TEMPO[1], ear.bpm) : -1; f.bpm = ear.bpm;
    scores = moodScores(f);
    for(let m = 0; m < 4; m++){ lean[m] += (leanWant[m] - lean[m])*Math.min(1, dt/2); scores[m] += MM.WORDS*lean[m]; }   // the words' nudge
    const target = moodBlend(scores), kb = Math.min(1, dt/(MM.BLEND_S*(reduce ? 2 : 1)));
    let sumW = 0;
    for(let m = 0; m < 4; m++){ w[m] += (target[m] - w[m])*kb; sumW += w[m]; }
    for(let m = 0; m < 4; m++) w[m] /= sumW;
    blendLook();
    // The pulse: the bass against its own last few seconds, eased, and held
    // to its direction for MM.TURN_MS before it may turn.
    S.bassAvg += (ear.B - S.bassAvg)*Math.min(1, dt/4);
    if(reduce || !live){ S.pulse += (0.5 - S.pulse)*Math.min(1, dt/0.5); S.dir = 0; }
    else {
      const wantP = clamp01(0.5 + (B - S.bassAvg)*3);
      if(Math.abs(wantP - S.pulse) >= 0.02){
        const dir = wantP > S.pulse ? 1 : -1, now = S.clock || 0;
        if(dir === S.dir || now - S.turnAt >= MM.TURN_MS){
          if(dir !== S.dir){ S.dir = dir; S.turnAt = now; }
          S.pulse += (wantP - S.pulse)*Math.min(1, dt/MM.PULSE_TAU);
        }
      }
    }
    S.clock = (S.clock || 0) + dt*1000;
    // The currents and the scene's slow drift move at the song's pace: where
    // they are is the sum of everything it has done so far.
    if(!reduce){
      S.P[0] += dt*(0.021 + 0.09*f.change); S.P[1] += dt*(0.013 + 0.07*f.energy);
      S.P[2] += dt*(0.017 + 0.05*f.bass);   S.P[3] += dt*(0.011 + 0.06*f.bright);
      S.evo += dt*(0.02 + 0.05*f.energy);
    }
  }
  // The lyrics around now, as wordMoods counts them (or nothing): two of a mood's words is a full nudge.
  function words(counts){ for(let m = 0; m < 4; m++) leanWant[m] = counts ? Math.min(1, counts[m]/2) : 0; }
  // What the ear holds this frame, for the song's memory.
  function raw(){ const sum = ear.B + ear.M + ear.T + 1e-6; return { level: ear.level, onset: ear.onset, bright: ear.T/sum, bass: ear.B/sum }; }
  // A new song is read from scratch (the blend itself carries over: it turns, it never cuts).
  function newSong(){ ear.heard = 0; ear.slow = ear.level; }
  // A kick, from the studio's own detector: in an epic passage it sends a ring out.
  function kick(ratio){
    if(w[2] < 0.35 || S.rings.length >= MM.RINGS || S.clock - S.ringAt < MM.RING_GAP_MS) return;
    S.ringAt = S.clock;
    S.rings.push({ x: S.fx, y: S.fy, age: 0, life: 2.2, slot: (Math.random()*3) | 0, a: clamp01(((ratio || 2) - 1.6)/1.6)*0.6 + 0.4 });
  }

  // ---- The scene ---------------------------------------------------------------
  function bake(){
    const g = document.createElement('canvas'); g.width = g.height = 64;
    let c = g.getContext('2d'), rg = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.12, 'rgba(255,255,255,0.85)');
    rg.addColorStop(0.4, 'rgba(255,255,255,0.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg; c.fillRect(0, 0, 64, 64);
    const d = document.createElement('canvas'); d.width = d.height = 96;
    c = d.getContext('2d'); rg = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(0.72, 'rgba(255,255,255,0.62)');
    rg.addColorStop(0.86, 'rgba(255,255,255,0.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)');   // a soft disc with a brighter rim: a light out of focus
    c.fillStyle = rg; c.fillRect(0, 0, 96, 96);
    S.glow = g; S.disc = d;
  }
  function tint(target, shape, R, G, B){
    if(!target){ target = document.createElement('canvas'); target.width = shape.width; target.height = shape.height; }
    const c = target.getContext('2d');
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, target.width, target.height);
    c.drawImage(shape, 0, 0);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(' + R + ',' + G + ',' + B + ')';
    c.fillRect(0, 0, target.width, target.height);
    return target;
  }
  // The three colours this frame: the blend's, each leaning a little toward
  // its neighbour and back on the scene's slow drift, so a steady mood is
  // never one fixed set. Sprites are tinted again only when a colour has moved.
  const cols = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  function colours(){
    for(let k = 0; k < 3; k++){
      const a = look.rgb[k], b = look.rgb[(k + 1) % 3], t = 0.22*(0.5 + 0.5*Math.sin(S.evo*0.7 + k*2.1));
      for(let c = 0; c < 3; c++) cols[k][c] = Math.round(a[c] + (b[c] - a[c])*t);
      const key = (cols[k][0] >> 3) + ',' + (cols[k][1] >> 3) + ',' + (cols[k][2] >> 3);
      if(key !== S.keys[k]){
        S.keys[k] = key;
        S.tints[k] = tint(S.tints[k], S.glow, cols[k][0], cols[k][1], cols[k][2]);
        S.discs[k] = tint(S.discs[k], S.disc, cols[k][0], cols[k][1], cols[k][2]);
      }
    }
  }
  function flowX(x, y){ return Math.sin(y*TAU*1.1 + S.P[0]) + 0.6*Math.sin((x*1.3 + y*0.7)*TAU + S.P[1]); }
  function flowY(x, y){ return Math.cos(x*TAU*0.9 + S.P[2]) + 0.6*Math.sin((x*0.9 - y*1.4)*TAU + S.P[3]); }
  function spawn(p, aspect, first){
    let r = Math.random(), shape = 'orb';
    for(const sh of SHAPES){ r -= look.shapes[sh]; if(r < 0){ shape = sh; break; } }
    p.shape = shape; p.slot = (Math.random()*3) | 0;
    p.z = Math.pow(Math.random(), shape === 'bokeh' ? 3.2 : 2.2);   // most are far and small; a few are near (the discs most of all)
    p.age = 0; p.tw = Math.random()*TAU;
    p.tws = TAU*(MM.BREATH_HZ[0] + Math.random()*(MM.BREATH_HZ[1] - MM.BREATH_HZ[0]));
    p.x = Math.random()*1.1 - 0.05; p.y = Math.random()*1.1 - 0.05; p.px = p.x; p.py = p.y; p.dx = 0; p.dy = 0;
    if(shape === 'drop'){ if(!first) p.y = -0.06; p.life = 9 + Math.random()*9; p.v = 0.035 + 0.05*Math.random() + 0.05*p.z; }
    else if(shape === 'ray'){
      const a = Math.random()*TAU, r0 = first ? Math.random()*0.45 : 0.02 + Math.random()*0.05;
      p.dx = Math.cos(a); p.dy = Math.sin(a);
      p.x = S.fx + p.dx*r0/aspect; p.y = S.fy + p.dy*r0; p.px = p.x; p.py = p.y;
      p.life = 3 + Math.random()*3.5; p.v = 0.08 + 0.16*Math.random();
    }
    else if(shape === 'bokeh'){ p.life = 12 + Math.random()*12; p.v = 0.006 + 0.010*Math.random(); }
    else { p.life = 7 + Math.random()*9; p.v = 0.012 + 0.030*Math.random(); }
    if(first) p.age = Math.random()*p.life*0.6;
    return p;
  }
  function envelope(p){
    const u = p.age/p.life, rise = Math.min(1.2, p.life*0.2);
    const a = Math.min(1, p.age/rise), b = u > 0.75 ? (1 - u)/0.25 : 1;
    return a*a*(3 - 2*a)*b*b*(3 - 2*b);
  }
  // The frame. o: alpha (the switch's own fade, 0..1), reduce (Reduce Motion),
  // quality (the studio's particle dial, 0..1), words (a lyric line is showing).
  function paint(ctx, wpx, hpx, dt, o){
    o = o || {};
    const alpha = o.alpha === undefined ? 1 : o.alpha, reduce = !!o.reduce, quality = o.quality === undefined ? 1 : o.quality;
    if(alpha <= 0.001) return;
    dt = Math.max(0.001, Math.min(0.1, dt || 0.016));
    if(!S.glow) bake();
    colours();
    const f = ear.f, aspect = wpx/hpx, unit = Math.min(wpx, hpx)/800, big = Math.max(wpx, hpx);
    const D = MM.DARK, veil = look.veil;
    const Bm = MM.LIGHT*(1 + look.pulse*(S.pulse - 0.5)*2);   // the master dimmer, and the pulse, as brightness
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    // The dark takes back part of the last frame (the trails); while the
    // switch fades in it covers the room that was there by as much as it has faded.
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(' + D[0] + ',' + D[1] + ',' + D[2] + ',' + (reduce ? Math.max(alpha, 0) : Math.max(veil, alpha < 0.999 ? alpha : 0)).toFixed(3) + ')';
    ctx.fillRect(0, 0, wpx, hpx);
    // The colour in the air: two wide pools, once a frame. Laid at the veil's
    // own strength, so with the dark taking it back each frame it settles at look.wash.
    const hold = reduce ? 1 : veil, washA = look.wash*(0.75 + 0.5*f.energy)*Bm*alpha*hold;
    const wx = reduce ? [0.3, 0.72] : [0.3 + 0.12*Math.sin(S.P[0]*0.5), 0.72 + 0.12*Math.sin(S.P[1]*0.6 + 2)];
    const wy = reduce ? [0.36, 0.66] : [0.36 + 0.10*Math.cos(S.P[2]*0.4), 0.66 + 0.10*Math.cos(S.P[3]*0.5 + 1)];
    ctx.globalCompositeOperation = 'lighter';
    for(let k = 0; k < 2; k++){
      const c = cols[k], cx = wx[k]*wpx, cy = wy[k]*hpx, rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, big*0.72);
      rg.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.min(1, washA).toFixed(4) + ')');
      rg.addColorStop(0.5, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.min(1, washA*0.38).toFixed(4) + ')');
      rg.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, wpx, hpx);
    }
    if(reduce){ ctx.restore(); return; }                // Reduce Motion: the colour, and nothing that moves
    // Under the words, while a line shows: a soft pool of the dark, so they read.
    S.words += ((o.words ? 1 : 0) - S.words)*Math.min(1, dt/0.8);
    if(S.words > 0.01){
      if(!S.pool){ S.pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); S.pool.addColorStop(0, 'rgba(0,0,0,1)'); S.pool.addColorStop(0.45, 'rgba(0,0,0,0.7)'); S.pool.addColorStop(1, 'rgba(0,0,0,0)'); }
      ctx.save();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.34*S.words*veil*alpha;
      ctx.translate(wpx/2, hpx/2); ctx.scale(Math.min(wpx*0.46, 620), hpx*0.2);
      ctx.fillStyle = S.pool; ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    // How many lights the mood asks for; they arrive and leave a few at a time.
    const full = Math.max(MM.COUNT[0], Math.min(MM.COUNT[1], Math.round(wpx*hpx*MM.COUNT_PER_PX)));
    const want = Math.round(full*look.density*(0.5 + 0.5*quality)), parts = S.parts;
    if(parts.length < want){ const first = parts.length === 0; for(let i = 0, n = first ? want : Math.min(want - parts.length, 3); i < n; i++) parts.push(spawn({}, aspect, first)); }
    S.fx = 0.5 + 0.18*Math.sin(S.evo*0.23 + 1.3); S.fy = 0.56 + 0.10*Math.sin(S.evo*0.31);   // the rays' centre wanders
    const sp = look.speed*(0.7 + 0.6*f.energy), over = parts.length - want;
    let retire = over > 0 ? Math.min(over, 2) : 0;
    for(let i = parts.length - 1; i >= 0; i--){
      const p = parts[i];
      p.age += dt;
      if(retire > 0 && p.age < p.life*0.7 && Math.random() < 0.05){ p.life = p.age/0.75; retire--; }   // too many for this mood: a few begin to go out
      if(p.age >= p.life || p.y > 1.08 || p.y < -0.12 || p.x < -0.12 || p.x > 1.12){
        if(parts.length > want){ parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        spawn(p, aspect, false);
      }
      p.px = p.x; p.py = p.y;
      if(p.shape === 'drop'){ p.y += p.v*(0.5 + sp)*dt; p.x += flowX(p.x, p.y)*0.004*dt; }
      else if(p.shape === 'ray'){ const v = p.v*(0.4 + sp)*(1 + p.age*0.5); p.x += p.dx*v*dt/aspect; p.y += p.dy*v*dt; }
      else { p.x += flowX(p.x, p.y)*p.v*sp*dt/aspect; p.y += (flowY(p.x, p.y)*p.v*sp - 0.006*sp)*dt; }
    }
    // Painted kind by kind, colour by colour: the discs behind, then the orbs
    // and the drops, then the rays.
    for(let i = 0; i < parts.length; i++){
      const p = parts[i]; if(p.shape !== 'bokeh') continue;
      const r = (10 + 46*p.z)*look.size*unit, a = (0.05 + 0.09*p.z)*envelope(p)*Bm*alpha*veil;
      if(a < 0.002) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(S.discs[p.slot], p.x*wpx - r, p.y*hpx - r, r*2, r*2);
    }
    for(let i = 0; i < parts.length; i++){
      const p = parts[i]; if(p.shape !== 'orb' && p.shape !== 'drop') continue;
      const tw = 0.72 + 0.28*Math.sin(p.tw + S.clock*0.001*p.tws);
      if(p.shape === 'orb'){
        const r = (3 + 19*Math.pow(p.z, 1.5))*look.size*unit, a = (0.27 + 0.52*p.z)*envelope(p)*tw*Bm*alpha*Math.min(1, veil*1.5);
        if(a < 0.002) continue;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(S.tints[p.slot], p.x*wpx - r, p.y*hpx - r, r*2, r*2);
      } else {
        const wd = (2.5 + 5*p.z)*unit, len = wd*(5 + 7*p.z), a = (0.30 + 0.50*p.z)*envelope(p)*tw*Bm*alpha*Math.min(1, veil + 0.2);
        if(a < 0.002) continue;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(S.tints[p.slot], p.x*wpx - wd, p.y*hpx - len, wd*2, len*1.25);   // a drop: the same light, drawn tall
      }
    }
    ctx.lineCap = 'round';
    for(let k = 0; k < 3; k++){
      const c = cols[k];
      ctx.strokeStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
      for(let i = 0; i < parts.length; i++){
        const p = parts[i]; if(p.shape !== 'ray' || p.slot !== k) continue;
        const a = (0.28 + 0.45*p.z)*envelope(p)*Bm*alpha*Math.min(1, veil + 0.3);
        if(a < 0.004) continue;
        const x = p.x*wpx, y = p.y*hpx, tx = x - (p.x - p.px)*wpx*9, ty = y - (p.y - p.py)*hpx*9;   // a tail nine frames long
        ctx.globalAlpha = Math.min(1, a*0.3); ctx.lineWidth = (3 + 5*p.z)*unit;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = Math.min(1, a); ctx.lineWidth = (1.1 + 1.6*p.z)*unit;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      }
    }
    // An epic kick's rings: slow, wide, going out as they grow.
    for(let i = S.rings.length - 1; i >= 0; i--){
      const g = S.rings[i]; g.age += dt;
      const u = g.age/g.life;
      if(u >= 1){ S.rings.splice(i, 1); continue; }
      const c = cols[g.slot], e = 1 - Math.pow(1 - u, 3);
      ctx.strokeStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
      ctx.globalAlpha = Math.min(1, (1 - u)*(1 - u)*0.5*g.a*w[2]*alpha*Math.min(1, veil + 0.2));
      ctx.lineWidth = (1.5 + 3*(1 - u))*unit;
      ctx.beginPath(); ctx.arc(g.x*wpx, g.y*hpx, (0.04 + 0.5*e)*hpx, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  // The blend, as the Curtains take it (the hues all sit between teal and
  // violet-rose, so a plain weighted mean never crosses the warm side).
  const room = {};
  function curtain(){
    for(const key of CURTAIN_KEYS){ let v = 0; for(let m = 0; m < 4; m++) v += w[m]*CURTAIN[MOODS[m]][key]; room[key] = v; }
    return room;
  }
  return {
    listen, paint, kick, newSong, curtain, words, raw,
    weights: () => w.slice(),
    lead: () => MOODS[w.indexOf(Math.max(w[0], w[1], w[2], w[3]))],
    glowRgb: () => cols[0][0] + cols[0][1] + cols[0][2] > 0 ? cols[0].slice() : look.rgb[0].map(Math.round),
    debug: () => ({ w: w.slice(), scores: scores.slice(), f: Object.assign({}, ear.f), raw: { B: ear.B, M: ear.M, T: ear.T, level: ear.level, slow: ear.slow, onset: ear.onset, heard: ear.heard, bpm: ear.bpm }, drive: moodDrive(ear.f), ahead: !!ear.ahead, lean: lean.slice(),
                    pulse: S.pulse, lights: S.parts.length, rings: S.rings.length, look: { speed: look.speed, density: look.density, veil: look.veil, shapes: Object.assign({}, look.shapes), rgb: look.rgb.map(c => c.map(Math.round)) } })
  };
}
const api = { create, createMemory, wordMoods, moodScores, moodDrive, moodBlend, MOODS, SHAPES, MM, LOOK, CURTAIN, WORDS };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.MoodMode = api;
})(typeof window !== 'undefined' ? window : globalThis);
