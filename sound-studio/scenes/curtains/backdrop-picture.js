// The Backdrop's picture: what hangs behind the cords of the second kind of
// Curtains. A local picture (a NASA sky, say) sits behind the cords, covering
// the screen the way object-fit: cover would, darkened by two fifths so the
// streaks and the words stay readable. It is never quite still: a very slow
// drift and zoom (a few pixels a second), and a brief lift of brightness on a
// strong bass hit — the picture answers the kick; the cords still don't. The
// Curtains' colour story leans a little toward the picture's own colour, the
// way it leans toward a cover.
//
// This file is the picture itself: how it is baked to the screen (hazed when
// it is small, between wings when it is narrow, graded, darkened), where it
// sits each frame, and what a kick and a chorus do to it. It reads nothing of
// the page's. Choosing a picture and keeping it (the picker, the database, the
// BACKDROP slider, the Haze switch, the corner credit) are the page's. The
// page makes one as it opens (BackdropPicture.create(document, tools, first))
// and asks it for the picture as the frame is wiped. `first` is what it asks
// of the page while it runs:
//   view()                     the screen and the song as they stand now: { w, h, full, resizedAt, chorus, reduce } (the frame's
//                              own names for them). Asked each time the picture is: the wipe, a kick and a picture arriving
//                              all come outside a frame, so the frame itself would be the last one's
//   level()                    the BACKDROP slider, 40 to 100: how much of the picture's light is let through
//   hazeOn()                   the Haze switch beside the picker
//   onScreen()                 the Backdrop is the style on screen, with a picture in
//   skyOnScreen()              ...or the Nebula is: both skies take a kick's swell
//   colourOf(src)              the words' colour over a picture, { hue, sat } or null (read once, as the picture arrives)
//   hues(src)                  a promise of the picture's vivid hues, the strongest first (read the way a cover's are)
//   leanFor(hue)               how far, in degrees, the Curtains' colour story leans toward that hue
//   used()                     a word to the page that the bake is in use (it gives it back when it is left)
//   SRC_MAX                    the most pixels a picture of the room's may be
// Of the page's tools it uses clamp01, sstep, parX and parY. What it gives back:
//   use(key, name, src, credit)   a picture taken up: src is a canvas of it. Read once here: its size against the screen,
//                              its brightness, its colour
//   forget()                   no picture any more
//   has(), key(), name(), credit()   whether one is in, and which
//   small(), haze(), wings()   how the one that is in is shown on this screen (the picker says so in words)
//   colour()                   the words' colour over it
//   rehaze()                   the Haze switch was pressed: how hazy the picture in is, anew
//   bake()                     the picture baked to the screen (a canvas), or null with none in
//   window(pic, now, depth)    the part of a bake on screen now, [sx, sy, sw, sh]: the slow drift, and the room's depth against
//                              the pointer (the Nebula's sky sits by it too)
//   paint(ctx, alpha)          the picture as the frame's wipe, at the wipe's own strength. Says true when it has painted
//                              (the wipe then lays no dark of its own)
//   kick(hit)                  a strong kick lifts the sky's light (the Nebula's too)
//   step(dt)                   each frame, in seconds: the swell's rise and fall, a chorus's lift, the lean, how bright the
//                              picture on screen is
//   swell(), light(), on(), lean()   a kick's swell; how bright the picture on screen is; that one is on screen (each 0 to 1,
//                              eased); the colour story's lean, in degrees
//   free(gone)                 the bake given back; it is made again, the same, when next asked for
//   state(), inside()          what it holds, for a check
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  // The page's small tools, under the names this code has always called them by.
  const clamp01 = tools.clamp01, sstep = tools.sstep, parX = tools.parX, parY = tools.parY;
  // What it asks of the page while it runs (each read when it is wanted).
  const view = first.view || (() => ({ w: 1, h: 1, full: 1, resizedAt: 0, chorus: 0, reduce: false }));
  const level = first.level || (() => 100), hazeOn = first.hazeOn || (() => true), used = first.used || (() => {});
  const backdropOnScreen = first.onScreen || (() => false), skyOnScreen = first.skyOnScreen || (() => false);
  const pictureColour = first.colourOf || (() => null), coverHues = first.hues || (() => Promise.resolve([])), leanFor = first.leanFor || (() => 0);
  // The page's setting it goes by, as it stood when this was made (it is a constant there).
  const BG_SRC_MAX = first.SRC_MAX || 9e6;
  // The canvas, and the screen and the song as they stand: kept under the names this code has always read, and read
  // afresh (look) each time the page asks for anything.
  let ctx = null, viewW = 0, viewH = 0, fullScale = 1, resizedAt = 0, chorusness = 0, reduceMotion = false;
  function look(){ const v = view(); viewW = v.w; viewH = v.h; fullScale = v.full; resizedAt = v.resizedAt; chorusness = v.chorus; reduceMotion = v.reduce; }

  const BG_DARK = 0.26;              // the black laid over the picture (less than it was: the contrast pass below darkens the mids itself)
  // The picture's colour made to sing, once, at the bake: laid over itself as
  // an 'overlay' (deeper shadows, brighter lights — contrast, the way a photo
  // is graded), then its chroma pushed toward full with a 'saturation' blend
  // (a grey stays grey; anything with a hue goes all the way to it). The frame
  // pays nothing for either.
  const BG_CONTRAST = 0.55;          // how much of the overlay pass
  const BG_CHROMA = 0.35;            // how far the chroma is pushed toward full (a photo at full chroma goes garish; this is rich)
  const BG_OVER = 1.14;              // the bake is this much larger than the screen, so zooming in never upsamples it
  const BG_ZOOM_MIN = 1.06, BG_ZOOM_MAX = 1.12;   // the minimum leaves the bake room for the pan and the parallax together (backdropWindow)
  const BG_ZOOM_S = 70, BG_PAN_X_S = 90, BG_PAN_Y_S = 110;   // seconds per full breath of each movement
  const BG_SWELL = 0.22;             // how much brighter the picture gets at the top of a swell (a kick you can see)
  const BG_LIFT = 0.15;              // how much fuller the picture gets at the top of a chorus (the Nebula has its own, NEBULA_LIFT)
  const BG_SWELL_UP = 0.06, BG_SWELL_DOWN = 0.5;   // seconds up, and seconds for the fall back
  // The dreamy haze: a picture that has to be blown up a lot to fill the screen
  // is blurred on purpose, so it reads as a soft backdrop chosen to be soft
  // rather than a small photo stretched. Nothing below BG_HAZE_FROM times the
  // screen; the full haze from BG_HAZE_FULL times. A 1920-wide picture on a
  // laptop is untouched; a 480p one is all haze.
  const BG_HAZE_FROM = 2.0, BG_HAZE_FULL = 4.0;
  const BG_HAZE_MAX = 0.75;          // even at full haze a quarter of the sharp picture stays under it, so its shapes still read
  const BG_HAZE_SHRINK = 28;         // the hazed copy is blurred over about this many of the bake's pixels
  // Wings: a picture much narrower than the screen (a phone photo on a wide
  // window) is shown whole, by height, in the middle, between soft wings — a
  // haze of the picture itself, a little darker — instead of a band across its
  // middle blown up to fill the width. A narrow window never gets wings, so it
  // looks as it always did.
  const BG_WINGS_BELOW = 0.8;        // wings when the picture's width-to-height is under this share of the screen's
  const BG_WINGS_DARK = 0.3;         // the wings darker still, so the picture reads as the picture
  const BG_WINGS_FADE = 0.06;        // the picture's edges melt into the wings over this share of its width
  let backdropLean = 0;              // degrees the Curtains' colour story leans toward the picture, eased
  // A bright picture: its mean brightness is read once when it's chosen
  // (pictureLuma), and from BG_BRIGHT_FROM to BG_BRIGHT_FULL it counts as 0..1
  // bright. A bright one is baked darker with a vignette, and while it's on
  // screen the cords are fewer and thinner and the words wear a heavier halo —
  // all through bgLight, eased, so a switch of picture or room never snaps.
  const BG_BRIGHT_FROM = 0.30, BG_BRIGHT_FULL = 0.60;
  const BG_BRIGHT_DARK = 0.30;       // the extra black over a fully bright picture, on top of BG_DARK
  const BG_BRIGHT_VIGNETTE = 0.5;    // its edges, darker still
  let bgOn = 0;                      // a picture is on screen, 0..1, eased
  let bgLight = 0;                   // how bright the picture on screen is, 0..1, eased
  function pictureLuma(src){
    const cv = doc.createElement('canvas'); cv.width = cv.height = 32;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(src, 0, 0, 32, 32);
    const px = c.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    for(let i = 0; i < px.length; i += 4) sum += 0.2126*px[i] + 0.7152*px[i+1] + 0.0722*px[i+2];
    return sum/(px.length/4)/255;
  }
  const backdrop = { key: '', name: '', credit: '', src: null, baked: null, bakedFor: '', leanTarget: 0, swell: 0, swellTarget: 0, lift: 0, small: false, haze: 0, wings: false, luma: 0, lightness: 0, colour: null };
  // The bake's size: BG_OVER times the screen, in the canvas's own pixels,
  // within the pixel budget.
  function backdropBakeSize(){
    const sc = fullScale;   // the ceiling (a governed step down never re-bakes), or a take's own scale
    let bw = Math.round(viewW*sc*BG_OVER), bh = Math.round(viewH*sc*BG_OVER);
    const k = Math.min(1, Math.sqrt(BG_SRC_MAX/(bw*bh)));
    return [Math.max(1, Math.round(bw*k)), Math.max(1, Math.round(bh*k))];
  }
  // How a picture is laid in a bake of this size: between wings or covering
  // it, and how many times it is blown up either way.
  function backdropLayout(src, bw, bh){
    const wings = src.width/src.height < (bw/bh)*BG_WINGS_BELOW;
    return { wings, up: wings ? bh/src.height : Math.max(bw/src.width, bh/src.height) };
  }
  // How much haze a picture gets at this size: 0 below BG_HAZE_FROM times
  // blown up, BG_HAZE_MAX from BG_HAZE_FULL times.
  function backdropHazeFor(src, bw, bh){
    if(!hazeOn()) return 0;
    const { up } = backdropLayout(src, bw, bh);
    return clamp01((up - BG_HAZE_FROM)/(BG_HAZE_FULL - BG_HAZE_FROM))*BG_HAZE_MAX;
  }
  // A strongly blurred copy of a canvas, with no filter (Safari's canvas has
  // none): down by halves to about a BG_HAZE_SHRINKth, then back up by
  // doubles — every step smooths.
  function hazeOf(src, w, h){
    let cur = src, cw = w, ch = h;
    const sizes = [];
    while(cw > w/BG_HAZE_SHRINK && cw > 2){
      const nw = Math.max(1, Math.round(cw/2)), nh = Math.max(1, Math.round(ch/2));
      const cv = doc.createElement('canvas'); cv.width = nw; cv.height = nh;
      cv.getContext('2d').drawImage(cur, 0, 0, nw, nh);
      sizes.push([cw, ch]); cur = cv; cw = nw; ch = nh;
    }
    while(sizes.length){
      const [nw, nh] = sizes.pop();
      const cv = doc.createElement('canvas'); cv.width = nw; cv.height = nh;
      cv.getContext('2d').drawImage(cur, 0, 0, nw, nh);
      cur = cv;
    }
    return cur;
  }
  // The bake: the picture cover-fitted to a frame BG_OVER times the screen (in
  // the canvas's own pixels), hazed if it is small, already darkened. Made
  // again only when the screen's size or scale changes, or the picture does.
  function backdropBake(){
    const src = backdrop.src;
    if(!src) return null;
    used();   // (a word to the page: the bake is in use)
    const [bw, bh] = backdropBakeSize();
    const tag = bw + 'x' + bh + '@' + backdrop.key + (hazeOn() ? '+haze' : '') + '+L' + Math.round(backdrop.lightness*10);
    // While the window is being resized (a drag, or Safari's toolbar coming and
    // going) the old bake stretches to fit; the new one is made once it settles.
    if(backdrop.baked && (backdrop.bakedFor === tag || (backdrop.bakedKey === backdrop.key && performance.now() - resizedAt < 300))) return backdrop.baked;
    const cv = backdrop.baked || doc.createElement('canvas');
    cv.width = bw; cv.height = bh;
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    const sc = Math.max(bw/src.width, bh/src.height);   // cover: the short side fills, the long side is cropped
    const dw = src.width*sc, dh = src.height*sc;
    c.drawImage(src, (bw - dw)/2, (bh - dh)/2, dw, dh);
    const { wings } = backdropLayout(src, bw, bh);
    const haze = backdropHazeFor(src, bw, bh);
    backdrop.haze = haze; backdrop.wings = wings;
    if(wings){
      // the wings: the cover-fit picture, all haze, darker
      c.drawImage(hazeOf(cv, bw, bh), 0, 0, bw, bh);
      c.fillStyle = 'rgba(0,0,0,' + BG_WINGS_DARK + ')'; c.fillRect(0, 0, bw, bh);
      // the picture whole, by height, in the middle, its own haze if it is
      // small even so, its edges melting into the wings
      const pw = Math.max(1, Math.round(src.width*bh/src.height)), px = Math.round((bw - pw)/2);
      const mid = doc.createElement('canvas'); mid.width = pw; mid.height = bh;
      const m = mid.getContext('2d');
      m.imageSmoothingQuality = 'high';
      m.drawImage(src, 0, 0, pw, bh);
      if(haze > 0.01){ const ms = hazeOf(mid, pw, bh); m.globalAlpha = haze; m.drawImage(ms, 0, 0, pw, bh); m.globalAlpha = 1; }
      const fade = Math.min(0.49, BG_WINGS_FADE);
      const g = m.createLinearGradient(0, 0, pw, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(fade, 'rgba(0,0,0,1)'); g.addColorStop(1 - fade, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      m.globalCompositeOperation = 'destination-in'; m.fillStyle = g; m.fillRect(0, 0, pw, bh);
      c.drawImage(mid, px, 0);
    } else if(haze > 0.01){
      const soft = hazeOf(cv, bw, bh);
      c.globalAlpha = haze; c.drawImage(soft, 0, 0, bw, bh); c.globalAlpha = 1;   // sharp below, haze over it, in proportion
    }
    // A bright picture is dimmed further, and its edges darker still, so the
    // cords and the words still stand out on it.
    const L = backdrop.lightness;
    // The grade (see BG_CONTRAST, BG_CHROMA): a canvas may be drawn over
    // itself, and the saturation blend is one fill. Before the dark, so the
    // dark is the last word and nothing is pushed toward white.
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = BG_CONTRAST; c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = 'saturation'; c.globalAlpha = BG_CHROMA; c.fillStyle = 'rgb(255,0,0)'; c.fillRect(0, 0, bw, bh);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = 'rgba(0,0,0,' + (BG_DARK + BG_BRIGHT_DARK*L).toFixed(3) + ')';
    c.fillRect(0, 0, bw, bh);
    if(L > 0.01){
      const g = c.createRadialGradient(bw/2, bh/2, 0, bw/2, bh/2, Math.hypot(bw, bh)/2);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (BG_BRIGHT_VIGNETTE*L).toFixed(3) + ')');
      c.fillStyle = g; c.fillRect(0, 0, bw, bh);
    }
    backdrop.baked = cv; backdrop.bakedFor = tag; backdrop.bakedKey = backdrop.key;
    return cv;
  }
  // Where the picture sits this frame: the part of the bake to show. A slow
  // zoom and a slower drift, all in seconds (so it is the same at 60 and 120
  // Hz) and never a jump; a still picture under reduced motion.
  function backdropWindow(bk, now, depth){
    const t = now/1000, mid = (BG_ZOOM_MIN + BG_ZOOM_MAX)/2, half = (BG_ZOOM_MAX - BG_ZOOM_MIN)/2;
    let z = mid, px = 0, py = 0;
    if(!reduceMotion){
      z = mid + half*Math.sin(t*Math.PI*2/BG_ZOOM_S);
      px = 0.55*Math.sin(t*Math.PI*2/BG_PAN_X_S + 1.3);   // 0.55 of the margin: the rest is the parallax's
      py = 0.55*Math.sin(t*Math.PI*2/BG_PAN_Y_S + 0.4);
    }
    const sw = bk.width/z, sh = bk.height/z;
    // ...and the parallax, in the bake's own pixels, kept inside the bake. The
    // window moves against the pointer so the picture itself moves with it.
    const k = bk.width/viewW, d = depth === undefined ? 1 : depth;
    const sx = Math.max(0, Math.min(bk.width - sw, (bk.width - sw)*(0.5 + 0.5*px) - parX(d)*k));
    const sy = Math.max(0, Math.min(bk.height - sh, (bk.height - sh)*(0.5 + 0.5*py) - parY(d)*k));
    return [sx, sy, sw, sh];
  }
  // The frame's wipe, with the picture in place of the dark: laid at the same
  // alpha, so the cords' trails fade into it exactly as they faded into black.
  // A kick's swell and a chorus's lift add some of the picture on top
  // ('lighter', in one draw — the picture added to itself gets brighter in its
  // own colours, never whiter): with the wipe pulling back each frame that
  // settles at exactly +BG_SWELL and +BG_LIFT of it, never more (less with the
  // BACKDROP slider down: the lift is the picture's, so it dims with it).
  function paintBackdrop(alpha){
    const bk = backdropBake();
    if(!bk) return false;
    const [sx, sy, sw, sh] = backdropWindow(bk, performance.now());
    const lvl = level()/100;
    ctx.globalAlpha = alpha;
    if(lvl < 0.995){
      // The BACKDROP slider: the wipe is black at its own alpha, and the picture
      // is added back at that alpha times the slider. That settles at exactly
      // the slider's share of the picture, and the cords' trails fade as before.
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha*lvl;
      ctx.drawImage(bk, sx, sy, sw, sh, 0, 0, viewW, viewH);
      ctx.globalCompositeOperation = 'source-over';
    } else ctx.drawImage(bk, sx, sy, sw, sh, 0, 0, viewW, viewH);
    const add = (backdrop.swell*BG_SWELL + backdrop.lift*BG_LIFT)*lvl;
    if(add > 0.01){
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha*add;
      ctx.drawImage(bk, sx, sy, sw, sh, 0, 0, viewW, viewH);
    }
    return true;
  }
  // A strong kick lifts the sky's light for half a second. Below a ratio
  // of 2.3 (the detector itself fires from ~1.9) nothing happens.
  function backdropKick(hit){
    if(!skyOnScreen() || reduceMotion) return;
    const strength = clamp01((hit.ratio - 2.3)/1.3);
    if(strength > backdrop.swellTarget) backdrop.swellTarget = strength;
  }
  // Per frame: the swell's rise and fall, the chorus's lift, and the colour
  // lean, in seconds.
  function backdropStep(dt){
    backdrop.swell += (backdrop.swellTarget - backdrop.swell)*Math.min(1, dt/BG_SWELL_UP);
    backdrop.swellTarget *= Math.exp(-dt/BG_SWELL_DOWN);
    backdrop.lift += (sstep(0.45, 0.78, chorusness) - backdrop.lift)*Math.min(1, dt/2.5);   // ~2.5 s to cross, never a snap (the Nebula's own lift keeps the same pace)
    const want = backdropOnScreen() ? backdrop.leanTarget : 0;
    backdropLean += (want - backdropLean)*Math.min(1, dt/1.5);
    bgLight += ((backdropOnScreen() ? backdrop.lightness : 0) - bgLight)*Math.min(1, dt/1.0);
    bgOn += ((backdropOnScreen() ? 1 : 0) - bgOn)*Math.min(1, dt/1.0);
  }
  function backdropUse(key, name, src, credit){
    backdrop.key = key; backdrop.name = name; backdrop.src = src; backdrop.bakedFor = '';
    backdrop.credit = credit || '';
    const sc = fullScale, W = Math.round(viewW*sc), H = Math.round(viewH*sc), [bw, bh] = backdropBakeSize();
    backdrop.small = src.width < W || src.height < H;
    backdrop.haze = backdropHazeFor(src, bw, bh);
    backdrop.wings = backdropLayout(src, bw, bh).wings;
    backdrop.luma = pictureLuma(src);
    backdrop.colour = pictureColour(src);   // the words' colour over this picture, read once here
    backdrop.lightness = clamp01((backdrop.luma - BG_BRIGHT_FROM)/(BG_BRIGHT_FULL - BG_BRIGHT_FROM));
    if(backdrop.small) console.info('Sound Studio: "' + name + '" is ' + src.width + '×' + src.height + ', smaller than this screen\'s ' + W + '×' + H
                                     + (backdrop.haze > 0.01 ? ' — shown as a soft haze (' + Math.round(backdrop.haze*100) + '%); a larger copy would show as itself.' : ' — it will look a little soft here; a larger copy would be sharper.'));
    backdrop.leanTarget = 0;
    // Its strongest vivid colour, read the way a cover's is (from the kept copy,
    // so the file isn't decoded twice), leaning the cords toward it.
    coverHues(src).then(h => { if(backdrop.key === key && h.length) backdrop.leanTarget = leanFor(h[0]); }).catch(()=>{});
  }

  return {
    use(key, name, src, credit){ look(); backdropUse(key, name, src, credit); },
    forget(){ backdrop.key = backdrop.name = backdrop.credit = backdrop.bakedFor = ''; backdrop.src = backdrop.baked = null; backdrop.leanTarget = 0; backdrop.luma = backdrop.lightness = 0; },
    has(){ return !!backdrop.src; }, key(){ return backdrop.key; }, name(){ return backdrop.name; }, credit(){ return backdrop.credit; },
    small(){ return backdrop.small; }, haze(){ return backdrop.haze; }, wings(){ return backdrop.wings; }, colour(){ return backdrop.colour; },
    rehaze(){ look(); if(backdrop.src){ const [bw, bh] = backdropBakeSize(); backdrop.haze = backdropHazeFor(backdrop.src, bw, bh); } },
    bake(){ look(); return backdropBake(); },
    window(pic, now, depth){ look(); return backdropWindow(pic, now, depth); },
    paint(c, alpha){ ctx = c; look(); return paintBackdrop(alpha); },
    kick(hit){ look(); backdropKick(hit); },
    step(dt){ look(); backdropStep(dt); },
    swell(){ return backdrop.swell; }, light(){ return bgLight; }, on(){ return bgOn; }, lean(){ return backdropLean; },
    free(gone){ gone(backdrop.baked); backdrop.baked = null; backdrop.bakedFor = ''; },   // (null, not an empty canvas: the bake's own "is there one" must say no)
    state(){ return { has: !!backdrop.src, key: backdrop.key, name: backdrop.name, credit: backdrop.credit, baked: !!backdrop.baked, bakedFor: backdrop.bakedFor, small: backdrop.small, haze: backdrop.haze, wings: backdrop.wings,
                      luma: backdrop.luma, lightness: backdrop.lightness, leanTarget: backdrop.leanTarget, swell: backdrop.swell, swellTarget: backdrop.swellTarget, lift: backdrop.lift, lean: backdropLean, light: bgLight, on: bgOn }; },
    inside(){ return { backdrop, BG: { DARK: BG_DARK, CONTRAST: BG_CONTRAST, CHROMA: BG_CHROMA, OVER: BG_OVER, ZOOM_MIN: BG_ZOOM_MIN, ZOOM_MAX: BG_ZOOM_MAX, ZOOM_S: BG_ZOOM_S, PAN_X_S: BG_PAN_X_S, PAN_Y_S: BG_PAN_Y_S, SRC_MAX: BG_SRC_MAX,
                                       SWELL: BG_SWELL, LIFT: BG_LIFT, SWELL_UP: BG_SWELL_UP, SWELL_DOWN: BG_SWELL_DOWN, HAZE_FROM: BG_HAZE_FROM, HAZE_FULL: BG_HAZE_FULL, HAZE_MAX: BG_HAZE_MAX, HAZE_SHRINK: BG_HAZE_SHRINK,
                                       WINGS_BELOW: BG_WINGS_BELOW, WINGS_DARK: BG_WINGS_DARK, WINGS_FADE: BG_WINGS_FADE, BRIGHT_FROM: BG_BRIGHT_FROM, BRIGHT_FULL: BG_BRIGHT_FULL, BRIGHT_DARK: BG_BRIGHT_DARK, BRIGHT_VIGNETTE: BG_BRIGHT_VIGNETTE } }; },   // (for a check: read, not changed)
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.BackdropPicture = api;
})(typeof window !== 'undefined' ? window : globalThis);
