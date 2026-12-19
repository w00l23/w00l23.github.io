// Waves 🌊 — dark waves and light curtains, a Visual Style of Sound Studio.
//
// A completely different mood from the fireworks: nothing explodes. The
// screen stays near-black, and sound REVEALS rather than launches — an
// ocean of light rolling across the lower third under a glowing horizon
// (bass raises the swell, and every kick flares the crests), and luminous
// curtains hanging from the top like aurora strands (voice brightens and
// lengthens them, treble shimmers their tips). Everything here is neon: the
// theme's hues at full chroma, glowing in their own colour against the dark.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (Waves.create(document)) the first time the style is chosen, and
// each frame hands it the canvas to paint on and the frame as every scene is
// given it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h     the screen
//   reduce   Reduce Motion: the light settles too, nothing flashes
//   bass, voice, treble   the three bands
//   theme    the theme's colours, as '#rrggbb'
// What it gives back:
//   resize(w)           lays the scene out for a screen this wide (again, when the width changes)
//   frame(ctx, now, f)  paints the sea, then the curtains, over what is there ('lighter')
//   voice()             the voice as its own curtains keep it, settled: the page's
//                       glow field behind the scene breathes by it
//   state()             what it holds, for a check
// The page paints the soft glow field behind it (the one the Curtains have),
// between resize and frame.
(function(root){
'use strict';

function hexRGB(hex){
  const n = parseInt(hex.slice(1), 16);
  return [(n>>16)&255, (n>>8)&255, n&255];
}
// (the page's own hslToRgb, as it is there: h in degrees, s and l 0 to 1)
function hslToRgb(h, s, l){
  h = ((h % 360) + 360) % 360 / 360;
  function hue2rgb(p,q,t){
    if(t<0) t+=1; if(t>1) t-=1;
    if(t<1/6) return p+(q-p)*6*t;
    if(t<1/2) return q;
    if(t<2/3) return p+(q-p)*(2/3-t)*6;
    return p;
  }
  let R,G,B;
  if(s === 0){ R=G=B=l; }
  else {
    const q = l < 0.5 ? l*(1+s) : l+s-l*s;
    const p = 2*l-q;
    R = hue2rgb(p,q,h+1/3); G = hue2rgb(p,q,h); B = hue2rgb(p,q,h-1/3);
  }
  return [Math.round(R*255), Math.round(G*255), Math.round(B*255)];
}
// A swatch's hue, pushed to full chroma: [r, g, b]
function neon(hex){
  const [r,g,b] = hexRGB(hex);
  // only the hue is kept from the swatch
  const mx = Math.max(r,g,b), mn = Math.min(r,g,b), d = mx - mn;
  let hue = 0;
  if(d > 0){
    if(mx === r) hue = ((g-b)/d + 6) % 6;
    else if(mx === g) hue = (b-r)/d + 2;
    else hue = (r-g)/d + 4;
    hue *= 60;
  }
  return hslToRgb(hue, 1, 0.5);
}

function create(doc){
  doc = doc || root.document;
  let waveCols = 0, strands = null, wavesW = 0;
  let waveY = null, waveC = null;      // one row's points, reused row after row
  // The theme's hues at FULL chroma. A swatch like #7c4dff is a tint (red 124,
  // green 77), and under the 'lighter' blend every tint climbs to white as the
  // frames stack up. Pushed to HSL s=1, l=0.5 the same hue has one channel at
  // zero, so however bright it stacks it stays that colour — which is what
  // keeps this room neon instead of washed. Re-baked only when the theme
  // changes, along with one glow sprite per colour for the crests and tips,
  // and a strip for the horizon band (gradients baked here, never per frame).
  let wavesPal = null, wavesPalKey = null, wavesHorizon = null;
  let bSettled = 0, vSettled = 0;      // the bass and the voice, as the sea and the curtains keep them
  function makeWaveGlow(r, g, b){
    const c = doc.createElement('canvas');
    c.width = c.height = 48;
    const gx = c.getContext('2d');
    const rg = gx.createRadialGradient(24,24,0,24,24,24);
    rg.addColorStop(0,    'rgba('+r+','+g+','+b+',1)');
    rg.addColorStop(0.22, 'rgba('+r+','+g+','+b+',0.6)');
    rg.addColorStop(0.6,  'rgba('+r+','+g+','+b+',0.16)');
    rg.addColorStop(1,    'rgba('+r+','+g+','+b+',0)');
    gx.fillStyle = rg;
    gx.fillRect(0,0,48,48);
    return c;
  }
  function wavesPalette(theme){
    const key = theme.join(',');
    if(wavesPal && wavesPalKey === key) return wavesPal;
    wavesPalKey = key;
    wavesPal = theme.map(hex => {
      const [R,G,B] = neon(hex);
      return { rgb: R+','+G+','+B, glow: makeWaveGlow(R,G,B) };
    });
    // The horizon band: the first colour rising to a hot line of the second,
    // on a one-pixel-wide strip that is stretched across the screen each frame.
    const strip = doc.createElement('canvas');
    strip.width = 1; strip.height = 128;
    const sx = strip.getContext('2d');
    const g = sx.createLinearGradient(0, 0, 0, 128);
    const c0 = wavesPal[0].rgb, c1 = wavesPal[1 % wavesPal.length].rgb;
    g.addColorStop(0,    'rgba('+c0+',0)');
    g.addColorStop(0.50, 'rgba('+c0+',0.22)');
    g.addColorStop(0.70, 'rgba('+c1+',0.6)');
    g.addColorStop(0.72, 'rgba('+c0+',0.35)');
    g.addColorStop(1,    'rgba('+c0+',0)');
    sx.fillStyle = g;
    sx.fillRect(0, 0, 1, 128);
    wavesHorizon = strip;
    return wavesPal;
  }
  function buildWavesScene(width){
    wavesW = width;
    waveCols = Math.max(60, Math.floor(width/16));
    waveY = new Float32Array(waveCols+1);
    waveC = new Float32Array(waveCols+1);
    strands = [];
    const n = Math.max(14, Math.floor(width/52));
    for(let i=0;i<n;i++){
      strands.push({
        x01: (i + 0.2 + Math.random()*0.6)/n,
        phase: Math.random()*Math.PI*2,
        speed: 0.0006 + Math.random()*0.0009,
        len01: 0.30 + Math.random()*0.28,
        width: 1.1 + Math.random()*1.6,
        ci: i,
      });
    }
  }
  function drawWaveField(ctx, now, f){
    const w = f.w, h = f.h, bassLvl = f.bass;
    const pal = wavesPalette(f.theme);
    // Steady, not a snap: bassLvl arrives fast (needed for the VU meter etc.),
    // but feeding it straight in made the sea visibly jump on every kick. This
    // settles over ~1-1.5s so the swell breathes with the song's energy
    // instead of flashing with each beat.
    bSettled += (bassLvl - bSettled) * 0.03;
    const bSteady = bSettled;
    // The SHAPE stays on that settled level. The LIGHT is allowed to answer the
    // kick: crests and horizon flare on the beat, so the colour visibly plays
    // the song. Under Reduce Motion the light settles too — nothing flashes.
    const bFast = f.reduce ? bSteady : Math.min(1, Math.max(bSteady, bassLvl));
    const rows = 7;
    const amp = h*0.02 + bSteady*h*0.075;   // calm breathing → bass swell
    const horizonY = h*0.66;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // The horizon: a band of the theme's own colour rising to a laser-thin
    // line, with a low sun of the second colour behind it. All of it brightens
    // on the kick.
    ctx.globalAlpha = 0.12 + bFast*0.22;
    ctx.drawImage(wavesHorizon, 0, horizonY - h*0.17, w, h*0.24);
    const sun = pal[1 % pal.length].glow;
    const sw = w*0.28, sh = h*0.08*(1 + bSteady*0.6);
    ctx.globalAlpha = 0.22 + bFast*0.38;
    ctx.drawImage(sun, w*0.5 - sw, horizonY - sh, sw*2, sh*2);
    ctx.fillStyle = 'rgb(' + pal[0].rgb + ')';
    ctx.globalAlpha = 0.35 + bFast*0.65;
    const lw = 1 + bFast*2.5;
    ctx.fillRect(0, horizonY - lw/2, w, lw);
    // The sea: each row is one ribbon of light — a wide soft stroke in the
    // row's colour, pure-colour points along it, and a glow sprite wherever
    // the wave crests. Nearer rows sit lower, swing harder and burn brighter.
    const step = w/waveCols;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for(let r=0;r<rows;r++){
      const t = r/(rows-1);
      const baseY = h*(0.68 + t*0.27);
      const rowAmp = amp*(0.45 + t*0.9);
      const near = 0.5 + t*0.5;
      const p = pal[r % pal.length];
      ctx.beginPath();
      for(let i=0;i<=waveCols;i++){
        const x = i*step;
        const ph  = x*0.0075 + now*0.00085 + r*1.7;
        const ph2 = x*0.013  - now*0.0006  + r*0.9;
        const s1 = Math.sin(ph), s2 = Math.sin(ph2);
        const y = baseY + s1*rowAmp + s2*rowAmp*0.45;
        waveY[i] = y;
        waveC[i] = (s1 + s2*0.45 + 1.45)/2.9;   // 0..1, 1 at the crest
        if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = (0.07 + bFast*0.10)*near;
      ctx.lineWidth = (4 + t*6)*(1 + bSteady*0.5);
      ctx.strokeStyle = 'rgb(' + p.rgb + ')';
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      for(let i=0;i<=waveCols;i++){
        const c = waveC[i], x = i*step, y = waveY[i];
        ctx.globalAlpha = Math.min(1, (0.18 + c*0.82)*(0.5 + bFast*0.5)*near);
        const s = Math.min(step*0.85, 1.5 + c*2.5 + bFast*2);
        ctx.fillRect(x - s/2, y - s/2, s, s);
        if(c > 0.88){   // the crest: a bloom of the row's colour, flaring on the kick
          const k = (c - 0.88)/0.12;
          const gr = (5 + k*10)*(0.6 + bFast*1.0)*(0.5 + t*0.7);
          ctx.globalAlpha = Math.min(1, k*(0.35 + bFast*0.65));
          ctx.drawImage(p.glow, x - gr, y - gr, gr*2, gr*2);
        }
      }
    }
    ctx.restore();
  }
  function drawCurtains(ctx, now, f){
    const w = f.w, h = f.h, voiceLvl = f.voice, trebLvl = f.treble;
    const pal = wavesPalette(f.theme);
    // Same steady-settle treatment as the wave field above, for the same reason.
    vSettled += (voiceLvl - vSettled) * 0.035;
    const vSteady = vSettled;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const segs = 16;
    for(const s of strands){
      const p = pal[s.ci % pal.length];
      const len = h*s.len01*(0.5 + vSteady*0.8);
      const swayAmp = 10 + vSteady*36;
      const x0 = s.x01*w;
      ctx.beginPath();
      for(let j=0;j<=segs;j++){
        const t = j/segs;
        const y = t*len;
        const sway = Math.sin(now*s.speed + s.phase + t*3.1)*swayAmp*t;
        if(j === 0) ctx.moveTo(x0, 0); else ctx.lineTo(x0 + sway, y);
      }
      // One path, stroked twice: a wide aura, then the thin pure core — a
      // neon tube, colour all the way out, never white. The voice widens the
      // aura and lights it; the core is always full colour.
      ctx.lineWidth = s.width*(5 + vSteady*5);
      ctx.strokeStyle = 'rgba(' + p.rgb + ',' + (0.06 + vSteady*0.14).toFixed(3) + ')';
      ctx.stroke();
      ctx.lineWidth = s.width*1.3;
      ctx.strokeStyle = 'rgba(' + p.rgb + ',' + Math.min(1, 0.35 + vSteady*0.9).toFixed(3) + ')';
      ctx.stroke();
      // the tip: a bloom in the strand's colour, swelling with the voice and treble
      const tipX = x0 + Math.sin(now*s.speed + s.phase + 3.1)*swayAmp;
      const gr = (5 + vSteady*12 + trebLvl*8)*(0.7 + s.width*0.25);
      ctx.globalAlpha = Math.min(1, 0.3 + vSteady*0.45 + trebLvl*0.3);
      ctx.drawImage(p.glow, tipX - gr, len - gr, gr*2, gr*2);
      ctx.globalAlpha = 1;
      // treble: a tiny white shimmer dancing at the strand's tip
      if(trebLvl > 0.05 && Math.random() < 0.6){
        ctx.fillStyle = 'rgba(255,255,255,' + (Math.random()*trebLvl*0.55).toFixed(3) + ')';
        ctx.fillRect(tipX - 1.2, len - 1.2, 2.4, 2.4);
      }
    }
    ctx.restore();
  }
  return {
    resize(w){ if(!strands || wavesW !== w) buildWavesScene(w); },
    frame(ctx, now, f){
      if(!strands || wavesW !== f.w) buildWavesScene(f.w);
      drawWaveField(ctx, now, f);
      drawCurtains(ctx, now, f);
    },
    voice(){ return vSettled; },
    state(){ return { w: wavesW, cols: waveCols, strands: strands ? strands.length : 0, bass: bSettled, voice: vSettled, colours: wavesPal ? wavesPal.map(p => p.rgb) : [] }; },
  };
}

const api = { create, neon };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Waves = api;
})(typeof window !== 'undefined' ? window : globalThis);
