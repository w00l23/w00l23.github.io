// Stage 🌙 — an empty lit stage: spotlights sweeping, a spectrum floor,
// sparks rising like a crowd's lights. It was Lurena's, an AI vocalist who
// stood on it; she's gone (the background was always the part that was
// liked) and the stage stays. The rig is full stage colour: a cyan, a violet
// and a hot pink at full chroma, tinted a little per track so it's never
// quite the same twice. The code keeps her lurena* names.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (Stage.create(document, tools)) the first time the style is
// chosen, and each frame hands it the canvas and the frame as every scene is
// given it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h       the screen
//   reduce     Reduce Motion: the kick stays the gentle lift it always was
//   bass, voice, treble   the three bands
//   chorus     how big the song is just now: a chorus turns the rig up
//   playing    a song is playing, or the microphone is on
//   freq, binHz   the song's spectrum, for the floor
//   trackHue   the track's own colour signature, for the rig's tint
// Of the page's tools (lent as it is made) it uses hslToRgb, rgbToHex and
// glowSprite. What it gives back:
//   frame(ctx, now, f)  paints the whole stage, the dark included
//   kick()              a beat: the rig flashes and the stage front throws sparks
//   fresh()             a new tint and new sparks on its next frame (the style
//                       chosen again, or a new track)
//   state()             what it holds, for a check
(function(root){
'use strict';

const LURENA_HUES = [190, 278, 330];   // cyan, violet, hot pink — the house rig
const STAGE_WARM_MAX = 5;      // ← how many degrees past hot pink a track's tint may push the rig (330 + 5: still pink, never red)
const LURENA_BARS = 60;
// The floor's bars, laid out by pitch: each bar is the same musical step wide,
// from STAGE_BAR_HZ[0] to STAGE_BAR_HZ[1]. (They used to follow the analyser's
// bins on a curve that put most of the bars above 3 kHz, where a song has
// little to show: the left quarter danced and the rest lay flat.) A song is
// also quieter the higher you go, so each octave gets a little lift to keep
// the right-hand bars standing as tall as the left.
const STAGE_BAR_HZ = [40, 9000];
const STAGE_BAR_TILT = 0.03;   // ← lift per octave above the lowest bar, as a share of full height
const LURENA_POOL_PX = 128;


function create(doc, tools){
  doc = doc || root.document;
  let lurenaBuilt = false;
  let lurenaParts;
  let lurenaHairColor = '#a86bff', lurenaLightColor = '#41e6ff';
  let lurenaPerform = 0, lurenaKickE = 0, lurenaBurst = 0, lurenaT = 0, lastNow = 0;
  // Baked once per scene build (a style pick or a new track), never per frame:
  // the three light colours, the floor's neon hue walk and the glow sprites.
  let lurenaRgb = [], lurenaBarCols = [], lurenaBarTops = [], lurenaSparkSprites = [], lurenaPoolSprites = [];
  function lurenaNewPart(any){
    return { x: Math.random(), y: any ? Math.random() : 1.02, s: 0.5 + Math.random()*1.5, vy: 0.012 + Math.random()*0.03, ph: Math.random()*7, hot: false, c: Math.floor(Math.random()*3) };
  }
  function lurenaRgba(v, a){ return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')'; }
  // A colour-only glow with no white heart, for the pools of light on the
  // floor and the haze: at that size a white centre would blow out to grey.
  function lurenaBakePool(v){
    const c = doc.createElement('canvas');
    c.width = c.height = LURENA_POOL_PX;
    const g = c.getContext('2d'), half = LURENA_POOL_PX/2;
    const rg = g.createRadialGradient(half,half,0,half,half,half);
    rg.addColorStop(0,    lurenaRgba(v, 0.9));
    rg.addColorStop(0.35, lurenaRgba(v, 0.45));
    rg.addColorStop(1,    lurenaRgba(v, 0));
    g.fillStyle = rg; g.fillRect(0,0,LURENA_POOL_PX,LURENA_POOL_PX);
    return c;
  }
  function buildLurenaScene(trackHueShift){
    lurenaBuilt = true;
    // The per-track tint, folded to ±45°: enough that no two tracks light the
    // stage alike, never so far that the rig stops being cyan, violet and pink.
    // Folded again at the warm end: the pink lamp sits at 330, and any more
    // than a few degrees past it is red, which this studio doesn't use. A
    // track that would have leaned that way leans the cool way instead.
    let shift = (((trackHueShift + 180) % 360) - 180)*0.25;
    if(shift > STAGE_WARM_MAX) shift = 2*STAGE_WARM_MAX - shift;
    lurenaRgb = LURENA_HUES.map(hue => tools.hslToRgb(hue + shift, 1, 0.55));   // full chroma: no pastel, no grey
    lurenaLightColor = tools.rgbToHex(...lurenaRgb[0]); lurenaHairColor = tools.rgbToHex(...lurenaRgb[1]);
    // The floor walks the spectrum the cool way round, one hue per bar:
    // cyan → blue → violet → magenta → pink, each with a paler tube-cap colour.
    lurenaBarCols = []; lurenaBarTops = [];
    for(let i=0;i<LURENA_BARS;i++){
      const hue = LURENA_HUES[0] + shift + (LURENA_HUES[2] - LURENA_HUES[0])*(i/(LURENA_BARS-1));
      lurenaBarCols.push('rgb(' + tools.hslToRgb(hue, 1, 0.55).join(',') + ')');
      lurenaBarTops.push('rgb(' + tools.hslToRgb(hue, 1, 0.82).join(',') + ')');
    }
    lurenaSparkSprites = lurenaRgb.map(v => tools.glowSprite(...v));   // a white heart reads as a hot point at spark size
    lurenaPoolSprites = lurenaRgb.map(v => lurenaBakePool(v));
    lurenaParts = Array.from({ length: 85 }, () => lurenaNewPart(true));
  }

  function drawLurenaStage(ctx, now, f){
    const bassLvl = f.bass, voiceLvl = f.voice, trebLvl = f.treble;
    lastNow = lastNow || now;
    const dt = Math.min(0.05, (now - lastNow)/1000) || 0.016;
    lastNow = now;

    const playing = f.playing;
    const target = (playing && (bassLvl+voiceLvl) > 0.1) ? 1 : 0;
    lurenaPerform += (target - lurenaPerform) * Math.min(1, dt*1.2);
    lurenaKickE *= Math.exp(-5*dt);
    // The kick is the rig's flash cue. Under reduced motion it stays the gentle
    // lift it always was; otherwise the whole rig hits with it.
    const kick = f.reduce ? lurenaKickE*0.3 : lurenaKickE;
    const lift = f.chorus;   // the section sense the rooms share: a chorus turns the rig up
    lurenaT += dt*(f.reduce ? 1 : 1 + lift*0.7);   // the sweeps hurry in a chorus

    const w = f.w, h = f.h;
    // charH is the size she stood at; the spotlights and the pools of light
    // are still sized to the place where she stood, and drift with it.
    const charH = Math.min(h*0.6, w*0.55), feetY = h*0.85;
    const cx = w/2 + Math.sin(lurenaT*0.09)*w*0.12*(1-lurenaPerform);
    const C = lurenaRgb, S = lurenaPoolSprites;

    // The dark stays dark: near-black with the faintest violet, so the colour
    // has somewhere to glow.
    const bg = ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#03030a'); bg.addColorStop(0.65,'#070412'); bg.addColorStop(1,'#0b0618');
    ctx.fillStyle = bg; ctx.fillRect(0,0,w,h);

    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // A haze of the back light low over the stage — the room has air in it,
    // and the voice fills it.
    {
      const rx = w*0.6, ry = h*0.24;
      ctx.globalAlpha = Math.min(1, 0.22 + voiceLvl*0.4 + lift*0.14);
      ctx.drawImage(S[1], cx-rx, feetY-h*0.06-ry, rx*2, ry*2);
      ctx.globalAlpha = 1;
    }
    // Hanging strings — neon threads, flickering with the treble. One gradient
    // per colour serves all twelve; the fade is the same for every string.
    {
      const ga = 0.2 + trebLvl*0.6 + lift*0.08;
      const grs = C.map(v => { const g = ctx.createLinearGradient(0,0,0,h*0.72); g.addColorStop(0, lurenaRgba(v, ga)); g.addColorStop(1, lurenaRgba(v, 0)); return g; });
      ctx.lineWidth = 1.5;
      for(let i=0;i<12;i++){
        const x = ((i+0.5)/12)*w + Math.sin(lurenaT*0.25+i*1.7)*26;
        ctx.strokeStyle = grs[i%3];
        ctx.beginPath(); ctx.moveTo(x,0);
        ctx.bezierCurveTo(x+14*Math.sin(lurenaT*0.5+i), h*0.25, x-18*Math.sin(lurenaT*0.4+i*2), h*0.5, x+10, h*0.72);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Four spots in the rig, crossing as they sweep: each a wide soft cone with
    // a hot core down its middle, landing in a pool of its own colour. In a
    // full section they open out and sweep the whole stage; in a quiet one
    // they gather near where she stood.
    const beams = [];
    for(let i=0;i<4;i++){
      const ox = w*(0.14 + 0.24*i);
      const sweep = Math.sin(lurenaT*(0.22+i*0.06)+i*2.1);
      const tx = cx + sweep*w*(0.14 + 0.26*lurenaPerform) + (i-1.5)*charH*0.22*(1-lurenaPerform);
      beams.push({ ox, tx, k: i%3 });
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hw = charH*0.42;
    for(const b of beams){
      const v = C[b.k];
      // Brightest at the lamp and falling off fast down the beam, so where
      // three cross near the floor they still read as colour, not pale light.
      const a = Math.min(0.5, 0.14 + 0.24*lurenaPerform*(0.45+bassLvl) + lift*0.08 + kick*0.14);
      const g = ctx.createLinearGradient(b.ox,-40,b.tx,feetY);
      g.addColorStop(0, lurenaRgba(v, a)); g.addColorStop(0.45, lurenaRgba(v, a*0.4)); g.addColorStop(1, lurenaRgba(v, a*0.1));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(b.ox-14,-40); ctx.lineTo(b.ox+14,-40);
      ctx.lineTo(b.tx+hw, feetY+8); ctx.lineTo(b.tx-hw, feetY+8); ctx.closePath(); ctx.fill();
      // the hot core, where the beam is densest
      const ca = Math.min(0.65, 0.26 + 0.22*bassLvl*lurenaPerform + kick*0.2 + lift*0.05);
      const g2 = ctx.createLinearGradient(b.ox,-40,b.tx,feetY);
      g2.addColorStop(0, lurenaRgba(v, ca)); g2.addColorStop(0.5, lurenaRgba(v, ca*0.4)); g2.addColorStop(1, lurenaRgba(v, ca*0.15));
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.moveTo(b.ox-5,-40); ctx.lineTo(b.ox+5,-40);
      ctx.lineTo(b.tx+hw*0.3, feetY+8); ctx.lineTo(b.tx-hw*0.3, feetY+8); ctx.closePath(); ctx.fill();
    }
    // The lamps themselves: a bright lens at the head of each beam, flaring on the kick.
    for(const b of beams){
      const r = 26 + kick*16 + bassLvl*10;
      ctx.globalAlpha = 0.95;
      ctx.drawImage(lurenaSparkSprites[b.k], b.ox-r, 4-r, r*2, r*2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    const fl = ctx.createLinearGradient(0,feetY,0,h);
    fl.addColorStop(0,'rgba(14,10,30,0.92)'); fl.addColorStop(1,'rgba(4,3,10,1)');
    ctx.fillStyle = fl; ctx.fillRect(0,feetY,w,h-feetY);

    // The spectrum floor: a neon equaliser. Each bar is a tube of its own hue
    // with a wider halo behind it, a pale hot cap and a reflection in the floor.
    {
      const n = LURENA_BARS, bw = w/n;
      const fd = (playing && f.freq) ? f.freq : null;
      const bodyA = Math.min(1, 0.78 + kick*0.22), haloA = 0.16 + lift*0.08 + kick*0.1;
      const stageBinHz = f.binHz || 21.5, stageOct = Math.log2(STAGE_BAR_HZ[1]/STAGE_BAR_HZ[0]);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for(let i=0;i<n;i++){
        let v;
        if(fd){
          // this bar's slice of the spectrum with the lift for its pitch: averaged
          // where the bar spans several of the analyser's bins, read between two
          // of them where it is narrower than one (the low end, where a whole
          // octave is only a few bins wide and the bars would stand in blocks)
          const oct0 = stageOct*(i/n), oct1 = stageOct*((i+1)/n);
          const p0 = STAGE_BAR_HZ[0]*Math.pow(2, oct0)/stageBinHz, p1 = STAGE_BAR_HZ[0]*Math.pow(2, oct1)/stageBinHz;
          let raw;
          if(p1 - p0 < 1.5){
            const pc = Math.min(fd.length - 2, (p0 + p1)/2), k = Math.floor(pc), fr = pc - k;
            raw = (fd[k]*(1 - fr) + fd[k+1]*fr)/255;
          } else {
            const b0 = Math.floor(p0), b1 = Math.min(fd.length, Math.ceil(p1));
            let sum = 0; for(let k=b0;k<b1;k++) sum += fd[k];
            raw = sum/(b1 - b0)/255;
          }
          v = raw > 0.02 ? Math.min(1, raw + STAGE_BAR_TILT*oct0) : raw;   // silence stays flat: the lift is for sound that is there
        }
        else v = 0.07 + 0.05*Math.sin(lurenaT*1.3+i*0.4);
        const barH = Math.pow(v,1.4)*h*0.24 + 3;
        const x = i*bw+1, bwi = bw-2;
        ctx.fillStyle = lurenaBarCols[i];
        ctx.globalAlpha = haloA;                 // the halo: a wider, dimmer copy of the bar
        ctx.fillRect(x-bw*0.6, feetY-barH-5, bwi+bw*1.2, barH+5);
        ctx.globalAlpha = bodyA;                 // the tube
        ctx.fillRect(x, feetY-barH, bwi, barH);
        ctx.globalAlpha = 0.3;                   // its reflection, sunk below
        ctx.fillRect(x, feetY+3, bwi, barH*0.45);
        ctx.fillStyle = lurenaBarTops[i];
        ctx.globalAlpha = 0.95;                  // the hot cap
        ctx.fillRect(x, feetY-barH, bwi, 2.5);
      }
      ctx.restore();
      // The reflections sink into the floor.
      const sink = ctx.createLinearGradient(0,feetY+3,0,feetY+h*0.11);
      sink.addColorStop(0,'rgba(5,3,12,0)'); sink.addColorStop(1,'rgba(5,3,12,0.95)');
      ctx.fillStyle = sink; ctx.fillRect(0,feetY+3,w,h*0.11);
    }

    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // Where each beam lands: a pool of its own colour, flaring on the kick.
    for(const b of beams){
      const rx = charH*0.5, ry = charH*0.09;
      ctx.globalAlpha = Math.min(1, 0.35 + kick*0.4 + bassLvl*0.2);
      ctx.drawImage(S[b.k], b.tx-rx, feetY+6-ry, rx*2, ry*2);
    }
    ctx.globalAlpha = 1;
    // The stage lip: a neon line along the front edge, brightest on the kick.
    ctx.strokeStyle = lurenaRgba(C[0], 0.18 + kick*0.3); ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0,feetY+1); ctx.lineTo(w,feetY+1); ctx.stroke();
    ctx.strokeStyle = lurenaRgba(C[0], 0.65 + kick*0.35); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0,feetY+1); ctx.lineTo(w,feetY+1); ctx.stroke();

    // The sparks: the crowd's lights drifting up, and on the kick a burst of
    // pyro off the stage front. Each is a glow sprite in one of the rig's three
    // colours — a hot point with a halo of its own hue, never a flat dot.
    if(lurenaBurst){
      for(let i=0;i<lurenaBurst;i++){
        const p = lurenaNewPart(false);
        p.x = (cx + (Math.random()-0.5)*charH*0.9)/w; p.y = feetY/h;
        p.vy = 0.06+Math.random()*0.1; p.hot = true;
        lurenaParts.push(p);
      }
      lurenaBurst = 0;
    }
    for(let i=lurenaParts.length-1;i>=0;i--){
      const p = lurenaParts[i];
      p.y -= p.vy*dt*(1+bassLvl*2);
      p.x += Math.sin(lurenaT*0.7+p.ph)*0.0004;
      if(p.y < -0.04){ if(p.hot || lurenaParts.length>85){ lurenaParts.splice(i,1); continue; } Object.assign(p, lurenaNewPart(false)); }
      const tw = 0.4+0.6*Math.pow(Math.sin(lurenaT*3+p.ph),2);
      const r = p.s*(p.hot ? 8 : 4.5);
      ctx.globalAlpha = (p.hot ? 1 : 0.6 + lift*0.3)*tw;
      ctx.drawImage(lurenaSparkSprites[p.c], p.x*w - r, p.y*h - r, r*2, r*2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  return {
    frame(ctx, now, f){
      if(!lurenaBuilt) buildLurenaScene(f.trackHue);
      drawLurenaStage(ctx, now, f);
    },
    kick(){ lurenaKickE = 1; lurenaBurst += 7; },   // the stage throws a spark burst on the beat — no rockets
    fresh(){ lurenaBuilt = false; },                // a fresh tint each time it's chosen
    state(){ return { built: lurenaBuilt, sparks: lurenaParts ? lurenaParts.length : 0, perform: lurenaPerform, kick: lurenaKickE, burst: lurenaBurst, t: lurenaT,
                      rig: lurenaRgb.map(v => v.join(',')), light: lurenaLightColor, hair: lurenaHairColor, bars: lurenaBarCols.length }; },
  };
}

const api = { create, LURENA_HUES, STAGE_WARM_MAX, LURENA_BARS, STAGE_BAR_HZ, STAGE_BAR_TILT };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Stage = api;
})(typeof window !== 'undefined' ? window : globalThis);
