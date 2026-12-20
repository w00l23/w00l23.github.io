// The Nebula's painted sky: what hangs behind the cords of the third kind of
// Curtains. The reference was a Hubble field: magenta and pink cloud with a
// violet-blue side and a pale, almost cream corner, dark dust winding through
// it, bright blue-white stars with cross spikes and a scatter of small gold
// ones. The studio paints its own version, a new one for each song. Like the
// Backdrop's picture, the sky is the frame's wipe, drifts slowly, and fills a
// little in a chorus; the stars are drawn crisp at the screen's own pixels,
// and a few of them breathe.
//
// The cloud is domain-warped value noise, computed per pixel at a sixth of the
// screen (clouds are soft, and no hard threshold is used anywhere, so the
// upscale, in two steps, has nothing to stair-step); the dust is the ridges
// of a second field, and the stars go on a layer of their own.
//
// This file is the whole sky: it reads nothing of the page's. The page makes
// one as it opens (NebulaSky.create(document, tools, first)), beside the
// Curtains' room, and asks it for the sky as the frame is wiped. `first` is
// what it asks of the page while it runs:
//   seed()                     this song's sky: a number from 0 to 1 (a new one for each song)
//   window(pic, now, depth)    the part of a picture on screen now: the slow drift, and the room's depth against the pointer (the Backdrop's own)
//   swell()                    a kick's swell, 0 to 1 (the Backdrop's own)
//   haze      { trim(), CHROMA }   the room's haze budget: the lift and the swell stay inside it; the gas a step under the cords' chroma
//   HUE_CEIL                   the room's ceiling on a hue: no gas goes redder than the cords may
//   tint(alpha, sky, sx, sy, sw, sh)   the mood effects' hand on the gas, laid right after it
//   used()                     a word to the page that the sky's pictures are in use (it gives them back when they are left)
//   SRC_MAX                    the most pixels a picture of the room's may be
// Of the page's tools it uses clamp01, sstep, hslToRgb, tintSprite and
// mulberry32. What it gives back:
//   paint(ctx, alpha, v)       the sky and its stars as the frame's wipe, at the wipe's own strength; v is the screen and the
//                              song as they stand at the wipe: { w, h, full, resizedAt, chorus, reduce } (the frame's own names
//                              for them: the wipe comes before the frame is read, so the page hands them over as they are now).
//                              Says true when it has painted (the wipe then lays no dark of its own)
//   free(gone)                 its two pictures given back; they are painted again, the same, when next asked for
//   lift(), LIFT, SWELL        how far a chorus has filled it, and how much a chorus and a kick add (the fog's light goes by them)
//   state(), inside()          what it holds, for a check
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  // The page's small tools, under the names this code has always called them by.
  const clamp01 = tools.clamp01, sstep = tools.sstep, hslToRgb = tools.hslToRgb, tintSprite = tools.tintSprite, mulberry32 = tools.mulberry32;
  // What it asks of the page while it runs (each read when it is wanted).
  const seedOf = first.seed || (() => 0.5), swell = first.swell || (() => 0), used = first.used || (() => {});
  const backdropWindow = first.window || (pic => [0, 0, pic.width, pic.height]), fxTintNebula = first.tint || (() => {});
  const haze = Object.assign({ trim: () => 1, CHROMA: 1 }, first.haze);
  // The page's settings it goes by, as they stood when this was made (they are constants there).
  const HUE_CEIL = first.HUE_CEIL === undefined ? 320 : first.HUE_CEIL, HAZE_CHROMA = haze.CHROMA, BG_SRC_MAX = first.SRC_MAX || 9e6;
  // The canvas, and the screen and the song as they were last handed over: kept under the names this code has always read.
  let ctx = null, fr = null, viewW = 0, viewH = 0, chorusness = 0, reduceMotion = false;

  const NEBULA_BRIGHTNESS = 0.92;   // ← the master dimmer for the painted sky (the gas is lit; the dark between it is kept dark by the cloud maths, not by this)
  const NEBULA_LIFT = 0.34;         // how much fuller the sky gets at the top of a chorus
  const NEBULA_SWELL = 0.30;        // how much brighter it gets at the top of a kick's swell (backdropKick)
  const NEBULA_OVER = 1.14;         // the bake is this much larger than the screen (room to drift, as the Backdrop)
  const NEBULA_DOWN = 6;            // the cloud is computed at 1/NEBULA_DOWN of the screen's pixels
  const NEBULA_DUST = [18, 4, 26];  // the dust lanes' own colour: near-black plum, so the lanes cut the gas instead of browning it
  // The stars' colours — white, electric blue, gold, ember — and a halo sprite
  // in each, so a breathing star glows in its own colour.
  const NEBULA_STAR_RGB = [[255,255,255], [150,190,255], [255,220,130], [255,170,100]];
  const nebula = { sky: null, stars: null, bakedFor: '', twinkles: [], lift: 0, liftAt: 0, halo: null, halos: null, bakeMs: 0 };
  // Value noise on a 256-wide lattice, quintic-smoothed, wrapping.
  function makeNoise(rand){
    const N = 256, g = new Float32Array(N*N);
    for(let i = 0; i < g.length; i++) g[i] = rand();
    return function(x, y){
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
      const ux = fx*fx*fx*(fx*(fx*6 - 15) + 10), uy = fy*fy*fy*(fy*(fy*6 - 15) + 10);
      const x0 = xi & 255, y0 = yi & 255, x1 = (xi + 1) & 255, y1 = (yi + 1) & 255;
      const a = g[y0*N + x0], b = g[y0*N + x1], c = g[y1*N + x0], d = g[y1*N + x1];
      return a + (b - a)*ux + (c - a)*uy + (a - b - c + d)*ux*uy;
    };
  }
  function fbm(noise, x, y, oct){
    let v = 0, amp = 0.5, sum = 0;
    for(let o = 0; o < oct; o++){ v += amp*noise(x, y); sum += amp; x = x*2.03 + 17.1; y = y*2.01 + 9.7; amp *= 0.5; }
    return v/sum;
  }
  // The soft white glow a breathing star borrows.
  (function(){
    const c = doc.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    nebula.halo = c;
  })();
  // The sky and its stars, for this screen and this seed. Made once; made again
  // for a new song, a new choice of the style, or a settled change of size.
  function nebulaBake(){
    const sc = fr.full;   // the ceiling, as the Backdrop's bake: a governed step never re-bakes
    let bw = Math.round(viewW*sc*NEBULA_OVER), bh = Math.round(viewH*sc*NEBULA_OVER);
    const k = Math.min(1, Math.sqrt(BG_SRC_MAX/(bw*bh)));
    bw = Math.max(2, Math.round(bw*k)); bh = Math.max(2, Math.round(bh*k));
    const tag = bw + 'x' + bh + '@' + seedOf();
    used();   // (a word to the page: the sky's pictures are in use)
    if(nebula.sky && (nebula.bakedFor === tag || performance.now() - fr.resizedAt < 300)) return nebula.sky;
    const t0 = performance.now();
    const rand = mulberry32(Math.floor(seedOf()*1e9));
    const noise = makeNoise(rand), noise2 = makeNoise(rand);
    // The composition: the pale bright cloud sits in a top corner, the cool
    // violet-blue side opposite it.
    const warmU = 0.55 + rand()*0.4, warmV = 0.05 + rand()*0.35;
    const coolU = 1 - warmU, coolV = 1 - warmV;
    const aspect = bw/bh;
    // 1. the cloud and the dust, per pixel, small
    const lw = Math.max(2, Math.round(bw/NEBULA_DOWN)), lh = Math.max(2, Math.round(bh/NEBULA_DOWN));
    const low = doc.createElement('canvas'); low.width = lw; low.height = lh;
    const lc = low.getContext('2d'), img = lc.createImageData(lw, lh), px = img.data;
    const F = 3.2;   // cells of the lowest octave across the width
    let p = 0;
    for(let j = 0; j < lh; j++){
      const v = j/lh, y = v*F/aspect;
      for(let i = 0; i < lw; i++, p += 4){
        const u = i/lw, x = u*F;
        // a gentle warp, then the large soft structure and a light mottling on it
        const w1 = fbm(noise, x*0.8 + 3.1, y*0.8 + 7.7, 2) - 0.5, w2 = fbm(noise, x*0.8 + 11.3, y*0.8 + 2.9, 2) - 0.5;
        const big = fbm(noise, x*0.9 + 1.5*w1, y*0.9 + 1.5*w2, 3);
        const fine = fbm(noise, x*3.0 + 2.2*w1 + 40, y*3.0 + 2.2*w2 + 40, 4);
        const cloud = clamp01(clamp01((big - 0.33)/0.38)*0.9 + (fine - 0.5)*0.36);   // a steeper rise than it had: more dark sky between the gas, and the gas fuller
        const warm = clamp01(1 - Math.hypot(u - warmU, v - warmV)/0.75);
        const cool = clamp01(1 - Math.hypot(u - coolU, v - coolV)/0.8);
        const glow = warm*warm;
        // A near-black floor; the gas at full chroma, lit. The hue walks across
        // the frame: electric blue on the cool side, through indigo and violet,
        // to hot magenta and pink at the glowing corner (paler there, the pale
        // corner of the reference), with the fine mottling pushing each
        // filament a little bluer or pinker than its neighbours.
        const L = 0.05 + 0.37*cloud + glow*(0.07 + 0.26*cloud) - 0.02*cool;
        const H = Math.min(HUE_CEIL, 276 + 38*cloud*(1 - 0.8*cool) + 24*glow - 62*cool + 24*(fine - 0.5));   // the glowing corner reached 350, a red-pink; it stops at orchid now
        const S = (1 - 0.42*glow*cloud)*HAZE_CHROMA;   // the gas a step under the cords' chroma (see the haze budget)
        // the dust: thin ridges of a second field, where a slow mask allows,
        // heavier on the cool side, soft-edged
        const ridge = 1 - Math.abs(2*fbm(noise2, x*2.2 + 2.5*w1 + 9, y*2.2 + 2.5*w2 + 4, 4) - 1);
        const mask = clamp01(sstep(0.48, 0.70, fbm(noise2, x*0.5 + 31, y*0.5 + 7, 2))*(0.55 + 0.45*cool));
        const dust = sstep(0.80, 0.95, ridge)*mask*0.9;
        const [r, g, b] = hslToRgb(H, clamp01(S), clamp01(L));
        px[p]     = (r*NEBULA_BRIGHTNESS)*(1 - dust) + NEBULA_DUST[0]*dust;
        px[p + 1] = (g*NEBULA_BRIGHTNESS)*(1 - dust) + NEBULA_DUST[1]*dust;
        px[p + 2] = (b*NEBULA_BRIGHTNESS)*(1 - dust) + NEBULA_DUST[2]*dust;
        px[p + 3] = 255;
      }
    }
    lc.putImageData(img, 0, 0);
    // 2. up to the screen's pixels in two steps (one big step shows its lattice)
    const mid = doc.createElement('canvas'); mid.width = Math.round(lw*2.5); mid.height = Math.round(lh*2.5);
    mid.getContext('2d').drawImage(low, 0, 0, mid.width, mid.height);
    const sky = nebula.sky || doc.createElement('canvas'); sky.width = bw; sky.height = bh;
    sky.getContext('2d').drawImage(mid, 0, 0, bw, bh);
    low.width = low.height = mid.width = mid.height = 0;   // the two working copies, given back now rather than whenever the browser gets round to it
    // 3. the stars, crisp, on their own layer
    const stars = nebula.stars || doc.createElement('canvas'); stars.width = bw; stars.height = bh;
    const stc = stars.getContext('2d');
    const Sx = sc*k, area = (bw*bh)/(Sx*Sx);   // points per pixel of the bake; the bake's area in points
    const tiny = Math.round(area/900), mids = Math.round(area/30000), brights = 7 + Math.floor(rand()*4);
    const starKind = ()=>{ const t = rand(); return t < 0.45 ? 0 : t < 0.75 ? 1 : t < 0.9 ? 2 : 3; };   // an index into NEBULA_STAR_RGB
    const starColour = ()=> NEBULA_STAR_RGB[starKind()];
    if(!nebula.halos) nebula.halos = NEBULA_STAR_RGB.map(c => tintSprite(null, nebula.halo, c[0], c[1], c[2]));   // once, for the breathing
    const dot = (x, y, rad, rgb, a)=>{ stc.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(2)})`; stc.beginPath(); stc.arc(x, y, rad, 0, Math.PI*2); stc.fill(); };
    const halo = (x, y, rad, rgb, a)=>{
      const g = stc.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`); g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      stc.fillStyle = g; stc.beginPath(); stc.arc(x, y, rad, 0, Math.PI*2); stc.fill();
    };
    stc.globalCompositeOperation = 'lighter';
    for(let i = 0; i < tiny; i++) dot(rand()*bw, rand()*bh, (0.35 + rand()*0.5)*Sx, starColour(), 0.3 + rand()*0.6);
    // a dense faint cluster, low in the frame
    const cu = rand()*bw, cv = bh*(0.55 + rand()*0.4), cr = (40 + rand()*30)*Sx;
    for(let i = 0; i < 90; i++){ const ang = rand()*Math.PI*2, d = Math.pow(rand(), 0.7)*cr; dot(cu + Math.cos(ang)*d, cv + Math.sin(ang)*d*0.8, (0.5 + rand()*0.9)*Sx, [255,250,240], 0.3 + rand()*0.6); }
    // the middle-sized ones, a core in a wide halo of its own colour — these breathe
    nebula.twinkles = [];
    for(let i = 0; i < mids; i++){
      const x = rand()*bw, y = rand()*bh, kind = starKind(), rgb = NEBULA_STAR_RGB[kind], core = (0.9 + rand()*0.8)*Sx;
      halo(x, y, core*7, rgb, 0.6); dot(x, y, core, rgb, 1);
      nebula.twinkles.push({ x, y, r: core*5, speed: 0.4 + rand()*0.9, ph: rand()*Math.PI*2, halo: nebula.halos[kind] });
    }
    // the bright ones, with spikes: a few in a loose group, the rest anywhere.
    // Blue-white or gold, a wide halo in that colour, a white core.
    const gx = bw*(0.15 + rand()*0.5), gy = bh*(0.25 + rand()*0.4);
    for(let i = 0; i < brights; i++){
      const grouped = i < 4;
      const x = grouped ? gx + (rand() - 0.5)*bw*0.22 : rand()*bw, y = grouped ? gy + (rand() - 0.5)*bh*0.3 : rand()*bh;
      const kind = rand() < 0.7 ? 1 : 2, rgb = NEBULA_STAR_RGB[kind], core = (1.8 + rand()*2.2)*Sx;
      halo(x, y, core*10, rgb, 0.7); halo(x, y, core*2.4, [255,255,255], 0.95);
      const len = core*(12 + rand()*16);
      const spike = (dx, dy, l, w, a)=>{
        const g = stc.createLinearGradient(x, y, x + dx*l, y + dy*l);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`); g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
        stc.strokeStyle = g; stc.lineWidth = w; stc.beginPath(); stc.moveTo(x, y); stc.lineTo(x + dx*l, y + dy*l); stc.stroke();
      };
      for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) spike(dx, dy, len, 1.2*Sx, 0.9);
      for(const [dx, dy] of [[0.707,0.707],[-0.707,0.707],[0.707,-0.707],[-0.707,-0.707]]) spike(dx, dy, len*0.5, 0.9*Sx, 0.4);
      nebula.twinkles.push({ x, y, r: core*6, speed: 0.25 + rand()*0.5, ph: rand()*Math.PI*2, halo: nebula.halos[kind] });
    }
    nebula.sky = sky; nebula.stars = stars; nebula.bakedFor = tag;
    nebula.bakeMs = performance.now() - t0;
    return sky;
  }
  // The frame's wipe for the Nebula: the sky and its stars at the wipe's alpha
  // (trails fade into them as they faded into the dark), a chorus's lift and a
  // kick's swell added on top ('lighter', in one draw, settling at exactly
  // +NEBULA_LIFT and +NEBULA_SWELL like the Backdrop's), and a few stars
  // breathing, each in its own colour.
  function paintNebula(alpha){
    const sky = nebulaBake(), stars = nebula.stars;
    const now = performance.now();
    const [sx, sy, sw, sh] = backdropWindow(sky, now);
    const [tx, ty] = backdropWindow(stars, now, 1.3);   // the stars are behind the gas: they shift a little more
    ctx.globalAlpha = alpha;
    ctx.drawImage(sky, sx, sy, sw, sh, 0, 0, viewW, viewH);
    ctx.drawImage(stars, tx, ty, sw, sh, 0, 0, viewW, viewH);
    fxTintNebula(alpha, sky, sx, sy, sw, sh);   // the gas as the mood effects have it: brighter, hazier, or amber and rose
    const dt = Math.min(0.1, (now - (nebula.liftAt || now))/1000);
    nebula.liftAt = now;
    nebula.lift += (sstep(0.45, 0.78, chorusness) - nebula.lift)*Math.min(1, dt/2.5);   // ~2.5 s to cross, never a snap
    ctx.globalCompositeOperation = 'lighter';
    const add = (nebula.lift*NEBULA_LIFT + swell()*NEBULA_SWELL)*haze.trim();   // within the haze budget
    if(add > 0.01){
      ctx.globalAlpha = alpha*add;
      ctx.drawImage(sky, sx, sy, sw, sh, 0, 0, viewW, viewH);
    }
    if(!reduceMotion){
      const t = now/1000, kx = viewW/sw, ky = viewH/sh;
      for(const st of nebula.twinkles){
        const x = (st.x - tx)*kx, y = (st.y - ty)*ky, r = st.r*kx;   // on the stars' own window
        if(x < -r || y < -r || x > viewW + r || y > viewH + r) continue;
        ctx.globalAlpha = alpha*0.45*(0.5 + 0.5*Math.sin(t*st.speed*Math.PI*2 + st.ph));
        ctx.drawImage(st.halo || nebula.halo, x - r, y - r, 2*r, 2*r);
      }
    }
    return true;
  }

  return {
    paint(c, alpha, v){ ctx = c; fr = v; viewW = v.w; viewH = v.h; chorusness = v.chorus; reduceMotion = v.reduce; const done = paintNebula(alpha); fr = null; return done; },
    free(gone){ gone(nebula.sky); gone(nebula.stars); nebula.sky = nebula.stars = null; nebula.bakedFor = ''; },   // (null, not an empty canvas: the bake's own "is there one" must say no)
    lift(){ return nebula.lift; }, LIFT: NEBULA_LIFT, SWELL: NEBULA_SWELL,
    state(){ return { baked: !!nebula.sky, bakedFor: nebula.bakedFor, twinkles: nebula.twinkles.length, lift: nebula.lift, bakeMs: nebula.bakeMs, halos: nebula.halos ? nebula.halos.length : 0 }; },
    inside(){ return { nebula, NEBULA: { BRIGHTNESS: NEBULA_BRIGHTNESS, LIFT: NEBULA_LIFT, SWELL: NEBULA_SWELL, OVER: NEBULA_OVER, DOWN: NEBULA_DOWN, DUST: NEBULA_DUST, STAR_RGB: NEBULA_STAR_RGB } }; },   // (for a check: read, not changed)
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.NebulaSky = api;
})(typeof window !== 'undefined' ? window : globalThis);
