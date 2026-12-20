// The Curtains 🎐: a room of hanging cords of light that listen, with nothing
// else in the dark. The frame is laid out as a spectrum (bass on the left,
// voice through the middle, treble on the right) and each cord answers the
// band it hangs in: its length, its sway, its brightness, its tip's light, and
// whether it is lit at all. All three bands arrive as slow, settled levels,
// never as hits: nothing here jumps on a kick. A slow rolling mood decides how
// full the room is (a quiet verse thins out, a chorus fills it), the tempo sets
// the sway, and the colour comes from the room's own colour story (curtainHsl:
// deep emerald in a quiet passage, violet in a chorus, dusty rose at a climax).
// Behind the cords: a far curtain, a field of soft lights turning as one body,
// a few stars and rising motes; among them, smoke that drifts and can be
// stirred, drops that let go of a tip on the beat and land, flowers that open
// on a cord now and then, and stardust that listens for a held, bent note.
// Three styles are this one room, told apart by what hangs behind the cords:
// Curtains (the dark), Backdrop (a picture of your own) and Nebula (a painted
// sky). The picture and the sky are the page's; so are the mood effects over
// the cords. The water under them is the room's (the page keeps its switch).
//
// This file is the whole room: it reads nothing of the page's. The page makes
// one as it opens (Curtains.create(document, tools, first)): other things lean
// on it whatever style is on (Waves draws its field of lights, the fog uses its
// smoke shapes, the solo's ear asks its note tracker). Each frame it is handed
// the canvas and the frame as every scene is given it (`f`: see sceneFrame in
// sound_studio.html). Of f it reads
//   w, h, reduce, phone        the screen, Reduce Motion (a thinner, slower room)
//   bass, voice, treble        the three bands, settled
//   chorus, surge, energy      how big the song is, a section landing, the song's slow energy
//   beatMs                     the tempo: the sway, the tip lights' movements, the drops
//   theme                      the Color Mood's swatches (the field of lights, when Waves borrows it)
//   playing, player            the note tracker listens while a song plays; the song's arc
// `first` is what it asks of the page while it runs:
//   mood()                     where the page's colour story stands, 0 cool to 1 warm (moodBias)
//   room()                     which of the three is being painted (the Nebula's cords walk indigo to orchid)
//   coverLean()                degrees the story leans toward the album cover's colour
//   nebulaHues, phone, smokePhoneThin   settings of the page's
//   picture   { light(), on(), lean(), showing(room), …_TRIM }   the Backdrop's picture: how bright, how present; the cords thin out over it
//   words     { on(), top(), bottom(), shown(), CLEAR_PX, singing() }   the lyrics: no cord hangs into them, the drops dim behind them
//   water     { on(), quality(), used() }   the water under the cords: whether it is on (a drop lands on it), how thin to cut it when frames run long, and a word back that the room's pictures are in use
//   haze      { trim(), step(dt), CHROMA }   the room's haze budget (the fog shares it)
//   fx        { glowClock(now), paintBehind(now) }   the mood effects: Nostalgic slows the lights, Disco's beams go behind the cords
//   ears()                     the page's analyser (the note tracker reads its spectrum in decibels)
//   pace()                     { fps, scale } for the stardust readout
// Of the page's tools it uses clamp01, sstep, hslToRgb, hexRGB, tintSprite,
// glowSprite, beat, parX, parY (the room's depth against the pointer),
// whenIdle, softLayer and MOOD_SPREAD.
// What it gives back:
//   frame(ctx, now, f)         lays the room out if it must, listens and draws
//   cordLight(ctx, alpha, w, h)   the lit tips' light on the wall behind them (the page lays it right after the picture)
//   drips(ctx, part)           the drops' landings alone (the water lays them on its surface itself)
//   water(ctx, now, f)         the water under the cords, with their reflection: laid by the page right after the frame, when its switch is on
//   glow(ctx, now, f, voice, treble, useTheme)   the field of lights alone (Waves)
//   fresh(), clearFar(), newSong(), woke(t)   lay the cords out again; let the far curtain go (the layout makes it again); a new song; back from a hidden tab
//   hsl(offset, sat, light), rgb(…), HUE_CEIL, mood   its colour story, for what is lit by the room (the water, the fog, the lyrics' glow), and Mood Mode's hand on it
//   touch(cx, half, at), stir(x, y, now)   a lyric line began over these cords; the pointer passed through the smoke
//   smoke { COUNT, shapes(), now(n), bakeIdle() }, free(gone)   its smoke shapes (the fog's too); its tinted copies and the water's copy given back
//   stardust { panelToggle(on), panelOpen(), reset(), standout(binHz) }   the note tracker and its readout
//   state(), inside()          what it holds, for a check
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  // The page's small tools, under the names this code has always called them by.
  const clamp01 = tools.clamp01, sstep = tools.sstep, hslToRgb = tools.hslToRgb, hexRGB = tools.hexRGB, tintSprite = tools.tintSprite;
  const makeGlowSprite = tools.glowSprite, beatProximity = tools.beat;
  const parX = tools.parX, parY = tools.parY, whenIdle = tools.whenIdle;
  const MOOD_SPREAD = tools.MOOD_SPREAD;
  // What it asks of the page while it runs (each read when it is wanted: they move from frame to frame).
  const none = () => 0, no = () => false;
  const mood = first.mood || (() => 0.5), room = first.room || (() => ''), coverLean = first.coverLean || none;
  const picture = Object.assign({ light: none, on: none, lean: none, showing: no, CORDLIGHT_TRIM: 0, BRIGHT_FEWER: 0, BRIGHT_THIN: 0, FLOOR_TRIM: 0 }, first.picture);
  const words = Object.assign({ on: no, top: () => Infinity, bottom: () => -Infinity, shown: none, CLEAR_PX: 60, singing: no }, first.words);
  const water = Object.assign({ on: no, quality: () => 1, used: () => {} }, first.water);
  const haze = Object.assign({ trim: () => 1, step: () => {}, CHROMA: 1 }, first.haze);
  const fx = Object.assign({ glowClock: now => now, paintBehind: () => {} }, first.fx);
  const ears = first.ears || (() => null), screenPace = first.pace || (() => ({ fps: 0, scale: 1 }));
  const backdropShowing = picture.showing, hazeStep = haze.step, fxGlowClock = fx.glowClock, fxPaintBehind = fx.paintBehind, sdSinging = words.singing;
  // The page's settings it goes by, as they stood when this was made (they are constants there).
  const NEBULA_QUIET_HUE = (first.nebulaHues || [262, 312])[0], NEBULA_FULL_HUE = (first.nebulaHues || [262, 312])[1];
  const BG_CORDLIGHT_TRIM = picture.CORDLIGHT_TRIM, BG_BRIGHT_FEWER = picture.BRIGHT_FEWER, BG_BRIGHT_THIN = picture.BRIGHT_THIN, BG_FLOOR_TRIM = picture.FLOOR_TRIM;
  const LYRIC_CLEAR_PX = words.CLEAR_PX, HAZE_CHROMA = haze.CHROMA;
  const SMALL_SCREEN = !!first.phone, SMOKE_PHONE_THIN = first.smokePhoneThin === undefined ? 1 : first.smokePhoneThin;
  const FOCAL = 420;   // the room's depth lens: a cord at depth z is drawn FOCAL/(FOCAL + z) as large
  // The canvas, and the frame as it was last handed over: kept under the names this code has always read
  // (a frame's worth each; what is asked for between frames goes through `first`, above).
  let ctx = null, fr = null;
  let viewW = 0, viewH = 0, reduceMotion = false, pulseMs = 0, chorusness = 0, sectionSurge = 0, moodEnergy = 0, currentTheme = [];
  function taken(c, f){ ctx = c; viewW = f.w; viewH = f.h; reduceMotion = f.reduce; pulseMs = f.beatMs; chorusness = f.chorus; sectionSurge = f.surge; moodEnergy = f.energy; currentTheme = f.theme; }

  // --- The words touch the cords ---------------------------------------------
  // When a lyric line starts, the cords above its words take a breath: a lift
  // of light that spreads outward from the middle of the words at about the
  // pace of a hand moving, up in a third of a second and gone in about three.
  // Full over the words, fading past their ends, nothing for cords far away —
  // so the room notices the singing without answering every syllable. The
  // words' span is measured on the page (a Range over the line's text, which
  // is tighter than the line's box), in the canvas's own coordinates.
  const CURTAIN_BREATH = 0.65;   // how much brighter a cord gets at the top of its breath
  const BREATH_SPEED = 900;      // CSS px per second: how fast the breath spreads along the cords
  const BREATH_MARGIN = 60;      // CSS px past the words' ends that still feel it, fading
  const curtainTouch = { cx: 0, half: 0, at: -1e9 };
  // (The page measures the words where they stand on the screen, as a line starts, and tells the room: lyricTouchCords, in sound_studio.html.)
  function curtainTouched(cx, half, at){
    curtainTouch.cx = cx;
    curtainTouch.half = half;
    curtainTouch.at = at;
  }
  // A cord's breath this frame, 0..1, eased at the frame's own pace.
  function cordBreath(s, x, now, dtMs){
    const since = (now - curtainTouch.at)/1000;
    let target = 0;
    if(since >= 0 && since < 4){
      const dist = Math.abs(x - curtainTouch.cx);
      const near = clamp01(1 - Math.max(0, dist - curtainTouch.half)/BREATH_MARGIN);
      const t = since - dist/BREATH_SPEED;
      if(t > 0) target = near*sstep(0, 0.35, t)*(1 - sstep(0.9, 3.2, t));
    }
    s.breath = (s.breath || 0) + (target - (s.breath || 0))*Math.min(1, dtMs/100);
    return s.breath;
  }

  // --- "Curtains" — theme 2: light curtains as the whole scene, tuned to feel
  // like they're listening rather than just reacting. A slow rolling "mood"
  // average (built from bass+voice+treble over several seconds, not instant
  // peaks) decides how full and bright the curtains are right now — a quiet
  // verse thins out, a chorus fills the sky — while BPM sets the sway speed.
  // Colour comes from its own colour story (curtainHsl below: deep emerald in a
  // quiet passage, violet in a chorus, dusty rose at a climax, driven by moodBias), not from
  // the Color Mood swatches and not from the track's name: this scene used to
  // carry a per-file hue signature, and the colour story replaced it.
  let curtainStrands, curtainW;
  let cordFloorY = Infinity;   // CSS px: no cord, near or far, ends below this (the words' clear zone, eased — see drawCurtainsIntelligent)
  let cordThin = 1;            // the cords' thickness, 1 = as drawn; under 1 on a bright Backdrop picture
  // The lit cords' tips, as the last frame drew them — x, y, r, g, b, brightness
  // in sixes — for the light they throw on the picture behind them (paintCordLight).
  const cordTips = [];
  let cordTipN = 0;
  const CORD_LIGHT = 0.22;     // ← how much of a tip's light reaches the wall
  const cordLightTints = new Map();
  const cordLightSpare = [];   // tints the story has left behind, ready to be painted over
  let cordLightSprite = null;
  function cordLightFor(R, G, B){
    const key = (R >> 4) + ',' + (G >> 4) + ',' + (B >> 4);
    let spr = cordLightTints.get(key);
    if(spr) return spr;
    if(!cordLightSprite){
      cordLightSprite = doc.createElement('canvas'); cordLightSprite.width = cordLightSprite.height = 64;
      const g = cordLightSprite.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(0.35, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    }
    // The story moves on; the old colours go (the bulbs and the pools draw from
    // here too, so it holds a room's worth). Their canvases are kept and painted
    // over: every caller draws its sprite at once, so none is still wanted.
    if(cordLightTints.size > 120){ for(const cv of cordLightTints.values()) cordLightSpare.push(cv); cordLightTints.clear(); }
    spr = tintSprite(cordLightSpare.pop() || null, cordLightSprite, R, G, B);
    cordLightTints.set(key, spr);
    return spr;
  }
  // A soft pool of each lit tip's colour on the wall behind the cords, laid
  // right after the picture (or the painted sky) in the wipe, at the wipe's own
  // alpha, so it fades with the trails. On a bright picture less of it shows.
  function paintCordLight(alpha){
    if(!cordTipN) return;
    const r = Math.max(56, Math.min(150, viewH*0.14));
    // Dozens of pools, each a good part of the screen's height: on a soft layer (see SOFT_PX).
    // The tips are pure hues now (see the cord loop), so these pools stay their
    // own colour however many overlap — more of the light can reach the wall.
    paintSoft('cordlight', 'lighter', ()=>{
      ctx.globalCompositeOperation = 'lighter';
      for(let i = 0; i < cordTipN; i += 6){
        const a = cordTips[i+5]*CORD_LIGHT*(1 - picture.light()*0.45)*(1 - picture.on()*BG_CORDLIGHT_TRIM)*alpha;
        if(a < 0.004) continue;
        ctx.globalAlpha = Math.min(0.7, a);
        ctx.drawImage(cordLightFor(cordTips[i+2]|0, cordTips[i+3]|0, cordTips[i+4]|0), cordTips[i] - r, cordTips[i+1] - r, r*2, r*2);
      }
    });
  }
  // ---- Curtains' own colour story: deep emerald to dusty rose ---------------
  // Synapse and Tree keep the story above; Curtains has its own two ends. A
  // quiet passage sits in deep emerald, and the walk from there runs UP the
  // wheel, through teal, midnight blue, indigo and violet — never down through
  // yellow and orange, which is the shorter way round and the one colour family
  // this studio doesn't use.
  //
  // The far end used to be watermelon (350), and the walk reached it at any
  // chorus. That is a red, and with every loud passage landing on it the room
  // spent half of a song looking like fire — wrong for the slow, sad, romantic
  // songs this scene mostly plays to. So the end is now a dusty rose, well short
  // of red, and it is kept for the very top of a song: an ordinary chorus lands
  // in violet and orchid, and rose is where a climax arrives, not where the room
  // lives.
  const CURTAIN_QUIET_HUE = 152;   // deep emerald
  const CURTAIN_FULL_HUE  = 312;   // orchid — the far end stops well short of red
  // NO RED IN THIS ROOM. Nothing the story hands out goes past this hue: not the
  // far end with a strand's own offset on it, not the flush when a chorus
  // lands, not a lean from a red album cover or a red picture. (The room used
  // to flush to crimson at every chorus and walk on through red to gold in a
  // major key; both read as fire, and neither is wanted.)
  const CURTAIN_HUE_CEIL = 320;
  // moodBias spends most of a song between about 0.35 and 0.65, so a straight
  // line from one end to the other would show neither: the room would sit in
  // blue and only brush the ends. The walk holds the quiet end — a verse at or
  // below 0.3 is emerald — and an ordinary passage sits in the blue-violet
  // middle. A chorus (about 0.75 to 0.85) is violet to orchid; only at 0.9 and
  // above, the peak of a big song, does the room reach rose.
  // (How fast the story may turn is the page's, with its reading of the mood: MOOD_TURN_PER_S.)
  function curtainStoryPos(){
    const u = clamp01((mood() - 0.30)/0.60);
    return u*u*(3 - 2*u);
  }
  // How far past either end a colour may still wander. Strands keep their
  // ±MOOD_SPREAD place in the family, and at the ends that would carry the
  // bass side of an emerald room into lime and the treble side of a pink one
  // into orange; instead they fold softly into the last few degrees.
  const CURTAIN_HUE_EDGE = 8;
  // One Curtains colour, as [h, s, l]: the section's place in the story plus this
  // item's own offset in degrees. The ends carry their own depth too — emerald
  // sits a little darker and richer, the way the stone looks; rose a little
  // lighter, so it reads hot pink rather than mauve. The middle of the walk is
  // left as it was.
  // Every colour in the room is pushed toward full chroma here, once, so the
  // whole scene reads as neon against the dark rather than as tinted grey: a
  // caller's saturation is a floor it can only go up from. (The rose end used
  // to be dusted down on purpose; it isn't any more — brightness comes from
  // saturated colour against the dark, never from washing it out.)
  // The walk the cords take, by room: the Nebula keeps to its own sky's colours.
  function curtainStoryHues(){ return room() === 'Nebula' ? [NEBULA_QUIET_HUE, NEBULA_FULL_HUE] : [CURTAIN_QUIET_HUE, CURTAIN_FULL_HUE]; }
  // ---- The flush ----
  // The instant a chorus lands, the whole story leans up the walk for a couple
  // of seconds and settles back: emerald toward blue, violet toward orchid. It
  // stops at the ceiling, so a room already at its far end only lifts a little
  // in lightness. It is set by drawCurtainsIntelligent from the EASED surge, so
  // it swells and fades rather than flashing. Everything that reads the story —
  // cords, bulbs, floor, glow, smoke — leans with it, which is what makes it a
  // moment and not a tint on one thing.
  let curtainFlush = 0;
  const CURTAIN_FLUSH_DEG = 45;   // ← how far up the walk the flush leans (never past CURTAIN_HUE_CEIL)
  // The peak: a deep violet the room gathers into when a chorus lands, at the
  // song's peak, or with a solo soaring over the band (see curtainPeak). It was
  // crimson; red is out of this room now. Slow to come and slow to go, and it
  // deepens rather than burns.
  const CURTAIN_PEAK_HUE = 284;    // deep violet
  let curtainPeak = 0;             // 0 .. 1, eased; set each frame in drawCurtainsIntelligent
  // A quiet solo's colour: deep amethyst, the purple of the stardust, so the
  // room and the dust among its cords read as one thing. The band-in solo
  // goes crimson instead (above); this is the lonely one.
  const CURTAIN_SOLO_HUE = 276;    // amethyst
  let curtainAmethyst = 0;         // 0 .. 1, eased alongside curtainPeak
  // A happy song's peak: in a major key the same violet is lighter instead of
  // deeper. (It used to run on up the wheel to amber gold — by way of red, which
  // is where a half-sure key read left it.) The key comes from the stardust's
  // chroma read (sd.minor); sad songs never see it.
  let curtainGold = 0;             // 0 .. 1: how major the song reads, eased over ~10 s
  // The bass end, glowing a deep electric blue while the low end is strong, and
  // the treble tips catching an icy silver-blue on cymbals and high notes. Both
  // are tints on top of the cords' own colour, each kept to its side of the
  // room. (The bass tint was ember orange, which over a pink cord is red.)
  const CURTAIN_DEEP = [58, 96, 255], CURTAIN_ICE = [196, 226, 255];
  let curtainDeep = 0;             // 0 .. 1, from the settled bass level
  function tintRgb(rgb, to, k){ return k <= 0 ? rgb : [rgb[0] + (to[0] - rgb[0])*k | 0, rgb[1] + (to[1] - rgb[1])*k | 0, rgb[2] + (to[2] - rgb[2])*k | 0]; }
  // What Mood Mode asks of the Curtains this frame (see moodModeStep, and
  // CURTAIN in mood-mode.js). While it is off, k is 0 and every dial is exactly
  // 1, so the room is untouched. k is how far the switch has faded in; hue,
  // spread and lift are the mood's colour; the rest multiply what the room does.
  const cmood = { k: 0, hue: 0, spread: 1, lift: 0, pace: 1, fill: 1, reach: 1, light: 1, thick: 1, drips: 1, blooms: 1, glow: 1 };
  function curtainHsl(offset, sat, light){
    const [lo, hi] = curtainStoryHues(), E = CURTAIN_HUE_EDGE;
    let h = lo + (hi - lo)*curtainStoryPos() + offset + coverLean() + picture.lean();
    if(h > hi) h = hi + E*Math.tanh((h - hi)/E);
    else if(h < lo) h = lo - E*Math.tanh((lo - h)/E);
    const p = (h - lo)/(hi - lo);                       // 0 emerald .. 1 rose
    h = Math.max(h, Math.min(CURTAIN_HUE_CEIL, h + curtainFlush*CURTAIN_FLUSH_DEG*(0.4 + 0.6*p)));  // the flush: up the walk, as far as the ceiling
    const depth = p < 0.5 ? -0.07*(1 - 2*p) : 0.05*(2*p - 1);
    const vivid = 1 - (1 - sat)*(1 - sat);              // 0.5 → 0.75, 0.72 → 0.92, 0.85 → 0.98
    light += depth + curtainFlush*0.05;
    // The amethyst gathers the whole family in, emerald included, keeping a
    // little of each strand's own place so the curtain still varies.
    const m = 0.85*curtainAmethyst;
    if(m > 0.001){
      h += (CURTAIN_SOLO_HUE + offset*0.3 - h)*m;
      light -= 0.04*m;
    }
    // The peak gathers the blue-to-orchid side of the family into deep violet;
    // only emerald stays put. Deeper in a minor key, a little lighter in a major.
    const k = curtainPeak*clamp01((p - 0.15)/0.4);
    if(k > 0.001){
      h += (CURTAIN_PEAK_HUE - h)*k;
      light -= (0.12 - 0.14*curtainGold)*k;
    }
    // Mood Mode, steering the room: the whole family gathers round the mood's
    // own colour, each strand keeping its place in it (the short way round the
    // wheel, by as much as the switch has faded in).
    if(cmood.k > 0){
      h += ((((cmood.hue + offset*cmood.spread - h) % 360) + 540) % 360 - 180)*cmood.k;
      light += cmood.lift*cmood.k;
    }
    if(h > CURTAIN_HUE_CEIL) h = CURTAIN_HUE_CEIL;   // whatever leaned on it: no red
    return [h, vivid, Math.max(0.2, Math.min(0.9, light))];
  }
  function curtainRgb(offset, sat, light){ return hslToRgb(...curtainHsl(offset, sat, light)); }
  let curtainBlooms = []; // magic flowers that occasionally open along a cord — capped, self-cleaning (see drawCurtainBloom)
  let curtainStars = []; // twinkling night sky behind the cords, tinted with the track's own palette
  let curtainDust = []; // slow golden motes rising from beneath the cords — fixed count, just recycled
  let curtainSmoke = []; // the consciousness smoke: coloured wisps drifting through the whole room (see drawCurtainSmoke)
  // ---- Where each frequency lives in the frame ----------------------------
  // The three bands used to drive every cord equally, so bass at 93 and treble
  // at 25 painted the same picture across the whole width: the meters showed a
  // spectrum and the room showed a level. Now the horizontal axis IS the
  // spectrum — bass on the left, the voice through the middle, treble on the
  // right, the way every EQ display anyone has read is laid out — and each cord
  // takes its driving level from where it hangs. Three plateaus with soft seams,
  // so a region reads as a region and the joins never show as a line.
  // Left→right rather than bass-in-the-centre, for two reasons. The voice is
  // this scene's headline signal and it lives mid-frame where the eye already
  // is; a radial layout would split it into two rings and push the treble to
  // the two far edges where the fewest cords hang. And a bright centre with dim
  // edges reads as a vignette, or as a chorus; a bright LEFT can only mean the
  // low end — the asymmetry is what makes the spectrum legible without a label.
  // The voice plateau is fixed at the middle 28%; the seams either side of it
  // are what change. On a wide canvas each seam is 16% of the width. On a
  // phone held upright the whole curtain is 34 cords, and 16% seams put a third
  // of them in the blends — each region left with about seven pure cords, which
  // is too few to read as a region. Portrait halves the seams, so the plateaus
  // grow and every region keeps a solid core. Set by the layout, read here.
  let CURTAIN_BAND_B_END = 0.20, CURTAIN_BAND_V_START = 0.36; // bass plateau, then the seam into voice
  let CURTAIN_BAND_V_END = 0.64, CURTAIN_BAND_T_START = 0.80; // voice plateau, then the seam into treble
  function curtainLayoutSeams(w, h){
    const seam = h > w ? 0.08 : 0.16;
    CURTAIN_BAND_B_END = CURTAIN_BAND_V_START - seam;
    CURTAIN_BAND_T_START = CURTAIN_BAND_V_END + seam;
  }
  function curtainBandWeights(x01){
    const ss = u => u*u*(3 - 2*u);   // smoothstep across a seam
    if(x01 <= CURTAIN_BAND_B_END) return [1, 0, 0];
    if(x01 < CURTAIN_BAND_V_START){
      const u = ss((x01 - CURTAIN_BAND_B_END)/(CURTAIN_BAND_V_START - CURTAIN_BAND_B_END));
      return [1 - u, u, 0];
    }
    if(x01 <= CURTAIN_BAND_V_END) return [0, 1, 0];
    if(x01 < CURTAIN_BAND_T_START){
      const u = ss((x01 - CURTAIN_BAND_V_END)/(CURTAIN_BAND_T_START - CURTAIN_BAND_V_END));
      return [0, 1 - u, u];
    }
    return [0, 0, 1];
  }
  // One cord's own level: its share of each band, against the SETTLED levels —
  // never the instant ones. That is what keeps the kick out of the cords even
  // now that the bass region answers the bass.
  function curtainBandLevel(bw, b, v, t){ return bw[0]*b + bw[1]*v + bw[2]*t; }
  // How MUCH curtain there is — whether a cord lights, how far it reaches, how
  // bright and thick it is — is the same level right across the room. Per band,
  // a bass-heavy song crowded the left with long bright streaks and left the
  // right side bare. The level is the bands averaged by how much of the width
  // each one holds (curtainBandShare, from the layout) — a root-mean-square
  // average, because a cord's length and light grow faster than its level, and
  // a plain average put noticeably less curtain in the room than the song used
  // to. This way a song puts about as much curtain in the room as before,
  // spread evenly instead of piled at its loud end. The cords' own random thresholds, lengths and depths
  // keep it natural. The band still decides how a cord MOVES (its sway and
  // pace, see cordSwayAmp and s.pitch), and its colour's place in the family,
  // so the spectrum is still there; it just no longer empties a side.
  let curtainBandShare = [0.28, 0.44, 0.28];
  function curtainCoverLevel(b, v, t){
    return Math.sqrt(curtainBandShare[0]*b*b + curtainBandShare[1]*v*v + curtainBandShare[2]*t*t);
  }
  // Where on the spectrum a cord hangs, as one number: 0 at the bass end, 0.5
  // in the voice, 1 at the treble end. Motion reads this. Loudness says how
  // MUCH a cord moves; pitch says HOW — a low note is a slow, heavy swing and a
  // high one is a quick, narrow quiver — so the two ends move differently even
  // in the moment their levels happen to match.
  function curtainPitch(bw){ return bw[1]*0.5 + bw[2]; }
  // ---- Curtains (theme 2): the light curtains carry the whole scene alone,
  // denser than the Waves pairing, colored per-track and shaped by the song's
  // mood over time rather than just the instant beat. ----
  // How far down the top edge a cord takes to reach full strength. The cords
  // used to begin at full brightness exactly on the viewport edge, which draws a
  // hard line across the top of the frame and tells you where the canvas stops.
  // Fading in over this distance means they arrive from somewhere above instead.
  const CURTAIN_TOP_FADE = 80;

  function buildCurtainScene(){
    curtainW = viewW;
    curtainLayoutSeams(viewW, viewH); // before anything below reads the band map
    // Reduced motion gets a thinner curtain — fewer things moving at once, which
    // is the request, without changing what the scene IS.
    const density = reduceMotion ? 30 : 17;
    const n = Math.max(reduceMotion ? 20 : 34, Math.floor(viewW/density));
    curtainStrands = [];
    curtainBlooms = []; // fresh flowers for a fresh layout
    for(let i=0;i<n;i++){
      // Depth: reuses the same FOCAL/(FOCAL+z) perspective the fireworks and
      // dolphins use elsewhere in this app. Cords aren't all on one flat
      // plane anymore — nearer ones (small z) read bigger, brighter, and
      // swing more; farther ones (large z) sit back, thinner, dimmer, calmer.
      const z = Math.random()*1100; // wide range — makes near vs. far genuinely dramatic
      const depthScale = FOCAL/(FOCAL+z);
      const x01 = (i + 0.15 + Math.random()*0.7)/n;
      curtainStrands.push({
        x01,
        // Which band this cord answers to — fixed by where it hangs (see
        // curtainBandWeights). lvl is its settled level this frame, kept on the
        // cord so a partner's sway can be read without recomputing it.
        bw: curtainBandWeights(x01), cov: 0,
        pitch: curtainPitch(curtainBandWeights(x01)),
        region: curtainBandWeights(x01)[0] >= 0.5 ? 0 : curtainBandWeights(x01)[2] >= 0.5 ? 2 : 1, // whose drip clock this cord is on
        // The cord's own sway clock. This used to be cordPhase*rate at draw
        // time, which is fine while rate is constant — but the band now varies
        // the rate, and a varying rate against a large shared phase is a phase
        // JUMP, not a tempo change. Integrated per frame instead (see the loop).
        ph: 0,
        phase: Math.random()*Math.PI*2,
        speed: 0.0005 + Math.random()*0.0008,
        len01: 0.34 + Math.random()*0.34,
        width: 1.0 + Math.random()*1.7,
        z, depthScale,
        depth01: z/1100,   // the same depth as a flat 0 (near) .. 1 (far) — the
                           // bulb movements below travel through it
        ci: i,
        litThreshold: Math.random(), // this strand "joins in" once mood energy passes it
        litSmooth: 0,                // eased toward its target every frame — no popping in/out
        // Colour story: a strand no longer owns an absolute hue. It keeps a fixed
        // OFFSET (its place in the family, ±MOOD_SPREAD) and reads the section's
        // current centre at draw time — so the whole curtain travels cool→warm
        // together as the song moves, while strands still differ from each other.
        // Ordered along the spectrum now rather than scattered: the bass end
        // sits toward the teal side of the current mood, the treble end toward
        // the violet side, the way a spectrum runs low to high — with a smaller
        // personal scatter on top so a region still varies within itself. The
        // family is exactly as wide as before (±MOOD_SPREAD); what changed is
        // that the colours are in an order, so the regions read even in a
        // still frame. Same palette, arranged.
        hueOffset: (curtainPitch(curtainBandWeights(x01)) - 0.5)*1.4*MOOD_SPREAD
                   + (Math.random()*2 - 1)*0.3*MOOD_SPREAD,
        // A small personal wander on top, so the curtain shimmers instead of
        // sitting flat — bounded (±12°) so nobody wanders out of the family.
        hueSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.00012 + Math.random()*0.00028),
        huePhase: Math.random()*Math.PI*2,
        sat: 0.72 + Math.random()*0.28,
        light: 0.48 + Math.random()*0.16,
        // Some cords hang straight and still; most sway — a curtain isn't
        // uniform, some threads catch the air more than others. (Fewer of them
        // hang dead than used to: at 30% there were enough motionless cords to
        // make the whole curtain look becalmed.)
        style: Math.random() < 0.18 ? 'straight' : 'sway',
        // Every cord used to ease into the light at exactly 0.02 per frame and
        // sway off one shared phase clock, so the whole curtain breathed as one
        // object — the mechanical uniformity. Each now has its own settling rate
        // (some cords are quicker to answer than others) and its own slow drift
        // phase, so they arrive and move independently.
        easeRate: 0.011 + Math.random()*0.019,
        // Reaching. A cord doesn't simply exist any more — it comes DOWN into
        // the frame, tip leading, and draws back up when the song lets it go.
        // Its own rate, like everything else here, so the curtain descends
        // raggedly rather than as one falling sheet.
        grow: 0,
        growRate: 0.007 + Math.random()*0.011,
        // A second, much slower sine under the main sway with its own phase and
        // period — a long lean that takes ten to twenty seconds. It's what stops
        // the sway from reading as a metronome.
        driftPhase: Math.random()*Math.PI*2,
        driftSpeed: 0.00007 + Math.random()*0.00011,
        driftAmp: (0.35 + Math.random()*0.5) * (1.4 - curtainPitch(curtainBandWeights(x01))*0.8), // the low end leans furthest
        // How many ripples run down the cord as it sways. A bass cord bends as
        // one long curve; a treble cord carries a couple of waves along it.
        wiggle: 2.4 + curtainPitch(curtainBandWeights(x01))*2.2,
        // Depth as a single 0..1 "how far back is this" number: 0 is right in
        // front of you, 1 is as far back as this curtain goes. Everything that
        // should soften with distance reads this one value.
        soft: clamp01((1 - depthScale)/0.72),
        // Reach: while the singer holds a note, two neighbouring cords lean
        // toward each other, touch, hold, and part. reachTo is which cord this
        // one is leaning at — a pair sets it on BOTH of them, pointing at each
        // other, which is what makes it a meeting rather than one cord nudging
        // an indifferent neighbour.
        reaching: false, reachUntil: 0, reachSmooth: 0, reachTo: -1,
      });
    }
    // A night sky behind the cords instead of flat black. Most of the stars take
    // the section's own colour at full chroma, and every one sits in a small halo
    // of that colour (the glow field's sprites — see drawCurtainSky), so the sky
    // is pricked with coloured light; a few stay plain white for sparkle.
    curtainStars = [];
    for(let i=0;i<90;i++){
      const tinted = Math.random() < 0.7 ? (Math.random()*2 - 1)*MOOD_SPREAD : null; // hue offset within the section's family
      curtainStars.push({
        x01: Math.random(), y01: Math.random()*0.85,
        r: 0.4 + Math.random()*1.1,
        phase: Math.random()*Math.PI*2,
        speed: 0.3 + Math.random()*0.9,
        tinted,
        tint: glowTintForOffset(tinted == null ? 0 : tinted),   // which baked glow colour its halo uses
      });
    }
    // Dust drifting slowly up from beneath the cords — a pale mint-teal, and
    // deliberately its own fixed color rather than the track palette, so it
    // reads as a separate, quiet layer under the vivid strands above it. (It
    // used to be gold; gold is the one thing this scene no longer owns.)
    curtainDust = [];
    for(let i=0;i<50;i++){
      curtainDust.push({
        x01: Math.random(), y01: 0.55 + Math.random()*0.65,
        rise: 0.00035 + Math.random()*0.0006, // per-frame drift, not real time — matches everything else here
        swayAmp: 3 + Math.random()*6,
        swaySpeed: 0.0003 + Math.random()*0.0006,
        phase: Math.random()*Math.PI*2,
        twinklePhase: Math.random()*Math.PI*2,
        twinkleSpeed: 0.4 + Math.random()*0.8,
        size: 0.8 + Math.random()*1.6,
      });
    }
    // The far curtain: many more cords than the near one, because distance
    // packs them together — and each one a fraction of the size.
    curtainFar = [];
    const fn = reduceMotion ? Math.max(40, Math.floor(viewW/16))
                            : Math.max(70, Math.floor(viewW/9));
    for(let i=0;i<fn;i++){
      const fx = Math.random();
      const fpitch = curtainPitch(curtainBandWeights(fx));
      curtainFar.push({
        x01: fx,
        bw: curtainBandWeights(fx),   // the back wall reads the same spectrum as the front
        len01: 0.10 + Math.random()*0.17,
        width: 0.4 + Math.random()*0.6,
        phase: Math.random()*Math.PI*2,
        // Slower than anything in front of them. Distance flattens motion too:
        // a far cord covering the same angle takes longer to do it.
        // Pitch shapes these the way it does the near cords (slow and wide at
        // the bass end, quick and narrow at the treble end) — baked here rather
        // than applied per frame, because these run off the shared clock and a
        // rate that changes against it is a jump, not a tempo.
        speed: (0.00022 + Math.random()*0.00038) * (0.6 + fpitch*1.4),
        wide: 1.35 - fpitch*0.8,
        depthScale: 0.16 + Math.random()*0.16,
        hueOffset: (fpitch - 0.5)*1.4*MOOD_SPREAD + (Math.random()*2 - 1)*0.3*MOOD_SPREAD, // ordered like the near cords
        dim: 0.35 + Math.random()*0.55,
      });
    }
    curtainDrips.length = 0; curtainPools.length = 0;   // a new track starts dry
    buildCurtainSmoke();
    buildCurtainGlowField();
    // Each band's share of the width, for the even coverage level above.
    const share = [0, 0, 0];
    for(const st of curtainStrands){ share[0] += st.bw[0]; share[1] += st.bw[1]; share[2] += st.bw[2]; }
    curtainBandShare = share.map(v => v/curtainStrands.length);
  }
  // A magic blossom: a small flower that quietly opens along a cord and
  // dissolves a few seconds later. Ease-out grow, a held bloom, then a fade
  // where the petals drift a touch further open — like light dust letting go,
  // not a pop. Returns false once its lifespan is over so the caller can cull
  // it (curtainBlooms stays capped — see the spawn site below).
  function drawCurtainBloom(b, now){
    const growDur = 1400, holdDur = 900, fadeDur = 1800;
    const age = Math.max(0, now - b.born);   // a clock handed a stale timestamp can't open a petal with a negative radius (ellipse() throws)
    if(age > growDur + holdDur + fadeDur) return false;
    let grow, alpha;
    if(age < growDur){
      const t = age/growDur;
      grow = Math.sin(t*Math.PI/2); // ease-out opening
      alpha = t;
    } else if(age < growDur + holdDur){
      grow = 1; alpha = 1;
    } else {
      const t = (age - growDur - holdDur)/fadeDur;
      grow = 1 + t*0.35; // petals drift a little further open as they dissolve
      alpha = 1 - t;
    }
    // The petals are the cord's hue at full chroma — a flower of coloured light,
    // not a pastel — and the whole bloom sits in a halo of the same colour (one
    // of the glow field's baked sprites, so nothing is built here).
    const [r,g,bl] = hslToRgb(b.hue, 1, 0.52);
    const len = b.size*grow;
    const ti = glowTintForHue(b.hue);
    if(ti >= 0){
      const hr = len*1.9;
      ctx.globalAlpha = alpha;
      ctx.drawImage(curtainGlowSprites[ti], b.x-hr, b.y-hr, hr*2, hr*2);
      ctx.globalAlpha = 1;
    }
    for(let i=0;i<b.petals;i++){
      const a = (Math.PI*2*i)/b.petals + b.rot + now*0.00006; // petals turn very slowly, like real flowers following light
      const cx = b.x + Math.cos(a)*len*0.42, cy = b.y + Math.sin(a)*len*0.42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, len*0.34, len*0.15, a, 0, Math.PI*2);
      ctx.fillStyle = 'rgba('+r+','+g+','+bl+','+(alpha*0.85).toFixed(3)+')';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(b.x, b.y, len*0.2 + 1.4, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,'+(alpha*0.9).toFixed(3)+')';
    ctx.fill();
    return true;
  }

  // One Curtains colour for the AIR: the story's hue (curtainHsl, with its
  // edge folding, so the walk is the same one the cords take) at the haze's
  // chroma (HAZE_CHROMA — it was full chroma until the room got too neon; the
  // haze budget is what now keeps stacked light from going grey-white) and the
  // given lightness. The story's own depth and dusting are for the
  // cords; the light in the air around them is pure colour, which is what keeps
  // the room vivid instead of hazy — a pure hue stacked on itself with 'lighter'
  // stays that hue, while a pastel stacked on itself turns grey-white.
  function curtainPure(offset, light){ return hslToRgb(curtainHsl(offset, 1, 0.5)[0], HAZE_CHROMA, light); }
  // Which of the baked glow tints (ensureGlowSprites) sits nearest an offset
  // from the mood's centre, or nearest an absolute hue — for the stars and the
  // blooms, which borrow the field's sprites for their halos.
  function glowTintForOffset(off){
    return Math.max(0, Math.min(GLOW_TINTS - 1, Math.round((off/(2*MOOD_SPREAD) + 0.5)*(GLOW_TINTS - 1))));
  }
  function glowTintForHue(hue){
    if(typeof curtainGlowSpriteKey !== 'number') return -1;   // a theme set (Waves) has no place on the mood's spread
    return glowTintForOffset(((hue - curtainGlowSpriteKey + 540) % 360) - 180);
  }

  // The sky behind the cords: a deep, saturated wash of the section's colour
  // that fills as the section does (moodEnergy, chorusness), plus the stars —
  // drawn first so everything else (cords, tip sparkles, blooms) layers on top
  // of it, never competing with them.
  function drawCurtainSky(now){
    const w = viewW, h = viewH;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // A picture or the painted sky brings its own light: only a breath of colour
    // over those. The bare room is lit properly — a verse sits in deep emerald,
    // a chorus in deep violet, and the difference is meant to be seen.
    const pic = backdropShowing(room()) || room() === 'Nebula';
    const skyA = pic ? 0.05 + moodEnergy*0.05 : 0.14 + moodEnergy*0.16 + chorusness*0.08;
    // Full chroma, kept dark: the wash is the colour the room is lit with, never
    // a grey lift, and it stays well under the lights that hang in it.
    const [pr,pg,pb] = curtainPure(0, 0.42);
    const g = ctx.createRadialGradient(w*0.5, h*0.4, 0, w*0.5, h*0.4, Math.max(w,h)*0.8);
    g.addColorStop(0, 'rgba('+pr+','+pg+','+pb+','+skyA.toFixed(3)+')');
    g.addColorStop(0.55, 'rgba('+pr+','+pg+','+pb+','+(skyA*0.45).toFixed(3)+')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);
    // Over a picture, or the painted sky, these stars stay out of it — those
    // skies have their own, and white dots over a nebula read as a mistake.
    if(!pic){
      ensureGlowSprites(false);   // the halos are the glow field's own sprites: nothing new is baked for the stars
      const spr = curtainGlowSprites, tints = spr.length;
      const px = parX(1.2), py = parY(1.2);   // the farthest thing in the room
      for(const st of curtainStars){
        const tw = 0.3 + 0.7*Math.abs(Math.sin(now*0.001*st.speed + st.phase));
        const x = st.x01*w + px, y = st.y01*h + py;
        // A halo in the section's colour under every star (additive, so it
        // glows), then the star itself: coloured at full chroma, or plain white.
        if(tints){
          const hr = st.r*8;
          ctx.globalAlpha = tw*0.65;
          ctx.drawImage(spr[st.tint % tints], x-hr, y-hr, hr*2, hr*2);
          ctx.globalAlpha = 1;
        }
        let color = '255,255,255';
        if(st.tinted != null){
          const [r,g2,b2] = curtainPure(st.tinted, 0.66);
          color = r+','+g2+','+b2;
        }
        ctx.fillStyle = 'rgba('+color+','+(tw*0.95).toFixed(3)+')';
        ctx.beginPath();
        ctx.arc(x, y, st.r, 0, Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Dust beneath the cords: slow rising motes, electric mint and its own color,
  // giving the space under the strands some quiet depth. Each is a hot core in
  // a soft mint halo (one sprite, baked once). Ties gently to moodEnergy (a
  // fuller section shows a touch more/brighter) but never pops with a beat —
  // same "verse vs chorus" language as the rest of this theme.
  let curtainDustSprite = null;
  function drawCurtainDust(now){
    const w = viewW, h = viewH;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const moodBoost = 0.7 + moodEnergy*0.7;
    const spr = curtainDustSprite || (curtainDustSprite = makeGlowSprite(60, 255, 190));
    for(const d of curtainDust){
      d.y01 -= d.rise;
      if(d.y01 < -0.05){ d.y01 = 1.0 + Math.random()*0.1; d.x01 = Math.random(); } // recycle at the bottom
      const x = d.x01*w + Math.sin(now*d.swaySpeed + d.phase)*d.swayAmp;
      const y = d.y01*h;
      const twinkle = 0.35 + 0.65*Math.abs(Math.sin(now*0.001*d.twinkleSpeed + d.twinklePhase));
      const a = Math.min(0.9, (0.18 + twinkle*0.4)*moodBoost);
      const hr = d.size*4;
      ctx.globalAlpha = a*0.6;
      ctx.drawImage(spr, x-hr, y-hr, hr*2, hr*2);   // the halo...
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(190,255,230,'+a.toFixed(3)+')';   // ...and the core
      ctx.beginPath();
      ctx.arc(x, y, d.size, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- The glow field: a deep scatter of soft lights hanging behind the cords,
  // the whole mass turning together as one slow body — like looking into a room
  // that goes back further than you thought, full of distant lamps, and the room
  // itself is drifting. It reads the same colour story as everything else here
  // (curtainHsl), so it sits in emerald through a quiet verse and turns violet
  // as a chorus lands, alongside the strands rather than against them.
  //
  // Every light is the SAME pre-rendered sprite, tinted by picking one of a small
  // set of coloured copies. The set is re-baked only once the mood has actually
  // travelled a few degrees — never per frame. That's what keeps a few hundred
  // glows cheap (one drawImage each) instead of a few hundred per-frame
  // createRadialGradient calls.
  let curtainGlow = [];
  const GLOW_TINTS = 10;          // colour steps sampled across the mood's own spread
  const GLOW_BRIGHTNESS = 0.40;   // ← the master dimmer for this whole layer
  let curtainGlowSprites = [];
  // What the current sprite set was baked from: the mood centre in Curtains, or
  // the palette itself in Waves. The set is only re-baked when this key changes.
  let curtainGlowSpriteKey = null;

  function buildCurtainGlowField(){
    // Density follows the canvas area, so a big screen fills out and a small one
    // doesn't choke. The look is "many", not a fixed count.
    const n = Math.max(220, Math.min(420, Math.round(viewW*viewH/4200)));
    curtainGlow = [];
    for(let i=0;i<n;i++){
      curtainGlow.push({
        // Polar placement: ONE shared angle advances every frame (see below), so
        // the whole scatter turns as a body instead of each light wandering off
        // alone. sqrt spreads them evenly across the disc rather than clumping
        // them in the middle.
        ang: Math.random()*Math.PI*2,
        rad: Math.sqrt(Math.random())*0.95,
        depth: Math.random(),   // 0 = far and faint, 1 = near, bigger and brighter
        // Mostly pinpoints with the occasional soft orb — the curve does the
        // sorting, so the big ones never need placing by hand.
        size: 1.6 + Math.pow(Math.random(), 2.6)*24,
        tint: Math.floor(Math.random()*GLOW_TINTS),
        twPhase: Math.random()*Math.PI*2,
        twSpeed: 0.00012 + Math.random()*0.00042, // each light breathes at its own unhurried rate
      });
    }
    curtainGlowSpriteKey = null; // a new track opens on a neutral mood — bake to match
  }

  // (One light, baked once, is the page's glow sprite, lent as a tool: makeGlowSprite, in sound_studio.html.)

  // Two palettes, because the two scenes speak different languages. Curtains has
  // the colour story, so the field samples across the same ±MOOD_SPREAD family
  // the strands use and travels cool→warm with them. Waves has no colour story —
  // it paints from the Color Mood swatches — so there the field simply borrows
  // those same theme colours and stays recognisably part of that scene.
  function ensureGlowSprites(useTheme){
    if(useTheme){
      const key = 'theme:' + currentTheme.join(',');
      if(curtainGlowSpriteKey === key) return;
      const had = curtainGlowSprites || [];
      curtainGlowSprites = currentTheme.map((hex, i) => makeGlowSprite(...hexRGB(hex), had[i]));   // painted over, not replaced (see spriteCanvas)
      curtainGlowSpriteKey = key;
      return;
    }
    // Re-bake only once the colour story has genuinely moved. The shortest
    // cool→warm crossing takes a couple of seconds, so this is a handful of
    // rebuilds per section change — not per frame.
    const centre = curtainHsl(0, 1, 0.5)[0];
    if(typeof curtainGlowSpriteKey === 'number' &&
       Math.abs(((centre - curtainGlowSpriteKey + 540) % 360) - 180) <= 5) return;
    const had = curtainGlowSprites || [];
    curtainGlowSprites = [];
    for(let i=0;i<GLOW_TINTS;i++){
      // The air's colour (see curtainPure). Each tint is painted over the canvas
      // its place already has (see spriteCanvas).
      curtainGlowSprites.push(makeGlowSprite(...curtainPure((i/(GLOW_TINTS-1) - 0.5)*2*MOOD_SPREAD, 0.5), had[i]));
    }
    curtainGlowSpriteKey = centre;
  }

  function drawCurtainGlow(now, vSteady, tSteady, useTheme){
    if(!curtainGlow.length) return;
    now = fxGlowClock(now);   // Nostalgic slows this field's breathing a little (see the mood effects)
    const w = viewW, h = viewH;
    ensureGlowSprites(useTheme);
    const tints = curtainGlowSprites.length; // a theme carries fewer colours than the mood family
    // One shared angle for the entire field: a full, unhurried turn about every
    // three and a half minutes. Driven by `now` rather than counted per frame, so
    // the drift runs at the same speed on a 60Hz laptop and a 120Hz display.
    const spin = now*0.00003;
    const cx = w*0.5 + parX(0.45), cy = h*0.46 + parY(0.45);   // the field sits behind the cords: a little parallax
    // The disc is wider than the screen and squashed vertically — you're looking
    // across a field at a slant, and its edge never rotates into view.
    const reach = Math.hypot(w,h);
    const rx = reach*0.60, ry = reach*0.46;
    // The field answers the SETTLED voice and the section's own mood. Bass is
    // deliberately absent here: the field is the room's mood, not its spectrum —
    // the cords carry that — and nothing in this scene is allowed to snap on a
    // kick.
    // A chorus lifts it a good deal further than it used to: the room should
    // visibly fill with light when the song does, not just tint.
    const lift = 0.5 + vSteady*0.6 + moodEnergy*0.6 + chorusness*0.5 + sectionSurge*0.3;
    const twAmp = 0.30 + tSteady*0.22; // treble widens each light's breath a little
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for(const p of curtainGlow){
      const a = p.ang + spin;
      const x = cx + Math.cos(a)*p.rad*rx;
      const y = cy + Math.sin(a)*p.rad*ry;
      const near = 0.35 + 0.65*p.depth;
      const r = p.size*near*(1 + vSteady*0.12); // a barely-there swell toward a voice
      if(x < -r*2 || x > w+r*2 || y < -r*2 || y > h+r*2) continue; // off-frame, skip the draw
      const tw = (1 - twAmp) + twAmp*Math.sin(now*p.twSpeed + p.twPhase);
      ctx.globalAlpha = Math.min(0.85, GLOW_BRIGHTNESS*cmood.glow*tw*near*lift*(useTheme ? 1 : haze.trim()));   // (Waves borrows this field and has no haze to budget)
      ctx.drawImage(curtainGlowSprites[p.tint % tints], x-r, y-r, r*2, r*2);
    }
    ctx.restore();
  }

  // A cord's horizontal offset at fraction t (0=anchor, 1=tip) of its length.
  // Straight cords never move; swaying ones use the original sine drift. Same
  // call site for both so the tip position (sparkle/reach/blooms) always
  // matches whatever's actually drawn.
  // ---- The curtain's own clocks ------------------------------------------
  // THIS is the long-standing glitch, and it was never about the audio cutting
  // out — it was about time. Every one of these motions used to be written as
  // `sin(now * rate * speedMul)`, reading the ABSOLUTE clock. That looks right
  // until the rate changes: the BPM read re-rounds (it does that on almost every
  // kick — 119, 121, 120…), speedMul shifts by a per cent or two, and because it
  // multiplies a number as large as `now`, the whole sine argument leaps. At two
  // minutes into a song a 2 BPM wobble moves the cords a couple of radians —
  // they snap sideways and settle, snap and settle, faster the longer the track
  // runs. When a song cuts, stalls, or a new one loads, the BPM drops to zero and
  // back and they teleport outright. That is the "strings going back and forth
  // trying to keep up".
  //
  // The cure is to stop asking the wall clock where we are. These accumulators
  // advance by the FRAME's own delta times the current rate, so changing the rate
  // changes where we go NEXT and never where we already are. Position is
  // continuous by construction; a BPM correction becomes a slight gliding
  // change of pace, which is what it always should have looked like.
  let cordPhase = 0;       // drives the sway of the cords
  let bulbBeatPhase = 0;   // 1.0 per beat
  let bulbBarPhase = 0;    // 1.0 per bar
  function advanceCurtainClocks(dt, speedMul, beatMs, barStretch){
    cordPhase     += dt * speedMul;
    bulbBeatPhase += dt / beatMs;
    bulbBarPhase  += dt / (beatMs*4*barStretch);
  }

  // One cord's polyline, reused every strand every frame — 19 points as flat
  // x,y pairs. Allocated once so the draw loop never makes garbage.
  const curtainPts = new Float64Array(64);

  // One cord, stroked with its top edge faded in. Everything below the fade is a
  // single path; only the short top stretch is broken into steps, each brighter
  // than the one above it. A linear gradient would read more tidily, but this
  // runs per strand per pass every frame and building a canvas gradient in that
  // loop is precisely the trap the rest of this file avoids.
  function strokeCord(pts, segs, rgb, alpha, len){
    const fade = Math.min(CURTAIN_TOP_FADE, len*0.55); // a short cord fades over its own top, never past its tip
    let j = 0;
    while(j < segs && pts[j*2+1] < fade){
      // Alpha from the segment's own midpoint depth, squared so it comes in
      // gently rather than ramping straight off the edge.
      const k = clamp01(((pts[j*2+1] + pts[j*2+3])*0.5)/fade);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha*k*k).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(pts[j*2], pts[j*2+1]);
      ctx.lineTo(pts[j*2+2], pts[j*2+3]);
      ctx.stroke();
      j++;
    }
    if(j >= segs) return;
    ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(pts[j*2], pts[j*2+1]);
    for(let i=j+1; i<=segs; i++) ctx.lineTo(pts[i*2], pts[i*2+1]);
    ctx.stroke();
  }

  function cordSway(s, t, swayAmp){
    if(s.style === 'straight') return 0;
    // Distance slows things down as well as shrinking them — a far cord covering
    // the same arc as a near one in the same time is the single clearest tell
    // that they're painted on one flat plane. Far cords now run at about half
    // rate, which is what actually separates the layers in motion.
    // s.ph is advanced in the draw loop, at a rate that already carries the
    // depth slowdown and the cord's band — see there.
    const main = Math.sin(s.ph + s.phase + t*s.wiggle);
    // The long lean underneath, on its own clock and its own phase.
    const drift = Math.sin(cordPhase*s.driftSpeed + s.driftPhase)*s.driftAmp;
    return (main + drift)*swayAmp*t;
  }
  // How far a cord's tip travels this frame — see the draw loop for why each
  // term is there. A function so a cord leaning toward a partner can place the
  // partner's tip with the PARTNER's swing, not its own.
  function cordSwayAmp(s, calm, hold, closing){
    return (13 + s.cov*30) * (1.35 - s.pitch*0.8) * s.depthScale * (1 + calm*0.9)
           * (1 - hold*0.3)      // a held note stills them — but doesn't freeze them
           * (1 - closing*0.45); // and the song's ending lets them settle
  }

  // ---- The consciousness smoke ---------------------------------------------
  // Coloured smoke, like consciousness moving through the room. It was here
  // first, spent a while replaced by clouds, and is back: the wash it got blamed
  // for turned out to be the film pass that used to sit over the top of it.
  //
  // What it did get wrong the first time is fixed rather than hidden. Every puff
  // was reborn below the bottom edge and died before it had risen, so the whole
  // pool lay along the floor as one band, and a loud passage turned that band
  // into a wall. Now it does what it was always meant to: it gathers low, where
  // it always lived, and RISES — thick near the floor, thinning as it climbs up
  // among the cords, gone before it reaches the top of the room, so the dark up
  // there stays dark. A wisp forms in place, in whichever stretch has the least
  // smoke in it, and the song's say over its brightness has a soft ceiling, so a
  // chorus fills the smoke out without ever stacking it to white.
  //
  // And it is smoke now, not a round bloom. Each wisp is a baked shape — a body
  // that curls, with a tendril or two coming off it — that turns slowly and rides
  // one slow current shared by the whole room. The current is the curl of a
  // stream function, which is what makes it swirl without ever herding the smoke
  // into a pile. Everything is in seconds, not frames, so it moves the same on a
  // 120 Hz screen as on a 60 Hz one.
  //
  // Still additive: coloured light that blooms WITH the cords rather than a veil
  // over them. It is painted at FULL chroma (curtainPure) — a pure hue stacked
  // on itself stays that hue, so the pool can be bright without turning grey —
  // and the shapes are cut with more air in them (bakeWisp), so a wisp reads as
  // a body of coloured light with dark around it, not a wash. A wisp is one
  // drawImage a frame.
  const SMOKE_BRIGHTNESS = 0.17;  // ← master dimmer for the consciousness smoke
  const SMOKE_SPRITE = 384;       // px. A wisp is drawn at up to three or four times this size, so nothing in it may be finer than a few texels (see bakeWisp).
  const SMOKE_MAX_R = 0.36;       // of min(w,h): a wisp stops spreading here, which is what bounds how far a shape is ever stretched
  const SMOKE_REACH = 1.35;       // a wisp is drawn this much wider than the round bloom it replaced: it is mostly air
  const SMOKE_GAIN = 0.9;         // ...and its strength is trimmed by this, to land where the round blooms did (the shapes now use the whole alpha range). Tune SMOKE_BRIGHTNESS, not these.
  let smokeShapes = [];           // a handful of baked wisp shapes, white on transparent
  const SMOKE_SHAPES = 7;         // ...this many
  let smokeClock = 0;             // seconds — the clock the current runs on
  let smokeStir = null;           // the pointer's last pass through the smoke (see the listener below)

  // One wisp, white on transparent, made the way smoke is: turbulence. A field
  // of soft noise is pushed around by a second field of the same noise (a domain
  // warp), which is what folds it into filaments and leaves holes in it, and the
  // result is cut off below a threshold so most of the sprite is empty air. It
  // is sampled tighter along one axis than the other, so the filaments run
  // roughly one way, like smoke that has been travelling. A soft round falloff
  // brings every edge to nothing well inside the sprite.
  //
  // A wisp is stretched to several times its baked size on screen, and
  // stretching shows every texel of anything sharp. Two things did, one after
  // the other. The first version, baked small with detail down to single texels
  // and a hard threshold, had squares stepping along its edges. Smoothing that
  // left a quieter version of the same thing: a canvas keeps only 256 levels of
  // alpha, so a soft gradient is really a stack of flat terraces, each terrace's
  // edge runs along the texel grid, and on a big bright wisp those edges showed
  // as faint staircases in the smoke's outskirts.
  //
  // So: nothing here is fine (three octaves of noise, the smallest feature a
  // dozen texels across, each octave turned against the last so the lattice
  // never lines up with itself; a gentle threshold; blurred twice). The shape
  // uses the whole alpha range, so the terraces are as shallow as they can be.
  // And it is rounded to those 256 levels with a little noise rather than
  // exactly — dither — so a terrace has no edge to follow the grid: one level
  // melts into the next. The noise is far too small to see as grain.
  function bakeWisp(){
    const S = SMOKE_SPRITE, H = S >> 1, N = 16;
    const lat = new Float32Array(N*N);
    for(let i=0;i<lat.length;i++) lat[i] = Math.random();
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y);
      let fx = x - xi, fy = y - yi;
      fx = fx*fx*fx*(fx*(fx*6 - 15) + 10); fy = fy*fy*fy*(fy*(fy*6 - 15) + 10);   // quintic: no creases at the cell edges
      const x0 = ((xi % N) + N) % N, y0 = ((yi % N) + N) % N, x1 = (x0 + 1) % N, y1 = (y0 + 1) % N;
      const a = lat[y0*N + x0], b = lat[y0*N + x1], c = lat[y1*N + x0], d = lat[y1*N + x1];
      return a + (b - a)*fx + (c - a)*fy + (a - b - c + d)*fx*fy;
    };
    // Three octaves, each rotated ~37 degrees from the last (0.8, 0.6 is a 3-4-5 turn).
    const fbm = (x, y) => {
      let v = noise(x, y)*0.57;
      let x2 = (x*0.8 - y*0.6)*2 + 3.1, y2 = (x*0.6 + y*0.8)*2 + 1.7;
      v += noise(x2, y2)*0.29;
      const x3 = (x2*0.8 - y2*0.6)*2 + 7.3, y3 = (x2*0.6 + y2*0.8)*2 + 5.9;
      return v + noise(x3, y3)*0.14;
    };
    // Two passes of a small box blur, across then down: together close to a
    // gaussian a few texels wide.
    const blur = (src, n, R) => {
      const tmp = new Float32Array(n*n), win = R*2 + 1;
      for(let pass=0;pass<2;pass++){
        for(let y=0;y<n;y++){
          let sum = 0;
          for(let k=-R;k<=R;k++) sum += src[y*n + Math.min(n - 1, Math.max(0, k))];
          for(let x=0;x<n;x++){
            tmp[y*n + x] = sum/win;
            sum += src[y*n + Math.min(n - 1, x + R + 1)] - src[y*n + Math.max(0, x - R)];
          }
        }
        for(let x=0;x<n;x++){
          let sum = 0;
          for(let k=-R;k<=R;k++) sum += tmp[Math.min(n - 1, Math.max(0, k))*n + x];
          for(let y=0;y<n;y++){
            src[y*n + x] = sum/win;
            sum += tmp[Math.min(n - 1, y + R + 1)*n + x] - tmp[Math.max(0, y - R)*n + x];
          }
        }
      }
    };
    // The turbulence, at half size: it has no detail that needs more, and it is
    // the expensive part.
    const grain = 1.5 + Math.random()*0.5;                   // how much tighter across the filaments than along them
    const lo = new Float32Array(H*H);
    for(let y=0;y<H;y++){
      for(let x=0;x<H;x++){
        const u = (x/(H - 1) - 0.5)*2, v = (y/(H - 1) - 0.5)*2;
        const qx = fbm(u*1.0 + 4.0, v*1.0 + 4.0), qy = fbm(u*1.0 + 9.2, v*1.0 + 6.3);
        const n = fbm(u*0.85 + qx*2.0 + 8, v*0.85*grain + qy*2.0 + 8);
        const d = Math.sqrt(u*u + v*v);
        let fall = clamp01((1 - d)/0.72); fall = fall*fall*(3 - 2*fall);
        let a = clamp01((n - 0.45)*2.7); a = a*a*(3 - 2*a);   // cut a little higher than it was: more air between the filaments, more contrast in the smoke
        lo[y*H + x] = a*fall;
      }
    }
    blur(lo, H, 2);
    // ...then enlarged to full size (bilinear), and blurred again there, which
    // rounds off the creases enlarging leaves.
    const al = new Float32Array(S*S);
    let peak = 0;
    for(let y=0;y<S;y++){
      const sy = Math.max(0, Math.min(H - 1.001, (y + 0.5)/2 - 0.5)), y0 = Math.floor(sy), fy = sy - y0;
      for(let x=0;x<S;x++){
        const sx = Math.max(0, Math.min(H - 1.001, (x + 0.5)/2 - 0.5)), x0 = Math.floor(sx), fx = sx - x0;
        const i = y0*H + x0;
        al[y*S + x] = (lo[i]*(1 - fx) + lo[i + 1]*fx)*(1 - fy) + (lo[i + H]*(1 - fx) + lo[i + H + 1]*fx)*fy;
      }
    }
    blur(al, S, 2);
    for(let i=0;i<al.length;i++) if(al[i] > peak) peak = al[i];
    const gain = peak > 0 ? 1/peak : 0;                      // the whole alpha range, whatever this shape's own peak was
    const c = doc.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const img = g.createImageData(S, S), px = img.data;
    for(let i=0;i<al.length;i++){
      const v = al[i]*gain*255;
      px[i*4] = px[i*4+1] = px[i*4+2] = 255;
      // Dither: triangular noise one level wide either side. Nothing where the
      // shape is empty, so the air around a wisp stays exactly clear.
      px[i*4+3] = v < 0.02 ? 0 : Math.max(0, Math.min(255, Math.round(v + Math.random() - Math.random())));
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  // (Re)start a wisp, in place. It takes the best of a few candidate spots — the
  // one farthest from the smoke already in the room — which is all it takes to
  // keep the pool from bunching up or settling into a band.
  function seedWisp(p, seed){
    let bx = 0.5, by = 0.5, best = -1;
    for(let k=0;k<5;k++){
      const x = Math.random(), y = 1.08 - 0.7*Math.pow(Math.random(), 1.6);   // mostly low; a few start part-way up
      let d = 1e9;
      for(const o of curtainSmoke){
        if(o === p) continue;
        const dx = o.x - x, dy = o.y - y;
        d = Math.min(d, dx*dx + dy*dy);
      }
      if(d > best){ best = d; bx = x; by = y; }
    }
    const dir = Math.random()*Math.PI*2;
    const drift = 0.003 + Math.random()*0.005;       // its own slow glide, in screens per second
    p.x = bx; p.y = by;
    p.vx = Math.cos(dir)*drift;
    p.vy = Math.sin(dir)*drift - (0.014 + Math.random()*0.02);   // and it rises: a quarter to half the room in a lifetime
    p.px = 0; p.py = 0;                              // what the pointer has pushed into it
    p.rot = Math.random()*Math.PI*2;
    p.spin = (Math.random()*2 - 1)*0.035;            // radians a second: a full turn takes minutes
    p.r = 0.14 + Math.random()*0.18;                 // of min(w,h) — big and soft
    p.grow = 0.004 + Math.random()*0.006;            // spreads a little as it ages
    p.stretch = 0.8 + Math.random()*0.45;            // no two the same proportions
    p.max = 10 + Math.random()*9;                    // seconds of life — long and unhurried
    p.life = seed ? Math.random()*p.max : 0;
    // Colour story: its own scatter only. The spectrum's order is added where
    // it's drawn, because a wisp drifts across regions during its life.
    p.hueOffset = (Math.random()*2 - 1)*0.3*MOOD_SPREAD;
    p.hueDir = Math.random() < 0.5 ? -1 : 1;
    p.hueSpeed = 0.00016 + Math.random()*0.00034;    // gentle wander within the family
    p.born = 0.5 + Math.random()*0.4;
    p.riseResp = 0.4 + Math.random()*0.9;            // how strongly this wisp lifts + brightens toward a voice
    p.shape = Math.floor(Math.random()*smokeShapes.length);
    return p;
  }

  // The shapes are baked once and kept: they cost a moment each to make, and a
  // new song needs new smoke, not new shapes of smoke. Baking all seven at once
  // was a half-second freeze the first time the Curtains opened, so they are
  // baked one at a time in idle moments from the page's start; whoever needs
  // them sooner bakes only what it must (the smoke can start on one shape —
  // each wisp takes a new one as it is reborn).
  function smokeShapesNow(n){
    while(smokeShapes.length < n) smokeShapes.push(bakeWisp());
  }
  function bakeSmokeShapesIdle(){
    if(smokeShapes.length >= SMOKE_SHAPES) return;
    whenIdle(()=>{ smokeShapesNow(smokeShapes.length + 1); bakeSmokeShapesIdle(); });
  }
  function buildCurtainSmoke(){
    smokeShapesNow(1);
    bakeSmokeShapesIdle();
    const n = Math.round((reduceMotion ? 26 : 46)*(SMALL_SCREEN ? SMOKE_PHONE_THIN : 1));
    curtainSmoke = [];
    for(let i=0;i<n;i++) curtainSmoke.push(seedWisp({}, true));
  }

  // The coloured copies are shared: wisps of the same shape and nearly the same
  // colour use one canvas. (Each wisp used to keep its own 384px copy, recoloured
  // as its hue wandered: forty-six of them, 27 MB, many repainted every frame.)
  // The colour is kept to 32 steps a channel, and the copies at half the
  // shape's size: on the half-resolution soft layer a wisp is rarely drawn
  // larger than that, and smoke has nothing fine in it to lose.
  const SMOKE_TINT_PX = SMOKE_SPRITE >> 1;
  const SMOKE_TINT_MAX = 48;          // copies kept, the least recently used given back first
  const smokeTints = new Map();
  function smokeTint(shape, R, G, B){
    const key = shape + ':' + (R >> 3) + ',' + (G >> 3) + ',' + (B >> 3);
    let cv = smokeTints.get(key);
    if(cv){ smokeTints.delete(key); smokeTints.set(key, cv); return cv; }   // to the back of the queue: just used
    if(smokeTints.size >= SMOKE_TINT_MAX){
      const oldest = smokeTints.keys().next().value;
      cv = smokeTints.get(oldest);
      smokeTints.delete(oldest);
    }else{
      cv = doc.createElement('canvas');
      cv.width = cv.height = SMOKE_TINT_PX;
    }
    const g = cv.getContext('2d');
    g.globalCompositeOperation = 'copy';
    g.drawImage(smokeShapes[shape], 0, 0, SMOKE_TINT_PX, SMOKE_TINT_PX);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = 'rgb(' + (R & ~7) + ',' + (G & ~7) + ',' + (B & ~7) + ')';
    g.fillRect(0, 0, SMOKE_TINT_PX, SMOKE_TINT_PX);
    smokeTints.set(key, cv);
    return cv;
  }

  // Move the pointer through the smoke and it stirs: wisps near the path are
  // carried a little way along it, then let go. Curtains only, and it only
  // records the pass — the push itself happens in the draw.
  // (The page listens for the pointer and tells the room where it passed: x and y as shares of the screen.)
  function smokeStirred(x, y, now){
    if(smokeStir && now - smokeStir.at < 200 && now > smokeStir.at){
      const dts = (now - smokeStir.at)/1000;
      // Eased, and capped: a flick across the screen stirs it, it doesn't throw it.
      const cap = (val) => Math.max(-1.2, Math.min(1.2, val));
      smokeStir.vx += (cap((x - smokeStir.x)/dts) - smokeStir.vx)*0.4;
      smokeStir.vy += (cap((y - smokeStir.y)/dts) - smokeStir.vy)*0.4;
      smokeStir.x = x; smokeStir.y = y; smokeStir.at = now;
    } else {
      smokeStir = { x, y, vx: 0, vy: 0, at: now };
    }
  }

  // --- The soft layers ---------------------------------------------------------
  // The smoke and the cords' light on the wall are soft by nature, and are painted
  // at half the pixels on a layer of their own, then laid over the scene in one
  // draw. The layers are the page's (the fog and Disco's beams have theirs there
  // too: see SOFT_PX in sound_studio.html); this paints one of the room's own.
  // (ctx IS the layer while fn runs, so the painter is written for the screen.)
  function paintSoft(name, op, fn){
    const L = tools.softLayer(name), screen = ctx;
    try{ ctx = L.c; fn(); } finally { ctx = screen; }
    ctx.save();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    ctx.drawImage(L.cv, 0, 0, viewW, viewH);
    ctx.restore();
  }
  function drawCurtainSmoke(dt, now, voice, bass, treble, surge){
    if(!curtainSmoke.length) return;
    paintSoft('smoke', 'lighter', ()=> paintCurtainSmoke(dt, now, voice, bass, treble, surge));
  }

  // dt in ms; voice/bass/treble are the SETTLED levels and surge the eased
  // section lift, the same ones the cords read — nothing here answers a kick.
  function paintCurtainSmoke(dt, now, voice, bass, treble, surge){
    const w = viewW, h = viewH, mn = Math.min(w, h);
    const ds = dt/1000;
    const bS = bass || 0, tS = treble || 0;
    const moodBoost = 0.45 + chorusness*1.0 + moodEnergy*0.4 + surge*0.5; // the colour blooms with the section too — a chorus fills it out plainly
    const v = Math.min(1, voice || 0);               // the singer's voice, right now — the smoke answers it
    // The current: quicker when a chorus lands, and it all but stops to listen
    // while a note is being held.
    const pace = (reduceMotion ? 0.5 : 1)*(1 + surge*0.5)*(1 - curtainHold*0.5);
    smokeClock += ds*pace;
    const t = smokeClock;
    const stir = smokeStir && now - smokeStir.at < 140 ? smokeStir : null;
    const settle = Math.exp(-ds/1.6);                // a push dies away over a couple of seconds
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';        // coloured light that blooms WITH the cords, never veils them
    // Each wisp is placed with one setTransform on top of the layer's own
    // scale, rather than a save/translate/rotate/scale/restore apiece.
    const base = ctx.getTransform(), ka = base.a, kd = base.d, ke = base.e, kf = base.f;
    for(let i=0;i<curtainSmoke.length;i++){
      const p = curtainSmoke[i];
      // The shared current, as the curl of a stream function: it turns and
      // folds the smoke but can never gather it, because it has no divergence.
      const a1 = p.x*3.3 + t*0.11, b1 = p.y*2.7 - t*0.09, c1 = p.x*6.1 - p.y*4.3 + t*0.07;
      const fx = -2.7*Math.sin(a1)*Math.sin(b1) - 2.15*Math.cos(c1);
      const fy = -3.3*Math.cos(a1)*Math.cos(b1) - 3.05*Math.cos(c1);
      if(stir){
        const dx = p.x - stir.x, dy = p.y - stir.y;
        const near = Math.exp(-(dx*dx + dy*dy)/0.02); // within about a seventh of the screen
        // Carried a little way, never thrown: at most a tenth of the screen.
        p.px = Math.max(-0.06, Math.min(0.06, p.px + stir.vx*near*ds*0.6));
        p.py = Math.max(-0.06, Math.min(0.06, p.py + stir.vy*near*ds*0.6));
      }
      p.px *= settle; p.py *= settle;
      p.x += (p.vx + fx*0.0034)*pace*ds + p.px*ds;
      p.y += (p.vy*(1 + v*p.riseResp*0.6) + fy*0.0034)*pace*ds + p.py*ds;   // a voice draws it up faster
      p.rot += (p.spin*pace + p.px*2)*ds;            // a stirred wisp turns a little as it goes
      p.r += p.grow*ds;
      p.life += ds;
      if(p.life >= p.max || p.y < -0.3 || p.y > 1.3 || p.x < -0.3 || p.x > 1.3){ seedWisp(p, false); continue; }
      const lf = p.life/p.max;
      let a;                                          // ease in, hold, ease out — never a hard edge
      if(lf < 0.25) a = lf/0.25; else if(lf > 0.72) a = (1 - lf)/0.28; else a = 1;
      a = a*a*(3 - 2*a);
      // Thinning as it climbs: whole in the lower third, gone near the top. It
      // starts thinning a little lower than it did, now that it is this bright:
      // the cords keep dark around them and the pool of colour sits under them.
      const hf = clamp01((p.y - 0.18)/0.52);
      a *= hf*hf*(3 - 2*hf);
      // The smoke reads the spectrum where it currently is: thicker and a
      // little larger under a loud band, thinner under a quiet one, and its
      // hue ordered along the room like the cords' — so a wisp drifting from
      // the bass end to the voice changes colour toward the centre as it goes.
      const bw = curtainBandWeights(clamp01(p.x));
      const lvl = curtainBandLevel(bw, bS, v, tS);
      // The song's whole say, with a soft ceiling. Unbounded, a full chorus asked
      // for six times a quiet verse's light, and that — not the smoke — was the wall.
      const song = moodBoost * (1 + v*p.riseResp*1.4) * (0.55 + lvl*0.9);   // brightens toward a singing voice, and under a loud band
      a *= p.born * SMOKE_BRIGHTNESS * 2.9*song/(2 + song) * haze.trim();   // ...and within the room's haze budget
      if(a < 0.003) continue;
      const x = p.x*w - parX(0.4);                    // in front of the cords: against the pointer
      const y = (p.y - v*p.riseResp*0.05)*h;          // wisps lift up toward the singing cords, then settle back
      const [R,G,B] = curtainPure((curtainPitch(bw) - 0.5)*1.4*MOOD_SPREAD + p.hueOffset + p.hueDir*Math.sin(now*p.hueSpeed)*12,
                                  0.5 + v*0.06);     // full chroma, a touch hotter on a vocal swell — but never pale: pale smoke is a grey veil
      const tint = smokeTint(p.shape, R, G, B);
      const half = Math.min(p.r, SMOKE_MAX_R)*mn*(0.85 + lvl*0.3)*SMOKE_REACH;
      const cs = Math.cos(p.rot), sn = Math.sin(p.rot);
      ctx.setTransform(ka*cs*p.stretch, kd*sn*p.stretch, -ka*sn, kd*cs, ka*x + ke, kd*y + kf);
      ctx.globalAlpha = Math.min(1, a*SMOKE_GAIN);
      // (Left at the default image smoothing on purpose. Asking for 'high' here
      // made each of these large draws many times slower — the whole scene went
      // from under 5ms a frame to over 100 on a big screen — for no visible gain.)
      ctx.drawImage(tint, -half, -half, half*2, half*2);
    }
    ctx.restore();
  }

  // ---- The held note -----------------------------------------------------
  // Everything in this scene answers how LOUD the voice is. In a ballad the
  // event that actually matters is a note being HELD — the singer sitting on
  // one, which is the moment the song asks you to feel something. Nothing here
  // has ever noticed one.
  //
  // It needs no new analysis. vSteady is the voice settled over about half a
  // second, so the voice sitting close to its own settled value IS a note not
  // moving. Present, and not moving, for long enough — that's a hold. It builds
  // slowly and falls away twice as fast, so a phrase ending releases it cleanly
  // rather than letting it hang over the gap.
  let curtainHoldMs = 0;   // how long the current note has been held
  let curtainHold = 0;     // ...eased to 0..1, which is what the scene acts on
  // The hold has a colour of its own. While the note is held every tip bulb
  // turns amethyst together, whatever the story's place — so the room visibly
  // changes colour the moment the singer sits on a note, and changes back when
  // she lets it go. Amethyst sits inside the walk (between indigo and violet),
  // so it never fights the cords; it just makes them all agree.
  const CURTAIN_AMETHYST_HUE = 272;
  // ---- The far curtain ---------------------------------------------------
  // A second curtain, much smaller and much dimmer, set a long way back. It says
  // the room doesn't stop at the cords you can see — and it costs almost
  // nothing, because a far cord needs no tip light, no bloom, no reach, no
  // meeting: it needs to be small, dim, and slow.
  //
  // Distance shrinks and dims these far more than it drains them: they keep
  // nearly the near cords' chroma (a drained far wall read as grey fog behind a
  // neon room) and sell their distance with size, softness and light instead.
  let curtainFar = [];

  function drawFarCurtain(w, h, energy, b, v, t){
    if(!curtainFar.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for(const f of curtainFar){
      // The room's level, on top of the section energy — the same even
      // coverage as the near cords (curtainCoverLevel).
      const lvl = curtainCoverLevel(b, v, t);
      const a = (0.08 + energy*0.17) * (0.45 + lvl*0.9) * f.dim;
      if(a < 0.004) continue;
      const [R,G,B] = curtainRgb(f.hueOffset*0.6, 0.8, 0.56);
      const len = Math.min(cordFloorY, h*f.len01*(0.72 + energy*0.5)*(0.75 + lvl*0.45));   // the far cords keep clear of the words too
      const amp = (4 + energy*6) * f.wide * f.depthScale * 3.2;  // small in pixels, wide for its size
      const x0 = f.x01*w + parX(0.45);   // behind the near cords: a little parallax
      ctx.lineWidth = f.width*cordThin;
      // Same top fade the near cords get. Without it the front of the room
      // resolves softly out of the dark while the back wall keeps a hard line
      // ruled across the top of the frame, which gives the whole trick away.
      for(let j=0;j<=6;j++){
        const t = j/6;
        curtainPts[j*2]   = x0 + (j === 0 ? 0 : Math.sin(cordPhase*f.speed + f.phase + t*2.4)*amp*t);
        curtainPts[j*2+1] = t*len;
      }
      strokeCord(curtainPts, 6, R+','+G+','+B, a, len);
    }
    ctx.restore();
  }

  // ---- Drips and pools ---------------------------------------------------
  // Light gathers at a lit cord's tip, swells until it can't hold on, lets go,
  // falls, and spreads where it lands. It's the only thing in this scene with a
  // CAUSE — light leaves the cord, travels, arrives, goes out — and that's what
  // makes it read as alive rather than as decoration hung in the empty half of
  // the frame.
  //
  // It falls slowly on purpose. Real gravity would make it a raindrop, and this
  // scene has never wanted anything that arrives quickly: the drop drifts down
  // over a couple of seconds, accelerating gently to a terminal speed, which is
  // how something weightless falls.
  const curtainDrips = [];   // beads that have let go of a tip
  const curtainPools = [];   // and where they landed
  const DRIP_MAX = 14, POOL_MAX = 24;

  // --- How often the room lets go of a drop ------------------------------
  // The rate below is per LIT CORD per FRAME, and with forty-odd lit cords at
  // 60fps that arithmetic runs away from you: a per-cord chance that reads as
  // "rarely" on the line becomes a steady patter on the screen. It was tuned
  // back when a landing was invisible — the bead reached the floor and simply
  // stopped existing — so the only way to notice drips at all was to have a lot
  // of them. Now that arriving is an event (flash, ring, a push into the floor
  // glow) the same count reads as a downpour, and each individual drop stopped
  // being worth watching.
  //
  // So the rate comes down AND a floor goes under the gap between departures.
  // The floor is the part that matters: lowering a probability alone still lets
  // three drops leave in the same second and then nothing for twenty. A minimum
  // gap is what actually buys "occasionally, one falls".
  const DRIP_MIN_GAP_MS = 2200;
  // One clock per REGION, not one for the room. With a single gap the loud
  // side won every race and the quiet side never dripped at all — right as a
  // spectrum, wrong as a room, because a region that is lit but never lets go
  // reads as painted. Each region now waits on its own; the gap is half again
  // longer so three clocks don't simply triple the rate. The dice below still
  // weight each region by its own level, so the loud side drips most.
  let lastDripAt = [-1e9, -1e9, -1e9];

  // Both collections are pooled. Neither was ever unbounded — DRIP_MAX/POOL_MAX
  // have always capped them — but they churned: a drip is allocated every time
  // one lets go and thrown away every time one lands, all song long, and the
  // same for pools. Recycling the objects keeps the steady-state allocation at
  // zero and takes the collection sawtooth out of a scene whose whole job is to
  // look unhurried.
  const dripFree = [], poolFree = [];
  function takeDrip(){ return dripFree.pop() || {}; }
  function takePool(){ return poolFree.pop() || {}; }

  // The floor answers a landing. Each impact pushes a little energy into the
  // warmth rising from below, which decays on its own — so a run of drips in a
  // chorus genuinely lifts the floor rather than each one flashing alone.
  let curtainFloorPulse = 0;

  // How the impact reads, in order: a flash at the moment of contact, a ring
  // expanding out through the floor plane, and the pool spreading underneath it.
  const IMPACT_FLASH_MS = 150;
  const IMPACT_RING_MS  = 620;
  // The ember: the one warm spark this room allows itself, at the instant a
  // drop lands — gold-white, gone in a sixth of a second, so it reads as heat
  // where the light hit rather than as a colour the room owns.
  const EMBER_RGB = '255,212,120';
  const ICE_RGB = '225,242,255';   // the bead's cold centre: the light is the colour, the centre is ice

  // (When a drop lets go is shaped by the beat: the page's own beat window, lent as a tool. See beatProximity, in sound_studio.html.)

  // Where the floor is for a given cord. Nearer cords land LOWER — the one bit
  // of perspective that sells an implied floor plane instead of a painted line.
  function dripFloor(depthScale, h){
    const y = h*(0.80 + 0.10*depthScale);
    return water.on() ? Math.min(y, h*WATER_TOP) : y;   // with water, the drop lands on its surface, not under it
  }

  function updateCurtainDrips(dt, h){
    for(let i=curtainDrips.length-1;i>=0;i--){
      const d = curtainDrips[i];
      d.age += dt;
      if(d.age < d.swell){ d.grow = d.age/d.swell; continue; }  // still gathering
      d.grow = 1;
      d.vy = Math.min(0.16, d.vy + 0.00004*dt);                 // eases to terminal, never faster
      d.y += d.vy*dt;
      d.x += d.vx*dt;
      if(d.y >= d.floorY){
        if(curtainPools.length < POOL_MAX){
          // Arriving is now an EVENT. It used to be a disappearance: the bead
          // reached the floor, stopped existing, and a pool was quietly already
          // there — nothing marked the moment of contact, so the one thing in
          // this scene with a cause had no effect. age carries the flash and the
          // ring; scale carries how near the cord was, so a close drop lands
          // harder than one at the back of the room.
          const np = takePool();
          np.x = d.x; np.y = d.floorY;
          np.R = d.R; np.G = d.G; np.B = d.B;
          np.age = 0;
          np.max = 2400 + Math.random()*1100;
          np.r = (26 + Math.random()*26)*d.scale;
          np.scale = d.scale;
          curtainPools.push(np);
          // ...and the ripple pushed into the floor glow itself.
          curtainFloorPulse = Math.min(1, curtainFloorPulse + 0.16*d.scale);
        }
        curtainDrips.splice(i,1);
        dripFree.push(d);
      }
    }
    for(let i=curtainPools.length-1;i>=0;i--){
      const p = curtainPools[i];
      p.age += dt;
      if(p.age > p.max){ curtainPools.splice(i,1); poolFree.push(p); }
    }
    // ~1.4s to fall away, frame-rate independent.
    curtainFloorPulse *= Math.pow(0.9975, dt);
  }

  // part: 'all' as ever; with water on, 'beads' before the water is laid and
  // 'floor' (the landings: flash, ring, pool) after it, so a drop's arrival
  // shows ON the water instead of under it.
  // A bead falling behind the words goes faint while it is level with them, so the
  // lines stay easy to read; above and below it is as bright as ever.
  const DRIP_BEHIND_WORDS = 0.22;   // ← how much of a bead's light is left behind the words (1: no dimming)
  const DRIP_WORDS_SOFT_PX = 50;    // ← the dimming comes on over this far above the top line, and off below the last
  let dripWordsK = 0;               // 0 … 1: words are showing (eased in drawCurtainsIntelligent)
  function dripWordsAlpha(y){
    if(dripWordsK < 0.004 || !(words.top() < words.bottom())) return 1;
    const zt = words.top() - words.shown(), zb = words.bottom() - words.shown();   // (where the words are shown: lifted, if a style keeps them above its line)
    const inside = sstep(zt - DRIP_WORDS_SOFT_PX, zt, y)*(1 - sstep(zb, zb + DRIP_WORDS_SOFT_PX, y));
    return 1 - (1 - DRIP_BEHIND_WORDS)*inside*dripWordsK;
  }
  function drawCurtainDrips(part = 'all'){
    if(part !== 'floor'){
    for(const d of curtainDrips){
      const seen = dripWordsAlpha(d.y);
      ctx.globalAlpha = seen;
      // Sized by looking, not by arithmetic: at roughly half this it existed in
      // the arrays and on the canvas, and read as nothing at all on the screen.
      const r = (2.2 + d.grow*3.4)*d.scale;
      // A short tail while it's actually falling — the eye reads direction from
      // the smear, not from the bead.
      if(d.grow >= 1 && d.vy > 0.03){
        ctx.strokeStyle = 'rgba('+d.R+','+d.G+','+d.B+',0.45)';
        ctx.lineWidth = r*0.85;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - Math.min(42, d.vy*260));
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
      // A soft pool of the cord's pure colour (the same baked sprite the tips
      // throw on the wall), the bead itself, and an ice centre.
      const dr = r*4.5;
      ctx.globalAlpha = 0.75*seen;
      ctx.drawImage(cordLightFor(d.R|0, d.G|0, d.B|0), d.x - dr, d.y - dr, dr*2, dr*2);
      ctx.globalAlpha = seen;
      ctx.beginPath();
      ctx.fillStyle = 'rgba('+d.R+','+d.G+','+d.B+',1)';
      ctx.arc(d.x, d.y, r, 0, Math.PI*2); ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = 'rgba('+ICE_RGB+',0.9)';
      ctx.arc(d.x, d.y, r*0.5, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    }
    if(part !== 'beads'){
    // The moment of contact. Reduced motion skips the flash and the ring
    // entirely — the pool still spreads, so the drop still arrives somewhere,
    // it just doesn't punch. Everything here is additive, like the rest of the
    // scene: no shadowBlur, no gradients built per impact.
    if(!reduceMotion){
      for(const p of curtainPools){
        if(p.age > IMPACT_RING_MS) continue;
        const rgb = p.R+','+p.G+','+p.B;
        // The flash: a hard little bloom at the point of contact, gone in about
        // a sixth of a second. Short on purpose — held any longer it stops
        // reading as an impact and starts reading as a lamp.
        if(p.age < IMPACT_FLASH_MS){
          const f = 1 - p.age/IMPACT_FLASH_MS;
          const fr = (5 + 16*(1-f))*p.scale;
          ctx.beginPath();
          ctx.fillStyle = 'rgba('+rgb+','+(f*f*0.8).toFixed(3)+')';
          ctx.arc(p.x, p.y, fr*2.8, 0, Math.PI*2); ctx.fill();
          ctx.beginPath();
          ctx.fillStyle = 'rgba('+EMBER_RGB+','+(f*f*0.9).toFixed(3)+')';   // the ember (see above)
          ctx.arc(p.x, p.y, fr*0.6, 0, Math.PI*2); ctx.fill();
        }
        // The ring: travels out through the floor PLANE, so it carries the same
        // 0.26 squash the pools do. A round ring here would stand the floor up
        // on end and undo the one piece of perspective this scene owns.
        const t = p.age/IMPACT_RING_MS;
        const ease = 1 - Math.pow(1 - t, 3);        // quick out of the gate, then settling
        const rr = (6 + 78*ease)*p.scale;
        const ra = (1 - t)*(1 - t)*0.85;
        if(ra > 0.004){
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(1, 0.26);
          ctx.strokeStyle = 'rgba('+rgb+','+ra.toFixed(3)+')';
          ctx.lineWidth = (1.6 + 3.4*(1-t))*p.scale;
          ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI*2); ctx.stroke();
          ctx.restore();
        }
      }
    }
    // The pools: flattened hard, because a circle on the floor seen from here is
    // an ellipse, and that squash is the entire reason a floor exists at all.
    for(const p of curtainPools){
      const t = p.age/p.max;
      const grow = Math.min(1, p.age/650);
      const a = (1-t)*(1-t)*0.9;
      if(a < 0.004) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(1, 0.26);
      // The pool is the same baked pool of colour the tips throw on the wall
      // (cordLightFor), squashed into the floor plane. It used to build a canvas
      // gradient per pool per frame — two dozen of them in a chorus.
      const rr = p.r*(0.35 + grow*1.65)*1.2;
      ctx.globalAlpha = a;
      ctx.drawImage(cordLightFor(p.R|0, p.G|0, p.B|0), -rr, -rr, rr*2, rr*2);
      ctx.restore();
    }
    }
  }

  // ---- What the tip lights DO -------------------------------------------
  // The bulbs used to know exactly one trick: a sine band sweeping left to right,
  // one pass per bar, forever. It's a good trick — but it's the only one, and
  // after a minute you've seen the whole idea, so the curtain reads as a loop
  // rather than as something listening. Now it keeps a small repertoire and
  // changes its mind every few bars (and immediately when a big section lands),
  // crossfading out of the old movement and into the new one so a change reads as
  // the light deciding to do something else, never as a cut.
  // Each movement carries how well it suits a SLOW song. On a quick track every
  // weight is 1 and the pick is even; the calmer the song, the more the pick
  // leans toward the ones that breathe — and away from 'chase', which is two
  // crests crossing and is simply too busy for a ballad.
  const BULB_MOVES = ['sweep','ripple','depth','breath','scatter','chase'];
  const BULB_CALM_FIT = { sweep:0.85, ripple:1.05, depth:1.15, breath:1.35, scatter:1.1, chase:0.2 };
  let bulbMove = 'sweep', bulbPrevMove = 'breath';
  let bulbBlend = 1;        // 0 = still fully the previous movement, 1 = fully the current one
  let bulbMoveUntil = 0, bulbMoveAt = 0;
  // These belong to a MOVEMENT, not to the scene — which is the subtlety that
  // bit here. During a handover both movements are being drawn at once, so if
  // the incoming pick overwrote the direction, the OUTGOING sweep reversed
  // mid-fade: a small tear in the light, once every few bars, right at the
  // moment the eye is already following something. Each movement now carries
  // its own pair and the fading one keeps what it started with.
  let bulbDir = 1;          // sweeps and chases run either way now, not always left→right
  let bulbCentre = 0.5;     // where a ripple opens from — somewhere new each time
  let bulbPrevDir = 1, bulbPrevCentre = 0.5;
  // How slow the song is (0..1), published for the movements to read. A ballad
  // doesn't just want the same shapes played slower — it wants gentler shapes.
  let bulbCalm = 0.6;
  let bulbBeatMs = 950;   // the beat the movements are shaped against

  function pickBulbMove(now, barMs, calm){
    bulbPrevMove = bulbMove;
    // Weighted draw, never the same movement twice running.
    const pool = BULB_MOVES.filter(m => m !== bulbMove);
    const weights = pool.map(m => 1 + (BULB_CALM_FIT[m] - 1)*calm);
    let r = Math.random()*weights.reduce((a,b)=>a+b,0);
    let next = pool[pool.length-1];
    for(let i=0;i<pool.length;i++){ r -= weights[i]; if(r <= 0){ next = pool[i]; break; } }
    bulbMove = next;
    bulbBlend = 0;
    bulbPrevDir = bulbDir; bulbPrevCentre = bulbCentre;  // the outgoing one keeps its own
    bulbDir = Math.random() < 0.5 ? -1 : 1;
    bulbCentre = 0.18 + Math.random()*0.64;
    bulbMoveAt = now;
    // A slow song also holds a movement LONGER — 3-6 bars up on a quick track,
    // 5-10 on a ballad — and its bars are longer to begin with. Changing your
    // mind every few seconds is its own kind of hurry.
    const bars = 3 + calm*2 + Math.floor(Math.random()*(4 + calm*3));
    bulbMoveUntil = now + barMs*bars;
  }

  // One strand's bulb, 0 (dark) .. 1 (lit), under a given movement. Every one is
  // written against the song's own bar so they all stay in time with each other —
  // what changes between them is the SHAPE the light travels in, not its tempo.
  function bulbWave(move, s, now, dir, centre){
    switch(move){
      // A ring opening outward from a point on the curtain and running off both
      // edges — same crest, but you can see where it was born.
      case 'ripple': {
        const d = Math.abs(s.x01 - centre);
        const v = Math.sin((d*2.4 - bulbBarPhase)*Math.PI*2);
        return v > 0 ? v*v : 0;
      }
      // The light travels through DEPTH instead of across the screen: it lights
      // the far cords first and comes forward toward you, then starts again.
      case 'depth': {
        const v = Math.sin((s.depth01*1.6 - bulbBarPhase/1.5*dir)*Math.PI*2);
        return v > 0 ? v*v : 0;
      }
      // No travel at all: the whole curtain draws breath together on the beat and
      // lets it go — the one movement where every cord agrees.
      case 'breath': {
        const t = (bulbBeatPhase + s.x01*0.04) % 1;   // a hair of lag across the room
        // A breath, not a click. This used to be pow(1-t, 2.6): full brightness
        // the instant the beat landed, i.e. 0 -> 1 inside a single frame, on
        // every beat. That is a genuine discontinuity in the light — at 62 BPM
        // it's a visible tick once a second, and it's the most-chosen movement
        // on a slow song, so you'd see it constantly. Now it rises over the
        // first sixth of the beat and falls away across the rest, reaching zero
        // exactly as the beat wraps: continuous everywhere, no edge to catch.
        // How long the rise takes is the difference between a pulse and a
        // breath, so it follows the song: about a seventh of the beat up-tempo,
        // over a third of it on a ballad — at 62 BPM that's a third of a second
        // of swelling, which is a breath in, not a hit.
        // ...and never shorter than 90ms in real time, whatever the tempo. As a
        // pure fraction of the beat, a quick song shrank this to about four
        // frames, which stops being a swell and starts being a strobe.
        const RISE = Math.max(0.14 + bulbCalm*0.22, Math.min(0.4, 90/bulbBeatMs));
        if(t < RISE){ const u = t/RISE; return u*u*(3 - 2*u); }  // smoothstep in
        const u = (t - RISE)/(1 - RISE);
        return (1 - u)*(1 - u);                                  // and ease out
      }
      // Each cord on its own slow clock again — a field of separate little lamps
      // thinking their own thoughts, no band anywhere.
      case 'scatter': {
        const v = Math.sin(now*(0.0009 + s.speed*0.6) + s.phase);
        return Math.pow(Math.max(0, v), 2.2);
      }
      // Two crests started at opposite edges, running toward each other and
      // crossing in the middle, where they briefly burn twice as bright.
      case 'chase': {
        const t = bulbBarPhase/0.75;
        const a = Math.sin((s.x01 - t)*Math.PI*2*1.2);
        const b = Math.sin((-s.x01 - t)*Math.PI*2*1.2);
        return Math.min(1, (a > 0 ? a*a : 0) + (b > 0 ? b*b : 0));
      }
      // The original: one tight band travelling sideways, a pass per bar — kept,
      // because it was never the problem. It just can't be the only answer.
      default: {
        const v = Math.sin((s.x01*dir - bulbBarPhase)*Math.PI*2*1.5);
        return v > 0 ? v*v : 0;
      }
    }
  }

  function drawCurtainsIntelligent(now, bassLvl, voiceLvl, trebLvl){
    const w = viewW, h = viewH;
    // The frame's own delta, capped at ~4 frames' worth. A stall — a track
    // loading, the tab in the background, a long GC — then hands the scene one
    // plausible step instead of a two-second leap forward.
    // Clamped at BOTH ends. The cap stops a stall from teleporting the scene;
    // the floor stops a clock that goes backwards from running it in reverse,
    // which sounds impossible until something hands this function a stale
    // timestamp — a negative dt ages a falling drip backwards, and a drip with
    // negative age has a negative radius, which is an outright crash in arc().
    const dt = Math.max(0, Math.min(64, now - (drawCurtainsIntelligent._last || now)));
    drawCurtainsIntelligent._last = now;
    hazeStep(dt);   // how much haze the room can carry this frame (see the haze budget)
    // sectionSurge is set to 1 the frame a chorus is detected, and it feeds
    // brightness directly — so the curtain stepped up by 0.4 of its range
    // between two frames. That's a flash, not a swell, and on a romantic song
    // it reads as something breaking rather than something arriving. The
    // visuals follow an eased copy (~200ms, peaking a little lower); the raw
    // value still fires the movement change on the exact frame it happens.
    drawCurtainsIntelligent._surge = drawCurtainsIntelligent._surge || 0;
    drawCurtainsIntelligent._surge += (sectionSurge - drawCurtainsIntelligent._surge) * 0.12;
    const surge = drawCurtainsIntelligent._surge;
    curtainFlush = Math.min(1, surge*1.4);   // the flush (see curtainHsl): the whole story leans up the walk while the drop lands
    // The peak's deep violet: every chorus (a full one goes most of the way),
    // all the way at the song's peak, and with a solo over the band. A quiet
    // solo stays the stardust's moment alone. Comes in over ~4 s and leaves over
    // ~6 s, so it reads as the room deepening, not a light changing.
    const peakTarget = Math.max(0.85*sstep(0.6, 0.8, chorusness), sstep(0.8, 0.95, mood()),
                                sd.level*sstep(0.6, 0.75, chorusness));
    curtainPeak += (peakTarget - curtainPeak)*Math.min(1, dt/(peakTarget > curtainPeak ? 4000 : 6000));
    // Amethyst: the same solo read, without a full band driving under it.
    const soloTarget = sd.level*(1 - sstep(0.6, 0.75, chorusness));
    curtainAmethyst += (soloTarget - curtainAmethyst)*Math.min(1, dt/(soloTarget > curtainAmethyst ? 4000 : 6000));
    // Gold: only once the key read has something to say.
    const goldTarget = sd.key ? sstep(0.5, 0.3, sd.minor) : 0;
    curtainGold += (goldTarget - curtainGold)*Math.min(1, dt/10000);
    // The tempo the cords sway at, EASED, and read from the TRUE pulse rather
    // than the folded readout — see pulseMs. On a 62 BPM ballad this is now
    // ~0.6 where it used to be ~1.2: the cords sway at the song's pace instead
    // of double it. The BPM read also re-rounds constantly while a song plays
    // and drops to nothing between songs; taking it raw meant the curtain's pace
    // stepped every time it did. Over ~1.5s the cords simply find the new tempo.
    const pulseBpm = pulseMs ? 60000/pulseMs : 0;
    // The floor is 0.72, not 0.45. Below that a full sway takes the better part
    // of twenty seconds, and motion that slow doesn't read as slow — it reads as
    // stopped. The cords keep their own unhurried pace; they don't stand still.
    // Reduced motion slows the cords to a little over half pace. Note it scales
    // the TEMPO, not the sway width — the same lesson the calm handling above
    // learned: less movement reads as frozen, slower movement reads as calm.
    const speedTarget = (pulseBpm ? Math.min(1.6, Math.max(0.72, pulseBpm/104)) : 1)
                        * (reduceMotion ? 0.55 : 1) * cmood.pace;   // (Mood Mode's pace: 1 unless it is on)
    if(drawCurtainsIntelligent._speed === undefined) drawCurtainsIntelligent._speed = speedTarget;
    drawCurtainsIntelligent._speed += (speedTarget - drawCurtainsIntelligent._speed) * 0.02;
    const speedMul = drawCurtainsIntelligent._speed;
    // The scene's headline decision — how much of the curtain is lit — now
    // driven by the section read: sparse in a verse, full in a chorus, with a
    // little extra the instant a big section lands.
    // Where we are in the whole song. Sections already shape this scene minute
    // to minute, but every track was otherwise treated as an endless middle —
    // the same complaint the bulbs had, one level up. The room now opens a
    // little sparser, fills as the song goes, and lets go over the last stretch
    // so a song has an ending instead of just stopping. (The default scene has
    // done this for ages with the city; this is the same idea, same easing.)
    let arcTarget = 0;
    if(fr.player && fr.player.len && fr.player.at > 0) arcTarget = clamp01(fr.player.at/fr.player.len);
    if(drawCurtainsIntelligent._arc === undefined) drawCurtainsIntelligent._arc = arcTarget;
    drawCurtainsIntelligent._arc += (arcTarget - drawCurtainsIntelligent._arc) * 0.01; // also absorbs a seek
    const arc = drawCurtainsIntelligent._arc;
    const closing = clamp01((arc - 0.86)/0.14);   // the last seventh: the room lets go
    const activeFrac = clamp01(clamp01(0.34 + chorusness*0.64 + surge*0.15 + moodEnergy*0.5
                               + arc*0.10 - closing*0.30 - picture.light()*BG_BRIGHT_FEWER)   // fewer on a bright picture
                               * cmood.fill);                                          // ...and as many as Mood Mode's mood asks (1 unless it is on)
    cordThin = (1 - picture.light()*BG_BRIGHT_THIN)*cmood.thick;   // ...and thinner, near and far
    // Every level feeding the curtains is a SLOW settle, not the instant hit —
    // no per-beat snap anywhere. smoothBass/smoothVoice/smoothTreb already
    // track fast (needed for the VU meters etc), but feeding that straight in
    // made the curtains balloon and flash on every kick/syllable — the
    // "jumping" complaint. These settle over 1-3s so a bass hit never causes
    // a visible snap; only the slow mood of the section (verse vs chorus)
    // moves the curtains.
    drawCurtainsIntelligent._b = drawCurtainsIntelligent._b || 0;
    drawCurtainsIntelligent._v = drawCurtainsIntelligent._v || 0;
    drawCurtainsIntelligent._t = drawCurtainsIntelligent._t || 0;
    // NOTE on the bass. For a long time it was deliberately not read here at
    // all: the cords used to swell and swing on it and that is what made them
    // jump with the kick. It is read again now, but only as a LEVEL, and only
    // by the cords hanging in the bass region of the frame — see
    // curtainBandWeights. The settle is the whole safety: 0.006 a frame is
    // about three seconds to cross, so a kick — a spike lasting a tenth of
    // that — moves this by a few per cent and is gone; a bass-heavy passage
    // lifts the left of the room and stays there. That is the difference
    // between a spectrum and a strobe.
    //
    // It was 0.035 at first, "the same as the voice", on the belief that that
    // was a couple of seconds. It's half a second. On a slow song the bass
    // cords rose and fell with every kick — up, down, up, down, "like
    // breaking" — which is precisely the thing this scene exists not to do.
    // The treble was worse still at 0.05, flickering on every hat. Neither
    // level is allowed to move faster than the room can breathe. Don't shorten
    // these; if something needs to answer the beat, it isn't the cords.
    drawCurtainsIntelligent._b += (bassLvl  - drawCurtainsIntelligent._b) * 0.006;
    drawCurtainsIntelligent._v += (voiceLvl - drawCurtainsIntelligent._v) * 0.035;
    drawCurtainsIntelligent._t += (trebLvl  - drawCurtainsIntelligent._t) * 0.012;
    const bSteady = drawCurtainsIntelligent._b, vSteady = drawCurtainsIntelligent._v, tSteady = drawCurtainsIntelligent._t;
    // The deep blue follows the settled bass, never the kick itself (the cords
    // don't answer the kick; see above), so it comes and goes with the low end.
    curtainDeep += (sstep(0.45, 0.85, bSteady) - curtainDeep)*Math.min(1, dt/1500);
    // The bulbs' movement is chosen once per frame, not per cord: it holds for a
    // few bars, and a genuine section change cuts the hold short so the curtain
    // answers the drop by moving differently. The eight-bar floor stops a run of
    // surges from flicking through the whole repertoire.
    // The bulbs' beat is eased for the same reason the sway tempo is: a lock, a
    // re-round, or a song ending shouldn't change the pulse in one frame. The
    // scheduling below uses the eased value too, so a hold stays about as long
    // as it looked when it started.
    const beatTarget = pulseMs || 950;                  // no lock yet → a slow steady pulse
    if(drawCurtainsIntelligent._beat === undefined) drawCurtainsIntelligent._beat = beatTarget;
    drawCurtainsIntelligent._beat += (beatTarget - drawCurtainsIntelligent._beat) * 0.02;
    const beatMs = drawCurtainsIntelligent._beat;
    // How slow this song is: 0 at 110 BPM and above, 1 at 70 BPM and below. A
    // romantic ballad sits at 1, and the whole scene reads that as an
    // instruction — sway, don't hurry. Eased like everything else so a tempo
    // correction doesn't change the scene's temperament in one frame.
    const calmTarget = pulseMs ? clamp01((pulseMs - 545)/315) : 0.6;
    if(drawCurtainsIntelligent._calm === undefined) drawCurtainsIntelligent._calm = calmTarget;
    drawCurtainsIntelligent._calm += (calmTarget - drawCurtainsIntelligent._calm) * 0.01;
    const calm = drawCurtainsIntelligent._calm;
    bulbCalm = calm; bulbBeatMs = beatMs;   // the movements read these
    // A held note (see above). The gate is deliberately strict — a wobbly or
    // rising line isn't a hold, it's a phrase — and the ~0.65s floor means
    // ordinary syllables never trip it.
    if(voiceLvl > 0.16 && Math.abs(voiceLvl - vSteady) < 0.055) curtainHoldMs += dt;
    else curtainHoldMs = Math.max(0, curtainHoldMs - dt*2.2);
    curtainHold += (clamp01((curtainHoldMs - 650)/850) - curtainHold) * 0.025;
    const hold = curtainHold;

    // On top of the slower beat, a ballad stretches the bar the light travels
    // over by up to a third again — a sweep that takes its time crossing.
    const barStretch = 1 + calm*0.35;
    const barMs = beatMs*4*barStretch;
    // Once per frame, not once per cord — every cord shares the same pulse.
    const beatPull = beatProximity(now);
    advanceCurtainClocks(dt, speedMul, beatMs, barStretch);
    // The gate matters more than it looks. A pick makes the current movement the
    // outgoing one and restarts the fade at zero — which is seamless ONLY if the
    // previous fade had finished. Land a pick mid-fade and whatever fraction of
    // the older movement was still on screen is dropped in a single frame: a tear
    // of up to a fifth of full brightness, arriving at an unpredictable moment.
    // Today's hold times are far longer than a fade so it can't happen, but that
    // is luck, not design — a shorter hold or a faster fade would bring it back.
    // Waiting for the fade to finish costs a few frames of hold and removes the
    // whole class of tear permanently.
    const wantsNewMove = now > bulbMoveUntil || (sectionSurge > 0.9 && now - bulbMoveAt > barMs*8);
    if(wantsNewMove && bulbBlend > 0.995) pickBulbMove(now, barMs, calm);
    // The handover itself takes longer on a slow song: ~1.5s up-tempo, ~3s on a
    // ballad, so one movement dissolves into the next instead of switching.
    bulbBlend += (1 - bulbBlend) * (0.012 - calm*0.006);
    // The words' clear zone: while lyrics show, no cord ends within
    // LYRIC_CLEAR_PX of the top line. The zone comes from placeLyrics, so it
    // follows the words and the window; eased over ~0.4 s so a line arriving
    // shortens a cord rather than cutting it.
    const floorTarget = words.on() && words.top() < Infinity ? Math.max(40, words.top() - words.shown() - LYRIC_CLEAR_PX) : h*2;   // (lifted words: a dissolve from Above the Storms, and the moments after)
    if(cordFloorY === Infinity) cordFloorY = floorTarget;
    cordFloorY += (floorTarget - cordFloorY)*Math.min(1, dt/400);
    dripWordsK += ((floorTarget < h*2 ? 1 : 0) - dripWordsK)*Math.min(1, dt/400);   // the drips' dimming comes and goes with the same ease
    drawCurtainSky(now);
    drawCurtainGlow(now, vSteady, tSteady); // the slow turning field, behind the cords
    // The Synapse mesh used to hang back here, between the glow field and the
    // far curtain, first at a third of its brightness and then as a ghost that
    // showed only its travelling thoughts. It never convinced: even as a ghost
    // it was a second, quicker kind of motion behind a room whose whole point is
    // that nothing in it hurries. Gone, not dialled down — this scene has two
    // curtains, a glow field, stars, dust, smoke and drips, and that is enough.
    drawFarCurtain(w, h, moodEnergy + chorusness*0.35, bSteady, vSteady, tSteady); // the room, continuing past the cords
    fxPaintBehind(now);   // Disco's beams: behind the cords, over whatever the room is showing
    drawCurtainDust(now);
    drawStardust(now, dt, 'back');   // the purple and white dust: the motes behind the cords (and the solo read)
    cordTipN = 0;   // this frame's tips, for the light on the wall (paintCordLight, next wipe)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const segs = 18;
    for(const s of curtainStrands){
      // Smooth fade in/out instead of a hard on/off flip — a wide soft band
      // around the threshold, eased slowly frame to frame, so strands drift
      // into and out of the scene rather than jumping.
      // The cord's own level — bass on the left, voice in the middle, treble on
      // the right (see curtainBandWeights). Everything below that used to read
      // vSteady reads this instead, and that is the whole change: length, sway,
      // brightness, thickness, the tip light, how often it drips, and how
      // readily it joins in at all.
      // ...and each cord follows it at its own pace on top — the same personal
      // rate it uses to light. Two things this buys: a region never moves as
      // one object (the mechanical-uniformity problem again), and nothing can
      // step a cord's length in a single frame, because its level can't step.
      // How much of the cord there is — and how wide it swings — follows the
      // room's level, the same right across, so the streaks fill the width
      // evenly (see curtainCoverLevel). Eased at the cord's own rate.
      s.cov += (curtainCoverLevel(bSteady, vSteady, tSteady) - s.cov) * s.easeRate * 0.6;
      const cov = s.cov;
      // A loud room lights more cords even in a verse; a quiet one thins them
      // even in a chorus — evenly across the width now (cov, not the band).
      // The thinning has a floor. Unclamped, a treble end at 0.2 in a verse
      // pushed every cord on the right below its threshold and the room simply
      // ended two thirds of the way across. Quiet has to read as quiet, not as
      // missing — so a cold band can thin its region to about a third, and the
      // ones that stay are still short, thin and dim from the level itself.
      const density = Math.max(-0.22, (cov - 0.5)*0.9);
      const target = clamp01((activeFrac + density - s.litThreshold)/0.22 + 0.5);
      // The band as a MULTIPLIER on size and light, not just an added term. The
      // first cut added it next to the section mood and the mood won: bass at
      // 97 against treble at 1 gave two ends you had to compare to tell apart.
      // At 0.93 vs 0.25 this makes the bass end about twice the length and
      // brightness of the treble end, which is the difference the meters show.
      const bandLen = 0.55 + cov*0.65, bandLight = 0.5 + cov*0.7;   // floors lifted: a quiet room is still a lit room
      s.litSmooth += (target - s.litSmooth) * s.easeRate; // each cord answers at its own rate
      // The sway clock keeps running while the cord is dark, so it never
      // reappears mid-jump. PITCH sets the pace: a bass cord swings at about
      // six tenths of the old rate, a treble cord at about twice it. Loudness
      // is deliberately not in here any more — it widens the swing below, and
      // stacking it on the pace as well blurred the one thing this is for.
      s.ph += dt*speedMul*s.speed*(0.5 + 0.5*s.depthScale)*(0.6 + s.pitch*1.4);
      // A meeting ends on its own clock and nothing else — checked here, before
      // either early-out below, so a cord that went dark or lost its partner's
      // light mid-meeting still lets go on time instead of leaning forever.
      // reachTo is kept until the curl has faded (see below), so letting go
      // draws the lean back instead of dropping it in one frame.
      if(s.reaching && now > s.reachUntil) s.reaching = false;
      if(s.litSmooth < 0.008) continue;
      const hueOff = s.hueOffset + Math.sin(now*s.hueSpeed + s.huePhase)*12;   // its place in the family, wandering a little
      // The cord's colour, PURE: full chroma at half lightness, which is the one
      // colour additive blending cannot wash out — stack a hundred of these and
      // the result is still that hue, never white. The halo, the tip, the drips
      // and the light on the wall all take this one. The core is the same hue
      // lit from inside (see below), the way a neon tube has a hot centre.
      const hsl = curtainHsl(hueOff, 1, 0.5);
      // ...with the bass end going deep blue while the low end is strong
      const deep = curtainDeep*s.bw[0]*0.75;
      const [R,G,B] = tintRgb(hslToRgb(hsl[0], 1, hsl[2]), CURTAIN_DEEP, deep);
      // The cord reaches. It used to appear at 35% of its length the instant it
      // crossed the lit threshold and then merely brighten in place, which is
      // why the curtain always felt like scenery that was already hung. Now a
      // cord grows from almost nothing when its section arrives and withdraws
      // when the section goes — so a chorus is the room reaching down at you and
      // a verse is it drawing quietly back up.
      //
      // Reaching is decisive and letting go is slow (the 0.45), the same
      // asymmetry the held-note read and the peak meters use; and the ease-out
      // means the tip decelerates as it arrives instead of stopping dead.
      const growTarget = s.litSmooth;
      s.grow += (growTarget - s.grow) * (growTarget > s.grow ? s.growRate : s.growRate*0.45);
      const reach = 1 - Math.pow(1 - clamp01(s.grow), 2);
      // Depth softens everything rather than scaling it raw — a far cord
      // should read as "set back", never as "basically gone".
      const len = Math.min(cordFloorY, h*s.len01*(0.52 + cov*0.45 + moodEnergy*0.5)*bandLen
                  *(0.06 + 0.94*reach)*(0.45 + 0.55*s.depthScale)*cmood.reach);   // and never into the words' clear zone
      // A cord that has only just started reaching is a couple of pixels long.
      // Below this there's nothing to draw, and strokeCord's top-fade divides by
      // its own length — at zero that's a NaN alpha, which canvas silently keeps
      // the PREVIOUS colour for rather than erroring, so it would paint a
      // wrong-coloured stub instead of nothing.
      if(len < 2) continue;
      // How far a cord's tip travels. The old numbers were far too timid and
      // nobody had ever measured them: a far cord's tip moved 6.6px — two per
      // cent of its own length — over nearly twelve seconds, which is not a
      // sway, it's a straight line with a rounding error. Slowing the RATE for
      // ballads then finished the job and the curtain read as frozen.
      //
      // The error was treating "calm" as "less". A slow song doesn't want
      // smaller movement, it wants LONGER movement: wide, unhurried arcs, the
      // way anything heavy moves slowly. So calm now WIDENS the swing while the
      // tempo keeps it slow, which is what swaying actually is.
      // Wide at the bass end, narrow at the treble end — a third again wider
      // for a low cord, a little over half for a high one — on top of the
      // level, which still says how much of that swing the band is using.
      const swayAmp = cordSwayAmp(s, calm, hold, closing);
      const x0 = s.x01*w;
      const bright = (0.3 + cov*0.5 + moodEnergy*0.5 + chorusness*0.45 + surge*0.6 + hold*0.25)*bandLight
                     * s.litSmooth * (0.34 + 0.66*s.depthScale) * (0.94 + arc*0.10) * (1 - closing*0.35)
                     * (1 + CURTAIN_BREATH*cordBreath(s, x0, now, dt))    // the words' breath, when a line has just begun
                     * (1 + stardustCordGlow(x0))                         // a held note in a solo, lighting the cords near it
                     * cmood.light;                                       // Mood Mode's mood (1 unless it is on)
      // The cord's line, computed once and used by both passes. The sway is a
      // pair of sin() calls per point and there was never a reason to pay for
      // the whole polyline twice.
      for(let j=0;j<=segs;j++){
        const t = j/segs;
        curtainPts[j*2]   = x0 + (j === 0 ? 0 : cordSway(s, t, swayAmp));
        curtainPts[j*2+1] = t*len;
      }
      // Depth as FOCUS. A far cord shouldn't only be smaller and dimmer, it
      // should be out of focus — and there's no blur to spend here (ctx.filter
      // per strand is far too expensive, and blur isn't how anything in this app
      // glows). The two passes already there do the job: distance widens the
      // soft halo and dissolves the hard core into it, which is what an
      // unfocused light actually looks like. Near cords keep a tight bright core
      // inside a narrow halo and read as sharp, right at the front of the room.
      const soft = s.soft;
      const rgb = R + ',' + G + ',' + B;
      // The core: the cord's own hue at a higher lightness, the tube's hot
      // centre inside a halo of pure colour. Near cords run hotter; a far one
      // is mostly halo, which is what out of focus looks like.
      const [cR,cG,cB] = hslToRgb(hsl[0], 1, Math.min(0.86, hsl[2] + 0.2 + (1 - soft)*0.14));
      const coreRgb = cR + ',' + cG + ',' + cB;
      const tipX = curtainPts[segs*2], tipY = curtainPts[segs*2+1];
      for(let pass=0; pass<2; pass++){
        const halo = pass === 0;
        // Thickness follows the band too: a loud band's cords are heavier and
        // throw a wider halo; a quiet band's are threads.
        ctx.lineWidth = (halo ? s.width*(6 + soft*6)
                              : s.width*(1.15 - soft*0.35)) * s.depthScale * (0.5 + cov*0.8) * cordThin;
        const pa = Math.min(0.95, halo ? bright*(0.36 + soft*0.12)
                                       : bright*0.95*(1 - soft*0.5));
        if(pa < 0.004) continue;
        // The halo is stroked with flat caps. Its top fade is a run of short
        // separate strokes (see strokeCord), and round caps on a line this wide
        // overlap their neighbours — additive, that doubled the light at every
        // join and the fade read as a string of beads. Flat caps abut. The tip
        // gets its round end back by hand, one disc, so a dark bulb doesn't
        // leave a cut end showing.
        ctx.lineCap = halo ? 'butt' : 'round';
        strokeCord(curtainPts, segs, halo ? rgb : coreRgb, pa, len);
        if(halo){
          ctx.fillStyle = 'rgba(' + rgb + ',' + pa.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(tipX, tipY, ctx.lineWidth*0.5, 0, Math.PI*2); ctx.fill();
        }
      }
      // noted for the light it throws on the wall behind (paintCordLight, next wipe)
      if(cordTipN < 60*6){ cordTips[cordTipN++] = tipX; cordTips[cordTipN++] = tipY; cordTips[cordTipN++] = R; cordTips[cordTipN++] = G; cordTips[cordTipN++] = B; cordTips[cordTipN++] = Math.min(1.5, bright); }
      // White flecks at the tips, struck off the treble. At 55% of frames per lit
      // cord this was the fastest thing in the scene by a distance — a strobe
      // laid over music that has no strobe in it. A ballad keeps a fifth of it:
      // an occasional glint, which is all it was ever meant to be.
      // ...and they gather where the treble lives: full rate at the right edge,
      // a quarter of it on the bass side.
      if(trebLvl > 0.05 + calm*0.06 && Math.random() < 0.55*(1 - calm*0.78)*s.litSmooth*(0.25 + 0.75*s.bw[2])){
        ctx.fillStyle = 'rgba(' + ICE_RGB + ',' + (0.3 + Math.random()*trebLvl*0.7).toFixed(3) + ')';
        ctx.fillRect(tipX - 1.5, tipY - 1.5, 3, 3);
      }
      // The tip lights, moving in whichever way the curtain has currently decided
      // on (see BULB_MOVES above) — a travelling band, a ripple opening from a
      // point, a wave coming forward out of the depth, one shared breath on the
      // beat, a field of separate lamps, or two crests crossing. Whatever the
      // shape, the troughs still fall to nothing: cords between crests genuinely
      // go dark and the light passes through them like a pulse down a wire.
      // Each bulb burns in its OWN cord's colour, so it reads as that cord
      // lighting up rather than a white light passing over it.
      let wave = bulbWave(bulbMove, s, now, bulbDir, bulbCentre);
      if(bulbBlend < 0.999){                                // mid-handover: the two movements overlap
        wave = bulbWave(bulbPrevMove, s, now, bulbPrevDir, bulbPrevCentre)*(1 - bulbBlend) + wave*bulbBlend;
      }
      // On a held note the travelling pattern gives way and every bulb simply
      // stays lit. The room stops chasing and listens — which is the whole
      // point, and it's legible instantly without anyone explaining it.
      if(hold > 0.01) wave = Math.max(wave, hold*0.5);
      const sparkA = (0.16 + cov*0.9) * s.litSmooth * wave; // always gently there, blooms with the room
      if(sparkA > 0.02){
        // The bulb burns in the cord's own pure hue — and on a held note every
        // bulb turns amethyst together (CURTAIN_AMETHYST_HUE), so the room
        // visibly changes colour the moment the singer sits on a note.
        const bh = hsl[0] + (CURTAIN_AMETHYST_HUE - hsl[0])*hold*0.85;
        // ...deep blue on the bass side, and on the treble side catching ice as the highs come in
        const ice = clamp01(trebLvl*1.4)*s.bw[2]*0.65;
        const [sr,sg,sb] = tintRgb(tintRgb(hslToRgb(bh, 1, 0.5), CURTAIN_DEEP, deep), CURTAIN_ICE, ice);
        const r = (1.8 + cov*5.5 + wave*1.6) * s.depthScale;
        // A soft pool of its colour around the bulb — the same baked sprite the
        // tips throw on the wall, one drawImage — in place of a flat disc.
        const gr = r*4.2;
        ctx.globalAlpha = Math.min(0.9, sparkA*0.85);
        ctx.drawImage(cordLightFor(sr, sg, sb), tipX - gr, tipY - gr, gr*2, gr*2);
        ctx.globalAlpha = 1;
        // ...and the hot centre: the hue lit almost to white, never past it.
        const [hr,hg,hb] = hslToRgb(bh, 1, 0.78 + hold*0.08);
        ctx.beginPath();
        ctx.fillStyle = 'rgba('+hr+','+hg+','+hb+','+Math.min(0.95,sparkA).toFixed(3)+')';
        ctx.arc(tipX, tipY, r, 0, Math.PI*2);
        ctx.fill();
      }
      // Reach: on a real vocal swell (not just any voice, a real one — vSteady
      // has to actually climb past 0.55), a lit cord occasionally leans its
      // tip toward its nearest neighbor. Rare on purpose (a tiny per-frame
      // chance while the gate holds) so it reads as a moment, not a tic; eased
      // in and released the same slow way everything else here is, so it curls
      // and lets go rather than snapping. If the neighbor happens to reach
      // back at the same time, the two tendrils simply overlap where they
      // meet — additive blending does the "touching" for free.
      // Light gathering at the tip, ready to let go. Only from cords that are
      // genuinely lit, more readily while the singer holds a note — so the room
      // drips when the song leans on you, which is the point. The rate is per
      // CORD, so a wider curtain drips more often — which is right: it's more
      // light, not a faster scene. Tuned by watching, not by taste: the first
      // rate gave two drops in twenty-two seconds, which fills nothing.
      // ...and it lets go ON the song now. The rate is the same on average; what
      // changed is WHEN inside the bar it happens — see beatProximity. A drop
      // falls for a couple of seconds, so this doesn't put impacts on the beat,
      // it puts departures there, which is the half you actually watch.
      // A slow song waits longer between drops; a held note is the one thing
      // that hurries them, because that's the moment the scene is FOR. The gap
      // is a floor, not a metronome — the dice below still decide when inside
      // the window it actually happens, so the spacing stays irregular.
      if(curtainDrips.length < DRIP_MAX && bright > 0.22 &&
         now - lastDripAt[s.region] > DRIP_MIN_GAP_MS*1.5*(1 + calm*0.8)/(0.6 + hold*1.4)/cmood.drips &&
         Math.random() < 0.00012*cmood.drips*(0.15 + cov*1.4 + hold*1.5)*(0.4 + beatPull*2.4)){   // (a sad mood in Mood Mode lets go more often)
        const d = takeDrip();
        d.x = tipX; d.y = tipY;
        d.vx = (Math.random()-0.5)*0.005; d.vy = 0.010;
        d.R = R; d.G = G; d.B = B;
        d.scale = 0.55 + s.depthScale*0.75;
        d.age = 0; d.swell = 500 + Math.random()*700; d.grow = 0;
        d.floorY = dripFloor(s.depthScale, h);
        curtainDrips.push(d);
        lastDripAt[s.region] = now;
      }
      // The meeting. This existed already but on a 0.00002 per-frame chance
      // gated behind vSteady > 0.55 — a lottery almost nobody ever won, which is
      // a shame, because two lights finding each other is the most on-the-nose
      // image this scene has for the music it gets played with. It now happens
      // when the singer HOLDS a note, both cords lean (each pointing at the
      // other), they touch for a couple of seconds, and they part. Still rare —
      // roughly one meeting every ten seconds or so of held singing, and only
      // between cords that are both properly lit.
      // ...and only in the VOICE region. Two cords finding each other on a held
      // note is the singer's image; at the bass end it's just two cords touching.
      const neighbor = curtainStrands[s.ci+1];
      if(neighbor && neighbor.litSmooth > 0.5 && s.litSmooth > 0.5 && s.bw[1] > 0.5){
        if(!s.reaching && !neighbor.reaching && hold > 0.25 && Math.random() < 0.00004*hold){
          const until = now + 1800 + Math.random()*1400;
          s.reaching = true; s.reachUntil = until; s.reachTo = s.ci+1;
          neighbor.reaching = true; neighbor.reachUntil = until; neighbor.reachTo = s.ci; // it leans back
        }
      }
      s.reachSmooth += ((s.reaching ? 1 : 0) - s.reachSmooth) * 0.025;
      if(!s.reaching && s.reachSmooth <= 0.01) s.reachTo = -1;   // faded out — now it's over
      const partner = curtainStrands[s.reachTo];
      if(s.reachSmooth > 0.01 && partner){
        const nTipSway = cordSway(partner, 1, cordSwayAmp(partner, calm, hold, closing));
        const nTipX = partner.x01*w + nTipSway;
        // Half the gap each, so the two tips actually meet in the middle
        // instead of one landing short of the other.
        const endX = tipX + (nTipX-tipX)*0.5*s.reachSmooth;
        const endY = tipY - 10*s.reachSmooth;
        const midX = tipX + (endX-tipX)*0.5;
        const midY = tipY - 16*s.reachSmooth; // arches up as it curls, not a straight lean
        ctx.lineWidth = Math.max(0.5, s.width*1.1);
        ctx.strokeStyle = 'rgba('+coreRgb+','+(bright*0.85*s.reachSmooth).toFixed(3)+')';   // the hot core reaches, so the touch is the brightest thing on the cord
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
      }
      // Magic blooms: rare and special — a little flower quietly opens along
      // the cord and dissolves a few seconds later. More likely when the
      // section is full (moodEnergy) and the voice is present (vSteady) —
      // the same slow-settled levels as everything else here, so it never
      // reads as triggered by a single note, just as the song feeling magical.
      const magicChance = 0.00003 * cmood.blooms * s.litSmooth * (0.3 + moodEnergy*0.5 + cov*0.6 + chorusness*0.8 + surge*3 + hold*2.5); // choruses, a fresh drop, and a held note bloom more
      if(curtainBlooms.length < 14 && Math.random() < magicChance){
        const bt = 0.35 + Math.random()*0.6; // somewhere along the lower two-thirds of the cord
        const bsway = cordSway(s, bt, swayAmp);
        const [bh, bs, bl] = curtainHsl(hueOff, 1, Math.min(0.7, s.light+0.12));   // full chroma, like everything else here now
        curtainBlooms.push({
          x: x0+bsway, y: bt*len, hue: bh, sat: bs, light: bl,
          petals: 5+Math.floor(Math.random()*3), size: 10+Math.random()*11,
          rot: Math.random()*Math.PI*2, born: now,
        });
      }
    }
    updateCurtainDrips(dt, h);
    drawCurtainDrips(water.on() ? 'beads' : 'all');   // with water, the landings are painted on it (drawWater)
    curtainBlooms = curtainBlooms.filter(b => drawCurtainBloom(b, now));
    ctx.restore();
    drawStardust(now, dt, 'front');  // ...and the motes in front of them
    // A faint warmth rising from below — bass gives the curtains a floor to hang from.
    // Driven by the song's slow mood now, not the bass — so this floor-warmth
    // breathes with the section instead of pulsing on every kick.
    // The ripple pushed into the floor by everything that has just landed. The
    // warmth was purely a function of the section read; now an arrival actually
    // does something to the room it arrives in, and a run of them during a
    // chorus lifts the whole floor rather than each drop flashing on its own.
    const glowA = Math.min(0.45, 0.06 + moodEnergy*0.5 + chorusness*0.2
                                 + curtainFloorPulse*0.14)*(1 - picture.on()*BG_FLOOR_TRIM);   // held back over a picture (see BG_FLOOR_TRIM); the plain Curtains get all of it
    // Where the sound's weight sits, left to right: the three regions' centres
    // weighed by their settled levels. A bass-heavy track puts the warmth under
    // the bass end, where the drops are landing anyway; a bright one walks it
    // toward the treble end. Eased over a few seconds like everything else in
    // the room, so it drifts rather than slides.
    const wsum = bSteady + vSteady + tSteady;
    const fxTarget = wsum > 0.02 ? (0.10*bSteady + 0.5*vSteady + 0.9*tSteady)/wsum : 0.5;
    if(drawCurtainsIntelligent._fx === undefined) drawCurtainsIntelligent._fx = fxTarget;
    drawCurtainsIntelligent._fx += (fxTarget - drawCurtainsIntelligent._fx) * 0.01;
    const fx = w*drawCurtainsIntelligent._fx;
    const g = ctx.createRadialGradient(fx, h*1.05, 0, fx, h*1.05, w*0.85);
    // Sits exactly on the section's colour (no spread) — the floor-warmth IS the
    // mood, so it leads the room emerald→violet→rose along with everything else.
    // Pure hue, half lightness: it can stack on the glow field and the smoke all
    // night and never turn the floor white.
    const [pr,pg,pb] = curtainRgb(0, 1, 0.5);
    g.addColorStop(0, 'rgba('+pr+','+pg+','+pb+','+glowA.toFixed(3)+')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
    drawCurtainSmoke(dt, now, vSteady, bSteady, tSteady, surge);   // coloured smoke, over the cords — lifts toward the voice, thickens under the loud band
  }
  // ---- Stardust: purple and white dust among the cords ------------------------
  // A few hundred purple and white motes drifting slowly between the cords, each
  // around its own home, never wrapping and never hurrying. The ear below also
  // reads a MELANCHOLY SOLO — a lead line standing out above the mix in the
  // guitar's range (about 300 Hz to 3 kHz), held long, bent and shaken, in a
  // slow song in a minor-leaning key. That read (sd.level) tints the room
  // amethyst or crimson (see curtainAmethyst); the dust itself never forms a
  // shape. While a solo plays, a held note lifts the cords near it (its pitch
  // sets where, low on the left and high on the right) and a bend sends a ripple
  // through the dust.
  // The tunables, in one place.
  const STARDUST = {
    F0_LO: 57, F0_HI: 96,  // the notes the lead line is looked for on (MIDI: A3 ≈ 220 Hz to C7 ≈ 2 kHz, harmonics up past 3 kHz)
    STAND_MED_DB: 14,      // a line stands out when its harmonics sum this far (dB) over the typical note in the range...
    STAND_2ND_DB: 2.5,     // ...and this far over the next strongest unrelated note: a chord's notes sit level, a lead stands over them
    FLOOR_DB: -68,         // the range has to be at least this loud (dB) at all, so a quiet room never reads as a solo
    LINE_IN: 0.15,         // how much of the time a line has to stand out before it counts as a solo at all...
    LINE_FULL: 0.5,        // ...and at which it counts fully
    NOTE_SAME: 2.2,        // semitones: closer than this to the held note is the same note (vibrato, a bend up to a whole step)
    NOTE_GAP_MS: 260,      // a break this short (a pick stroke, the drums covering it) doesn't end a note
    BEND_MIN: 0.9,         // semitones of one-way glide that make a bend
    SOLO_RISE_S: 1.5, SOLO_FALL_S: 3.0,   // how fast the solo read climbs, and lets go
    LEVEL_RISE_S: 2.0, LEVEL_FALL_S: 5.5, // the melancholy solo level: slow to rise, slower to fall
    CORD_GLOW: 0.9,        // how much brighter a cord gets right over a held note
    CORD_GLOW_W: 0.08,     // ...and how far either side it reaches (fraction of the width)
    PURPLE: [150, 30, 255], LAVENDER: [200, 120, 255], WHITE: [255, 250, 255],   // electric violet, lit violet, white
    SHOW_DUST: false,      // the drifting motes themselves: off for now (too many particles on screen). The solo
                           // read still runs, so the amethyst/crimson/gold colours and the cord glow keep working.
  };
  const sd = {
    // the ear
    midi: 0, has: false, noteMidi: 0, noteMs: 0, gapMs: 0, avgNote: 0, lead: 0, stand: 0,
    glide: 0, glideDir: 0, lastMidi: 0,
    chroma: new Float32Array(12), bass: new Float32Array(12), chromaAt: 0, minor: 0.5, key: '',
    solo: 0, mel: 0.3, slow: 0.5, level: 0,
    glowX: 0.5, glowAmt: 0,
    // the dust
    parts: [], rm: false, built: false, sprites: null,
    ripples: [], clock: 0,
  };
  // A track change: the read starts over — this song's key, its notes.
  function stardustReset(){
    sd.chroma.fill(0); sd.bass.fill(0); sd.minor = 0.5; sd.key = ''; sd.avgNote = 0; sd.noteMs = 0; sd.lead = 0; sd.stand = 0;
    sd.solo = 0; sd.mel = 0.3; sd.has = false; sd.glowAmt = 0; sd.ripples.length = 0;
  }

  // Krumhansl–Kessler key profiles: how strongly each scale degree belongs to
  // a major and to a minor key. The chroma below is scored against all 24.
  const SD_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const SD_MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  const SD_NOTE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  function sdCorr(chroma, prof, root){
    let mx = 0, my = 0;
    for(let i = 0; i < 12; i++){ mx += chroma[i]; my += prof[i]; }
    mx /= 12; my /= 12;
    let sxy = 0, sxx = 0, syy = 0;
    for(let i = 0; i < 12; i++){
      const x = chroma[(i + root) % 12] - mx, y = prof[i] - my;
      sxy += x*y; sxx += x*x; syy += y*y;
    }
    return sxx > 0 ? sxy/Math.sqrt(sxx*syy) : 0;
  }
  // (Is a singer on right now? The page knows, from the lyrics: sdSinging, in sound_studio.html, handed over as this is made.)

  // The spectrum in decibels, unclipped. The byte spectrum everything else reads
  // tops out at -30 dB, and a mastered song's loud notes sit right up there —
  // so in the bytes a lead and the band behind it both read 255, and nothing
  // stands out from anything. The float copy keeps the difference.
  let sdDb = null, sdAmp = null;
  const SD_W = [1, 0.8, 0.6, 0.45];                       // each harmonic's weight in a note's strength
  const sdSal = new Float32Array(Math.round((STARDUST.F0_HI - STARDUST.F0_LO)*4) + 1);
  const sdSorted = new Float32Array(sdSal.length);
  // One frame of the lead read: for every candidate note a quarter-semitone
  // apart, the summed strength of its first four harmonics. A lead guitar's
  // note is the one whose harmonics all ring at once, well above the typical
  // note in the range and above the next strongest note that isn't the same
  // pitch an octave or a twelfth away. Returns how far it stands out (0..1),
  // and leaves its pitch, refined between grid steps, in sdSalMidi.
  let sdSalMidi = 0;
  function sdStandout(binHz){
    const an = ears().analyser, n = an.frequencyBinCount;
    if(!sdDb || sdDb.length !== n){ sdDb = new Float32Array(n); sdAmp = new Float32Array(n); }
    an.getFloatFrequencyData(sdDb);
    let loud = -200;
    const lo = Math.floor(300/binHz), hi = Math.min(n - 1, Math.ceil(3000/binHz));
    for(let i = 0; i < n; i++){
      const d = sdDb[i] > -140 ? sdDb[i] : -140;
      sdAmp[i] = Math.pow(10, d/20);
      if(i >= lo && i <= hi && d > loud) loud = d;
    }
    if(loud < STARDUST.FLOOR_DB) return 0;
    let best = 0, bi = 0;
    for(let k = 0; k < sdSal.length; k++){
      const f0 = 440*Math.pow(2, (STARDUST.F0_LO + k/4 - 69)/12);
      let s = 0;
      for(let h = 1; h <= 4; h++){
        const x = f0*h/binHz, i = x | 0;
        if(i < 1 || i >= n - 1) break;
        s += SD_W[h - 1]*(sdAmp[i] > sdAmp[i + 1] ? sdAmp[i] : sdAmp[i + 1]);
      }
      sdSal[k] = s;
      if(s > best){ best = s; bi = k; }
    }
    if(!(best > 0)) return 0;
    sdSorted.set(sdSal); sdSorted.sort();
    const med = sdSorted[sdSorted.length >> 1];
    let second = 0;
    for(let k = 0; k < sdSal.length; k++){
      const d = Math.abs(k - bi)/4, dm = Math.min(d, Math.abs(d - 12), Math.abs(d - 19), Math.abs(d - 24));
      if(dm >= 1.5 && sdSal[k] > second) second = sdSal[k];
    }
    // the pitch between grid steps, from the curve's shape either side of the top
    let off = 0;
    if(bi > 0 && bi < sdSal.length - 1){
      const a = sdSal[bi - 1], b = sdSal[bi], c = sdSal[bi + 1], den = a - 2*b + c;
      if(den < 0) off = Math.max(-0.5, Math.min(0.5, 0.5*(a - c)/den));
    }
    sdSalMidi = STARDUST.F0_LO + (bi + off)/4;
    const overMed = 20*Math.log10(best/Math.max(1e-12, med)), over2nd = 20*Math.log10(best/Math.max(1e-12, second));
    return 0.5*clamp01((overMed - STARDUST.STAND_MED_DB)/4) + 0.5*clamp01((over2nd - STARDUST.STAND_2ND_DB)/4);
  }
  // Two pitches as the same note, an octave either way included: the strongest
  // candidate can jump an octave between frames on one sustained note.
  function sdNoteDist(a, b){ const d = Math.abs(a - b); return Math.min(d, Math.abs(d - 12)); }
  function sdEndNote(){ if(sd.noteMs > 250) sd.avgNote += (Math.min(3000, sd.noteMs) - sd.avgNote)*0.18; }

  // The ear: once a frame. How much a lead line stands out, its pitch — how
  // long each note holds, whether it bends — and, slowly, which pitch classes
  // the song keeps returning to, for the key.
  function stardustListen(dt, now){
    const viz = ears(), playing = !!(fr.playing && viz && viz.freqData && viz.analyser);
    if(playing){
      const fd = viz.freqData, binHz = viz.binHz || 21.5;
      const stand = sdStandout(binHz);
      sd.stand = stand;
      const present = stand > 0.35;
      if(present){
        const m = sdSalMidi;
        if(!sd.has || sdNoteDist(m, sd.midi) > 1.6){
          if(sd.has && sdNoteDist(m, sd.noteMidi) < STARDUST.NOTE_SAME){
            // the same note, the pitch read an octave off for a moment: keep holding
            sd.noteMs += dt;
          } else {
            if(sd.has) sdEndNote();
            sd.midi = sd.noteMidi = sd.lastMidi = m; sd.noteMs = 0; sd.glide = 0; sd.glideDir = 0;
          }
        } else {
          // an octave flip is folded back onto the line before it is followed
          const mm = Math.abs(m - sd.midi) > 6 ? m + (m > sd.midi ? -12 : 12) : m;
          sd.midi += (mm - sd.midi)*0.35;               // steadies the frame-to-frame jitter
          const step = sd.midi - sd.lastMidi; sd.lastMidi = sd.midi;
          // A bend is a glide in ONE direction; vibrato keeps turning round, so
          // its glide restarts every half-cycle and never gets far.
          const dir = step > 0.004 ? 1 : step < -0.004 ? -1 : 0;
          if(dir && dir !== sd.glideDir){ sd.glideDir = dir; sd.glide = 0; }
          sd.glide += Math.abs(step);
          if(sd.glide >= STARDUST.BEND_MIN && sd.noteMs > 120){ stardustBend(sd.glide); sd.glide = -2; }   // one ripple per bend
          if(sdNoteDist(sd.midi, sd.noteMidi) < STARDUST.NOTE_SAME){   // vibrato and bends keep the note going
            sd.noteMs += dt;
            sd.noteMidi += (sd.midi - sd.noteMidi)*Math.min(1, dt/600);
          } else { sdEndNote(); sd.noteMidi = sd.midi; sd.noteMs = 0; }
        }
        sd.has = true; sd.gapMs = 0;
      } else if(sd.has){
        sd.noteMs += dt;                                  // a short break is still the note ringing
        if((sd.gapMs += dt) > STARDUST.NOTE_GAP_MS){ sdEndNote(); sd.has = false; sd.noteMs = 0; }
      }
      // How much a line stands out, over a second and a half.
      sd.lead += (stand - sd.lead)*(1 - Math.exp(-dt/1500));
      // The key, four times a second, over a long memory (~20 s): the pitch
      // classes this song keeps landing on, from 250 Hz up where the bins are
      // narrow enough to tell neighbouring notes apart — plus, separately, the
      // bass, which is what tells a minor key from its relative major (B minor
      // and D major share every note; the bass keeps landing on B or on D).
      if(now - sd.chromaAt > 250){
        // From the spectrum's PEAKS, each placed between its bins: down where a
        // bin is about a semitone wide, rounding bin centres to notes lands
        // every low note on the same few pitch classes.
        const frame = sdFrameChroma, bass = sdFrameBass, db = sdDb; frame.fill(0); bass.fill(0);
        const bLo = Math.max(2, Math.floor(80/binHz)), cLo = Math.ceil(250/binHz), cHi = Math.min(db.length - 1, Math.floor(2500/binHz));
        for(let i = bLo; i < cHi; i++){
          const b = db[i];
          if(b < -80 || b <= db[i - 1] || b < db[i + 1]) continue;
          const a = db[i - 1], c = db[i + 1], den = a - 2*b + c;
          const off = den < 0 ? Math.max(-0.5, Math.min(0.5, 0.5*(a - c)/den)) : 0;
          const pc = ((Math.round(69 + 12*Math.log2((i + off)*binHz/440)) % 12) + 12) % 12;
          const v = (b + 80)*(b + 80);
          if(i < cLo) bass[pc] += v; else frame[pc] += v;
        }
        const decay = Math.exp(-(now - sd.chromaAt)/20000);
        for(let i = 0; i < 12; i++){ sd.chroma[i] = sd.chroma[i]*decay + frame[i]*(1 - decay); sd.bass[i] = sd.bass[i]*decay + bass[i]*(1 - decay); }
        sd.chromaAt = now;
        let maj = -1, min = -1, rMaj = 0, rMin = 0;
        for(let r = 0; r < 12; r++){
          const a = sdCorr(sd.chroma, SD_MAJOR, r), b = sdCorr(sd.chroma, SD_MINOR, r);
          if(a > maj){ maj = a; rMaj = r; }
          if(b > min){ min = b; rMin = r; }
        }
        let lean = (min - maj)*5;
        if(rMaj === (rMin + 3) % 12){
          const bm = sd.bass[rMin], bM = sd.bass[rMaj];
          lean += 0.8*(bm - bM)/(bm + bM + 1e-6);         // relatives: the bass's home note decides
        }
        sd.minor += (clamp01(0.5 + lean) - sd.minor)*0.08;
        sd.key = sd.minor >= 0.5 ? SD_NOTE[rMin] + ' minor' : SD_NOTE[rMaj] + ' major';
      }
    } else if(sd.has){ sd.has = false; sd.noteMs = 0; }
    // Solo: a line standing out, and holding — a note held now, or long notes lately.
    const holdNow = sd.has ? clamp01((sd.noteMs - 250)/700) : 0;
    const longLately = clamp01((sd.avgNote - 250)/800);
    let soloRaw = clamp01((sd.lead - STARDUST.LINE_IN)/(STARDUST.LINE_FULL - STARDUST.LINE_IN)) * (0.5 + 0.5*Math.max(holdNow, longLately));
    if(sdSinging()) soloRaw *= 0.3;
    sd.solo += (soloRaw - sd.solo)*(1 - Math.exp(-dt/((soloRaw > sd.solo ? STARDUST.SOLO_RISE_S : STARDUST.SOLO_FALL_S)*1000)));
    // Melancholy: slow, long, minor.
    const bpm = pulseMs ? 60000/pulseMs : 0;
    sd.slow = bpm ? clamp01((125 - bpm)/55) : 0.5;
    const melRaw = 0.4*sd.slow + 0.25*longLately + 0.35*sd.minor;
    sd.mel += (melRaw - sd.mel)*(1 - Math.exp(-dt/4000));
    // The melancholy solo level: a solo, weighed by how sad it is — a clear
    // solo in an ordinary sad song fills it most of the way.
    const target = playing ? clamp01(sd.solo*(0.5 + 0.75*sd.mel)) : 0;
    sd.level += (target - sd.level)*(1 - Math.exp(-dt/((target > sd.level ? STARDUST.LEVEL_RISE_S : STARDUST.LEVEL_FALL_S)*1000)));
    // The held note's place in the room, and how much it lights the cords there.
    // Only while a solo is under way: in a calm passage the cords keep to themselves.
    if(sd.has) sd.glowX += (clamp01((sd.noteMidi - 60)/32) - sd.glowX)*Math.min(1, dt/250);
    const glowT = holdNow*clamp01(Math.max(sd.level*1.6, sd.solo*0.6));
    sd.glowAmt += (glowT - sd.glowAmt)*Math.min(1, dt/(glowT > sd.glowAmt ? 300 : 900));
    if(sdPanel.el && !sdPanel.el.hidden && now - sdPanel.at > 200){ sdPanel.at = now; sdPanelPaint(); }
  }
  const sdFrameChroma = new Float32Array(12), sdFrameBass = new Float32Array(12);

  // G: a small readout of the read, live — hidden until asked for (or opened by
  // ?stardustcheck on the address). The two numbers the solo level answers to,
  // solo and melancholy, as bars; under them what each is made of.
  const sdPanel = { el: null, at: 0, rows: null };
  function sdPanelToggle(on){
    if(!sdPanel.el){
      const el = doc.createElement('div');
      el.id = 'sdPanel';
      el.setAttribute('aria-live', 'off');
      el.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:60;'
        + 'width:min(240px,calc(100vw - 24px));padding:10px 12px;border-radius:10px;background:rgba(14,10,24,.78);border:1px solid rgba(180,140,255,.28);'
        + 'color:#e9e2f8;font:11px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;pointer-events:none;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
      const bar = (id, label) => '<div style="display:flex;justify-content:space-between"><span>' + label + '</span><b id="' + id + 'V">0.00</b></div>'
        + '<div style="height:5px;margin:2px 0 6px;border-radius:3px;background:rgba(255,255,255,.1)"><div id="' + id + 'B" style="height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#a85cff,#fff)"></div></div>';
      el.innerHTML = '<div style="margin-bottom:6px;letter-spacing:.08em;color:#b48cff">✦ STARDUST</div>'
        + bar('sdSolo', 'solo') + bar('sdMel', 'melancholy') + bar('sdLvl', 'level')
        + '<div id="sdParts" style="color:#a99fc0"></div>';
      doc.body.appendChild(el);
      sdPanel.el = el;
      sdPanel.rows = ['sdSolo', 'sdMel', 'sdLvl'].map(id => [doc.getElementById(id + 'V'), doc.getElementById(id + 'B')]);
      sdPanel.parts = doc.getElementById('sdParts');
    }
    sdPanel.el.hidden = !on;
    if(on) sdPanelPaint();
  }
  function sdPanelPaint(){
    [sd.solo, sd.mel, sd.level].forEach((v, i) => {
      sdPanel.rows[i][0].textContent = v.toFixed(2);
      sdPanel.rows[i][1].style.width = (clamp01(v)*100).toFixed(0) + '%';
    });
    const bpm = pulseMs ? Math.round(60000/pulseMs) : '–';
    sdPanel.parts.innerHTML = 'line ' + sd.lead.toFixed(2) + ' · now ' + sd.stand.toFixed(2)
      + '<br>note ' + (sd.has ? (sd.noteMs/1000).toFixed(1) + ' s' : '–') + ' · long ' + (sd.avgNote/1000).toFixed(1) + ' s'
      + '<br>' + bpm + ' bpm · ' + (sd.key || 'key –') + ' (' + sd.minor.toFixed(2) + ')'
      + '<br>mood ' + mood().toFixed(2) + ' · peak ' + curtainPeak.toFixed(2) + ' · amethyst ' + curtainAmethyst.toFixed(2)
      + '<br>major ' + curtainGold.toFixed(2) + ' · deep ' + curtainDeep.toFixed(2)
      + '<br>' + Math.round(screenPace().fps) + ' fps · picture ' + screenPace().scale.toFixed(2) + '×'
      + (sdSinging() ? '<br>singing: solo held back' : '');
  }
  // How much brighter a cord hanging at x (CSS px) is, from the held note.
  function stardustCordGlow(x){
    if(sd.glowAmt < 0.01) return 0;
    const d = (x/viewW - sd.glowX)/STARDUST.CORD_GLOW_W;
    return STARDUST.CORD_GLOW*sd.glowAmt*Math.exp(-d*d);
  }
  // A bend: a ring of displacement opening through the dust from where the note lives.
  function stardustBend(glide){
    if(reduceMotion || sd.ripples.length >= 4) return;
    const S = sdSize();
    const x = sd.glowX*viewW, y = viewH*0.45;
    sd.ripples.push({ x, y, t: 0, amp: Math.min(16, 6 + glide*4)*(S/420), gate: clamp01(Math.max(sd.solo, sd.level*1.4)) });
  }
  function sdSize(){ return Math.min(viewW*0.82, viewH*0.56, 640); }

  function buildStardust(){
    sd.rm = reduceMotion; sd.built = true;
    const n = Math.round(Math.max(300, Math.min(520, viewW*viewH/2600))*(reduceMotion ? 0.6 : 1));
    const parts = [];
    for(let i = 0; i < n; i++){
      parts.push({
        hx: Math.random(), hy: 0.04 + Math.random()*0.92,
        ax: 0.02 + Math.random()*0.06, ay: 0.015 + Math.random()*0.05,
        fx: 0.00002 + Math.random()*0.00005, fy: 0.000015 + Math.random()*0.00004,
        px: Math.random()*6.283, py: Math.random()*6.283,
        tw: Math.random()*6.283, tws: 0.0004 + Math.random()*0.0009,
        size: 0.7 + Math.pow(Math.random(), 2)*2.0,
        tint: Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? 1 : 2,   // purple, lavender, white
        back: Math.random() < 0.5,          // drifts behind the cords, or in front
      });
    }
    sd.parts = parts;
  }

  // Three tints (purple, lavender, white), baked once as soft glows: a white
  // core inside full-strength colour, so a mote reads as a lit point of violet
  // rather than a pale smudge.
  function sdSprites(){
    if(sd.sprites) return sd.sprites;
    sd.sprites = [STARDUST.PURPLE, STARDUST.LAVENDER, STARDUST.WHITE].map(([r, g, b]) => {
      const c = doc.createElement('canvas'); c.width = c.height = 32;
      const x = c.getContext('2d'), rg = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.13, 'rgba(255,255,255,0.9)');
      rg.addColorStop(0.24, 'rgba(' + r + ',' + g + ',' + b + ',1)');
      rg.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',0.3)');
      rg.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      x.fillStyle = rg; x.fillRect(0, 0, 32, 32);
      return c;
    });
    return sd.sprites;
  }

  // Two passes a frame: 'back' before the cords (it also listens and moves
  // everything), 'front' after them.
  function drawStardust(now, dt, pass){
    // Built once: everything is laid out in fractions of the screen, so a resize
    // only stretches it. Reduced motion is the one thing that changes the count.
    if(!sd.built || sd.rm !== reduceMotion) buildStardust();
    const back = pass === 'back';
    if(back){
      stardustListen(dt, now);
      sd.clock += dt*(reduceMotion ? 0.3 : 1);
      for(const r of sd.ripples) r.t += dt;
      if(sd.ripples.length && sd.ripples[0].t > 2600) sd.ripples.shift();
    }
    if(!STARDUST.SHOW_DUST) return;   // listening only: no motes drawn
    const w = viewW, h = viewH;
    const spr = sdSprites(), clk = sd.clock;
    const calmA = 0.55 + 0.4*moodEnergy;               // the drifting dust's own light: lit, and fuller with the room
    const glowOn = sd.glowAmt > 0.02, gx = sd.glowX*w;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for(const p of sd.parts){
      if(back !== p.back) continue;
      // where it drifts: a slow loop around its home, never wrapping
      const dx = (p.hx + Math.sin(clk*p.fx + p.px)*p.ax)*w;
      const dy = (p.hy + Math.sin(clk*p.fy + p.py)*p.ay)*h;
      const twk = 0.55 + 0.45*Math.sin(clk*p.tws + p.tw);
      let x = dx, a = calmA*twk;
      // a held note: dust near it brightens along with the cords
      if(glowOn){ const d = (x - gx)/(w*STARDUST.CORD_GLOW_W*1.4); a *= 1 + 0.7*sd.glowAmt*Math.exp(-d*d); }
      if(a < 0.01) continue;
      x = sdRipX(x, dy);
      sdDot(spr[p.tint], x, sdRipY, p.size, a);
    }
    ctx.restore();
  }
  // Bends: rings travelling out through the dust. Returns the moved x and
  // leaves the moved y in sdRipY (no object per mote per frame). A ring eases in
  // over its first quarter second: it used to start at full strength, and every
  // bend kicked the dust near its centre sideways in one frame.
  let sdRipY = 0;
  function sdRipX(x, y){
    const S = sdSize();
    for(const r of sd.ripples){
      const rad = r.t*0.00042*S*1.6, ddx = x - r.x, ddy = y - r.y, d = Math.hypot(ddx, ddy) || 1;
      const u = (d - rad)/(S*0.07);
      if(u > -3 && u < 3){
        const push = r.amp*r.gate*Math.exp(-u*u)*Math.sin(u*2.4)*(1 - r.t/2600)*sstep(0, 250, r.t);
        x += ddx/d*push; y += ddy/d*push;
      }
    }
    sdRipY = y;
    return x;
  }
  function sdDot(img, x, y, size, a){
    if(a < 0.01) return;
    const r = size*3.6;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(img, x - r, y - r, r*2, r*2);
  }

  // --- Water: a floor of still water under the cords -------------------------
  // The bottom of the room is water. What hangs above its edge is reflected
  // into it upside down, dimmer, and a slow ripple sways the reflection, more
  // the deeper it goes; a hair of light marks the edge. The reflection is
  // taken from the frame itself each time (the band above the edge, copied
  // once into a small canvas, then laid in thin slices with each slice's own
  // sway), so the cords, their tips, the drips, the smoke and a Backdrop's
  // picture all reflect, in recordings too. Anything that hangs into the water
  // shows faintly through it, as if it went under. Ripples run in seconds; a
  // reduced-motion setting leaves the water still. On all three kinds of
  // Curtains; W, or the 💧 switch, turns it off (the switch is the page's: it
  // lays the water, or not, right after the room's frame).
  const WATER_TOP = 0.82;        // the water's edge, as a share of the height
  const WATER_REACH = 2.2;       // how much of the room reflects: this many times the water's depth, squeezed into it (a far water plane foreshortens)
  const WATER_ALPHA = 0.92;      // how much the water covers what hangs into it
  const WATER_DARK = 0.16;       // the reflection's darkness at the edge (deeper toward the bottom) — a glossy black floor, not a muddy one
  const WATER_CHROMA = 0.4;      // how far the reflection's chroma is pushed toward full (a 'saturation' blend, one fill)
  const WATER_EDGE = 0.5;        // the light along the water's edge, in the room's own colour
  const WATER_RIPPLE = 6;        // CSS px of sway at the bottom edge, none at the water's edge
  const WATER_SLICE = SMALL_SCREEN ? 3 : 2;   // CSS px per slice of reflection (a phone's water in fewer, slightly taller strips)
  const waterSrc = doc.createElement('canvas');
  function drawWater(now){
    const w = viewW, h = viewH, top = Math.round(h*WATER_TOP), depth = h - top;
    const reach = Math.min(WATER_REACH, top/depth);   // never above the top of the frame
    if(depth < 4 || reach < 0.5) return;
    water.used();   // (a word to the page: the room's pictures are in use, the water's copy among them)
    const S = fr.scale, t = now/1000;
    // the band above the edge, WATER_REACH times as tall as the water, copied once
    const sw = Math.round(w*S), sh = Math.round(depth*reach*S);
    if(waterSrc.width !== sw || waterSrc.height !== sh){ waterSrc.width = sw; waterSrc.height = sh; }
    const wc = waterSrc.getContext('2d');
    wc.globalCompositeOperation = 'copy';
    wc.drawImage(ctx.canvas, 0, Math.round((top - depth*reach)*S), sw, sh, 0, 0, sw, sh);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const amp = reduceMotion ? 0 : WATER_RIPPLE;
    // Thinner strips when frames run long (the page's fxQuality, see moodFx): the ripple
    // is drawn in fewer, taller slices rather than the room slowing down.
    const slice = WATER_SLICE*(water.quality() < 0.8 ? 1.5 : 1);
    const sliceS = Math.max(1, slice*reach*S);                 // each slice squeezes this much of the room into it
    for(let y = 0; y < depth; y += slice){
      const d = y/depth;                                        // 0 at the edge … 1 at the bottom
      const srcY = sh - (y + slice)*reach*S;                    // mirrored: the row just above the edge reflects first
      if(srcY < 0) break;
      const dx = amp*d*(Math.sin(y*0.21 + t*1.3) + 0.6*Math.sin(y*0.07 - t*0.8));
      ctx.globalAlpha = WATER_ALPHA*(1 - 0.15*d);
      ctx.drawImage(waterSrc, 0, srcY, sw, sliceS, dx, top + y, w, slice);
    }
    // the gloss: the reflection's colour pushed toward full chroma (a grey
    // stays grey; the cords' colours go all the way), so the floor reads as
    // black glass holding neon, not a dim copy of the room
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = WATER_CHROMA;
    ctx.fillStyle = 'rgb(255,0,0)'; ctx.fillRect(0, top, w, depth);
    // the depth: the water's own colour — the room's hue, deep and saturated —
    // a hint at the edge, near-black at the bottom
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const [dr, dg, db] = curtainRgb(0, 1, 0.06);
    const g = ctx.createLinearGradient(0, top, 0, h);
    g.addColorStop(0, 'rgba(' + dr + ',' + dg + ',' + db + ',' + WATER_DARK + ')');
    g.addColorStop(1, 'rgba(' + dr + ',' + dg + ',' + db + ',' + Math.min(1, WATER_DARK + 0.6).toFixed(2) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, top, w, depth);
    // the edge: a line of the room's light where it meets its reflection, with
    // a soft glow of the same colour either side of it
    ctx.globalCompositeOperation = 'lighter';
    const [r, gg, b] = curtainRgb(0, 1, 0.6);
    ctx.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + (WATER_EDGE*0.22).toFixed(3) + ')';
    ctx.fillRect(0, top - 4, w, 8);
    ctx.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + WATER_EDGE + ')';
    ctx.fillRect(0, top - 1, w, 2);
    // the drops' landings — flash, ring, pool — on the surface
    drawCurtainDrips('floor');
    ctx.restore();
  }

  return {
    frame(c, now, f){
      taken(c, f); fr = f;
      if(!curtainStrands || curtainW === 0) buildCurtainScene(); // curtainW=0 is the "rebuild me" request (track change / settled resize)
      drawCurtainsIntelligent(now, f.bass, f.voice, f.treble);
      fr = null;
    },
    cordLight(c, alpha, w, h){ ctx = c; viewW = w; viewH = h; paintCordLight(alpha); },
    drips(c, part){ ctx = c; drawCurtainDrips(part); },
    water(c, now, f){ taken(c, f); fr = f; drawWater(now); fr = null; },   // the water under the cords, laid over what the frame has just drawn
    glow(c, now, f, voice, treble, useTheme){
      taken(c, f);
      if(!curtainGlow.length) buildCurtainGlowField();
      drawCurtainGlow(now, voice, treble, useTheme);
    },
    fresh(){ curtainW = 0; },                 // lay the cords out again at the next frame (and a fresh palette)
    clearFar(){ curtainFar = []; },           // the far curtain let go (the layout makes it again)
    newSong(){ curtainPeak = curtainAmethyst = curtainGold = curtainDeep = 0; stardustReset(); },   // no colour carried over; this song's key and solos from scratch
    woke(t){ drawCurtainsIntelligent._last = t; },   // back from a hidden tab: the first frame is one ordinary step, not a leap
    hsl: curtainHsl, rgb: curtainRgb, HUE_CEIL: CURTAIN_HUE_CEIL,
    mood: cmood,                              // Mood Mode's hand on the room: the page writes its dials here
    touch(cx, half, at){ curtainTouched(cx, half, at); },
    stir(x, y, now){ smokeStirred(x, y, now); },
    smoke: { COUNT: SMOKE_SHAPES, shapes(){ return smokeShapes; }, now(n){ smokeShapesNow(n); }, bakeIdle(){ bakeSmokeShapesIdle(); } },
    free(gone){ smokeTints.forEach(gone); smokeTints.clear(); gone(waterSrc); },   // its tinted smoke and the water's copy of the frame, given back with the room's other pictures
    stardust: { panelToggle(on){ sdPanelToggle(on); }, panelOpen(){ return !!(sdPanel.el && !sdPanel.el.hidden); }, reset(){ stardustReset(); }, standout(binHz){ return sdStandout(binHz); } },
    state(){ return { strands: curtainStrands ? curtainStrands.length : 0, w: curtainW || 0, smoke: curtainSmoke.length, shapes: smokeShapes.length, tints: smokeTints.size,
                      drips: curtainDrips.length, pools: curtainPools.length, blooms: curtainBlooms.length, stars: curtainStars.length, dust: curtainDust.length,
                      glow: curtainGlow.length, far: curtainFar.length, tips: cordTipN, floorY: cordFloorY, thin: cordThin,
                      peak: curtainPeak, amethyst: curtainAmethyst, gold: curtainGold, deep: curtainDeep, flush: curtainFlush, hold: curtainHold,
                      move: bulbMove, touchAt: curtainTouch.at, stir: smokeStir ? smokeStir.at : 0, solo: sd.solo, level: sd.level, reduce: reduceMotion }; },
    inside(){ return { get strands(){ return curtainStrands; }, get smoke(){ return curtainSmoke; }, get far(){ return curtainFar; }, get glow(){ return curtainGlow; },
                       get stars(){ return curtainStars; }, get dust(){ return curtainDust; }, get blooms(){ return curtainBlooms; },
                       drips: curtainDrips, pools: curtainPools, tips: cordTips, touch: curtainTouch, sd, cmood, smokeTints, STARDUST,
                       water: { src: waterSrc, TOP: WATER_TOP, REACH: WATER_REACH, ALPHA: WATER_ALPHA, DARK: WATER_DARK, CHROMA: WATER_CHROMA, EDGE: WATER_EDGE, RIPPLE: WATER_RIPPLE, SLICE: WATER_SLICE } }; },   // (for a check: read, not changed)
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Curtains = api;
})(typeof window !== 'undefined' ? window : globalThis);
