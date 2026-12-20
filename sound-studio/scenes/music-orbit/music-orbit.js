// Music Orbit 🪐 — a Visual Style of Sound Studio.
// A small, still solar system that listens. Nothing turns: each planet
// glows slowly with its own slice of the song, deep sounds near the sun and
// airy ones at the edge, and the sun is the bass, breathing and glowing with
// it. A calm, slow song turns the room romantic — warm pink and gold light,
// with faint threads tying the planets to each other — and a big section
// landing sends one soft shockwave ring out from the sun. Every signal the
// scene reads is settled on its own clock before anything on screen follows
// it, so nothing here jumps; with motion reduced the sun breathes less, the
// glows fade slower and the shockwave is a glow on the sun instead of a ring.
//
// This file is the whole scene: it reads nothing of the page's. The page
// makes one (MusicOrbit.create(document, tools, first)) the first time the
// style is chosen, and each frame hands it the canvas and the frame as every
// scene is given it (`f`: see sceneFrame in sound_studio.html). Of f it reads
//   w, h, scale   the screen, and the canvas's pixels to a point (its sky and its planets are painted for it)
//   reduce        Reduce Motion: no trips, no rings, slower glows
//   bass, voice, treble, level, freq, binHz   what the Sun and each planet listen to
//   chorus, warm, beatMs   a slow, calm song turns the room romantic
//   surgeAt       a big section landing: a shockwave, or a trip out
//   playing, player, mic, game   its opening from black and its ending (a song's own; not the microphone's, not the game's)
// `first` is how it starts: { wash, armed, landed, onScreen } — the DIM slider as
// it stands (% of black over the solar system), whether the song now playing
// opens from black, when its last note went (0: it has not), and onScreen():
// is Music Orbit the style on screen (asked when its solar system arrives,
// and before it is given back; not told: it is taken to be).
// Of the page's tools (lent as it is made) it uses clamp01, sstep, hslToRgb,
// bandLevel (a slice of the spectrum, as the page's own meters read it),
// loadOnce (its solar system's file, read once, by the page's own version)
// and wordsOn (are the lyrics showing: a soft dark pool sits behind them).
// What it gives back:
//   frame(ctx, now, f)   builds its planets if it has none, asks for its solar system if it has none (dark meanwhile), listens and paints
//   kick(hit)            the Sun takes the kick; a big one, in a loud song, is a shockwave
//   fresh()              a new arrangement of planets on its next frame
//   leave()              its solar system is given back a little after it has left the screen
//   openArm(fromStart)   the next song opens from black, if it starts from its beginning
//   landed(at)           the song's last note went (at: the frame clock's ms; 0: a new song)
//   wash(v)              the DIM slider
//   romance()            how romantic the room is, 0 to 1, eased (the page colours the lyrics' glow by it)
//   state(), inside()    what it holds, for a check
(function(root){
'use strict';

function create(doc, tools, first){
  first = first || {};
  const clamp01 = tools.clamp01, sstep = tools.sstep, hslToRgb = tools.hslToRgb, bandLevel = tools.bandLevel;
  const onScreen = typeof first.onScreen === 'function' ? first.onScreen : () => true;   // is Music Orbit the style on screen (the page knows)
  let ctx = null;                  // the canvas this frame is painted on (handed in with each frame)
  let fr = null;                   // the frame being drawn (handed in with each frame, and let go at its end: it is the page's)
  let viewW = 0, viewH = 0;        // the screen, as the last frame was told it (kept: the solar system's own canvas is asked its size between frames too)
  let orbitWash = Math.max(0, Math.min(100, +first.wash || 0));   // DIM: % of black over the whole solar system (the page's slider)
  const ORBIT_SIM_POOL = 0.6;      // how dark the soft pool behind the lyrics is (0 = none, 1 = black at its heart)
  const ORBIT_SIM_LIFT = 0.17;     // how far above the middle the Sun sits, as a share of the screen's height
  const ORBIT_PLANETS = 7;
  // The camera. The system is real 3D: the sun at the centre, each planet on
  // its own slightly tilted orbit, seen through a camera with perspective, so
  // near planets come out big and far ones shrink. Nothing turns: the camera
  // holds still and so do the planets. Each new arrangement sits the camera at
  // a new angle round the sun.
  const ORBIT_CAM_DIST = 3.4;         // camera distance, in widths of the outermost orbit
  const ORBIT_PITCH = 0.48;           // radians above the orbit plane
  // Each planet listens to its own slice of the song, deep to airy going
  // outwards (the sun is the deep bass itself), and glows slowly with it.
  const ORBIT_BANDS_HZ = [[60, 140], [140, 300], [300, 600], [600, 1200], [1200, 2400], [2400, 5000], [5000, 11000]];
  const ORBIT_GLOW_RISE = 0.45;       // seconds a planet takes to light up...
  const ORBIT_GLOW_FALL = 1.4;        // ...and to fade back — slow, so it glows rather than flickers
  let orbitBuilt = false, orbitPlanets = [], orbitRings = [];
  let orbitBg = null, orbitBgKey = '';            // the painted sky behind it, once per size
  let orbitSunCool = null, orbitSunWarm = null, orbitHalo = null;
  // The scene's own slow ears. loud is the loudness as the planets feel it,
  // loudSlow the song's running level (the romance reads that), bass the sun's
  // breath, high the twinkle; kick is the envelope of the last bass hit; quiet
  // counts how long the room has been silent; speed is where the orbits are
  // between stopped (0) and full flight (1+); romance is 0..1.
  const orbitEar = { loud: 0, loudSlow: 0, bass: 0, high: 0, kick: 0, quiet: 0, speed: 0, romance: 0, warm: 0, glow: 0, t: 0, surgeAt: 0, kickAt: 0, ringAt: 0, last: 0, yaw: 0 };

  // ---- The real solar system behind it: the solar system sim
  // (github.com/w00l23/solar-system), as solar-system.js — made from the sim by
  // tools/solar_bg.py. It is fetched the first time Music Orbit is chosen, draws
  // into a canvas of its own, and each frame that picture is laid into this one
  // with a dark wash over it, so the lyrics stay easy to read. Without WebGL
  // the hand-drawn planets below come back.
  const ORBIT_SIM = true;              // false: the hand-drawn planets, as before
  const ORBIT_SIM_PULSE = 0.06;        // how much a planet swells on a kick (0.06 = 6%)
  const ORBIT_SIM_SUN = 0.12;          // how much the Sun breathes with the bass
  const ORBIT_SIM_TILT = 0.62;         // the camera's height over the planets, in radians (the sim's own is 1.02)
  const orbitSim = { state: 'idle', api: null, tag: null, restTimer: 0 };   // idle → loading → ready | failed (and back to idle once given back: see orbitSimLeave)
  const ORBIT_SIM_KEEP_MS = 20000;   // how long after leaving Music Orbit its solar system is kept, in case it is chosen again (as Now Light's 3D picture is)
  // Each real planet listens to its own slice of the song, deep near the Sun and
  // airy at the edge (the same idea as the hand-drawn planets): it glows, and
  // swells a touch, while its slice rises above its usual level.
  const ORBIT_SIM_PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const ORBIT_SIM_BANDS_HZ = [[40, 90], [90, 180], [180, 350], [350, 700], [700, 1400], [1400, 2800], [2800, 5600], [5600, 11000]];
  const ORBIT_SIM_HUES = [30, 45, 200, 15, 32, 42, 185, 222];   // each one's own glow colour: rock, cloud, sea, rust, gas, gold, ice, deep blue
  const ORBIT_SIM_SWELL = 0.12;        // how much a planet swells while its slice is up (0.12 = 12%)
  // A big moment (a chorus or a drop landing) sends the whole system on a trip,
  // and then eases it back home. The trips take turns: first the sim's "through
  // the galaxy" flight, where the Sun carries the planets off through space and
  // each one draws its spiral behind it; next the true distances, where the
  // inner planets huddle by the Sun and the giants stand far out. Never with
  // motion reduced.
  const ORBIT_SIM_TRIPS = ['galaxy', 'true'];   // in turn; leave one out to keep only the other
  const ORBIT_SIM_TRIP_HOLD = 16000;   // ms out at the true distances (the sim eases in and out on its own)
  const ORBIT_SIM_GALAXY_HOLD = 150000;   // ← ms out on the galaxy flight: two full circles of the camera (Infinity: it stays until the song ends)
  const ORBIT_SIM_TRIP_REST = 30000;   // ms back home before the next trip
  // On the galaxy flight the camera goes slowly all the way round the moving
  // Sun and its planets, so the spirals are seen from every side. The Sun's
  // road climbs steeply out of the planets' plane (60 degrees), so a level
  // circle would only ever show the spirals side-on. The circle is tipped
  // instead, to pass in front of the Sun and behind it: from beside (a little
  // above the plane), round to the front (the Sun coming on, its spirals
  // stretching away behind it), beside again (a little below), round behind
  // (following it up its road), and back. The camera never rolls.
  // The camera keeps its distance. It only breathes: a few per cent nearer and
  // farther, over half a minute, like a slow swell. Nothing about the distance
  // is ever quick.
  // And the flight answers the song by how lively the song is. A slow or quiet
  // song (under about 100 BPM: a ballad, Pink Floyd) is calm: the slowest
  // circle, no camera movement on the beat at all, and the beat shows only as
  // light, the planets' glows swelling softly on the bass and glints running
  // along the spirals with the treble. A fast, loud song may have more: a
  // quicker circle, a slight slow lean in on strong beats, and on a big drop
  // the circling a little faster for a few seconds. The song's liveliness is
  // read over several seconds, so the scene never changes its mind suddenly.
  // With Reduce Motion there is no flight at all: no circle, no breathing, a
  // still view.
  const ORBIT_SIM_CIRCLE_S = [90, 60]; // ← seconds for one full circle of the camera: on a calm song … on a lively one (0: it only drifts, as at home)
  const ORBIT_SIM_CALM_BPM = 100, ORBIT_SIM_LIVELY_BPM = 125;   // ← at or under the first a song is calm; by the second (and loud) it is lively
  const ORBIT_SIM_BREATH = 0.06;       // ← the camera breathes this share of its distance nearer and farther (0: perfectly steady)...
  const ORBIT_SIM_BREATH_S = 25;       // ← ...once in and out in this many seconds
  const ORBIT_SIM_OFF_ROAD = 0.4;      // ← how far to one side of the road it passes, in front and behind, in radians (0: straight down the road, where the spirals close into rings)
  // the way the Sun goes through the galaxy (galactic longitude 90: RA 318.00, Dec +48.33, in Cygnus), in the sim's scene: x to the equinox, y to the ecliptic's pole
  const ORBIT_SIM_ROAD = [0.49411, 0.86229, 0.11099];
  const ORBIT_SIM_PUSH = 0.02;         // ← lively songs only: strong beats lean the camera in by this share of its distance, over a second or so (0: never)...
  const ORBIT_SIM_PUSH_DROP = 0.02;    // ← ...and a big drop by this much more, over ORBIT_SIM_DROP_S (0: never). A calm song has neither.
  const ORBIT_SIM_BASS_GLOW = [0.4, 0.6];   // ← how much the planets' glows swell on the bass: calm song … lively one (0: as at home)
  const ORBIT_SIM_SHIMMER = 0.7;       // ← how bright the glints on the spirals are with the treble (0: none)
  const ORBIT_SIM_SHIMMER_N = 9;       // ← glints on each spiral
  const ORBIT_SIM_DROP_SPEED = 1.8;    // ← lively songs only, a big drop: the circling goes this many times as fast...
  const ORBIT_SIM_DROP_S = 8;          // ← ...for about this long, eased in and out
  // A small screen (a phone held upright) shows the same solar system in a
  // quarter of the room. Left as it is on a desktop, the belts' thousands of
  // grains crowd into a bright grainy cloud, the spirals are hairlines and the
  // planets are specks. So as the screen's short side goes from 620 points down
  // to 390, the dust thins and softens, the lines widen, and the planets grow a
  // little and keep a soft glow of their own. At 620 and over nothing changes.
  const ORBIT_SIM_PHONE_PIXELS = 2.0e6;   // ← how many pixels the solar system is drawn with on a phone (1.3e6: as it was, softer and cheaper; 3e6: an iPhone's every pixel)
  const ORBIT_SIM_SMALL = [620, 390];     // ← the screen's short side, in points: from here … to here the small-screen look eases in
  const ORBIT_SIM_SMALL_DUST = 0.3;       // ← on a small screen: how bright the belts' dust is (1: as on a desktop)...
  const ORBIT_SIM_SMALL_GRAIN = 1.5;      // ← ...and how big each grain is drawn, so it is a soft dot and not a sharp one (1: as on a desktop)
  // Seen from the side the belts close into a thin band, and every grain lands
  // on the same few pixels: a bright, gritty streak across a phone. So on a
  // small screen the dust also dims as the eye comes down toward the planets'
  // plane, to this share of itself when the belts are seen edge-on.
  const ORBIT_SIM_SMALL_EDGE = 0.15;      // ← on a small screen, the dust seen edge-on (1: no dimmer than from above)
  const ORBIT_SIM_SMALL_LINE = 1.6;       // ← on a small screen: how wide the orbits and the spirals are drawn (1: as on a desktop)
  const ORBIT_SIM_SMALL_PLANET = 1.3;     // ← on a small screen: how big the planets are (1: as on a desktop)
  const ORBIT_SIM_SMALL_GLOW = 0.25;      // ← on a small screen: the soft glow every planet keeps, even when its part of the song is quiet (0: none)
  const orbitSimGlow = ORBIT_SIM_PLANETS.map(() => ({ peak: 0.05, avg: 0, glow: 0 }));
  const orbitSimTrip = { out: false, until: 0, back: -1e9, surge: 0, kind: '', n: 0 };
  const orbitSimCam = { on: false, th: 0, t: 0, side: [1, 0, 0], front: [0, 1, 0], push: 1, zoom: 0, breath: 0, lively: 0, hit: 0, beat: 0, bass: 0, treb: 0, trebPeak: 0.08, trebAvg: 0, dropAt: -1e9, surge: 0 };
  let orbitGlint = null;
  let orbitPoolG = null;
  function orbitSimTripTo(sim, kind, on){
    if(kind === 'galaxy') sim.debug.journey(on); else sim.debug.trueDistances(on);
  }
  function orbitSimApi(){
    if(orbitSim.state === 'ready') return orbitSim.api.ok() ? orbitSim.api : null;   // (a lost WebGL context: the hand-drawn planets)
    if(orbitSim.state !== 'idle') return null;
    orbitSim.state = 'loading';
    const phone = root.matchMedia && root.matchMedia('(pointer: coarse)').matches;
    // fewer pixels on a phone: the picture sits under the wash, and the studio draws over it.
    // But not too few. A phone's screen has three pixels to a point, and at 1.3
    // million the picture was drawn at two and stretched by half again to fit:
    // every planet and line a little blurred, every grain of dust a little
    // smeared. At 2 million it is drawn at about two and a half.
    orbitSim.budget = orbitSim.pixels = phone ? ORBIT_SIM_PHONE_PIXELS : 3.2e6;
    root.SOLAR_BG_OPTS = { pixels: orbitSim.budget, dpr: phone ? 3 : 2, el: ORBIT_SIM_TILT, az: Math.random()*Math.PI*2, lift: ORBIT_SIM_LIFT };
    // (Asked for by the page's own version, like every file of the studio's: the page's loadOnce, lent with its tools.)
    tools.loadOnce('scenes/music-orbit/solar-system.js', 'SolarBackdrop').then(sc => {
      const api = root.SolarBackdrop;
      if(api && api.canvas){
        Object.defineProperty(api.canvas, 'clientWidth', { configurable: true, get: ()=> viewW });
        Object.defineProperty(api.canvas, 'clientHeight', { configurable: true, get: ()=> viewH });
        api.resize();
      }
      orbitSim.tag = sc;   // its <script>, taken out of the page again when the solar system is given back (orbitSimLeave)
      orbitSim.api = api; orbitSim.state = api ? 'ready' : 'failed';
      if(api && !onScreen()) orbitSimLeave();   // (left while it was on its way: given back in its turn)
    }, () => { orbitSim.state = 'failed'; });
    return null;
  }
  // Music Orbit left: its solar system (a WebGL context, the Milky Way and the
  // planets' maps) is given back a little after it has gone from the screen, as
  // Now Light's and Rose's are. On an iPhone it was one more context and ~20 MB
  // held for the whole visit. Chosen again, its file is read again.
  function orbitSimLeave(){
    clearTimeout(orbitSim.restTimer);
    orbitSim.restTimer = setTimeout(() => {
      orbitSim.restTimer = 0;
      if(onScreen() || orbitSim.state !== 'ready') return;
      try{ if(orbitSim.api && orbitSim.api.dispose) orbitSim.api.dispose(); }catch(e){}
      if(orbitSim.tag) orbitSim.tag.remove();
      orbitSim.api = orbitSim.tag = null;
      root.SolarBackdrop = undefined;
      orbitSimTrip.out = false; orbitSimCam.on = false;   // the next one starts at home
      orbitSim.state = 'idle';
    }, ORBIT_SIM_KEEP_MS);
  }

  function orbitSprite(r, g, b, core){
    const c = doc.createElement('canvas');
    c.width = c.height = 256;            // drawn up to ~8x on a Retina screen: big enough that the glow never steps
    const gx = c.getContext('2d'), half = 128;
    const rg = gx.createRadialGradient(half, half, 0, half, half, half);
    rg.addColorStop(0,    'rgba(' + r + ',' + g + ',' + b + ',' + core + ')');
    rg.addColorStop(0.12, 'rgba(' + r + ',' + g + ',' + b + ',' + (core*0.7).toFixed(3) + ')');
    rg.addColorStop(0.25, 'rgba(' + r + ',' + g + ',' + b + ',' + (core*0.42).toFixed(3) + ')');
    rg.addColorStop(0.42, 'rgba(' + r + ',' + g + ',' + b + ',' + (core*0.2).toFixed(3) + ')');
    rg.addColorStop(0.6,  'rgba(' + r + ',' + g + ',' + b + ',' + (core*0.1).toFixed(3) + ')');
    rg.addColorStop(0.8,  'rgba(' + r + ',' + g + ',' + b + ',' + (core*0.03).toFixed(3) + ')');
    rg.addColorStop(1,    'rgba(' + r + ',' + g + ',' + b + ',0)');
    gx.fillStyle = rg;
    gx.fillRect(0, 0, 256, 256);
    return c;
  }
  function buildOrbitScene(){
    orbitBuilt = true;
    if(!orbitSunCool){
      orbitSunCool = orbitSprite(255, 214, 150, 0.9);   // pale gold — the sun as it is
      orbitSunWarm = orbitSprite(255, 150, 165, 0.9);   // rose — the sun in love
      orbitHalo    = orbitSprite(255, 190, 200, 0.5);   // the warm light the romance lays over the room
    }
    // The planets: a cool family, like the rest of the studio — teal, blue,
    // indigo, violet. The romance warms them towards pink and gold.
    const hues = [196, 214, 232, 262, 182, 288, 206];
    orbitPlanets = [];
    for(let i = 0; i < ORBIT_PLANETS; i++){
      const t = (i + 0.5)/ORBIT_PLANETS;
      orbitPlanets.push({
        a: 0.17 + t*0.83 + (Math.random() - 0.5)*0.025,   // orbit radius, as a share of the widest
        ang: Math.random()*Math.PI*2,
        size: (0.45 + Math.random()*0.55)*(0.6 + t*0.4),     // of the biggest planet
        hue: hues[i % hues.length] + (Math.random() - 0.5)*14,
        light: 0.56 + Math.random()*0.1,
        ring: i === 4 || (i === 2 && Math.random() < 0.35), // one planet wears a ring, sometimes two
        gold: i === 1 || i === 5,                               // the two that turn gold, not pink, in the romance
        ph: Math.random()*Math.PI*2,
        inc: (Math.random() - 0.5)*0.16,                       // its orbit's tilt, a few degrees either way, like the real ones
        node: Math.random()*Math.PI*2,                         // ...and where on the orbit that tilt crosses the plane
        band: ORBIT_BANDS_HZ[i],                               // its own slice of the song, deep at the centre, airy at the edge
        idx: i,
        kind: ORBIT_KINDS[i],                                  // what it is made of: rock, sea, gas or ice
        axis: (i === 4 ? -0.35 : 0) + (Math.random() - 0.5)*0.5, // the tilt of its pole (and of its ring)
        spin: Math.random(),                                   // where it is in its own turn, 0..1
        spinRate: (ORBIT_KINDS[i] === 'gas' ? 0.012 : 0.006)*(0.7 + Math.random()*0.6),   // turns per second: one turn in ~1–4 minutes
        seed: Math.random()*1e9,
        lvl: 0, move: 0, swPh: Math.random()*Math.PI*2,        // its sound as it sways with it (see the Curtains-like float below)
        peak: 0.05,                                            // the loudest its slice has been lately (so a quiet slice can glow too)
        avg: 0,                                                // its slice's usual level, lately
        glow: 0,                                               // how lit it is now, 0..1
      });
    }
    for(const p of orbitPlanets) orbitBakeSurface(p);
    orbitRings.length = 0;
    orbitEar.quiet = 0; orbitEar.warm = 0; orbitEar.surgeAt = fr.surgeAt; orbitEar.last = 0;
    orbitEar.yaw = Math.random()*Math.PI*2;   // a new seat for the camera each time
  }
  // The sky behind the system: a deep gradient and a scatter of still stars,
  // painted once per size and laid down whole every frame — so the planets
  // leave no trail and the room never smears.
  function orbitSky(){
    const s = Math.min(2, fr.scale || 1), key = viewW + 'x' + viewH + '@' + s;
    if(orbitBg && orbitBgKey === key) return orbitBg;
    orbitBgKey = key;
    const c = orbitBg || doc.createElement('canvas');
    c.width = Math.max(1, Math.round(viewW*s)); c.height = Math.max(1, Math.round(viewH*s));
    const g = c.getContext('2d');
    g.setTransform(s, 0, 0, s, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, viewH);
    bg.addColorStop(0, '#02030c'); bg.addColorStop(0.55, '#06081a'); bg.addColorStop(1, '#0a0c1f');
    g.fillStyle = bg; g.fillRect(0, 0, viewW, viewH);
    const n = Math.round(viewW*viewH/7000);
    for(let i = 0; i < n; i++){
      const x = Math.random()*viewW, y = Math.random()*viewH, r = Math.random() < 0.85 ? 0.6 + Math.random()*0.6 : 1.1 + Math.random()*0.8;
      g.fillStyle = 'rgba(' + (210 + Math.random()*45|0) + ',' + (220 + Math.random()*35|0) + ',255,' + (0.18 + Math.random()*0.55).toFixed(2) + ')';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill();
    }
    orbitBg = c;
    return c;
  }
  // A bass hit from the analyser: the sun's kick envelope, and — only when the
  // song is loud and the hit is a big one — a shockwave of its own.
  function orbitKick(hit){
    const now = performance.now();
    orbitEar.kick = Math.min(1, orbitEar.kick + 0.45 + Math.min(0.4, hit.ratio*0.08));
    if(hit.ratio > 3.2 && orbitEar.loud > 0.6 && now - orbitEar.kickAt > 4000 && now - orbitEar.surgeAt > 1500){
      orbitEar.kickAt = now;
      orbitShockwave(now, 0.7);
    }
  }
  function orbitShockwave(now, strength){
    if(orbitRings.length >= 3) orbitRings.shift();
    orbitRings.push({ born: now, strength });
    orbitEar.ringAt = now;
    orbitEar.glow = Math.min(1, orbitEar.glow + strength);   // with motion reduced this is the whole event
  }
  function orbitHsl(h, s, l, a){ return 'hsla(' + ((h % 360 + 360) % 360).toFixed(1) + ',' + (s*100).toFixed(0) + '%,' + (l*100).toFixed(0) + '%,' + a + ')'; }
  function orbitEase(x){ return x*x*(3 - 2*x); }

  // ---- Planet surfaces. Each planet gets a map of its own, baked once when
  // the arrangement is made: 128 across (wrapping round the planet) by 64 from
  // pole to pole. `tone` is 0..1 between its dark and light colour; `white` is
  // ice and cloud. The colours themselves are picked every frame from the
  // planet's hue, so the romance still walks them into pink and gold.
  const ORBIT_KINDS = ['rock', 'rock', 'sea', 'gas', 'gas', 'ice', 'ice'];
  const ORBIT_TEX_W = 128, ORBIT_TEX_H = 64;
  function orbitRand(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }
  // value noise in layers, wrapping left to right so the planet has no seam
  function orbitNoise(rnd, octaves){
    const W = ORBIT_TEX_W, H = ORBIT_TEX_H, out = new Float32Array(W*H);
    let amp = 1, total = 0;
    for(let o = 0; o < octaves; o++){
      const gx = 4 << o, gy = Math.max(2, (4 << o) >> 1), grid = new Float32Array(gx*(gy + 1));
      for(let k = 0; k < grid.length; k++) grid[k] = rnd();
      for(let y = 0; y < H; y++){
        const fy = y/(H - 1)*gy, j0 = Math.min(gy - 1, Math.floor(fy)), ty = orbitEase(fy - j0);
        for(let x = 0; x < W; x++){
          const fx = x/W*gx, i0 = Math.floor(fx), i1 = (i0 + 1) % gx, tx = orbitEase(fx - i0);
          const a = grid[j0*gx + i0], b = grid[j0*gx + i1], c = grid[(j0 + 1)*gx + i0], d = grid[(j0 + 1)*gx + i1];
          out[y*W + x] += amp*((a + (b - a)*tx) + ((c + (d - c)*tx) - (a + (b - a)*tx))*ty);
        }
      }
      total += amp; amp *= 0.5;
    }
    let lo = 1e9, hi = -1e9;
    for(let k = 0; k < out.length; k++){ out[k] /= total; lo = Math.min(lo, out[k]); hi = Math.max(hi, out[k]); }
    for(let k = 0; k < out.length; k++) out[k] = (out[k] - lo)/(hi - lo || 1);
    return out;
  }
  function orbitBakeSurface(p){
    const W = ORBIT_TEX_W, H = ORBIT_TEX_H, rnd = orbitRand(p.seed);
    const n1 = orbitNoise(rnd, 4), n2 = orbitNoise(rnd, 5);
    const tone = new Float32Array(W*H), white = new Float32Array(W*H);
    const bands = 5 + Math.floor(rnd()*6), storm = { u: rnd(), v: 0.3 + rnd()*0.4, ru: 0.06 + rnd()*0.04, rv: 0.05 };
    const craters = [];
    if(p.kind === 'rock') for(let k = 0; k < 16; k++) craters.push({ u: rnd(), v: 0.1 + rnd()*0.8, r: 0.02 + rnd()*rnd()*0.07 });
    for(let y = 0; y < H; y++){
      const v = y/(H - 1), lat = Math.abs(v - 0.5)*2;          // 0 at the equator, 1 at a pole
      for(let x = 0; x < W; x++){
        const u = x/W, k = y*W + x;
        let t, wh = 0;
        if(p.kind === 'gas'){
          // bands round the planet, pulled about by slow weather, and one storm
          t = 0.5 + 0.5*Math.sin(v*Math.PI*bands + (n1[k] - 0.5)*3.2);
          t = t*0.75 + n2[k]*0.25;
          let du = Math.abs(u - storm.u); du = Math.min(du, 1 - du);
          const sd = Math.hypot(du/storm.ru, (v - storm.v)/storm.rv);
          if(sd < 1) t = t*sd + (1 - sd)*(0.9 + 0.1*Math.cos(sd*9));
        } else if(p.kind === 'rock'){
          t = n1[k]*0.7 + n2[k]*0.3;
          for(const c of craters){
            let du = Math.abs(u - c.u); du = Math.min(du, 1 - du);
            const d = Math.hypot(du*2, v - c.v)/c.r;           // ×2: a map is twice as wide as it is tall
            if(d < 1.25) t += d < 1 ? -0.22*(1 - d*d) : 0.12*(1 - (d - 1)/0.25);   // a hollow, and its bright rim
          }
        } else if(p.kind === 'sea'){
          const land = orbitEase(clamp01((n1[k] - 0.52)/0.07));   // a soft coast, never a stair-step
          t = land*(0.72 + n2[k]*0.28) + (1 - land)*n1[k]*0.45; // land and sea
          wh = Math.max(0, (n2[k] - 0.55)/0.3);                // clouds
          wh = Math.max(wh, orbitEase(clamp01((lat - 0.78)/0.14)));   // polar ice
        } else {                                                 // ice
          t = n1[k]*0.6 + 0.4*(0.5 + 0.5*Math.sin(v*Math.PI*3 + n2[k]*2));
          wh = orbitEase(clamp01((lat - 0.62)/0.25))*0.9;
        }
        tone[k] = clamp01(t); white[k] = clamp01(wh);
      }
    }
    p.tone = tone; p.white = white;
    p.cv = null; p.lutD = 0;
  }
  // The sphere's own geometry at one size, worked out once per size: for each
  // pixel on the disc, its surface direction, its longitude and latitude on
  // the map (with the planet's pole tilted), and how much of it is covered at
  // the edge (for a clean, smooth outline).
  function orbitPlanetLut(p, d){
    const half = d/2, ca = Math.cos(p.axis), sa = Math.sin(p.axis);
    const idx = [], nx = [], ny = [], nz = [], lon = [], row = [], cov = [];
    for(let y = 0; y < d; y++) for(let x = 0; x < d; x++){
      const sx = (x + 0.5 - half)/half, sy = (y + 0.5 - half)/half, dist = Math.hypot(sx, sy);
      const c = clamp01((1 - dist)*half + 0.5);
      if(c <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - Math.min(1, dist)**2));
      const rx = sx*ca + sy*sa, ry = -sx*sa + sy*ca;
      idx.push((y*d + x)*4); nx.push(sx); ny.push(sy); nz.push(z); cov.push(c);
      lon.push(Math.atan2(rx, Math.max(1e-4, z))/(Math.PI*2));
      row.push(Math.min(ORBIT_TEX_H - 1.001, Math.max(0, (Math.asin(Math.max(-1, Math.min(1, ry)))/Math.PI + 0.5)*(ORBIT_TEX_H - 1))));
    }
    p.lut = { idx: Int32Array.from(idx), nx: Float32Array.from(nx), ny: Float32Array.from(ny), nz: Float32Array.from(nz), lon: Float32Array.from(lon), row: Float32Array.from(row), cov: Float32Array.from(cov) };
    p.lutD = d;
    p.cv = doc.createElement('canvas'); p.cv.width = p.cv.height = d;
    p.cx2 = p.cv.getContext('2d');
    p.img = p.cx2.createImageData(d, d);
  }
  // Paint the planet's sphere into its own little canvas: its map, turned by
  // its spin, coloured from its hue, lit by the sun from wherever the sun
  // really is (so a planet between you and the sun is a crescent), darker at
  // the limb, and glowing a little from within when its sound is strong.
  function orbitPaintSphere(p, d, L, dark, lite, light){
    if(p.lutD !== d) orbitPlanetLut(p, d);
    const T = p.lut, data = p.img.data, W = ORBIT_TEX_W, tone = p.tone, white = p.white, spin = p.spin;
    const [Lx, Ly, Lz] = L, amb = light.amb, emit = light.emit, gain = light.gain;
    for(let k = 0; k < T.idx.length; k++){
      // read the map smoothly between its texels, so nothing shows as squares
      let u = (T.lon[k] + spin)*W; u = ((u % W) + W) % W;
      const u0 = Math.floor(u), fu = u - u0, u1 = (u0 + 1) % W;
      const v = T.row[k], v0 = Math.floor(v), fv = v - v0, r0 = v0*W, r1 = (v0 + 1)*W;
      const t = (tone[r0 + u0]*(1 - fu) + tone[r0 + u1]*fu)*(1 - fv) + (tone[r1 + u0]*(1 - fu) + tone[r1 + u1]*fu)*fv;
      const wh = ((white[r0 + u0]*(1 - fu) + white[r0 + u1]*fu)*(1 - fv) + (white[r1 + u0]*(1 - fu) + white[r1 + u1]*fu)*fv)*0.85;
      let r = dark[0] + (lite[0] - dark[0])*t, g = dark[1] + (lite[1] - dark[1])*t, b = dark[2] + (lite[2] - dark[2])*t;
      r += (240 - r)*wh; g += (244 - g)*wh; b += (255 - b)*wh;
      const lam = Math.max(0, T.nx[k]*Lx + T.ny[k]*Ly - T.nz[k]*Lz);
      const sh = (amb + (1 - amb)*Math.pow(lam, 0.85))*(0.72 + 0.28*T.nz[k])*gain + emit;
      const o = T.idx[k];
      data[o] = Math.min(255, r*sh); data[o + 1] = Math.min(255, g*sh); data[o + 2] = Math.min(255, b*sh);
      data[o + 3] = T.cov[k]*255;
    }
    p.cx2.putImageData(p.img, 0, 0);
    return p.cv;
  }

  // The scene's ears, settled for this frame: loudness, bass, kick, the romance
  // and the drop. Both pictures read them: the real solar system (drawOrbitSim)
  // and the hand-drawn one (drawOrbit). Returns the frame's step, in seconds.
  function orbitListen(now, bassLvl, voiceLvl, trebLvl){
    const E = orbitEar;
    const dt = Math.max(0.001, Math.min(0.05, E.last ? (now - E.last)/1000 : 0.016)) || 0.016;   // never backwards: one bad step would send every ear to infinity
    E.last = now;
    E.t += dt;
    const lerp = (tau) => 1 - Math.exp(-dt/tau);
    const playing = fr.playing;

    // ---- Listening. Loudness is the whole spectrum's level (the frame's level:
    // the page's slow read of it), settled here a little more; the bands
    // settle on their own clocks, the bass quick enough to breathe with.
    const bandSum = clamp01(bassLvl)*0.35 + clamp01(voiceLvl)*0.45 + clamp01(trebLvl)*0.5;
    const loudNorm = Math.max(clamp01((fr.level - 0.01)/0.16), clamp01(bandSum));
    E.loud     += (loudNorm - E.loud)*lerp(0.5);
    E.loudSlow += (loudNorm - E.loudSlow)*lerp(3.0);
    E.bass     += (clamp01(bassLvl) - E.bass)*lerp(0.14);
    E.kick     *= Math.exp(-4.5*dt);
    E.glow     *= Math.exp(-1.1*dt);

    const motion = fr.reduce ? 0.22 : 1;   // the sun's breath, smaller with motion reduced

    // ---- Romantic mode: a slow tempo and a quiet room. The counter's tempo
    // (the frame's beatMs, a beat in ms) says slow below ~110 BPM and fully slow by ~78;
    // the running loudness says calm; a chorus landing pulls it back a little.
    const slow = fr.beatMs ? clamp01((fr.beatMs - 540)/240) : 0.55;
    const calm = clamp01((0.5 - E.loudSlow)/0.3)*(1 - clamp01((fr.chorus - 0.6)/0.3)*0.5);
    const romanceTarget = (playing && fr.warm) ? clamp01(slow*calm*1.3) : E.romance;   // held while a new song is still being read
    E.romance += (romanceTarget - E.romance)*lerp(5);
    const R = E.romance;

    // ---- A big moment: the frame loop's section surge (see draw) is the drop.
    if(fr.surgeAt !== E.surgeAt){
      const since = now - Math.max(E.kickAt, E.ringAt || 0);
      E.surgeAt = fr.surgeAt;
      if(playing && since > 7000) orbitShockwave(now, 0.35 + 0.65*E.loud);   // gentle on a quiet song, full on a loud one
    }
    return dt;
  }

  // ---- Music Orbit's opening and ending ------------------------------------
  // The way Above the Storms arrives and leaves with its song. A song that starts
  // from its beginning opens in black: the Sun comes up alone, and its light
  // spreads outward over the planets, one orbit after another, until the whole
  // system is lit. Over a song's last seconds the dark closes back in from the
  // edge, so that on the last note only the Sun is left; it is held a moment,
  // and then the system comes back. A song that follows (the queue) opens from
  // that dark. It is one black cover with a soft-edged round opening centred on
  // the Sun, painted over the finished frame: nothing in the scene itself is
  // changed, the music still moves everything under it, and it costs one fill.
  const ORBIT_SHOW = {
    OPEN: 1,              // ← 0: no opening, the whole system from the first note
    OPEN_S: 16,           // ← from black to the whole system takes this long
    OPEN_SUN: 0.16,       // ← the Sun comes up alone over this share of that time, before its light sets out
    END: 1,               // ← 0: no ending
    END_S: 24,            // ← the dark starts in from the edge this long before the song's last note
    END_MIN_SONG_S: 90,   // ← a song shorter than this has no ending
    END_HOLD_S: 5,        // ← the Sun alone is held this long after the last note...
    END_BACK_S: 4,        // ← ...and then the system eases back at about this pace (and so it does if the song is wound back)
    SUN_R: 0.12,          // ← the circle of light left round the Sun, against the screen's short side
    SOFT: 0.24,           // ← how soft the edge of the light is, against the screen's short side
  };
  // on: the opening is running (p < 0: the scene as it stood is going dark first; 0 … 1: black to the whole system).
  // k: how much light the opening lets through at all, eased. e: how far into its ending the song is, eased.
  const orbitShow = { armed: false, on: false, p: 0, k: 1, e: 0, landed: 0, cx: 0, cy: 0, last: 0 };
  function orbitOpenArm(fromStart){ orbitShow.armed = !!fromStart; }
  function openingWaits(P){ return !!(P && P.loaded && P.paused && !P.ended); }   // a song is loaded and paused (not over, not gone)
  function orbitShowPaint(now){
    const S = orbitShow, O = ORBIT_SHOW;
    const gap = now - (S.last || now);
    const dt = Math.max(0, Math.min(0.05, gap/1000));
    S.last = now;
    const ok = !fr.mic && !fr.game;
    const P = fr.player;                                        // the song's player as it stands (null: there is none yet)
    const playing = !!(P && P.loaded && !P.paused && !P.ended);
    if(gap > 1000 && S.on){ S.on = false; S.k = 1; }          // the scene was away: its opening is not picked up halfway
    if(S.armed && P && fr.playing){
      S.armed = false;                                          // once for each song, and only from its beginning
      if(ok && O.OPEN > 0 && P.at < 3){ S.on = true; S.p = -1; }
    }
    if(S.on && !ok) S.on = false;
    // The ending's read: how far into it the song is, 0 … 1.
    let to = 0;
    if(ok && O.END > 0 && !(S.on && S.p >= 0) && P && isFinite(P.len) && P.len >= O.END_MIN_SONG_S){
      if(S.landed) to = now - S.landed < O.END_HOLD_S*1000 ? 1 : 0;      // the last note has gone: held a moment, then back
      else if(P.at > 0) to = clamp01(1 - (P.len - P.at)/O.END_S);
    }
    if(gap > 1000) S.e = to;                                     // (the scene has just come on screen: it is wherever the song is)
    else S.e += (to - S.e)*(1 - Math.exp(-dt/(to > S.e ? 0.5 : O.END_BACK_S)));
    if(S.e < 0.002 && to === 0) S.e = 0;
    // reach: how far the light gets, 0 the Sun's own circle … 1 everything. kTo: how much of it there is.
    let kTo = 1, reach = 1 - orbitEase(S.e);
    if(S.on){
      if(S.p < 0){ kTo = 0; if(S.k < 0.02){ S.p = 0; S.e = 0; } }   // from the scene as it stands, the dark comes down over a moment
      if(S.p >= 0){
        if(playing || !openingWaits(P)) S.p += dt/O.OPEN_S;     // a pause holds it; a song that is over, or gone, does not
        kTo = sstep(0, O.OPEN_SUN, S.p);
        reach = orbitEase(clamp01((S.p - O.OPEN_SUN*0.6)/(1 - O.OPEN_SUN*0.6)));
        if(S.p >= 1) S.on = false;
      }
    }
    S.k += (kTo - S.k)*(1 - Math.exp(-dt/0.3));
    // Reduce Motion: no edge that travels. The whole picture comes up, and dims at the end, evenly.
    let k = S.k;
    if(fr.reduce){ k *= 0.25 + 0.75*reach; reach = 1; }
    if(k > 0.998 && reach > 0.998) return;                       // the whole system, in full: nothing to paint
    const w = viewW, h = viewH, mn = Math.min(w, h);
    const cx = S.cx || w/2, cy = S.cy || h/2;
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
    const soft = O.SOFT*mn, r0 = O.SUN_R*mn;
    const R = r0 + (far + soft - r0)*reach, d0 = Math.max(0, R - soft), d1 = R + soft;
    const g = ctx.createRadialGradient(cx, cy, d0, cx, cy, d1);
    for(let i = 0; i <= 6; i++){
      const u = i/6;
      g.addColorStop(u, 'rgba(0,0,0,' + (1 - k*(1 - u*u*(3 - 2*u))).toFixed(3) + ')');
    }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function drawOrbit(now, bassLvl, voiceLvl, trebLvl){
    const E = orbitEar;
    const dt = orbitListen(now, bassLvl, voiceLvl, trebLvl);
    const lerp = (tau) => 1 - Math.exp(-dt/tau);
    const playing = !!(fr.player && !fr.player.paused && !fr.player.ended);
    const motion = fr.reduce ? 0.22 : 1;
    const R = orbitEar.romance;

    // ---- The camera: still, at its seat for this arrangement.
    const pitch = ORBIT_PITCH;
    const cY = Math.cos(E.yaw), sY = Math.sin(E.yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);
    const D = ORBIT_CAM_DIST;

    // ---- Geometry. The lens (F) is sized so the outermost orbit fits the
    // screen, on any shape of screen.
    const w = viewW, h = viewH, mn = Math.min(w, h);
    const cx = w/2, cy = h*0.5;
    orbitShow.cx = cx; orbitShow.cy = cy;                  // (the opening and the ending are centred on the Sun)
    const F = Math.min(D*w*0.44, h*0.43*(D - cP)/sP);
    const rxMax = F/D;                                        // the outermost orbit's half-width, seen side-on
    // world (x, y up, z) → screen. Returns [sx, sy, depth]; depth D is the sun's.
    const project = (x, y, z) => {
      const x1 = x*cY - z*sY, z1 = x*sY + z*cY;
      const depth = D - y*sP + z1*cP, up = y*cP + z1*sP;
      const s = F/Math.max(0.3, depth);
      return [cx + x1*s, cy - up*s, depth];
    };
    // a point on a planet's orbit, at angle ang, in the world
    const orbitPoint = (p, ang) => [Math.cos(ang)*p.a, p.a*Math.sin(p.inc)*Math.sin(ang - p.node), Math.sin(ang)*p.a];
    const sunR = mn*0.052*(1 + 0.15*E.bass*motion + 0.1*E.kick*motion + 0.015*Math.sin(E.t*0.9));

    // ---- The sky, whole, then the romance's warm light over it. (The stars
    // sit at an offset from the camera's seat, so each arrangement's sky differs.)
    ctx.save();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const sky = orbitSky(), skyX = (((-E.yaw*w*0.12) % w) + w) % w;
    ctx.drawImage(sky, skyX - w, 0, w, h);
    ctx.drawImage(sky, skyX, 0, w, h);
    if(R > 0.01){
      // No flat wash over the whole room: it lifted the black sky to grey-pink.
      // The warm light stays a glow round the sun and fades out into the dark.
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34*R;
      const hr = mn*0.95;
      ctx.drawImage(orbitHalo, cx - hr, cy - hr, hr*2, hr*2);
      ctx.globalAlpha = 1;
    }

    // ---- Each planet's own slice of the song. A slice that is simply there
    // gives its planet a soft glow; the planet lights up properly only when
    // its slice RISES above its own usual level (a running average over ~4 s),
    // measured against the loudest it has been lately (fading over ~8 s) — so
    // the airy edge glows as readily as the deep centre, a steady sound settles
    // back to soft, and every change is eased slowly up and down.
    const fd = fr.freq, binHz = fr.binHz || 44100/2048;
    for(const p of orbitPlanets){
      let raw = 0;
      if(fd && playing){
        const lo = Math.max(1, Math.round(p.band[0]/binHz)), hi = Math.min(fd.length, Math.max(lo + 1, Math.round(p.band[1]/binHz)));
        raw = Math.max(0, bandLevel(fd, lo, hi) - 0.06);    // under the analyser's hiss
      }
      p.peak = Math.max(raw, p.peak*Math.exp(-dt/8), 0.05);
      p.avg += (raw - p.avg)*lerp(4);
      const present = Math.pow(clamp01(raw/p.peak), 2)*0.3;                    // a soft glow while its sound is there
      const rise = clamp01((raw - p.avg)/Math.max(0.12, p.peak*0.35));        // its moment: how far it stands above its usual
      const target = Math.min(1, present + rise*0.85);
      p.glow += (target - p.glow)*lerp(target > p.glow ? ORBIT_GLOW_RISE : ORBIT_GLOW_FALL*(fr.reduce ? 1.8 : 1));
      // The float, the way the Curtains move: pitch sets the character, the
      // sound sets how much. The deep planets sway slow and wide, the airy ones
      // quick and small; how far each goes follows its sound settled over a
      // few seconds (three for the deepest), so it never answers the kick.
      p.lvl = clamp01(raw/p.peak);
      p.move += (p.lvl - p.move)*lerp(3.2 - p.idx*0.3);
      p.swPh += dt*Math.PI*2*(0.06 + p.idx*0.04)*(0.7 + 0.6*p.move)*(fr.reduce ? 0.5 : 1);
      p.spin = (p.spin + dt*p.spinRate*(fr.reduce ? 0.3 : 1)) % 1;
    }

    // ---- Where everything is this frame: each planet at its home on its
    // orbit, floating about it — along the orbit and a little up and down.
    for(const p of orbitPlanets){
      const amp = (0.008 + 0.055*p.move)*(1.25 - p.idx*0.12)*(fr.reduce ? 0.2 : 1);
      const at = orbitPoint(p, p.ang + amp*Math.sin(p.swPh)/p.a);
      at[1] += amp*0.7*Math.sin(p.swPh*0.73 + p.ph);
      const [sx, sy, depth] = project(at[0], at[1], at[2]);
      p.x = sx; p.y = sy; p.depth = depth;
      const near = clamp01((D + 1 - depth)/2);               // 1 nearest the camera, 0 at the far side
      p.r = mn*0.036*p.size*D/depth;                         // perspective: near planets come out big
      p.dim = 0.62 + 0.38*near;                              // the far side of the system sits a little in shadow
    }
    const order = orbitPlanets.slice().sort((a, b) => b.depth - a.depth);   // far first

    // ---- The orbits themselves, traced through the camera: faint, the far
    // stretch of each fainter still, and a little warmer in the romance.
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1;
    const orbitHue = 215 + 135*orbitEase(R);                 // eases warm with the romance, no snap at the half-way mark
    const oa = 0.07 + 0.05*R, SEG = 72;
    const farStroke = orbitHsl(orbitHue, 0.5, 0.72, (oa*0.5).toFixed(3)), nearStroke = orbitHsl(orbitHue, 0.5, 0.72, oa.toFixed(3));
    for(const p of orbitPlanets){
      const pts = [];
      for(let k = 0; k <= SEG; k++) pts.push(project(...orbitPoint(p, k/SEG*Math.PI*2)));
      for(const far of [true, false]){
        ctx.strokeStyle = far ? farStroke : nearStroke;
        ctx.beginPath();
        let pen = false;
        for(let k = 1; k <= SEG; k++){
          const a = pts[k - 1], b = pts[k];
          if(((a[2] + b[2])/2 > D) !== far){ pen = false; continue; }
          if(!pen){ ctx.moveTo(a[0], a[1]); pen = true; }
          ctx.lineTo(b[0], b[1]);
        }
        ctx.stroke();
      }
    }

    // ---- The romance's threads: faint light between planets that are near
    // each other, breathing slowly. Nothing of this below a romance of 0.05.
    if(R > 0.05){
      const reach = rxMax*0.95;
      ctx.lineCap = 'round';
      for(let i = 0; i < orbitPlanets.length; i++) for(let j = i + 1; j < orbitPlanets.length; j++){
        const a = orbitPlanets[i], b = orbitPlanets[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if(d > reach) continue;
        const near = Math.pow(1 - d/reach, 1.3);
        const breath = fr.reduce ? 0.85 : 0.7 + 0.3*Math.sin(E.t*0.6 + a.ph + b.ph);
        const alpha = R*near*breath*0.38;
        if(alpha < 0.01) continue;
        const gr = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gr.addColorStop(0, orbitHsl(345, 0.8, 0.78, alpha));
        gr.addColorStop(0.5, orbitHsl(40, 0.85, 0.8, alpha*1.15));
        gr.addColorStop(1, orbitHsl(345, 0.8, 0.78, alpha));
        ctx.strokeStyle = gr; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }

    // ---- The shockwaves: one soft ring each, from the sun's edge to the room's
    // edge over two and a half seconds, thinning and fading as it goes.
    if(!fr.reduce) for(let i = orbitRings.length - 1; i >= 0; i--){
      const rg = orbitRings[i], u = (now - rg.born)/2600;
      if(u >= 1){ orbitRings.splice(i, 1); continue; }
      const k = 1 - Math.pow(1 - u, 2.2), fade = Math.pow(1 - u, 1.6);
      const sunW = sunR/rxMax, rr = sunW + (1.08 - sunW)*k;    // in the orbit plane, out past the last orbit
      const ringHue = 40 + 310*orbitEase(R);
      const band = (2 + 16*(1 - u))*rg.strength;
      ctx.beginPath();
      for(let q = 0; q <= 96; q++){
        const an = q/96*Math.PI*2, [sx, sy] = project(Math.cos(an)*rr, 0, Math.sin(an)*rr);
        if(q) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy);
      }
      // three soft strokes, wide to narrow, read as one blurred band of light
      for(const [wk, ak] of [[1, 0.06], [0.55, 0.09], [0.22, 0.12]]){
        ctx.lineWidth = Math.max(1, band*wk);
        ctx.strokeStyle = orbitHsl(ringHue, 0.65, 0.8, (ak*fade*rg.strength).toFixed(3));
        ctx.stroke();
      }
    } else orbitRings.length = 0;

    // ---- A planet: its glow (its sound), its ring, its turning, sunlit
    // sphere, and its air.
    const paintPlanet = (p) => {
      const hue = p.hue + ((p.gold ? 400 : 346) - p.hue)*R*(p.gold ? 1 : 0.8);   // the romance walks each one up the wheel, through violet into pink — two of them on to gold
      const sat = 0.55 + 0.15*R, r = p.r;
      const ringRy = r*2.05*Math.max(0.18, sP*1.1);           // the ring opens as the camera rises, closes as it dips
      const tw = p.glow;                                       // its own slice of the song, slowly
      // the glow, with the twinkle
      ctx.globalCompositeOperation = 'lighter';
      const dim = p.dim || 1;
      const gR = r*(2.4 + 1.6*tw), gg = ctx.createRadialGradient(p.x, p.y, r*0.6, p.x, p.y, gR);
      gg.addColorStop(0, orbitHsl(hue, sat + 0.25, 0.72, ((0.1 + 0.32*tw)*dim).toFixed(3)));
      gg.addColorStop(0.4, orbitHsl(hue, sat + 0.25, 0.68, ((0.03 + 0.1*tw)*dim).toFixed(3)));
      gg.addColorStop(1, orbitHsl(hue, sat + 0.25, 0.68, 0));
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(p.x, p.y, gR, 0, Math.PI*2); ctx.fill();
      // the ring: two bands with a gap, the far half behind the planet
      const ringHalf = (from, to, a) => {
        ctx.strokeStyle = orbitHsl(hue + 10, 0.35, 0.78, (a*dim).toFixed(3));
        ctx.lineWidth = r*0.24;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, r*1.95, ringRy*0.95, p.axis, from, to); ctx.stroke();
        ctx.strokeStyle = orbitHsl(hue + 20, 0.3, 0.72, (a*0.45*dim).toFixed(3));
        ctx.lineWidth = r*0.12;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, r*2.42, ringRy*1.18, p.axis, from, to); ctx.stroke();
      };
      if(p.ring) ringHalf(Math.PI*0.98, Math.PI*2.02, 0.42);
      // the sphere: its own map, turning, lit from where the sun really is
      ctx.globalCompositeOperation = 'source-over';
      const sc = F/Math.max(0.3, p.depth);
      let Lx = (cx - p.x)/sc, Ly = (cy - p.y)/sc, Lz = D - p.depth;          // towards the sun, in the camera's frame (y down, z away)
      const Ll = Math.hypot(Lx, Ly, Lz) || 1; Lx /= Ll; Ly /= Ll; Lz /= Ll;
      const ks = p.kind === 'rock' ? 0.55 : 1;                  // rock is greyer than gas and sea
      const dark = hslToRgb(hue - 6, Math.min(1, sat*1.1*ks), p.light*0.28), lite = hslToRgb(hue + 24, Math.min(1, sat*1.05*ks), Math.min(0.85, p.light*1.2));
      const dpx = Math.max(8, Math.min(192, Math.ceil(r*2*(fr.scale || 1)/4)*4));
      const sphere = orbitPaintSphere(p, dpx, [Lx, Ly, Lz], dark, lite, { amb: 0.16 + 0.05*R, emit: 0.18*tw, gain: dim*(1.3 + 0.3*tw) });
      ctx.drawImage(sphere, p.x - r, p.y - r, r*2, r*2);
      // its air: a thin bright edge, strongest on the sunlit side
      ctx.globalCompositeOperation = 'lighter';
      const ax = p.x + Lx*r*0.12, ay = p.y + Ly*r*0.12;
      const atm = ctx.createRadialGradient(ax, ay, r*0.82, ax, ay, r*1.14);
      atm.addColorStop(0, orbitHsl(hue, 0.7, 0.7, 0));
      atm.addColorStop(0.62, orbitHsl(hue - 8, 0.75, 0.72, ((0.16 + 0.22*tw)*dim).toFixed(3)));
      atm.addColorStop(1, orbitHsl(hue - 8, 0.75, 0.72, 0));
      ctx.fillStyle = atm;
      ctx.beginPath(); ctx.arc(ax, ay, r*1.14, 0, Math.PI*2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      if(p.ring) ringHalf(-0.02, Math.PI*1.02, 0.7);
    };

    // ---- Back to front: the planets behind the sun, the sun, those in front.
    let i = 0;
    for(; i < order.length && order[i].depth > D; i++) paintPlanet(order[i]);

    // ---- The sun: its glow breathes with the bass, and a shockwave leaves it
    // brighter for a moment (which, with motion reduced, is the whole event).
    ctx.globalCompositeOperation = 'lighter';
    const glowR = sunR*(5.2 + 1.6*E.bass + 1.2*E.glow);
    const ga = 0.42 + 0.3*E.bass + 0.25*E.kick + 0.35*E.glow;
    ctx.globalAlpha = Math.min(1, ga*(1 - R));
    ctx.drawImage(orbitSunCool, cx - glowR, cy - glowR, glowR*2, glowR*2);
    ctx.globalAlpha = Math.min(1, ga*R);
    if(R > 0.01) ctx.drawImage(orbitSunWarm, cx - glowR, cy - glowR, glowR*2, glowR*2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const sg = ctx.createRadialGradient(cx - sunR*0.2, cy - sunR*0.2, sunR*0.1, cx, cy, sunR);
    sg.addColorStop(0, 'rgb(255,255,250)');
    sg.addColorStop(0.45, orbitHsl(46 - 16*R, 1, 0.9 - 0.04*R, 1));
    sg.addColorStop(0.82, orbitHsl(38 - 14*R, 0.95, 0.72 - 0.03*R, 1));
    sg.addColorStop(1, orbitHsl(26 - 10*R, 0.9, 0.58 + 0.08*E.bass, 1));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(cx, cy, sunR, 0, Math.PI*2); ctx.fill();

    for(; i < order.length; i++) paintPlanet(order[i]);
    ctx.restore();
  }

  // Music Orbit over the real solar system. The sim draws first; then, as in
  // the hand-drawn scene, the romance's warm light round the sun and the drop's
  // ring; then the dark wash for the words. The Sun is in the middle of the
  // sim's view, so the light and the ring are centred there.
  function drawOrbitSim(now, sim, bassLvl, voiceLvl, trebLvl){
    const E = orbitEar;
    orbitListen(now, bassLvl, voiceLvl, trebLvl);
    const R = E.romance, motion = fr.reduce ? 0 : 1;
    // the beat: planets swell on the kick (less as the song turns slow and calm),
    // the Sun breathes with the bass and flares on the drop
    const calm = 1 - 0.6*R;
    const playing = !!(fr.player && !fr.player.paused && !fr.player.ended);
    const dt = Math.max(0.001, Math.min(0.05, (now - (orbitSimTrip.last || now))/1000)) || 0.016;
    orbitSimTrip.last = now;
    const lerp = (tau) => 1 - Math.exp(-dt/tau);
    // each planet's slice of the song: a soft glow while it's there, a real one
    // when it rises above its own usual (the hand-drawn scene's rule)
    const fd = fr.freq, binHz = fr.binHz || 44100/2048;
    const each = {};
    ORBIT_SIM_PLANETS.forEach((key, i) => {
      const g = orbitSimGlow[i], band = ORBIT_SIM_BANDS_HZ[i];
      let raw = 0;
      if(fd && playing){
        const lo = Math.max(1, Math.round(band[0]/binHz)), hi = Math.min(fd.length, Math.max(lo + 1, Math.round(band[1]/binHz)));
        raw = Math.max(0, bandLevel(fd, lo, hi) - 0.06);
      }
      g.peak = Math.max(raw, g.peak*Math.exp(-dt/8), 0.05);
      g.avg += (raw - g.avg)*lerp(4);
      const present = Math.pow(clamp01(raw/g.peak), 2)*0.3;
      const rise = clamp01((raw - g.avg)/Math.max(0.12, g.peak*0.35));
      const target = Math.min(1, present + rise*0.85);
      g.glow += (target - g.glow)*lerp(target > g.glow ? ORBIT_GLOW_RISE : ORBIT_GLOW_FALL*(fr.reduce ? 1.8 : 1));
      each[key] = ORBIT_SIM_SWELL*g.glow*motion;
    });
    // the trip out to the true distances, and back
    // (Not while the opening is still spreading the light: a big moment in a
    // song's first seconds is kept, and the trip sets out when the opening is done.)
    const T = orbitSimTrip;
    if(fr.surgeAt !== T.surge && !orbitShow.on){
      T.surge = fr.surgeAt;
      if(playing && !fr.reduce && !T.out && now - T.back > ORBIT_SIM_TRIP_REST && ORBIT_SIM_TRIPS.length){
        T.kind = ORBIT_SIM_TRIPS[T.n++ % ORBIT_SIM_TRIPS.length];
        T.out = true; T.until = now + (T.kind === 'galaxy' ? ORBIT_SIM_GALAXY_HOLD : ORBIT_SIM_TRIP_HOLD); orbitSimTripTo(sim, T.kind, true);
        orbitSimCam.on = false; orbitSimCam.breath = 0;
      }
    }
    if(T.out && (now > T.until || !playing || fr.reduce)){
      T.out = false; T.back = now; orbitSimTripTo(sim, T.kind, false);
      orbitSimCam.on = false;                      // the sim flies the eye home from wherever the circle left it
    }
    // ---- The galaxy flight's camera, and the flight's part in the song.
    // jk is how far out on the flight the sim is: 0 at home, 1 among the spirals.
    const C = orbitSimCam, view = sim.debug.state();
    const jk = (view.journey || 0)*motion, flight = T.out && T.kind === 'galaxy';
    // a big drop while out there: on a lively song the circling quickens a little and eases back
    if(fr.surgeAt !== C.surge){
      C.surge = fr.surgeAt;
      if(playing && flight && jk > 0.6 && now - fr.surgeAt < 1500 && now - C.dropAt > ORBIT_SIM_DROP_S*1000) C.dropAt = now;   // one at a time: a second drop never cuts the first short
    }
    const dropU = (now - C.dropAt)/1000/ORBIT_SIM_DROP_S;
    const drop = dropU > 0 && dropU < 1 ? Math.pow(Math.sin(Math.PI*dropU), 2) : 0;
    // How lively the song is, 0 calm … 1 lively: its tempo (the counter's, once
    // it has one) and how loud it has been running. Both must say so: a loud
    // slow song is calm, and so is a quick quiet one. Read over several seconds.
    const bpm = fr.beatMs > 250 && fr.beatMs < 1600 ? 60000/fr.beatMs : 0;
    const livelyTo = playing && bpm ? sstep(ORBIT_SIM_CALM_BPM, ORBIT_SIM_LIVELY_BPM, bpm)*clamp01((E.loudSlow - 0.35)/0.3) : 0;
    C.lively += (livelyTo - C.lively)*lerp(6);
    const lively = C.lively;
    // the bass, the strong beats and the treble, each on a soft clock of its own
    // (the beat's is for the camera, and slow: a lean, not a nudge; the bass's is for the light, softer on a calm song)
    C.hit = Math.max(C.hit*Math.exp(-dt/0.6), playing ? clamp01(E.kick*1.25) : 0);
    C.beat += (C.hit - C.beat)*lerp(C.hit > C.beat ? 1.0 : 2.5);
    const bassTo = playing ? clamp01(0.55*E.bass + 0.6*E.kick) : 0;
    C.bass += (bassTo - C.bass)*lerp(bassTo > C.bass ? 0.3 - 0.16*lively : 1.0 - 0.45*lively);
    const bassGlow = ORBIT_SIM_BASS_GLOW[0] + (ORBIT_SIM_BASS_GLOW[1] - ORBIT_SIM_BASS_GLOW[0])*lively;
    const trebRaw = playing ? clamp01(trebLvl) : 0;
    C.trebPeak = Math.max(trebRaw, C.trebPeak*Math.exp(-dt/8), 0.08);
    C.trebAvg += (trebRaw - C.trebAvg)*lerp(4);
    // (the planets' rule: a little while the treble is there at all, the rest when it rises above its own usual)
    const trebTo = Math.min(1, 0.35*Math.pow(trebRaw/C.trebPeak, 2) + 0.85*clamp01((trebRaw - C.trebAvg)/Math.max(0.05, C.trebPeak*0.3)));
    C.treb += (trebTo - C.treb)*lerp(trebTo > C.treb ? 0.2 : 0.7);
    // Round it goes. The sim flies the eye to the roadside by itself; from the
    // moment it arrives the eye is led round a circle through where it stands
    // and the front of the Sun, a step a frame, starting from rest. Its distance
    // is a small step of its own, from wherever the sim has the eye. Neither is
    // touched while the sim is flying between views: the flight is its own.
    const circleS = ORBIT_SIM_CIRCLE_S[0] + (ORBIT_SIM_CIRCLE_S[1] - ORBIT_SIM_CIRCLE_S[0])*lively;
    const circling = flight && circleS > 0;
    if(!view.flying){
      let az, el;
      if(circling){
        if(!C.on){
          // beside the road, where the sim has put the eye: s. In front of the Sun, a little to one side of its road: f.
          const ce = Math.cos(view.el), s0 = C.side, f = C.front, g = ORBIT_SIM_ROAD;
          s0[0] = ce*Math.sin(view.az); s0[1] = Math.sin(view.el); s0[2] = ce*Math.cos(view.az);
          const along = s0[0]*g[0] + s0[1]*g[1] + s0[2]*g[2];
          let gx = g[0] - along*s0[0], gy = g[1] - along*s0[1], gz = g[2] - along*s0[2];          // the road, squared up to s
          const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
          let nx = s0[1]*gz - s0[2]*gy, ny = s0[2]*gx - s0[0]*gz, nz = s0[0]*gy - s0[1]*gx;         // square to both: the side to pass on
          if(ny > 0){ nx = -nx; ny = -ny; nz = -nz; }                                                 // the lower side: nearer the planets' plane
          const co = Math.cos(ORBIT_SIM_OFF_ROAD), so = Math.sin(ORBIT_SIM_OFF_ROAD);
          f[0] = co*gx + so*nx; f[1] = co*gy + so*ny; f[2] = co*gz + so*nz;
          C.on = true; C.th = 0; C.t = 0;
        }
        C.t += dt;
        const start = clamp01(C.t/4), ramp = start*start*(3 - 2*start);                              // from rest, over four seconds
        C.th += Math.PI*2/circleS*(1 + (ORBIT_SIM_DROP_SPEED - 1)*drop*lively)*ramp*dt;
        const c = Math.cos(C.th), sn = Math.sin(C.th), s0 = C.side, f = C.front;
        const x = c*s0[0] + sn*f[0], y = c*s0[1] + sn*f[1], z = c*s0[2] + sn*f[2];
        az = Math.atan2(x, z); el = Math.asin(Math.max(-1, Math.min(1, y)));
      }
      // The distance: the slow breath, and on a lively song the lean in. It is
      // let go over the flight's last seconds, so the eye is at its own distance
      // when the sim flies it home; whatever is left (a song paused mid-flight)
      // eases out afterwards, slowly. Never a step.
      if(flight) C.breath += Math.PI*2/ORBIT_SIM_BREATH_S*dt;
      const leaving = flight ? clamp01((T.until - now)/8000) : 0;
      const zoomTo = flight ? (ORBIT_SIM_BREATH*Math.sin(C.breath) + (ORBIT_SIM_PUSH*C.beat + ORBIT_SIM_PUSH_DROP*drop)*lively)*jk*leaving*leaving*(3 - 2*leaving) : 0;
      C.zoom += (zoomTo - C.zoom)*lerp(flight ? 1.2 : 4);
      const push = 1 - C.zoom;
      if(circling || Math.abs(push - C.push) > 1e-6){
        sim.debug.look(az, el, view.dist*push/C.push);
        C.push = push;
      }
    }
    const turn = circling ? 1 - jk : 1;      // the sim's own slow turn gives way to the circle
    const small = clamp01((ORBIT_SIM_SMALL[0] - Math.min(viewW, viewH))/(ORBIT_SIM_SMALL[0] - ORBIT_SIM_SMALL[1]));   // 0 on a desktop … 1 on a phone held upright
    const flat = clamp01(Math.abs(Math.sin(view.el))/Math.sin(ORBIT_SIM_TILT));   // how open the belts lie to the eye: 1 from the home seat, 0 edge-on
    const edgeOn = 1 + (ORBIT_SIM_SMALL_EDGE + (1 - ORBIT_SIM_SMALL_EDGE)*flat*flat - 1)*small;
    // The sim is never drawn with more pixels than the picture it is laid into.
    // When the governor draws the scene smaller, the sim follows it down (and
    // back up): squeezed into a smaller picture its fine lines and grains broke
    // up, and its cost never fell with the rest.
    const simPixels = Math.min(orbitSim.budget, ctx.canvas.width*ctx.canvas.height);
    if(simPixels !== orbitSim.pixels){ orbitSim.pixels = simPixels; sim.set({ pixels: simPixels }); }
    sim.set({
      planet: ORBIT_SIM_PULSE*E.kick*(0.4 + 0.6*E.loud)*calm*motion,
      sun: ORBIT_SIM_SUN*(0.7*E.bass + 0.3*E.kick)*calm*motion,
      glow: 0.6*E.glow + 0.5*bassGlow*C.bass*jk,
      each,
      turn,
      dust: (1 + (ORBIT_SIM_SMALL_DUST - 1)*small)*edgeOn,
      grain: 1 + (ORBIT_SIM_SMALL_GRAIN - 1)*small,
      line: 1 + (ORBIT_SIM_SMALL_LINE - 1)*small,
      marker: 1 + (ORBIT_SIM_SMALL_PLANET - 1)*small,
    });
    sim.tick(now);
    const w = viewW, h = viewH, mn = Math.min(w, h);
    const sunAt = sim.debug.where('sun');                  // the halo and the ring leave from the Sun, wherever the view has it
    const cx = sunAt && sunAt.shown ? sunAt.x : w/2, cy = sunAt && sunAt.shown ? sunAt.y : h/2;
    orbitShow.cx = cx; orbitShow.cy = cy;                  // (the opening and the ending are centred on it)
    ctx.save();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(sim.canvas, 0, 0, w, h);
    // where each planet is on the screen this frame (the sim's own view, in CSS pixels)
    const at = ORBIT_SIM_PLANETS.map(k => sim.debug.where(k));
    // its glow: the planet's own colour, walking toward pink and gold in the romance
    ctx.globalCompositeOperation = 'lighter';
    at.forEach((p, i) => {
      if(!p || !p.shown || p.seen < 0.05) return;
      const tw = Math.min(1, Math.max(ORBIT_SIM_SMALL_GLOW*small, orbitSimGlow[i].glow + bassGlow*C.bass*jk));   // on the galaxy flight they swell on the bass as well
      if(tw < 0.02) return;
      const hue = ORBIT_SIM_HUES[i] + ((i % 2 ? 40 : 346) - ORBIT_SIM_HUES[i])*R*0.8;
      const r = Math.max(2.5, p.r), gR = r*2.2 + mn*(0.012 + 0.03*tw);
      const gg = ctx.createRadialGradient(p.x, p.y, r*0.6, p.x, p.y, gR);
      gg.addColorStop(0, orbitHsl(hue, 0.8, 0.7, (0.42*tw*p.seen).toFixed(3)));
      gg.addColorStop(0.4, orbitHsl(hue, 0.8, 0.66, (0.14*tw*p.seen).toFixed(3)));
      gg.addColorStop(1, orbitHsl(hue, 0.8, 0.66, 0));
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(p.x, p.y, gR, 0, Math.PI*2); ctx.fill();
    });
    // the treble on the spirals: small glints that run back along each one,
    // each twinkling on its own slow clock, brighter as the top of the song is
    const shimmer = ORBIT_SIM_SHIMMER*C.treb*jk;
    if(shimmer > 0.02){
      if(!orbitGlint){
        orbitGlint = doc.createElement('canvas'); orbitGlint.width = orbitGlint.height = 48;
        const gx = orbitGlint.getContext('2d'), gr = gx.createRadialGradient(24, 24, 0, 24, 24, 24);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(235,240,255,0.55)'); gr.addColorStop(1, 'rgba(200,215,255,0)');
        gx.fillStyle = gr; gx.fillRect(0, 0, 48, 48);
      }
      const N = ORBIT_SIM_SHIMMER_N, run = (E.t*0.07) % 1, size = Math.max(5, mn*0.011);
      const span = (sim.debug.trail('earth', 0) || {}).span || 0;   // how many days of spiral the sim is drawing
      for(let i = 0; i < ORBIT_SIM_PLANETS.length; i++){
        const here = at[i];
        if(!here || !here.shown) continue;
        for(let j = 0; j < N; j++){
          const u = (j + run)/N;                                  // 0 at the planet … 1 at the far end of its spiral
          const twinkle = 0.5 + 0.5*Math.sin(E.t*1.7 + j*2.4 + i*1.3);
          const a = shimmer*twinkle*twinkle*Math.sin(Math.PI*u)*Math.exp(-1.3*u);   // in softly at the planet, out along the fading trail
          if(a < 0.02) continue;
          const g = sim.debug.trail(ORBIT_SIM_PLANETS[i], Math.pow(u, 1.6)*span);
          if(!g || !g.ahead || g.x < -20 || g.x > w + 20 || g.y < -20 || g.y > h + 20) continue;
          const r = size*(0.7 + 0.6*twinkle);
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(orbitGlint, g.x - r, g.y - r, r*2, r*2);
        }
      }
      ctx.globalAlpha = 1;
    }
    // the romance's threads: faint light between planets near each other on the screen
    if(R > 0.05){
      const reach = mn*0.38;
      ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
      for(let i = 0; i < at.length; i++) for(let j = i + 1; j < at.length; j++){
        const a = at[i], b = at[j];
        if(!a || !b || !a.shown || !b.shown || a.seen < 0.3 || b.seen < 0.3) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if(d > reach) continue;
        const breath = fr.reduce ? 0.85 : 0.7 + 0.3*Math.sin(E.t*0.6 + i + j*1.7);
        const alpha = R*Math.pow(1 - d/reach, 1.3)*breath*0.38;
        if(alpha < 0.01) continue;
        const gr = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gr.addColorStop(0, orbitHsl(345, 0.8, 0.78, alpha));
        gr.addColorStop(0.5, orbitHsl(40, 0.85, 0.8, alpha*1.15));
        gr.addColorStop(1, orbitHsl(345, 0.8, 0.78, alpha));
        ctx.strokeStyle = gr;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    if(R > 0.01){
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34*R;
      const hr = mn*0.95;
      ctx.drawImage(orbitHalo, cx - hr, cy - hr, hr*2, hr*2);
      ctx.globalAlpha = 1;
    }
    // the drop: one soft ring out over the orbit plane, seen at the camera's tilt
    if(!fr.reduce) for(let i = orbitRings.length - 1; i >= 0; i--){
      const rg = orbitRings[i], u = (now - rg.born)/2600;
      if(u >= 1){ orbitRings.splice(i, 1); continue; }
      const k = 1 - Math.pow(1 - u, 2.2), fade = Math.pow(1 - u, 1.6);
      const rx = mn*0.03 + (Math.hypot(w, h)*0.55 - mn*0.03)*k, ry = rx*Math.max(0.1, Math.abs(Math.sin(view.el)));   // the camera's height now (at home: ORBIT_SIM_TILT)
      const band = (2 + 16*(1 - u))*rg.strength;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2);
      for(const [wk, ak] of [[1, 0.06], [0.55, 0.09], [0.22, 0.12]]){
        ctx.lineWidth = Math.max(1, band*wk);
        ctx.strokeStyle = orbitHsl(40 + 310*orbitEase(R), 0.65, 0.8, (ak*fade*rg.strength).toFixed(3));
        ctx.stroke();
      }
    } else orbitRings.length = 0;
    // the wash over the whole show
    ctx.globalCompositeOperation = 'source-over';
    if(orbitWash > 0){
      ctx.fillStyle = 'rgba(0,0,0,' + (orbitWash/100).toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
    }
    // ...and the soft dark pool behind the words, eased in and out with them
    T.pool = (T.pool || 0) + ((tools.wordsOn() ? 1 : 0) - (T.pool || 0))*lerp(0.6);
    if(T.pool*ORBIT_SIM_POOL > 0.01){
      if(!orbitPoolG){
        orbitPoolG = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);   // a unit disc, stretched to the words' ellipse
        orbitPoolG.addColorStop(0, 'rgba(0,0,0,1)'); orbitPoolG.addColorStop(0.5, 'rgba(0,0,0,0.7)'); orbitPoolG.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.save();
      ctx.globalAlpha = T.pool*ORBIT_SIM_POOL;
      ctx.translate(w/2, h/2); ctx.scale(Math.min(w*0.5, 680), h*0.22);
      ctx.fillStyle = orbitPoolG;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    ctx.restore();
  }

  orbitShow.armed = !!first.armed; orbitShow.landed = +first.landed || 0;   // what the page was told of the song before this was made
  return {
    frame(c, now, f){
      ctx = c; fr = f; viewW = f.w; viewH = f.h;
      if(!orbitBuilt) buildOrbitScene();
      const sim = ORBIT_SIM ? orbitSimApi() : null;
      if(sim) drawOrbitSim(now, sim, f.bass, f.voice, f.treble);
      else if(orbitSim.state === 'loading'){ ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, f.w, f.h); ctx.restore(); }   // a moment of dark while it arrives
      else drawOrbit(now, f.bass, f.voice, f.treble);
      orbitShowPaint(now);   // its opening and its ending: the dark over the finished frame, open round the Sun
      fr = null;
    },
    kick(hit){ orbitKick(hit); },
    fresh(){ orbitBuilt = false; },
    leave(){ orbitSimLeave(); },
    openArm(fromStart){ orbitOpenArm(fromStart); },
    landed(at){ orbitShow.landed = at; },
    wash(v){ orbitWash = Math.max(0, Math.min(100, +v || 0)); },
    romance(){ return orbitEase(orbitEar.romance); },
    state(){ return { built: orbitBuilt, planets: orbitPlanets.length, rings: orbitRings.length, sim: orbitSim.state, wash: orbitWash, romance: orbitEar.romance, loud: orbitEar.loud, kick: orbitEar.kick, glow: orbitEar.glow,
               show: { armed: orbitShow.armed, on: orbitShow.on, p: orbitShow.p, k: orbitShow.k, e: orbitShow.e, landed: orbitShow.landed }, trip: { out: orbitSimTrip.out, kind: orbitSimTrip.kind, n: orbitSimTrip.n },
               sky: orbitBgKey, resting: !!orbitSim.restTimer }; },
    inside(){ return { ear: orbitEar, sim: orbitSim, show: orbitShow, trip: orbitSimTrip, cam: orbitSimCam, planets: orbitPlanets, rings: orbitRings, glow: orbitSimGlow }; },   // (for a check: read, not changed)
  };
}

const api = { create };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.MusicOrbit = api;
})(typeof window !== 'undefined' ? window : globalThis);
