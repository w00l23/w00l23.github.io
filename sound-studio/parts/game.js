// The rhythm game: the song's note chart, the run, the lanes and what they
// draw, the score, the confetti, and the tap test that times it.
//
// This file is the game, whole: it reads nothing of the page's but what it is
// handed. The page reads it the first time Play is chosen, makes it once
// (StudioGame.create(document, page)) and keeps what the game only borrows: which mode the studio is in, the song,
// the volume and where the sound goes (setPlayRouting), the studio's own
// shortcuts. `page` is what the game asks of the page, under the page's own
// names: a value that moves (viz, audioEl, lastFile, reduceMotion...) is read as
// page.<name>, each time it is wanted; what never changes (the canvas, the page's
// functions) is taken once, below. It writes one of them: page.gameMode. Keys,
// fingers and the window are heard through page.listen: the page has held those
// places in line since it opened, so the order things are heard in does not hang
// on when this file came. What it gives back:
//   draw(ctx, now)              a frame of the lanes, over the room
//   setMode('visual' | 'play')
//   start(), pause(), resume(), toggle(), state()   the run
//   songEnded(), songPaused(), songPlayed()         the player's own events: the run follows the song
//   reset()                     fresh score, combo and notes
//   newSong(), unready()        another song: its chart will say what it was made from; there is no chart yet
//   forget()                    the chart is to be read again (a stem chart came)
//   live(), spawn(band, hit)    whether notes come from the hits heard (no chart); one such note
//   ear(actx), travelMs()       where the sound goes in while playing (the stumble's filters); how long a note falls
//   instrument(), chartKind()   what the notes follow; what the chart was really made from
//   confetti(n), calOpen()      a shower; whether the tap test is open
//   inside()                    what it holds, for a check
(function(root){
'use strict';

function create(document, page){
// What of the page never changes, under the names this code has always called it by.
const { canvas, PLAY_SENSITIVITY, DETECTOR_SENSITIVITY, loadPrefs, savePref, setPlayingUI, setPlayRouting, masterOut, songOut, ensureAudioEngine, stopMic,
        syncTransport, syncLyricsUI, stemNoteSync, stemChartFor, songLookName, lyrLockBuild, lyrLockTick, lyrLockEar,
        roomGlowRgb, makeGlowSprite, hexRGB } = page;
let ctx = null;   // the canvas a frame is drawn on, handed with each (see draw)

// ===================== SDFJKL RHYTHM MODE (Phase 1) =====================
// The same analyzer hits that launch fireworks can instead spawn falling
// notes in a 6-lane overlay: S D F = bass (left hand), J K L = voice
// (right hand). Local scoring only — no backend.
//
// HOW THE SYNC WORKS: a note needs TRAVEL_MS to fall from the top of the
// screen to the hit line, but the analyzer only knows about a beat the
// instant it happens — so spawned-on-detection notes would always arrive
// TRAVEL_MS *after* you heard the beat. Fix: in play mode the audio you
// HEAR is routed through a DelayNode of exactly TRAVEL_MS. The analyzer
// listens to the un-delayed signal, spawns the note immediately, and the
// note reaches the line at the exact moment the delayed beat reaches your
// ears. (Side effect: VU bars + waveform read the un-delayed signal, so in
// play mode they lead what you hear by TRAVEL_MS. Cosmetic only.)
const RHYTHM = {
  TRAVEL_MS: 1600,   // note fall time; also the audio delay in play mode
  PERFECT_MS: 50,    // ± window for Perfect
  GOOD_MS: 120,      // ± window for Good; outside = Miss
  PERFECT_PTS: 100,
  GOOD_PTS: 50,
  COMBO_STEP: 10,    // every 10 combo raises the multiplier by 1...
  MAX_MULT: 4,       // ...capped at 4x
  QUANTIZE_MS: 130,  // max nudge when snapping a note onto the beat grid
  CAL_MS: 0,         // manual timing calibration: raise if hits feel "late"
  HOLD_MIN_MS: 450,  // a sung note sustained this long becomes a hold note
  HOLD_TICK_MS: 100, // while holding, score ticks this often...
  HOLD_TICK_PTS: 10, // ...worth this much each
  HOLD_RELEASE_SLACK_MS: 150, // letting go this close to a hold's end still counts as holding it through
  NEAR_MISS: 1.75,   // a press this many Good windows from a note spends that note as a MISS; further out it is an EMPTY press
  LANE_KEYS: ['s','d','f','j','k','l'],
  LOW_KEY_DROP: 14,  // px: how much lower V's and N's letters are drawn
  LANE_KEYS_8: ['s','d','f','v','n','j','k','l'],   // Hard: two more keys on the row below, V and N, between the hands
  // Which finger within the hand: hit.ratio below the first breakpoint sits
  // on the inner lane, above the second pushes to the outer lane.
  LANE_SPLIT: [2.5, 3.3],
  // Live-spawn breathing room per lane (fallback mode only; the chart has
  // its own density rules): at most ~one note per half-beat, never tighter
  // than MIN, and IDLE applies before a BPM lock exists.
  LANE_GAP_MIN_MS: 160,
  LANE_GAP_SLACK_MS: 20,
  LANE_GAP_IDLE_MS: 200,
  // Stumble chain: how hard the missed hand's instrument ducks out of the
  // mix (dB), how fast it ducks, how long it stays down, how slowly it heals.
  STUMBLE_BASS_DB: -18,
  STUMBLE_VOICE_DB: -12,
  STUMBLE_ATTACK_S: 0.04,
  STUMBLE_HOLD_S: 0.35,
  STUMBLE_RELEASE_S: 0.3,
  // The count-in's beat: the chart's own, doubled until it is at least MIN
  // and never slower than MAX; BEAT_MS when the song gave no beat.
  COUNT_BEAT_MS: 600,
  COUNT_BEAT_MIN_MS: 450,
  COUNT_BEAT_MAX_MS: 900,
  COMBO_HEAT: [10, 30, 60],   // the combo warms a step at each of these
  COMBO_CONFETTI_EVERY: 50,   // every this many in a row...
  COMBO_CONFETTI: 60,         // ...a small shower of this many pieces
  // The grade: accuracy (%) at or over each; an S also needs no miss. Under C is a D.
  RANK_S: 97, RANK_A: 90, RANK_B: 75, RANK_C: 50,
  END_CONFETTI_ACC: 60,       // a run at or over this accuracy gets the big shower...
  END_CONFETTI_BIG: 180,      // ...of this many pieces;
  END_CONFETTI_SMALL: 80,     // any other, this many
  COMBO_SHOW: 2,              // the combo number is drawn over the lanes from this many in a row
  SCORE_ROLL_MS: 240,         // the score counts up toward its new value with this time constant
  SPLASH_MS: 650,             // a key press ripples on the water line this long
  SPLASH_MAX: 16,             // ...at most this many at once (a mashing hand)
  GAP_DIM: 0.55,              // in a long rest the lanes' own light drops by this share
  GAP_EASE_MS: 380,           // ...and the dim and the ring ease in and out over about this long
  GAP_RING_R: 20,             // the countdown ring's radius (px)
  HIT_RING_MS: 320,           // a caught note's rings race out over this long
  MISS_FLOOD_MS: 360,         // the violet flood up the lane of a missed one
  VERDICT_MS: 550,            // the verdict's word floats up for this long...
  VERDICT_POP_MS: 140,        // ...landing a little large and settling over this
  NOTE_OUT_MS: 180,           // a judged note fades out over this long
  CONFETTI_MAX: 300,          // pieces in the air at once: a hard cap keeps an iPhone smooth
};
// Offline chart analysis tunables (buildChart/detectOnsets and the chart
// feeder in drawRhythm) — kept beside RHYTHM so every gameplay-feel number
// lives in one place instead of scattered through the analysis code.
const CHART = {
  BASS_ONSET_SEP_MS: 220,   // min gap between detected kicks
  VOICE_ONSET_SEP_MS: 250,  // min gap between detected sung syllables
  HOP_S: 0.0116,            // energy-envelope hop (~11.6ms)
  FLUX_LOCAL_MULT: 1.6,     // onset threshold vs ±1s local mean flux
  FLUX_GLOBAL_FLOOR: 0.02,  // tiny global floor so silence never triggers
  HOLD_PEAK_FRAC: 0.25,     // sustain must reach this much of the track's vocal peak
  HOLD_FLOOR_FRAC: 0.50,    // ...and stay above this much of its own peak
  HOLD_GRACE_MS: 120,       // vibrato/consonant dips forgiven this long
  HOLD_MAX_MS: 5000,        // longest hold note we'll chart
  FEED_LOOKAHEAD_MS: 60,    // feed chart notes this early beyond TRAVEL_MS
  RECUE_BACK_MS: 400,       // a jump this far backward re-cues the chart
  ARM_SKIP_MS: 150,         // on (re)cue, notes this close to the line are skipped, not missed
  RECUE_FWD_MS: 500,        // the clock jumping this far forward in one frame (a hidden tab) skips ahead
  // Breathing room between notes (see laneGapMs / handGapMs): the difficulty's
  // share of a beat, never tighter than the FLOOR however fast the song; and
  // when the song gave no beat, NO_GRID times that share instead.
  LANE_GAP_FLOOR_MS: 300,   // the same key again
  LANE_GAP_NO_GRID_MS: 450,
  HAND_GAP_FLOOR_MS: 200,   // the same hand again
  HAND_GAP_NO_GRID_MS: 520,
  HOLD_TAIL_MS: 150,        // onsets this soon after a hold's end are skipped: the singer is still on the note
  // The singing hand's lanes follow the melody (see pitchAt / pitchLanes).
  PITCH_WIN: 4096,          // samples of the voice band read for one note's pitch (~90ms)
  PITCH_DELAY_MS: 30,       // read this far after the onset: past the consonant, into the vowel
  PITCH_LO: 48, PITCH_HI: 84, // candidate notes, MIDI (C3..C6)
  PITCH_STEP: 0.5,          // semitones between candidates
  PITCH_STAY: 0.02,         // a candidate loses this much per semitone away from the last note (octave slips)...
  PITCH_STAY_MAX: 0.25,     // ...never more than this
  PITCH_STAY_MS: 2000,      // ...and only when the last note was this recent
  PITCH_LOCAL_MS: 8000,     // a note's lane is its rank among the notes sung this long either side
  PITCH_SAME: 0.75,         // semitones: closer than this is the same note, and the same key
};
// Difficulty presets: how fast notes fall (travel), how dense the chart is
// (gaps in beats + what fraction of weak onsets get pruned), and how long a
// vocal must sustain to become a hold note.
const DIFFICULTIES = {
  easy:   { travel: 2200, laneBeats: 2,    handBeats: 1,    bassPrune: 0.50, voicePrune: 0.35, holdMin: 600, perfect: 90,  good: 220 },
  normal: { travel: 1600, laneBeats: 1,    handBeats: 0.5,  bassPrune: 0.30, voicePrune: 0.15, holdMin: 450, perfect: 65,  good: 160 },
  hard:   { travel: 1200, laneBeats: 0.5,  handBeats: 0.34, bassPrune: 0.15, voicePrune: 0,    holdMin: 400, perfect: 45,  good: 110, keys: 8 },
};
let difficulty = 'easy';
function laneGapMs(grid, D){ return grid.beatMs ? Math.max(CHART.LANE_GAP_FLOOR_MS, grid.beatMs*D.laneBeats) : CHART.LANE_GAP_NO_GRID_MS*D.laneBeats; }
function handGapMs(grid, D){ return grid.beatMs ? Math.max(CHART.HAND_GAP_FLOOR_MS, grid.beatMs*D.handBeats) : CHART.HAND_GAP_NO_GRID_MS*D.handBeats; }
// Zen: the same lanes, the same chart, the same holds, with nothing counted.
// No score, no combo, no verdict, no rank. A note that goes by fades in its
// own colour; a note that is caught leaves a soft halo in the room's colour.
// It is a switch beside the difficulties, not one of them, and it is remembered.
const ZEN = {
  GLOW_MS: 700,        // how long a caught note's halo lasts
  GLOW_ALPHA: 0.5,     // ...and how bright it gets (kept gentle)
  MISS_FADE_MS: 420,   // a note that went by takes this long to fade out
  SINK: 0.4,           // past the line a note slows to this share of its fall, as if sinking
};
let zenOn = loadPrefs().zen === true;
// The keys in play. Easy and Normal have six: S D F for the left hand, J K L
// for the right. Hard has eight: V and N, on the row below, sit between the
// hands, one for each (S D F V | N J K L). Every lane number in a chart counts
// along that row of keys, left to right.
function laneKeys(){ return DIFFICULTIES[difficulty].keys === 8 ? RHYTHM.LANE_KEYS_8 : RHYTHM.LANE_KEYS; }
function laneCount(){ return laneKeys().length; }
function handLanes(){ return laneCount()/2; }      // lanes below this number are the left hand's
// A lane's colour: the eight colours are laid out for the eight keys, and the
// six keys keep the six they always had (V's and N's are skipped).
function laneTint(i){ return laneCount() === 8 ? i : (i < 3 ? i : i + 2); }

let notes = [];
let laneFlash = [0,0,0,0,0,0,0,0];
let hitFx = []; // per-hit feedback: rings + verdict text at the receptor
let splashes = [];   // a ripple on the water line for each key press: {lane, t0}
let shownScore = 0;   // the score as the HUD shows it while it counts up (see rollScore)
const waitRing = {on: false, t0: 0, t: 0, amt: 0};   // the long rest: the lanes' dim and the countdown ring (see gameWaitSync)
let laneLastArrive = [0,0,0,0,0,0,0,0];
function freshStats(){ return {score:0, combo:0, maxCombo:0, perfect:0, good:0, miss:0, stray:0}; }   // stray = presses with no note near them
let stats = freshStats();

const hudEl = document.getElementById('scoreHud');
const hudScore = document.getElementById('hudScore');
const hudCombo = document.getElementById('hudCombo');
const hudJudge = document.getElementById('hudJudge');
const gameWaitEl = document.getElementById('gameWait');
const hudBest = document.getElementById('hudBest');
const summaryEl = document.getElementById('summary');
const pauseEl = document.getElementById('gamePause');

// Audio routing for play mode (see the block comment above), plus the
// STUMBLE CHAIN: in play mode the song passes through two surgical filters
// and a master gain. Miss a drum note (SDF) and the low end drops out of
// the mix for a beat; miss a vocal note (JKL) and the mids go hollow —
// the song audibly falters when your hands do, then recovers. That's the
// "keep touching or something feels off" loop.
let fxBass = null, fxVoice = null, fxGain = null;
function ensureFx(actx){
  if(fxGain) return;
  fxBass = actx.createBiquadFilter();
  fxBass.type = 'lowshelf'; fxBass.frequency.value = 200; fxBass.gain.value = 0;
  fxVoice = actx.createBiquadFilter();
  fxVoice.type = 'peaking'; fxVoice.frequency.value = 1000; fxVoice.Q.value = 0.9; fxVoice.gain.value = 0;
  fxGain = actx.createGain();
  fxBass.connect(fxVoice);
  fxVoice.connect(fxGain);
  fxGain.connect(songOut(actx));
}
function resetFx(){
  if(!fxGain || !page.viz) return;
  const t = page.viz.audioContext.currentTime;
  for(const p of [fxBass.gain, fxVoice.gain]){ p.cancelScheduledValues(t); p.setValueAtTime(0, t); }
  fxGain.gain.cancelScheduledValues(t);
  fxGain.gain.setValueAtTime(1, t);
}
function musicStumble(lane){
  if(!page.viz || !fxGain || page.gameMode !== 'play') return;
  const t = page.viz.audioContext.currentTime;
  // No whole-mix dip — that read as the song "cutting". Instead only the
  // missed hand's instrument steps out of the mix and eases back in: the
  // song keeps rolling, it's just missing its bass (or its voice) for a
  // moment. Fast-but-smooth ramp down, slower ride back up.
  // (On the drum chart the kick sits on F and J: those take the low end, the
  // snare and hi-hat keys the middle. One instrument's own chart takes its
  // own part of the song on every key.)
  const low = !chartReady || chartKind === 'all' || chartKind === 'mix' ? lane < handLanes()
    : chartKind === 'drums' ? drumLanes()[DRUM.KICK].indexOf(lane) >= 0 : !!NOTE.LOW[chartKind];
  const band = low ? fxBass.gain : fxVoice.gain;
  band.cancelScheduledValues(t);
  band.setTargetAtTime(low ? RHYTHM.STUMBLE_BASS_DB : RHYTHM.STUMBLE_VOICE_DB, t, RHYTHM.STUMBLE_ATTACK_S);
  band.setTargetAtTime(0, t + RHYTHM.STUMBLE_HOLD_S, RHYTHM.STUMBLE_RELEASE_S);
}

function resetRhythm(){
  notes = [];
  hitFx = [];
  splashes = [];
  stats = freshStats();
  laneLastArrive = [0,0,0,0,0,0,0,0];
  clearTimeout(showJudge._t); // a stale judge flash must not outlive the reset
  hudJudge.textContent = '';
  gameWaitEl.textContent = ''; gameWaitEl.classList.remove('on');
  waitRing.on = false; waitRing.amt = 0;
  summaryEl.style.display = 'none';
  updateHud();
}

function setGameMode(mode){
  if(mode === 'play') stopMic();   // the game needs a song to chart
  page.gameMode = mode;
  if(page.viz) page.viz.setSensitivity(mode === 'play' ? PLAY_SENSITIVITY : DETECTOR_SENSITIVITY);
  resetRhythm();
  hudEl.style.display = mode === 'play' ? 'block' : 'none';
  document.body.classList.toggle('playing', mode === 'play');   // no text selection while playing (see the CSS)
  if(window.LiveFx) LiveFx.place(mode === 'play');   // the FX pad moves to the top, clear of the lanes
  document.getElementById('difficultySection').hidden = mode !== 'play';
  document.querySelectorAll('#modes .shape-btn').forEach(el=>
    el.classList.toggle('active', el.dataset.mode === mode));
  if(mode === 'play'){
    stemNoteSync();
    // A run is the song from its first bar: reads the chart, counts in, plays.
    if(page.lastFile && page.audioEl && page.audioEl.src && !page.libWaiting) startRun();
    else run.state = 'idle';
  } else {
    chartReady = false;
    leaveRun();
    setPlayRouting(false);
    if(page.lyr && page.lastFile) lyrLockBuild(page.lastFile);   // the words are back: their lock, if the run did not make it already
  }
  syncTransport();   // no seeking under a note chart
  syncLyricsUI();    // the lyrics step aside for the lanes
}
function setDifficulty(name){
  difficulty = name;
  RHYTHM.TRAVEL_MS = DIFFICULTIES[name].travel;
  RHYTHM.PERFECT_MS = DIFFICULTIES[name].perfect;
  RHYTHM.GOOD_MS = DIFFICULTIES[name].good;
  document.querySelectorAll('#difficulty .shape-btn[data-diff]').forEach(el=>   // the three difficulties; the Zen switch beside them keeps its own light
    el.classList.toggle('active', el.dataset.diff === name));
  chartFor = null; // the chart depends on difficulty — force a rebuild
  chartReady = false;
  resetRhythm();
  // A new difficulty is a new chart, so a run in progress starts over with it.
  if(page.gameMode === 'play' && page.lastFile && run.state !== 'idle' && run.state !== 'ended') startRun();
  else showBest();
}
const diffBar = document.getElementById('difficulty');
[['easy','Easy'],['normal','Normal'],['hard','Hard']].forEach(([name, labelTxt])=>{
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'shape-btn tech-btn' + (name === difficulty ? ' active' : '');
  b.dataset.diff = name;
  b.textContent = labelTxt;
  b.onclick = ()=> setDifficulty(name);
  diffBar.appendChild(b);
});
RHYTHM.TRAVEL_MS = DIFFICULTIES[difficulty].travel;
RHYTHM.PERFECT_MS = DIFFICULTIES[difficulty].perfect;
RHYTHM.GOOD_MS = DIFFICULTIES[difficulty].good;

// The Zen switch sits in the same row, after Hard: on or off with any difficulty.
const zenBtn = document.createElement('button');
zenBtn.type = 'button';
zenBtn.id = 'zenBtn';
zenBtn.className = 'shape-btn tech-btn';
zenBtn.textContent = '\u263E Zen';
zenBtn.title = 'the same notes with nothing counted: no score, no combo, no miss';
zenBtn.onclick = ()=> setZen(!zenOn);
diffBar.appendChild(zenBtn);
function syncZenUI(){
  zenBtn.classList.toggle('active', zenOn);
  zenBtn.setAttribute('aria-pressed', zenOn ? 'true' : 'false');
  hudEl.classList.toggle('zen', zenOn);
}
function setZen(on){
  on = !!on;
  if(on === zenOn) return;
  zenOn = on;
  savePref('zen', zenOn);
  syncZenUI();
  // Whatever the other way of playing left on screen goes: its numbers, its words.
  stats = freshStats();
  hitFx = [];
  clearTimeout(showJudge._t);
  hudJudge.textContent = '';
  summaryEl.style.display = 'none';
  updateHud();
  showBest();
  // Into Zen the song just carries on. Out of it, a score counts from the
  // first bar, so a run in progress starts over (a count-in back into the
  // middle of the song, after a pause, is a run in progress too).
  const midRun = run.state === 'playing' || run.state === 'paused' || (run.state === 'countin' && !run.preroll);
  if(!zenOn && page.gameMode === 'play' && page.lastFile && midRun) startRun();
}
syncZenUI();

// Which instrument the notes follow. 'all' is the chart read from the song
// itself (bass on S D F, the melody on J K L) or, for a song that has been
// split, its instruments together (see mixChart). 'drums' plays the drum stem's
// own hits, and 'voice', 'bass' and 'guitar' that stem's own notes, when the
// song has been split (see "Stem charts"); a song that has not, or that has no
// such instrument in it, falls back to 'all', and the Stems line says so.
let instrument = 'all';
let chartKind = 'all';    // what the chart in play was really made from: 'all' (the song itself), 'mix' (All from the stems) or an instrument's stem
function setInstrument(name){
  instrument = name;
  chartKind = name;   // until the chart is built and says what it was really made from
  document.querySelectorAll('#instrument .shape-btn').forEach(el=>
    el.classList.toggle('active', el.dataset.inst === name));
  chartFor = null; // another instrument is another chart
  chartReady = false;
  resetRhythm();
  if(page.gameMode === 'play' && page.lastFile && run.state !== 'idle' && run.state !== 'ended') startRun();
  else showBest();
  stemNoteSync();
}
const instBar = document.getElementById('instrument');
[['all','All'],['drums','Drums'],['voice','Voice'],['bass','Bass'],['guitar','Guitar']].forEach(([name, labelTxt])=>{
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'shape-btn tech-btn' + (name === instrument ? ' active' : '');
  b.dataset.inst = name;
  b.textContent = labelTxt;
  b.onclick = ()=> setInstrument(name);
  instBar.appendChild(b);
});

// ---------- Song chart: whole-track pre-analysis ----------
// Reactive spawning (notes born the instant a beat is detected) can never
// feel like really playing the song — the game finds out about each beat
// zero seconds in advance. So when a track loads in play mode, the whole
// file is decoded and analyzed OFFLINE first: bass filtered below 150Hz for
// kicks, a 250-2000Hz bandpass for vocal syllables, onsets detected from
// the energy envelope, snapped to a globally-estimated beat grid. The song
// then plays completely normally (no DelayNode) and notes are scheduled
// ahead of time against the song clock — a real chart, like Guitar Hero.
// Live detection + the audio delay remain as the fallback if decoding fails.
let chartFor = null;      // which File the built chart belongs to
let chartNotes = [];      // [{lane, t}] in song-time ms, sorted
let chartIdx = 0;         // next chart note to feed into play
let chartReady = false;
let chartBuilding = false;
let lastGnow = 0;

// The game clock: song time when a chart is driving, wall time in the
// live-detection fallback. outputLatency shifts it so "now" means "what
// your ears are hearing", not "what the decoder has scheduled".
function gameClock(){
  if(chartReady && page.audioEl){
    const lat = page.viz ? (page.viz.audioContext.outputLatency || page.viz.audioContext.baseLatency || 0)*1000 : 0;
    // Counting in to the first bar: the clock climbs to zero from below, so
    // the opening notes are already falling when the music starts.
    if(run.preroll){
      if(run.state === 'countin') return -Math.max(0, run.countEnd - performance.now()) - lat - RHYTHM.CAL_MS;
      if(run.state === 'paused') return run.heldClock;
    }
    return page.audioEl.currentTime*1000 - clockLock - lat - RHYTHM.CAL_MS;
  }
  return performance.now();
}
// The game clock against the sound. The player's clock is not always where the
// sound is: after a pause or a jump Safari's engine can leave it a full second
// AHEAD of what is sounding, and it stays there (docs/lyrics/README.md has the
// measurements; Chrome's engine and the Mac app stay within a few ms). The
// lyrics already check this for themselves (the lyric lock, further down), and
// a note chart needs it more than words do. So in play mode the lock is built
// for every song, asked from the game's own frame, and what it reads comes off
// gameClock as clockLock (ms; + = the clock is ahead of the sound).
//
// A small change is taken as it comes. A big one (the full second) is only
// believed when a second reading, a moment later, says the same: one bad match
// would otherwise throw the whole chart. When the clock does step back, the
// notes that already went by are not played a second time (see drawRhythm).
const GAME_LOCK = {
  ON: 1,            // ← 0: the game follows the player's clock alone, as before
  SMALL_MS: 60,     // a change up to this is taken at once (under the Good window: it cannot cost a note)
  AGREE_MS: 40,     // a bigger one needs a second reading this close to the first...
  CONFIRM_MS: 250,  // ...asked for this soon after
};
let clockLock = 0;
const gameLock = { checks: 0, pending: null };
function gameLockReset(){
  clockLock = 0; gameLock.checks = 0; gameLock.pending = null;
  page.lyrLock.off = 0; page.lyrLock.checks = 0;   // a run starts from a jump to the first bar: the last run's reading is not this one's
}
// Once a frame while a chart is in play. Returns how far the lock just moved
// the clock (ms: + = back, − = forward, 0 = it did not).
function gameLockSync(now){
  if(!GAME_LOCK.ON || !page.LYR_LOCK.ON || page.lyrLock.song !== page.lastFile || !page.lyrLock.ref) return 0;
  lyrLockTick(now);
  if(page.lyrLock.checks === gameLock.checks) return 0;   // nothing new was read
  gameLock.checks = page.lyrLock.checks;
  const read = page.lyrLock.off*1000, step = read - clockLock;
  if(Math.abs(step) > GAME_LOCK.SMALL_MS){
    if(gameLock.pending === null || Math.abs(read - gameLock.pending) > GAME_LOCK.AGREE_MS){
      gameLock.pending = read;
      page.lyrLock.due = now + GAME_LOCK.CONFIRM_MS;      // ask again soon...
      page.lyrLock.settle = true;                         // ...and once more after that: the first second after a pause reads a little off
      return 0;
    }
  }
  gameLock.pending = null;
  clockLock = read;
  return step;
}

// ---------- The run ----------
// One play of the song from its first bar, under one chart. The song waits
// for the chart (READING SONG…), then a three-beat count-in during which the
// first notes are already on their way down, and only then does the music
// start — so nothing at the top of the song is lost to the build, and a score
// always means the whole song. Pausing holds everything where it is; resuming
// counts in again with the notes held still.
//   idle     not in play mode, or no song loaded
//   reading  the chart is being built; the song is held at its start
//   countin  3 · 2 · 1
//   playing  presses are judged
//   paused   Esc, the ⏸ button, a hidden tab, or the song stopped from outside
//   ended    the song ran out; the summary is up
const run = { id: 0, state: 'idle', preroll: false, countEnd: 0, countMs: 0, beat: RHYTHM.COUNT_BEAT_MS, timer: 0, heldClock: 0 };
let chartGrid = { beatMs: 0, phase: 0 };   // the built chart's own beat: the count-in's pace and the lanes' pulse
async function startRun(){
  if(page.gameMode !== 'play' || !page.lastFile || !page.audioEl || !page.audioEl.src) return;
  const id = ++run.id;
  clearTimeout(run.timer);
  pauseEl.classList.remove('on');
  run.state = 'reading'; run.preroll = false;
  page.audioEl.pause();
  try{ page.audioEl.currentTime = 0; }catch(e){}
  setPlayingUI(false);
  resetRhythm();
  showBest();
  await prepareChart();                              // builds the chart, or finds the one already built
  if(id !== run.id || page.gameMode !== 'play') return;   // another run, or another mode, took over meanwhile
  if(GAME_LOCK.ON){   // the clock is checked against the sound (after the chart: one decode at a time)
    lyrLockBuild(page.lastFile); gameLockReset();
    if(page.viz) lyrLockEar(page.viz.audioContext);   // listening from the first note, so the first check is a real one
  }
  if(!chartReady){                                   // no chart could be built: live notes, nothing to count in to
    beginPlay();
    if(cal.open) pauseRun();
    return;
  }
  if(!page.audioEl.paused) page.audioEl.pause();
  try{ page.audioEl.currentTime = 0; }catch(e){}
  countIn(true);
  if(cal.open) pauseRun();                           // the tap test was opened while the song was being read: it waits
}
// Three beats at the song's own pace (a quick song counts in half-time), or a
// steady 600 ms where no beat was found.
function countIn(preroll){
  const id = run.id;
  let beat = chartReady && chartGrid.beatMs ? chartGrid.beatMs : RHYTHM.COUNT_BEAT_MS;
  while(beat < RHYTHM.COUNT_BEAT_MIN_MS) beat *= 2;
  run.beat = Math.min(RHYTHM.COUNT_BEAT_MAX_MS, beat);
  run.countMs = run.beat*3;
  run.countEnd = performance.now() + run.countMs;
  run.preroll = !!preroll && chartReady;
  run.state = 'countin';
  if(run.preroll) armChart();   // from three beats before the first bar: nothing is skipped
  clearTimeout(run.timer);
  run.timer = setTimeout(()=>{ if(id === run.id && run.state === 'countin') beginPlay(); }, run.countMs);
}
function beginPlay(){
  const id = run.id;
  clearTimeout(run.timer);
  run.state = 'playing'; run.preroll = false;
  pauseEl.classList.remove('on');
  if(page.viz) page.viz.resume();
  const p = page.audioEl.play();
  if(p && p.then) p.then(()=>{ if(id === run.id) setPlayingUI(true); }).catch(()=>{
    // The browser wouldn't start sound by itself (nothing has been clicked on
    // this page yet): wait, paused, for a click or a key.
    if(id !== run.id || page.gameMode !== 'play' || !page.audioEl.paused) return;
    holdRun(chartReady && page.audioEl.currentTime < 0.05);
  });
}
// Into the paused state, whoever stopped the song. preroll: it was stopped
// before the first bar, so resuming counts in from the top again.
function holdRun(preroll){
  const held = gameClock();
  clearTimeout(run.timer);
  run.heldClock = held;
  run.preroll = !!preroll;
  run.state = 'paused';
  setPlayingUI(false);
  pauseEl.classList.add('on');
}
function pauseRun(){
  if(page.gameMode !== 'play' || (run.state !== 'playing' && run.state !== 'countin')) return;
  holdRun(run.state === 'countin' && run.preroll);
  if(page.audioEl && !page.audioEl.paused) page.audioEl.pause();
}
function resumeRun(){
  if(page.gameMode !== 'play' || run.state !== 'paused') return;
  pauseEl.classList.remove('on');
  if(page.viz) page.viz.resume();
  countIn(run.preroll);
}
// The play button, in play mode: pause, resume, or (after the song) go again.
function toggleRun(){
  if(run.state === 'playing' || run.state === 'countin') pauseRun();
  else if(run.state === 'paused') resumeRun();
  else if(run.state !== 'reading') startRun();
}
// Back to Visual. A song the game was holding at its start goes on by itself;
// one the player paused stays paused.
function leaveRun(){
  const was = run.state;
  run.id++;
  clearTimeout(run.timer);
  run.state = 'idle'; run.preroll = false;
  pauseEl.classList.remove('on');
  calClose();
  if((was === 'reading' || was === 'countin') && page.audioEl && page.audioEl.src && page.audioEl.paused){
    if(page.viz) page.viz.resume();
    page.audioEl.play().then(()=> setPlayingUI(true)).catch(()=>{});
  }
}
// The song stopped or started from outside the game (a media key, headphones
// unplugged, a recording starting it over): the run follows it.
function onAudioPaused(){
  if(page.gameMode !== 'play' || run.state !== 'playing' || !page.audioEl) return;
  if(page.audioEl.ended || (page.audioEl.duration && page.audioEl.currentTime >= page.audioEl.duration - 0.3)) return;   // the end of the song is not a pause
  holdRun(false);
}
function onAudioPlayed(){
  if(page.gameMode !== 'play' || (run.state !== 'paused' && run.state !== 'countin')) return;
  clearTimeout(run.timer);
  run.state = 'playing'; run.preroll = false;
  pauseEl.classList.remove('on');
  setPlayingUI(true);
}
// A hidden tab stops the frame loop but not the song, so the run is paused
// rather than left to play on unseen.
page.listen.visibilitychange(()=>{ if(document.hidden) pauseRun(); });
document.getElementById('hudPause').addEventListener('click', (e)=>{ e.currentTarget.blur(); if(run.state === 'paused') resumeRun(); else pauseRun(); });
document.getElementById('hudRestart').addEventListener('click', (e)=>{ e.currentTarget.blur(); if(run.state !== 'reading') startRun(); });
document.getElementById('gpResume').addEventListener('click', (e)=>{ e.currentTarget.blur(); resumeRun(); });
document.getElementById('gpRestart').addEventListener('click', (e)=>{ e.currentTarget.blur(); startRun(); });

// ---------- Best scores ----------
// The best finished run of each song at each difficulty, kept under the
// song's name the way its look is (songLookName), newest last.
const BEST_KEY = 'soundStudio.best', BEST_MAX = 500;
function bestScores(){
  try{ return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; }catch(e){ return {}; }
}
function bestFor(file, diff){
  const b = file ? bestScores()[songLookName(file)] : null;
  return (b && b[diff]) || null;
}
function saveBest(file, diff, rec){
  const name = songLookName(file);
  if(!name) return;
  try{
    const all = bestScores();
    const mine = all[name] || {};
    delete all[name];
    mine[diff] = rec;
    all[name] = mine;
    const names = Object.keys(all);
    for(let i = 0; i < names.length - BEST_MAX; i++) delete all[names[i]];
    localStorage.setItem(BEST_KEY, JSON.stringify(all));
  }catch(e){}
}
// Where a run's best is kept: by difficulty, and by instrument when the chart
// was an instrument's own ('easy' stays the All chart's, so old bests stand).
// (Hard on eight keys is its own game: its bests are kept apart from the six-key Hard's, which stay as they are.)
function bestSlot(){ const d = difficulty + (laneCount() === 8 ? '8' : ''); return chartKind === 'all' ? d : d + '|' + chartKind; }
function showBest(){
  const b = page.gameMode === 'play' && !zenOn ? bestFor(page.lastFile, bestSlot()) : null;
  hudBest.textContent = b ? 'Best ' + Number(b.score).toLocaleString() + ' · ' + b.rank : '';
}

// Put the chart in play from wherever the song is now. A chart usually
// arrives after the song has started (the build takes a second or two), so
// notes already behind the hit line are skipped, not swept up as misses.
function armChart(){
  chartReady = true;
  notes = [];
  const g = gameClock();
  lastGnow = g;
  chartIdx = 0;
  while(chartIdx < chartNotes.length && chartNotes[chartIdx].t < g + CHART.ARM_SKIP_MS) chartIdx++;
}
let chartForKind = 'all'; // what chartFor's chart was made from (chartKind is reset when a song loads)
let chartBuildId = 0;     // only the newest build may touch the chart or the HUD
async function prepareChart(){
  if(!page.viz || !page.lastFile) return;
  if(chartFor === page.lastFile && chartNotes.length){ // already built for this song
    chartBuildId++; chartBuilding = false; // any build still running is stale now
    setPlayRouting(false);
    chartKind = chartForKind;   // the song was loaded again: its chart is still what it was made from
    showBest(); stemNoteSync();
    armChart();
    return;
  }
  const id = ++chartBuildId;
  chartReady = false; chartBuilding = true;
  chartNotes = []; chartIdx = 0;
  setPlayRouting(false); // chart mode plays audio un-delayed
  clearTimeout(showJudge._t); // don't let a pending 500ms judge-clear wipe the status
  hudJudge.textContent = 'Reading song…';
  hudJudge.style.color = '#dcd8ee';
  hudJudge.style.textShadow = 'none';
  const req = page.lastFile;
  try{
    const built = await buildChart(req);
    if(id !== chartBuildId || req !== page.lastFile || page.gameMode !== 'play') return; // user moved on mid-build
    chartFor = req; chartNotes = built.notes; chartKind = chartForKind = built.kind || 'all';
    showBest(); stemNoteSync();   // the best score and the Stems line are this chart's
    chartGrid = { beatMs: built.beatMs || 0, phase: built.phase || 0 };
    armChart(); // also drops any stray live-spawned notes (different clock)
  }catch(err){
    console.warn('Chart build failed — falling back to live detection:', err);
    if(id !== chartBuildId || req !== page.lastFile || page.gameMode !== 'play') return;   // a newer build has the chart now
    chartKind = 'all';
    setPlayRouting(true); // live fallback needs the audio delay to stay in sync
  }finally{
    if(id === chartBuildId){
      chartBuilding = false;
      if(hudJudge.textContent === 'Reading song…') hudJudge.textContent = '';
    }
  }
}

// Reading a song: everything about it that does NOT depend on the difficulty —
// the decode, the two bands, their onsets, the beat grid and the note sung at
// each onset. This is the expensive part (the whole file decoded, then
// rendered through the filters: about 300 MB for a moment on a four-minute
// song), so it is done ONCE per song and kept while it is the song. Each
// difficulty used to do all of it again, and several at once when the
// buttons were clicked quickly — six clicks was twelve renders and over a
// gigabyte. The promise is what is kept, so requests that arrive while the
// song is still being read share the one reading.
let songRead = { file: null, promise: null };
function readSong(file){
  if(songRead.file === file && songRead.promise) return songRead.promise;
  const promise = analyzeSong(file);
  songRead = { file, promise };
  promise.catch(()=>{ if(songRead.promise === promise) songRead = { file: null, promise: null }; });   // a reading that failed isn't kept
  return promise;
}
async function analyzeSong(file){
  const arr = await file.arrayBuffer();
  const buf = await new Promise((res, rej)=> page.viz.audioContext.decodeAudioData(arr, res, rej));
  // One offline pass, both bands at once: the bass (below 150 Hz) comes out on
  // channel 0, the voice band (a 250-2000 Hz bandpass) on channel 1. (It used
  // to be two passes over the whole song, one per band.)
  const o = new OfflineAudioContext(2, buf.length, buf.sampleRate);
  const src = o.createBufferSource(); src.buffer = buf;
  const lo = o.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 150;
  const mid = o.createBiquadFilter(); mid.type = 'bandpass'; mid.frequency.value = 707; mid.Q.value = 0.5; // ≈250-2000Hz
  const merge = o.createChannelMerger(2);
  src.connect(lo); src.connect(mid);
  lo.connect(merge, 0, 0); mid.connect(merge, 0, 1);
  merge.connect(o.destination);
  src.start();
  const rendered = await o.startRendering();
  // An RMS energy envelope of a band (~11.6ms hops).
  function envelope(data){
    const hop = Math.round(rendered.sampleRate * CHART.HOP_S);
    const env = new Float32Array(Math.max(1, Math.floor(data.length/hop)));
    for(let i=0;i<env.length;i++){
      let s = 0; const st = i*hop, en = Math.min(data.length, st+hop);
      for(let j=st;j<en;j++) s += data[j]*data[j];
      env[i] = Math.sqrt(s/(en-st));
    }
    return { env, hopMs: hop/rendered.sampleRate*1000 };
  }
  const bassBand = envelope(rendered.getChannelData(0));
  const voiceData = rendered.getChannelData(1);
  const voiceBand = envelope(voiceData);
  const bassOn = detectOnsets(bassBand, CHART.BASS_ONSET_SEP_MS);   // kicks
  const voiceOn = detectOnsets(voiceBand, CHART.VOICE_ONSET_SEP_MS); // sung syllables / melody hits
  const grid = estimateGrid(bassOn);
  // The note at every sung onset (see pitchAt), read while the voice band's
  // samples are still here; after this only the envelopes and the onsets are
  // kept — a few hundred kilobytes, not the song.
  const pitched = { data: voiceData, rate: rendered.sampleRate };
  const mag = new Float32Array(CHART.PITCH_WIN/2);
  let prevPitch = NaN, prevT = -1e9;
  for(const on of voiceOn){
    on.pitch = pitchAt(pitched, on.t, mag, on.t - prevT < CHART.PITCH_STAY_MS ? prevPitch : NaN);
    if(on.pitch === on.pitch){ prevPitch = on.pitch; prevT = on.t; }
  }
  let vmax = 0;
  for(let i=0;i<voiceBand.env.length;i++) if(voiceBand.env[i] > vmax) vmax = voiceBand.env[i];
  return { bassOn, voiceOn, voiceBand, vmax, grid };
}

// The chart for this difficulty, from the song's reading: which onsets are
// kept, how close together they may sit, which become holds. Cheap — a
// difficulty change costs milliseconds.
async function buildChart(file){
  // (The browser's store can hang when another tab holds it: the song is not kept waiting.)
  const sc = await Promise.race([stemChartFor(file), new Promise(done => setTimeout(done, page.STEMS.WAIT_MS, null))]);
  if(instrument !== 'all'){
    const st = sc && sc.stems[instrument];
    if(instrument === 'drums'){ if(st && st.hits && st.hits.length) return drumChart(st.hits); }
    else if(st && st.notes && st.notes.length) return noteChart(instrument, st.notes);
  }else if(sc){
    const mixed = mixChart(sc);   // a split song: All is its instruments together
    if(mixed) return mixed;
  }
  const { bassOn, voiceOn, voiceBand, vmax, grid } = await readSong(file);

  // Difficulty pruning: drop the weakest onsets — ghost kicks and bleed
  // aren't fun to play, only the ones you can actually hear.
  const D = DIFFICULTIES[difficulty];
  function prune(onsets, frac){
    if(!frac || !onsets.length) return onsets;
    const s = onsets.map(o=>o.strength).sort((a,b)=>a-b);
    const fl = s[Math.floor(s.length*frac)] || 0;
    return onsets.filter(o=>o.strength >= fl);
  }
  const bassKept = prune(bassOn, D.bassPrune);
  const voiceKept = prune(voiceOn, D.voicePrune).map(on => ({ t: on.t, strength: on.strength, pitch: on.pitch }));   // copies: the lanes are written on them, and the reading is shared by every difficulty

  // Sustained-vocal measurement: from an onset, walk the voice envelope
  // forward while it stays above ~42% of the onset's peak (brief dips from
  // vibrato/consonants forgiven). Long enough = a HOLD note: one bar you
  // keep pressed for as long as the singer keeps singing.
  function sustainDur(o){
    const {env, hopMs} = voiceBand;
    const i = Math.round(o.t/hopMs);
    let peak = 0;
    for(let j=i; j<Math.min(env.length, i+Math.round(150/hopMs)); j++) peak = Math.max(peak, env[j]);
    // Hold notes must be LOUD sustains, not background pads/guitars riding
    // in the same 250-2000Hz band — that's what was creating hold notes when
    // nobody was singing. HOLD_PEAK_FRAC of the track's own vocal-band peak
    // = only prominent, up-front sustains qualify.
    if(peak < vmax*CHART.HOLD_PEAK_FRAC) return 0;
    const floor = peak*CHART.HOLD_FLOOR_FRAC; // must HOLD near its peak — decaying instruments drop out
    const grace = Math.round(CHART.HOLD_GRACE_MS/hopMs);
    let j = i, below = 0;
    while(j < env.length){
      if(env[j] < floor){ below++; if(below > grace) break; }
      else below = 0;
      j++;
    }
    const dur = (j - below - i)*hopMs;
    return dur >= D.holdMin ? Math.min(dur, CHART.HOLD_MAX_MS) : 0;
  }

  const notesOut = [];
  // Strength decides the finger within the hand: percentiles keep the split
  // meaningful for any song's dynamics (quiet ballad or compressed EDM).
  // Density: one note per BEAT per lane, two per beat per hand, and a hold
  // note swallows every vocal onset underneath it — playable, not a waterfall.
  function addBand(onsets, base, durOf, byPitch){
    if(!onsets.length) return;
    const strengths = onsets.map(o=>o.strength).sort((a,b)=>a-b);
    const p60 = strengths[Math.floor(strengths.length*0.60)];
    const p85 = strengths[Math.floor(strengths.length*0.85)];
    const p50 = strengths[Math.floor(strengths.length*0.50)], p75 = strengths[Math.floor(strengths.length*0.75)], p90 = strengths[Math.floor(strengths.length*0.90)];
    const H = handLanes();   // 3 keys a hand, or 4 on Hard
    const laneGap = laneGapMs(grid, D);
    const handGap = handGapMs(grid, D);
    // A sung note repeated is the same key repeated — that is what following
    // the melody means — so the singing hand's lanes only keep the hand's gap.
    const sameLaneGap = byPitch ? handGap : laneGap;
    const lastInLane = [-1e9, -1e9, -1e9, -1e9];
    let lastHand = -1e9, holdUntil = -1e9;
    for(const o of onsets){
      if(o.t < holdUntil) continue; // the singer is still holding this note
      let t = o.t;
      if(grid.beatMs){
        const half = grid.beatMs/2;
        const snapped = grid.phase + Math.round((t - grid.phase)/half)*half;
        if(Math.abs(snapped - t) <= RHYTHM.QUANTIZE_MS) t = snapped;
      }
      const li = byPitch ? o.lane : H === 4 ? (o.strength >= p90 ? 3 : (o.strength >= p75 ? 2 : (o.strength >= p50 ? 1 : 0)))
        : (o.strength >= p85 ? 2 : (o.strength >= p60 ? 1 : 0));
      if(t - lastInLane[li] < sameLaneGap || t - lastHand < handGap) continue;
      // Only strong onsets can start a hold — another guard against
      // background instruments spawning phantom long notes.
      const dur = (durOf && o.strength >= p60) ? durOf(o) : 0;
      lastInLane[li] = t;
      lastHand = t;
      if(dur > 0) holdUntil = o.t + dur + CHART.HOLD_TAIL_MS;
      notesOut.push({lane: base + li, t, dur});
    }
  }
  // The singing hand follows the melody: each onset's note is read from the
  // voice band, and J K L are low, middle, high among the notes around it.
  // (The drum hand stays on hit strength: a kick has no tune to follow.)
  const melodic = pitchLanes(voiceKept, handLanes() === 4 ? 4 : 0);
  addBand(bassKept, 0);              // S D F (and V on Hard) — kicks, harder hits further right
  addBand(voiceKept, handLanes(), sustainDur, melodic); // J K L (N J K L on Hard) — the melody + hold notes on long ones
  notesOut.sort((a,b)=>a.t - b.t);
  return { notes: notesOut, beatMs: grid.beatMs, phase: grid.phase, kind: 'all' };
}

// Places given out in the order of the list: one closer than the gap to one
// already placed is left out. (Buckets one gap wide: only the neighbours need
// looking at.) Returns the ones placed, in the list's order.
function spacedOut(list, gap){
  const placed = new Map();
  const play = [];
  for(const h of list){
    const b = Math.floor(h.t/gap);
    let free = true;
    for(let d = -1; d <= 1 && free; d++){
      const at = placed.get(b + d);
      if(at) for(const t of at) if(Math.abs(t - h.t) < gap){ free = false; break; }
    }
    if(!free) continue;
    if(placed.has(b)) placed.get(b).push(h.t); else placed.set(b, [h.t]);
    play.push(h);
  }
  return play;
}

// The drum chart: the drum stem's own hits (found on the Mac by
// tools/stems.py), each note at its hit's exact moment — nothing is moved
// onto the beat grid here. Six lanes (eight on Hard: see LANES_8), the kit laid across both hands:
//   S D  hi-hat and cymbals   F J  kick   K L  snare and toms
// and within each pair the harder hits sit on the outer key (S, J, L).
// The difficulty decides how many hits are played, not where they are: the
// weakest are dropped, and no two notes sit closer than the hand's gap. Where
// two hits compete for a gap the kick or snare wins over the hi-hat, and then
// the harder hit over the softer.
const DRUM = {
  KICK: 0, SNARE: 1, HAT: 2,
  LANES: [[2, 3], [4, 5], [1, 0]],   // per kind: [softer, harder]
  LABELS: ['HAT', 'HAT', 'KICK', 'KICK', 'SNARE', 'SNARE'],   // under the keys, lane by lane
  // Hard's eight keys: the kick on the two low keys, like a pedal, and a hand each for the hi-hat and the snare.
  //   S D F  hi-hat   V N  kick   J K L  snare      (softest → hardest: F D S, V N, J K L)
  LANES_8: [[3, 4], [5, 6, 7], [2, 1, 0]],
  LABELS_8: ['HAT', 'HAT', 'HAT', 'KICK', 'KICK', 'SNARE', 'SNARE', 'SNARE'],
  GRID_MIN: 8,                       // kicks needed to read the beat from the kicks alone
};
function drumLanes(){ return laneCount() === 8 ? DRUM.LANES_8 : DRUM.LANES; }
function drumChart(hits){
  const D = DIFFICULTIES[difficulty];
  const kicks = hits.filter(h => h.kind === DRUM.KICK);
  const grid = estimateGrid(kicks.length >= DRUM.GRID_MIN ? kicks : hits);
  const gap = handGapMs(grid, D);
  // The weakest of each kind are left out first.
  const kept = [];
  for(let kind = 0; kind < 3; kind++){
    const mine = hits.filter(h => h.kind === kind);
    if(!mine.length) continue;
    const s = mine.map(h => h.strength).sort((a, b) => a - b);
    const floor = D.bassPrune ? s[Math.floor(s.length*D.bassPrune)] : 0;
    for(const h of mine) if(h.strength >= floor) kept.push(h);
  }
  // Places are given out strongest first; a hit closer than the gap to one
  // already placed is left out.
  const body = h => h.kind === DRUM.HAT ? 0 : 1;
  kept.sort((a, b) => body(b) - body(a) || b.strength - a.strength || a.t - b.t);
  const play = spacedOut(kept, gap);
  // Softer or harder than the middle of the hits of its kind that are played: that picks the key of the pair.
  const mid = [0, 0, 0];
  for(let kind = 0; kind < 3; kind++){
    const s = play.filter(h => h.kind === kind).map(h => h.strength).sort((a, b) => a - b);
    if(s.length) mid[kind] = s[Math.floor((s.length - 1)/2)];
  }
  // (Hits exactly at the middle take the two keys in turn: a drum machine's
  // identical kicks still use both.)
  play.sort((a, b) => a.t - b.t);
  const turn = [0, 0, 0];
  const lanesOf = drumLanes();
  // Three keys for a kind (Hard): its played hits in thirds, softest to
  // hardest; hits of one same strength still take their keys in turn.
  const sorted = [0, 1, 2].map(kind => play.filter(h => h.kind === kind).map(h => h.strength).sort((a, b) => a - b));
  function third(h){
    const s = sorted[h.kind], m = lanesOf[h.kind].length;
    let below = 0, upTo = 0;
    for(const x of s){ if(x < h.strength) below++; if(x <= h.strength) upTo++; }
    const lo = Math.min(m - 1, Math.floor(below/s.length*m)), hi = Math.min(m - 1, Math.floor((upTo - 1)/s.length*m));
    return hi > lo ? lo + (turn[h.kind]++ % (hi - lo + 1)) : lo;
  }
  const notesOut = play.map(h => {
    const keys = lanesOf[h.kind];
    if(keys.length !== 2) return { lane: keys[third(h)], t: h.t, dur: 0 };
    const m = mid[h.kind];
    const hard = h.strength > m ? 1 : (h.strength < m ? 0 : (turn[h.kind] ^= 1));
    return { lane: keys[hard], t: h.t, dur: 0 };
  });
  return { notes: notesOut, beatMs: grid.beatMs, phase: grid.phase, kind: 'drums' };
}

// The chart of one instrument that plays notes (voice, bass, guitar): its
// stem's own notes (found on the Mac by tools/stems.py), each at the exact
// moment it starts — nothing is moved onto the beat grid. All the keys (six,
// or Hard's eight) are the instrument: S is the lowest of the notes around it, L the highest, so a line
// that climbs moves to the right and a note repeated stays on its key. A note
// held long enough is a hold note, for as long as the stem holds it (let go a
// moment before the next note). The difficulty decides how many notes are
// played, not where they are: the weakest are dropped, and no two sit closer
// than the hand's gap (the stronger keeps its place).
const NOTE = {
  HOLD_GAP_MS: 150,                              // a hold ends this long before the next note
  LOW: { voice: false, bass: true, guitar: false },   // a miss ducks the song's low end (or its middle)
};
function noteChart(name, list){
  const D = DIFFICULTIES[difficulty];
  const grid = estimateGrid(list);
  const gap = handGapMs(grid, D);
  const s = list.map(n => n.strength).sort((a, b) => a - b);
  const floor = D.voicePrune ? s[Math.floor(s.length*D.voicePrune)] : 0;
  const kept = list.filter(n => n.strength >= floor)
    .sort((a, b) => b.strength - a.strength || a.t - b.t);
  const play = spacedOut(kept, gap)
    .map(n => ({ t: n.t, pitch: n.pitch > 0 ? n.pitch : NaN, dur: n.dur, strength: n.strength }))   // copies: the lanes are written on them
    .sort((a, b) => a.t - b.t);
  if(!pitchLanes(play, laneCount())) for(const n of play) n.lane = 2;   // no pitch read anywhere: one key
  const notesOut = play.map((n, i) => {
    const next = play[i + 1];
    const dur = Math.min(n.dur, CHART.HOLD_MAX_MS, next ? next.t - n.t - NOTE.HOLD_GAP_MS : Infinity);
    return { lane: n.lane, t: n.t, dur: dur >= D.holdMin ? dur : 0 };
  });
  return { notes: notesOut, beatMs: grid.beatMs, phase: grid.phase, kind: name };
}

// All, for a song that has been split: the instruments together, each hand
// with its own job, as in the chart read from the song itself.
//   left hand, the rhythm:   S bass   D snare and hi-hat   F kick
//   right hand, the tune:    J K L = voice and guitar, low to high
// Every note is still at its own exact moment in its own stem. Where two are
// too close for one hand (the hand's gap), MIX.RANK says who stays: the kick
// and the snare before the bass, the bass before the hi-hat; the voice before
// the guitar, which so fills in where the singer rests. Within one instrument
// the stronger note stays. Only the tune has hold notes (a held bass note
// would take the hand the drums need), and a guitar note under a held sung
// note is left out. A song with too little for either hand (MIX.PER_MIN) is
// not mixed: it plays the chart read from the song itself.
const MIX = {
  RANK: { kick: 3, snare: 3, bass: 2, hat: 1, voice: 2, guitar: 1 },
  LANE: { bass: 0, snare: 1, hat: 1, kick: 2 },
  KINDS: ['kick', 'snare', 'hat'],                 // a drum hit's kind number → its name here
  LABELS: ['BASS', 'SNARE', 'KICK', 'LOW', '', 'HIGH'],
  // Hard's eight keys: the hi-hat gets a key of its own and the kick moves to V; the tune has four keys.
  //   S bass   D snare   F hi-hat   V kick   |   N J K L = voice and guitar, low to high
  LANE_8: { bass: 0, snare: 1, hat: 2, kick: 3 },
  LABELS_8: ['BASS', 'SNARE', 'HAT', 'KICK', 'LOW', '', '', 'HIGH'],
  PER_MIN: 8,                                       // each hand needs this many notes a minute in the stems
};
function mixChart(sc){
  const D = DIFFICULTIES[difficulty];
  const of = (name, field) => (sc.stems[name] && sc.stems[name][field]) || [];
  const hits = of('drums', 'hits'), bass = of('bass', 'notes'), voice = of('voice', 'notes'), guitar = of('guitar', 'notes');
  const last = list => list.length ? list[list.length - 1].t : 0;
  const mins = Math.max(0.5, (sc.dur || Math.max(last(hits), last(bass), last(voice), last(guitar))/1000)/60);
  if(hits.length + bass.length < MIX.PER_MIN*mins || voice.length + guitar.length < MIX.PER_MIN*mins) return null;
  const kicks = hits.filter(h => h.kind === DRUM.KICK);
  const grid = estimateGrid(kicks.length >= DRUM.GRID_MIN ? kicks : (hits.length >= DRUM.GRID_MIN ? hits : voice.concat(guitar).sort((a, b) => a.t - b.t)));
  const gap = handGapMs(grid, D);
  // The weakest of each instrument (each kind of drum) are left out first.
  function strong(list, frac, who){
    if(!list.length) return [];
    const s = list.map(n => n.strength).sort((a, b) => a - b);
    const floor = frac ? s[Math.floor(s.length*frac)] : 0;
    return list.filter(n => n.strength >= floor)
      .map(n => ({ t: n.t, strength: n.strength, who, rank: MIX.RANK[who], pitch: n.pitch > 0 ? n.pitch : NaN, dur: n.dur || 0 }));
  }
  const byRank = (a, b) => b.rank - a.rank || b.strength - a.strength || a.t - b.t;
  const byTime = (a, b) => a.t - b.t;
  let left = strong(bass, D.bassPrune, 'bass');
  for(let kind = 0; kind < 3; kind++) left = left.concat(strong(hits.filter(h => h.kind === kind), D.bassPrune, MIX.KINDS[kind]));
  left = spacedOut(left.sort(byRank), gap).sort(byTime);
  const tune = spacedOut(strong(voice, D.voicePrune, 'voice').concat(strong(guitar, D.voicePrune, 'guitar')).sort(byRank), gap).sort(byTime);
  // A guitar note under a sung note that will be held is left out.
  const right = [];
  let sungUntil = -1e9;
  for(const n of tune){
    if(n.who === 'guitar' && n.t < sungUntil) continue;
    if(n.who === 'voice' && n.dur >= D.holdMin) sungUntil = n.t + Math.min(n.dur, CHART.HOLD_MAX_MS);
    right.push(n);
  }
  const H = handLanes(), leftKey = H === 4 ? MIX.LANE_8 : MIX.LANE;
  if(!pitchLanes(right, H === 4 ? 4 : 0)) for(const n of right) n.lane = 1;
  const notesOut = left.map(n => ({ lane: leftKey[n.who], t: n.t, dur: 0 }));
  right.forEach((n, i) => {
    const next = right[i + 1];
    const dur = Math.min(n.dur, CHART.HOLD_MAX_MS, next ? next.t - n.t - NOTE.HOLD_GAP_MS : Infinity);
    notesOut.push({ lane: H + n.lane, t: n.t, dur: dur >= D.holdMin ? dur : 0 });
  });
  notesOut.sort(byTime);
  return { notes: notesOut, beatMs: grid.beatMs, phase: grid.phase, kind: 'mix' };
}

// Onset picking: positive energy flux (things getting suddenly louder),
// peak-picked against a local adaptive threshold. This is what catches each
// sung word's beginning rather than the whole held note.
function detectOnsets(band, minSepMs){
  const {env, hopMs} = band;
  const n = env.length;
  const flux = new Float32Array(n);
  for(let i=1;i<n;i++) flux[i] = Math.max(0, env[i] - env[i-1]);
  let fmax = 0;
  for(let i=0;i<n;i++) if(flux[i] > fmax) fmax = flux[i];
  const pre = new Float64Array(n+1);
  for(let i=0;i<n;i++) pre[i+1] = pre[i] + flux[i];
  const win = Math.max(1, Math.round(1000/hopMs)); // ±1s local context
  const out = [];
  let last = -1e9;
  for(let i=1;i<n-1;i++){
    const lo = Math.max(0, i-win), hi = Math.min(n, i+win);
    const mean = (pre[hi]-pre[lo])/(hi-lo);
    const th = mean*CHART.FLUX_LOCAL_MULT + fmax*CHART.FLUX_GLOBAL_FLOOR; // local contrast + tiny global floor vs silence
    if(flux[i] > th && flux[i] >= flux[i-1] && flux[i] > flux[i+1]){
      const t = i*hopMs;
      if(t - last >= minSepMs){
        out.push({t, strength: mean > 0 ? flux[i]/mean : 1});
        last = t;
      }
    }
  }
  return out;
}

// Global BPM (median folded into 70-180) + grid phase (strength-weighted
// histogram of onset positions within one beat — the fullest bin wins).
function estimateGrid(onsets){
  if(onsets.length < 8) return {beatMs: 0, phase: 0};
  const gaps = [];
  for(let i=1;i<onsets.length;i++){
    const g = onsets[i].t - onsets[i-1].t;
    if(g > 250 && g < 2000) gaps.push(g);
  }
  if(gaps.length < 4) return {beatMs: 0, phase: 0};
  gaps.sort((a,b)=>a-b);
  let bpm = 60000/gaps[Math.floor(gaps.length/2)];
  while(bpm < 70) bpm *= 2;
  while(bpm > 180) bpm /= 2;
  const beatMs = 60000/bpm;
  const bins = 24, hist = new Float32Array(bins);
  for(const o of onsets){
    let off = o.t % beatMs; if(off < 0) off += beatMs;
    hist[Math.min(bins-1, Math.floor(off/beatMs*bins))] += o.strength;
  }
  let bi = 0;
  for(let i=1;i<bins;i++) if(hist[i] > hist[bi]) bi = i;
  return { beatMs, phase: (bi+0.5)/bins*beatMs };
}

// Magnitude spectrum of n samples (n a power of two) starting at `start`,
// Hann-windowed, into out[0..n/2). A plain in-place radix-2 FFT: a few hundred
// of these per song, while the chart is being read and nothing is on screen
// yet, so it has no need to be clever. Tables are built once per size.
const fftTables = {};
function magSpectrum(samples, start, n, out){
  let c = fftTables[n];
  if(!c){
    c = fftTables[n] = { re: new Float32Array(n), im: new Float32Array(n), win: new Float32Array(n),
                         rev: new Uint32Array(n), cos: new Float32Array(n/2), sin: new Float32Array(n/2) };
    const bits = Math.round(Math.log2(n));
    for(let i=0;i<n;i++){
      c.win[i] = 0.5 - 0.5*Math.cos(2*Math.PI*i/(n - 1));
      let r = 0;
      for(let b=0;b<bits;b++) if(i & (1 << b)) r |= 1 << (bits - 1 - b);
      c.rev[i] = r;
    }
    for(let i=0;i<n/2;i++){ c.cos[i] = Math.cos(2*Math.PI*i/n); c.sin[i] = Math.sin(2*Math.PI*i/n); }
  }
  const {re, im, win, rev, cos, sin} = c;
  im.fill(0);
  for(let i=0;i<n;i++){
    const j = start + i;
    re[rev[i]] = (j >= 0 && j < samples.length) ? samples[j]*win[i] : 0;
  }
  for(let size=2; size<=n; size<<=1){
    const half = size >> 1, step = n/size;
    for(let i=0;i<n;i+=size){
      for(let k=0;k<half;k++){
        const wr = cos[k*step], wi = -sin[k*step];
        const a = i + k, b = a + half;
        const tr = re[b]*wr - im[b]*wi, ti = re[b]*wi + im[b]*wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
      }
    }
  }
  for(let i=0;i<n/2;i++) out[i] = Math.hypot(re[i], im[i]);
}

// The note being sung at an onset: for every candidate pitch, the summed
// strength of its first four harmonics in the voice band — the Stardust lead
// read's idea (sdStandout), on the decoded song instead of the live analyser.
// Square-rooted so one loud partial can't outvote three quiet ones, and leant
// a little toward the note before it, which is what stops a line flipping an
// octave between two syllables. Returns a MIDI note number, or NaN in silence.
const PITCH_W = [1, 0.8, 0.6, 0.45];   // each harmonic's weight, as in SD_W
function pitchAt(band, tMs, mag, near){
  const n = CHART.PITCH_WIN, binHz = band.rate/n, top = n/2 - 1;
  magSpectrum(band.data, Math.round((tMs + CHART.PITCH_DELAY_MS)/1000*band.rate), n, mag);
  let best = 0, bestMidi = NaN;
  for(let m = CHART.PITCH_LO; m <= CHART.PITCH_HI; m += CHART.PITCH_STEP){
    const f0 = 440*Math.pow(2, (m - 69)/12);
    let s = 0;
    for(let h = 1; h <= 4; h++){
      const i = Math.floor(f0*h/binHz);
      if(i < 1 || i >= top) break;
      s += PITCH_W[h - 1]*Math.sqrt(mag[i] > mag[i + 1] ? mag[i] : mag[i + 1]);
    }
    if(near === near) s *= 1 - Math.min(CHART.PITCH_STAY_MAX, Math.abs(m - near)*CHART.PITCH_STAY);
    if(s > best){ best = s; bestMidi = m; }
  }
  return bestMidi;
}

// Lanes for the singing hand: 0, 1, 2 = low, middle, high (J, K, L) — measured
// against the notes sung around it, not the whole song, so a verse that sits
// in a narrow range still moves across all three keys, a line that climbs
// climbs to the right, and a repeated note stays on its key. Writes .lane on
// each onset; false when no pitch could be read at all (the caller falls back
// to hit strength). A stem's own chart spreads the same ranking over all six
// keys (lanes = 6).
function pitchLanes(onsets, lanes){
  let first = NaN;
  for(const o of onsets) if(o.pitch === o.pitch){ first = o.pitch; break; }
  if(first !== first) return false;
  let last = first;
  for(const o of onsets){ if(o.pitch === o.pitch) last = o.pitch; else o.pitch = last; }   // an unreadable note stays where the line was
  let lo = 0, hi = 0;
  for(let i=0;i<onsets.length;i++){
    const t = onsets[i].t, p = onsets[i].pitch;
    while(onsets[lo].t < t - CHART.PITCH_LOCAL_MS) lo++;
    while(hi < onsets.length && onsets[hi].t <= t + CHART.PITCH_LOCAL_MS) hi++;
    let below = 0, same = 0;
    for(let j=lo;j<hi;j++){
      const d = onsets[j].pitch - p;
      if(d < -CHART.PITCH_SAME) below++; else if(d <= CHART.PITCH_SAME) same++;
    }
    const rank = (below + same*0.5)/(hi - lo);
    onsets[i].lane = lanes ? Math.min(lanes - 1, Math.floor(rank*lanes)) : (rank < 1/3 ? 0 : (rank < 2/3 ? 1 : 2));
  }
  return true;
}
// ---------- end song chart ----------

// Which lane inside the hand? Softer hits sit on the inner finger, stronger
// hits push outward — the lane choice follows the music's dynamics.
// (Breakpoints live in RHYTHM.LANE_SPLIT; hit.ratio starts around ~1.9 at
// the current sensitivity.)
function laneForHit(band, ratio){
  const base = band === 'bass' ? 0 : handLanes();
  return base + (ratio < RHYTHM.LANE_SPLIT[0] ? 0 : (ratio < RHYTHM.LANE_SPLIT[1] ? 1 : 2));
}

function spawnNoteFromHit(band, hit){
  const lane = laneForHit(band, hit.ratio);
  let arrive = hit.timestamp + RHYTHM.TRAVEL_MS;
  // Quantization: snap the arrival onto the nearest half-beat of the STABLE
  // beat grid (gridAnchor, phase-corrected across many kicks — see trackBpm),
  // shifted by the same TRAVEL_MS the audio is delayed by. Snapping to a
  // stable grid instead of the last raw kick is what makes the note stream
  // feel like the song's pulse rather than a jittery echo of the detector.
  if(page.liveBpm && page.gridAnchor){
    const half = 60000/page.liveBpm/2;
    const gridOrigin = page.gridAnchor + RHYTHM.TRAVEL_MS;
    let off = (arrive - gridOrigin) % half;
    if(off < 0) off += half;
    const snap = off <= half/2 ? -off : half - off;
    if(Math.abs(snap) <= RHYTHM.QUANTIZE_MS) arrive += snap;
  }
  // Per-lane breathing room: at most ~one note per half-beat per lane,
  // so busy sections stay playable instead of turning into a waterfall.
  const minGap = page.liveBpm
    ? Math.max(RHYTHM.LANE_GAP_MIN_MS, 60000/page.liveBpm/2 - RHYTHM.LANE_GAP_SLACK_MS)
    : RHYTHM.LANE_GAP_IDLE_MS;
  if(arrive - laneLastArrive[lane] < minGap) return;
  laneLastArrive[lane] = arrive;
  notes.push({lane, tArrive: arrive, judged: false, result: null, judgedAt: 0});
}

function comboMult(){ return Math.min(RHYTHM.MAX_MULT, 1 + Math.floor(stats.combo/RHYTHM.COMBO_STEP)); }
// How hot the combo is: 0 cool (cyan) → 1 gold → 2 orange → 3 white-hot
// pink. The HUD text, the on-canvas counter and the milestone bursts all
// read the same tier so the whole screen heats up together.
function comboHeat(){ const H = RHYTHM.COMBO_HEAT; return stats.combo >= H[2] ? 3 : (stats.combo >= H[1] ? 2 : (stats.combo >= H[0] ? 1 : 0)); }
const HEAT_RGB = ['159,216,255', '255,216,102', '255,176,87', '242,155,224'];
const HEAT_HEX = ['#9fd8ff', '#ffd866', '#ffb057', '#f29be0'];
// Re-run the HUD's pop animation: drop the class, force a reflow, add it back.
function hudPop(el){
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}
// The score counts up toward its value instead of jumping: drawRhythm eases
// shownScore each frame (rollScore); it jumps at once under Reduce Motion, on a
// restart (the score went down) and outside play.
function rollScore(dt){
  const goal = stats.score, diff = goal - shownScore;
  if(!diff) return;
  const was = Math.round(shownScore);
  shownScore = (page.reduceMotion || diff < 0 || Math.abs(diff) < 1) ? goal : shownScore + diff*(1 - Math.exp(-dt/RHYTHM.SCORE_ROLL_MS));
  if(Math.round(shownScore) !== was || shownScore === goal) hudScore.textContent = Math.round(shownScore).toLocaleString();
}
function updateHud(){
  if(page.gameMode !== 'play' || page.reduceMotion || stats.score < shownScore){ shownScore = stats.score; hudScore.textContent = stats.score.toLocaleString(); }
  hudCombo.textContent = stats.combo > 1 ? (stats.combo + ' combo ×' + comboMult()) : '';
  hudCombo.dataset.heat = comboHeat();   // the heat tiers restyle it; the verdict below gets the pop
}
// The lanes are empty and the next note is a while away (a bass that comes in
// at 0:55, a long rest): say when, so an empty screen does not look broken.
// Said once per wait: the line is a time on the song's clock, not a countdown.
const WAIT = { FAR_MS: 8000, NEAR_MS: 4000,   // said when the next note is this far off; taken back when it is this near (two numbers: no blink in a rest just over the first)
   NAMES: { drums: 'Drums come in', voice: 'Voice comes in', bass: 'Bass comes in', guitar: 'Guitar comes in' } };
function gameWaitSay(txt){
  if(gameWaitEl.textContent !== txt) gameWaitEl.textContent = txt;
  gameWaitEl.classList.toggle('on', !!txt);
}
// The long rest also dims the lanes and draws a ring that runs down to the next
// note's appearing at the top (drawRhythm). It starts with the words and runs on
// past them: the words go at NEAR_MS, the ring ends when the note is fed in.
function gameWaitSync(gnow){
  const next = chartReady && run.state === 'playing' && !notes.length ? chartNotes[chartIdx] : null;
  const far = !!next && next.t - gnow >= (gameWaitEl.textContent ? WAIT.NEAR_MS : WAIT.FAR_MS);
  if(next && (far || waitRing.on)){
    if(!waitRing.on){ waitRing.on = true; waitRing.t0 = gnow; }
    waitRing.t = next.t - RHYTHM.TRAVEL_MS - CHART.FEED_LOOKAHEAD_MS;   // the ring ends when the note appears at the top (when it is fed in), not when it reaches the line
  }else waitRing.on = false;
  if(!far){ gameWaitSay(''); return; }
  const sec = Math.floor(next.t/1000), at = Math.floor(sec/60) + ':' + String(sec % 60).padStart(2, '0');
  gameWaitSay((chartIdx === 0 ? (WAIT.NAMES[chartKind] || 'First note') : 'Next note') + ' at ' + at);
}
function showJudge(txt, color){
  hudJudge.textContent = txt;
  hudJudge.style.color = color;
  hudJudge.style.textShadow = '0 1px 3px rgba(0,0,0,0.8), 0 0 10px ' + color;
  hudPop(hudJudge);
  clearTimeout(showJudge._t);
  showJudge._t = setTimeout(()=>{ hudJudge.textContent = ''; }, 500);
}
// Sparks in the verdict's colour, straight into the firework particle pool.
// A PERFECT throws a full ring plus a fountain up the lane in the lane's own
// colour; a GOOD a smaller ring. Fewer sparks than the old theme-coloured
// Ring burst, so this costs less than before, not more.
function hitSparks(lane, kind){
  const g = laneGeom();
  const x = g.left + (lane + 0.5)*g.laneW, y = g.hitY;
  const col = JUDGE_HEX[kind];
  const ring = Math.round((kind === 'perfect' ? 14 : 8)*page.roomFx.quality());
  const spd = kind === 'perfect' ? 3.2 : 2.2;
  for(let i=0;i<ring;i++){
    const a = (Math.PI*2*i)/ring;
    page.fireworks.spark({x, y, px:x, py:y, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd,
      life:1, decay:0.955, gravity:0.02, drag:0.97, color:col, size:2.2, glow:true});
  }
  if(kind === 'perfect'){
    const up = Math.round(8*page.roomFx.quality());
    for(let i=0;i<up;i++){
      const a = -Math.PI/2 + (Math.random() - 0.5)*0.9;
      const s = 3 + Math.random()*3.5;
      page.fireworks.spark({x, y, px:x, py:y, vx:Math.cos(a)*s, vy:Math.sin(a)*s,
        life:1, decay:0.96, gravity:0.05, drag:0.975, color:LANE_HEX[laneTint(lane)], size:2.4, glow:true, glitter:true});
    }
  }
}
// Every COMBO_STEP the counter rolls over a milestone: a shower of sparks in
// the new heat colour from the on-canvas combo number. Skipped under
// reduced motion (it is a flash, and the HUD already says the number).
function comboMilestone(){
  if(page.reduceMotion || stats.combo < RHYTHM.COMBO_STEP || stats.combo % RHYTHM.COMBO_STEP) return;
  const g = laneGeom();
  const x = g.left + g.laneW*handLanes(), y = g.hitY*0.42;
  const col = HEAT_HEX[comboHeat()];
  const n = Math.round(26*page.roomFx.quality());
  for(let i=0;i<n;i++){
    const a = (Math.PI*2*i)/n + Math.random()*0.2;
    const s = 2.6 + Math.random()*2.4;
    page.fireworks.spark({x, y, px:x, py:y, vx:Math.cos(a)*s, vy:Math.sin(a)*s,
      life:1, decay:0.962, gravity:0.03, drag:0.975, color:col, size:2.4, glow:true, ...page.fireworks.flair()});
  }
  comboFlashAt = performance.now();
}
let comboFlashAt = -1e9;   // when the combo last crossed a milestone (canvas counter swells)

// One shared press/release path for BOTH keyboard and touch — the game
// judges a lane press identically no matter which finger delivered it.
function pressLane(lane){
  laneFlash[lane] = performance.now(); // flash animation runs on wall time
  if(!page.reduceMotion){   // a soft ripple on the water line, under the key
    if(splashes.length >= RHYTHM.SPLASH_MAX) splashes.shift();
    splashes.push({lane, t0: laneFlash[lane]});
  }
  if(run.state !== 'playing') return;  // counting in, paused, over: a press is only a light
  const gnow = gameClock();            // judging runs on the game clock
  if(zenOn){ zenPress(lane, gnow); return; }
  let best = null, bestAbs = Infinity;
  for(const n of notes){
    if(n.lane !== lane || n.judged) continue;
    const d = Math.abs(gnow - n.tArrive);
    if(d < bestAbs){ bestAbs = d; best = n; }
  }
  if(!best || bestAbs > RHYTHM.GOOD_MS){
    // Nothing close enough to hit. Free presses meant all six keys could be
    // mashed and every note collected, so a press with no note costs the
    // combo. Close to a note (NEAR_MISS), it spends that note as a MISS — one
    // penalty, not an empty press now and a miss when the note goes by.
    // Further out it is an EMPTY press, which counts against accuracy.
    stats.combo = 0;
    if(best && bestAbs <= RHYTHM.GOOD_MS*RHYTHM.NEAR_MISS){
      best.judged = true; best.judgedAt = gnow; best.result = 'miss';
      stats.miss++;
      hitFx.push({lane, t0: performance.now(), kind: 'miss'});
      musicStumble(lane);
      showJudge('Miss', JUDGE_HEX.miss);
    }else{
      stats.stray++;
      hitFx.push({lane, t0: performance.now(), kind: 'empty'});
      showJudge('Empty', JUDGE_HEX.miss);
    }
    updateHud();
    return;
  }
  best.judged = true;
  best.judgedAt = gnow;
  if(best.dur){ // hold note: keep the key down while the singer holds theirs
    best.holding = true;
    best.lastTick = Math.max(gnow, best.tArrive);
  }
  if(bestAbs <= RHYTHM.PERFECT_MS){
    best.result = 'perfect'; stats.perfect++; stats.combo++;
    stats.score += RHYTHM.PERFECT_PTS * comboMult();
    showJudge('Perfect', JUDGE_HEX.perfect);
  } else {
    best.result = 'good'; stats.good++; stats.combo++;
    stats.score += RHYTHM.GOOD_PTS * comboMult();
    showJudge('Good', JUDGE_HEX.good);
  }
  stats.maxCombo = Math.max(stats.maxCombo, stats.combo);
  if(stats.combo % RHYTHM.COMBO_CONFETTI_EVERY === 0) confetti(RHYTHM.COMBO_CONFETTI);
  hitFx.push({lane, t0: performance.now(), kind: best.result});
  updateHud();
  // Sparks in the verdict's colour right on the note, and a shower when the
  // combo rolls over a milestone.
  hitSparks(lane, best.result);
  comboMilestone();
}
// Zen's press: a note inside the window is caught, with a halo in the room's
// colour where it landed. Nothing is counted, and a press with no note near
// it is only the key's own light.
function zenPress(lane, gnow){
  let best = null, bestAbs = Infinity;
  for(const n of notes){
    if(n.lane !== lane || n.judged) continue;
    const d = Math.abs(gnow - n.tArrive);
    if(d < bestAbs){ bestAbs = d; best = n; }
  }
  if(!best || bestAbs > RHYTHM.GOOD_MS) return;
  best.judged = true;
  best.judgedAt = gnow;
  best.result = 'zen';
  if(best.dur){ // a hold is still a hold: the key stays down while the singer holds theirs
    best.holding = true;
    best.lastTick = Math.max(gnow, best.tArrive);
  }
  hitFx.push({lane, t0: performance.now(), kind: 'zen', spr: zenGlowSprite(roomGlowRgb())});
}
// The halo's sprite in the room's colour. The room's colour drifts with the
// song, so sprites are kept by colour in coarse steps and made once each.
const zenGlows = new Map();
function zenGlowSprite(rgb){
  const q = rgb.map(v => Math.max(0, Math.min(255, Math.round(v/16)*16)));
  const key = q.join(',');
  let spr = zenGlows.get(key);
  if(!spr){
    if(zenGlows.size > 40) zenGlows.clear();
    spr = makeGlowSprite(q[0], q[1], q[2]);
    zenGlows.set(key, spr);
  }
  return spr;
}
function releaseLane(lane){
  for(const n of notes){
    if(n.lane !== lane || !n.holding) continue;
    n.holding = false;
    if(run.state !== 'playing') continue;   // let go while paused: the hold just ends
    if(zenOn) continue;                     // Zen: the bar dims, and that is all
    // Let go before the singer did: the hold is dropped. The bar dims, the
    // combo breaks and the voice steps out of the mix, as for a missed note.
    if(gameClock() < n.tArrive + n.dur - RHYTHM.HOLD_RELEASE_SLACK_MS){
      stats.combo = 0;
      hitFx.push({lane, t0: performance.now(), kind: 'dropped'});
      musicStumble(lane);
      showJudge('Dropped', JUDGE_HEX.miss);
      updateHud();
    }
  }
}

page.listen.keydown((e)=>{
  if(cal.open) return;   // the tap test takes every key while it is open
  const k = e.key.toLowerCase();
  if(summaryEl.style.display === 'flex'){
    // A key still held from the last note (its auto-repeat), or a bare
    // Shift/Cmd/Ctrl/Alt, is not a press: the card stays up for those.
    if(e.repeat || k === 'shift' || k === 'meta' || k === 'control' || k === 'alt') return;
    summaryEl.style.display = 'none';
    if(k === 'r' && page.gameMode === 'play' && !e.metaKey && !e.ctrlKey && !e.altKey){ e.preventDefault(); startRun(); }   // again
    return;
  }
  if(page.gameMode !== 'play' || e.repeat) return;
  if(e.metaKey || e.ctrlKey || e.altKey) return;   // Cmd+R, Cmd+F and friends stay the browser's
  if(e.key === 'Escape'){
    if(e.defaultPrevented) return;                 // it just closed the help
    e.preventDefault();
    if(run.state === 'paused') resumeRun(); else pauseRun();
    return;
  }
  if(k === 'r'){ e.preventDefault(); if(run.state !== 'reading') startRun(); return; }
  const lane = laneKeys().indexOf(k);
  if(lane < 0) return;
  e.preventDefault(); // lane keys belong to the game (quick-find/type-ahead etc.)
  pressLane(lane);
});

page.listen.keyup((e)=>{
  if(page.gameMode !== 'play') return;
  const lane = laneKeys().indexOf(e.key.toLowerCase());
  if(lane < 0) return;
  releaseLane(lane);
});

// Touch/pen/mouse lanes: tap the lane strip itself. pointerId → lane so
// multi-touch holds (one thumb per hand) press and release independently.
const lanePointers = new Map();
// A backstop for the CSS: a browser that still starts a selection in play mode (a long press
// on iOS) is told no, anywhere but in a field.
page.listen.selectstart((e)=>{
  if(page.gameMode !== 'play') return;
  const el = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
  if(el && el.closest && el.closest('input,textarea,[contenteditable]')) return;
  e.preventDefault();
});
page.listen.pointerdown((e)=>{
  if(page.gameMode !== 'play') return;
  const g = laneGeom();
  const px = e.clientX - page.stageX;
  if(px < g.left || px > g.left + g.laneW*laneCount()) return;
  const lane = Math.min(laneCount() - 1, Math.floor((px - g.left)/g.laneW));
  e.preventDefault();
  try{ canvas.setPointerCapture(e.pointerId); }catch(err){}   // a mouse let go off the canvas is still heard here (a finger already is)
  lanePointers.set(e.pointerId, lane);
  pressLane(lane);
});
function liftLanePointer(e){
  const lane = lanePointers.get(e.pointerId);
  if(lane === undefined) return;
  lanePointers.delete(e.pointerId);
  releaseLane(lane);
}
page.listen.pointerup(liftLanePointer);
page.listen.pointercancel(liftLanePointer);
// The window went elsewhere in the middle of a hold (another app, a click
// outside): the key's or the finger's letting go would never be heard, and
// the hold would go on scoring to its end by itself. It just ends, without a
// verdict, as a hold let go while paused does.
page.listen.blur(()=>{
  lanePointers.clear();
  for(const n of notes) n.holding = false;
});

const GAME_BED = 0.3;             // ← how dark the glass under the lanes is: light, so the room's picture shows through (it was 0.7, then a muddy slab)
const GAME_FLOOR_A = 0.16;        // ← the lane's own light at the hit line (floor gradient, was 0.34); added to the picture, not painted over it
const GAME_EDGE_GLOW = 0.1;       // ← the soft 3px glow beside each lane wall
const GAME_LABEL_PX = 12;         // ← the Low / High (and drum) words under the keys; 11 on narrow lanes
const GAME_PHONE_SHARE = 0.86;    // ← how much of an upright phone's width the six lanes take (0.62 left them 40 points wide)
const GAME_HOLD_GLOW = 0.6;       // ← a hold's tail: this share of its old light
function laneGeom(){
  const w = page.viewW, h = page.viewH;
  // Eight keys take a third more room, so a lane is as wide as it is with six.
  // On a phone held upright the lanes take more of its width (62% left lanes
  // forty points wide, narrower than a fingertip): GAME_PHONE_SHARE.
  const n = laneCount(), share = h > w && w <= 520 ? GAME_PHONE_SHARE : 0.62, totalW = Math.min(Math.min(w*share, 660)*n/6, w - 24);   // (eight keys never wider than the screen)
  return { left: (w - totalW)/2, laneW: totalW/n, hitY: h*0.82 };
}

// Six lanes, a walk of colour from left to right: indigo, blue, aqua for the
// bass hand; orchid, amber, gold for the voice hand. Soft but clearly
// coloured, so notes and receptors read as coloured light against the dark
// room rather than tinted grey. The two hands meet at aqua | orchid.
// (Eight colours, for Hard's eight keys: V is mint and N is rose, between the
// hands. With six keys those two are skipped: see laneTint.)
// Indigo, blue, aqua, mint | rose, orchid, amber, gold: cool for the left hand,
// warm for the right, and no red among them.
const LANE_HEX = ['#7c7bff', '#4da3ff', '#3fdfe6', '#62e6b1', '#ff9fcf', '#e879f0', '#ffb057', '#ffe066'];
const LANE_RGB = ['124,123,255', '77,163,255', '63,223,230', '98,230,177', '255,159,207', '232,121,240', '255,176,87', '255,224,102'];
// Verdict colours: Perfect soft green, Good sky blue, Miss soft violet. Never
// red: nothing in the studio is.
const JUDGE_HEX = {perfect:'#8cf5a8', good:'#7cc8ff', miss:'#b9a8ff'};
const JUDGE_RGB = {perfect:'140,245,168', good:'124,200,255', miss:'185,168,255'};
const UI_FONT = 'ui-rounded, system-ui, sans-serif';   // the page's own lettering, for the words drawn on the canvas
// A rounded bar (a note, a receptor). Where the canvas has no roundRect it is a plain one.
function pill(x, y, w, h, r){
  ctx.beginPath();
  if(ctx.roundRect && w > 0 && h > 0) ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, h/2, w/2)));
  else ctx.rect(x, y, w, h);
  ctx.fill();
}
// How wide a verdict word is at 15 px, measured once a word.
// 'KICK' → 'Kick', 'miss' → 'Miss': the words on the lanes in sentence case, each made once.
const sentenceOf = {};
function sentence(w){ return sentenceOf[w] || (sentenceOf[w] = w[0].toUpperCase() + w.slice(1).toLowerCase()); }
const judgeWordW = {};
function judgeWordWidth(word){
  if(!judgeWordW[word]){ ctx.font = '800 15px ' + UI_FONT; judgeWordW[word] = ctx.measureText(word).width || 40; }
  return judgeWordW[word];
}
// Glow sprites, baked once per colour (see makeGlowSprite): one per lane, one
// per verdict, one per combo heat. Stretched behind a note, a receptor or the
// combo number they are its halo — no shadowBlur, no per-frame gradients.
// A word's width at a size, measured once (the Low / High and drum labels).
const labelW = {};
function labelWidth(word, px){
  const k = word + px;
  if(!labelW[k]){ ctx.font = '700 ' + px + 'px ' + UI_FONT; labelW[k] = ctx.measureText(word).width || 30; }
  return labelW[k];
}
let laneGlow = null, judgeGlow = null, heatGlow = null;
function ensureLaneGlow(){
  if(laneGlow) return;
  laneGlow = LANE_HEX.map(h => makeGlowSprite(...hexRGB(h)));
  judgeGlow = {};
  for(const k in JUDGE_HEX) judgeGlow[k] = makeGlowSprite(...hexRGB(JUDGE_HEX[k]));
  heatGlow = HEAT_HEX.map(h => makeGlowSprite(...hexRGB(h)));
}
// The lane floors, walls and press beams are vertical gradients in the lane's
// colour. A gradient is baked in absolute canvas coordinates, so these are
// rebuilt only when the lane geometry changes (a resize), never per frame.
const laneGrad = {key:'', floor:[], beam:[], miss:null};
function laneGradients(g){
  const key = g.left + '|' + g.laneW + '|' + g.hitY + '|' + laneCount();
  if(laneGrad.key === key) return laneGrad;
  laneGrad.key = key; laneGrad.floor = []; laneGrad.beam = [];
  // the soft violet flood a miss sends up its lane: one vertical fade serves every lane
  const miss = ctx.createLinearGradient(0, g.hitY*0.45, 0, g.hitY);
  miss.addColorStop(0,   'rgba(' + JUDGE_RGB.miss + ',0)');
  miss.addColorStop(0.5, 'rgba(' + JUDGE_RGB.miss + ',0.3)');
  miss.addColorStop(1,   'rgba(' + JUDGE_RGB.miss + ',0.85)');
  laneGrad.miss = miss;
  // The floor and the beam only cover the lower part of the lane (FLOOR_TOP
  // down): the top fades to nothing anyway, and not painting it is the
  // cheapest pixel there is — the lanes vanish into the dark room up there.
  for(let i=0;i<laneCount();i++){
    const floor = ctx.createLinearGradient(0, g.hitY*LANE_FLOOR_TOP, 0, g.hitY);
    floor.addColorStop(0,   'rgba(' + LANE_RGB[laneTint(i)] + ',0)');
    floor.addColorStop(0.4, 'rgba(' + LANE_RGB[laneTint(i)] + ',' + (GAME_FLOOR_A*0.24).toFixed(3) + ')');
    floor.addColorStop(1,   'rgba(' + LANE_RGB[laneTint(i)] + ',' + GAME_FLOOR_A + ')');
    laneGrad.floor.push(floor);
    const beam = ctx.createLinearGradient(0, g.hitY*LANE_BEAM_TOP, 0, g.hitY);
    beam.addColorStop(0,   'rgba(' + LANE_RGB[laneTint(i)] + ',0)');
    beam.addColorStop(0.55, 'rgba(' + LANE_RGB[laneTint(i)] + ',0.38)');
    beam.addColorStop(1,   'rgba(' + LANE_RGB[laneTint(i)] + ',0.85)');
    laneGrad.beam.push(beam);
  }
  return laneGrad;
}
const JUDGE_NARROW = 64;       // lanes thinner than this (px) stagger their verdict words...
const JUDGE_STEP = 54;         // ...this far apart: more than a word's rise plus its chip's height
const LANE_FLOOR_TOP = 0.4;    // the lit floor starts this far down the lane (fraction of hitY)
const LANE_BEAM_TOP = 0.45;    // a press beam reaches up to here
function drawRhythm(now){
  const g = laneGeom();
  // Live fallback runs on the wall clock, which doesn't stop when the song
  // does: while paused the notes in flight are held where they are, and
  // after a hidden tab the ones that went by unseen are let go unscored.
  const wallGap = now - (drawRhythm._last || now);
  drawRhythm._last = now;
  if(!chartReady && wallGap > 0){
    if(page.audioEl && page.audioEl.paused){
      for(const n of notes) if(!n.judged) n.tArrive += wallGap;
      for(let i = 0; i < laneLastArrive.length; i++) laneLastArrive[i] += wallGap;
    }else if(wallGap > CHART.RECUE_FWD_MS){
      notes = notes.filter(n => n.judged || n.tArrive > now + CHART.ARM_SKIP_MS);
    }
  }
  const lockStep = chartReady && run.state === 'playing' ? gameLockSync(now) : 0;   // is the clock where the sound is?
  const gnow = gameClock();
  // Chart mode: feed upcoming notes from the pre-built chart into play.
  if(chartReady){
    if(lockStep > CHART.RECUE_BACK_MS){
      // The lock moved the clock back to where the sound is: the notes that
      // already went by (played, missed, or at the line right now) are not
      // sent down a second time. The next ones are simply further up the lanes.
      // What was already judged stays as it was (a hold in progress goes on).
      notes = notes.filter(n => n.judged);
      for(const n of notes) n.judgedAt -= lockStep;
      chartIdx = 0;
      while(chartIdx < chartNotes.length && chartNotes[chartIdx].t < lastGnow + RHYTHM.GOOD_MS) chartIdx++;
    }else if(gnow < lastGnow - CHART.RECUE_BACK_MS){
      // Seeked backward / song restarted: re-cue the chart from here.
      notes = [];
      chartIdx = 0;
      while(chartIdx < chartNotes.length && chartNotes[chartIdx].t < gnow + CHART.ARM_SKIP_MS) chartIdx++;
      if(gnow < 1000){ stats = freshStats(); updateHud(); summaryEl.style.display = 'none'; }
    }else if(gnow > lastGnow + CHART.RECUE_FWD_MS || lockStep < -RHYTHM.GOOD_MS){
      // The song ran on without us (the tab was hidden): what passed unseen
      // is skipped, not scored as a run of misses.
      notes = notes.filter(n => n.judged || n.tArrive > gnow + CHART.ARM_SKIP_MS);
      while(chartIdx < chartNotes.length && chartNotes[chartIdx].t < gnow + CHART.ARM_SKIP_MS) chartIdx++;
    }
    lastGnow = gnow;
    while(chartIdx < chartNotes.length && chartNotes[chartIdx].t <= gnow + RHYTHM.TRAVEL_MS + CHART.FEED_LOOKAHEAD_MS){
      const cn = chartNotes[chartIdx++];
      notes.push({lane: cn.lane, tArrive: cn.t, dur: cn.dur || 0,
                  judged: false, result: null, judgedAt: 0, holding: false, lastTick: 0});
    }
  }
  gameWaitSync(gnow);
  const dtMs = wallGap > 0 ? wallGap : 16;
  rollScore(dtMs);
  // The long rest: the lanes' own light eases down while it lasts (waitRing.amt 0 → 1).
  waitRing.amt = page.reduceMotion ? (waitRing.on ? 1 : 0)
    : waitRing.amt + ((waitRing.on ? 1 : 0) - waitRing.amt)*(1 - Math.exp(-dtMs/RHYTHM.GAP_EASE_MS));
  if(waitRing.amt < 0.004 && !waitRing.on) waitRing.amt = 0;
  const calm = 1 - RHYTHM.GAP_DIM*waitRing.amt;   // × the lane light: 1 while notes fall, down to 1 - GAP_DIM in a rest
  ensureLaneGlow();
  const grad = laneGradients(g);
  const W6 = g.laneW*laneCount();
  // The beat pulse everything breathes with: a sharp swell on every beat of
  // the live BPM, decaying until the next; a slow calm breath while idle.
  let beatPulse = 0;
  if(chartReady && chartGrid.beatMs){
    // the chart's own beat, on the song's clock: the same grid the notes were
    // snapped to, so the lanes pulse with the notes (and through the count-in)
    let off = (gnow - chartGrid.phase) % chartGrid.beatMs;
    if(off < 0) off += chartGrid.beatMs;
    beatPulse = Math.pow(1 - off/chartGrid.beatMs, 2.2);
  } else if(page.liveBpm && page.gridAnchor){
    const beatMs = 60000/page.liveBpm;
    const ph = ((now - page.gridAnchor) % beatMs)/beatMs;
    beatPulse = Math.pow(1 - ph, 2.2);
  } else {
    beatPulse = 0.25 + 0.25*Math.sin(now*0.0055);
  }
  const holdLane = [false, false, false, false, false, false, false, false];
  for(const n of notes) if(n.holding) holdLane[n.lane] = true;
  const heat = comboHeat();
  const lift = Math.min(1, 0.7 + 0.5*page.chorusness)*calm;   // the whole lane bed burns brighter in a chorus (the canvas ignores an alpha above 1, so it is capped)
  ctx.save();
  ctx.lineWidth = 1;
  // A dark bed under the whole field first: the rooms are bright now, and
  // the lanes must read against them (one rectangle).
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(4,4,10,' + GAME_BED + ')';
  ctx.fillRect(g.left, 0, W6, g.hitY + 16);
  // LANES: each a column of its own colour, dark at the top and lit toward the
  // hit line, walled by thin lines that brighten on the beat. Pressing a
  // lane throws a beam of its light up the column; a hold keeps it burning.
  for(let i=0;i<laneCount();i++){
    const x = g.left + i*g.laneW;
    const flash = Math.max(0, 1 - (now - laneFlash[i])/220);
    // the floor is light ADDED to the picture ('lighter'), not paint laid over it:
    // a colour painted over a dark room went brown, added to it stays that colour
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = lift;
    ctx.fillStyle = grad.floor[i];
    ctx.fillRect(x + 1, g.hitY*LANE_FLOOR_TOP, g.laneW - 2, g.hitY*(1 - LANE_FLOOR_TOP));
    if(flash > 0.01 || holdLane[i]){
      ctx.globalAlpha = Math.min(1, flash + (holdLane[i] ? 0.45 + 0.12*Math.sin(now*0.02) : 0));
      ctx.fillStyle = grad.beam[i];
      ctx.fillRect(x + 1, g.hitY*LANE_BEAM_TOP, g.laneW - 2, g.hitY*(1 - LANE_BEAM_TOP));
    }
    // walls: a thin bright line with a soft 3px glow beside it, flat fills (a
    // gradient-stroked line costs many times as much): dim above the lit floor,
    // brighter and beating alongside it
    const yTop = g.hitY*LANE_FLOOR_TOP, yEnd = g.hitY + 16, rgb = LANE_RGB[laneTint(i)];
    ctx.globalAlpha = Math.min(1, (0.55 + beatPulse*0.45 + flash*0.6)*calm);
    ctx.fillStyle = 'rgba(' + rgb + ',0.3)';
    ctx.fillRect(x, 0, 1, yTop);
    ctx.fillRect(x + g.laneW - 1, 0, 1, yTop);
    ctx.fillStyle = 'rgba(' + rgb + ',0.7)';
    ctx.fillRect(x, yTop, 1, yEnd - yTop);
    ctx.fillRect(x + g.laneW - 1, yTop, 1, yEnd - yTop);
    ctx.fillStyle = 'rgba(' + rgb + ',' + GAME_EDGE_GLOW + ')';
    ctx.fillRect(x + 1, yTop, 3, yEnd - yTop);
    ctx.fillRect(x + g.laneW - 4, yTop, 3, yEnd - yTop);
  }
  ctx.globalAlpha = 1;
  // The CATCH BAND: the full stretch of screen where a press counts, each
  // lane's slice in its own colour — outer band = Good window, brighter inner
  // band = Perfect — and the hit line itself in white, the one neutral here.
  const pxPerMs = g.hitY / RHYTHM.TRAVEL_MS;
  const goodH = RHYTHM.GOOD_MS * pxPerMs;
  const perfH = RHYTHM.PERFECT_MS * pxPerMs;
  ctx.globalCompositeOperation = 'lighter';
  for(let i=0;i<laneCount();i++){
    const x = g.left + i*g.laneW;
    ctx.fillStyle = 'rgba(' + LANE_RGB[laneTint(i)] + ',' + ((0.07 + beatPulse*0.05)*calm).toFixed(3) + ')';
    ctx.fillRect(x + 1, g.hitY - goodH, g.laneW - 2, goodH*2);
    ctx.fillStyle = 'rgba(' + LANE_RGB[laneTint(i)] + ',' + (0.13*calm).toFixed(3) + ')';
    ctx.fillRect(x + 1, g.hitY - perfH, g.laneW - 2, perfH*2);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(g.left - 8, g.hitY);
  ctx.lineTo(g.left + W6 + 8, g.hitY);
  ctx.stroke();
  ctx.lineWidth = 1;
  // THE COMBO, centred over the lanes behind the falling notes: it heats up
  // through the tiers (sky → gold → amber → white-hot pink), pulses with the
  // beat and swells when it rolls over a milestone — a number that is part
  // of the music, not a label.
  if(stats.combo >= RHYTHM.COMBO_SHOW){
    const hc = HEAT_RGB[heat];
    const swell = page.reduceMotion ? 0 : Math.max(0, 1 - (now - comboFlashAt)/420);
    const size = 2*Math.round((38 + heat*8 + beatPulse*5 + swell*24)/2);   // even sizes: fewer distinct font strings to parse
    const cx = g.left + W6/2, cy = g.hitY*0.4;
    const txt = String(stats.combo);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.45 + 0.3*beatPulse + swell*0.4;
    const hr = size*1.7;
    ctx.drawImage(heatGlow[heat], cx - hr, cy - hr*0.6, hr*2, hr*1.2);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 ' + size + 'px ' + UI_FONT;
    ctx.fillStyle = 'rgba(' + hc + ',0.95)';   // no outline: it sits on the dark floor, behind the notes
    ctx.fillText(txt, cx, cy);
    if(heat === 3){ // white-hot: the colour stays in the halo, the heart goes white
      ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.3*beatPulse).toFixed(3) + ')';
      ctx.fillText(txt, cx, cy);
    }
    ctx.font = '700 12px ' + UI_FONT;
    ctx.fillStyle = 'rgba(' + hc + ',0.9)';
    ctx.fillText('combo ×' + comboMult(), cx, cy + size*0.62 + 6);
    ctx.textBaseline = 'alphabetic';
  }
  // RECEPTORS: each lane's "button" is a strip of its own light on the hit
  // line, a halo behind it, breathing with the BPM and flaring tall and
  // white-hot the instant you press its key. Holds keep theirs lit.
  ctx.font = '800 15px ' + UI_FONT;
  ctx.textAlign = 'center';
  for(let i=0;i<laneCount();i++){
    const x = g.left + i*g.laneW;
    const cx = x + g.laneW/2;
    const flare = Math.max(0, 1 - (now - laneFlash[i])/200);
    const energy = Math.min(1, beatPulse*0.45 + flare + (holdLane[i] ? 0.8 : 0));
    const hgt = 10 + beatPulse*8 + flare*24 + (holdLane[i] ? 12 : 0);
    const wdt = g.laneW - 12 + flare*6;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.4 + energy*0.6;
    const hw = wdt*0.75, hh = 12 + hgt*1.1;
    ctx.drawImage(laneGlow[laneTint(i)], cx - hw, g.hitY - hh, hw*2, hh*2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(' + LANE_RGB[laneTint(i)] + ',' + (0.55 + energy*0.45).toFixed(3) + ')';
    pill(cx - wdt/2, g.hitY - hgt/2, wdt, hgt, 7);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.2 + flare*0.6 + (holdLane[i] ? 0.3 : 0)).toFixed(3) + ')';
    pill(cx - wdt/2 + 5, g.hitY - 1.5, wdt - 10, 3, 1.5);
    ctx.globalCompositeOperation = 'source-over';
    // V and N are on the row below S D F and J K L: their letters sit lower too.
    const eight = laneCount() === 8, drop = eight && (i === 3 || i === 4) ? RHYTHM.LOW_KEY_DROP : 0;
    // Each letter on a small keycap of the panel's dark glass, rimmed in its
    // lane's colour, the letter in white: a pink J on the pink floor of a
    // chorus was all but gone. Pressed or held, the cap fills with the lane
    // and its letter goes dark.
    const capW = Math.min(g.laneW - 8, 28), capH = 22, capY = g.hitY + 34 + drop - 16, lit = flare > 0.3 || holdLane[i];
    ctx.fillStyle = lit ? 'rgba(' + LANE_RGB[laneTint(i)] + ',0.85)' : 'rgba(14,13,22,0.78)';
    pill(cx - capW/2, capY, capW, capH, 6);
    ctx.strokeStyle = 'rgba(' + LANE_RGB[laneTint(i)] + ',0.7)';
    ctx.stroke();
    ctx.fillStyle = lit ? '#141320' : '#fff';   // (on a lit cap of gold or aqua a white letter was lost: dark there)
    ctx.fillText(laneKeys()[i].toUpperCase(), cx, g.hitY + 34 + drop);
    const word = !chartReady || chartKind === 'all' ? '' : (chartKind === 'drums' ? (eight ? DRUM.LABELS_8 : DRUM.LABELS)[i]
      : (chartKind === 'mix' ? (eight ? MIX.LABELS_8 : MIX.LABELS)[i] : (i === 0 ? 'LOW' : (i === laneCount() - 1 ? 'HIGH' : ''))));
    if(word){   // which drum this key is, or which end of the notes: white on a chip of the dark glass, as the keycaps
      const px = g.laneW < 52 ? GAME_LABEL_PX - 1 : GAME_LABEL_PX, txtW = labelWidth(sentence(word), px);
      const chipW = Math.min(g.laneW - 2, txtW + 10), chipY = g.hitY + 44 + drop;
      ctx.fillStyle = 'rgba(14,13,22,0.7)';
      pill(cx - chipW/2, chipY, chipW, px + 7, (px + 7)/2);
      ctx.font = '700 ' + px + 'px ' + UI_FONT;
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.fillText(sentence(word), cx, chipY + px + 1);
      ctx.font = '800 15px ' + UI_FONT;
    }
  }
  // NOTES: a bar of the lane's light with its halo behind it and a white-hot
  // core, brightening as it nears the line. A missed note turns soft violet on
  // its way out; a hold's tail is a column of the same light that shimmers
  // while it is being collected.
  for(const n of notes){
    // miss sweep: the note sailed past the Good window unpressed
    if(!n.judged && gnow > n.tArrive + RHYTHM.GOOD_MS){
      n.judged = true; n.judgedAt = gnow; n.result = 'miss';
      if(zenOn) n.soft = true;   // Zen: it only fades (below), in its own colour
      else{
        stats.miss++; stats.combo = 0;
        hitFx.push({lane: n.lane, t0: performance.now(), kind: 'miss'});
        musicStumble(n.lane); // the song falters where your hands did
        showJudge('Miss', JUDGE_HEX.miss);
        updateHud();
      }
    }
    const isHold = (n.dur || 0) > 0;
    const holdEnd = n.tArrive + (n.dur || 0);
    // Hold scoring: while the key stays down and the singer is still going,
    // points tick in steadily (no combo change — the head hit did that).
    if(isHold && n.judged && n.result !== 'miss' && n.holding){
      const until = Math.min(gnow, holdEnd);
      let ticked = false;
      while(n.lastTick + RHYTHM.HOLD_TICK_MS <= until){
        n.lastTick += RHYTHM.HOLD_TICK_MS;
        if(!zenOn) stats.score += RHYTHM.HOLD_TICK_PTS;
        ticked = true;
      }
      if(ticked) updateHud();
      if(gnow >= holdEnd) n.holding = false; // note fully collected
    }
    let y = g.hitY * (1 - (n.tArrive - gnow)/RHYTHM.TRAVEL_MS);
    if(y < -20) continue;
    const near = Math.max(0, Math.min(1, 1 - (n.tArrive - gnow)/RHYTHM.TRAVEL_MS));
    let alpha = 0.72 + 0.28*near;
    // Zen: a note going by unpressed is already letting go as it crosses the
    // line, and sinks slowly instead of falling on (it meets the fade below
    // at the same brightness, so nothing steps).
    const letGo = n.soft || (zenOn && !n.judged);
    if(letGo && y > g.hitY) y = g.hitY + (y - g.hitY)*ZEN.SINK;
    if(letGo && !n.judged && gnow > n.tArrive) alpha *= 1 - 0.5*Math.min(1, (gnow - n.tArrive)/RHYTHM.GOOD_MS);
    if(n.judged){
      if(isHold && n.result !== 'miss' && gnow < holdEnd){
        alpha = n.holding ? 1.0 : 0.5; // dropped the key early: bar dims
        y = Math.min(y, g.hitY);       // head stays pinned on the line while held
      } else {
        const ref = (isHold && n.result !== 'miss') ? holdEnd : n.judgedAt;
        const age = (gnow - ref)/(n.soft ? ZEN.MISS_FADE_MS : RHYTHM.NOTE_OUT_MS);
        if(age >= 1) continue;
        alpha = (1 - age) * (n.result === 'miss' ? 0.5 : 1);
        if(isHold) y = Math.min(y, g.hitY);
      }
    }
    const x = g.left + n.lane*g.laneW;
    const missed = n.result === 'miss' && !n.soft;
    const rgb = missed ? JUDGE_RGB.miss : LANE_RGB[laneTint(n.lane)];
    ctx.globalCompositeOperation = 'lighter';
    if(isHold){ // sustain tail: a column of light reaching up toward the note's end
      const yTail = Math.max(-20, g.hitY * (1 - (holdEnd - gnow)/RHYTHM.TRAVEL_MS));
      const live = n.holding ? 0.85 + 0.15*Math.sin(now*0.025) : 1;
      const len = Math.max(0, y - yTail);
      // (a long bass note's tail filled its lane with light: the soft column is
      // fainter and narrower, the bright core thinner; GAME_HOLD_GLOW)
      ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha*0.3*GAME_HOLD_GLOW*live).toFixed(3) + ')';
      ctx.fillRect(x + g.laneW*0.3, yTail, g.laneW*0.4, len);
      ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha*0.7*GAME_HOLD_GLOW*live).toFixed(3) + ')';
      ctx.fillRect(x + g.laneW*0.44, yTail, g.laneW*0.12, len);
    }
    ctx.globalAlpha = Math.min(1, alpha*1.1);
    ctx.drawImage(missed ? judgeGlow.miss : laneGlow[laneTint(n.lane)], x - g.laneW*0.2, y - 28, g.laneW*1.4, 56);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
    pill(x + 4, y - 9, g.laneW - 8, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,' + (alpha*0.55).toFixed(3) + ')';
    pill(x + 9, y - 2, g.laneW - 18, 4, 2);
  }
  notes = notes.filter(n =>
    (!n.judged || gnow - n.judgedAt < (n.soft ? ZEN.MISS_FADE_MS : RHYTHM.NOTE_OUT_MS) + 20) ||
    (n.dur && n.result !== 'miss' && gnow < n.tArrive + n.dur + 200));

  // THE COUNT-IN, high over the lanes (the combo sits lower): 3 · 2 · 1, each
  // number landing on its beat and easing off. While the chart is being read
  // the same spot says so.
  if(run.state === 'countin' || run.state === 'reading'){
    const cx = g.left + W6/2, cy = g.hitY*0.2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if(run.state === 'countin'){
      const gone = Math.max(0, Math.min(run.countMs - 1, run.countMs - (run.countEnd - now)));
      const num = 3 - Math.floor(gone/run.beat);
      const into = (gone % run.beat)/run.beat;      // 0 on the beat → 1 just before the next
      const size = 2*Math.round((60 + (page.reduceMotion ? 0 : 28*Math.pow(1 - into, 2)))/2);
      const hr = size*1.5;
      ctx.globalAlpha = 0.7*(1 - into*0.6);
      ctx.drawImage(heatGlow[0], cx - hr, cy - hr*0.6, hr*2, hr*1.2);
      ctx.globalAlpha = 1 - into*0.5;
      ctx.font = '900 ' + size + 'px ' + UI_FONT;
      ctx.fillStyle = '#fff';
      ctx.fillText(String(num), cx, cy);
    }else{
      ctx.globalAlpha = 0.75 + 0.25*Math.sin(now*0.006);
      ctx.font = '800 14px ' + UI_FONT;
      ctx.fillStyle = '#dcd8ee';
      ctx.fillText('Reading song…', cx, cy);
    }
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'alphabetic';
  }

  // HIT FEEDBACK on the receptor, all in the verdict's colour: a halo that
  // blooms and two rings that race out for a hit (the PERFECT ring bigger,
  // with a white inner ring), a soft violet flood up the lane for a miss, and
  // the verdict word floating up — outlined dark so it reads on any room.
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for(const fx of hitFx){
    const age = now - fx.t0;
    if(fx.kind === 'zen'){
      // Zen's catch: one halo in the room's colour, up quickly, away slowly.
      // No ring, no word. Under reduced motion it does not grow.
      const zp = Math.min(1, age/ZEN.GLOW_MS);
      const env = Math.min(1, zp/0.12)*(1 - zp)*(1 - zp);
      const zr = g.laneW*(page.reduceMotion ? 1.05 : 0.85 + 0.45*zp);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ZEN.GLOW_ALPHA*env;
      ctx.drawImage(fx.spr, g.left + (fx.lane + 0.5)*g.laneW - zr, g.hitY - zr, zr*2, zr*2);
      ctx.globalAlpha = 1;
      continue;
    }
    const hit = fx.kind === 'perfect' || fx.kind === 'good';
    const col = JUDGE_RGB[fx.kind] || JUDGE_RGB.miss;   // an empty press and a dropped hold wear the miss's violet
    const cx = g.left + (fx.lane + 0.5)*g.laneW;
    ctx.globalCompositeOperation = 'lighter';
    if(hit){
      const rp = Math.min(1, age/RHYTHM.HIT_RING_MS);
      const R = g.laneW*(fx.kind === 'perfect' ? 0.95 : 0.65);
      const hr = 10 + rp*R*1.3;
      ctx.globalAlpha = 0.85*(1 - rp);
      ctx.drawImage(judgeGlow[fx.kind], cx - hr, g.hitY - hr, hr*2, hr*2);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(' + col + ',' + (0.95*(1 - rp)).toFixed(3) + ')';
      ctx.lineWidth = 4*(1 - rp) + 1;
      ctx.beginPath();
      ctx.arc(cx, g.hitY, 6 + rp*R, 0, Math.PI*2);
      ctx.stroke();
      if(fx.kind === 'perfect'){
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.7*(1 - rp)).toFixed(3) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, g.hitY, 3 + rp*R*0.6, 0, Math.PI*2);
        ctx.stroke();
      }
    } else if(!page.reduceMotion && fx.kind !== 'empty'){   // an empty press gets the word only: no note was lost
      const mp = Math.min(1, age/RHYTHM.MISS_FLOOD_MS);
      ctx.globalAlpha = 0.55*(1 - mp);
      ctx.fillStyle = grad.miss;
      ctx.fillRect(g.left + fx.lane*g.laneW + 1, g.hitY*0.45, g.laneW - 2, g.hitY*0.55 + 16);
      ctx.globalAlpha = 1;
    }
    const tp = Math.min(1, age/RHYTHM.VERDICT_MS);
    const txt = sentence(fx.kind);
    // Narrow lanes (a phone): a word is wider than its lane, and two side by
    // side ran into each other. Every other lane's word floats one step
    // higher, clear of its neighbours' whole rise, and a word is never wider
    // than the gap to the next word at its own height.
    const narrow = g.laneW < JUDGE_NARROW;
    const ty = g.hitY - 30 - tp*26 - (narrow && (fx.lane & 1) ? JUDGE_STEP : 0);
    const room = (narrow ? g.laneW*1.9 : g.laneW) - 6;
    // whole-pixel sizes so the font string repeats frame to frame (parsed once, then cached)
    const pop = Math.max(0, 1 - age/RHYTHM.VERDICT_POP_MS);   // it lands a little large and settles
    const want = fx.kind === 'perfect' ? Math.round(20 + 6*pop) : Math.round(18 + 4*pop);
    const size = Math.max(9, Math.min(want, Math.floor(15*(room - 16)/judgeWordWidth(txt))));
    ctx.font = '800 ' + size + 'px ' + UI_FONT;
    // the word sits on a small chip of the dark glass in the verdict's colour's rim, so it reads on any room
    const tw = judgeWordWidth(txt)*size/15, chH = size + 9;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(8,9,20,' + (0.6*(1 - tp)).toFixed(3) + ')';
    pill(cx - tw/2 - 9, ty - size - 1, tw + 18, chH, chH/2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(' + col + ',' + (0.55*(1 - tp)).toFixed(3) + ')';
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(' + col + ',' + (1 - tp).toFixed(3) + ')';
    ctx.fillText(txt, cx, ty);
  }
  hitFx = hitFx.filter(fx => now - fx.t0 < (fx.kind === 'zen' ? ZEN.GLOW_MS : RHYTHM.VERDICT_MS));
  // THE SPLASH: each key press leaves a soft ripple on the water line (the hit
  // line is the water's edge), in the lane's colour: two flat rings spreading,
  // and a pair of droplets that rise and fall. Painted on top, nothing of the water is touched.
  if(splashes.length){
    ctx.globalCompositeOperation = 'lighter';
    for(const sp of splashes){
      const p = (now - sp.t0)/RHYTHM.SPLASH_MS;
      if(p >= 1) continue;
      const cx = g.left + (sp.lane + 0.5)*g.laneW, rgb = LANE_RGB[laneTint(sp.lane)];
      for(let r = 0; r < 2; r++){
        const q = Math.max(0, Math.min(1, p*1.25 - r*0.22));
        if(q <= 0 || q >= 1) continue;
        const rx = g.laneW*(0.2 + 0.55*q);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.9*Math.pow(1 - q, 1.3)).toFixed(3) + ')';
        ctx.lineWidth = 2.2 - q*1.2;
        ctx.beginPath();
        ctx.ellipse(cx, g.hitY + 7, rx, rx*0.22, 0, 0, Math.PI*2);
        ctx.stroke();
      }
      const rise = Math.sin(Math.min(1, p*1.6)*Math.PI)*13*(1 - p*0.5);
      ctx.fillStyle = 'rgba(' + rgb + ',' + (0.7*(1 - p)).toFixed(3) + ')';
      for(const dx of [-0.16, 0.16]){
        ctx.beginPath();
        ctx.arc(cx + dx*g.laneW*(0.6 + p), g.hitY - rise, 1.7, 0, Math.PI*2);
        ctx.fill();
      }
    }
    splashes = splashes.filter(sp => now - sp.t0 < RHYTHM.SPLASH_MS);
  }
  // THE LONG REST: a thin ring under the words, running down to the next note
  // (the words say when; the ring shows how long is left). It eases in and out with the dim.
  if(waitRing.amt > 0){
    const R = RHYTHM.GAP_RING_R, cx = g.left + W6/2, cy = page.viewH*0.4 + R + 36;   // just under the words (#gameWait), clear of the combo above them
    const left = Math.max(0, Math.min(1, (waitRing.t - gnow)/Math.max(1, waitRing.t - waitRing.t0)));
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.13*waitRing.amt;
    ctx.strokeStyle = 'rgb(' + HEAT_RGB[0] + ')';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.stroke();
    ctx.globalAlpha = 0.85*waitRing.amt;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI/2, -Math.PI/2 + Math.PI*2*left); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt';
  }
  ctx.restore();
}

// End-of-song summary: a rank letter in its own colour (S for a flawless run,
// down to D), final score, max combo, accuracy — each count lit in the
// colour of its verdict. (Only numbers go into the markup.)
function onSongEnded(){
  if(page.gameMode !== 'play') return;
  clearTimeout(run.timer);
  run.state = 'ended'; run.preroll = false;
  pauseEl.classList.remove('on');
  if(zenOn) return;   // Zen ends as it played: no card, no grade, nothing kept
  const total = stats.perfect + stats.good + stats.miss;
  if(!total) return;
  // Empty presses count as tries, so mashing can't buy accuracy.
  const acc = Math.round(((stats.perfect + stats.good)/(total + stats.stray))*100);
  const rank = (acc >= RHYTHM.RANK_S && !stats.miss) ? 'S' : acc >= RHYTHM.RANK_A ? 'A' : acc >= RHYTHM.RANK_B ? 'B' : acc >= RHYTHM.RANK_C ? 'C' : 'D';
  const card = summaryEl.querySelector('.card');
  let rankEl = card.querySelector('.rank');
  if(!rankEl){
    rankEl = document.createElement('div');
    rankEl.className = 'rank';
    card.insertBefore(rankEl, document.getElementById('sumScore'));
  }
  rankEl.textContent = rank;
  card.dataset.rank = rank;
  document.getElementById('sumScore').textContent = stats.score.toLocaleString();
  document.getElementById('sumCombo').innerHTML = 'Max combo <span class="sc">' + stats.maxCombo + '</span>';
  document.getElementById('sumAcc').innerHTML = 'Accuracy ' + acc + '%  ·  ' +
    '<span class="sp">' + stats.perfect + ' perfect</span> / ' +
    '<span class="sg">' + stats.good + ' good</span> / ' +
    '<span class="sm">' + stats.miss + ' miss</span>' +
    (stats.stray ? ' / <span class="sm">' + stats.stray + ' empty</span>' : '');
  // The best finished run of this song at this difficulty (charted runs only:
  // live-detected notes differ from play to play, so their scores don't compare).
  const prev = bestFor(page.lastFile, bestSlot());
  const isBest = chartReady && page.lastFile && (!prev || stats.score > prev.score);
  if(isBest) saveBest(page.lastFile, bestSlot(), { score: stats.score, rank, acc, combo: stats.maxCombo });
  document.getElementById('sumBest').textContent =
    isBest ? (prev ? '★ New best · was ' + Number(prev.score).toLocaleString() : '★ First score on ' + difficulty + (chartKind === 'all' || chartKind === 'mix' ? '' : ' ' + chartKind))
           : (prev ? 'Best ' + Number(prev.score).toLocaleString() + ' · ' + prev.rank : '');
  showBest();
  summaryEl.style.display = 'flex';
  confetti(acc >= RHYTHM.END_CONFETTI_ACC ? RHYTHM.END_CONFETTI_BIG : RHYTHM.END_CONFETTI_SMALL);   // a good run gets the big shower
}
summaryEl.addEventListener('click', ()=>{ summaryEl.style.display = 'none'; });
// --- Confetti ------------------------------------------------------------------
// Its own small canvas over everything, with its own frame loop that only runs
// while pieces are in the air: nothing is spent when there's no confetti.
// Reduced motion: fewer pieces that drift down slowly, no burst and no spin.
const confettiCv = document.getElementById('confetti');
const confettiCtx = confettiCv.getContext('2d');
const CONFETTI_COLS = ['#8cf5a8','#7cc8ff','#f29be0','#ffe07a','#ffffff','#b9a8ff'];
let confettiBits = [], confettiRaf = 0, confettiLast = 0, confettiDpr = 1;
function confetti(n){
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  if(confettiCv.width !== Math.round(W*dpr) || confettiCv.height !== Math.round(H*dpr)){
    confettiCv.width = Math.round(W*dpr); confettiCv.height = Math.round(H*dpr);
  }
  confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0); confettiDpr = dpr;
  const calm = page.reduceMotion;
  if(calm) n = Math.min(40, Math.round(n/3));
  n = Math.min(n, RHYTHM.CONFETTI_MAX - confettiBits.length);
  for(let i = 0; i < n; i++){
    const side = i % 2 ? 1 : -1;                    // two cannons, bottom corners
    confettiBits.push(calm ? {
      x: Math.random()*W, y: Math.random()*H*0.35,
      vx: (Math.random()-0.5)*20, vy: 40 + Math.random()*30,
      r: 0, vr: 0, w: 6, h: 6, c: CONFETTI_COLS[i % CONFETTI_COLS.length], t: 0, life: 6
    } : {
      x: side < 0 ? 0 : W, y: H*0.9,
      vx: -side*(250 + Math.random()*450), vy: -(H*0.9 + Math.random()*H*0.7),
      r: Math.random()*6.28, vr: (Math.random()-0.5)*14,
      w: 6 + Math.random()*6, h: 4 + Math.random()*4,
      c: CONFETTI_COLS[i % CONFETTI_COLS.length], t: 0, life: 3.2 + Math.random()*1.2
    });
  }
  confettiCv.style.display = 'block';
  if(!confettiRaf){ confettiLast = performance.now(); confettiRaf = requestAnimationFrame(confettiTick); }
}
function confettiTick(now){
  const dt = Math.min(0.05, (now - confettiLast)/1000); confettiLast = now;
  const W = innerWidth, H = innerHeight, D = confettiDpr;
  confettiCtx.setTransform(D, 0, 0, D, 0, 0);
  confettiCtx.clearRect(0, 0, W, H);
  for(const b of confettiBits){
    b.t += dt;
    if(b.r || b.vr){ b.vy += 1400*dt; b.vx *= Math.pow(0.35, dt); b.vy *= Math.pow(0.55, dt); }
    b.x += b.vx*dt; b.y += b.vy*dt; b.r += b.vr*dt;
    const fade = Math.min(1, (b.life - b.t)/0.6, b.vr ? 1 : b.t/0.8);   // calm pieces fade in too
    if(fade <= 0) continue;
    confettiCtx.globalAlpha = fade;
    confettiCtx.fillStyle = b.c;
    // Each piece's place, turn and flutter (a flat piece turning over) as one
    // transform set outright: no save()/restore() per piece.
    const co = Math.cos(b.r)*D, si = Math.sin(b.r)*D, fl = b.vr ? Math.cos(b.t*9 + b.w) : 1;
    confettiCtx.setTransform(co, si, -si*fl, co*fl, b.x*D, b.y*D);
    confettiCtx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
  }
  confettiCtx.setTransform(D, 0, 0, D, 0, 0);
  confettiCtx.globalAlpha = 1;
  confettiBits = confettiBits.filter(b => b.t < b.life && b.y < H + 40);
  if(confettiBits.length){ confettiRaf = requestAnimationFrame(confettiTick); }
  else { confettiRaf = 0; confettiCtx.clearRect(0, 0, W, H); confettiCv.style.display = 'none'; }
}
// ---------- Timing: the offset and the tap test ----------
// RHYTHM.CAL_MS moves the game clock: raise it when good hits read late. The
// browser reports how long sound takes to leave the machine, but not what
// happens after (Bluetooth headphones, a TV), nor how long a key takes to
// arrive, nor that people tap a hair ahead of a beat. The tap test measures
// all of it at once: sixteen clicks, tap along to the last twelve, and the
// middle tap's distance from its click — less the delay the browser already
// reports, which the game clock takes off by itself — is the offset.
const CAL = { CLICKS: 16, LISTEN: 4, GAP_MS: 500, MIN_TAPS: 6, WINDOW_MS: 220, STEP_MS: 5, MIN_MS: -150, MAX_MS: 300 };
const cal = { open: false, running: false, clicks: [], taps: [], timers: [], nodes: [] };
const calSheet = document.getElementById('calSheet');
const calVal = document.getElementById('calVal');
const calCount = document.getElementById('calCount');
const calNote = document.getElementById('calNote');
const calPad = document.getElementById('calPad');
const calStartBtn = document.getElementById('calStart');
function setCal(ms, save){
  RHYTHM.CAL_MS = Math.max(CAL.MIN_MS, Math.min(CAL.MAX_MS, Math.round(ms) || 0));
  calVal.textContent = (RHYTHM.CAL_MS > 0 ? '+' : '') + RHYTHM.CAL_MS + ' ms';
  if(save !== false) savePref('calMs', RHYTHM.CAL_MS);
}
function calStop(){
  cal.timers.forEach(clearTimeout); cal.timers = [];
  for(const o of cal.nodes){ try{ o.stop(); }catch(e){} try{ o.disconnect(); }catch(e){} }
  cal.nodes = [];
  cal.running = false;
  calStartBtn.textContent = '▶ Start';
}
function calOpen(){
  pauseRun();                 // the song steps aside for the click
  cal.open = true;
  calSheet.hidden = false;
  calCount.textContent = 'Ready';
  calNote.textContent = '';
}
function calClose(){
  if(!cal.open) return;
  calStop();
  cal.open = false;
  calSheet.hidden = true;
}
function calStart(){
  calStop();
  ensureAudioEngine();        // the click goes out the way the song does, through the volume control
  const actx = page.viz.audioContext;
  page.viz.resume().then(()=>{
    if(!cal.open || cal.running) return;
    cal.running = true; cal.taps = []; cal.clicks = [];
    calStartBtn.textContent = '■ Stop';
    calNote.textContent = '';
    const out = masterOut(actx);
    const t0 = actx.currentTime + 0.5, p0 = performance.now() + 500;   // the same instant on both clocks
    for(let i = 0; i < CAL.CLICKS; i++){
      const t = t0 + i*CAL.GAP_MS/1000;
      const osc = actx.createOscillator(), env = actx.createGain();
      osc.frequency.value = i < CAL.LISTEN ? 880 : 1320;   // the counted clicks sound higher
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.5, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(env); env.connect(out);
      osc.start(t); osc.stop(t + 0.08);
      cal.nodes.push(osc);
      cal.clicks.push(p0 + i*CAL.GAP_MS);
      cal.timers.push(setTimeout(()=>{
        calCount.textContent = i < CAL.LISTEN ? 'Listen · ' + (CAL.LISTEN - i) : 'Tap · ' + (CAL.CLICKS - i) + ' to go';
      }, Math.max(0, 500 + i*CAL.GAP_MS - 60)));
    }
    cal.timers.push(setTimeout(calFinish, 500 + CAL.CLICKS*CAL.GAP_MS + 100));
  });
}
function calTap(){
  calPad.classList.add('hit');
  clearTimeout(calTap._t);
  calTap._t = setTimeout(()=> calPad.classList.remove('hit'), 90);
  if(!cal.running) return;
  const now = performance.now();
  let bi = -1, bd = Infinity;
  for(let i = CAL.LISTEN; i < cal.clicks.length; i++){
    const d = now - cal.clicks[i];
    if(Math.abs(d) < Math.abs(bd)){ bd = d; bi = i; }
  }
  if(bi >= 0 && Math.abs(bd) <= CAL.WINDOW_MS) cal.taps[bi] = bd;   // one tap a click; a second one replaces the first
}
function calFinish(){
  const d = cal.taps.filter(v => v !== undefined).sort((a, b) => a - b);
  calStop();
  calCount.textContent = 'Ready';
  if(d.length < CAL.MIN_TAPS){
    calNote.textContent = d.length + ' of ' + (CAL.CLICKS - CAL.LISTEN) + ' taps landed near a click. Try again.';
    return;
  }
  const mid = d.length >> 1;
  const median = d.length % 2 ? d[mid] : (d[mid - 1] + d[mid])/2;
  const spread = (d[Math.floor(d.length*0.75)] - d[Math.floor(d.length*0.25)])/2;
  const actx = page.viz.audioContext;
  setCal(median - (actx.outputLatency || actx.baseLatency || 0)*1000);
  calNote.textContent = 'Set to ' + calVal.textContent + ' from ' + d.length + ' taps' +
    (spread > 45 ? '. They were uneven: worth another go.' : '.');
}
document.getElementById('calBtn').addEventListener('click', (e)=>{ e.currentTarget.blur(); if(cal.open) calClose(); else calOpen(); });
document.getElementById('calClose').addEventListener('click', calClose);
calStartBtn.addEventListener('click', ()=>{ calStartBtn.blur(); if(cal.running){ calStop(); calCount.textContent = 'Ready'; } else calStart(); });
calPad.addEventListener('pointerdown', (e)=>{ e.preventDefault(); calTap(); });
document.getElementById('calMinus').addEventListener('click', (e)=>{ e.currentTarget.blur(); setCal(RHYTHM.CAL_MS - CAL.STEP_MS); });
document.getElementById('calPlus').addEventListener('click', (e)=>{ e.currentTarget.blur(); setCal(RHYTHM.CAL_MS + CAL.STEP_MS); });
// While the sheet is open every key is a tap (Esc closes it), and none of
// them reaches the lanes or the studio's shortcuts (both of those handlers
// also stand down by themselves while it is open).
page.listen.tapTest((e)=>{
  if(!cal.open || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if(e.key === 'Escape'){ calClose(); return; }
  if(!e.repeat) calTap();
});
setCal(loadPrefs().calMs || 0, false);
// ================== end SDFJKL RHYTHM MODE ==================

return {
  draw(c, now){ ctx = c; drawRhythm(now); },
  setMode: setGameMode, start: startRun, pause: pauseRun, resume: resumeRun, toggle: toggleRun, state: () => run.state,
  songEnded: onSongEnded, songPaused: onAudioPaused, songPlayed: onAudioPlayed,
  reset: resetRhythm,
  newSong(){ chartKind = instrument; },
  unready(){ chartReady = false; },
  forget(){ chartFor = null; },
  live: () => !chartReady && !chartBuilding, spawn: spawnNoteFromHit,
  ear(actx){ ensureFx(actx); resetFx(); return fxBass; }, travelMs: () => RHYTHM.TRAVEL_MS,
  instrument: () => instrument, chartKind: () => chartKind,
  confetti, calOpen: () => cal.open,
  inside: () => ({ RHYTHM, CHART, DIFFICULTIES, WAIT, cal, run, stats, notes, hitFx, chartNotes, chartGrid, chartReady, chartBuilding, chartIdx, zenOn, difficulty, clockLock, buildChart, laneGeom, laneKeys, gameClock, pressLane, releaseLane, setDifficulty, setInstrument, setZen, setCal, musicStumble }),   // (for a check: never read by the page)
};
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.StudioGame = api;
})(typeof window !== 'undefined' ? window : globalThis);
