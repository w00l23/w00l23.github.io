// Tree 🌲 — a Visual Style of Sound Studio.
// A tree of light, and the world it stands in. A braided trunk climbs out of
// a spread of roots, branches fork off it and taper to a cone, wireframe
// ornaments hang from the branches, and an eight-point lattice star sits on
// top, with glowing mushrooms in the roots for company. Behind it: a sky of
// tinted stars, aurora ribbons, two smaller trees set a long way back, and
// fireflies drifting up through all of it.
//
// It comes from a sketch that laid the tree out as loose rings of points and
// wired everything to everything within 55px — which made a cloud, not a
// tree, and re-ran the whole n² search plus a gradient per link and per node
// every frame. None of that survives here. A tree is GROWN once, as actual
// branches forking off a trunk at the angles a tree forks, and kept as
// polylines; the lights sit on the branches, not in a mesh; and glow is
// 'lighter' compositing over baked sprites, as everywhere else in this file.
// No shadowBlur, and the only gradient per frame is the floor glow.
//
// THE SONG GROWS THE TREE. With a track loaded, how much of the tree exists
// follows how far through the song you are: roots, trunk and the lowest tier
// are up as it starts, each tier arrives in turn through the song, the
// ornaments come on as their branches finish, the star only appears in the
// last stretch and is whole when the music ends — and then the whole form
// burns, which is the finale. A kick drum lands at the base and the light
// goes two ways: out through the roots into the ground, and up the trunk, out
// along every branch that exists yet, to the tips, reaching the star a second
// or two later. The voice swells the ornaments and the lights on the tips.
// Treble is twinkle. A chorus landing flares the star and sends one ring out
// from it. And like the Synapse mesh, the tree REMEMBERS: a branch the light
// has travelled stays a little brighter. With no song loaded, the tree grows
// in on its own in about eight seconds so there's something to look at while
// you choose.
//
// The sketch used gold for the star and some of the ornaments. This studio's
// palette stops at violet, so those are ice-white here — the brightest thing
// in the frame without leaving the family.
//
// Laid out in tree units (1 = the tree's height, base at y=0, x across, y up),
// so a resize is a change of scale and never a rebuild. The one generator
// grows the main tree and the two behind it.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (Tree.create(document, tools)) the first time the style is
// chosen (or the Journey is about to go to it), and each frame hands it the
// canvas and the frame as every scene is given it (`f`: see sceneFrame in
// sound_studio.html). Of f it reads
//   w, h       the screen
//   reduce     Reduce Motion: a smaller tree, a thinner sky, a slower sway
//   voice, treble   what swells the ornaments and the lights, and the twinkle
//   chorus, energy  how big the song is, and how much is going on in it
//   beatMs     the song's beat: on a slow song the light climbs slowly
//   surge      a big section landing, on the frame it lands (0 to 1)
//   playing    a song is playing, or the microphone is on
//   player     the song's player as it stands ({ at, len, loaded, ended }, or
//              null): the world grows with the song, and burns at its end
//   moodHue    where the song's colour story stands, in degrees
// Of the page's tools (lent as it is made) it uses hslToRgb, clamp01,
// glowSprite and spriteCanvas with GLOW_PX (its sprites are painted over,
// never replaced), beat (how near a beat this instant is), and the colour
// story's two numbers, MOOD_SPREAD and MOOD_COOL_HUE.
// What it gives back:
//   frame(ctx, now, f)   grows a tree if there is none, steps it once and paints it
//   kick(hit, beatMs)    a kick lands at the base and the light climbs (not two inside half a beat)
//   poke(strength)       a tap: a kick of your own at the base
//   fresh()              a new tree on its next frame
//   needsBuild(), build(f, now)   for a quiet moment ahead of a dissolve: is
//                        there a tree, and grow one (f: reduce is all it reads)
//   state()              what it holds, for a check
(function(root){
'use strict';

const TREE_TRUNK_H     = 0.86;   // where the trunk ends and the star begins, in units
const TREE_WIDTH_U     = 1.0;    // the canopy's width in units — what the scene fits to
const TREE_GROW_MS     = 7000;   // the idle grow-in, with no song to pace it
const TREE_ROOT_MS     = 900;    // how long a kick takes to reach the ends of the roots
const TREE_TINTS       = 8;
const TREE_MAX_PULSES  = 8;
const TREE_BR_ALPHA    = [0.66, 0.52, 0.40];  // resting brightness by branch depth
const TREE_BR_WIDTH    = [2.0, 1.3, 0.85];    // ...and width
const TREE_DEPTH_DECAY = [1, 0.8, 0.62];      // a pulse weakens as it forks outward
// A song's opening already shows this much of the tree — roots, trunk and the
// first tier — so the first verse isn't a bare stick; the rest arrives with
// the music.
const TREE_SONG_START  = 0.24;

function create(doc, tools){
  let ctx = null;             // the canvas this frame is painted on (handed in with each frame)
  let reduce = false;         // Reduce Motion, as the last frame (or the build) was told it
  let treeBuilt = false;
  let treeMain = null, treeBack = [];
  let treeStars = [], treeMotes = [], treeAurora = [];
  let treeMoon = null;        // the wireframe moon, wired to the star
  let treeArc = 0;            // how grown the world is, 0..1 — eased toward its target
  let treeFinale = 0;         // 1 once the song has ended and the whole form burns
  let treeLastIgnite = -1e9, treeLastBass = -1e9, treePulseId = 0;
  let treeSprites = [], treeSpriteKey = null, treeIceSprite = null, treeMushSprite = null, treeStarSprite = null;
  let treeBlooms = [], treeIceBloom = null;   // the same tints with no white heart, for wide halos
  let TX = 0, TY = 0;         // treePt() writes here — one conversion, no allocation
  let treeS = 1, treeCX = 0, treeBaseY = 0, treeSwayT = 0, treeSwayAmp = 0;


  // Unit → pixel, with the sway folded in. The sway is a FIELD over the tree —
  // a function of where a point is, not of which branch it belongs to — so a
  // child branch and the parent it grows from always move together and nothing
  // ever comes unstuck at a fork. Proportional to distance from the trunk, so
  // the trunk holds still and the tips move most, like a tree in a light wind.
  function treePt(ux, uy, sway){
    if(sway){
      const d = Math.abs(ux);
      const sx = Math.sin(treeSwayT + uy*2.6 + d*1.4)*treeSwayAmp*d;
      const sy = Math.cos(treeSwayT*0.7 + ux*3.1)*treeSwayAmp*0.45*d;
      ux += sx; uy += sy;
    }
    TX = treeCX + ux*treeS;
    TY = treeBaseY - uy*treeS;
  }
  // The point a fraction of the way along a polyline (segments are close enough
  // to equal that index-space is fine).
  function treeAlong(pts, f, sway){
    const n = pts.length - 1;
    const u = Math.max(0, Math.min(1, f))*n;
    const i = Math.min(n - 1, Math.floor(u)), k = u - i;
    const a = pts[i], b = pts[i + 1];
    treePt(a.x + (b.x - a.x)*k, a.y + (b.y - a.y)*k, sway);
  }
  // Stroke the first `frac` of a polyline — this is how a tree grows in.
  function treeStrokePoly(pts, frac, sway){
    if(frac <= 0) return;
    const n = pts.length - 1, full = Math.floor(frac*n);
    ctx.beginPath();
    treePt(pts[0].x, pts[0].y, sway); ctx.moveTo(TX, TY);
    for(let i=1;i<=full;i++){ treePt(pts[i].x, pts[i].y, sway); ctx.lineTo(TX, TY); }
    if(full < n){ treeAlong(pts, frac, sway); ctx.lineTo(TX, TY); }
    ctx.stroke();
  }

  // Grow one tree. `opts` is how big a tree: tiers, strands in the braid, how
  // many ornaments and mushrooms, how many roots. Returns everything the painter
  // needs, plus the tree's own light-in-transit state.
  function growTree(opts){
    const rnd = Math.random;
    const H = TREE_TRUNK_H;
    const tree = {trunk: [], branches: [], nodes: [], ornaments: [], roots: [], rootNodes: [],
                  mush: [], star: null, maxDelayU: 1, pulses: [], trunkLit: 0, starFlash: 0, ringAt: 0};

    // --- the trunk: a spine with a slight lean, and strands braided round it ---
    const bend = 0.025 + rnd()*0.02, bendPh = rnd()*Math.PI*2;
    function spineX(y){ return Math.sin(y/H*Math.PI*1.6 + bendPh)*bend*Math.min(1, y/H*2.2); }
    const spineN = 44;
    for(let k=0;k<opts.strands;k++){
      const pts = [];
      for(let i=0;i<=spineN;i++){
        const y = H*i/spineN, t = y/H;
        const r = 0.036*(1 - t*0.82) + 0.005;          // the braid tightens going up
        const ang = t*Math.PI*2*2.1 + k*Math.PI*2/opts.strands;
        pts.push({x: spineX(y) + Math.cos(ang)*r, y});
      }
      tree.trunk.push(pts);
    }

    // --- branches, grown recursively. delayU is how far along the wood a pulse
    // travels from the base to reach this branch's root: the tier height up the
    // trunk, plus the parent's length to the fork. It sets both the timing of a
    // climbing kick and the order the tree grows in. ---
    function makeNode(x, y, br, size){
      tree.nodes.push({x, y, br, size,
        tint: rnd() < 0.10 ? -1 : Math.floor(rnd()*TREE_TINTS),   // -1 = ice-white
        twPhase: rnd()*Math.PI*2, twSpeed: 0.0006 + rnd()*0.0016});
    }
    function addBranch(x0, y0, ang, len, depth, delayU, side, scaleA){
      const n = depth === 0 ? 7 : (depth === 1 ? 5 : 3);
      const pts = [{x:x0, y:y0}];
      const curl = (rnd()*2 - 1)*0.25;
      const lift = depth === 0 ? 0.32 : 0.28;    // the tips turn upward
      let x = x0, y = y0;
      for(let i=1;i<=n;i++){
        const t = i/n;
        const a = ang + side*(curl*t + lift*t*t);
        x += Math.cos(a)*len/n; y += Math.sin(a)*len/n;
        pts.push({x, y});
      }
      const br = {pts, len, depth, delayU, scaleA, side,
                  tint: Math.floor(rnd()*TREE_TINTS),
                  glow: 0, lit: 0, lastPulse: -1, frac: 0};
      tree.branches.push(br);
      makeNode(x, y, br, 1);                         // a light on every tip
      if(depth < 2){
        // The main tree forks more than the ones behind it — they're painted at
        // a third of the weight and don't need the twigs.
        const kids = opts.lush ? (depth === 0 ? 4 + Math.floor(rnd()*3) : 3 + Math.floor(rnd()*2))
                               : (depth === 0 ? 3 + Math.floor(rnd()*2) : 2);
        for(let c=0;c<kids;c++){
          const t = 0.22 + (c + 0.2 + rnd()*0.6)/kids*0.72;
          const i = Math.min(n - 1, Math.floor(t*n)), k = t*n - i;
          const px = pts[i].x + (pts[i+1].x - pts[i].x)*k;
          const py = pts[i].y + (pts[i+1].y - pts[i].y)*k;
          const pa = Math.atan2(pts[i+1].y - pts[i].y, pts[i+1].x - pts[i].x);
          const up = c % 2 === 0 ? 1 : -1;
          const cang = pa + side*up*(0.55 + rnd()*0.4);
          addBranch(px, py, cang, len*(0.42 + rnd()*0.22), depth + 1, delayU + len*t, side, scaleA*0.88);
          if(depth === 0 && rnd() < 0.5) makeNode(px, py, br, 0.7);   // a light at some forks
        }
      }
    }
    for(let i=0;i<opts.tiers;i++){
      const t = i/(opts.tiers - 1);
      const y = 0.10 + t*0.68 + rnd()*0.03;
      const len = (0.44 - t*0.33)*(0.9 + rnd()*0.2);
      for(let s=0;s<2;s++){
        const side = s === 0 ? 1 : -1;
        const dip = 0.18 + rnd()*0.25;                 // out and a little down, then lifting
        const ang = side > 0 ? -dip : Math.PI + dip;
        const ay = y + (rnd()*0.04 - 0.02);
        addBranch(spineX(ay), ay, ang, len, 0, ay, side, 1);
        makeNode(spineX(ay), ay, tree.branches[tree.branches.length - 1], 0.9);
      }
      // A shorter, dimmer branch between the tiers, set a little back — the
      // volume behind the silhouette, so it reads as a tree and not a diagram.
      if(opts.backBranches && i < opts.tiers - 1){
        const side = rnd() < 0.5 ? 1 : -1;
        const ay = y + 0.04;
        const ang = side > 0 ? 0.05 + rnd()*0.3 : Math.PI - 0.05 - rnd()*0.3;
        addBranch(spineX(ay), ay, ang, len*0.55, 1, ay, side, 0.55);
      }
    }
    tree.maxDelayU = 0;
    for(const b of tree.branches) tree.maxDelayU = Math.max(tree.maxDelayU, b.delayU + b.len);
    // Growth order is trunk-outward, but by RANK rather than by distance: the
    // twigs' distances all cluster at the far end, so ordering by the raw
    // number put half the tree in the last quarter of the song. Ranked, the
    // branches arrive evenly across it.
    const order = tree.branches.slice().sort((a, b) => a.delayU - b.delayU);
    order.forEach((b, i) => { b.growAt = order.length > 1 ? i/(order.length - 1) : 0; });

    // --- ornaments: hung from the middle of the bigger front branches, spaced
    // out so no two crowd each other. A few are ice-white; the rest take the
    // song's colour with their own offset inside the family. ---
    const cands = tree.branches.filter(b => b.depth === 1 && b.scaleA > 0.8 && b.len > 0.07);
    for(let i=cands.length - 1;i>0;i--){ const j = Math.floor(rnd()*(i + 1)); const t = cands[i]; cands[i] = cands[j]; cands[j] = t; }
    for(const b of cands){
      if(tree.ornaments.length >= opts.ornaments) break;
      const n = b.pts.length - 1, i = Math.floor(n*0.5);
      const ax = (b.pts[i].x + b.pts[i+1].x)/2, ay = (b.pts[i].y + b.pts[i+1].y)/2;
      if(Math.abs(ax) < 0.09) continue;              // not inside the trunk
      if(ay < 0.16) continue;                        // and not down in the roots
      const r = 0.024 + rnd()*0.016;
      const oy = ay - (0.03 + r);
      let ok = true;
      for(const o of tree.ornaments){ const dx = o.x - ax, dy = o.y - oy; if(dx*dx + dy*dy < 0.011) { ok = false; break; } }
      if(!ok) continue;
      const spokes = 9 + Math.floor(rnd()*5);
      const angles = [];
      for(let k=0;k<spokes;k++) angles.push(k/spokes*Math.PI*2 + (rnd()*2 - 1)*0.12);
      tree.ornaments.push({br: b, ax, ay, x: ax, y: oy, r, angles,
        px: new Array(spokes), py: new Array(spokes),
        ice: rnd() < 0.2, tint: Math.floor(rnd()*TREE_TINTS), hueOff: (rnd()*2 - 1)*tools.MOOD_SPREAD,
        spin: (0.00012 + rnd()*0.00018)*(rnd() < 0.5 ? 1 : -1)});
    }

    // --- the star ---
    tree.star = {x: spineX(H), y: H + 0.075, r: 0.072};

    // --- roots: a mycelium running out from the base into the ground. Every
    // root forks, and most forks fork again, so the ground fills in as a
    // network rather than a fan of lines. Reach runs past the canopy's edge. ---
    function addRootNode(p, size){
      tree.rootNodes.push({x: p.x, y: p.y, twPhase: rnd()*Math.PI*2, twSpeed: 0.0005 + rnd()*0.001, size});
    }
    function addRoot(x0, y0, side, reach, drop, start, level){
      const n = level === 0 ? 12 : 8, wob = rnd()*Math.PI*2, wobA = 0.008 + rnd()*0.016;
      const pts = [];
      for(let k=0;k<=n;k++){
        const t = k/n, e = 1 - Math.pow(1 - t, 1.6);   // drops fast, then runs flat
        pts.push({x: x0 + side*reach*t, y: y0 - drop*e + Math.sin(t*5 + wob)*wobA*t});
      }
      tree.roots.push({pts, start, bright: rnd()*(level === 0 ? 1 : 0.7)});
      addRootNode(pts[n], (level === 0 ? 0.7 : 0.5) + rnd()*0.5);
      if(level < 2){
        const forks = level === 0 ? 1 + Math.floor(rnd()*2) : (rnd() < 0.55 ? 1 : 0);
        for(let f=0;f<forks;f++){
          const t0 = 0.25 + rnd()*0.5, p = pts[Math.round(t0*n)];
          const up = rnd() < 0.5 ? 1 : -1;      // a fork can rise toward the surface or dig
          addRoot(p.x, p.y, side, reach*(0.3 + rnd()*0.45), drop*(0.3 + rnd()*0.7)*up, start + 0.3, level + 1);
          if(rnd() < 0.5) addRootNode(p, 0.4 + rnd()*0.3);   // a light at some forks
        }
      }
    }
    for(let i=0;i<opts.roots;i++){
      const side = i % 2 ? -1 : 1;
      addRoot(side*rnd()*0.04, 0.005 + rnd()*0.02, side,
              0.2 + rnd()*0.95, 0.015 + rnd()*0.08, 0, 0);
    }

    // --- mushrooms, clustered at the foot of the trunk ---
    for(let i=0;i<opts.mush;i++){
      tree.mush.push({x: (rnd()*2 - 1)*0.15, y: -0.004 + rnd()*0.02,
        h: 0.018 + rnd()*0.022, r: 0.008 + rnd()*0.009,
        twPhase: rnd()*Math.PI*2, twSpeed: 0.0004 + rnd()*0.0008});
    }
    return tree;
  }

  // The whole world: the main tree, the two behind it, the sky, the fireflies.
  function buildTreeScene(now){
    treeBuilt = true;
    treeArc = 0; treeFinale = 0;
    buildTreeScene._bornAt = now;
    const rnd = Math.random;
    treeMain = growTree({
      tiers: reduce ? 7 : 10, strands: reduce ? 3 : 5,
      ornaments: reduce ? 7 : 12, mush: reduce ? 4 : 6,
      roots: reduce ? 16 : 30, backBranches: !reduce, lush: true,
    });
    // Two smaller trees set back either side — a forest rather than a specimen.
    // Fewer tiers, no ornaments, and painted at a third of the weight so they
    // read as distance. They grow on the same clock as the main tree.
    treeBack = [];
    if(!reduce){
      for(let i=0;i<2;i++){
        const t = growTree({tiers: 7, strands: 3, ornaments: 0, mush: 0, roots: 14, backBranches: false, lush: false});
        t.side = i === 0 ? -1 : 1;
        t.dist = 0.82 + rnd()*0.14;     // how far out from the main trunk, in main-tree units
        t.scale = 0.42 + rnd()*0.12;    // ...and how tall, as a fraction of it
        t.k = 0.42 + rnd()*0.1;
        treeBack.push(t);
      }
    }
    // A sky of stars, tinted with the song. Fractions of the canvas so they
    // stay put through a resize.
    treeStars = [];
    const starN = reduce ? 60 : 150;
    for(let i=0;i<starN;i++){
      treeStars.push({x01: rnd(), y01: rnd()*0.8, size: 0.6 + rnd()*rnd()*1.6,
        tint: rnd() < 0.12 ? -1 : Math.floor(rnd()*TREE_TINTS),
        twPhase: rnd()*Math.PI*2, twSpeed: 0.0003 + rnd()*0.0012});
    }
    // Aurora ribbons across the top of the sky. Each is a wavy polyline stroked
    // very wide at very low alpha — three strokes a frame, no gradient.
    treeAurora = [];
    const ribN = reduce ? 2 : 3;
    for(let i=0;i<ribN;i++){
      treeAurora.push({y01: 0.12 + i*0.09 + rnd()*0.05, amp: 0.04 + rnd()*0.04,
        freq: 1.5 + rnd()*1.5, phase: rnd()*Math.PI*2, speed: (0.00004 + rnd()*0.00005)*(rnd() < 0.5 ? 1 : -1),
        hueOff: (rnd()*2 - 1)*tools.MOOD_SPREAD*0.8, width: 0.05 + rnd()*0.04});
    }
    buildTreeMoon();
    // Fireflies: a fixed count, recycled as they drift out of the top.
    treeMotes = [];
    const moteN = reduce ? 16 : 48;
    for(let i=0;i<moteN;i++) treeMotes.push(treeNewMote(rnd(), true));
  }
  function treeNewMote(y01, anywhere){
    const rnd = Math.random;
    return {x01: 0.15 + rnd()*0.7, y01: anywhere ? y01 : 0.95 + rnd()*0.1,
      vy: 0.000010 + rnd()*0.000016, drift: rnd()*Math.PI*2, driftSpeed: 0.0004 + rnd()*0.0006,
      size: 0.8 + rnd()*1.2, tint: rnd() < 0.1 ? -1 : Math.floor(rnd()*TREE_TINTS),
      twPhase: rnd()*Math.PI*2, twSpeed: 0.001 + rnd()*0.002};
  }

  // A halo with no white heart: pure colour from the centre out, so a wide
  // bloom (an ornament's body, the star's corona, the moon's sky) reads as its
  // own hue and never as a white smear. Same size as the shared sprite, baked
  // once per palette shift beside it.
  function makeTreeBloom(r, g, b, into){
    const c = tools.spriteCanvas(into);
    const gx = c.getContext('2d');
    const half = tools.GLOW_PX/2;
    const rg = gx.createRadialGradient(half,half,0,half,half,half);
    rg.addColorStop(0,    'rgba('+r+','+g+','+b+',0.95)');
    rg.addColorStop(0.3,  'rgba('+r+','+g+','+b+',0.5)');
    rg.addColorStop(0.65, 'rgba('+r+','+g+','+b+',0.12)');
    rg.addColorStop(1,    'rgba('+r+','+g+','+b+',0)');
    gx.fillStyle = rg;
    gx.fillRect(0,0,tools.GLOW_PX,tools.GLOW_PX);
    return c;
  }
  // Same baking the mesh does, on its own key. The ice and mushroom sprites
  // don't follow the mood — ice is ice, and the mushrooms stay violet. Every
  // tint is baked at full saturation: the brightness comes from the white heart
  // of the sprite, so the colour round it can stay pure.
  function ensureTreeSprites(centre){
    if(!treeIceSprite){
      const ice = tools.hslToRgb(192, 0.9, 0.8);
      treeIceSprite  = tools.glowSprite(...ice);
      treeIceBloom   = makeTreeBloom(...ice);
      treeMushSprite = tools.glowSprite(...tools.hslToRgb(275, 1, 0.62));
    }
    if(typeof treeSpriteKey === 'number' &&
       Math.abs(((centre - treeSpriteKey + 540) % 360) - 180) <= 5) return;
    const hadS = treeSprites || [], hadB = treeBlooms || [];   // painted over, not replaced (see spriteCanvas)
    treeSprites = []; treeBlooms = [];
    for(let i=0;i<TREE_TINTS;i++){
      const hue = centre + (i/(TREE_TINTS-1) - 0.5)*2*tools.MOOD_SPREAD;
      const c = tools.hslToRgb(hue, 1, 0.56);
      treeSprites.push(tools.glowSprite(...c, hadS[i]));
      treeBlooms.push(makeTreeBloom(...c, hadB[i]));
    }
    const sc = tools.hslToRgb(treeStarHue(centre), 1, 0.6);
    treeSprites.push(tools.glowSprite(...sc, hadS[TREE_TINTS]));   // [TREE_TINTS] = the star's
    treeBlooms.push(makeTreeBloom(...sc, hadB[TREE_TINTS]));
    treeSpriteKey = centre;
  }
  // The star sits at the far end of the family from the tree it tops: violet
  // over a quiet green-teal tree, cyan-teal over a chorus's violet one. It's
  // the one thing in the frame that is never the branches' colour, which is
  // what makes it read as a star and not as the tallest light.
  function treeStarHue(centre){ return 285 - (centre - tools.MOOD_COOL_HUE)*0.78; }
  function treeSprite(tint){ return tint < 0 ? treeIceSprite : treeSprites[tint]; }

  // A kick lands at the base of the main tree. The light it starts is one
  // object with a clock; everything it lights along the way is read off that
  // clock at paint time — there is no per-branch signal to create, move or free.
  function treeIgnite(strength, at){
    if(!treeMain) return;
    const now = at === undefined ? performance.now() : at;
    treeLastIgnite = now;
    if(treeMain.pulses.length >= TREE_MAX_PULSES) return;
    treeMain.pulses.push({t0: now, strength, id: ++treePulseId, arrived: false});
    treeMain.trunkLit += (1 - treeMain.trunkLit)*0.15*strength;
  }

  // Paint one tree at the current treeCX/treeBaseY/treeS, at weight `k`.
  // `env` is the frame's settled reads, computed once in drawTree.
  function paintTree(tree, now, k, env){
    const {g, sc, vSteady, surge, beat, trebLvl, msPerUnit, slow, calm, trunkC, branchC, iceC, starC, hc, fin, lightK} = env;
    const lift = fin*0.25;   // the finale lifts every resting level together

    // --- roots ---
    const rootGrow = tools.clamp01(g/0.18);
    ctx.lineWidth = 0.9*sc;
    for(const r of tree.roots){
      const frac = tools.clamp01((rootGrow - r.start)/(1 - Math.min(0.7, r.start)));
      if(frac <= 0) continue;
      ctx.strokeStyle = 'rgba(' + trunkC + ',' + ((0.34 + r.bright*0.2 + tree.trunkLit*0.15 + lift*0.4)*k).toFixed(3) + ')';
      treeStrokePoly(r.pts, frac, false);
    }
    if(rootGrow >= 1){
      for(const nd of tree.rootNodes){
        const tw = 0.5 + 0.5*Math.sin(now*nd.twSpeed + nd.twPhase);
        const rr = (1.5 + nd.size*1.2 + tw*0.6)*sc;
        treePt(nd.x, nd.y, false);
        ctx.globalAlpha = (0.45 + tw*0.35 + tree.trunkLit*0.25 + lift)*k;
        ctx.drawImage(treeSprites[1], TX - rr*2.4, TY - rr*2.4, rr*4.8, rr*4.8);
      }
      ctx.globalAlpha = 1;
    }

    // --- mushrooms ---
    const mushA = tools.clamp01((g - 0.16)/0.12);
    if(mushA > 0 && tree.mush.length){
      ctx.lineWidth = 1.2*sc;
      const mushC = tools.hslToRgb(275, 1, 0.66).join(',');
      for(const m of tree.mush){
        const tw = 0.6 + 0.4*Math.sin(now*m.twSpeed + m.twPhase);
        treePt(m.x, m.y, false); const bx = TX, by = TY;
        treePt(m.x, m.y + m.h, false); const tx = TX, ty = TY;
        const a = (0.42 + tw*0.3 + vSteady*0.15 + lift*0.5)*mushA*k;
        ctx.strokeStyle = 'rgba(' + mushC + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.beginPath(); ctx.arc(tx, ty, m.r*treeS, Math.PI, Math.PI*2); ctx.closePath(); ctx.stroke();
        const rr = (3.2 + tw*1.6)*sc;
        ctx.globalAlpha = Math.min(1, a*1.2);
        ctx.drawImage(treeMushSprite, tx - rr*2.4, ty - rr*2.4, rr*4.8, rr*4.8);
      }
      ctx.globalAlpha = 1;
    }

    // --- trunk: up in the first fifth of the growth ---
    const trunkFrac = tools.clamp01(g/0.2);
    // A wide soft halo under the braid first, so the trunk glows as a column
    // of light rather than a bundle of wires. One extra stroke per strand.
    ctx.lineWidth = 6*sc;
    ctx.strokeStyle = 'rgba(' + trunkC + ',' + ((0.08 + tree.trunkLit*0.1 + vSteady*0.04 + lift*0.1)*k).toFixed(3) + ')';
    for(const s of tree.trunk) treeStrokePoly(s, trunkFrac, true);
    ctx.lineWidth = 2.4*sc;
    for(let i=0;i<tree.trunk.length;i++){
      const a = (0.5 + (i % 2)*0.08 + tree.trunkLit*0.3 + vSteady*0.15 + lift*0.6)*k;
      ctx.strokeStyle = 'rgba(' + trunkC + ',' + a.toFixed(3) + ')';
      treeStrokePoly(tree.trunk[i], trunkFrac, true);
    }

    // --- branches, in growth order: trunk end first, tips last ---
    for(const b of tree.branches){
      const start = 0.2 + b.growAt*0.64;
      b.frac = tools.clamp01((g - start)/0.16);
      if(b.frac <= 0) continue;
      const a = (TREE_BR_ALPHA[b.depth] + b.lit*0.25 + b.glow*0.6 + vSteady*0.12 + surge*0.1 + lift*0.5)*b.scaleA*k;
      if(b.depth === 0 && tree === treeMain){
        // The main limbs get the trunk's halo too — twenty strokes on the
        // front tree only, and the silhouette glows instead of being drawn.
        ctx.strokeStyle = 'rgba(' + branchC + ',' + (a*0.16).toFixed(3) + ')';
        ctx.lineWidth = 6*sc;
        treeStrokePoly(b.pts, b.frac, true);
      }
      ctx.strokeStyle = 'rgba(' + branchC + ',' + Math.min(0.95, a).toFixed(3) + ')';
      ctx.lineWidth = TREE_BR_WIDTH[b.depth]*sc;
      treeStrokePoly(b.pts, b.frac, true);
    }

    // --- the light in transit: every pulse, read off its clock ---
    for(const p of tree.pulses){
      const lt0 = now - p.t0;
      // out through the roots
      const fr = lt0/(TREE_ROOT_MS*(1 + calm*0.8)/slow);
      if(fr < 1){
        const rr = (3 + p.strength*3.5)*sc;
        ctx.globalAlpha = Math.min(1, p.strength*(1 - fr)*0.9)*k;
        for(const r of tree.roots){
          if(r.start > 0) continue;                      // the main roots only — enough
          treeAlong(r.pts, fr, false);
          ctx.drawImage(treeSprites[1], TX - rr*2.4, TY - rr*2.4, rr*4.8, rr*4.8);
        }
      }
      // up the trunk — a ring of light climbing the braid
      const ft = lt0/(TREE_TRUNK_H*msPerUnit);
      if(ft < trunkFrac){
        const rr = (3.6 + p.strength*4.5)*sc;
        ctx.globalAlpha = Math.min(1, p.strength)*k;
        for(const s of tree.trunk){
          treeAlong(s, ft, true);
          ctx.drawImage(treeSprites[2], TX - rr*2.4, TY - rr*2.4, rr*4.8, rr*4.8);
        }
      }
      // out along the branches that exist yet
      for(const b of tree.branches){
        if(b.frac <= 0) continue;
        const lt = lt0 - b.delayU*msPerUnit;
        if(lt < 0) continue;
        const dur = b.len*msPerUnit;
        const st = p.strength*TREE_DEPTH_DECAY[b.depth];
        if(lt >= dur){
          if(b.lastPulse !== p.id){                      // the light has been through: remember it
            b.lastPulse = p.id;
            b.lit += (1 - b.lit)*0.13*st;
          }
          continue;
        }
        const f = lt/dur;
        b.glow = Math.max(b.glow, st);
        treeAlong(b.pts, Math.min(f, b.frac), true);
        const rr = (3 + st*4.5)*sc*(0.7 + 0.3*b.scaleA);
        ctx.globalAlpha = Math.min(1, st*(1 - f*0.35)*b.scaleA)*k;
        ctx.drawImage(treeSprites[b.tint], TX - rr*2.4, TY - rr*2.4, rr*4.8, rr*4.8);
      }
    }
    ctx.globalAlpha = 1;

    // --- the lights on the branches ---
    for(const nd of tree.nodes){
      const b = nd.br;
      const appear = tools.clamp01((b.frac - 0.7)/0.3);
      if(appear <= 0) continue;
      const tw = 0.55 + 0.45*Math.sin(now*nd.twSpeed + nd.twPhase);
      const a = Math.min(1, (0.36 + tw*0.3 + trebLvl*0.2 + vSteady*0.25 + surge*0.15 + b.lit*0.3 + b.glow*0.42 + lift)*b.scaleA*appear*k);
      const rr = (2.1 + nd.size*1.7 + tw*0.9 + vSteady*1.4 + surge*0.8 + b.lit*1.0 + b.glow*1.4 + fin*1.0)*sc*lightK;
      treePt(nd.x, nd.y, true);
      ctx.globalAlpha = a;
      ctx.drawImage(treeSprite(nd.tint), TX - rr*2.4, TY - rr*2.4, rr*4.8, rr*4.8);
    }
    ctx.globalAlpha = 1;

    // --- ornaments: a thread, a wireframe sphere, a light at every vertex ---
    ctx.lineWidth = 1.1*sc;
    for(const o of tree.ornaments){
      const b = o.br;
      const appear = tools.clamp01((b.frac - 0.8)/0.2);
      if(appear <= 0) continue;
      treePt(o.ax, o.ay, true); const ax = TX, ay = TY;
      treePt(o.x, o.y, true);   const cx = TX, cy = TY;
      const R = o.r*treeS*(1 + vSteady*0.12 + surge*0.08 + fin*0.06);
      const col = o.ice ? iceC : tools.hslToRgb(hc + o.hueOff, 1, 0.6).join(',');
      const a = (0.5 + vSteady*0.45 + surge*0.3 + b.lit*0.15 + b.glow*0.3 + lift)*appear*k;
      ctx.strokeStyle = 'rgba(' + col + ',' + Math.min(0.95, a).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy - R); ctx.stroke();
      const n = o.angles.length, rot = now*o.spin*slow;
      for(let i=0;i<n;i++){
        const an = o.angles[i] + rot;
        o.px[i] = cx + Math.cos(an)*R; o.py[i] = cy + Math.sin(an)*R;
      }
      ctx.beginPath();
      for(let i=0;i<n;i++){
        const j = (i + 1) % n, kk = (i + 3) % n;
        ctx.moveTo(cx, cy); ctx.lineTo(o.px[i], o.py[i]); ctx.lineTo(o.px[j], o.py[j]);
        ctx.moveTo(o.px[i], o.py[i]); ctx.lineTo(o.px[kk], o.py[kk]);
      }
      ctx.stroke();
      // The body: the sphere filled with its own colour, so it reads as a
      // jewel with light inside it and not an empty cage. One fill.
      ctx.fillStyle = 'rgba(' + col + ',' + (a*0.22).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(o.px[0], o.py[0]);
      for(let i=1;i<n;i++) ctx.lineTo(o.px[i], o.py[i]);
      ctx.closePath(); ctx.fill();
      const sp = o.ice ? treeIceSprite : treeSprites[o.tint];
      const bl = o.ice ? treeIceBloom : treeBlooms[o.tint];
      const rv = 1.8*sc;
      ctx.globalAlpha = Math.min(1, a*1.3);
      for(let i=0;i<n;i++) ctx.drawImage(sp, o.px[i] - rv*2.4, o.py[i] - rv*2.4, rv*4.8, rv*4.8);
      // A wide bloom in pure colour round the whole jewel, and a hot heart.
      const rc = (4.5 + vSteady*3.5 + surge*3 + b.glow*2.5 + fin*2.5)*sc;
      ctx.globalAlpha = Math.min(1, a*1.5);
      ctx.drawImage(bl, cx - rc*2.4, cy - rc*2.4, rc*4.8, rc*4.8);
      const rk = rc*0.45;
      ctx.globalAlpha = Math.min(1, a*0.9);
      ctx.drawImage(sp, cx - rk*2.4, cy - rk*2.4, rk*4.8, rk*4.8);
    }
    ctx.globalAlpha = 1;

    // --- the star: an eight-point outline over a lattice of spokes and chords.
    // The last thing to arrive — with a song, it's whole when the music is. ---
    const starA = tools.clamp01((g - 0.86)/0.14);
    if(starA > 0){
      treePt(tree.star.x, tree.star.y, false); const sx = TX, sy = TY;
      const R = tree.star.r*treeS*(1 + tree.starFlash*0.12 + beat*0.03 + surge*0.06 + fin*0.1)*(0.6 + 0.4*starA);
      const a = (0.6 + beat*0.15 + tree.starFlash*0.45 + surge*0.3 + vSteady*0.1 + fin*0.3)*starA*k;
      ctx.strokeStyle = 'rgba(' + starC + ',' + Math.min(1, a).toFixed(3) + ')';
      ctx.lineWidth = 1.5*sc;
      const ox = [], oy = [], ix = [], iy = [];
      for(let i=0;i<8;i++){
        const ao = -Math.PI/2 + i*Math.PI/4, ai = ao + Math.PI/8;
        ox.push(sx + Math.cos(ao)*R);      oy.push(sy + Math.sin(ao)*R);
        ix.push(sx + Math.cos(ai)*R*0.45); iy.push(sy + Math.sin(ai)*R*0.45);
      }
      ctx.beginPath();
      ctx.moveTo(ox[0], oy[0]);
      for(let i=0;i<8;i++){ ctx.lineTo(ix[i], iy[i]); ctx.lineTo(ox[(i + 1) % 8], oy[(i + 1) % 8]); }
      for(let i=0;i<8;i++){
        ctx.moveTo(sx, sy); ctx.lineTo(ox[i], oy[i]);                                    // spokes
        ctx.moveTo(ix[i], iy[i]); ctx.lineTo(ix[(i + 1) % 8], iy[(i + 1) % 8]);          // inner octagon
        ctx.moveTo(ox[i], oy[i]); ctx.lineTo(ox[(i + 3) % 8], oy[(i + 3) % 8]);          // the octagram
      }
      ctx.stroke();
      const rt = 2.2*sc;
      ctx.globalAlpha = Math.min(1, a*1.3);
      for(let i=0;i<8;i++) ctx.drawImage(treeIceSprite, ox[i] - rt*2.4, oy[i] - rt*2.4, rt*4.8, rt*4.8);
      // A wide corona in the star's own colour — pure, no white in it — then a
      // tighter glow, then a small white heart so the centre still burns
      // hotter than anything on the tree.
      const rh = (14 + tree.starFlash*14 + beat*3 + surge*7 + fin*16)*sc;
      ctx.globalAlpha = Math.min(1, (0.7 + tree.starFlash*0.5 + surge*0.3 + fin*0.4)*starA*k);
      ctx.drawImage(treeBlooms[TREE_TINTS], sx - rh*2.4, sy - rh*2.4, rh*4.8, rh*4.8);
      const rg = rh*0.5;
      ctx.globalAlpha = Math.min(1, (0.6 + tree.starFlash*0.5 + surge*0.2)*starA*k);
      ctx.drawImage(treeSprites[TREE_TINTS], sx - rg*2.4, sy - rg*2.4, rg*4.8, rg*4.8);
      const rw = rh*0.22;
      ctx.globalAlpha = Math.min(1, (0.5 + tree.starFlash*0.4 + fin*0.3)*starA*k);
      ctx.drawImage(treeIceSprite, sx - rw*2.4, sy - rw*2.4, rw*4.8, rw*4.8);
      ctx.globalAlpha = 1;

      // A chorus landing — or, in the finale, every few seconds — sends one
      // ring out from the star. One circle, fading.
      if(tree.ringAt > 0){
        const t = (now - tree.ringAt)/(2600*(1 + calm*0.5)/slow);
        if(t < 1){
          ctx.strokeStyle = 'rgba(' + starC + ',' + ((1 - t)*(1 - t)*(0.55 + fin*0.15)*k).toFixed(3) + ')';
          ctx.lineWidth = (3 - t*2)*sc;
          ctx.beginPath(); ctx.arc(sx, sy, t*treeS*1.1, 0, Math.PI*2); ctx.stroke();
        } else tree.ringAt = 0;
      }
    }
  }

  // --- The moon: a sphere that is also a network. Nodes on a latitude/
  // longitude grid, each wired to its four neighbours, turning slowly on a
  // tilted axis, with a band of signal drifting round it. It hangs off the
  // star by one faint wire: a thought that reaches the star carries on up the
  // wire, and the moon fires when it arrives — so a kick's path is roots,
  // trunk, branches, star, moon. Projected orthographically: the far side is
  // drawn, but dim, which is what makes it read as a sphere and not a disc. ---
  function buildTreeMoon(){
    const lats = reduce ? 5 : 7, lons = reduce ? 12 : 16, nodes = [];
    for(let i=0;i<lats;i++){
      const lat = -Math.PI/2 + (i + 1)/(lats + 1)*Math.PI;
      for(let j=0;j<lons;j++){
        const lon = j/lons*Math.PI*2 + (i % 2)*Math.PI/lons;   // rings offset, so the links zigzag
        nodes.push({lat, lon, cl: Math.cos(lat), sl: Math.sin(lat), x: 0, y: 0, z: 0, w: 0,
                    tw: Math.random()*Math.PI*2});
      }
    }
    // the poles, wired to the top and bottom rings
    nodes.push({lat: -Math.PI/2, lon: 0, cl: 0, sl: -1, x: 0, y: 0, z: 0, w: 0, tw: 0});
    nodes.push({lat:  Math.PI/2, lon: 0, cl: 0, sl:  1, x: 0, y: 0, z: 0, w: 0, tw: 1});
    const links = [];
    for(let i=0;i<lats;i++){
      for(let j=0;j<lons;j++){
        const a = i*lons + j;
        links.push([a, i*lons + (j + 1) % lons]);
        if(i + 1 < lats) links.push([a, (i + 1)*lons + j]);
        if(i === 0) links.push([a, lats*lons]);
        if(i === lats - 1) links.push([a, lats*lons + 1]);
      }
    }
    treeMoon = {nodes, links, tilt: 0.42, spin: 0.00005, wavePhase: Math.random()*Math.PI*2,
                pulses: [], flash: 0, wire: []};
  }

  function drawTreeMoon(now, dt, env, S, cx, baseY, w, h){
    const M = treeMoon;
    if(!M) return;
    const {g, world, sc, slow, calm, iceC, starC, fin, beat, vSteady} = env;
    const R = S*0.11;
    // Off to the right of the star, but never off the screen: on a narrow
    // canvas it comes in toward the centre, where the canopy is thinnest.
    const mx = cx + Math.min(S*0.62, w*0.5 - R*1.6), my = baseY - S*0.98;
    const ang = now*M.spin*slow, ct = Math.cos(M.tilt), st = Math.sin(M.tilt);
    const wave = now*0.0004*slow + M.wavePhase;
    for(const n of M.nodes){
      const lon = n.lon + ang;
      const x = n.cl*Math.sin(lon), z = n.cl*Math.cos(lon), y = n.sl;
      n.x = mx + x*R;
      n.y = my - (y*ct - z*st)*R;
      n.z = y*st + z*ct;                                   // +1 = facing us
      n.w = Math.pow(0.5 + 0.5*Math.cos(lon*2 - wave), 7); // the band of signal going round
    }
    M.flash *= Math.pow(0.997, dt);
    const moonA = (0.35 + g*0.5 + fin*0.2)*(1 + M.flash*0.8)*world;
    if(moonA <= 0.001) return;

    // halo, in the star's colour and pure, as the sky behind a lit moon
    const rh = R*1.05*(1 + M.flash*0.35 + fin*0.1);
    ctx.globalAlpha = Math.min(1, moonA*0.6);
    ctx.drawImage(treeBlooms[TREE_TINTS], mx - rh*2.4, my - rh*2.4, rh*4.8, rh*4.8);
    ctx.globalAlpha = 1;

    // links: the far side first and faint, then the near side, in the star's
    // colour so the moon is a coloured thing in the sky and not a grey cage
    ctx.lineWidth = 1.0*sc;
    for(let pass=0;pass<2;pass++){
      ctx.beginPath();
      for(const [a, b] of M.links){
        const na = M.nodes[a], nb = M.nodes[b];
        const front = (na.z + nb.z) > 0;
        if(front !== (pass === 1)) continue;
        ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y);
      }
      ctx.strokeStyle = 'rgba(' + starC + ',' + (moonA*(pass ? 0.75 : 0.22)).toFixed(3) + ')';
      ctx.stroke();
    }
    // nodes: brighter the nearer they face, in the star's colour, and the band
    // of signal lights them ice-white as it passes
    for(const n of M.nodes){
      const d = (n.z + 1)/2;
      const tw = 0.6 + 0.4*Math.sin(now*0.0012 + n.tw);
      const rr = (1.3 + d*1.8 + n.w*1.8 + M.flash*1.2)*sc;
      ctx.globalAlpha = Math.min(1, moonA*(0.2 + d*0.7)*tw + M.flash*0.5*d);
      ctx.drawImage(treeSprites[TREE_TINTS], n.x - rr*2.4, n.y - rr*2.4, rr*4.8, rr*4.8);
      if(n.w > 0.05){
        ctx.globalAlpha = Math.min(1, n.w*0.9*d*moonA*1.8);
        ctx.drawImage(treeIceSprite, n.x - rr*2.4, n.y - rr*2.4, rr*4.8, rr*4.8);
      }
    }
    ctx.globalAlpha = 1;

    // the wire from the star, once there is a star
    const starA = tools.clamp01((g - 0.86)/0.14);
    if(starA <= 0 || !treeMain){ M.pulses.length = 0; return; }
    treePt(treeMain.star.x, treeMain.star.y, false); const sx = TX, sy = TY;
    const dx = mx - sx, dy = my - sy, len = Math.sqrt(dx*dx + dy*dy) || 1;
    const ex = mx - dx/len*R, ey = my - dy/len*R;         // meets the moon at its limb
    const bx = (sx + ex)/2 - dy/len*len*0.10, by = (sy + ey)/2 + dx/len*len*0.10;   // a gentle bow
    const wire = M.wire;
    wire.length = 0;
    for(let i=0;i<=14;i++){
      const t = i/14, u = 1 - t;
      wire.push({x: u*u*sx + 2*u*t*bx + t*t*ex, y: u*u*sy + 2*u*t*by + t*t*ey});
    }
    let wireGlow = 0;
    for(const p of M.pulses) wireGlow = Math.max(wireGlow, 1 - Math.abs(p.f - 0.5)*2);
    ctx.strokeStyle = 'rgba(' + starC + ',' + ((0.12 + wireGlow*0.5 + fin*0.08)*starA).toFixed(3) + ')';
    ctx.lineWidth = (0.9 + wireGlow*1.2)*sc;
    ctx.beginPath();
    ctx.moveTo(wire[0].x, wire[0].y);
    for(let i=1;i<wire.length;i++) ctx.lineTo(wire[i].x, wire[i].y);
    ctx.stroke();
    // thoughts on their way up
    const dur = 1100*(1 + calm*0.5)/slow;
    for(let i=M.pulses.length-1;i>=0;i--){
      const p = M.pulses[i];
      p.f = (now - p.t0)/dur;
      if(p.f < 0) continue;
      if(p.f >= 1){ M.flash = Math.min(1, M.flash + p.strength*0.8); M.pulses.splice(i, 1); continue; }
      const f = 1 - Math.pow(1 - p.f, 2);                 // leaves fast, settles in
      const u = 1 - f;
      const x = u*u*sx + 2*u*f*bx + f*f*ex, y = u*u*sy + 2*u*f*by + f*f*ey;
      const rr = (3.2 + p.strength*3.5)*sc;
      ctx.globalAlpha = Math.min(1, p.strength*starA);
      ctx.drawImage(treeSprites[TREE_TINTS], x - rr*2.4, y - rr*2.4, rr*4.8, rr*4.8);
    }
    ctx.globalAlpha = 1;
  }

  function drawTree(now, f){
    const voiceLvl = f.voice, trebLvl = f.treble;
    const w = f.w, h = f.h;
    reduce = !!f.reduce;
    if(w < 2 || h < 2) return;
    if(!treeBuilt) buildTreeScene(now);
    if(!treeMain) return;
    const dt = Math.max(0, Math.min(64, now - (drawTree._last || now)));
    drawTree._last = now;
    const slow = reduce ? 0.55 : 1;
    ensureTreeSprites(f.moodHue);

    // --- the song, settled. Same reads the other scenes take: the voice over
    // ~1s, the tempo as "how calm", the section surge eased in. ---
    drawTree._v = drawTree._v || 0;
    drawTree._v += (voiceLvl - drawTree._v)*0.035;
    const vSteady = drawTree._v;
    const calmTarget = f.beatMs ? tools.clamp01((f.beatMs - 545)/315) : 0.6;
    if(drawTree._calm === undefined) drawTree._calm = calmTarget;
    drawTree._calm += (calmTarget - drawTree._calm)*0.01;
    const calm = drawTree._calm;
    drawTree._surge = drawTree._surge || 0;
    drawTree._surge += (f.surge - drawTree._surge)*0.12;
    const surge = drawTree._surge;
    const beat = tools.beat(now);

    // --- how grown the world is. With a song: where the song is. Without: a
    // grow-in on its own clock. Either way eased, so a seek or a new track
    // grows or withdraws over several seconds rather than snapping. ---
    const P = f.player;                                 // the song's player as it stands (null: there is none yet)
    const hasSong = !!(P && P.loaded && P.len > 0);
    let arcTarget;
    if(hasSong){
      const prog = tools.clamp01(P.at/P.len);
      arcTarget = TREE_SONG_START + (1 - TREE_SONG_START)*prog;
    } else {
      arcTarget = tools.clamp01((now - buildTreeScene._bornAt)/TREE_GROW_MS);
    }
    if(reduce) arcTarget = hasSong ? arcTarget : 1;
    const ease = 1 - Math.pow(0.993, dt);              // ~5s to close most of a gap
    treeArc += (arcTarget - treeArc)*ease;
    if(arcTarget > treeArc && arcTarget - treeArc < 0.002) treeArc = arcTarget;
    const g = treeArc;
    // The sky, the moon and the fireflies come up with the first quarter of the
    // growth, so a world grown from nothing starts as nothing — a seed in the
    // dark — and the sky arrives around the tree rather than waiting for it.
    const world = tools.clamp01(g/0.25);
    // The finale: the song has ended (or is in its last breath) and the form is
    // complete. Everything lifts together, and the star keeps sending rings.
    const finTarget = hasSong && (P.ended || P.at/P.len > 0.985) ? 1 : 0;
    treeFinale += (finTarget - treeFinale)*(1 - Math.pow(0.996, dt));
    const fin = treeFinale;

    // --- layout: fit the canopy, centre the whole thing roots-to-star ---
    const S = Math.min(h*0.74, w*0.95/TREE_WIDTH_U);
    const cx = w*0.5, baseY = h*0.5 + S*0.45;
    const sc = Math.max(0.7, Math.min(1.5, S/720));   // line/sprite scale with the tree
    // On a phone the tree is small but the sprite floor isn't, so the lights
    // in the top tiers pile on each other and stack to white. They shrink a
    // little more than the lines do as the tree gets small.
    const lightK = 0.75 + 0.25*tools.clamp01((S - 300)/400);
    treeSwayT = now*0.00030*slow;
    treeSwayAmp = (0.014 + vSteady*0.02)*(reduce ? 0.4 : 1);
    // How long a pulse takes to travel one unit of wood. ~1s on a quick track,
    // ~1.8s on a ballad — the whole climb from base to star on a 64 BPM song
    // takes about a second and a half, which you can follow with your eye.
    const msPerUnit = 1000*(1 + calm*0.8)/slow;

    // --- advance the main tree ---
    const T = treeMain;
    for(let i=T.pulses.length-1;i>=0;i--){
      const p = T.pulses[i];
      if(now - p.t0 > (T.maxDelayU + 0.5)*msPerUnit + 1500){ T.pulses.splice(i, 1); continue; }
      if(!p.arrived && now - p.t0 >= TREE_TRUNK_H*msPerUnit){
        p.arrived = true;                               // the thought reaches the star
        T.starFlash = Math.min(1, T.starFlash + p.strength*0.6);
        // ...and, if the star is there to pass it on, goes up the wire to the moon
        if(treeMoon && treeArc >= 0.86 && treeMoon.pulses.length < 6){
          treeMoon.pulses.push({t0: now + 180, strength: p.strength, f: -1});
        }
      }
    }
    for(const b of T.branches){
      b.glow *= Math.pow(0.9955, dt);
      b.lit  *= Math.pow(0.9999985, dt);                // ~7.5 min half-life, as the mesh
    }
    T.trunkLit  *= Math.pow(0.9999985, dt);
    T.starFlash *= Math.pow(0.9985, dt);               // ~half a second to let go — a flare, not a blink
    // Alive while nothing's playing — a pulse every five seconds or so, so the
    // tree is visibly a living thing while you choose — and a trickle under a
    // song, where the kick is the input and the scene's job is to answer it.
    const playing = f.playing;
    const spontRate = (playing ? 0.00003 : 0.00022)*(1 - calm*0.4)*(reduce ? 0.4 : 1);
    if(g >= 0.3 && now - treeLastIgnite > 1500*(1 + calm) && Math.random() < spontRate*dt){
      treeIgnite(0.6 + Math.random()*0.3, now);
    }
    if(f.surge > 0.9 && now - (drawTree._surgeAt || 0) > 6000){
      drawTree._surgeAt = now;
      T.ringAt = now;
      T.starFlash = 1;
    }
    // In the finale the star rings on its own, and the tree keeps thinking.
    if(fin > 0.5 && now - (drawTree._finRingAt || 0) > 4200*(1 + calm*0.5)){
      drawTree._finRingAt = now;
      T.ringAt = now;
      T.starFlash = Math.max(T.starFlash, 0.7);
      treeIgnite(0.9, now);
    }

    // --- colours, once per frame ---
    const hc = f.moodHue;
    const trunkC  = tools.hslToRgb(hc - 22, 1, 0.56).join(',');   // the cooler side of the family
    const branchC = tools.hslToRgb(hc + 6,  1, 0.58).join(',');
    const iceC    = tools.hslToRgb(192, 0.9, 0.82).join(',');
    const starC   = tools.hslToRgb(treeStarHue(hc), 1, 0.64).join(',');
    const env = {g, world, sc, vSteady, surge, beat, trebLvl, msPerUnit, slow, calm, trunkC, branchC, iceC, starC, hc, fin, lightK};

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // --- the sky: stars, brightening as the world grows ---
    const skyA = (0.5 + g*0.45 + fin*0.2)*world;
    for(const st of treeStars){
      const tw = 0.5 + 0.5*Math.sin(now*st.twSpeed + st.twPhase);
      const rr = st.size*(1.0 + tw*0.6)*sc;
      ctx.globalAlpha = (0.28 + tw*0.5)*skyA;
      ctx.drawImage(treeSprite(st.tint), st.x01*w - rr*2.4, st.y01*h - rr*2.4, rr*4.8, rr*4.8);
    }
    ctx.globalAlpha = 1;

    // --- aurora: faint at the start of a song, full by the end. Each ribbon
    // is the same wavy path stroked three times, wide to narrow, so it feathers
    // out at the edges instead of reading as a flat band. ---
    const auroraA = (0.03 + g*0.045 + fin*0.03 + vSteady*0.05 + surge*0.03)*world;
    for(const rb of treeAurora){
      const col = tools.hslToRgb(hc + rb.hueOff, 1, 0.5).join(',');
      const ph = rb.phase + now*rb.speed*slow;
      ctx.beginPath();
      for(let i=0;i<=24;i++){
        const x01 = -0.05 + i/24*1.1;
        const y = (rb.y01 + Math.sin(x01*rb.freq*Math.PI*2 + ph)*rb.amp + Math.sin(x01*7.3 - ph*1.7)*rb.amp*0.3)*h;
        if(i === 0) ctx.moveTo(x01*w, y); else ctx.lineTo(x01*w, y);
      }
      for(let pass=0;pass<3;pass++){
        // a faint wide skirt, a middle, and a narrow bright core — a neon
        // ribbon with a soft edge rather than a flat band
        ctx.lineWidth = rb.width*h*[1, 0.55, 0.22][pass];
        ctx.strokeStyle = 'rgba(' + col + ',' + (auroraA*[0.2, 0.45, 1.2][pass]).toFixed(3) + ')';
        ctx.stroke();
      }
    }

    // --- the moon, behind the trees and wired to the star ---
    treeS = S; treeCX = cx; treeBaseY = baseY;
    drawTreeMoon(now, dt, env, S, cx, baseY, w, h);

    // --- the trees behind, then the tree ---
    for(const bt of treeBack){
      treeS = S*bt.scale;
      treeCX = cx + bt.side*bt.dist*S;
      treeBaseY = baseY + S*0.02;
      if(treeCX + treeS*0.55 < 0 || treeCX - treeS*0.55 > w) continue;   // off a narrow screen
      paintTree(bt, now, bt.k, {...env, sc: sc*bt.scale*1.3});
    }
    treeS = S; treeCX = cx; treeBaseY = baseY;
    paintTree(T, now, 1, env);

    // --- fireflies, rising through the whole scene ---
    const moteA = (0.25 + g*0.5 + fin*0.25)*(0.7 + vSteady*0.6)*world;
    for(let i=0;i<treeMotes.length;i++){
      const m = treeMotes[i];
      m.y01 -= m.vy*dt*slow;
      m.drift += m.driftSpeed*dt*slow;
      if(m.y01 < -0.05){ treeMotes[i] = treeNewMote(0, false); continue; }
      const tw = 0.5 + 0.5*Math.sin(now*m.twSpeed + m.twPhase);
      const x = (m.x01 + Math.sin(m.drift)*0.02)*w, y = m.y01*h;
      const rr = m.size*(1.2 + tw*0.7)*sc;
      ctx.globalAlpha = Math.min(1, (0.2 + tw*0.5)*moteA);
      ctx.drawImage(treeSprite(m.tint), x - rr*2.4, y - rr*2.4, rr*4.8, rr*4.8);
    }
    ctx.globalAlpha = 1;

    // --- floor warmth, so the trees stand on ground. One gradient per frame. ---
    const glowA = Math.min(0.32, 0.06 + f.energy*0.35 + f.chorus*0.1 + fin*0.08)*(0.25 + 0.75*world);
    const fg = ctx.createRadialGradient(w*0.5, baseY, 0, w*0.5, baseY, S*0.9 + fin*S*0.3);
    fg.addColorStop(0, 'rgba(' + tools.hslToRgb(hc - 22, 1, 0.5).join(',') + ',' + glowA.toFixed(3) + ')');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  return {
    frame(c, now, f){ ctx = c; drawTree(now, f); },
    // A kick lands at the base of the tree and the light climbs from there —
    // out through the roots, up the trunk, along the branches to the star.
    // Guarded in beats like the mesh: two hits inside half a beat are the
    // detector twitching, not two kicks.
    kick(hit, beatMs){
      if(hit.timestamp - treeLastBass < (beatMs || 900)*0.5) return;
      treeLastBass = hit.timestamp;
      treeIgnite(0.85 + Math.min(0.45, hit.ratio*0.1));
    },
    poke(strength){ treeIgnite(strength); },
    fresh(){ treeBuilt = false; },                  // grow a new tree
    needsBuild(){ return !treeBuilt; },
    build(f, now){ reduce = !!f.reduce; buildTreeScene(now); },
    state(){ const T = treeMain; return { built: treeBuilt, arc: treeArc, finale: treeFinale, reduce: reduce,
               branches: T ? T.branches.length : 0, pulses: T ? T.pulses.length : 0, trunkLit: T ? T.trunkLit : 0, starFlash: T ? T.starFlash : 0, ringAt: T ? (T.ringAt || 0) : 0,
               back: treeBack.length, stars: treeStars.length, motes: treeMotes.length, aurora: treeAurora.length, moon: !!treeMoon, moonPulses: treeMoon ? treeMoon.pulses.length : 0,
               sprites: treeSprites.length, blooms: treeBlooms.length, spriteKey: treeSpriteKey }; },
    main(){ return treeMain; },                     // (for a check: read, not changed)
  };
}

const api = { create, TREE_TRUNK_H, TREE_GROW_MS, TREE_ROOT_MS, TREE_TINTS, TREE_MAX_PULSES, TREE_SONG_START };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Tree = api;
})(typeof window !== 'undefined' ? window : globalThis);
