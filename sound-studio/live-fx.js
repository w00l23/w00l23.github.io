// Live FX 🎛 — a small pad of five effects to play by hand over the song.
// Hold one (keys 1 to 5, or its button on the pad) and it is on; let go and it
// fades away by itself. Each is a sound and a picture together:
//
//   1  Echo    the song repeats itself         the picture leaves ghost frames
//   2  Hall    a big space-hall reverb         the room opens, far lights drift away
//   3  Under   a low-pass sweep, under water   soft and blue, light falling in, a few bubbles
//   4  Tape    the tape slows to a stop        the world freezes, its colours drain
//   5  Bass    a bass boost                    camera shake, a glow on every kick
//
// The sound sits at the very end of the song's own path, after the analyser:
// what the scenes, the tempo counter, the lyric lock, a recording and the game
// hear is the song as it is. Nothing here touches the player (its position or
// its speed), which is the one clock the rhythm game reads, so the game's
// timing and its scoring cannot move. The tape stop is done with a delay line
// that grows (the sound falls in pitch and stops) while the song itself plays
// on underneath; letting go brings the song back where it really is.
//
// The picture is painted onto the studio's own canvas, under the game's notes
// and the words. While nothing is held it costs nothing: paint() returns at
// once and the sound path is the plain one it always was (the effect nodes
// are only built the first time an effect is used).
//
// The studio calls four things: LiveFx.input() where the song goes to the
// speakers, LiveFx.paint() once a frame, LiveFx.kick() on a kick drum, and
// LiveFx.toggle() for the pad. Without this file there is simply no pad.
(function(){
'use strict';

const FX = [
  { id: 'echo',  code: 'Digit1', key: '1', name: 'Echo',  icon: '◌', hue: '111,227,255', tip: 'echo: the song repeats itself and the picture leaves ghosts' },
  { id: 'hall',  code: 'Digit2', key: '2', name: 'Hall',  icon: '✧', hue: '181,156,255', tip: 'space hall: a big reverb, the room opens and far lights drift away' },
  { id: 'water', code: 'Digit3', key: '3', name: 'Under', icon: '≈', hue: '90,162,255',  tip: 'underwater: the song goes dull and deep, the picture soft and blue' },
  { id: 'tape',  code: 'Digit4', key: '4', name: 'Tape',  icon: '◼', hue: '214,224,255', tip: 'tape stop: the song slows to a halt, the world freezes and its colours drain' },
  { id: 'bass',  code: 'Digit5', key: '5', name: 'Bass',  icon: '◉', hue: '125,240,180', tip: 'bass hit: more low end, the camera shakes and the edges glow on the kick' },
];
const BY_ID = {}, BY_CODE = {};
FX.forEach(f => { BY_ID[f.id] = f; BY_CODE[f.code] = f; BY_CODE[f.code.replace('Digit', 'Numpad')] = f; });

const SMALL = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) && Math.min(screen.width, screen.height) < 600;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// ---- what is held ----------------------------------------------------------
// An effect is on while anything holds it: its key, or any finger on its button.
const holders = {};          // id -> how many
const keyDown = {};          // id -> its key is down
const lvl = {};              // id -> 0..1, eased: what the picture goes by
FX.forEach(f => { holders[f.id] = 0; lvl[f.id] = 0; });

function hold(id){
  if(!BY_ID[id]) return;
  if(++holders[id] === 1){ soundOn(id); pictureOn(id); mark(id, true); }
}
function release(id){
  if(!BY_ID[id] || holders[id] <= 0) return;
  if(--holders[id] === 0){ soundOff(id); mark(id, false); }
}
function releaseAll(){
  FX.forEach(f => { keyDown[f.id] = false; while(holders[f.id] > 0) release(f.id); });
  if(pad) pad.querySelectorAll('button').forEach(b => { b._ptrs && b._ptrs.clear(); });
}

// ---- the sound -------------------------------------------------------------
const TAPE_S = 0.9;                 // how long the tape takes to stop
const TAPE_DELAY = TAPE_S/2;        // a speed falling evenly to nothing over TAPE_S leaves the sound this far behind
const HALL_S = 4.2;                 // the hall's tail
const ECHO_TAIL_S = 7;              // the echo's repeats (half as loud each, at most 0.56 s apart): under a thousandth by then
let A = null;                       // { ctx, input, dest, built, ...nodes }
let beatS = 0;                      // the song's beat, in seconds, when the studio knows it

// Where the song goes on its way to the speakers. Until an effect is first
// used this is one gain straight into `dest`: the path the song always had.
function input(actx, dest){
  if(!A || A.ctx !== actx || A.dest !== dest){
    A = { ctx: actx, dest, built: false, input: actx.createGain() };
    A.input.connect(dest);
  }
  return A.input;
}
function hallImpulse(c){
  // A long, dark, wide room made from noise: each side its own, the top end
  // dying sooner than the low end, 25 ms before the first reflection.
  const sr = c.sampleRate, n = Math.round(sr*HALL_S), pre = Math.round(sr*0.025);
  const buf = c.createBuffer(2, n, sr);
  for(let ch = 0; ch < 2; ch++){
    const d = buf.getChannelData(ch);
    let y = 0;
    // exp(-t/τ) for the three curves, each one step on by one multiply instead
    // of three Math.exp a sample (the same curves; the room took a phone a
    // noticeable moment to make).
    const m90 = Math.exp(-1/(sr*0.9)), m62 = Math.exp(-1/(sr*0.62)), m12 = Math.exp(-1/(sr*0.012));
    let e90 = 1, e62 = 1, e12 = 1;
    for(let i = pre; i < n; i++){
      const k = 0.08 + 0.72*e90;                         // the one-pole's opening: bright at first, dull later
      y += ((Math.random()*2 - 1) - y)*k;
      d[i] = y*e62*(1 - e12);                            // RT60 about four seconds, a soft start
      e90 *= m90; e62 *= m62; e12 *= m12;
    }
  }
  return buf;
}
// The room is made once, at a quiet moment after the pad is first opened or
// an effect first used, not in the middle of a press. Hall asks for it at
// once if it is still to come.
function hallReady(){ if(A && !A.impulse) A.impulse = hallImpulse(A.ctx); return A ? A.impulse : null; }
function hallSoon(){
  if(!A || A.impulse || A.impulseAsked) return;
  A.impulseAsked = true;
  const later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 120);
  later(() => { try{ hallReady(); if(A && A.conv && !A.conv.buffer) A.conv.buffer = A.impulse; }catch(e){} });
}
function build(){
  if(!A || A.built) return !!A;
  const c = A.ctx, out = A.dest;
  A.open = Math.min(20000, c.sampleRate*0.49);            // the low-pass, wide open: nothing of the song is lost
  A.trim = c.createGain();
  A.lp = c.createBiquadFilter(); A.lp.type = 'lowpass'; A.lp.frequency.value = A.open; A.lp.Q.value = 0;
  A.shelf = c.createBiquadFilter(); A.shelf.type = 'lowshelf'; A.shelf.frequency.value = 130; A.shelf.gain.value = 0;
  A.tape = c.createDelay(1); A.tape.delayTime.value = 0;
  A.tapeGain = c.createGain();
  A.trim.connect(A.lp); A.lp.connect(A.shelf); A.shelf.connect(A.tape); A.tape.connect(A.tapeGain); A.tapeGain.connect(out);
  // Echo: a send into a delay that feeds itself through a dull filter, so each repeat is softer and darker.
  A.echoSend = c.createGain(); A.echoSend.gain.value = 0;
  A.echoDelay = c.createDelay(1.5); A.echoDelay.delayTime.value = 0.36;
  A.echoTone = c.createBiquadFilter(); A.echoTone.type = 'lowpass'; A.echoTone.frequency.value = 3200;
  A.echoFb = c.createGain(); A.echoFb.gain.value = 0.5;
  A.echoWet = c.createGain(); A.echoWet.gain.value = 0.85;
  A.echoSend.connect(A.echoDelay); A.echoDelay.connect(A.echoTone);
  A.echoTone.connect(A.echoFb); A.echoFb.connect(A.echoDelay); A.echoTone.connect(A.echoWet);
  // Like the hall, the echo is only plugged in while it is heard (and for its
  // repeats): its loop feeding itself was otherwise run for the rest of the visit.
  A.echoLive = false; A.echoTimer = 0;
  // Hall: a send into the long room. The room is only plugged in while it is
  // heard (and for its tail), so a phone is not convolving silence all day.
  A.hallSend = c.createGain(); A.hallSend.gain.value = 0;
  A.conv = c.createConvolver(); if(A.impulse) A.conv.buffer = A.impulse; else hallSoon();
  A.hallWet = c.createGain(); A.hallWet.gain.value = 1.5;
  A.tapeGain.connect(A.hallSend); A.conv.connect(A.hallWet); A.hallWet.connect(out);
  A.hallLive = false; A.hallTimer = 0;
  // The song now goes through the chain. Wide open, it is the same song.
  try{ A.input.disconnect(); }catch(e){}
  A.input.connect(A.trim);
  A.built = true;
  return true;
}
function soundOn(id){
  if(!A) return;                     // no song has played yet: the picture alone
  build();
  const c = A.ctx, t = c.currentTime;
  try{
    if(id === 'echo'){
      // Three sixteenths of the beat when the studio knows the tempo: the echo lands between the beats.
      let d = beatS ? beatS*0.75 : 0.36;
      while(d > 0.56) d /= 2;
      while(d < 0.19) d *= 2;
      if(Math.abs(d - A.echoDelay.delayTime.value) > 0.01) A.echoDelay.delayTime.setTargetAtTime(d, t, 0.04);
      clearTimeout(A.echoTimer);
      if(!A.echoLive){ A.tapeGain.connect(A.echoSend); A.echoWet.connect(A.dest); A.echoLive = true; }
      A.echoSend.gain.cancelScheduledValues(t); A.echoSend.gain.setTargetAtTime(1, t, 0.03);
    }else if(id === 'hall'){
      clearTimeout(A.hallTimer);
      if(!A.conv.buffer) A.conv.buffer = hallReady();   // (pressed before its quiet moment came)
      if(!A.hallLive){ A.hallSend.connect(A.conv); A.hallLive = true; }
      A.hallSend.gain.cancelScheduledValues(t); A.hallSend.gain.setTargetAtTime(1, t, 0.05);
    }else if(id === 'water'){
      A.lp.frequency.cancelScheduledValues(t); A.lp.frequency.setTargetAtTime(300, t, 0.22);   // the sweep down
      A.lp.Q.cancelScheduledValues(t); A.lp.Q.setTargetAtTime(9, t, 0.2);                       // ...with a soft ring at its edge
    }else if(id === 'tape'){
      // The delay grows as the square of the time: the sound's speed falls
      // evenly from the song's own to nothing, the way a stopped tape does.
      const curve = new Float32Array(48);
      for(let i = 0; i < curve.length; i++){ const u = i/(curve.length - 1); curve[i] = TAPE_DELAY*u*u; }
      const p = A.tape.delayTime, g = A.tapeGain.gain;
      p.cancelScheduledValues(t); p.setValueAtTime(0, t); p.setValueCurveAtTime(curve, t + 0.005, TAPE_S);
      g.cancelScheduledValues(t); g.setTargetAtTime(1, t, 0.02); g.setTargetAtTime(0, t + TAPE_S*0.78, TAPE_S*0.07);
      A.tapeAt = t + 0.005;
    }else if(id === 'bass'){
      A.shelf.gain.cancelScheduledValues(t); A.shelf.gain.setTargetAtTime(12, t, 0.012); A.shelf.gain.setTargetAtTime(9, t + 0.14, 0.2);   // a hit, then a hold
      A.trim.gain.cancelScheduledValues(t); A.trim.gain.setTargetAtTime(0.76, t, 0.012);   // room for it, so the low end does not clip
    }
  }catch(e){ console.warn('Sound Studio: live FX', id, e); }
}
function soundOff(id){
  if(!A || !A.built) return;
  const c = A.ctx, t = c.currentTime;
  try{
    if(id === 'echo'){
      A.echoSend.gain.cancelScheduledValues(t); A.echoSend.gain.setTargetAtTime(0, t, 0.06);   // no more goes in; what is in there rings out
      clearTimeout(A.echoTimer);
      A.echoTimer = setTimeout(()=>{ if(holders.echo > 0 || !A.echoLive) return; try{ A.tapeGain.disconnect(A.echoSend); A.echoWet.disconnect(A.dest); }catch(e){} A.echoLive = false; }, ECHO_TAIL_S*1000);   // unplugged once its repeats have died away
    }else if(id === 'hall'){
      A.hallSend.gain.cancelScheduledValues(t); A.hallSend.gain.setTargetAtTime(0, t, 0.08);
      clearTimeout(A.hallTimer);
      A.hallTimer = setTimeout(()=>{ if(holders.hall > 0 || !A.hallLive) return; try{ A.hallSend.disconnect(A.conv); }catch(e){} A.hallLive = false; }, (HALL_S + 1.5)*1000);
    }else if(id === 'water'){
      A.lp.frequency.cancelScheduledValues(t); A.lp.frequency.setTargetAtTime(A.open, t, 0.16);
      A.lp.Q.cancelScheduledValues(t); A.lp.Q.setTargetAtTime(0, t, 0.2);
    }else if(id === 'tape'){
      // Quiet for a moment, the delay back to none while nothing is heard,
      // then the song fades back in, where it really is.
      const el = Math.max(0, t - A.tapeAt), u = Math.min(1, el/TAPE_S), cur = TAPE_DELAY*u*u;
      const p = A.tape.delayTime, g = A.tapeGain.gain;
      p.cancelScheduledValues(t); p.setValueAtTime(cur, t); p.setValueAtTime(0, t + 0.07);
      g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.012); g.setTargetAtTime(1, t + 0.08, 0.14);
    }else if(id === 'bass'){
      A.shelf.gain.cancelScheduledValues(t); A.shelf.gain.setTargetAtTime(0, t, 0.14);
      A.trim.gain.cancelScheduledValues(t); A.trim.gain.setTargetAtTime(1, t, 0.14);
    }
  }catch(e){ console.warn('Sound Studio: live FX', id, e); }
}

// ---- the picture -----------------------------------------------------------
const BUF_LONG = SMALL ? 400 : 768;   // the small copy of the frame the ghosts, the hall and the water are made from
const STILL_LONG = 1600;              // the frozen frame, close to full size
const SOFT_MIN_PX = 72000;             // (see sizeBuffers)
const GHOSTS = SMALL ? 3 : 4, GHOST_MS = 110;
const STARS = SMALL ? 26 : 44;        // few, and soft: far lights, not scratches
const WATER_BANDS = SMALL ? 14 : 24;  // thin enough that one band never tears from the next
const SHAFTS = SMALL ? 3 : 5, BUBBLES = SMALL ? 6 : 10;
const HALL_KEEP = 0.7, HALL_SHOW = 0.8;   // each room inside the room is this much fainter than the one around it; how strongly the far rooms show
let buf = null, bctx = null, soft = null, sctx = null, hallBuf = null, hallOld = null, hallEdge = null;   // (the hall keeps two and swaps them: a canvas drawn onto itself is a slow copy)
let ghosts = [], ghostAt = 0, ghostN = 0;
let still = null, stillGray = null, wantStill = false, haveStill = false, drain = 0;
let streaks = null;   // the hall's lights' three fades, one a colour, a unit long
let stars = null, glow = null, shaft = null, bubbles = null;
let pulse = 0, shakeWant = 0, lastPaint = 0, wasBusy = false, hallOn = false, idleAt = 0;
const FREE_AFTER_MS = 30000;   // the picture's buffers (about 11 MB) are given back once no effect has been held this long; made again on the next
function freeBuffers(){
  for(const c of [buf, soft, hallBuf, hallOld, hallEdge, still, stillGray, glow, shaft].concat(ghosts)) if(c) c.width = c.height = 0;
  buf = bctx = soft = sctx = hallBuf = hallOld = hallEdge = still = stillGray = glow = shaft = null;
  ghosts = []; ghostN = 0;
}

function mk(w, h){ const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
// How a ghost or a far room is laid over the picture: "lighten", which shows
// it only where it is brighter than what is already there. Dark adds nothing
// and bright on bright stays as it is, so nothing can pile up: not on a
// bright picture, and not in a scene that keeps part of its last frame (the
// firework sky), where light added to light came back round and grew. A
// browser without it adds the light instead, at a low strength.
const LAY = (()=>{ try{ const c = mk(2, 2).getContext('2d'); c.globalCompositeOperation = 'lighten'; return c.globalCompositeOperation === 'lighten' ? 'lighten' : 'lighter'; }catch(e){ return 'lighter'; } })();
const LAY_K = LAY === 'lighten' ? 1 : 0.3;
function sizeBuffers(W, H){
  const s = BUF_LONG/Math.max(W, H), bw = Math.max(2, Math.round(W*s)), bh = Math.max(2, Math.round(H*s));
  if(buf && buf.width === bw && buf.height === bh) return;
  buf = mk(bw, bh); bctx = buf.getContext('2d');
  // The water's softer copy. Never a tiny canvas: a browser keeps those off
  // the graphics card, and filling one from the frame every time would mean
  // reading the picture back from the card. On a phone the small copy is
  // soft enough as it is, and stands in for it.
  const k = Math.max(1/2.4, Math.sqrt(SOFT_MIN_PX/(bw*bh)));
  if(k < 0.8){ soft = mk(Math.round(bw*k), Math.round(bh*k)); sctx = soft.getContext('2d'); }
  else { soft = buf; sctx = null; }
  hallBuf = mk(bw, bh); hallOld = mk(bw, bh); hallOn = false;
  // The hall's soft walls: full in the middle, nothing at the edges.
  hallEdge = mk(bw, bh);
  const ec = hallEdge.getContext('2d');
  for(const across of [true, false]){
    const g = across ? ec.createLinearGradient(0, 0, bw, 0) : ec.createLinearGradient(0, 0, 0, bh);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, 'rgba(0,0,0,1)'); g.addColorStop(0.8, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ec.globalCompositeOperation = across ? 'source-over' : 'destination-in';
    ec.fillStyle = g; ec.fillRect(0, 0, bw, bh);
  }
  ghosts = []; ghostN = 0;
  for(let i = 0; i < GHOSTS; i++) ghosts.push(mk(bw, bh));
}
function pictureOn(id){
  if(id === 'tape'){ wantStill = true; drain = 0; }
  if(id === 'bass'){ pulse = 1; shakeWant = Math.max(shakeWant, 3); }
}
// A kick drum landed (the studio's own detector says so).
function kick(ratio){
  if(holders.bass <= 0) return;
  pulse = 1;
  shakeWant = Math.max(shakeWant, 2.2 + Math.min(1.4, (ratio || 0)*0.3));
}
function ease(cur, target, dt, tau){ return cur + (target - cur)*(1 - Math.exp(-dt/tau)); }

// Once a frame, with the studio's own context (already scaled to the window
// in CSS pixels), before the game's notes are drawn. Gives back how hard the
// camera should shake (0 for none).
function paint(ctx, W, H, now, info){
  const dt = Math.min(0.05, (now - (lastPaint || now))/1000);
  lastPaint = now;
  info = info || {};
  if(info.beatMs > 250 && info.beatMs < 1600) beatS = info.beatMs/1000;
  let busy = false;
  for(const f of FX){
    const on = holders[f.id] > 0;
    const tau = f.id === 'tape' ? (on ? 0.03 : 0.2) : (on ? 0.09 : 0.34);   // quick to come, slow to go (the freeze is at once)
    let v = ease(lvl[f.id], on ? 1 : 0, dt, tau);
    if(!on && v < 0.004) v = 0;
    lvl[f.id] = v;
    if(v > 0) busy = true;
  }
  if(!busy){
    if(wasBusy){ wasBusy = false; haveStill = false; ghostN = 0; pulse = 0; drain = 0; hallOn = false; idleAt = now; }
    if(buf && now - idleAt > FREE_AFTER_MS) freeBuffers();
    shakeWant = 0;
    return 0;
  }
  wasBusy = true;
  const still_ = !!info.reduce;          // Reduce Motion: nothing shakes, sways or flies
  const e = lvl.echo, h = lvl.hall, w = lvl.water, tp = lvl.tape, b = lvl.bass;
  const cv = ctx.canvas, frozen = tp > 0.985 && haveStill && !wantStill;
  if(h <= 0) hallOn = false;             // the next hall starts from nothing, whatever else is held
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  if(!frozen && (e > 0 || h > 0 || w > 0)){
    sizeBuffers(W, H);
    bctx.globalCompositeOperation = 'copy';
    bctx.drawImage(cv, 0, 0, buf.width, buf.height);
    bctx.globalCompositeOperation = 'source-over';

    // Underwater: the frame again, soft (a third-size copy stretched back up),
    // in slow bands that sway a little, under a deep blue and a light from above.
    if(w > 0){
      if(sctx){ sctx.globalCompositeOperation = 'copy'; sctx.drawImage(buf, 0, 0, soft.width, soft.height); }
      const bands = still_ ? 1 : WATER_BANDS, sh = soft.height/bands, dh = H/bands;
      ctx.globalAlpha = 0.92*w;
      for(let i = 0; i < bands; i++){
        const dx = still_ ? 0 : Math.sin(now*0.0015 + i*7.2/bands)*7*w;   // one slow wave down the picture
        ctx.drawImage(soft, 0, i*sh, soft.width, sh, dx - 8, i*dh, W + 16, dh + 1);
      }
      ctx.globalAlpha = 1;
      // The depth: clearer and greener near the surface, indigo far down
      // (one flat blue over everything reads as a sheet of glass, not water).
      const dg = ctx.createLinearGradient(0, 0, 0, H);
      dg.addColorStop(0, 'rgba(14,92,168,' + (0.24*w).toFixed(3) + ')');
      dg.addColorStop(0.55, 'rgba(8,50,146,' + (0.36*w).toFixed(3) + ')');
      dg.addColorStop(1, 'rgba(10,20,96,' + (0.5*w).toFixed(3) + ')');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);
      paintWaterLight(ctx, W, H, now, dt, w, still_);
    }

    // Hall: the room inside the room inside the room. A buffer keeps the
    // frame with its own last self set a little smaller in the middle, so the
    // picture runs away into the distance; far lights drift toward the far end.
    if(h > 0){
      const inset = 1 - 0.11*h, bw = buf.width, bh = buf.height;
      const ix = bw*(1 - inset)/2, iy = bh*(1 - inset)/2;
      if(!hallOn){ hallOn = true; hallBuf.getContext('2d').clearRect(0, 0, bw, bh); hallOld.getContext('2d').clearRect(0, 0, bw, bh); }   // nothing left over from the last time
      const swap = hallOld; hallOld = hallBuf; hallBuf = swap;
      const hctx = hallBuf.getContext('2d');
      hctx.globalCompositeOperation = 'copy';
      hctx.globalAlpha = 1;
      hctx.drawImage(buf, 0, 0);
      // A far room shows only where it is brighter than what is in front of
      // it (LAY): its dark is no cover for the picture, and its light cannot pile up.
      hctx.globalCompositeOperation = LAY;
      hctx.globalAlpha = HALL_KEEP*LAY_K;
      hctx.drawImage(hallOld, ix, iy, bw*inset, bh*inset);
      // ...and each room fades out toward its own walls, so no room shows as a frame inside the picture.
      hctx.globalCompositeOperation = 'destination-in';
      hctx.globalAlpha = 1;
      hctx.drawImage(hallEdge, 0, 0, bw, bh);
      hctx.globalCompositeOperation = 'source-over';
      // On screen the living picture stays as sharp as it is; only the far
      // rooms are laid over it, each smaller and fainter, into the distance.
      ctx.globalCompositeOperation = LAY;
      ctx.globalAlpha = HALL_SHOW*LAY_K*h*(1 - 0.35*w);
      ctx.drawImage(hallOld, W*(1 - inset)/2, H*(1 - inset)/2, W*inset, H*inset);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      paintStars(ctx, W, H, dt, h, still_);
    }

    // Echo: the last few moments again, each fainter and a little larger.
    if(e > 0){
      if(now - ghostAt >= GHOST_MS){
        ghostAt = now;
        const g = ghosts[ghostN % GHOSTS].getContext('2d');
        g.globalCompositeOperation = 'copy';
        g.drawImage(buf, 0, 0);
        ghostN++;
      }
      // Each ghost shows only where it is brighter than the picture (LAY):
      // around its shapes, a clear step larger each time, never on top of
      // them. The bright parts keep their detail.
      const have = Math.min(ghostN, GHOSTS);
      const crowd = 1 - 0.5*Math.max(h, w);   // with the hall or the water on too, fainter
      ctx.globalCompositeOperation = LAY;
      for(let k = 1; k <= have; k++){
        const gcv = ghosts[((ghostN - k) % GHOSTS + GHOSTS) % GHOSTS];
        const sc = still_ ? 1 : 1 + 0.05*k, gw = W*sc, gh = H*sc;   // a ring of the picture, not a blur on it
        ctx.globalAlpha = e*crowd*LAY_K*0.62*Math.pow(0.7, k - 1);
        ctx.drawImage(gcv, (W - gw)/2, (H - gh)/2, gw, gh);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }else ghostN = 0;
  }

  // Tape stop: the frame as it stood when the key went down, and a grey copy
  // of it that comes up as the tape slows. Letting go: the colour is back
  // first, then the living picture shows through.
  if(tp > 0){
    if(wantStill){
      wantStill = false;
      const k = Math.min(1, STILL_LONG/Math.max(cv.width, cv.height));
      const sw = Math.max(2, Math.round(cv.width*k)), shh = Math.max(2, Math.round(cv.height*k));
      if(!still || still.width !== sw || still.height !== shh){ still = mk(sw, shh); stillGray = mk(sw, shh); }
      const s1 = still.getContext('2d'), s2 = stillGray.getContext('2d');
      s1.globalCompositeOperation = 'copy'; s1.drawImage(cv, 0, 0, sw, shh);
      s2.globalCompositeOperation = 'copy'; s2.drawImage(still, 0, 0);
      s2.globalCompositeOperation = 'saturation';
      if(s2.globalCompositeOperation !== 'saturation') s2.globalCompositeOperation = 'color';
      s2.fillStyle = '#7c8088'; s2.fillRect(0, 0, sw, shh);
      s2.globalCompositeOperation = 'source-over';
      s2.fillStyle = 'rgba(4,6,14,0.3)'; s2.fillRect(0, 0, sw, shh);   // drained, and a shade darker
      haveStill = true;
    }
    if(haveStill){
      const on = holders.tape > 0;
      drain = ease(drain, on ? 1 : 0, dt, on ? TAPE_S*0.36 : 0.09);
      ctx.globalAlpha = Math.min(1, tp*1.02);
      ctx.drawImage(still, 0, 0, W, H);
      if(drain > 0.004){ ctx.globalAlpha = Math.min(1, tp*1.02)*drain; ctx.drawImage(stillGray, 0, 0, W, H); }
      ctx.globalAlpha = 1;
    }
  }

  // Bass: a cool glow in from the edges, up with each kick, and the shake.
  if(b > 0){
    if(!glow) glow = makeGlow();
    pulse = still_ ? ease(pulse, 0.45, dt, 0.5) : pulse*Math.exp(-dt/0.17);
    const a = b*Math.min(0.85, 0.1 + 0.5*pulse + 0.3*clamp01(info.bass || 0));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.drawImage(glow, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  let shake = 0;
  if(b > 0 && !still_) shake = shakeWant*b*(info.play ? 0.35 : 1);   // in the game the notes stay readable
  shakeWant = 0;
  return shake;
}
function makeGlow(){
  const c = mk(128, 128), g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 26, 64, 64, 92);
  rg.addColorStop(0, 'rgba(70,150,255,0)');
  rg.addColorStop(0.55, 'rgba(70,150,255,0.22)');
  rg.addColorStop(1, 'rgba(110,215,255,0.95)');
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  return c;
}
// The hall's far lights: a few soft streaks drifting toward the far end, each
// bright at its head and fading along its tail, coming up out of nothing at
// the edge and going out before the middle.
function paintStars(ctx, W, H, dt, h, still_){
  if(!stars){
    stars = [];
    for(let i = 0; i < STARS; i++) stars.push({ a: Math.random()*Math.PI*2, r: 0.12 + Math.random()*0.88, v: 0.07 + Math.random()*0.1, c: i % 3, w: 1.1 + Math.random()*1.3 });
  }
  const cx = W/2, cy = H/2, R = Math.hypot(W, H)/2;
  if(!streaks) streaks = ['236,240,255', '176,206,255', '204,188,255'].map(c => {   // bright at 0, the head, to nothing at 1
    const g = ctx.createLinearGradient(0, 0, 1, 0);
    g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(1, 'rgba(' + c + ',0)');
    return g;
  });
  const M = ctx.getTransform();
  ctx.globalCompositeOperation = 'lighter';
  for(const s of stars){
    if(!still_){
      s.r -= s.v*s.r*dt;                              // falling away toward the far end, slower the farther it is
      if(s.r < 0.1){ s.r = 0.9 + Math.random()*0.15; s.a = Math.random()*Math.PI*2; }
    }
    const seen = clamp01((s.r - 0.1)/0.22)*clamp01((1.05 - s.r)/0.2);   // in at the edge, out before the middle
    if(seen < 0.02) continue;
    const r1 = s.r*R, r0 = r1 + (0.015 + 0.075*h)*R*Math.min(1, s.r*1.4);   // the head, and the tail behind it (longer out at the edge)
    const ca = Math.cos(s.a), sa = Math.sin(s.a);
    // Its colour's one fade, stretched from the head to the end of the tail (no gradient built per light).
    const x = cx + ca*r1, y = cy + sa*r1, L = r0 - r1;
    ctx.setTransform((M.a*ca + M.c*sa)*L, (M.b*ca + M.d*sa)*L, M.c*ca - M.a*sa, M.d*ca - M.b*sa, M.a*x + M.c*y + M.e, M.b*x + M.d*y + M.f);
    ctx.globalAlpha = Math.min(1, 0.55*h*seen);
    ctx.fillStyle = streaks[s.c];
    ctx.fillRect(-0.4*s.w/L, -s.w/2, 1 + 0.4*s.w/L, s.w);
  }
  ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
// The water's light: a few wide soft shafts slanting down from the surface,
// each breathing slowly (never faster than once in six seconds), and a few
// small bubbles going up. With Reduce Motion the shafts hold still and there
// are no bubbles.
function makeShaft(){
  const c = mk(128, 256), g = c.getContext('2d');
  const across = g.createLinearGradient(0, 0, 128, 0);
  across.addColorStop(0, 'rgba(150,220,255,0)');
  across.addColorStop(0.5, 'rgba(150,220,255,1)');
  across.addColorStop(1, 'rgba(150,220,255,0)');
  g.fillStyle = across; g.fillRect(0, 0, 128, 256);
  const down = g.createLinearGradient(0, 0, 0, 256);     // strongest under the surface, gone before the floor
  down.addColorStop(0, 'rgba(0,0,0,0.9)');
  down.addColorStop(0.5, 'rgba(0,0,0,0.4)');
  down.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = down; g.fillRect(0, 0, 128, 256);
  return c;
}
function paintWaterLight(ctx, W, H, now, dt, w, still_){
  if(!shaft) shaft = makeShaft();
  const t = still_ ? 0 : now/1000;
  ctx.globalCompositeOperation = 'lighter';
  for(let i = 0; i < SHAFTS; i++){
    const u = (i + 0.5)/SHAFTS;
    const x = W*(0.06 + 0.88*u) + Math.sin(t*0.11 + i*2.1)*W*0.025;
    const wide = W*(0.22 + 0.08*Math.sin(i*1.7 + 0.4));
    const breath = 0.6 + 0.4*Math.sin(t*(0.5 + 0.13*i) + i*1.9);        // 0.08 to 0.16 Hz
    ctx.save();
    ctx.translate(x, -H*0.04);
    ctx.rotate(0.2 + 0.05*Math.sin(t*0.09 + i));                          // slanting, the way light falls into water
    ctx.globalAlpha = w*(0.06 + 0.08*breath);
    ctx.drawImage(shaft, -wide/2, 0, wide, H*1.05);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if(!still_){
    if(!bubbles){
      bubbles = [];
      for(let i = 0; i < BUBBLES; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: 1.6 + Math.random()*2.8, v: 0.022 + Math.random()*0.03, p: Math.random()*6.28 });
    }
    ctx.lineWidth = 1;
    for(const b of bubbles){
      b.y -= b.v*dt;                                                      // a slow rise: the whole height in half a minute
      if(b.y < -0.03){ b.y = 1.03; b.x = Math.random(); }
      const bx = (b.x + Math.sin(t*0.7 + b.p)*0.006)*W, by = b.y*H;
      const a = w*0.34*clamp01(b.y*5)*clamp01((1.03 - b.y)*8);            // out as it nears the surface
      ctx.strokeStyle = 'rgba(190,232,255,' + a.toFixed(3) + ')';
      ctx.fillStyle = 'rgba(150,210,255,' + (a*0.25).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI*2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---- the pad ---------------------------------------------------------------
let pad = null, opener = null;
const CSS = `
  #lfxPad{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:11;
    display:flex;gap:8px;padding:8px;border-radius:16px;background:var(--glass, rgba(14,13,22,0.7));
    border:1px solid var(--line, rgba(255,255,255,0.14));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
    user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;}
  #lfxPad[hidden]{display:none;}
  #lfxPad.top{bottom:auto;top:calc(12px + env(safe-area-inset-top, 0px));}   /* the game: clear of the keys and the thumbs */
  body.cinema #lfxPad{opacity:0;pointer-events:none;}
  #lfxPad button{position:relative;flex:none;width:52px;height:52px;padding:0;border-radius:12px;cursor:pointer;
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-family:inherit;
    color:var(--ink, #eeecf6);background:var(--fill, rgba(255,255,255,0.07));border:1px solid var(--line, rgba(255,255,255,0.14));
    touch-action:none;-webkit-tap-highlight-color:transparent;transition:background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, transform 0.12s ease;}
  #lfxPad button .ic{font-size:17px;line-height:1;color:rgb(var(--h));}
  #lfxPad button .nm{font-size:10px;letter-spacing:0.2px;}
  #lfxPad button kbd{position:absolute;top:3px;right:5px;font:inherit;font-size:9px;color:var(--mute, rgba(238,236,246,0.64));}
  #lfxPad button.on{background:rgba(var(--h),0.3);border-color:rgba(var(--h),0.9);box-shadow:0 0 18px rgba(var(--h),0.45);transform:scale(0.95);
    transition:background 0.06s ease, border-color 0.06s ease, box-shadow 0.06s ease, transform 0.06s ease;}
  @media (pointer:coarse){ #lfxPad button{width:58px;height:58px;} #lfxPad button kbd{display:none;} #lfxPad button .ic{font-size:20px;} }
  @media (pointer:coarse) and (max-width:340px){ #lfxPad{gap:5px;padding:6px;} #lfxPad button{width:52px;height:52px;} }
  @media (prefers-reduced-motion: reduce){ #lfxPad button, #lfxPad button.on{transition:none;transform:none;} }
  #lfxToggle{font-size:11px;font-weight:700;letter-spacing:0.3px;}
  #lfxToggle.on{background:var(--on);border-color:var(--on-line);color:#fff;}
`;
function mark(id, on){
  if(!pad) return;
  const b = pad.querySelector('[data-lfx="' + id + '"]');
  if(b){ b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
}
function makePad(){
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  pad = document.createElement('div');
  pad.id = 'lfxPad'; pad.hidden = true;
  pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'live effects: hold one to play it');
  for(const f of FX){
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.lfx = f.id; b.title = f.tip + ' (hold ' + f.key + ')';
    b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--h', f.hue);
    b.innerHTML = '<span class="ic" aria-hidden="true">' + f.icon + '</span><span class="nm">' + f.name + '</span><kbd>' + f.key + '</kbd>';
    b._ptrs = new Set();
    // One hold for each finger or the mouse: down is on, up (or the finger
    // sliding off, or the system taking the touch away) is off.
    b.addEventListener('pointerdown', (ev)=>{
      if(ev.button > 0) return;
      ev.preventDefault();
      if(b._ptrs.has(ev.pointerId)) return;
      b._ptrs.add(ev.pointerId);
      try{ b.setPointerCapture(ev.pointerId); }catch(err){}
      hold(f.id);
    });
    const up = (ev)=>{ if(b._ptrs.delete(ev.pointerId)) release(f.id); };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (ev)=> ev.preventDefault());   // a long press is a hold, not a menu
    b.addEventListener('keydown', (ev)=>{ if(ev.key === ' ' || ev.key === 'Enter') ev.preventDefault(); });
    pad.appendChild(b);
  }
  document.body.appendChild(pad);

  // The pad's switch, at the end of the player's row (beside Play).
  const row = document.querySelector('#panelBody .play-row');
  if(row){
    opener = document.createElement('button');
    opener.id = 'lfxToggle'; opener.className = 'skip-btn'; opener.type = 'button'; opener.textContent = 'FX';
    opener.title = 'live FX pad: hold a button to play an effect (E)';
    opener.setAttribute('aria-expanded', 'false');
    opener.addEventListener('click', (ev)=>{ ev.stopPropagation(); toggle(); opener.blur(); });
    row.appendChild(opener);
  }
  // The keys, in the help that ? opens.
  const keys = document.querySelector('#hint .keys');
  if(keys){
    const p = document.createElement('p');
    p.textContent = '🎛 Live FX is a small pad of five effects to play by hand: FX beside Play (or E) shows it. Hold a button, or its number key, and the effect is on; let go and it fades away. Echo repeats the song and the picture leaves ghosts. Hall is a big space reverb: the room opens, the picture runs away into the distance and far lights drift away. Under is the song heard under water: soft and blue, with light falling in from above and a few bubbles going up. Tape slows the song to a stop: the world freezes and its colours drain, then come back. Bass is more low end, a shake and a glow on every kick. They work in Play mode too, and never change the game\'s timing or score: the song itself plays on underneath. A recording keeps the picture but not the effect\'s sound. With Reduce Motion nothing shakes, sways, drifts or rises.';
    keys.before(p);
    const add = (k, what)=>{ const kb = document.createElement('kbd'), sp = document.createElement('span'); kb.textContent = k; sp.textContent = what; keys.append(kb, sp); };
    add('1 2 3 4 5', 'live FX, hold: echo · hall · underwater · tape stop · bass hit');
    add('E', 'live FX pad 🎛');
  }
}
function padOpen(){ return !!pad && !pad.hidden; }
function toggle(on){
  if(!pad) return;
  const show = on === undefined ? pad.hidden : !!on;
  pad.hidden = !show;
  if(show) hallSoon();   // (the room, made now at a quiet moment, so the first Hall is ready)
  if(opener){ opener.classList.toggle('on', show); opener.setAttribute('aria-expanded', show ? 'true' : 'false'); }
  if(!show) pad.querySelectorAll('button').forEach(b => { b._ptrs.forEach(()=> release(b.dataset.lfx)); b._ptrs.clear(); });
}
// The game moved in or out: the pad keeps clear of the lanes' own keys.
function place(play){ if(pad) pad.classList.toggle('top', !!play); }

// ---- the keys --------------------------------------------------------------
// By position (e.code), so Shift, a number pad and keyboards that keep their
// digits under Shift all work. Not while typing, and never with Cmd/Ctrl/Alt
// (those are the browser's: Cmd+1 is a tab).
function typing(e){
  const t = e.target, tag = (t && t.tagName) || '';
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(t && t.isContentEditable);
}
window.addEventListener('keydown', (e)=>{
  if(e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
  const f = BY_CODE[e.code];
  if(f){
    e.preventDefault();
    if(!e.repeat && !keyDown[f.id]){ keyDown[f.id] = true; hold(f.id); }
    return;
  }
  if(!e.repeat && !e.shiftKey && e.key && e.key.toLowerCase() === 'e'){ e.preventDefault(); toggle(); }
});
window.addEventListener('keyup', (e)=>{
  const f = BY_CODE[e.code];
  if(f && keyDown[f.id]){ keyDown[f.id] = false; release(f.id); }
});
// A key let go while the window was elsewhere is never heard: nothing stays stuck on.
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) releaseAll(); });

if(document.body) makePad(); else document.addEventListener('DOMContentLoaded', makePad);

window.LiveFx = {
  input, paint, kick, hold, release, releaseAll, toggle, place,
  open: padOpen,
  level: (id)=> lvl[id] || 0,
  held: (id)=> holders[id] > 0,
  list: FX.map(f => ({ id: f.id, key: f.key, name: f.name })),
  _audio: ()=> A,
  _hallImpulse: hallImpulse,
  TAPE_S, TAPE_DELAY,
};
})();
