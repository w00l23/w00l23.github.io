// Recording: a take of what is on screen and what is heard, the last minute
// kept, and the sheet where a take is trimmed and saved.
//
// This file is the recorder, whole: it reads nothing of the page's but what it
// is handed. The page reads it the first time a Record button (or X) is pressed,
// makes it once (StudioRecording.create(document, page)) and presses that button
// again. `page` is what it asks of the page,
// under the page's own names: a value that moves (viz, audioEl, viewW, micOn...)
// is read as page.<name>, each time it is wanted; what never changes (the
// canvas, the page's functions) is taken once, below. It writes two of them:
// page.stageShape (the shape button) and page.recScaleNow (the scale a take
// asks the scene for). page.listen: places the page has held in line since it
// opened for this file's own keys and the window's size. What it gives back:
//   tick(now)          the end of a drawn frame: the take's frame, when one is due
//   keepUp()           the governor's check: a take that slows the scene gives way first
//   stop()             the take ends here
//   songEnded()        the song is over, or another is chosen: a whole-song take ends with it
//   songIn(), songOut()   there is a song to record (the two buttons wake), or there is none
//   hear()             the sound was routed again: a take in progress keeps its sound
//   volume(v)          the Vol slider moved (0..1): a take follows it
//   keepLast()         the X key: keep the last minute, or save it
//   trimOpen()         the trim sheet is up
//   rolling()          a take's canvas is being painted (or the last minute kept)
//   busy()             a take is rolling, or starting
//   inside()           what it holds, for a check
(function(root){
'use strict';

function create(document, page){
// What of the page never changes, under the names this code has always called it by.
const { canvas, SHAPES, SMALL_SCREEN, titleCard, titleCardArt, nowCard, beeCanvas, pop, gov, GOV_SLOW,
        loadPrefs, savePref, showNote, showRecorder, showTitleCard, setPlayingUI, refreshCanvasScale, stageRect,
        popFilter, eyeShare, paintPopInto, paintLyricsInto, paintCreditInto, dropLyricSprites, shadowPic, layShadowPic } = page;

// ---- Recording a take ---------------------------------------------------
// Everything this app makes has been strictly of-the-moment: you watch it and
// it's gone. This films exactly what's on screen — the picture plus the song
// itself — into a file you can actually send someone.
//
// The take is made here, not by the browser's recorder: each frame of the
// take's canvas goes to a video encoder, the song's samples to an audio
// encoder, and the encoded pieces are kept in memory. Because the pieces are
// ours, three things come for free: the last minute can be kept
// rolling and saved after the moment has happened, a take can be trimmed
// before it's saved without encoding it again, and the file is written as an
// MP4 wherever the browser can encode one (WebM where it can't). A browser
// with no encoders at all falls back to its own recorder (startOldRecording).
//
// The audio is TAPPED, not re-routed: the analyser keeps its existing
// connection to the speakers and gains a second one to the take, so nothing
// about playback changes while it rolls. The tap is taken off again on stop,
// so an idle page carries no extra audio graph.
const recBtn = document.getElementById('recBtn');
const recLabel = document.getElementById('recLabel');
const recFullBtn = document.getElementById('recFullBtn');
const recFullLabel = document.getElementById('recFullLabel');
const replayBtn = document.getElementById('replayBtn');
const replayLabel = document.getElementById('replayLabel');
const replayOffBtn = document.getElementById('replayOffBtn');
const recCleanBtn = document.getElementById('recCleanBtn');
// A clip is 15, 20 or 30 seconds or a minute — the small button beside Clip steps through
// them, and the choice is remembered.
const REC_LENGTHS = [15, 20, 30, 60];   // ← (the minute was added on his ask)
function recSpan(s){ return s % 60 ? s + 's' : s/60 + ' min'; }   // how a button says a length: "20s", "1 min"
let recSeconds = REC_LENGTHS.indexOf(loadPrefs().clipSeconds) >= 0 ? loadPrefs().clipSeconds : 20;
const recLenBtn = document.getElementById('recLenBtn');
const recShapeBtn = document.getElementById('recShapeBtn');
recShapeBtn.onclick = ()=>{
  const names = Object.keys(SHAPES);
  page.stageShape = names[(names.indexOf(page.stageShape) + 1) % names.length];
  const shape = SHAPES[page.stageShape];
  recShapeBtn.textContent = shape ? shape.label : 'Full';
  recShapeBtn.setAttribute('aria-label', 'clip shape: ' + (shape ? shape.label : 'full window'));
  recShapeBtn.blur();
  // Everything that answers a new window size answers a new shape: the scene, the words, a kept last minute.
  window.dispatchEvent(new Event('resize'));
};
const REC_FULL_MAX_S = 15*60;   // a whole song, but not a whole evening: the take is held in memory until it's saved
// A take is the screen's own pixels, up to 4K, at sixty frames a second: a
// copy of the picture on screen, made only when the video needs a frame, so
// the scene itself draws as it does when nothing is recording. (An earlier
// take was pulled back off the graphics card by the browser's recorder on
// every screen frame, and the stalls were in the video; the encoder here is
// handed the frame and never waited for — when it falls behind, a frame of
// the take is skipped, not a frame of the scene.)
const REC = {
  MAX_W: 3840, MAX_PX: 3840*2160,   // the largest take: 4K
  MIN_W: 1920,                      // a small window still gives Full HD (the scene is drawn up to twice over for it)
  OLD_W: 1920, OLD_PX: 2600000,     // the WebM take and the browser's own recorder stay near Full HD: no hardware behind them
  FPS: 60,
  KEY_S: 0.5,                       // a whole picture this often: where a trim may start
  REPLAY_S: 60,                     // ← "the last minute" (it was 30 seconds). At a phone's 16 Mbit a minute is about 120 MB held in memory, and as much again while it is saved
  BPP: 0.075,                       // bits per pixel per frame: dark, soft, slow gradients are what a starved encoder turns into blocks
  BITS_MIN: 16000000, BITS_MAX: 50000000,
  FULL_SHARE: 0.5,                  // a whole song at the clip's rate would be a very large file, so it gets half
  AUDIO_BITS: 192000,
  TAP_SCRIPT_N: 4096,               // ← the script node's piece of sound, in samples (see REC_TAP_SCRIPT): the page may be held up for about this long (85 ms) before a piece is lost and the take's sound has a hole; larger also cuts the sound that much shorter at a take's end. (Not under 4096: a lost piece shorter than 60 ms is not filled in, see capAudioIn.)
  QUEUE: 3,                         // frames waiting in the encoder before the take skips one
  MAX_BYTES: SMALL_SCREEN ? 350e6 : 1500e6,   // a take ends itself here: it lives in memory until saved
};
let recFrameMs = 1000/REC.FPS;      // the take's pace; the watch below may halve it
const REC_FULL_IDLE = '◉ Full song';
function recIdle(){ return '◉ Clip ' + recSpan(recSeconds); }
let recorder = null, recChunks = [], recDest = null, recStopTimer = 0, recTicker = 0;
let recFull = false;            // the take in progress is a whole song, not a clip
// A take hears the song (and the Sky's own sound) through a volume of its own
// that follows the Vol slider: the song is saved as loud as the slider had it.
// (It used to be taken before the volume, at the song's full level however
// quietly it was playing: at Vol 30 a clip had eleven times the level of the
// room, and he found his clips "always loud".) Vol at 0 is a silent take. The
// phone's side buttons are not the slider: they do not reach it. The Live FX
// pad and the game's stumbles come after the take's ear, as before: not in it.
let takeVol = null;
function takeIn(){
  const actx = page.viz.audioContext;
  if(!takeVol || takeVol.context !== actx) takeVol = actx.createGain();
  takeVol.gain.value = page.masterVolume*page.masterVolume;
  return takeVol;
}
// `to` (the engine's tap, or the old recorder's stream) hears what a take hears. Asked again and again: connecting what is connected does nothing.
function takeHear(to){
  const tv = takeIn();
  try{ page.viz.analyser.connect(tv); }catch(e){}
  try{ tv.connect(to); }catch(e){}
}
function takeLetGo(to){   // ...and the audio graph is handed back
  if(!takeVol) return;
  try{ takeVol.disconnect(to); }catch(e){}
  try{ page.viz.analyser.disconnect(takeVol); }catch(e){}
}
let recStarting = false;
// Clean video: the room and the game's notes only — no words, no "Now
// playing" card, no picture credit. The panel and the score were never in a
// take (they are page furniture, which a canvas doesn't see). It is a choice
// for now, never a remembered one: the studio always opens with it off, so a
// take doesn't lose its lyrics to a button pressed some other day.
let recClean = false;
// A take is filmed from this second canvas, not the one on screen: every
// frame it copies the picture and paints the lyrics over it (paintRecFrame).
// The words on screen are page text, which a canvas recording can't see, and
// painting them onto the scene's own canvas would smear them — the scenes
// never clear it, each frame is laid over the last under a dark veil.
let recCanvas = null, recCtx = null;

function recBits(w, h, full){
  const b = Math.min(REC.BITS_MAX, Math.max(REC.BITS_MIN, w*h*REC.FPS*REC.BPP));
  return Math.round(full ? b*REC.FULL_SHARE : b);
}
// The take's size: the screen's own pixels, inside the limits given; even
// numbers both ways (an MP4's picture has to be).
function recTakeSize(maxW, maxPx){
  if(SHAPES[page.stageShape]) return SHAPES[page.stageShape].take.slice();   // a shape has the size its sites ask for (within every limit here)
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  let s = Math.max(dpr, Math.min(2, REC.MIN_W/page.viewW));
  s = Math.min(s, maxW/page.viewW, Math.sqrt(maxPx/Math.max(1, page.viewW*page.viewH)));
  return [Math.max(2, Math.round(page.viewW*s) & ~1), Math.max(2, Math.round(page.viewH*s) & ~1)];
}
function oldRecSupported(){
  return typeof MediaRecorder !== 'undefined' && !!(canvas.captureStream || canvas.mozCaptureStream);
}
function capPossible(){
  return !cap.broken && typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined' &&
         typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined';
}
function recSupported(){ return capPossible() || oldRecSupported(); }
function recPickMime(){
  // MP4 where the browser's recorder writes one; WebM otherwise.
  const wanted = ['video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus',
                  'video/webm;codecs=vp9','video/webm','video/mp4'];
  return wanted.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
}
function recClock(s){ return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2, '0'); }

// --- The take engine -------------------------------------------------------
// One video encoder and one audio encoder, on while a take rolls or while
// "Keep last 1 min" is switched on. Their output is kept as it comes: `v` and
// `a` are the encoded frames with their times (microseconds since the engine
// started). With nothing rolling, everything older than the last minute
// is let go, a whole group of pictures at a time; a rolling take
// holds on to everything since it began (`hold`).
const cap = { on: false, starting: null, broken: false, closing: false, kind: '', vcodec: '', acodec: '', w: 0, h: 0,
  maxW: 0, maxPx: 0, full: false, venc: null, aenc: null, v: [], a: [], vdesc: null, adesc: null, colr: null,
  t0: 0, lastTs: -1, lastKey: -1e12, hold: Infinity, bytes: 0, dropped: 0,
  tap: null, tapCtx: null, tapWait: false, noAudio: false, aSamples: 0, aFloor: 0, rate: 0, gen: 0, retapAt: 0,
  grabs: 0, grabTs: -1, grabRun: 0, grabPlain: false };   // the copies of the canvas still on their way (see REC_GRAB_BITMAP), the last one's time, which run of copies they belong to, and "copies do not work here"

// What this browser can encode, at the take's size: H.264 with AAC (an MP4)
// first; VP9 or VP8 with Opus (a WebM) otherwise; nothing → the old recorder.
// (`?take=webm` and `?take=old` on the address choose the other two, for a look.)
const REC_FORCE = (/\btake=(webm|old)\b/.exec(location.search) || [])[1] || '';
// How the take hears the song (capTap): an audio worklet, but on an iPhone or
// an iPad the older script node. On an iPhone the song turned to bangs and
// crackle, "like an old radio", the moment Keep last 30s (now Keep last 1 min) was switched on. The
// likely cause (it could only be heard on his phone, not made here) is a
// fault of Safari's own there: an audio worklet anywhere on the graph can
// spoil the whole sound until the page is opened again (WebKit bug 226240,
// still open). The script node hears the same samples and never asks for a
// worklet. (An iPad may call itself a
// Mac: it is known by its touch screen. `?tap=worklet` and `?tap=script` on
// the address choose either one anywhere, to compare.)
const REC_TAP_FORCE = (/\btap=(worklet|script)\b/.exec(location.search) || [])[1] || '';
const REC_APPLE_TOUCH = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const REC_TAP_SCRIPT = REC_TAP_FORCE ? REC_TAP_FORCE === 'script' : REC_APPLE_TOUCH;
// How the take gets its picture (capFrame). Making a video frame straight from
// the take's canvas makes Safari's page wait, every frame, until everything
// drawn so far is really on the canvas: 4 to 17 ms of a 16.7 ms frame on a
// fast Mac (in Chrome 0.03 ms). His iPhone read 3.00x and 60 frames a second
// with no clip, and 1.50x and 54 with a song and Keep last 30s (as it was) on. In Safari
// (and every browser on an iPhone or iPad, which are Safari underneath) the
// canvas is copied first instead (createImageBitmap) and the frame is made
// from the copy, which holds the page up less: the wait went from 6.5 to 2.2
// ms in Rose Black Hole and from 16.8 to 12.3 ms in the Curtains. Those were
// measured in Safari's engine on a Mac, at a phone's size, not on an iPhone. `?grab=frame` and
// `?grab=bitmap` on the address choose either one anywhere, to compare.
const REC_GRAB_FORCE = (/\bgrab=(frame|bitmap)\b/.exec(location.search) || [])[1] || '';
const REC_SAFARI = REC_APPLE_TOUCH || (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\/|OPR\/|Android/.test(navigator.userAgent));
const REC_GRAB_BITMAP = typeof createImageBitmap === 'function' && (REC_GRAB_FORCE ? REC_GRAB_FORCE === 'bitmap' : REC_SAFARI);
async function capPlan(full){
  if(!capPossible() || REC_FORCE === 'old') return null;
  const rate = page.viz && page.viz.audioContext ? page.viz.audioContext.sampleRate : 48000;
  const audioOk = async (codec)=>{
    try{ const s = await AudioEncoder.isConfigSupported({ codec, sampleRate: rate, numberOfChannels: 2, bitrate: REC.AUDIO_BITS }); return !!(s && s.supported); }
    catch(e){ return false; }
  };
  // Each way of setting the encoder up, best first; the first one that both
  // says it is supported and really gives frames back (capProve) is used.
  const videoOk = async (ways, w, h)=>{
    for(const way of ways){
      const cfg = Object.assign({ width: w, height: h, bitrate: recBits(w, h, full), framerate: REC.FPS }, way);
      try{ const s = await VideoEncoder.isConfigSupported(cfg); if(s && s.supported && await capProve(cfg)) return cfg; }catch(e){}
    }
    return null;
  };
  // H.264: the High profile as the encoder likes best; the same with no
  // waiting (Safari's encoder, asked for its best, holds every High-profile
  // frame back and never answers); then the plain Baseline profile.
  const h264 = (level)=> [
    { codec: 'avc1.6400' + level, avc: { format: 'avc' } },
    { codec: 'avc1.6400' + level, avc: { format: 'avc' }, latencyMode: 'realtime' },
    { codec: 'avc1.42e0' + level, avc: { format: 'avc' } },
  ];
  if(REC_FORCE !== 'webm' && await audioOk('mp4a.40.2')){
    for(const [maxW, maxPx] of [[REC.MAX_W, REC.MAX_PX], [REC.OLD_W, REC.OLD_PX]]){
      const [w, h] = recTakeSize(maxW, maxPx);
      const big = w*h > 1920*1088;   // past Full HD at sixty the stream needs the top level
      const v = await videoOk(h264(big ? '34' : '2a'), w, h);
      if(v) return { kind: 'mp4', v, w, h, maxW, maxPx, acodec: 'mp4a.40.2' };
      if(!big) break;
    }
  }
  if(await audioOk('opus')){
    const [w, h] = recTakeSize(REC.OLD_W, REC.OLD_PX);
    const v = await videoOk([{ codec: 'vp09.00.41.08' }, { codec: 'vp8' }], w, h);
    if(v) return { kind: 'webm', v, w, h, maxW: REC.OLD_W, maxPx: REC.OLD_PX, acodec: 'opus' };
  }
  return null;
}
// Does an encoder set up this way give frames back? A dozen small pictures
// in, and a second and a half to see one come out. (Saying "supported" is not
// the same thing: see h264 above.) Asked once for each setting and size.
const capProved = {};
function capProve(cfg){
  const key = [cfg.codec, cfg.latencyMode || '', cfg.width, cfg.height].join('|');
  if(key in capProved) return Promise.resolve(capProved[key]);
  return new Promise((resolve)=>{
    let enc = null, done = false;
    const end = (ok)=>{
      if(done) return;
      done = true; clearTimeout(timer);
      try{ enc.close(); }catch(e){}
      resolve(capProved[key] = ok);
    };
    const timer = setTimeout(()=> end(false), 1500);
    try{
      enc = new VideoEncoder({ output: ()=> end(true), error: ()=> end(false) });
      enc.configure(cfg);
      const c = document.createElement('canvas');
      c.width = cfg.width; c.height = cfg.height;
      c.getContext('2d').fillRect(0, 0, c.width, c.height);
      for(let i = 0; i < 12 && !done; i++){
        const f = new VideoFrame(c, { timestamp: i*16667 });
        try{ enc.encode(f, { keyFrame: i === 0 }); }finally{ f.close(); }
      }
      c.width = c.height = 0;
    }catch(e){ end(false); }
  });
}
function capSizeFits(){
  const [w, h] = recTakeSize(cap.maxW, cap.maxPx);
  return w === cap.w && h === cap.h;
}
// The engine, running and right for this kind of take — started, or started
// over when the window has changed size or the take needs the other bitrate
// (which lets go of what was kept). null: this browser can't, use the old way.
async function capEnsure(full){
  if(cap.starting){ try{ await cap.starting; }catch(e){} }
  if(cap.broken) return null;
  if(cap.on && recorder && recorder.engine) return cap;   // never started over under a rolling take
  if(cap.on && cap.full === !!full && capSizeFits()) return cap;
  if(cap.on) capStop();
  cap.starting = capStart(!!full);
  try{ return await cap.starting; }catch(e){ return null; }finally{ cap.starting = null; }
}
async function capStart(full){
  const plan = await capPlan(full);
  if(!plan) return null;
  const gen = ++cap.gen;
  Object.assign(cap, { kind: plan.kind, vcodec: plan.v.codec, acodec: plan.acodec, w: plan.w, h: plan.h, maxW: plan.maxW, maxPx: plan.maxPx,
    full, v: [], a: [], vdesc: null, adesc: null, colr: null, t0: performance.now(), lastTs: -1, lastKey: -1e12, hold: Infinity,
    bytes: 0, dropped: 0, aSamples: 0, aFloor: 0, noAudio: false, closing: false, retapAt: 0, grabs: 0, grabTs: -1 });
  try{
    cap.venc = new VideoEncoder({
      output: (chunk, meta)=>{ if(gen === cap.gen) capVideoOut(chunk, meta); },
      error: (e)=>{ if(gen === cap.gen) capFail(e); },
    });
    cap.venc.configure(plan.v);
  }catch(e){ cap.venc = null; return null; }
  cap.on = true;
  recFrameMs = 1000/REC.FPS;
  makeRecCanvas();
  capTap();
  return cap;
}
function capStop(){
  if(!cap.on) return;
  cap.gen++;
  cap.on = false;
  try{ cap.venc.close(); }catch(e){}
  try{ if(cap.aenc) cap.aenc.close(); }catch(e){}
  if(cap.tap){
    takeLetGo(cap.tap);   // hand the audio graph back
    try{ cap.tap.disconnect(); }catch(e){}
    if(cap.tap.port) cap.tap.port.postMessage(0); else cap.tap.onaudioprocess = null;
  }
  cap.venc = cap.aenc = cap.tap = cap.tapCtx = null;
  cap.v = []; cap.a = []; cap.bytes = 0; cap.hold = Infinity; cap.closing = false;
  page.recScaleNow = 0; refreshCanvasScale();   // back to the everyday size
  recFrameMs = 1000/REC.FPS;
  dropRecCanvas();
}
// The encoder gave up mid-way (a driver, a size it accepted and then didn't):
// the engine is set aside for this visit and the old recorder takes over.
function capFail(e){
  console.warn('Sound Studio: the take engine stopped', e);
  cap.broken = true;
  const rolling = recorder && recorder.engine;
  capStop();
  replayOn = false; replayShow();
  if(rolling){
    clearTimeout(recStopTimer); clearInterval(recTicker);
    recorder = null;
    recEndUI('◉ Cannot record');
  }
}
function capBytes(u){ return u instanceof ArrayBuffer ? new Uint8Array(u.slice(0)) : new Uint8Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)); }
function capVideoOut(chunk, meta){
  const dc = meta && meta.decoderConfig;
  if(dc && dc.description && !cap.vdesc) cap.vdesc = capBytes(dc.description);
  if(dc && dc.colorSpace && !cap.colr) cap.colr = { primaries: dc.colorSpace.primaries, transfer: dc.colorSpace.transfer, matrix: dc.colorSpace.matrix, fullRange: !!dc.colorSpace.fullRange };
  const d = new Uint8Array(chunk.byteLength);
  chunk.copyTo(d);
  cap.v.push({ d, t: chunk.timestamp, k: chunk.type === 'key' });
  cap.bytes += d.length;
  if(chunk.type === 'key') capPrune();
  if(cap.bytes > REC.MAX_BYTES && recorder && recorder.engine) stopRecording();
}
function capAudioOut(chunk, meta){
  const dc = meta && meta.decoderConfig;
  if(dc && dc.description && !cap.adesc) cap.adesc = capBytes(dc.description);
  if(chunk.timestamp < cap.aFloor) return;   // from before a long silence that wasn't kept
  const d = new Uint8Array(chunk.byteLength);
  chunk.copyTo(d);
  cap.a.push({ d, t: chunk.timestamp });
  cap.bytes += d.length;
}
// Let go of what is older than the last minute (and a little), never
// of anything a rolling take began with. Pictures go a whole group at a time,
// so what is kept always opens on a whole picture.
function capPrune(){
  const v = cap.v, limit = Math.min(cap.hold, v[v.length - 1].t - (REC.REPLAY_S + 1)*1e6);
  let cut = 0;
  for(let i = 1; i < v.length; i++){
    if(!v[i].k) continue;
    if(v[i].t <= limit) cut = i; else break;
  }
  if(cut){
    for(let i = 0; i < cut; i++) cap.bytes -= v[i].d.length;
    v.splice(0, cut);
  }
  const from = v[0].t - 200000, a = cap.a;
  let n = 0;
  while(n < a.length && a[n].t < from){ cap.bytes -= a[n].d.length; n++; }
  if(n) a.splice(0, n);
}
// One frame of the take to the encoder. Never waited for: with frames already
// queued the take skips this one, and the scene's own pace is left alone.
function capFrame(now){
  const enc = cap.venc;
  if(!enc || enc.state !== 'configured' || cap.closing) return;
  const ts = Math.max(0, Math.round((now - cap.t0)*1000));
  // Copies of the canvas that have not come back for two seconds never will: the plain way from here on (and any
  // that does come back late is let go).
  if(cap.grabs && ts - cap.grabTs > 2e6){ cap.grabPlain = true; cap.grabs = 0; cap.grabRun++; }
  if(enc.encodeQueueSize + cap.grabs > REC.QUEUE){
    // Skipped: the encoder is behind (or the copies of the canvas are: see REC_GRAB_BITMAP). One that has never answered at all is not behind, it is broken.
    if(++cap.dropped > 120 && !cap.v.length && cap.lastTs > 2e6) capFail(new Error('the encoder gives nothing back'));
    return;
  }
  if(ts <= cap.lastTs || ts <= cap.grabTs) return;
  if(REC_GRAB_BITMAP && !cap.grabPlain){
    // Safari: a copy of the canvas as it is now, and the frame from the copy when it comes. The frame keeps the
    // time of the copy. Copies come back in the order they were asked for; one that does not is let go.
    const gen = cap.gen, run = cap.grabRun;
    let asked = null;
    try{ asked = createImageBitmap(recCanvas); }catch(e){ cap.grabPlain = true; }
    if(asked){
      cap.grabs++; cap.grabTs = ts;
      asked.then((copy)=>{
        if(gen !== cap.gen || run !== cap.grabRun){ copy.close(); return; }   // the engine was stopped or started over meanwhile (or this copy was given up on)
        cap.grabs--;
        if(cap.venc === enc && enc.state === 'configured' && !cap.closing && ts > cap.lastTs) capEncode(enc, copy, ts, true);
        copy.close();
      }, ()=>{ if(gen === cap.gen && run === cap.grabRun){ cap.grabs--; cap.grabPlain = true; } });   // no copies in this browser after all: the plain way from the next frame on
      return;
    }
  }
  capEncode(enc, recCanvas, ts);
}
// One picture (the take's canvas, or a copy of it) to the encoder, stamped `ts`.
// A browser that makes no frame from a copy loses that one frame and goes the
// plain way from the next; anything else that fails is the engine's end, as before.
function capEncode(enc, from, ts, copy){
  const key = ts - cap.lastKey >= REC.KEY_S*1e6;
  let frame = null;
  try{ frame = new VideoFrame(from, { timestamp: ts }); }
  catch(e){ if(copy) cap.grabPlain = true; else capFail(e); return; }
  try{ enc.encode(frame, { keyFrame: key }); }
  catch(e){ frame.close(); capFail(e); return; }
  frame.close();
  cap.lastTs = ts;
  if(key) cap.lastKey = ts;
}
// The song's samples, as they are made, off the audio thread in pieces of
// 2048 with the moment each piece began (in the audio clock's own frames).
const TAP_CODE = `registerProcessor('take-tap', class extends AudioWorkletProcessor{
  constructor(){ super(); this.N = 2048; this.n = 0; this.at = 0; this.l = new Float32Array(this.N); this.r = new Float32Array(this.N); this.off = false; this.port.onmessage = ()=>{ this.off = true; }; }
  send(){ const l = this.l.subarray(0, this.n).slice(), r = this.r.subarray(0, this.n).slice(); this.port.postMessage({ l, r, at: this.at }, [l.buffer, r.buffer]); this.n = 0; }
  process(inputs){
    if(this.off) return false;
    const i = inputs[0], q = i && i[0] ? i[0].length : 128;
    if(this.n + q > this.N) this.send();
    if(this.n === 0) this.at = currentFrame;
    if(i && i[0]){ this.l.set(i[0], this.n); this.r.set(i[1] || i[0], this.n); }
    else{ this.l.fill(0, this.n, this.n + q); this.r.fill(0, this.n, this.n + q); }
    this.n += q;
    if(this.n >= this.N) this.send();
    return true;
  }
});`;
// Put the tap on the audio graph (once the graph exists: the engine can be on
// before the first song). An audio worklet where the browser has one, the
// older script node otherwise, and always on an iPhone (REC_TAP_SCRIPT says
// why). Its own output is silence, sent to the speakers only so the browser
// keeps running it.
async function capTap(){
  if(cap.tap || cap.tapWait || cap.noAudio || !cap.on) return;
  if(!(page.viz && page.viz.audioContext && page.viz.analyser)) return;
  const actx = page.viz.audioContext, gen = cap.gen;
  cap.tapWait = true;
  try{
    const acfg = { codec: cap.acodec, sampleRate: actx.sampleRate, numberOfChannels: 2, bitrate: REC.AUDIO_BITS };
    const ok = await AudioEncoder.isConfigSupported(acfg);
    if(!ok || !ok.supported){ cap.noAudio = true; return; }
    let node = null;
    try{
      if(!REC_TAP_SCRIPT && actx.audioWorklet && typeof AudioWorkletNode !== 'undefined'){
        // (as a data: address — a page opened from a file may not load a worklet from a blob)
        if(!actx._takeTap) actx._takeTap = actx.audioWorklet.addModule('data:application/javascript;base64,' + btoa(TAP_CODE));
        await actx._takeTap;
        node = new AudioWorkletNode(actx, 'take-tap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1],
          channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers' });
      }
    }catch(e){ node = null; }
    if(gen !== cap.gen || !cap.on){ if(node && node.port) node.port.postMessage(0); return; }
    cap.acfg = acfg;
    cap.rate = actx.sampleRate;
    capAudioEncoder();
    if(node){
      node.port.onmessage = (e)=>{ if(gen === cap.gen) capAudioIn(e.data.l, e.data.r, e.data.at); };
    }else{
      node = actx.createScriptProcessor(REC.TAP_SCRIPT_N, 2, 1);
      // Where each piece began. The browser stamps a piece with when its answer would be heard: two pieces after
      // it began (measured against the worklet's own count, in Safari and Chrome; one piece was taken off before,
      // and such a take's sound ran a piece late). But the stamp is made when the piece is handed over, not when
      // it was heard, so a page held up for a moment hands over a late stamp for sound that is not late at all.
      // The pieces themselves come back to back, so they are counted: a piece follows the one before, unless its
      // stamp is a whole piece or more on (pieces were lost: the page was held up for longer than one) or clearly
      // before its place (an earlier stamp was a late one: the count is set right by this one).
      let next = -1;   // where the next piece begins if none was lost, in the audio clock's frames
      node.onaudioprocess = (e)=>{
        if(gen !== cap.gen) return;
        const b = e.inputBuffer, n = b.length, l = b.getChannelData(0).slice(), r = (b.numberOfChannels > 1 ? b.getChannelData(1) : b.getChannelData(0)).slice();
        let at = Math.round(e.playbackTime*actx.sampleRate) - 2*n;
        if(next >= 0){ const late = at - next; if(late >= -n/8) at = next + Math.floor((late + n/8)/n)*n; }
        next = at + n;
        capAudioIn(l, r, at);
      };
    }
    node.connect(actx.destination);
    cap.tap = node; cap.tapCtx = actx;
    capRetap();
  }catch(e){ cap.noAudio = true; }
  finally{ cap.tapWait = false; }
}
// The sound's encoder. It stamps what it gives back by counting on from the
// first piece it was handed, so after a jump in the take's sound clock a new
// one is made (capAudioIn).
function capAudioEncoder(){
  const gen = cap.gen;
  try{ if(cap.aenc) cap.aenc.close(); }catch(e){}
  cap.aenc = new AudioEncoder({
    output: (chunk, meta)=>{ if(gen === cap.gen) capAudioOut(chunk, meta); },
    error: (e)=>{ console.warn('Sound Studio: the take lost its sound', e); if(gen === cap.gen) cap.aenc = null; },
  });
  cap.aenc.configure(cap.acfg);
}
// The same sources the old recorder heard. Asked again a few times a second:
// the game rebuilds the graph when it starts, the Sky's sound arrives late,
// and connecting what is already connected does nothing.
function capRetap(){ takeHear(cap.tap); }
// A piece of sound from the tap. The take's sound is one unbroken run of
// samples from the engine's start, so its clock is a count; where the count
// falls behind the page's clock (the audio was suspended: a pause), the hole
// is filled with silence and the picture and the sound stay in step.
function capAudioIn(l, r, at){
  if(!cap.aenc || cap.aenc.state !== 'configured' || cap.closing) return;
  const rate = cap.rate, n = l.length;
  const made = performance.now() - (cap.tapCtx.currentTime - at/rate)*1000;   // when these samples were made, on the page's clock
  const want = Math.round((made - cap.t0)*rate/1000);
  const gap = want - cap.aSamples;
  if(gap < -0.06*rate) return;   // ahead of the clock: let it catch up
  if(gap > 0.06*rate || (gap > 0 && !cap.aSamples)){   // (the very first piece is placed exactly)
    let fill = gap;
    const most = (REC.REPLAY_S + 2)*rate;
    if(fill > most && !(recorder && recorder.engine)){
      // Nothing is rolling and the silence is longer than anything kept:
      // only its last stretch is worth encoding, and what came before it goes.
      fill = most;
      cap.aSamples = want - fill;
      cap.aFloor = Math.round(cap.aSamples*1e6/rate);
      for(const s of cap.a) cap.bytes -= s.d.length;
      cap.a = [];
      capAudioEncoder();
    }
    capSilence(fill);
  }
  const data = new Float32Array(n*2);
  data.set(l, 0); data.set(r, n);
  capAudioPut(data, n);
}
function capAudioPut(data, n){
  let ad = null;
  try{
    ad = new AudioData({ format: 'f32-planar', sampleRate: cap.rate, numberOfFrames: n, numberOfChannels: 2,
      timestamp: Math.round(cap.aSamples*1e6/cap.rate), data });
    cap.aenc.encode(ad);
  }catch(e){}
  if(ad) ad.close();
  cap.aSamples += n;
}
function capSilence(samples){
  const piece = cap.rate;
  if(!capSilence.z || capSilence.z.length !== piece*2) capSilence.z = new Float32Array(piece*2);
  while(samples > 0){
    const n = Math.min(samples, piece);
    capAudioPut(n === piece ? capSilence.z : capSilence.z.subarray(0, n*2), n);
    samples -= n;
  }
}
// What the engine holds from `from` on, as a take that can be trimmed and
// written out. The encoder is asked to finish what it was handed first; with
// `last` the engine is about to stop, and the sound is finished too.
async function capSnapshot(from, last, take){
  const gen = cap.gen;
  try{
    await cap.venc.flush();
    if(last && cap.aenc && cap.aenc.state === 'configured') await cap.aenc.flush();
  }catch(e){}
  if(gen !== cap.gen) return null;
  cap.lastKey = -1e12;   // after a flush the next frame is a whole picture
  const v = cap.v;
  if(!v.length) return null;
  // The last minute opens on the whole picture at or before `from`; a
  // take opens on the first one after its button was pressed.
  let i0 = 0, after = -1;
  for(let i = 0; i < v.length; i++){
    if(!v[i].k) continue;
    if(v[i].t <= from) i0 = i; else if(after < 0) after = i;
  }
  if(take && after >= 0 && !(v[i0].k && v[i0].t === from)) i0 = after;
  const vs = v.slice(i0);
  let end = 0;
  for(const s of vs) if(s.t > end) end = s.t;
  return { kind: cap.kind, vcodec: cap.vcodec, w: cap.w, h: cap.h, rate: cap.rate, vdesc: cap.vdesc, adesc: cap.adesc, colr: cap.colr,
    v: vs, a: cap.a.slice(), t0: vs[0].t, t1: end + Math.round(1e6/REC.FPS), keys: vs.filter(s => s.k).map(s => s.t) };
}

// --- Writing the file ------------------------------------------------------
// The frames of a take between two times, starting on a whole picture.
function capCut(take, a, b){
  const v = take.v;
  let i0 = 0;
  for(let i = 0; i < v.length; i++) if(v[i].k && v[i].t <= a + 1000) i0 = i;
  let i1 = i0;
  for(let i = i0; i < v.length; i++) if(v[i].t < b) i1 = i;
  return v.slice(i0, i1 + 1);
}
function capMux(take, a, b){
  try{ return take.kind === 'mp4' ? mp4Blob(take, a, b) : webmBlob(take, a, b); }
  catch(e){ console.warn('Sound Studio: could not write the take', e); return null; }
}
const BX = {
  cat(parts){ let n = 0; for(const p of parts) n += p.length; const o = new Uint8Array(n); let at = 0; for(const p of parts){ o.set(p, at); at += p.length; } return o; },
  u8(list){ return new Uint8Array(list); },
  u16(list){ const o = new Uint8Array(list.length*2), d = new DataView(o.buffer); for(let i = 0; i < list.length; i++) d.setUint16(i*2, list[i] & 0xffff); return o; },
  u32(list){ const o = new Uint8Array(list.length*4), d = new DataView(o.buffer); for(let i = 0; i < list.length; i++) d.setUint32(i*4, list[i] >>> 0); return o; },
  str(s){ const o = new Uint8Array(s.length); for(let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; },
  box(type, parts){ const body = BX.cat(parts), o = new Uint8Array(8 + body.length); new DataView(o.buffer).setUint32(0, o.length); o.set(BX.str(type), 4); o.set(body, 8); return o; },
  full(type, version, flags, parts){ return BX.box(type, [BX.u32([(version << 24) | flags])].concat(parts)); },
};
// An MP4: H.264 pictures and AAC sound, the index (moov) ahead of the data so
// the file starts playing at once wherever it is sent. Nothing is encoded
// again: the cut is a choice of which kept frames to write.
function mp4Blob(take, a, b){
  const vs = capCut(take, a, b);
  if(!vs.length || !take.vdesc) return null;
  const VT = 90000, n = vs.length;
  let tv0 = Infinity;
  for(const s of vs) if(s.t < tv0) tv0 = s.t;
  // Frames are kept in the order they decode. Their decode times are their
  // show times put in order; where an encoder has reordered pictures, the
  // difference is written beside each (ctts).
  const pts = vs.map(s => Math.round((s.t - tv0)*VT/1e6));
  const dts = pts.slice().sort((x, y)=> x - y);
  for(let i = 1; i < n; i++) if(dts[i] <= dts[i - 1]) dts[i] = dts[i - 1] + 1;
  const dur = dts.map((d, i)=> i + 1 < n ? dts[i + 1] - d : (n > 1 ? dts[n - 1] - dts[n - 2] : Math.round(VT/REC.FPS)));
  const vDur = dts[n - 1] + dur[n - 1];
  // The sound: from one frame of warm-up before the first picture. An AAC
  // stream runs D samples late by its nature; the edit list names the sample
  // that belongs with the first picture.
  const F = 1024, D = 2112, rate = take.rate;
  let as = [], aSkip = 0;
  if(take.a.length && rate){
    const all = take.a, lead = tv0 + (D - F)*1e6/rate, endT = tv0 + vDur*1e6/VT + D*1e6/rate;
    let j = 0;
    for(let i = 0; i < all.length; i++){ if(all[i].t <= lead) j = i; else break; }
    let e = j;
    while(e < all.length && all[e].t < endT) e++;
    as = all.slice(j, e);
    if(as.length) aSkip = Math.max(0, Math.min(as.length*F - 1, Math.round((tv0 - as[0].t)*rate/1e6) + D));
  }
  const aShown = as.length ? Math.min(as.length*F - aSkip, Math.round(vDur*rate/VT)) : 0;   // samples of sound in the film
  // The data, laid out a group of pictures at a time, each followed by its sound.
  const chunks = [];
  let ai = 0;
  for(let i = 0; i < n;){
    let j = i + 1;
    while(j < n && !vs[j].k) j++;
    chunks.push({ trk: 0, first: i, n: j - i });
    const until = j < n ? dts[j]/VT : Infinity, a0 = ai;
    while(ai < as.length && (ai*F - aSkip)/rate < until) ai++;
    if(ai > a0) chunks.push({ trk: 1, first: a0, n: ai - a0 });
    i = j;
  }
  let dataBytes = 0;
  for(const c of chunks){
    c.at = dataBytes;
    const list = c.trk ? as : vs;
    for(let i = c.first; i < c.first + c.n; i++) dataBytes += list[i].d.length;
  }
  if(dataBytes > 0xfff00000) return null;
  const runs = (list)=>{   // [count, value] pairs
    const out = [];
    for(const x of list){ if(out.length && out[out.length - 1] === x) out[out.length - 2]++; else out.push(1, x); }
    return out;
  };
  const stbl = (trk, entry, base)=>{
    const mine = chunks.filter(c => c.trk === trk), list = trk ? as : vs;
    const parts = [BX.full('stsd', 0, 0, [BX.u32([1]), entry])];
    const tt = trk ? [as.length, F] : runs(dur);
    parts.push(BX.full('stts', 0, 0, [BX.u32([tt.length/2].concat(tt))]));
    if(!trk){
      const off = pts.map((p, i)=> p - dts[i]);
      if(off.some(x => x !== 0)){ const cc = runs(off); parts.push(BX.full('ctts', 1, 0, [BX.u32([cc.length/2].concat(cc))])); }
      const keys = [];
      vs.forEach((s, i)=>{ if(s.k) keys.push(i + 1); });
      parts.push(BX.full('stss', 0, 0, [BX.u32([keys.length].concat(keys))]));
    }
    const sc = [];
    mine.forEach((c, i)=>{ if(!i || mine[i - 1].n !== c.n) sc.push(i + 1, c.n, 1); });
    parts.push(BX.full('stsc', 0, 0, [BX.u32([sc.length/3].concat(sc))]));
    parts.push(BX.full('stsz', 0, 0, [BX.u32([0, list.length].concat(list.map(s => s.d.length)))]));
    parts.push(BX.full('stco', 0, 0, [BX.u32([mine.length].concat(mine.map(c => base + c.at)))]));
    return BX.box('stbl', parts);
  };
  const MATRIX = BX.u32([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000]);
  const dinf = BX.box('dinf', [BX.full('dref', 0, 0, [BX.u32([1]), BX.full('url ', 0, 1, [])])]);
  const colr = ()=>{
    const c = take.colr;
    const P = { bt709: 1, bt470bg: 5, smpte170m: 6 }, T = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, M = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };
    if(!c || !(c.primaries in P) || !(c.transfer in T) || !(c.matrix in M)) return [];
    return [BX.box('colr', [BX.str('nclx'), BX.u16([P[c.primaries], T[c.transfer], M[c.matrix]]), BX.u8([c.fullRange ? 0x80 : 0])])];
  };
  // The AAC stream's two-or-so bytes of settings. Chrome's encoder hands them
  // over bare; Safari's wraps them in a whole descriptor (the 0x05 part of it
  // is the same bytes); with neither, they are worked out from the rate.
  const asc = ()=>{
    const d = take.adesc;
    if(d && d.length >= 2 && d[0] !== 0x03) return d;
    if(d && d[0] === 0x03){
      const part = (at)=>{ let len = 0, i = at + 1; while(i < d.length){ const x = d[i++]; len = (len << 7) | (x & 0x7f); if(!(x & 0x80)) break; } return { tag: d[at], from: i, len }; };
      const es = part(0);
      let at = es.from + 3;
      while(at < d.length){
        const q = part(at);
        if(q.tag === 0x04){ at = q.from + 13; continue; }
        if(q.tag === 0x05 && q.len >= 2 && q.from + q.len <= d.length) return d.slice(q.from, q.from + q.len);
        at = q.from + q.len;
      }
    }
    const idx = Math.max(0, [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(rate));
    return BX.u8([(2 << 3) | (idx >> 1), ((idx & 1) << 7) | (2 << 3)]);
  };
  const esds = ()=>{
    const conf = asc();
    const dsi = BX.cat([BX.u8([0x05, conf.length]), conf]);
    const dcd = BX.cat([BX.u8([0x04, 13 + dsi.length, 0x40, 0x15, 0, 0, 0]), BX.u32([REC.AUDIO_BITS, REC.AUDIO_BITS]), dsi]);
    const sl = BX.u8([0x06, 1, 0x02]);
    return BX.full('esds', 0, 0, [BX.u8([0x03, 3 + dcd.length + sl.length, 0, 0, 0]), dcd, sl]);
  };
  const moov = (base)=>{
    const avc1 = BX.box('avc1', [BX.u8([0, 0, 0, 0, 0, 0]), BX.u16([1, 0, 0]), BX.u32([0, 0, 0]), BX.u16([take.w, take.h]),
      BX.u32([0x00480000, 0x00480000, 0]), BX.u16([1]), new Uint8Array(32), BX.u16([0x18, 0xffff]), BX.box('avcC', [take.vdesc])].concat(colr()));
    const vtrak = BX.box('trak', [
      BX.full('tkhd', 0, 3, [BX.u32([0, 0, 1, 0, vDur, 0, 0]), BX.u16([0, 0, 0, 0]), MATRIX, BX.u32([take.w << 16, take.h << 16])]),
      BX.box('mdia', [
        BX.full('mdhd', 0, 0, [BX.u32([0, 0, VT, vDur]), BX.u16([0x55c4, 0])]),
        BX.full('hdlr', 0, 0, [BX.u32([0]), BX.str('vide'), BX.u32([0, 0, 0]), BX.str('Video\0')]),
        BX.box('minf', [BX.full('vmhd', 0, 1, [BX.u16([0, 0, 0, 0])]), dinf, stbl(0, avc1, base)]),
      ]),
    ]);
    const traks = [vtrak];
    if(as.length){
      const shown = Math.round(aShown*VT/rate);
      const mp4a = BX.box('mp4a', [BX.u8([0, 0, 0, 0, 0, 0]), BX.u16([1]), BX.u32([0, 0]), BX.u16([2, 16, 0, 0]), BX.u32([(rate & 0xffff)*65536]), esds()]);
      traks.push(BX.box('trak', [
        BX.full('tkhd', 0, 3, [BX.u32([0, 0, 2, 0, shown, 0, 0]), BX.u16([0, 0, 0x0100, 0]), MATRIX, BX.u32([0, 0])]),
        BX.box('edts', [BX.full('elst', 0, 0, [BX.u32([1, shown, aSkip, 0x00010000])])]),
        BX.box('mdia', [
          BX.full('mdhd', 0, 0, [BX.u32([0, 0, rate, as.length*F]), BX.u16([0x55c4, 0])]),
          BX.full('hdlr', 0, 0, [BX.u32([0]), BX.str('soun'), BX.u32([0, 0, 0]), BX.str('Sound\0')]),
          BX.box('minf', [BX.full('smhd', 0, 0, [BX.u16([0, 0])]), dinf, stbl(1, mp4a, base)]),
        ]),
      ]));
    }
    return BX.box('moov', [
      BX.full('mvhd', 0, 0, [BX.u32([0, 0, VT, vDur, 0x00010000]), BX.u16([0x0100, 0]), BX.u32([0, 0]), MATRIX, BX.u32([0, 0, 0, 0, 0, 0, traks.length + 1])]),
    ].concat(traks));
  };
  const ftyp = BX.box('ftyp', [BX.str('isom'), BX.u32([0x200]), BX.str('isomiso2avc1mp41')]);
  const head = ftyp.length + moov(0).length + 8;   // where the data starts: the index is the same size whatever the offsets
  const parts = [ftyp, moov(head), BX.cat([BX.u32([8 + dataBytes]), BX.str('mdat')])];
  for(const c of chunks){
    const list = c.trk ? as : vs;
    for(let i = c.first; i < c.first + c.n; i++) parts.push(list[i].d);
  }
  return new Blob(parts, { type: 'video/mp4' });
}
// A WebM: VP9 (or VP8) pictures and Opus sound, a cluster to each group of
// pictures, with the list of where each cluster is (Cues) ahead of them so a
// player can jump about in it.
function webmBlob(take, a, b){
  const vs = capCut(take, a, b);
  if(!vs.length) return null;
  const t0 = vs[0].t, ms = (t)=> Math.max(0, Math.round((t - t0)/1000));
  let end = t0;
  for(const s of vs) if(s.t > end) end = s.t;
  const as = take.a.filter(s => s.t >= t0 && s.t <= end + 20000);
  const num = (x, len)=>{ const o = new Uint8Array(len); for(let i = len - 1; i >= 0; i--){ o[i] = x % 256; x = Math.floor(x/256); } return o; };
  const size = (x)=>{ const o = num(x, 8); o[0] = 1; return o; };
  const el = (id, body)=> BX.cat([BX.u8(id), size(body.length), body]);
  const uint = (id, x)=> el(id, num(x, 8));
  const text = (id, s)=> el(id, BX.str(s));
  const f64 = (id, x)=>{ const o = new Uint8Array(8); new DataView(o.buffer).setFloat64(0, x); return el(id, o); };
  const clusters = [];
  let ai = 0;
  for(let i = 0; i < vs.length;){
    let j = i + 1;
    while(j < vs.length && !vs[j].k) j++;
    const until = j < vs.length ? vs[j].t : Infinity, blocks = [];
    let vi = i;
    while(vi < j || (ai < as.length && as[ai].t < until)){
      const sound = ai < as.length && as[ai].t < until && (vi >= j || as[ai].t < vs[vi].t);
      const bl = sound ? { trk: 2, s: as[ai++], k: true } : { trk: 1, s: vs[vi], k: vs[vi++].k };
      // A block's time is a short count from its cluster's: past thirty
      // seconds (the page was hidden, the sound went on) a new one is opened.
      if(blocks.length && ms(bl.s.t) - ms(blocks[0].s.t) > 30000){
        clusters.push({ tc: ms(blocks[0].s.t), blocks: blocks.splice(0), cue: blocks.cue !== false });   // (only a cluster that opens on a whole picture is listed)
        blocks.cue = false;
      }
      blocks.push(bl);
    }
    clusters.push({ tc: ms(blocks[0].s.t), blocks, cue: blocks.cue !== false });
    i = j;
  }
  const info = el([0x15, 0x49, 0xA9, 0x66], BX.cat([uint([0x2A, 0xD7, 0xB1], 1000000), text([0x4D, 0x80], 'Sound Studio'),
    text([0x57, 0x41], 'Sound Studio'), f64([0x44, 0x89], ms(end) + 1000/REC.FPS)]));
  const entries = [el([0xAE], BX.cat([uint([0xD7], 1), uint([0x73, 0xC5], 1), uint([0x83], 1),
    text([0x86], /^vp09/.test(take.vcodec) ? 'V_VP9' : 'V_VP8'), el([0xE0], BX.cat([uint([0xB0], take.w), uint([0xBA], take.h)]))]))];
  if(as.length){
    const headOpus = BX.cat([BX.str('OpusHead'), BX.u8([1, 2, 0, 0]), num(take.rate, 4).reverse(), BX.u8([0, 0, 0])]);
    entries.push(el([0xAE], BX.cat([uint([0xD7], 2), uint([0x73, 0xC5], 2), uint([0x83], 2), text([0x86], 'A_OPUS'),
      el([0x63, 0xA2], headOpus), uint([0x56, 0xAA], 0), uint([0x56, 0xBB], 80000000),
      el([0xE1], BX.cat([f64([0xB5], 48000), uint([0x9F], 2)]))])));
  }
  const tracks = el([0x16, 0x54, 0xAE, 0x6B], BX.cat(entries));
  const cue = (tc, pos)=> el([0xBB], BX.cat([uint([0xB3], tc), el([0xB7], BX.cat([uint([0xF7], 1), uint([0xF1], pos)]))]));
  const cued = clusters.filter(c => c.cue);
  const cuesLen = 4 + 8 + cued.length*cue(0, 0).length;
  let at = info.length + tracks.length + cuesLen;   // counted from the start of the segment's contents
  for(const c of clusters){
    c.at = at;
    c.bytes = 17;
    for(const bl of c.blocks) c.bytes += 13 + bl.s.d.length;
    at += 12 + c.bytes;
  }
  const cues = el([0x1C, 0x53, 0xBB, 0x6B], BX.cat(cued.map(c => cue(c.tc, c.at))));
  const parts = [
    el([0x1A, 0x45, 0xDF, 0xA3], BX.cat([uint([0x42, 0x86], 1), uint([0x42, 0xF7], 1), uint([0x42, 0xF2], 4), uint([0x42, 0xF3], 8),
      text([0x42, 0x82], 'webm'), uint([0x42, 0x87], 4), uint([0x42, 0x85], 2)])),
    BX.cat([BX.u8([0x18, 0x53, 0x80, 0x67]), size(at)]), info, tracks, cues,
  ];
  for(const c of clusters){
    parts.push(BX.cat([BX.u8([0x1F, 0x43, 0xB6, 0x75]), size(c.bytes), uint([0xE7], c.tc)]));
    for(const bl of c.blocks){
      const rel = Math.max(0, Math.min(32767, ms(bl.s.t) - c.tc));
      parts.push(BX.cat([BX.u8([0xA3]), size(4 + bl.s.d.length), BX.u8([0x80 | bl.trk, rel >> 8, rel & 255, bl.k ? 0x80 : 0])]));
      parts.push(bl.s.d);
    }
  }
  return new Blob(parts, { type: 'video/webm' });
}

// --- Starting and stopping a take -------------------------------------------
// full = the whole song: it starts over from the top and the take ends when
// the song does. Otherwise a clip (recSeconds long) from wherever the song is now.
async function startRecording(full){
  if(recorder || recStarting || trim.open || !recSupported()) return;
  recStarting = true;
  showRecorder();
  recFull = !!full;
  let engine = null;
  try{ engine = await capEnsure(recFull); }catch(e){}
  recStarting = false;
  if(recorder) return;
  if(page.micOn || page.micStarting){ if(!replayOn) capStop(); return; }   // the microphone came on while this was starting
  if(engine){
    // The engine may have been keeping the last minute already: the
    // take is everything from this moment, opening on a whole picture.
    const from = Math.max(0, Math.round((performance.now() - cap.t0)*1000));
    cap.hold = from; cap.lastKey = -1e12;
    cap.lastTs = Math.max(cap.lastTs, from - 1);   // a copy of the canvas asked for before the press (REC_GRAB_BITMAP) is let go when it comes: it would take the whole picture the take is to open on
    recorder = { engine: true, from, ending: false, stop(){ endTake(); } };
  }else if(!startOldRecording()) return;
  // The scene is drawn at the take's own size while it rolls, where it was
  // being drawn smaller (a Soft picture, a very large screen). Not on a phone:
  // there the scene keeps the size its own watch has settled on.
  const [w] = recSize();
  if(!SMALL_SCREEN && canvas.width < w - 1){ page.recScaleNow = w/page.viewW; refreshCanvasScale(); }
  recWatch.slow = 0;
  if(recFull && page.audioEl && page.audioEl.src){
    if(page.gameMode === 'play'){
      page.startRun();   // the take opens on the count-in, and the run is a whole one
    }else{
      page.audioEl.currentTime = 0;
      if(page.viz) page.viz.resume();
      page.audioEl.play().then(()=>setPlayingUI(true)).catch(()=>{});
    }
  }
  if(!recClean && page.audioEl && page.audioEl.src && page.currentTrackName) showTitleCard(page.currentTrackName);   // every take opens on the song's name
  const btn = recFull ? recFullBtn : recBtn, label = recFull ? recFullLabel : recLabel;
  btn.classList.add('rolling');
  (recFull ? recBtn : recFullBtn).disabled = true;
  recLenBtn.disabled = recShapeBtn.disabled = true;
  const startedAt = performance.now();
  const tick = function(){
    const gone = (performance.now() - startedAt)/1000;
    label.textContent = recFull ? '◉ ' + recClock(gone) + ' · stop'
                                : '◉ ' + Math.max(0, Math.round(recSeconds - gone)) + 's · stop';
  };
  recTicker = setInterval(tick, 250);
  tick();
  recStopTimer = setTimeout(stopRecording, (recFull ? REC_FULL_MAX_S : recSeconds)*1000);
}
// The browser's own recorder, for a browser with no encoders to hand: no
// trim and no "last minute", the file as the browser writes it.
function startOldRecording(){
  if(!oldRecSupported()) return false;
  // No frame rate given: a frame is taken each time the take's canvas is
  // painted (see recTick).
  const stream = makeRecCanvas().captureStream();
  // The song, if one is loaded and the graph is up, as loud as the Vol slider has it (takeHear).
  try{
    if(page.viz && page.viz.audioContext && page.viz.analyser){
      if(!recDest) recDest = page.viz.audioContext.createMediaStreamDestination();
      takeHear(recDest);
      recDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    }
  }catch(e){ /* video-only is still a clip worth having */ }
  const mime = recPickMime();
  try{
    const bits = recBits(recCanvas.width, recCanvas.height, recFull);
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: bits } : { videoBitsPerSecond: bits });
  }catch(e){ (recFull ? recFullLabel : recLabel).textContent = '◉ Cannot record'; dropRecCanvas(); return false; }
  recChunks = [];
  recorder.ondataavailable = e => { if(e.data && e.data.size) recChunks.push(e.data); };
  recorder.onstop = finishRecording;
  recorder.start(1000);
  return true;
}
// The size of the take's canvas: the engine's is fixed when it starts; the
// old recorder's follows the window.
function recSize(){
  return cap.on ? [cap.w, cap.h] : recTakeSize(REC.OLD_W, REC.OLD_PX);
}
function makeRecCanvas(){
  recCanvas = document.createElement('canvas');
  [recCanvas.width, recCanvas.height] = recSize();
  // Kept in the page (a browser may only film a canvas that is), never seen.
  recCanvas.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
  document.body.appendChild(recCanvas);
  recCtx = recCanvas.getContext('2d');
  paintRecFrame();   // so the take's first frame isn't empty
  return recCanvas;
}
function dropRecCanvas(){
  if(recCanvas) recCanvas.remove();
  recCanvas = recCtx = null;
  dropLyricSprites();
}
// One frame of the take: the picture scaled to the take's size, then (unless
// the video is to be clean) the lyrics and the title card drawn at that size.
function paintRecFrame(){
  const [w, h] = recSize();
  if(recCanvas.width !== w || recCanvas.height !== h){ recCanvas.width = w; recCanvas.height = h; }
  recCtx.setTransform(1, 0, 0, 1, 0, 0);
  recCtx.globalAlpha = 1;
  recCtx.globalCompositeOperation = 'copy';
  if('filter' in recCtx) recCtx.filter = page.popOn ? popFilter(pop.w) : 'none';   // Safari's canvas has no filter: its takes get the bloom and edges only
  const eye = beeCanvas.width ? eyeShare() : 0;
  recCtx.drawImage(eye >= 1 ? beeCanvas : canvas, 0, 0, w, h);   // an eye on (Vision): the take is that eye's picture
  if(eye > 0 && eye < 1){ recCtx.globalCompositeOperation = 'source-over'; recCtx.globalAlpha = eye; recCtx.drawImage(beeCanvas, 0, 0, w, h); recCtx.globalAlpha = 1; }   // (an eye that is still coming: by as much as is on screen)
  if('filter' in recCtx) recCtx.filter = 'none';
  recCtx.globalCompositeOperation = 'source-over';
  paintPopInto(recCtx, w, h);
  if(page.brightness < 100){ recCtx.fillStyle = 'rgba(0,0,0,' + (1 - page.brightness/100).toFixed(3) + ')'; recCtx.fillRect(0, 0, w, h); }   // LIGHT, before the words
  if(recClean) return;
  const S = w/page.viewW;   // the take's pixels per point
  paintLyricsInto(recCtx, S);
  paintTitleCardInto(recCtx, S);
  paintCreditInto(recCtx, S);
}
// Called at the end of every drawn frame: paints the take's frame when one is
// due (sixty a second whatever the screen's rate) and hands it to the engine.
function recTick(now){
  if(!recCanvas || now - recTick.at < recFrameMs - 4) return;
  recTick.at = now;
  if(replayOn && (page.micOn || page.micStarting)){ setReplay(false); if(!recCanvas) return; }   // the microphone came on: nothing of the room is kept
  paintRecFrame();
  if(!cap.on) return;
  capFrame(now);
  if(now - cap.retapAt > 250){
    cap.retapAt = now;
    if(cap.tap) capRetap(); else capTap();
  }
}
recTick.at = 0;
// Sixty a second while it records: the governor's check (every second and a
// half) calls this. When the scene is running slow with a take on, first the
// scene goes back to its everyday size (the take keeps its own, from a
// smaller picture), and if that isn't enough the take drops to thirty frames.
const recWatch = { slow: 0 };
function recKeepUp(){
  if(!recCanvas) return;
  if(gov.ms <= page.FRAME_MS*GOV_SLOW){ recWatch.slow = 0; return; }
  if(++recWatch.slow < 2) return;
  recWatch.slow = 0;
  if(page.recScaleNow){ page.recScaleNow = 0; refreshCanvasScale(); }
  else if(recFrameMs < 30) recFrameMs = 1000/30;
}
// The "Now playing" card into a take, where and as faded as it is on the
// page (it's page content too, which a canvas can't see): its glass (as on a
// phone: no blur behind it), the room's hairline, the cover, the words and the
// song's line. Keep in step with the #titleCard CSS.
let titleShadow = null;
function paintTitleCardInto(c, S){
  if(titleCard.hidden) return;
  const cs = getComputedStyle(titleCard), alpha = +cs.opacity;
  if(alpha < 0.01) return;
  const r = stageRect(titleCard);
  const room = (cs.getPropertyValue('--room') || '150,140,255').trim(), rad = parseFloat(cs.borderTopLeftRadius) || 14;
  const box = (x, y, w, h, k) => { c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, k); else c.rect(x, y, w, h); };
  const GLASS = 'rgba(14,13,22,0.88)';
  titleShadow = shadowPic(titleShadow, 'card|' + rad, S, r, r.width, r.height, 'rgba(0,0,0,0.45)', 40, 12, (g)=>{
    g.beginPath(); if(g.roundRect) g.roundRect(0, 0, r.width, r.height, rad); else g.rect(0, 0, r.width, r.height);
    g.fillStyle = GLASS; g.fill();                 // (the glass's own alpha is the shadow's too)
  });
  c.save();
  c.globalAlpha = alpha;
  layShadowPic(c, titleShadow, S);
  box(r.left, r.top, r.width, r.height, rad); c.fillStyle = GLASS; c.fill();
  c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,0.14)'; c.stroke();
  box(r.left + 1, r.top + 1, r.width - 2, r.height - 2, rad - 1); c.strokeStyle = 'rgba(' + room + ',0.12)'; c.stroke();
  if(!titleCardArt.hidden && getComputedStyle(titleCardArt).display !== 'none' && titleCardArt.complete && titleCardArt.naturalWidth){
    const a = stageRect(titleCardArt);
    c.save(); box(a.left, a.top, a.width, a.height, 8); c.clip(); c.drawImage(titleCardArt, a.left, a.top, a.width, a.height); c.restore();
  }
  const svg = titleCard.querySelector('.tc-wave');
  if(nowCard.d && getComputedStyle(svg).display !== 'none' && typeof Path2D === 'function'){
    const v = stageRect(svg), p = new Path2D(nowCard.d);
    c.save(); c.translate(v.left, v.top); c.scale(v.width/58, v.height/26);
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgb(' + room + ')';
    c.globalAlpha = alpha*0.22; c.lineWidth = 5; c.stroke(p);
    c.globalAlpha = alpha; c.lineWidth = 1.7; c.stroke(p);
    c.restore();
  }
  c.textBaseline = 'middle';
  for(const el of titleCard.querySelectorAll('.tc-sub, .tc-name, .tc-artist')){
    if(!el.textContent) continue;
    const ts = getComputedStyle(el), t = stageRect(el);
    if(ts.display === 'none') continue;
    c.font = ts.fontStyle + ' ' + ts.fontWeight + ' ' + ts.fontSize + ' ' + ts.fontFamily;
    if('letterSpacing' in c) c.letterSpacing = ts.letterSpacing === 'normal' ? '0px' : ts.letterSpacing;   // (a canvas won't take "normal": the label's spacing would carry over)
    const text = ts.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
    const centre = ts.textAlign === 'center' || titleCard.classList.contains('big');
    c.textAlign = centre ? 'center' : 'left';
    c.fillStyle = ts.color; c.globalAlpha = alpha;
    // As the page lays it: the big card wraps a long name over as many lines as
    // the page gave it; the small one keeps one line and cuts it short.
    const lh = parseFloat(ts.lineHeight) || parseFloat(ts.fontSize)*1.25, rows = Math.max(1, Math.round(t.height/lh));
    const lines = [];
    if(rows > 1){
      let line = '';
      for(const w of text.split(' ')){ const tryLine = line ? line + ' ' + w : w; if(line && c.measureText(tryLine).width > t.width + 1){ lines.push(line); line = w; } else line = tryLine; }
      if(line) lines.push(line);
    } else lines.push(text);
    for(let i = 0; i < lines.length; i++){
      let ln = lines[i];
      while(ln.length > 1 && c.measureText(ln).width > t.width + 1) ln = ln.slice(0, -2) + '…';   // (as the page cuts a long name)
      c.fillText(ln, centre ? t.left + t.width/2 : t.left, t.top + t.height/2 + (i - (lines.length - 1)/2)*lh);
    }
  }
  c.restore();
}
function stopRecording(){
  if(!recorder) return;
  clearTimeout(recStopTimer); clearInterval(recTicker);
  try{ recorder.stop(); }catch(e){}
}
// The buttons back to rest; `say` stays on the take's own button a moment.
function recEndUI(say){
  const label = recFull ? recFullLabel : recLabel;
  (recFull ? recFullBtn : recBtn).classList.remove('rolling');
  recBtn.disabled = recFullBtn.disabled = !(page.audioEl && page.audioEl.src);
  recLenBtn.disabled = recShapeBtn.disabled = false;
  label.textContent = say || (recFull ? REC_FULL_IDLE : recIdle());
  if(say) setTimeout(()=>{ if(!recorder) label.textContent = label === recLabel ? recIdle() : REC_FULL_IDLE; }, 4000);
}
// An engine take is over: what was kept since it began goes to the trim sheet.
async function endTake(){
  const r = recorder;
  if(!r || !r.engine || r.ending) return;
  r.ending = true;
  const keep = replayOn;
  if(!keep) cap.closing = true;
  const take = await capSnapshot(r.from, !keep, true);
  if(recorder !== r) return;   // the engine failed while finishing
  cap.hold = Infinity;
  recorder = null;
  if(keep && replayOn){
    page.recScaleNow = 0; refreshCanvasScale(); recFrameMs = 1000/REC.FPS;
    if(!capSizeFits() || cap.full) replayRestart();   // the window changed under the take, or it was a whole song's: start the keeping over
  }else{
    capStop();
    if(replayOn) replayRestart();   // switched on while the take was finishing
  }
  recEndUI();
  if(take) openTrim(take, recFull ? recFullLabel : recLabel);
  else recEndUI('◉ Nothing recorded');
}
function finishRecording(){
  page.recScaleNow = 0; refreshCanvasScale();   // back to the everyday size
  recFrameMs = 1000/REC.FPS;
  dropRecCanvas();
  if(recDest) takeLetGo(recDest);   // hand the audio graph back
  recorder = null;
  if(!recChunks.length){ recEndUI(); return; }
  const blob = new Blob(recChunks, { type: recChunks[0].type || 'video/webm' });
  recChunks = [];
  recDownload(blob, /mp4/i.test(blob.type) ? 'mp4' : 'webm');
  recEndUI(recSavedText(blob));
}
// Named after the track, so a folder of these still means something later —
// and with the extension of what was actually written.
function recFileName(ext){
  const base = (page.currentTrackName || 'Sound Studio').replace(/\.[^.]+$/, '').replace(/[^\w\s-]/g,'').trim().slice(0,40) || 'Sound Studio';
  return base + ' — Sound Studio.' + ext;
}
function recSavedText(blob){
  const mb = blob.size/1048576;
  return '◉ Saved ' + (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' MB';
}
function recDownload(blob, ext){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = recFileName(ext);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 20000);
}
// Hand the finished file over. On a phone that is the share sheet ("Save
// Video" puts it in Photos); elsewhere a download. false = the share sheet
// was closed without choosing, and the take is still here.
const REC_SHARE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
async function recDeliver(blob, ext){
  if(REC_SHARE && navigator.canShare && navigator.share){
    let file = null;
    try{ file = new File([blob], recFileName(ext), { type: blob.type }); }catch(e){}
    if(file && navigator.canShare({ files: [file] })){
      try{ await navigator.share({ files: [file] }); return true; }
      catch(e){ if(e && e.name === 'AbortError') return false; }
    }
  }
  recDownload(blob, ext);
  return true;
}
recBtn.onclick = ()=>{ if(recorder) stopRecording(); else startRecording(false); };
recFullBtn.onclick = ()=>{ if(recorder) stopRecording(); else startRecording(true); };
function showRecLength(){
  recLenBtn.textContent = recSeconds % 60 ? recSeconds + 's' : recSeconds/60 + 'm';   // ("1 min" touched both edges of this small button on a Mac; the Clip button beside it says it in full)
  if(!recorder && /^◉ Clip \d+(s| min)$/.test(recLabel.textContent)) recLabel.textContent = recIdle();   // not over "Saved 12 MB"
}
recLenBtn.onclick = ()=>{
  if(recorder) return;
  recSeconds = REC_LENGTHS[(REC_LENGTHS.indexOf(recSeconds) + 1) % REC_LENGTHS.length];
  savePref('clipSeconds', recSeconds);
  showRecLength();
  recLenBtn.blur();
};
showRecLength();

// --- Keep last 1 min ---------------------------------------------------------
// Switched on, the engine runs all the time and holds the last minute
// (REC.REPLAY_S); the same button (or X) then saves it — the best moment, after it
// has happened. Off by default and never remembered: it is an encoder running
// for as long as it's on.
let replayOn = false, replayBusy = false;
const REPLAY_WORD = recSpan(REC.REPLAY_S);   // how the button says REC.REPLAY_S: "1 min"
function replayShow(){
  replayBtn.classList.toggle('on', replayOn);
  if(replayOn) showRecorder();
  replayBtn.setAttribute('aria-pressed', replayOn ? 'true' : 'false');
  replayLabel.textContent = (replayOn ? '⤓ Save ' : '⟲ Keep last ') + REPLAY_WORD;   // ("Save last 1 min" was a pixel too wide beside the × on a Mac)
  replayOffBtn.hidden = !replayOn;
}
async function setReplay(on){
  if(on === replayOn || replayBusy) return;
  if(!on){
    replayOn = false;
    if(!(recorder && recorder.engine)) capStop();
    replayShow();
    return;
  }
  if(recStarting || page.micOn || page.micStarting) return;   // a take is starting; or the microphone is on: the room's sound is never kept
  if(recorder && !recorder.engine) return;   // the old recorder is rolling: no engine here
  replayBusy = true;
  let engine = null;
  try{ engine = await capEnsure(cap.on ? cap.full : false); }catch(e){}
  replayBusy = false;
  if(!engine){
    replayLabel.textContent = '⟲ Not in this browser';
    setTimeout(replayShow, 4000);
    return;
  }
  replayOn = true;
  replayShow();
}
// The keeping, started over (a new size, the clip's bitrate again). If the
// engine won't start, the switch goes off with it.
async function replayRestart(){
  let engine = null;
  try{ engine = await capEnsure(false); }catch(e){}
  if(!engine && replayOn && !cap.on){ replayOn = false; replayShow(); }
}
async function saveReplay(){
  if(!replayOn || !cap.on || replayBusy || trim.open || recorder || recStarting) return;   // (a rolling take has the trim sheet next)
  replayBusy = true;
  const now = Math.round((performance.now() - cap.t0)*1000);
  let take = null;
  try{ take = await capSnapshot(now - REC.REPLAY_S*1e6, false); }catch(e){}
  replayBusy = false;
  if(take && take.t1 - take.t0 > 1e6) openTrim(take, replayLabel);
  else showNote('Nothing kept yet', 2500);
}
replayBtn.onclick = ()=>{ replayBtn.blur(); if(replayOn) saveReplay(); else setReplay(true); };
replayOffBtn.onclick = ()=>{ replayOffBtn.blur(); setReplay(false); };
function setRecClean(on){
  recClean = !!on;
  recCleanBtn.classList.toggle('on', recClean);
  recCleanBtn.setAttribute('aria-pressed', recClean ? 'true' : 'false');
}
recCleanBtn.onclick = ()=>{ setRecClean(!recClean); recCleanBtn.blur(); };
setRecClean(recClean);
replayShow();
// The window changed size (fullscreen, a turned phone): the take's size was
// fixed when the engine started, so a rolling take ends here with what it
// has, and the keeping starts over at the new size.
page.listen.resize(()=>{
  clearTimeout(recTick.resized);
  recTick.resized = setTimeout(()=>{
    if(!cap.on || capSizeFits()) return;
    if(recorder && recorder.engine) stopRecording();
    else if(replayOn) replayRestart();
  }, 400);
});

// --- Trim, then save ---------------------------------------------------------
// A finished take opens here before it becomes a file: the video on a loop,
// a start handle and an end handle. Save writes what lies between them — no
// encoding, so it is immediate and loses nothing; the start lands on the
// nearest whole picture at or before the handle (one every half second).
const trimSheet = document.getElementById('trimSheet');
const tmVideo = document.getElementById('tmVideo');
const tmStart = document.getElementById('tmStart'), tmEnd = document.getElementById('tmEnd');
const tmFill = document.getElementById('tmFill'), tmNote = document.getElementById('tmNote');
const trim = { open: false, take: null, blob: null, url: '', a: 0, b: 0, label: null, saving: false };
function trimSecs(us){ const s = us/1e6; return Math.floor(s/60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60).toFixed(1); }
function openTrim(take, label){
  if(trim.open) closeTrim();
  const blob = capMux(take, take.t0, take.t1);
  if(!blob){ label.textContent = '◉ Cannot save'; setTimeout(recLabelsRest, 4000); return; }
  Object.assign(trim, { open: true, take, blob, url: URL.createObjectURL(blob), a: take.t0, b: take.t1, label, saving: false });
  tmStart.value = 0; tmEnd.value = 1000;
  trimSheet.hidden = false;
  tmVideo.src = trim.url;
  tmVideo.play().catch(()=>{});
  trimShow();
  document.getElementById('tmSave').focus();
}
function closeTrim(){
  if(!trim.open) return;
  trim.open = false;
  trimSheet.hidden = true;
  tmVideo.pause();
  tmVideo.removeAttribute('src'); tmVideo.load();
  URL.revokeObjectURL(trim.url);
  trim.take = trim.blob = null; trim.url = '';
}
// The handles moved: the start snaps to a whole picture, the two never come
// closer than a second, and the preview loops what is between them.
function trimRead(moved){
  const t = trim.take, len = t.t1 - t.t0;
  let a = t.t0 + len*tmStart.value/1000, b = t.t0 + len*tmEnd.value/1000;
  const gap = Math.min(1e6, len);
  if(moved === tmStart) a = Math.min(a, b - gap); else b = Math.max(b, a + gap);
  let snap = t.keys[0];
  for(const k of t.keys){ if(k <= a + 1000) snap = k; else break; }
  trim.a = snap; trim.b = Math.min(t.t1, b);
  if(moved === tmStart) tmStart.value = Math.round((trim.a - t.t0)*1000/len); else tmEnd.value = Math.round((trim.b - t.t0)*1000/len);
  try{ tmVideo.currentTime = moved === tmStart ? (trim.a - t.t0)/1e6 : Math.max((trim.a - t.t0)/1e6, (trim.b - t.t0)/1e6 - 1.5); }catch(e){}
  trimShow();
}
function trimShow(){
  const t = trim.take, len = t.t1 - t.t0;
  tmFill.style.left = ((trim.a - t.t0)*100/len).toFixed(2) + '%';
  tmFill.style.width = ((trim.b - trim.a)*100/len).toFixed(2) + '%';
  tmNote.textContent = trimSecs(trim.a - t.t0) + ' → ' + trimSecs(trim.b - t.t0) + ' · ' + ((trim.b - trim.a)/1e6).toFixed(1) + ' s · ' + t.w + '×' + t.h + ' ' + t.kind;
}
tmStart.oninput = ()=> trimRead(tmStart);
tmEnd.oninput = ()=> trimRead(tmEnd);
tmVideo.ontimeupdate = ()=>{
  if(!trim.open) return;
  const a = (trim.a - trim.take.t0)/1e6, b = (trim.b - trim.take.t0)/1e6;
  if(tmVideo.currentTime < a - 0.3 || tmVideo.currentTime >= b - 0.02){ try{ tmVideo.currentTime = a; }catch(e){} }
};
async function trimSave(){
  if(!trim.open || trim.saving) return;
  const t = trim.take, label = trim.label;
  const whole = trim.a <= t.t0 + 1000 && trim.b >= t.t1 - 1000;
  const blob = whole ? trim.blob : capMux(t, trim.a, trim.b);
  if(!blob){ tmNote.textContent = 'Could not write that cut'; return; }
  trim.saving = true;
  const done = await recDeliver(blob, t.kind === 'mp4' ? 'mp4' : 'webm');
  trim.saving = false;
  if(!done) return;
  closeTrim();
  label.textContent = recSavedText(blob);
  setTimeout(recLabelsRest, 4000);
}
function recLabelsRest(){
  if(!recorder){ recLabel.textContent = recIdle(); recFullLabel.textContent = REC_FULL_IDLE; }
  replayShow();
}
document.getElementById('tmSave').onclick = trimSave;
document.getElementById('tmDrop').onclick = closeTrim;
document.getElementById('tmClose').onclick = closeTrim;
// While the sheet is up, Enter saves and Escape lets the take go (capture
// phase: Escape is also the game's pause).
page.listen.trimSheet((e)=>{
  if(!trim.open) return;
  if(e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); closeTrim(); }
  else if(e.key === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')){ e.preventDefault(); e.stopImmediatePropagation(); trimSave(); }
});
if(!recSupported()){ document.getElementById('recRow').style.display = 'none'; document.getElementById('recRow2').style.display = 'none'; }
else if(!capPossible()){ replayBtn.hidden = true; }

return {
  tick: recTick, keepUp: recKeepUp, stop: stopRecording,
  songEnded(){ if(recorder && recFull) stopRecording(); },
  songIn(){ if(recSupported() && !recorder) recBtn.disabled = recFullBtn.disabled = false; },
  songOut(){ recBtn.disabled = recFullBtn.disabled = true; },
  hear(){ if(recorder && recDest) takeHear(recDest); },
  volume(v){ if(takeVol) takeVol.gain.value = v*v; },
  keepLast(){ if(replayOn) saveReplay(); else setReplay(true); }, trimOpen: () => trim.open,
  rolling: () => !!recCanvas,
  busy: () => !!(recorder || recStarting),
  inside: () => ({ REC, cap, trim, recTakeSize, recBits, recPickMime, recFileName, recSupported, capPossible, capMux, capSnapshot, startRecording, setReplay, saveReplay, setRecClean, openTrim, closeTrim, trimRead, trimSave, paintRecFrame,
                   recorder, recCanvas, recFull, recSeconds, recFrameMs, takeVol, replayOn, recClean }),   // (for a check: never read by the page)
};
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.StudioRecording = api;
})(typeof window !== 'undefined' ? window : globalThis);
