// The mood effects of the Curtains' room: Disco, Smoke, Nostalgic, and the
// haze budget that keeps their light (and the rest of the room's) in hand.
// Three switches for the Curtains — all three kinds: the plain room, the
// Backdrop and the Nebula — each laid over whatever the room is showing. They
// stack, each fades in and out over about a second, and each has a key: D, S,
// N. A song remembers which were on (the page's saveSongLook).
//   Disco: a light show. Moving heads along the top edge throw beams that
//     sweep together in programmes (sweep, wave, fan, ballyhoo), with mirror-
//     ball glints drifting over everything. The kick chases the colours along
//     the rig and flashes it — asked for by name, so it is the one thing in
//     this room that may answer the kick; the cords still don't. A quiet
//     passage keeps to the room's own story, saturated; once the song fills
//     out the rig runs full-colour show looks (DISCO_LOOKS), and a chorus
//     landing snaps to a new look and programme with a white hit.
//   Smoke: fog rolling along the bottom third, lit from inside by the room's
//     colour; thicker and brighter on the bass, thin in the quiet.
//   Nostalgic: old film — warm faded colour, grain, a soft vignette, a light
//     leak now and then, and the glow field breathing a little slower.
// The Nebula's gas follows: brighter with Disco, hazier with Smoke, amber and
// rose with Nostalgic (fxTintNebula). The lyrics are page text above the
// canvas, so nothing here can get in front of them. When frames run long and
// the governor has nothing left to give, the counts come down (fxQuality),
// and creep back when they recover.
//
// This file is the effects, whole: it reads nothing of the page's. The page
// makes them once as it opens (MoodEffects.create(document, tools, first)),
// beside the room, and keeps the three switches themselves (the buttons, the
// keys, what a song remembers). `first` is what the effects ask of the page:
//   room      { hsl(t, s, l), rgb(t, s, l), smoke: { COUNT, shapes(), now(n) } }   the room's colour story, and its baked smoke shapes (the fog's puffs are made of them)
//   picture   { onScreen(), bake(), window(pic, now) }   the Backdrop's picture, when it is showing: Disco's beams lift it where they cross it
//   light     { behind(), bloom() }   for the haze budget: how lit the sky or the picture behind the room is, and how much Pop's bloom re-adds
//   govAtFloor()              whether the page's governor has nothing left to give (only then do the effects thin their own counts)
//   kickLike()                whether the hit just now was kick-shaped (a loud vocal line must not flick the lights)
//   CHROMA                    the haze's chroma, a step under the cords' (the fog is coloured by it)
//   SOFT_PX, smokePhoneThin   the soft layers' pixels a point; the share of the puffs a phone draws
// Of the page's tools it uses clamp01, sstep, hslToRgb, tintSprite, softLayer,
// parX, parY and FRAME_MS. What it gives back:
//   NAMES                               the three, in order
//   set(name, on)                       a switch thrown; says true when that changed anything (the page then shows it and remembers it)
//   isOn(name), on()                    whether one is on; which are
//   quality()                           1 = every particle; lower once frames have run long with the governor at its floor
//   kick(hit, v)                        a bass hit in the room; v is the song as it stands at the hit: { beatMs, reduce, chorus, surgeAt }
//   fogShot(side, big)                  a fog machine fired (a key, a tap on the floor)
//   paintBehind(ctx, now, f)            the beams, behind the cords (the room asks for them as it draws)
//   paintOver(ctx, now, f)              the fog, the glints and the film, over the room
//   glowClock(now)                      the room's glow field's clock: slower with Nostalgic
//   tintNebula(ctx, alpha, sky, sx, sy, sw, sh, w, h)   the Nebula's gas as the effects have it, laid right after the sky
//   haze { trim(), step(dtMs, f), load(), BUDGET, SQUEEZE, FLOOR }   the haze budget: 1 = as tuned, lower when too much light is asked for at once
//   state(), inside()                   what they hold, for a check
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  // The page's small tools, under the names this code has always called them by.
  const clamp01 = tools.clamp01, sstep = tools.sstep, hslToRgb = tools.hslToRgb, tintSprite = tools.tintSprite, parX = tools.parX, parY = tools.parY;
  // What they ask of the page while they run (each asked when it is wanted).
  const none = () => {};
  const room = Object.assign({ hsl: () => [0, 1, 0.5], rgb: () => [128, 128, 128], smoke: { COUNT: 1, shapes: () => [], now: none } }, first.room);
  const picture = Object.assign({ onScreen: () => false, bake: () => null, window: pic => [0, 0, pic.width, pic.height] }, first.picture);
  const backdropOnScreen = picture.onScreen, backdropBake = picture.bake, backdropWindow = picture.window;
  const light = Object.assign({ behind: () => 0, bloom: () => 0 }, first.light);
  const govAtFloor = first.govAtFloor || (() => false), kickLike = first.kickLike || (() => true);
  // The page's settings they go by, as they stood when this was made (they are constants there).
  const HAZE_CHROMA = first.CHROMA === undefined ? 1 : first.CHROMA, SOFT_PX = first.SOFT_PX || 0.5, SMOKE_PHONE_THIN = first.smokePhoneThin === undefined ? 1 : first.smokePhoneThin;
  // The canvas, the screen and the song as they were last handed over: kept under the names this code has always read.
  let ctx = null, viewW = 0, viewH = 0, reduceMotion = false, SMALL_SCREEN = false, chorusness = 0, pulseMs = 0, smoothBass = 0, sectionSurge = 0, lastSurge = 0;
  function taken(c, f){ ctx = c; viewW = f.w; viewH = f.h; reduceMotion = f.reduce; SMALL_SCREEN = f.phone; chorusness = f.chorus; pulseMs = f.beatMs; smoothBass = f.bass; sectionSurge = f.surge; lastSurge = f.surgeAt; }
  // Paint with fn onto the named layer (ctx IS the layer while it runs, so the
  // painter is written for the screen), then lay the layer over the scene.
  function paintSoft(name, op, fn){
    const L = tools.softLayer(name), screen = ctx;
    try{ ctx = L.c; fn(); } finally { ctx = screen; }
    ctx.save();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    ctx.drawImage(L.cv, 0, 0, viewW, viewH);
    ctx.restore();
  }

  const FX_NAMES = ['disco', 'smoke', 'nostalgic'];
  const FX_FADE_S = 1.0;            // seconds in, and seconds out
  const DISCO_BRIGHTNESS = 0.44;    // ← the beams' master dimmer
  const DISCO_GLINT = 0.75;         // ← the mirror-ball glints'
  const BEAM_LIFT = 0.35;           // ← on a Backdrop, how much the picture lifts inside a beam
  const FOG_BRIGHTNESS = 0.92;      // ← how thick the fog can get
  const FOG_LIGHT = 0.24;           // ← the light inside the fog at rest (more on the bass): the fog added to itself as light, in its own colour
  const FILM_WARMTH = 0.16;         // ← how far Nostalgic leans the colour toward amber (a lean, not a wash: the room's own hue stays the subject)
  const FILM_CHROMA = 0.5;          // ← how far Nostalgic pushes the chroma toward full afterwards (Kodachrome, not a faded print)
  const moodFx = {
    disco:     { on: false, a: 0 },
    smoke:     { on: false, a: 0 },
    nostalgic: { on: false, a: 0 },
    now: 0, dt: 0, frames: 0, frameMs: 0, checkedAt: 0,
  };
  let fxQuality = 1;                // 1 = every particle; lowered when frames run long
  function setFx(name, on){
    if(!moodFx[name] || moodFx[name].on === !!on) return false;
    moodFx[name].on = !!on;
    if(on && name === 'nostalgic') film.next = 0;   // a first leak soon after it's switched on
    if(on && name === 'smoke'){ fogShot(0, false); fogShot(1, false); }   // the machines fire the moment it's switched on
    return true;   // (the page then shows it on its switch and remembers it for the song)
  }
  function fxOn(){ return FX_NAMES.filter(n => moodFx[n].on); }
  function fxActive(){ return moodFx.disco.a > 0.01 || moodFx.smoke.a > 0.01 || moodFx.nostalgic.a > 0.01; }
  // Once a frame (the Journey can paint the room twice with the same clock):
  // the fades, the kick's decay, and the frame-time watch.
  function fxFrame(now){
    if(now === moodFx.now) return;
    const gap = moodFx.now ? now - moodFx.now : 16;
    moodFx.now = now; moodFx.frames++;
    const dt = moodFx.dt = Math.min(0.1, Math.max(0, gap/1000));
    for(const n of FX_NAMES){ const e = moodFx[n]; e.a = clamp01(e.a + (e.on ? dt : -dt)/FX_FADE_S); }
    disco.flash *= Math.exp(-dt/0.32);
    discoDriveStep(dt);
    fog.hit *= Math.exp(-dt/0.7);
    fog.haze *= Math.exp(-dt/6);
    if(moodFx.smoke.on && sectionSurge > 0.9 && now - fog.surgeAt > 6000){ fog.surgeAt = now; fogShot(0, true); fogShot(1, true); }   // a chorus lands: both machines
    // The watch: an average of the real gaps between frames while anything is
    // showing. Over ~19ms (under ~52fps) for a stretch, the counts come down a
    // step; under 13ms for longer, they creep back up.
    if(!fxActive()) return;
    if(gap > 0 && gap < 100) moodFx.frameMs += (gap - moodFx.frameMs)*0.05;
    if(now - moodFx.checkedAt > 1500){
      moodFx.checkedAt = now;
      if(moodFx.frameMs > tools.FRAME_MS*1.14 && govAtFloor()) fxQuality = Math.max(0.3, fxQuality - 0.15);   // the governor gives first (see govStep)
      else if(moodFx.frameMs < tools.FRAME_MS*0.78 && fxQuality < 1) fxQuality = Math.min(1, fxQuality + 0.05);
    }
  }
  // A bass hit in the Curtains. Disco flashes and changes its colours — on
  // kick-shaped hits only (kickLike), so a loud vocal line doesn't flick the
  // lights, and never twice inside half a beat. The fog thickens on any hit.
  function fxKick(hit){
    if(moodFx.smoke.on){
      fog.hit = Math.min(1, fog.hit + 0.35 + 0.25*clamp01((hit.ratio - 2)/2));
      // a shot on a strong kick, at most once every two bars, and never two inside 2.5 s — a shot is an event, and the room clears between them
      if(hit.ratio > 2.4 && performance.now() - fog.lastShot > Math.max(2500, (pulseMs || 600)*8) && kickLike()) fogShot(undefined, hit.ratio > 3.2);
    }
    if(!moodFx.disco.on) return;
    if(hit.timestamp - disco.lastKick < (pulseMs || 900)*0.45) return;
    if(!kickLike()) return;
    disco.lastKick = hit.timestamp;
    disco.flash = reduceMotion ? 0.25 : 1;   // reduced motion: a soft lift, not a strobe
    discoCue(hit);
  }

  // ---- Disco -----------------------------------------------------------------
  const disco = { beams: [], glints: [], flash: 0, lastKick: 0, ball: 0, sprite: null, glintSprite: null, glintTints: [], glintKey: null };
  const BEAM_W = 512, BEAM_H = 160, GLINT_PX = 24;
  // One beam, white: a wedge, narrow at the lamp and the sprite's full height
  // at the far end, bright near the lamp and gone by the end. Each beam keeps
  // its own coloured copy of it (tintSprite).
  function bakeBeam(){
    const c = doc.createElement('canvas'); c.width = BEAM_W; c.height = BEAM_H;
    const g = c.getContext('2d'), img = g.createImageData(BEAM_W, BEAM_H), px = img.data;
    for(let y = 0; y < BEAM_H; y++){
      const v = (y + 0.5)/BEAM_H*2 - 1;                 // -1..1 across the beam
      for(let x = 0; x < BEAM_W; x++){
        const u = (x + 0.5)/BEAM_W;                     // 0 at the lamp, 1 at the far end
        const t = Math.abs(v)/(0.10 + 0.90*u);
        const bell = (t >= 1 ? 0 : (1 - t*t)*(1 - t*t))*0.75 + Math.exp(-t*t*14)*0.6;   // a soft body with a brighter spine
        const along = Math.pow(1 - u, 1.1)*(0.35 + 0.65*clamp01(u*8));   // the lamp itself isn't a hot point
        const i = (y*BEAM_W + x)*4;
        px[i] = px[i+1] = px[i+2] = 255; px[i+3] = Math.round(255*bell*along);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  // The show's colour looks, as hues (-1 is open white). A look holds for a few
  // bars; within it the kick chases the colours along the rig. Full saturation:
  // stage light is pure colour, and laid in with 'lighter' over a dark room it
  // glows rather than tints.
  // The cool looks are the show's everyday wardrobe; the hot ones (amber, gold,
  // orange, the rainbow) come out only when the song is fast AND loud — on a
  // slow song they read as a circus, which is the one thing this room must not.
  const DISCO_LOOKS = [
    [300, 185],                    // magenta / cyan
    [128, 318],                    // green / pink
    [262, -1, 262],                // UV with open white
    [195, 262, 322],               // ice blue / violet / pink
    [222, 300],                    // deep blue / magenta
  ];
  const DISCO_LOOKS_HOT = [
    [350, 222],                    // red / deep blue
    [272, 38],                     // violet / amber
    [0, 50, 120, 190, 250, 300],   // the rainbow fan
    [345, 45],                     // crimson / gold
    [20, 175],                     // orange / teal
  ];
  const DISCO_PROGRAMS = ['sweep', 'wave', 'fan', 'ballyhoo'];
  const DISCO_BARS = 8;            // ← kicks a look holds for before the next
  const DISCO_SHOW_AT = 0.35;      // ← drive below this: the room's own colours, dim, drifting
  const DISCO_HOT_AT = 0.75;       // ← drive above this: the hot looks may come out
  Object.assign(disco, { look: null, lookIdx: -1, prog: 'sweep', P: 0, step: 0, kicks: 0, surgeSeen: 0, white: 0, drive: 0 });
  // How much of a show the song is asking for, 0..1: the section's energy
  // (chorusness) and the tempo together, eased over a couple of seconds. A slow
  // ballad's verse sits near 0 — dim beams in the room's own colours, drifting,
  // the kick the only thing that moves them — and a fast chorus reaches 1: the
  // full rig, the show looks, the white hits.
  function discoDriveStep(dt){
    const bpm = pulseMs > 250 && pulseMs < 1600 ? 60000/pulseMs : 100;
    const tempo = clamp01((bpm - 72)/50);               // 72 BPM: a ballad, 122: a dance floor
    const want = sstep(0.3, 0.8, chorusness)*(0.45 + 0.55*tempo);
    disco.drive += (want - disco.drive)*Math.min(1, dt/2.5);
  }
  // A hue as light: pure colour for the show, a shade softer for the room's own
  // story so a beam reads as light across the cords rather than a cord itself.
  function discoHueRgb(h){ return h < 0 ? [255, 250, 245] : (disco.lookIdx < 0 ? hslToRgb(h, 0.9, 0.62) : hslToRgb(h, 1, 0.56)); }
  // The look for the passage: the room's own story while the song is quiet or
  // slow, the cool show looks once it fills out, the hot ones only at full drive.
  function discoPickLook(fresh){
    if(disco.drive < DISCO_SHOW_AT && !(fresh && disco.drive > 0.2)){
      const c = room.hsl(0, 1, 0.56)[0];
      disco.look = [c - 30, c, c + 30]; disco.lookIdx = -1;
    } else {
      const pool = disco.drive > DISCO_HOT_AT ? DISCO_LOOKS.concat(DISCO_LOOKS_HOT) : DISCO_LOOKS;
      let i; do i = Math.floor(Math.random()*pool.length); while(i === disco.lookIdx && pool.length > 1);
      disco.lookIdx = i; disco.look = pool[i];
    }
    let p; do p = DISCO_PROGRAMS[Math.floor(Math.random()*DISCO_PROGRAMS.length)]; while(p === disco.prog);
    disco.prog = p;
  }
  function discoColour(){
    const L = disco.look, n = disco.beams.length;
    disco.beams.forEach((b, i)=>{
      // left and right are mirrored (beam i on each side carries the same
      // colour), except a look wide enough to fill the whole rig: it runs across
      const j = b.side && L.length <= n/2 ? i - n/2 : i;
      b.to = discoHueRgb(L[(j + disco.step) % L.length]).slice();
    });
  }
  // A kick: the colours chase one place along the rig; every DISCO_BARS kicks
  // (or the moment a chorus lands) a new look and a new programme, and a
  // strong hit in a full section flashes the rig white for a moment.
  function discoCue(hit){
    disco.kicks++;
    const landed = lastSurge !== disco.surgeSeen; disco.surgeSeen = lastSurge;
    const quiet = disco.drive < DISCO_SHOW_AT;
    if(landed || !disco.look || disco.kicks % DISCO_BARS === 0 || (quiet && disco.lookIdx >= 0)) discoPickLook(landed);   // a show look never outlives the loud part
    else if(!reduceMotion && disco.drive > 0.45) disco.step++;   // the chase only once the song is moving (and never with reduced motion)
    if(!reduceMotion && disco.drive > 0.6 && (landed || (hit && hit.ratio > 3 && chorusness > 0.55))) disco.white = 1;
    discoColour();
  }
  function makeBeam(side, i, n){
    return { side, i, base: 0.38 + (i + 0.5)/n*0.72, range: 0.26 + Math.random()*0.10,
             ph: Math.random()*Math.PI*2, jit: 0.25 + Math.random()*0.2, ang: null, rgb: [255, 255, 255], to: [255, 255, 255], tint: null, lens: null, key: '' };
  }
  // Where a beam is aiming under the programme running: an offset from its rest
  // angle, -1..1 of its range. Mirrored across the two sides, so 'sweep' opens
  // and closes the rig like a pair of hands and 'ballyhoo' swings both sides the
  // same way at once.
  function beamAim(b, n){
    const P = disco.P, c = (b.i - (n - 1)/2)/Math.max(1, (n - 1)/2);
    let o;
    switch(disco.prog){
      case 'wave':     o = Math.sin(P + b.i*1.2); break;
      case 'fan':      o = 0.35*Math.sin(P*0.5) + 0.65*c*Math.sin(P); break;
      case 'ballyhoo': o = (b.side ? -1 : 1)*Math.sin(P); break;
      default:         o = Math.sin(P);
    }
    return b.base + b.range*(o + 0.12*Math.sin(b.ph));
  }
  // A beam's lamp: heads spread a little along the top edge from each corner.
  function beamPose(b, w){
    const x = (0.015 + b.i*0.055)*w;
    ctx.translate(b.side ? w - x : x, 0);
    ctx.rotate(b.side ? Math.PI - b.ang : b.ang);
  }
  // The beams: behind the cords, over the sky (the room asks for them as it draws: fx.paintBehind, in its file).
  function fxPaintBehind(now){
    fxFrame(now);
    const d = sstep(0, 1, moodFx.disco.a);
    if(d < 0.005) return;
    const dt = moodFx.dt, w = viewW, h = viewH;
    if(!disco.sprite) disco.sprite = bakeBeam();
    if(!disco.glintSprite) disco.glintSprite = bakeGlint();
    const per = fxQuality < 0.6 ? 2 : 3;
    if(disco.beams.length !== per*2){
      disco.beams = []; for(let s = 0; s < 2; s++) for(let i = 0; i < per; i++) disco.beams.push(makeBeam(s, i, per));
      if(!disco.look) discoPickLook(false);
      discoColour(); for(const b of disco.beams) b.rgb = b.to.slice();
    }
    const slow = reduceMotion ? 0.4 : 1, L = Math.hypot(w, h)*1.05, H = L*0.24;
    // one shared clock for the whole rig: a full swing every eight beats
    // (a third of that on a slow song: the heads drift rather than sweep)
    const beat = pulseMs > 250 && pulseMs < 1600 ? pulseMs/1000 : 0.6, drive = disco.drive;
    disco.P += dt*slow*(0.3 + 0.7*drive)*Math.PI*2/(beat*8);
    disco.white *= Math.exp(-dt/0.12);
    const ease = 1 - Math.exp(-dt/0.35);   // a new programme is glided into, never cut to
    const wh = disco.white;
    // The brightness: the song's drive sets the level (a ballad gets less than
    // half the rig), the bass breathes it, and the kick doubles it for a beat —
    // the beams answer the music before anything else.
    const bl = clamp01(smoothBass*1.6);
    const level = DISCO_BRIGHTNESS*d*(0.4 + 0.6*drive)*(0.6 + 0.4*bl);
    for(const b of disco.beams){
      b.ph += dt*b.jit*slow;
      const aim = beamAim(b, per);
      b.ang = b.ang === null ? aim : b.ang + (aim - b.ang)*ease;
      const k = Math.min(1, dt/(reduceMotion ? 0.8 : 0.12 + 0.6*(1 - drive)));   // a snap on a fast song, a slow fade on a ballad (or with reduced motion)
      for(let i = 0; i < 3; i++) b.rgb[i] += (b.to[i] - b.rgb[i])*k;
      const R = b.rgb[0] + (255 - b.rgb[0])*wh, G = b.rgb[1] + (255 - b.rgb[1])*wh, B = b.rgb[2] + (255 - b.rgb[2])*wh;
      const key = (R >> 3) + ',' + (G >> 3) + ',' + (B >> 3);
      if(key !== b.key){
        b.tint = tintSprite(b.tint, disco.sprite, R|0, G|0, B|0);
        b.lens = tintSprite(b.lens, disco.glintSprite, Math.round(255 + (R - 255)*0.55), Math.round(255 + (G - 255)*0.55), Math.round(255 + (B - 255)*0.55));
        b.key = key;
      }
    }
    // Six beams the length of the diagonal: on a soft layer (see SOFT_PX).
    paintSoft('beams', 'lighter', ()=>{
      ctx.globalCompositeOperation = 'lighter';
      for(const b of disco.beams){
        ctx.save();
        beamPose(b, w);
        ctx.globalAlpha = Math.min(1, level*(0.7 + 0.8*disco.flash) + 0.3*d*wh);
        ctx.drawImage(b.tint, 0, -H/2, L, H);
        ctx.restore();
      }
    });
    // The lamps themselves: a hot lens at the top edge, each in its colour,
    // flaring on the kick — the fixture, not just the light it throws.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lr = Math.max(14, Math.min(w, h)*0.04);
    for(const b of disco.beams){
      const x = (0.015 + b.i*0.055)*w, r = lr*(1 + 0.5*disco.flash + 0.6*wh);
      ctx.globalAlpha = Math.min(1, d*(0.45 + 0.35*drive + 0.2*disco.flash));
      ctx.drawImage(b.lens, (b.side ? w - x : x) - r, -r*0.6, r*2, r*2);
    }
    ctx.restore();
    // On a Backdrop the beams light the picture: where a beam crosses it the
    // picture itself lifts, as a wall does under a lamp. The beams again, white,
    // on a second soft layer, with the picture laid in through them (source-in,
    // the same window the wipe showed it through) and added at BEAM_LIFT. The
    // plain Curtains and the Nebula have no wall to light.
    const bk = backdropOnScreen() ? backdropBake() : null;
    if(!bk) return;
    const [sx, sy, sw, sh] = backdropWindow(bk, now);
    paintSoft('beamlift', 'lighter', ()=>{
      ctx.globalCompositeOperation = 'lighter';
      for(const b of disco.beams){
        ctx.save();
        beamPose(b, w);
        ctx.globalAlpha = Math.min(1, d*(0.4 + 0.4*drive + 0.6*disco.flash));
        ctx.drawImage(disco.sprite, 0, -H/2, L, H);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-in';
      ctx.globalAlpha = BEAM_LIFT*(0.5 + 0.5*drive);
      ctx.drawImage(bk, sx, sy, sw, sh, 0, 0, w, h);
    });
  }
  function bakeGlint(){
    const c = doc.createElement('canvas'); c.width = c.height = GLINT_PX;
    const g = c.getContext('2d'), r = GLINT_PX/2, rg = g.createRadialGradient(r, r, 0, r, r, r);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.18, 'rgba(255,255,255,0.85)');
    rg.addColorStop(0.45, 'rgba(255,255,255,0.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, GLINT_PX, GLINT_PX);
    return c;
  }
  // Three copies of the glint, in the show's current look: mostly colour, with
  // white in it — a mirror ball throws the rig's light back. Re-made only when
  // the look changes.
  function glintTints(){
    const L = disco.look || [room.hsl(0, 1, 0.6)[0]];
    const key = L.map(Math.round).join(',');
    if(disco.glintKey === key && disco.glintTints.length) return disco.glintTints;
    disco.glintKey = key;
    if(!disco.glintSprite) disco.glintSprite = bakeGlint();
    const old = disco.glintTints, m = 0.65;   // this much of the colour, the rest white
    disco.glintTints = [0, 1, 2].map(i=>{
      const [r, g, b] = discoHueRgb(L[i % L.length]);
      return tintSprite(old[i] || null, disco.glintSprite, Math.round(255 + (r - 255)*m), Math.round(255 + (g - 255)*m), Math.round(255 + (b - 255)*m));
    });
    return disco.glintTints;
  }
  function makeGlint(){
    return { ang: Math.random()*Math.PI*2, y: 0.04 + Math.random()*0.9, size: 2.2 + Math.random()*4.2,
             tw: 0.9 + Math.random()*1.6, ph: Math.random()*Math.PI*2, tint: Math.floor(Math.random()*3), wob: Math.random()*Math.PI*2 };
  }
  // The glints: one slow ball turning, every spot on it. A spot sweeps across
  // the room (sin of the ball's angle), brightest as its facet turns toward us,
  // and winks on its own clock.
  function paintGlints(now, d){
    const w = viewW, h = viewH, dt = moodFx.dt;
    const want = Math.round(Math.max(40, Math.min(170, w*h/14000))*fxQuality*(reduceMotion ? 0.6 : 1));
    const gl = disco.glints;
    while(gl.length < want) gl.push(makeGlint());
    if(gl.length > want) gl.length = want;
    disco.ball += dt*0.22*(reduceMotion ? 0.5 : 1)*(0.5 + 0.5*disco.drive);   // the ball turns slowly on a ballad
    const tints = glintTints(), t = now/1000, flash = disco.flash, gd = 0.55 + 0.45*disco.drive;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for(const g of gl){
      const a = g.ang + disco.ball;
      const x = w*(0.5 + 0.72*Math.sin(a)), y = h*g.y + h*0.025*Math.sin(a*2 + g.wob);
      const depth = 0.3 + 0.7*(0.5 + 0.5*Math.cos(a));
      const s = Math.max(0, Math.sin(t*g.tw*Math.PI*2 + g.ph));
      const al = DISCO_GLINT*d*gd*depth*(0.12 + 0.88*s*s*s)*(0.8 + 0.5*flash);   // mostly faint, with a sharp wink
      if(al < 0.01) continue;
      const r = g.size*(0.8 + 0.4*depth);
      ctx.globalAlpha = Math.min(1, al);
      ctx.drawImage(tints[g.tint], x - r, y - r, r*2, r*2);
    }
    ctx.restore();
  }

  // ---- Smoke: fog along the floor ---------------------------------------------
  // The puffs are the consciousness smoke's own baked wisp shapes (the room's: room.smoke.shapes()),
  // stretched wide and kept low. Painted onto a soft layer (SOFT_PX pixels per
  // point) the bottom two thirds of the screen high, then laid in twice: once
  // as fog, once as the light inside it.
  const fog = { puffs: [], shots: [], flashes: [], hit: 0, lvl: 0, haze: 0, lastShot: -1e9, surgeAt: -1e9, side: 0, layer: null, lctx: null, tints: [], key: '' };
  const FOG_TOP = 0.34;    // the layer starts this far down the screen; a puff must never reach above it
  // A shot: the fog machine fires from a bottom corner. A dense plume blasts in
  // low and fast, slows, swells, lifts a little and thins away over a few
  // seconds, and leaves the haze thicker for a while. Sides alternate unless one
  // is asked for; `big` is a chorus landing, or the switch going on.
  function fogShot(side, big){
    const now = performance.now();
    fog.side = side === undefined ? fog.side ^ 1 : side;
    const dir = fog.side ? -1 : 1, x0 = fog.side ? 1.03 : -0.03, y0 = 0.91 + Math.random()*0.05;
    const n = Math.round((big ? 10 : 7)*Math.max(0.5, fxQuality));
    for(let i = 0; i < n; i++){
      const lag = i/n;   // the head of the plume is fastest and goes furthest; the tail trails
      fog.shots.push({
        x: x0 + dir*lag*0.02, y: y0 + (Math.random() - 0.5)*0.03,
        vx: dir*(0.95 + Math.random()*0.45)*(1 - lag*0.5)*(big ? 1.25 : 1),   // screens a second, with drag (see paintFog)
        vy: -(0.008 + Math.random()*0.02) - lag*0.006,
        r: 0.045 + Math.random()*0.035, grow: 0.065 + Math.random()*0.04,   // of min(w,h), and per second
        stretch: 1.3 + Math.random()*0.6, rot: (Math.random() - 0.5)*0.24, spin: (Math.random() - 0.5)*0.16,
        shape: Math.floor(Math.random()*room.smoke.COUNT), born: now + lag*160, life: 3000 + Math.random()*1400 + lag*800,
        a: (0.4 + Math.random()*0.2)*(big ? 1.15 : 1),
      });
    }
    fog.flashes.push({ x: fog.side ? 1 : 0, y: y0, at: now, big: !!big });
    fog.haze = Math.min(1, fog.haze + (big ? 0.3 : 0.16));
    fog.lastShot = now;
  }
  function makePuff(){
    return {
      x: Math.random()*1.4 - 0.2, y: 0.74 + Math.random()*0.28,
      vx: (0.004 + Math.random()*0.010)*(Math.random() < 0.8 ? 1 : -1),   // screens a second; the wind mostly one way
      r: 0.16 + Math.random()*0.12,            // of min(w,h): the vertical half-size
      stretch: 1.7 + Math.random()*1.0, rot: (Math.random()*2 - 1)*0.05, spin: (Math.random()*2 - 1)*0.006,
      bob: Math.random()*Math.PI*2, bobSpeed: 0.15 + Math.random()*0.2,
      shape: Math.floor(Math.random()*room.smoke.COUNT), born: 0.75 + Math.random()*0.35,
      fade: 0, gone: false,                    // eases in when added, out when the count comes down
    };
  }
  function fogTints(R, G, B){
    const key = (R >> 3) + ',' + (G >> 3) + ',' + (B >> 3);
    if(fog.key === key && fog.tints.length === room.smoke.shapes().length) return fog.tints;
    fog.key = key;
    const old = fog.tints;
    fog.tints = room.smoke.shapes().map((s, i) => tintSprite(old[i] || null, s, R, G, B));
    return fog.tints;
  }
  // ---- The haze budget ----
  // The sky's lift, the fog, the fog's own light, the smoke wisps, the glow
  // field and Pop's bloom are each tuned to look right alone, and every one of
  // them is light ADDED to the frame — which also keeps most of the frame
  // before it. So with the smoke on, in a chorus, over the Nebula, they pile up
  // into a wall of light: the colours are soft, there is just far too much of
  // them. Rather than dim each one (and lose the quiet passages, where they are
  // right), the room adds up how much haze is being asked for and, past a
  // budget, turns all of it down together — the more that is asked, the further
  // down. A verse with nothing on is untouched; the cords are never trimmed.
  const HAZE_BUDGET = 1.2;    // ← how much haze the room carries before it starts turning it down (lower = dimmer when busy)
  const HAZE_SQUEEZE = 0.75;  // ← how hard it turns down past the budget
  const HAZE_FLOOR = 0.3;     // ← never further down than this
  let hazeTrim = 1, hazeLoad = 0;   // 1 = as tuned; eased, so the haze never steps
  function hazeStep(dtMs){
    const s = sstep(0, 1, moodFx.smoke.a), d = sstep(0, 1, moodFx.disco.a);
    const lvl = clamp01(fog.lvl*0.8 + fog.hit*0.6);
    const fogL = s*(FOG_BRIGHTNESS*(0.14 + 0.26*lvl + 0.35*fog.haze) + FOG_LIGHT + 0.45*lvl);   // the fog and its light, as paintFog asks for them
    const wispL = 0.3 + 0.9*chorusness;                                                         // the smoke wisps fill with the section
    const skyL = light.behind();                                                                // a lit sky or picture behind it all (the page's own sum: which room, the sky's lift, the picture's swell)
    const popL = light.bloom();                                                                 // the bloom re-adds whatever is bright (the page's: whether Pop is on, and how strong)
    hazeLoad = fogL + wispL + skyL + popL + 0.4*d;
    const want = Math.max(HAZE_FLOOR, 1/(1 + HAZE_SQUEEZE*Math.max(0, hazeLoad - HAZE_BUDGET)));
    hazeTrim += (want - hazeTrim)*Math.min(1, dtMs/(want < hazeTrim ? 500 : 1500));             // down in half a second, back up over a second and a half
  }
  function paintFog(now, s){
    room.smoke.now(room.smoke.COUNT);   // the fog's puffs use all of them (usually long since baked in idle time)
    const w = viewW, h = viewH, mn = Math.min(w, h), dt = moodFx.dt;
    // How thick: the bass as a level settled over a third of a second, and the hits on top.
    fog.lvl += (clamp01(smoothBass*1.4) - fog.lvl)*Math.min(1, dt/0.35);
    const lvl = clamp01(fog.lvl*0.8 + fog.hit*0.6);
    const density = (0.14 + 0.26*lvl + 0.35*fog.haze)*s;   // a modest bed from the bass; the rest is what the shots leave behind
    const want = Math.round(Math.max(10, Math.min(24, w*h/90000))*fxQuality*(reduceMotion ? 0.7 : 1)*(SMALL_SCREEN ? SMOKE_PHONE_THIN : 1));
    const puffs = fog.puffs;
    while(puffs.length < want) puffs.push(makePuff());
    for(let i = want; i < puffs.length; i++) puffs[i].gone = true;
    // The colour: the room's light at full chroma, as a stage fog takes a
    // coloured lamp — a touch of white so it still reads as vapour, brighter on
    // the bass.
    const fogHsl = room.hsl(0, 1, 0.5 + 0.14*lvl);
    const [r, g, b] = hslToRgb(fogHsl[0], HAZE_CHROMA, fogHsl[2]);
    let R = Math.round(r*0.92 + 255*0.08), G = Math.round(g*0.92 + 255*0.08), B = Math.round(b*0.92 + 255*0.08);
    // Disco on: the fog is lit by the beams instead — their colours, as far as
    // Disco has faded in — and it flashes with them on the kick (below).
    const d = sstep(0, 1, moodFx.disco.a);
    if(d > 0.005 && disco.beams.length){
      let br = 0, bg = 0, bb = 0;
      for(const bm of disco.beams){ br += bm.rgb[0]; bg += bm.rgb[1]; bb += bm.rgb[2]; }
      const n = disco.beams.length, k = 0.65*d;
      R = Math.round(R*(1 - k) + br/n*k); G = Math.round(G*(1 - k) + bg/n*k); B = Math.round(B*(1 - k) + bb/n*k);
    }
    const tints = fogTints(R, G, B);
    const top = Math.round(h*FOG_TOP), lh = h - top;
    if(!fog.layer){ fog.layer = doc.createElement('canvas'); fog.lctx = fog.layer.getContext('2d'); }
    const fw = Math.max(1, Math.round(w*SOFT_PX)), fh = Math.max(1, Math.round(lh*SOFT_PX));   // a soft layer (see SOFT_PX): the fog is painted in points, the transform does the rest
    if(fog.layer.width !== fw || fog.layer.height !== fh){ fog.layer.width = fw; fog.layer.height = fh; }
    const c = fog.lctx;
    c.setTransform(SOFT_PX, 0, 0, SOFT_PX, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, w, lh);
    const bed = c.createLinearGradient(0, lh*0.45, 0, lh);   // a soft bed the puffs roll over
    bed.addColorStop(0, 'rgba(' + R + ',' + G + ',' + B + ',0)'); bed.addColorStop(1, 'rgba(' + R + ',' + G + ',' + B + ',0.55)');
    c.fillStyle = bed; c.fillRect(0, 0, w, lh);
    // A puff's place, turn and stretch as one transform set outright: no save()/restore() per puff (the layer is only copied from afterwards).
    const laid = (x, y, rot, wide) => { const co = Math.cos(rot)*SOFT_PX, si = Math.sin(rot)*SOFT_PX; c.setTransform(co*wide, si*wide, -si, co, x*SOFT_PX, y*SOFT_PX); };
    const wind = (1 + 0.6*lvl)*(reduceMotion ? 0.5 : 1);
    for(let i = puffs.length - 1; i >= 0; i--){
      const p = puffs[i];
      p.fade += (p.gone ? -dt : dt)/1.2;
      if(p.fade <= 0 && p.gone){ puffs.splice(i, 1); continue; }
      p.fade = Math.min(1, p.fade);
      p.x += p.vx*wind*dt;
      if(p.x > 1.35) p.x -= 1.7; else if(p.x < -0.35) p.x += 1.7;
      p.rot += p.spin*dt; p.bob += p.bobSpeed*dt;
      const y = (p.y + 0.012*Math.sin(p.bob))*h - top;
      const half = Math.min(p.r, 0.28)*mn*(1 + 0.10*lvl);   // capped so no puff reaches the layer's top edge
      laid(p.x*w, y, p.rot, p.stretch);
      c.globalAlpha = 0.42*p.born*sstep(0, 1, p.fade);
      c.drawImage(tints[p.shape % tints.length], -half, -half, half*2, half*2);
    }
    // The shots, in front of the bed: each plume on its own clock, drag on its
    // speed (fast out of the nozzle, then drifting), swelling as it goes.
    const shots = fog.shots;
    for(let i = shots.length - 1; i >= 0; i--){
      const p = shots[i], age = now - p.born;
      if(age < 0) continue;                        // the tail of the plume hasn't left the nozzle yet
      if(age > p.life){ shots.splice(i, 1); continue; }
      const u = age/p.life;
      p.vx *= Math.exp(-dt/0.5);
      p.x += p.vx*dt; p.y += p.vy*dt; p.r += p.grow*dt; p.rot += p.spin*dt;
      const env = sstep(0, 0.06, u)*(1 - sstep(0.4, 1, u));
      const half = Math.min(p.r, 0.26)*mn;         // capped like the bed's, for the layer's top edge
      laid(p.x*w, p.y*h - top, p.rot, p.stretch);
      c.globalAlpha = Math.min(1, p.a*env);
      c.drawImage(tints[p.shape % tints.length], -half, -half, half*2, half*2);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, FOG_BRIGHTNESS*density*(0.5 + 0.5*hazeTrim));   // the fog itself thins by half as much as its light does
    ctx.drawImage(fog.layer, -parX(0.5), top - parY(0.5), w, lh);   // in front: against the pointer
    ctx.globalCompositeOperation = 'lighter';                 // lit from inside: the same fog added as light, more on the bass
    ctx.globalAlpha = Math.min(1, (FOG_LIGHT + 0.45*lvl + 0.30*d*disco.flash)*s*hazeTrim);
    ctx.drawImage(fog.layer, -parX(0.5), top - parY(0.5), w, lh);   // in front: against the pointer
    // the nozzle: a short flash of the fog's own light, brighter in its own
    // colour rather than whiter, where a shot just left
    fog.flashes = fog.flashes.filter(f => now - f.at < 260);
    if(fog.flashes.length){
      const [fr, fg, fb] = room.rgb(0, 1, 0.68);
      for(const f of fog.flashes){
        const u = (now - f.at)/260, a = (1 - u)*(f.big ? 0.7 : 0.5)*s, rad = mn*(0.10 + 0.12*u)*(f.big ? 1.3 : 1);
        const g = ctx.createRadialGradient(f.x*w, f.y*h, 0, f.x*w, f.y*h, rad);
        g.addColorStop(0, 'rgba(' + fr + ',' + fg + ',' + fb + ',' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + fr + ',' + fg + ',' + fb + ',0)');
        ctx.fillStyle = g; ctx.fillRect(f.x*w - rad, f.y*h - rad, rad*2, rad*2);
      }
    }
    ctx.restore();
  }

  // ---- Nostalgic: old film ----------------------------------------------------
  const film = { grain: null, pattern: null, vig: null, vigKey: '', leaks: [], next: 0, leakSprites: null };
  function bakeGrain(){
    const N = 160, c = doc.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), px = img.data;
    for(let i = 0; i < N*N; i++){
      const v = 128 + (Math.random() + Math.random() + Math.random() - 1.5)*70;   // softer than flat noise
      px[i*4] = px[i*4+1] = px[i*4+2] = Math.max(0, Math.min(255, Math.round(v))); px[i*4+3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  function bakeLeak(r, g, b){
    const S = 256, c = doc.createElement('canvas'); c.width = c.height = S;
    const cx = c.getContext('2d'), rg = cx.createRadialGradient(S/2, S/2, 0, S/2, S/2, S/2);
    rg.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.9)'); rg.addColorStop(0.35, 'rgba(' + r + ',' + g + ',' + b + ',0.45)');
    rg.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    cx.fillStyle = rg; cx.fillRect(0, 0, S, S);
    return c;
  }
  function spawnLeak(now){
    const side = Math.random() < 0.5 ? -1 : 1;   // the edge it comes in from
    film.leaks.push({ born: now, life: 7000 + Math.random()*5000, x0: side < 0 ? -0.15 : 1.15, y0: 0.1 + Math.random()*0.6,
                      vx: side*(0.35 + Math.random()*0.25), vy: (Math.random() - 0.5)*0.15,   // screens over its life: well into the frame by the middle
                      size: 0.7 + Math.random()*0.6, kind: Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2, rot: (Math.random() - 0.5)*0.6 });
  }
  // The whole frame, graded like Kodachrome rather than a faded print: the hue
  // leaned toward amber, then the chroma pushed toward full (so the lean costs
  // no colour), the blacks lifted into deep teal and the highlights warmed —
  // the amber-and-teal grade — then a leak or two, the grain, and the vignette.
  // Last of everything on the canvas. Four fills, as before.
  function paintFilm(now, n){
    const w = viewW, h = viewH, mn = Math.min(w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'color';      ctx.globalAlpha = FILM_WARMTH*n; ctx.fillStyle = 'rgb(255,150,60)'; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = FILM_CHROMA*n; ctx.fillStyle = 'rgb(255,0,0)'; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';     ctx.globalAlpha = n; ctx.fillStyle = 'rgb(0,14,22)'; ctx.fillRect(0, 0, w, h);   // a hint of teal in the blacks: they stay black
    ctx.globalCompositeOperation = 'multiply';   ctx.globalAlpha = n; ctx.fillStyle = 'rgb(255,222,176)'; ctx.fillRect(0, 0, w, h);
    // the vignette: deep, and warm-dark rather than black
    const key = w + 'x' + h;
    if(film.vigKey !== key){
      const g = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, Math.hypot(w, h)/2);
      g.addColorStop(0, 'rgba(16,6,2,0)'); g.addColorStop(0.45, 'rgba(16,6,2,0)'); g.addColorStop(1, 'rgba(16,6,2,0.72)');
      film.vig = g; film.vigKey = key;
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = n; ctx.fillStyle = film.vig; ctx.fillRect(0, 0, w, h);
    // light leaks: one drifting in from an edge now and then, amber, rose or
    // ember, at full chroma — screened, so each glows in its own colour — over
    // the vignette, as a leak is in the emulsion
    if(!film.leakSprites) film.leakSprites = [bakeLeak(255, 150, 30), bakeLeak(255, 50, 110), bakeLeak(255, 100, 20)];
    if(now >= film.next){ if(film.leaks.length < 2) spawnLeak(now); film.next = now + 9000 + Math.random()*9000; }
    film.leaks = film.leaks.filter(l => now - l.born < l.life);
    ctx.globalCompositeOperation = 'screen';
    for(const l of film.leaks){
      const u = (now - l.born)/l.life, env = sstep(0, 0.3, u)*(1 - sstep(0.6, 1, u));
      const R = l.size*mn;
      ctx.save();
      ctx.translate((l.x0 + l.vx*u)*w, (l.y0 + l.vy*u)*h); ctx.rotate(l.rot); ctx.scale(1.7, 1);
      ctx.globalAlpha = 0.6*env*n;
      ctx.drawImage(film.leakSprites[l.kind], -R, -R, R*2, R*2);
      ctx.restore();
    }
    // grain: a baked tile of noise at a new offset each frame (every other frame
    // once the counts are down). Laid at the canvas's OWN pixels, transform
    // aside — one speck is one screen pixel on a Retina screen, film grain, not
    // the two-by-two squares a point-sized speck would be.
    if(fxQuality >= 0.5 || (moodFx.frames & 1) === 0){
      if(!film.grain){ film.grain = bakeGrain(); film.pattern = ctx.createPattern(film.grain, 'repeat'); }
      const cw = ctx.canvas.width, ch = ctx.canvas.height, ox = Math.floor(Math.random()*160), oy = Math.floor(Math.random()*160);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, -ox, -oy);
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.14*n;
      ctx.fillStyle = film.pattern; ctx.fillRect(ox, oy, cw, ch);
      ctx.restore();
    }
    ctx.restore();
  }
  // The glow field's clock: it runs at the real pace until Nostalgic is on,
  // then at seven tenths — a slower breath. Advanced by the real gap, so at
  // zero it IS the wall clock, a 60Hz laptop and a 120Hz display alike.
  let fxGlowT = 0, fxGlowLast = 0;
  function fxGlowClock(now){
    if(!fxGlowLast){ fxGlowT = now; fxGlowLast = now; }
    fxGlowT += (now - fxGlowLast)*(1 - 0.3*sstep(0, 1, moodFx.nostalgic.a));
    fxGlowLast = now;
    return fxGlowT;
  }

  // The effects over the room: fog, then the glints (they land on the fog
  // too), then the film grade over all of it (called from drawRoom, after the
  // water).
  function fxPaintOver(now){
    fxFrame(now);
    const d = sstep(0, 1, moodFx.disco.a), s = sstep(0, 1, moodFx.smoke.a), n = sstep(0, 1, moodFx.nostalgic.a);
    if(s > 0.005) paintFog(now, s);
    if(d > 0.005) paintGlints(now, d);
    if(n > 0.005) paintFilm(now, n);
  }
  // The Nebula's gas, as the effects have it: brighter and more vivid with
  // Disco (and a touch more on the kick), a violet haze over it with Smoke
  // (the colour kept: the fog is what softens the room, the sky stays lit),
  // amber and ember with Nostalgic. At the wipe's own alpha, over the sky
  // just painted.
  function fxTintNebula(alpha, sky, sx, sy, sw, sh){
    const d = sstep(0, 1, moodFx.disco.a), s = sstep(0, 1, moodFx.smoke.a), n = sstep(0, 1, moodFx.nostalgic.a);
    if(d + s + n < 0.01) return;
    const w = viewW, h = viewH;
    ctx.save();
    if(n > 0.01){ ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = alpha*0.45*n; ctx.fillStyle = 'rgb(255,140,50)'; ctx.fillRect(0, 0, w, h); }
    if(s > 0.01){
      ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = alpha*0.12*s; ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = alpha*s; ctx.fillStyle = 'rgb(26,12,56)'; ctx.fillRect(0, 0, w, h);
    }
    if(d > 0.01){
      ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = alpha*0.3*d; ctx.fillStyle = 'rgb(255,0,0)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha*d*(0.22 + 0.10*disco.flash)*hazeTrim;
      ctx.drawImage(sky, sx, sy, sw, sh, 0, 0, w, h);
    }
    ctx.restore();
  }

  return {
    NAMES: FX_NAMES,
    set(name, on){ return setFx(name, on); },
    isOn(name){ return !!(moodFx[name] && moodFx[name].on); },
    on(){ return fxOn(); },
    quality(){ return fxQuality; },
    kick(hit, v){ pulseMs = v.beatMs; reduceMotion = v.reduce; chorusness = v.chorus; lastSurge = v.surgeAt; fxKick(hit); },   // (a hit comes between frames: the page hands the song as it stands)
    fogShot(side, big){ fogShot(side, big); },
    paintBehind(c, now, f){ taken(c, f); fxPaintBehind(now); },
    paintOver(c, now, f){ taken(c, f); fxPaintOver(now); },
    glowClock(now){ return fxGlowClock(now); },
    tintNebula(c, alpha, sky, sx, sy, sw, sh, w, h){ ctx = c; viewW = w; viewH = h; fxTintNebula(alpha, sky, sx, sy, sw, sh); },   // (at the frame's wipe, before the frame is read: the page hands the screen as it stands)
    haze: { trim(){ return hazeTrim; }, step(dtMs, f){ chorusness = f.chorus; hazeStep(dtMs); }, load(){ return hazeLoad; }, BUDGET: HAZE_BUDGET, SQUEEZE: HAZE_SQUEEZE, FLOOR: HAZE_FLOOR },
    state(){ return { on: fxOn(), a: FX_NAMES.map(n => moodFx[n].a), quality: fxQuality, frames: moodFx.frames, beams: disco.beams.length, glints: disco.glints.length, look: disco.lookIdx, prog: disco.prog, drive: disco.drive, flash: disco.flash,
                      puffs: fog.puffs.length, shots: fog.shots.length, fogHaze: fog.haze, fogHit: fog.hit, leaks: film.leaks.length, trim: hazeTrim, load: hazeLoad }; },
    inside(){ return { moodFx, disco, fog, film,   // (for a check: read, and set up, never by the page)
                       K: { FX_FADE_S, DISCO_BRIGHTNESS, DISCO_GLINT, BEAM_LIFT, FOG_BRIGHTNESS, FOG_LIGHT, FILM_WARMTH, FILM_CHROMA, BEAM_W, BEAM_H, GLINT_PX, DISCO_LOOKS, DISCO_LOOKS_HOT, DISCO_PROGRAMS, DISCO_BARS, DISCO_SHOW_AT, DISCO_HOT_AT, FOG_TOP },
                       setQuality(q){ fxQuality = q; } }; },
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.MoodEffects = api;
})(typeof window !== 'undefined' ? window : globalThis);
