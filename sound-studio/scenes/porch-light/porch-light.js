// Porch Light 🏡 — a Visual Style of Sound Studio.
// Two painted nights, one at a time (Scene, under the styles, remembers which):
//   🏡 the porch: the Milky Way over a meadow, a bare tree, a lit porch, and a pond that holds the sky;
//   🍄 Peaceful Life: a cottage under glowing mushrooms, a violet Moon, a waterfall into a pool.
// Each picture (static/scenes/porch-light.jpg, static/scenes/peaceful-life.jpg) is cut once, by
// tools/porch_light_image.py, into what is left behind and the things that stand in it (the porch's
// house, tree and front reeds; Peaceful Life's moon, its cliff with the falls and the pool, the cottage
// with its mushrooms, the butterflies and the heather), each with its depth, and packed as data URLs into porch-light-image.js and
// peaceful-life-image.js, so the page can draw them, and the Song postcard keep a frame of them, when
// opened from a file. A scene's file is read the first time that scene is shown.
// The picture is drawn cover-fit. On a wide screen it is centred; on a phone held upright the crop
// slides to the porch (or the cottage), or it would be off the edge, and the words rise above the roof
// (lyricsKeepAbove).
// DEPTH (its switch, under the styles, on at first): a slow camera drift, and each part slides by how
// near it is. The porch's ground is drawn in thin horizontal slices, a shear (the sky hardly moves, the
// horizon and the meadow more, the water less than the bank, the bottom most; the water's edge is the one
// line where two things slide past each other, as a bank does over water), and its house, tree and reeds
// stand on it whole, each moving as the ground at its foot does: so nothing bends. The tree sways a hair
// from its foot and the reeds from theirs. Peaceful Life's layers move whole, each at its own depth, the
// sky still, with a slow rise and fall too. Over the porch: two slow bands of mist on the pond, a few
// faint out-of-focus lights in front, and fireflies at three depths.
// LIFE (always), the porch: the voice flickers the porch light and its reflection (settled, never faster
// than 3 a second); the bass warms the fireflies; each kick sends one ring over the pond and bends the
// reflection under it; a section landing sends a shooting star, rarely, and lifts the sky and the porch a
// little; the brightest stars twinkle slowly with the treble; smoke rises from the chimney; three moths
// circle the light; the grass sways; the water shimmers.
// Peaceful Life: the falls run down into the pool, with a few bright drops, rings spreading from their
// foot and mist rising off it; the Moon's glow breathes; the small mushrooms glow with the bass and swell
// a little on each kick; five butterflies fly small loops; the cottage's windows warm with the voice; a
// few warm fireflies drift; and, as on the porch, the stars, the kick's rings, the shooting star and the
// chorus.
// With Reduce Motion it is the still picture: no drift, the lights steady, nothing moving.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (PorchLight.create(document, tools, first)) the first time the
// style is chosen, and each frame hands it the canvas and the frame as every
// scene is given it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h       the screen
//   reduce     Reduce Motion: the still picture
//   voice, bass, treble, chorus   what the small lives answer to
//   playing    a song is playing, or the microphone is on
//   surgeAt    when a big section last landed (a shooting star, rarely)
// `first` is how it starts: { depth, scene, files } — the Depth switch, the
// Scene ('porch' or 'peaceful'), and where each scene's picture is
// ({ porch: [file, name], peaceful: [file, name] }: the page keeps the list
// of the studio's files, and the two switches with what they remember).
// Of the page's tools (lent as it is made) it uses clamp01, loadOnce (a
// picture's file, read once, by the page's own version), note (a line to the
// person, if a picture cannot be had), wordsAbove (the lyrics keep above a
// line: on a phone, the roof) and FRAME_MS (a frame's length on this screen).
// What it gives back:
//   frame(ctx, now, f)   reads its picture if it has none yet (dark meanwhile), steps the small lives once and paints
//   kick(hit, beatMs, reduce)   a kick lets one ring spread over the water (none under Reduce Motion, none while hidden)
//   leave()              its cached frames are let go
//   depth(on)            the Depth switch
//   scene(name)          the other picture: the cached frames are let go, and it is read on the next frame
//   state()              what it holds, for a check
(function(root){
'use strict';

const PORCH = {
  AT: [0.848, 0.533],                 // ← the porch light's place in the picture (across, down: 0 to 1)
  REFLECT_AT: [0.835, 0.78],          // ← and its reflection's, in the pond
  WIDE_AR: 1.25, TALL_AR: 0.9,        // ← a screen wider than this (width ÷ height) shows the picture centred; narrower than TALL_AR, the crop slides to the porch; between them it eases
  FOCUS_X_TALL: 0.84,                 // ← where the crop is centred, across the picture, on a tall screen
  FOCUS_Y: 0.5, FOCUS_Y_WIDE: 0.56,   // ← and down it (a very wide screen keeps the pond and drops a little of the sky)
  ROOF_V: 0.435, WORDS_MAXW: 1000,    // ← the roof's top in the picture (down: 0 to 1), and a screen narrower than this (CSS px) keeps the words above it
  GLOW: 0.34, REFLECT_GLOW: 0.2,      // ← how bright the porch light's glow is laid over the painted light, and its reflection's (0: none)
  GLOW_R: 0.05,                       // ← how far the glow reaches, against the picture's width
  VOICE_LIFT: 0.06, VOICE_TAU_S: 0.25, IDLE_FLICKER: 0.025,   // ← the voice lifts the light this much (settled over VOICE_TAU_S); and a slow flicker of its own, always
  SPILL_AT: [0.855, 0.588], SPILL_R: 0.07, SPILL_A: 0.2, HAZE_R: 0.13, HAZE_A: 0.07,   // ← the porch's warm light on the ground in front of it, and the faint haze round it (0: none)
  // depth
  DRIFT_AMP: 0.011, DRIFT_S: [45, 27],   // ← the camera drifts this far each way (a share of the screen's width) in two slow swings, this many seconds each
  DEPTH: { SKY: 0.2, HORIZON: 0.6, MEADOW: 0.95, POND: 0.5, FRONT: 1.4 },   // ← how far each part of the ground slides against the drift: the sky, the horizon, the meadow, the water, the bottom edge
  BANDS: [0.42, 0.58, 0.725, 0.9],    // ← where they change, down the picture: the sky ends, the meadow starts, the pond starts, the reeds start
  BAND_ROWS: [8, 6, 10, 4],           // ← slices in each part after the sky (the more, the smoother the shear)
  NEAR: 1.4,                          // ← the most anything slides (the picture is made this much wider for the edges the drift uncovers)
  HOUSE_D: 0.6,                       // ← the house's depth (its cut-out's, in porch-light-image.js): the porch light, its haze and the chimney's smoke go with it
  TREE_FOOT: [0.125, 0.66], TREE_SWAY_DEG: 0.4, TREE_SWAY_S: 9,   // ← the tree sways from its foot (across, down), this many degrees each way, a swing in this long
  REEDS_LEAN: 0.02, REEDS_SWAY_S: 6,  // ← the front reeds lean from their foot, their tops this share of their height each way, a swing in this long
  MIST: [ { v: 0.745, n: 6, w: 0.22, h: 0.05, a: 0.2, speed: 0.006 },     // ← bands of mist on the pond: height, how many puffs, how wide and tall each is (of the picture), brightness, how fast it drifts across (of the picture a second)
          { v: 0.705, n: 5, w: 0.25, h: 0.04, a: 0.12, speed: 0.003 } ],
  MIST_BASS: 0.3,                     // ← how much more the settled bass thickens it
  ORBS: [[0.07, 0.9, 0.032], [0.9, 0.92, 0.04], [0.5, 0.97, 0.03]], ORB_A: 0.07, ORB_SLIDE: 1.8, ORB_S: 11,   // ← a few faint out-of-focus lights in front (across, down, size), how bright, how much more than the reeds they slide, a slow breath in this many seconds
  // life
  FF_DEPTHS: [ { n: 4, r: 0.6, a: 0.55, x: 0.5 },                        // ← fireflies far off: how many, how big a glow, how bright, how much of the drift they take
               { n: 3, r: 1,   a: 0.7,  x: 1 },                          //   in the middle
               { n: 1, r: 2.2, a: 0.4,  x: 1.7 } ],                      //   and one near, big and soft
  FF_AREA: [0.04, 0.96, 0.575, 0.715],   // ← where they live: the grass (across from, to; down from, to)
  FF_SPRITE: 'fly',                   // ← their colour: a green-gold firefly
  FF_DRIFT: [0.018, 0.010], FF_PERIOD_S: [22, 44], FF_BLINK_S: [3.5, 7],   // ← how far each wanders, how slowly, and how slowly each glows and fades
  FF_R: 0.012, FF_BASS: 0.35,         // ← a glow's reach (against the picture's width), and how much more the settled bass lifts it
  MOTHS: 3, MOTH_R: [0.010, 0.026], MOTH_W: [0.6, 1.3], MOTH_A: 0.7,   // ← moths round the porch light: how many, how far from it (against the picture's width), how slowly they go round (radians a second), how bright
  SMOKE: { AT: [0.843, 0.443], EVERY_S: 0.9, LIFE_S: 8, MAX: 10, RISE: 0.12, DRIFT: 0.035, R: [0.005, 0.018], A: 0.24 },   // ← the chimney's smoke: where, a wisp this often, each lives this long, at most this many, rises and drifts this far (of the picture)
  TW_ALPHA: 0.5, TW_S: [5, 12], TW_TREB: 0.6, TW_R: 0.0032,   // ← the brightest stars twinkle: how bright, a swell in this many seconds, how much more the treble lifts them, their size (of the picture's width)
  CHORUS_SKY: 0.07, CHORUS_PORCH: 0.25, CHORUS_TAU_S: 2.2,   // ← in a chorus the sky and the porch light come up this much, over this many seconds
  SKY_V: 0.42,                        // ← how far down the sky goes, for the chorus to lift it
  SHIMMER_PX: 0.9, SHIMMER_S: 6, BEND_PX: 1.8,   // ← the water's slow shimmer (pixels, seconds), and how far a ring bends the reflection under it
  RIPPLE_GAP_S: 0.7, RIPPLE_MAX: 5, RIPPLE_LIFE_S: 3.4,   // ← a ring at most this often (and never twice inside one beat), this many at once, each this long
  RIPPLE_R: 0.06, RIPPLE_SQUASH: 0.2, RIPPLE_ALPHA: 0.5,   // ← a ring's reach (against the picture's width), how flat it lies (the pond is seen at a slant), how bright
  RIPPLE_AREA: [0.1, 0.9, 0.8, 0.95],  // ← where the pond is, for a ring to land (across from, to; down from, to)
  STAR_COOLDOWN_S: 30, STAR_S: 1.4, STAR_LEN: 0.11,   // ← a shooting star at most this rarely, crossing in this long, with a tail this long (against the picture's width)
  STAR_FROM: [0.5, 0.78, 0.05, 0.16], STAR_RUN: [-0.14, 0.05],   // ← where it may start (across from, to; down from, to), and the way it runs (across, down)
  SWAY_BAND: [0.655, 0.725], SWAY_PX: 1.5, SWAY_PERIOD_S: 7,   // ← the grass sways between these heights, up to this many pixels, a swing in this long (0 px: none)
};
// Peaceful Life: what is the porch's, kept (the stars, the rings, the fireflies' pace, the shooting star, the chorus), and its own.
// Places are in its picture (across, down: 0 to 1); sizes against the picture's width.
const PEACEFUL = Object.assign({}, PORCH, {
  FOCUS_X_TALL: 0.2, FOCUS_Y: 0.5, FOCUS_Y_WIDE: 0.5,   // ← on a phone held upright, the crop is on the big mushroom and the cottage
  ROOF_V: 0.13,                       // ← the big mushroom's top: on a phone the words keep above it
  NEAR: 1, BOB: 0.3, BOB_S: 19,       // ← the most a layer slides (the heather), and a slow rise and fall, this share of the drift, a swing in this long
  SKY_V: 0.45,
  FF_AREA: [0.04, 0.62, 0.66, 0.88], FF_SPRITE: 'warm',   // ← its fireflies: on the ground by the cottage and the steps, warm
  RIPPLE_AREA: [0.66, 0.94, 0.87, 0.95], RIPPLE_R: 0.05,  // ← the kick's rings land in the pool
  STAR_FROM: [0.08, 0.3, 0.02, 0.06], STAR_RUN: [0.14, 0.04],   // ← its shooting star crosses the dark over the big mushroom, away from the Moon
  MOON: [0.569, 0.2426, 0.165], MOON_A: [0.08, 0.1], MOON_S: 8,   // ← the Moon's glow: where, how far it reaches; how bright, and how much more at the top of a breath; a breath this long
  FLOW_S: 3.6, FLOW_A: 0.72,          // ← the falls' water comes round in this long (it runs down), and how much of it flows over the still water
  DROPS: 6, DROP_U: [0.825, 0.125], DROP_V: [0.395, 0.426], DROP_A: 0.5,   // ← bright drops falling with it: how many, across (from, spread), down (from, how far), how bright
  FOOT: [0.8775, 0.8564], FOOT_RING_S: 3, FOOT_RING_R: [0.02, 0.11], FOOT_RING_A: 0.16,   // ← where the falls meet the pool: rings spreading from it, one every so often, from this size to this, how bright
  MIST_PUFFS: 5, MIST_A: 0.18, MIST_S: 8,   // ← mist rising off the foot: how many puffs at once, how bright, each rising over this long
  CAPS: [[0.0725, 0.5448, 0.0525, 'capP'], [0.2175, 0.5448, 0.035, 'capT'], [0.4225, 0.6986, 0.0225, 'capK'], [0.33, 0.6276, 0.02, 'capB'], [0.515, 0.7775, 0.0225, 'capT'],
         [0.0275, 0.6473, 0.02, 'capP'], [0.4925, 0.6986, 0.0225, 'capB'], [0.095, 0.6394, 0.0225, 'capT'], [0.2, 0.671, 0.02, 'capB'], [0.1525, 0.7065, 0.015, 'capB'], [0.1175, 0.6158, 0.0125, 'capT']],   // ← the small mushrooms' caps: across, down, size, colour (the first seven on a small screen)
  CAP_A: [0.05, 0.32], CAP_TAU_S: 0.45,   // ← their glow: always, and at a kick (it fades over CAP_TAU_S: a swell, never a flash)
  BUTTERFLIES: [[0.3188, 0.8683, 0.0175, 0], [0.5275, 0.8165, 0.0213, 0.55], [0.47, 0.811, 0.0138, 0.3], [0.245, 0.7223, 0.015, 0.15], [0.4688, 0.7165, 0.0125, 0.8]],   // ← across, down, half their size, where in its loop each is
  BF_LOOP: [0.0175, 0.009], BF_S: 8, BF_WING_S: 0.9,   // ← how wide and tall each loop is, how long one takes, and how long one beat of their wings
  WINDOWS: [[0.3597, 0.5663, 0.03], [0.2535, 0.6627, 0.028], [0.3313, 0.6681, 0.028], [0.1493, 0.712, 0.035]],   // ← the cottage's windows, and the warm light at the big stem's foot: across, down, reach
  WIN_A: 0.14, WIN_VOICE: 0.16,       // ← their glow, and how much more the voice gives it
  ORBS: [],                           // (no out-of-focus lights in front: its own heather is near enough)
});
PEACEFUL.depthOf = (v) => v < 0.55 ? 0 : 0.45 + (v - 0.55)*1.2;   // (what is not a layer: the sky still, the ground nearer as it comes down)

function create(doc, tools, first){
  first = first || {};
  let ctx = null;                                  // the canvas this frame is painted on (handed in with each frame)
  let porchDepthOn = first.depth !== false;        // Depth: on until it is switched off
  let porchScene = first.scene === 'peaceful' ? 'peaceful' : 'porch';   // Scene: the porch until Peaceful Life is chosen
  const PORCH_FILES = first.files || {};           // each scene's picture: [its file, the name it sets]
  const porch = { state: 'idle', scene: '', pics: {}, img: null, iw: 0, ih: 0, objs: [], flow: null, starList: [], src: null, srcKey: '', t: 0, last: 0, voice: 0, bass: 0, treb: 0, chorus: 0, thumpAt: -1e9,
                  slices: [], ff: [], moths: [], stars: [], smoke: [], smokeAt: -1e9, ripples: [], star: null, starAt: -1e9, surgeSeen: 0, kickAt: -1e9, spr: null, told: false };
  function porchLoad(){
    if(porch.state !== 'idle') return;
    const scene = porchScene;
    if(porch.pics[scene]){ porchUse(scene); return; }
    porch.state = 'loading';
    const [file, key] = PORCH_FILES[scene], pic = (url) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = url; });
    tools.loadOnce(file, key)                                  // (asked for by this page's own version, so a new page never runs with an old copy)
      .then(() => { const D = root[key], objs = D.objs || []; return Promise.all([pic(D.url)].concat(objs.map(o => pic(o.url)), D.flow ? [pic(D.flow.tile), pic(D.flow.show)] : [])).then(ims => [D, objs, ims]); })
      .then(([D, objs, ims]) => {
        porch.pics[scene] = { img: ims[0], stars: D.stars || [], flow: D.flow ? { box: D.flow.box, tile: ims[1 + objs.length], show: ims[2 + objs.length], work: null } : null,
                              objs: objs.map((o, i) => ({ name: o.name, depth: o.depth, box: o.box, img: ims[1 + i], copy: null, key: '' })) };
        if(porchScene === scene) porchUse(scene); else porch.state = 'idle';   // (another scene was chosen meanwhile: that one is read next)
      }, () => { porch.state = 'failed'; if(!porch.told){ porch.told = true; tools.note('Porch Light could not load its picture: its file is missing from this copy.'); } });
  }
  function porchUse(scene){
    const S = porch.pics[scene];
    porch.scene = scene; porch.img = S.img; porch.iw = S.img.naturalWidth; porch.ih = S.img.naturalHeight; porch.objs = S.objs; porch.flow = S.flow; porch.starList = S.stars;
    porch.ripples = []; porch.star = null; porch.smoke = [];
    porchSeed(); porch.state = 'ready';
  }
  function porchLeave(){
    if(porch.src && porch.src !== porch.img){ porch.src.width = porch.src.height = 0; } porch.src = null; porch.srcKey = ''; porch.ripples = []; porch.star = null; porch.smoke = [];
    Object.keys(porch.pics).forEach(k => { const S = porch.pics[k]; S.objs.forEach(o => { if(o.copy){ o.copy.width = o.copy.height = 0; o.copy = null; } o.key = ''; }); if(S.flow && S.flow.work){ S.flow.work.width = S.flow.work.height = 0; S.flow.work = null; } });
  }
  // How far a row of the porch's picture slides against the camera, 0 (the sky) to 1.4 (the bottom), a smooth shear but for the water's edge.
  function porchDepth(v){
    const D = PORCH.DEPTH, B = PORCH.BANDS, sm = (x) => x*x*(3 - 2*x);
    if(v <= B[0]) return D.SKY;
    if(v <= B[1]) return D.SKY + (D.HORIZON - D.SKY)*sm((v - B[0])/(B[1] - B[0]));
    if(v <= B[2]) return D.HORIZON + (D.MEADOW - D.HORIZON)*((v - B[1])/(B[2] - B[1]));
    if(v <= B[3]) return D.POND;
    return D.POND + (D.FRONT - D.POND)*sm((v - B[3])/(1 - B[3]));
  }
  // The slices and the small lives' places and paces, made once a scene (each its own, so none moves with another).
  function porchSeed(){
    const P = porch.scene === 'peaceful' ? PEACEFUL : PORCH, r = (a, b) => a + Math.random()*(b - a);
    porch.slices = [];
    if(P === PORCH){                                  // (the porch's ground, as a shear; Peaceful Life's layers move whole)
      porch.slices = [{ v0: 0, v1: P.BANDS[0], vc: P.BANDS[0]/2 }];
      [[P.BANDS[0], P.BANDS[1], P.BAND_ROWS[0]], [P.BANDS[1], P.BANDS[2], P.BAND_ROWS[1]], [P.BANDS[2], P.BANDS[3], P.BAND_ROWS[2]], [P.BANDS[3], 1, P.BAND_ROWS[3]]].forEach(([a, b, n]) => {
        for(let i = 0; i < n; i++){ const v0 = a + (b - a)*i/n, v1 = a + (b - a)*(i + 1)/n; porch.slices.push({ v0, v1, vc: (v0 + v1)/2 }); }
      });
      porch.slices.forEach(sl => { sl.d = porchDepth(sl.vc); });
    }
    porch.ff = [];
    P.FF_DEPTHS.forEach((g, gi) => {
      for(let i = 0; i < g.n; i++){
        porch.ff.push({ g: gi, u: r(P.FF_AREA[0], P.FF_AREA[1]), v: r(P.FF_AREA[2], P.FF_AREA[3]),
                        au: r(0.4, 1)*P.FF_DRIFT[0], av: r(0.4, 1)*P.FF_DRIFT[1],
                        pu: r(P.FF_PERIOD_S[0], P.FF_PERIOD_S[1]), pv: r(P.FF_PERIOD_S[0], P.FF_PERIOD_S[1]),
                        fu: r(0, 6.283), fv: r(0, 6.283), pb: r(P.FF_BLINK_S[0], P.FF_BLINK_S[1]), fb: r(0, 6.283) });
      }
    });
    porch.moths = [];
    for(let i = 0; i < P.MOTHS; i++) porch.moths.push({ ph: r(0, 6.283), w: r(P.MOTH_W[0], P.MOTH_W[1])*(i % 2 ? -1 : 1), r0: r(P.MOTH_R[0], P.MOTH_R[1]), pr: r(0.25, 0.5) });
    porch.stars = porch.starList.map(([u, v, b]) => ({ u, v, b, p: r(P.TW_S[0], P.TW_S[1]), f: r(0, 6.283) }));
    porch.objs.forEach(o => { o.sway = o.name === 'tree' ? 1 : /^reeds/.test(o.name) ? (o.name === 'reedsR' ? 2.1 : 1.3) : 0; });   // (the tree from its foot; each bank of reeds in its own time)
  }
  // Soft round glows, drawn once and stamped (a gradient per light per frame is what this avoids).
  function porchSprite(){
    if(porch.spr) return porch.spr;
    const mk = (rgb, stops) => {
      const c = doc.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(([at, a]) => gr.addColorStop(at, 'rgba(' + rgb + ',' + a + ')'));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return c;
    };
    const glow = [[0, 1], [0.18, 0.55], [0.5, 0.14], [1, 0]], soft = [[0, 1], [0.45, 0.4], [1, 0]], wide = [[0, 1], [0.62, 0.5], [1, 0]];
    return (porch.spr = { warm: mk('255,166,72', glow), fly: mk('232,232,128', glow), star: mk('255,255,255', glow),
                          mist: mk('170,175,235', soft), smoke: mk('206,206,232', soft), orb: mk('236,230,150', [[0, 0.5], [0.7, 0.6], [0.92, 1], [1, 0]]),
                          moon: mk('206,140,255', wide), haze: mk('232,170,255', soft), drop: mk('255,236,255', glow),   // (Peaceful Life's: the Moon's glow, the falls' mist and drops, and its caps' colours)
                          capP: mk('214,120,255', wide), capT: mk('120,236,220', wide), capB: mk('140,170,255', wide), capK: mk('255,120,210', wide) });
  }
  function porchKick(hit, beatMs, reduce){
    if(reduce || porch.state !== 'ready' || doc.hidden) return;
    porch.thumpAt = porch.t;                         // (Peaceful Life's mushrooms swell on every kick)
    const gap = Math.max(PORCH.RIPPLE_GAP_S*1000, (beatMs || 900)*0.9);
    if(hit.timestamp - porch.kickAt < gap) return;
    porch.kickAt = hit.timestamp;
    const a = (porch.scene === 'peaceful' ? PEACEFUL : PORCH).RIPPLE_AREA;
    while(porch.ripples.length >= PORCH.RIPPLE_MAX) porch.ripples.shift();
    porch.ripples.push({ u: a[0] + Math.random()*(a[1] - a[0]), v: a[2] + Math.random()*(a[3] - a[2]), t0: porch.t, size: 0.75 + Math.min(0.5, hit.ratio*0.12) });
  }
  function drawPorchLight(now, f){
    const gap = porch.last && now - porch.last < 1000 ? now - porch.last : tools.FRAME_MS;   // back from a pause: that wait was not a frame
    porch.last = now;
    const dt = Math.min(0.05, gap/1000);
    if(porch.state === 'idle') porchLoad();
    const W = f.w, H = f.h, cv = ctx.canvas, P = porch.scene === 'peaceful' ? PEACEFUL : PORCH, home = P === PORCH;
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if(porch.state !== 'ready' || !(W > 0 && H > 0)){ ctx.fillStyle = '#05050b'; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }   // a moment of dark while it arrives
    const live = !f.reduce, depthOn = porchDepthOn;
    if(live) porch.t += dt;
    const t = porch.t, playing = f.playing, base = ctx.getTransform(), back = () => ctx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
    // the levels, settled
    porch.voice += (f.voice - porch.voice)*(1 - Math.exp(-dt/P.VOICE_TAU_S));
    porch.bass += (f.bass - porch.bass)*(1 - Math.exp(-dt/0.6));
    porch.treb += (f.treble - porch.treb)*(1 - Math.exp(-dt/0.5));
    porch.chorus += ((playing ? tools.clamp01(f.chorus) : 0) - porch.chorus)*(1 - Math.exp(-dt/P.CHORUS_TAU_S));
    // the camera: a slow drift, in pixels of the screen
    const amp = depthOn ? P.DRIFT_AMP*W : 0, margin = amp*P.NEAR + 4;
    const cam = live && depthOn ? 0.8*Math.sin(6.283*t/P.DRIFT_S[0]) + 0.2*Math.sin(6.283*t/P.DRIFT_S[1] + 1) : 0, camPx = cam*amp;
    const camPy = live && depthOn && P.BOB ? P.BOB*amp*Math.sin(6.283*t/P.BOB_S + 0.5) : 0;
    // where the picture sits: cover-fit (a touch larger with Depth, for the edges the drift uncovers), the crop slid to the porch on a tall screen
    const ar = W/H, picAr = porch.iw/porch.ih;
    const tall = 1 - Math.max(0, Math.min(1, (ar - P.TALL_AR)/(P.WIDE_AR - P.TALL_AR)));
    const fx = 0.5 + (P.FOCUS_X_TALL - 0.5)*tall*tall*(3 - 2*tall), fy = ar > picAr ? P.FOCUS_Y_WIDE : P.FOCUS_Y;
    const s = Math.max(W/porch.iw, H/porch.ih, (W + 2*margin)/porch.iw), pw = porch.iw*s, ph = porch.ih*s;
    const ox = Math.min(-margin, Math.max(W - pw + margin, W/2 - fx*pw)), oy = Math.min(0, Math.max(H - ph, H/2 - fy*ph));
    const k = cv.height/H;
    // what it is drawn from: the picture, or (when it is drawn smaller than it is) a copy cut to size once, so the slow slide does not crawl
    let src = porch.img;
    if(pw*k < porch.iw*0.9){
      const cw = Math.round(pw*k), ch = Math.round(ph*k), key = cw + 'x' + ch;
      if(porch.srcKey !== key || !porch.src || porch.src === porch.img){
        if(!porch.src || porch.src === porch.img) porch.src = doc.createElement('canvas');
        porch.src.width = cw; porch.src.height = ch;
        const g = porch.src.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(porch.img, 0, 0, cw, ch);
        porch.srcKey = key;
      }
      src = porch.src;
    }
    const sc = src.width/pw;    // source pixels to a CSS pixel of the picture
    const dOf = P.depthOf || porchDepth;
    const X = (u, v, x) => ox + u*pw + camPx*dOf(v)*(x === undefined ? 1 : x), Y = (v) => oy + v*ph;
    const XD = (u, d) => ox + u*pw + camPx*d, YD = (v, d) => oy + v*ph + camPy*d;   // (at a depth of its own: a light on a thing that stands in the picture moves with it)
    // the lyrics: on a phone the house is under them, so they rise above its roof
    if(W < P.WORDS_MAXW) tools.wordsAbove(Y(P.ROOF_V));
    // what is left behind the things that stand in it: the porch's ground in slices, each slid by how near it is, plus the grass's sway, the water's shimmer and the bend under a ring (Peaceful Life's sky, still)
    ctx.drawImage(src, 0, 0, src.width, src.height, ox, oy, pw, ph);   // (under the slices, so no seam can show a gap)
    const sw0 = P.SWAY_BAND[0], sw1 = P.SWAY_BAND[1];
    for(let i = 0; i < porch.slices.length; i++){
      const sl = porch.slices[i];
      const yA = Math.round((oy + sl.v0*ph)*k), yB = Math.round((oy + sl.v1*ph)*k);
      if(yB <= 0 || yA >= cv.height || yB <= yA) continue;
      let dx = camPx*sl.d;
      if(live){
        if(sl.vc > sw0 && sl.vc < sw1) dx += P.SWAY_PX*Math.sin(Math.PI*(sl.vc - sw0)/(sw1 - sw0))*Math.sin(6.283*t/P.SWAY_PERIOD_S + sl.vc*30);
        if(sl.vc > P.BANDS[2] && sl.vc < P.BANDS[3]){
          dx += P.SHIMMER_PX*Math.sin(6.283*t/P.SHIMMER_S + sl.vc*60);
          for(let n = 0; n < porch.ripples.length; n++){
            const r = porch.ripples[n], q = (t - r.t0)/P.RIPPLE_LIFE_S;
            if(q < 0 || q > 1) continue;
            const reach = (P.RIPPLE_R*r.size*pw*P.RIPPLE_SQUASH + 12)/ph + 0.01, w = 1 - Math.abs(sl.vc - r.v)/reach;
            if(w > 0) dx += P.BEND_PX*Math.pow(1 - q, 1.5)*w*Math.sin(sl.vc*90 + t*4);
          }
        }
      }
      const dy = yA/k, dh = (yB - yA)/k;
      const sy = Math.max(0, (dy - oy)*sc), sh = Math.min(src.height - sy, dh*sc);
      if(sh > 0) ctx.drawImage(src, 0, sy, src.width, sh, ox + dx, dy, pw, dh);
    }
    const spr = porchSprite();
    ctx.globalCompositeOperation = 'lighter';
    // a chorus lifts the sky a little (the sky drawn once more, faintly)
    if(live && porch.chorus > 0.02 && P.CHORUS_SKY > 0){
      const d0 = porch.slices.length ? porch.slices[0].d : 0, yB = Math.round((oy + P.SKY_V*ph)*k), yA = Math.round(oy*k);
      if(yB > 0){ ctx.globalAlpha = P.CHORUS_SKY*porch.chorus; const dy = yA/k, dh = (yB - yA)/k; ctx.drawImage(src, 0, Math.max(0, (dy - oy)*sc), src.width, Math.min(src.height, dh*sc), ox + camPx*d0, dy, pw, dh); }
    }
    // the brightest stars twinkle, slowly (under the things that stand in the picture: a branch hides a star)
    if(live && P.TW_ALPHA > 0){
      const tr = Math.min(1, porch.treb*1.5);
      for(let i = 0; i < porch.stars.length; i++){
        const st = porch.stars[i], x = X(st.u, st.v), y = Y(st.v);
        if(x < -8 || x > W + 8 || y < -8 || y > H + 8) continue;
        const tw = 0.5 + 0.5*Math.sin(6.283*t/st.p + st.f), rad = Math.max(2.5, P.TW_R*pw*(0.6 + 0.8*st.b));
        ctx.globalAlpha = Math.min(1, P.TW_ALPHA*(0.5 + 0.5*st.b)*(0.2 + 0.8*tw)*(1 + (playing ? P.TW_TREB*tr : 0)));
        ctx.drawImage(spr.star, x - rad, y - rad, rad*2, rad*2);
      }
    }
    // the light on things: a settled voice lifts it a little, a chorus a little more, and a slow flicker of its own
    const flick = P.IDLE_FLICKER*(0.6*Math.sin(t*2.7) + 0.4*Math.sin(t*5.3 + 1.7));
    const lift = live ? (1 + P.VOICE_LIFT*(playing ? Math.min(1, porch.voice*1.6) : 0) + flick)*(1 + P.CHORUS_PORCH*porch.chorus) : 1;
    // the things that stand in the picture, each whole at its own depth (the nearest, the porch's reeds, after the water's rings): Peaceful Life's lives go in between them
    const thing = (o) => {
      const w = (o.box[2] - o.box[0])*pw, h = (o.box[3] - o.box[1])*ph, x = XD(o.box[0], o.depth), y = YD(o.box[1], o.depth);
      let im = o.img;
      if(w*k < o.img.naturalWidth*0.9){                // (drawn smaller than it is: a copy cut to size once, as the picture is)
        const cw = Math.max(1, Math.round(w*k)), ch = Math.max(1, Math.round(h*k)), key = cw + 'x' + ch;
        if(o.key !== key || !o.copy){ if(!o.copy) o.copy = doc.createElement('canvas'); o.copy.width = cw; o.copy.height = ch; const g = o.copy.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(o.img, 0, 0, cw, ch); o.key = key; }
        im = o.copy;
      }
      if(live && depthOn && o.sway === 1){              // the tree, from its foot
        const fx = XD(P.TREE_FOOT[0], o.depth), fy = Y(P.TREE_FOOT[1]);
        ctx.translate(fx, fy); ctx.rotate(P.TREE_SWAY_DEG*Math.PI/180*Math.sin(6.283*t/P.TREE_SWAY_S)); ctx.translate(-fx, -fy);
        ctx.drawImage(im, x, y, w, h); back();
      } else if(live && depthOn && o.sway > 1){         // the reeds, from theirs (their tops lean, their feet stay)
        const lean = P.REEDS_LEAN*Math.sin(6.283*t/P.REEDS_SWAY_S + o.sway*2);
        ctx.transform(1, 0, -lean, 1, lean*(y + h), 0); ctx.drawImage(im, x, y, w, h); back();
      } else ctx.drawImage(im, x, y, w, h);
    };
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for(let i = 0; i < porch.objs.length; i++){
      const o = porch.objs[i];
      if(o.depth > 1) continue;
      if(home){ thing(o); continue; }
      peacefulLife(o, thing, { P, t, live, playing, pw, ph, XD, YD, spr, lift, back, depthOn, W, H });
    }
    ctx.globalCompositeOperation = 'lighter';
    if(home){
      // the porch light, its haze and its spill on the ground, and the reflection (the light and its haze go with the house)
      const gr = P.GLOW_R*pw, px = XD(P.AT[0], P.HOUSE_D), py = Y(P.AT[1]);
      ctx.globalAlpha = Math.min(1, P.HAZE_A*lift); ctx.drawImage(spr.warm, px - P.HAZE_R*pw, py - P.HAZE_R*pw, P.HAZE_R*pw*2, P.HAZE_R*pw*2);
      ctx.globalAlpha = Math.min(1, P.GLOW*lift); ctx.drawImage(spr.warm, px - gr, py - gr, gr*2, gr*2);
      const spx = X(P.SPILL_AT[0], P.SPILL_AT[1]), spy = Y(P.SPILL_AT[1]), sr = P.SPILL_R*pw;
      ctx.globalAlpha = Math.min(1, P.SPILL_A*lift); ctx.drawImage(spr.warm, spx - sr, spy - sr*0.22, sr*2, sr*0.44);   // (flat: it lies on the ground)
      const rx = X(P.REFLECT_AT[0], P.REFLECT_AT[1]), ry = Y(P.REFLECT_AT[1]);
      ctx.globalAlpha = Math.min(1, P.REFLECT_GLOW*lift*(1 + (live ? 0.15*Math.sin(t*1.3) : 0)));
      ctx.drawImage(spr.warm, rx - gr*1.1, ry - gr*0.55, gr*2.2, gr*1.1);   // (flatter: the water lies at a slant)
    }
    // the mist on the pond, two slow bands (with Depth)
    if(depthOn && home){
      const bassUp = 1 + (live && playing ? P.MIST_BASS*Math.min(1, porch.bass*1.5) : 0);
      for(let b = 0; b < P.MIST.length; b++){
        const m = P.MIST[b];
        for(let i = 0; i < m.n; i++){
          const u = ((i/m.n + (live ? m.speed*t : 0)) % 1.2) - 0.1;
          const edge = Math.min(1, (u + 0.1)/0.1, (1.1 - u)/0.1);
          if(edge <= 0) continue;
          const mx = X(u, m.v), my = Y(m.v), mw = m.w*pw, mh = m.h*ph;
          ctx.globalAlpha = Math.min(1, m.a*edge*bassUp*(0.8 + 0.2*Math.sin(t*0.4 + i*1.7 + b)));
          ctx.drawImage(spr.mist, mx - mw, my - mh, mw*2, mh*2);
        }
      }
    }
    // the chimney's smoke (it goes with the house)
    if(live && home){
      const S = P.SMOKE;
      if(t - porch.smokeAt > S.EVERY_S && porch.smoke.length < S.MAX){ porch.smokeAt = t; porch.smoke.push({ t0: t, ph: Math.random()*6.283 }); }
      for(let i = porch.smoke.length - 1; i >= 0; i--){
        const p = porch.smoke[i], a = (t - p.t0)/S.LIFE_S;
        if(a >= 1){ porch.smoke.splice(i, 1); continue; }
        const u = S.AT[0] + S.DRIFT*a + 0.006*Math.sin(a*5 + p.ph), v = S.AT[1] - S.RISE*a, r = (S.R[0] + (S.R[1] - S.R[0])*a)*pw;
        ctx.globalAlpha = S.A*Math.min(1, a/0.15)*Math.pow(1 - a, 1.3);
        ctx.drawImage(spr.smoke, XD(u, P.HOUSE_D) - r, Y(v) - r, r*2, r*2);
      }
    }
    // the rings on the water
    if(live && porch.ripples.length){
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = home ? 'rgb(190,200,255)' : 'rgb(236,200,255)'; ctx.lineWidth = 1.2;
      for(let i = porch.ripples.length - 1; i >= 0; i--){
        const r = porch.ripples[i];
        if(t - r.t0 > P.RIPPLE_LIFE_S + 0.8){ porch.ripples.splice(i, 1); continue; }
        const cx = X(r.u, r.v), cy = Y(r.v);
        for(let n = 0; n < 3; n++){
          const age = t - r.t0 - n*0.35;
          if(age < 0 || age > P.RIPPLE_LIFE_S) continue;
          const q = age/P.RIPPLE_LIFE_S, rad = P.RIPPLE_R*pw*r.size*(1 - (1 - q)*(1 - q));
          ctx.globalAlpha = P.RIPPLE_ALPHA*Math.pow(1 - q, 1.5)*(n ? 0.7 : 1);
          ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad*P.RIPPLE_SQUASH, 0, 0, 6.283); ctx.stroke();
        }
      }
    }
    // the nearest things: the porch's reeds, in front of the water
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for(let i = 0; i < porch.objs.length; i++) if(porch.objs[i].depth > 1) thing(porch.objs[i]);
    ctx.globalCompositeOperation = 'lighter';
    // the fireflies, at three depths (all in the middle one without Depth)
    const fly = spr[P.FF_SPRITE];
    for(let i = 0; i < porch.ff.length; i++){
      const f = porch.ff[i], g = P.FF_DEPTHS[depthOn ? f.g : 1];   // (f: a firefly, in this loop only; outside it f is the frame)
      const u = f.u + (live ? f.au*Math.sin(6.283*t/f.pu + f.fu) : 0), v = f.v + (live ? f.av*Math.sin(6.283*t/f.pv + f.fv) : 0);
      const fr = P.FF_R*pw*g.r, x = X(u, v, g.x), y = Y(v);
      if(x < -fr || x > W + fr || y < -fr || y > H + fr) continue;
      const blink = live ? 0.5 + 0.5*Math.sin(6.283*t/f.pb + f.fb) : 0.6;
      ctx.globalAlpha = Math.min(1, g.a*(0.3 + 0.7*blink)*(1 + (live && playing ? P.FF_BASS*Math.min(1, porch.bass*1.5) : 0)));
      ctx.drawImage(fly, x - fr, y - fr, fr*2, fr*2);
    }
    // the moths round the porch light
    if(live && home){
      const mr = Math.max(3.5, 0.003*pw), px = XD(P.AT[0], P.HOUSE_D), py = Y(P.AT[1]);
      for(let i = 0; i < porch.moths.length; i++){
        const m = porch.moths[i], a = m.ph + m.w*t + 0.6*Math.sin(0.7*t + m.ph), rr = m.r0*(1 + 0.4*Math.sin(m.pr*t + m.ph))*pw;
        ctx.globalAlpha = P.MOTH_A;
        ctx.drawImage(spr.star, px + Math.cos(a)*rr - mr, py - 0.004*ph + Math.sin(a)*rr*0.6 - mr, mr*2, mr*2);
      }
    }
    // a few faint out-of-focus lights at the very front (with Depth)
    if(depthOn){
      for(let i = 0; i < P.ORBS.length; i++){
        const [u, v, rs] = P.ORBS[i], br = live ? Math.sin(6.283*t/P.ORB_S + i*2.1) : 0, r = rs*pw*(1 + 0.08*br);
        ctx.globalAlpha = P.ORB_A*(0.75 + 0.25*br);
        ctx.drawImage(spr.orb, X(u, v, P.ORB_SLIDE) - r, Y(v) - r, r*2, r*2);
      }
    }
    // a shooting star: at a section landing, rarely
    if(f.surgeAt !== porch.surgeSeen){
      porch.surgeSeen = f.surgeAt;
      if(live && playing && now - f.surgeAt < 1500 && t - porch.starAt > P.STAR_COOLDOWN_S){
        const a = P.STAR_FROM;
        porch.starAt = t; porch.star = { t0: t, u: a[0] + Math.random()*(a[1] - a[0]), v: a[2] + Math.random()*(a[3] - a[2]) };
      }
    }
    if(porch.star){
      const age = t - porch.star.t0, q = age/P.STAR_S;
      if(q >= 1) porch.star = null;
      else {
        const hu = porch.star.u + P.STAR_RUN[0]*q, hv = porch.star.v + P.STAR_RUN[1]*q;
        const rl = Math.hypot(P.STAR_RUN[0]*pw, P.STAR_RUN[1]*ph), ux = P.STAR_RUN[0]*pw/rl, uy = P.STAR_RUN[1]*ph/rl;
        const hx = X(hu, hv), hy = Y(hv), tl = P.STAR_LEN*pw*Math.min(1, q*4), tx = hx - ux*tl, ty = hy - uy*tl;
        const a = Math.sin(Math.PI*q);                               // in and out slowly: it never flashes
        const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.85)');
        ctx.globalAlpha = a; ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.globalAlpha = a*0.8; const hr = 7; ctx.drawImage(spr.star, hx - hr, hy - hr, hr*2, hr*2);
      }
    }
    ctx.restore();
  }
  // Peaceful Life: one of its layers drawn (by thing), and what lives on it laid on just after, so a nearer layer
  // covers it as it should. o: the layer; V: the frame's camera, levels and helpers. Its compositing is its own:
  // each piece sets what it needs.
  function peacefulLife(o, thing, V){
    const P = V.P, t = V.t, live = V.live, pw = V.pw, ph = V.ph, spr = V.spr, small = Math.min(V.W, V.H) < 600;
    const sin = Math.sin, TAU = 6.283;
    if(o.name === 'butterflies' && live){              // each round a small loop of its own, its wings beating slowly, tilting a little into the turn
      const im = o.img, bw = o.box[2] - o.box[0], bh = o.box[3] - o.box[1], iw = im.naturalWidth, ih = im.naturalHeight, ru = ph/pw;
      for(let i = 0; i < P.BUTTERFLIES.length; i++){
        const [bu, bv, br, bp] = P.BUTTERFLIES[i], a = TAU*(t/P.BF_S + bp), r = br + 0.004;
        const cx = V.XD(bu + P.BF_LOOP[0]*sin(a), o.depth), cy = V.YD(bv, o.depth) + P.BF_LOOP[1]*pw*(sin(2*a) - 0.6*(0.5 - 0.5*Math.cos(a)));
        const wing = 1 - 0.6*(0.5 - 0.5*Math.cos(TAU*(t/P.BF_WING_S + bp*3))), R = r*pw;
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.translate(cx, cy); ctx.rotate(0.18*Math.cos(a)); ctx.scale(wing, 1);
        ctx.drawImage(im, (bu - r - o.box[0])/bw*iw, (bv - r/ru - o.box[1])/bh*ih, 2*r/bw*iw, 2*r/ru/bh*ih, -R, -R, 2*R, 2*R);
        V.back();
      }
      return;
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    thing(o);
    const d = o.depth;
    if(o.name === 'moon' && live){                     // its glow breathes, once a breath
      const b = 0.5 - 0.5*Math.cos(TAU*t/P.MOON_S), r = P.MOON[2]*pw*(1 + 0.12*b), x = V.XD(P.MOON[0], d), y = V.YD(P.MOON[1], d);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = P.MOON_A[0] + P.MOON_A[1]*b;
      ctx.drawImage(spr.moon, x - r, y - r, r*2, r*2);
    }
    if(o.name === 'cliff' && live){                    // the falls run down: the water under the lip, slid, shown through the falls' own shape; and a few bright drops with it
      const F = porch.flow;
      if(F){
        if(!F.work){ F.work = doc.createElement('canvas'); F.work.width = F.show.naturalWidth; F.work.height = F.show.naturalHeight; }
        const wg = F.work.getContext('2d'), w = F.work.width, h = F.work.height, th = F.tile.naturalHeight, s = Math.round((t/P.FLOW_S % 1)*th);   // (whole pixels: the strip's copies meet with no seam)
        wg.globalCompositeOperation = 'source-over'; wg.clearRect(0, 0, w, h);
        for(let y = s - th; y < h; y += th) wg.drawImage(F.tile, 0, y);
        wg.globalCompositeOperation = 'destination-in'; wg.drawImage(F.show, 0, 0);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = P.FLOW_A;
        ctx.drawImage(F.work, V.XD(F.box[0], d), V.YD(F.box[1], d), (F.box[2] - F.box[0])*pw, (F.box[3] - F.box[1])*ph);
      }
      ctx.globalCompositeOperation = 'lighter';
      const u0 = t/P.FLOW_S % 1;
      for(let j = 0, n = small ? 3 : P.DROPS; j < n; j++){
        const q = (u0 + j/n) % 1, u = P.DROP_U[0] + P.DROP_U[1]*((j*0.618 + 0.2) % 1) - 0.01*q, v = P.DROP_V[0] + P.DROP_V[1]*q, r = 0.008*pw;
        ctx.globalAlpha = P.DROP_A*sin(Math.PI*q);
        ctx.drawImage(spr.drop, V.XD(u, d) - r*0.4, V.YD(v, d) - r*1.8, r*0.8, r*3.6);   // (long and thin: falling)
      }
    }
    if(o.name === 'cliff' && live){                    // rings spread from the falls' foot, and mist rises off it
      const fx = V.XD(P.FOOT[0], d), fy = V.YD(P.FOOT[1], d);
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgb(240,206,255)'; ctx.lineWidth = 1.1;
      for(let j = 0; j < 3; j++){
        const q = (t/P.FOOT_RING_S + j/3) % 1, r = (P.FOOT_RING_R[0] + (P.FOOT_RING_R[1] - P.FOOT_RING_R[0])*q)*pw;
        ctx.globalAlpha = P.FOOT_RING_A*Math.pow(1 - q, 1.5)*Math.min(1, q*6);
        ctx.beginPath(); ctx.ellipse(fx, fy, r, r*0.2, 0, 0, TAU); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter';
      for(let j = 0, n = small ? 3 : P.MIST_PUFFS; j < n; j++){
        const q = (t/P.MIST_S + j/n) % 1, u = P.FOOT[0] + (j % 2 ? 1 : -1)*(0.015 + 0.04*q) + 0.012*sin(TAU*(t/P.MIST_S + j*0.3)), v = P.FOOT[1] - 0.012 - 0.1*q, r = (0.03 + 0.035*q)*pw;
        ctx.globalAlpha = P.MIST_A*sin(Math.PI*q);
        ctx.drawImage(spr.haze, V.XD(u, d) - r, V.YD(v, d) - r, r*2, r*2);
      }
    }
    if(o.name === 'garden'){                           // the cottage's windows warm with the voice (steady with Reduce Motion)
      ctx.globalCompositeOperation = 'lighter';
      for(let j = 0; j < P.WINDOWS.length; j++){
        const [u, v, rr] = P.WINDOWS[j], r = rr*pw;
        ctx.globalAlpha = Math.min(1, (P.WIN_A + (live && V.playing ? P.WIN_VOICE*Math.min(1, porch.voice*1.6) : 0))*V.lift);
        ctx.drawImage(spr.warm, V.XD(u, d) - r, V.YD(v, d) - r, r*2, r*2);
      }
    }
    if(o.name === 'garden' && live){                   // the small caps glow with the bass, and swell a little on each kick
      const kick = V.playing ? Math.exp(-(t - porch.thumpAt)/P.CAP_TAU_S) : 0, p = Math.max(kick, V.playing ? 0.6*Math.min(1, porch.bass*1.5) : 0);
      ctx.globalCompositeOperation = 'lighter';
      for(let j = 0, n = small ? 7 : P.CAPS.length; j < n; j++){
        const [u, v, sz, c] = P.CAPS[j], r = sz*pw*(1.5 + 0.5*p), x = V.XD(u, d), y = V.YD(v, d);
        ctx.globalAlpha = P.CAP_A[0] + P.CAP_A[1]*p;
        ctx.drawImage(spr[c], x - r, y - r, r*2, r*2);
      }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  return {
    frame(c, now, f){ ctx = c; drawPorchLight(now, f); },
    kick(hit, beatMs, reduce){ porchKick(hit, beatMs, reduce); },
    leave(){ porchLeave(); },
    depth(on){ porchDepthOn = !!on; },
    scene(name){ porchScene = name === 'peaceful' ? 'peaceful' : 'porch'; porchLeave(); if(porch.state !== 'loading') porch.state = 'idle'; },
    state(){ return { state: porch.state, scene: porch.scene, want: porchScene, depth: porchDepthOn, t: porch.t, ripples: porch.ripples.length, star: !!porch.star, smoke: porch.smoke.length,
               ff: porch.ff.length, moths: porch.moths.length, stars: porch.stars.length, slices: porch.slices.length, objs: porch.objs.length, srcKey: porch.srcKey,
               copies: Object.keys(porch.pics).reduce((n, k) => n + porch.pics[k].objs.filter(o => o.copy).length + (porch.pics[k].flow && porch.pics[k].flow.work ? 1 : 0), porch.src && porch.src !== porch.img ? 1 : 0) }; },
    inside(){ return porch; },                     // (for a check: read, not changed)
  };
}

const api = { create, PORCH, PEACEFUL };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.PorchLight = api;
})(typeof window !== 'undefined' ? window : globalThis);
