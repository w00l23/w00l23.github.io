// Now Light 🎞️, its Lyric stars 🏮: a lantern for each sung line, a star where it ends, a constellation at the song's
// end: where they are and when (no browser needed), their shaders, and createLyricStars.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { NOWLIGHT, rng, clamp01, sstep, createNebSwell } = parts;

// ---- Lyric stars 🏮: a lantern for each sung line, a star where it ends, a constellation at the song's end (the parts that need no browser) ----
// A song's own number, from its title: the same title, the same sky, every time (capitals, spaces and marks do not count).
function starSeed(title){
  const s = String(title || '').toLowerCase().replace(/[\s!-\/:-@\[-`{-~]+/g, ' ').trim();
  let h = 2166136261;
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 20261214;
}
// Where a song's stars are: n places in a box 1 by 1, each the farthest from the others of a few tried (so they spread out),
// none in the nebula's light show. tall: an upright phone's box. The first few of a song's places are the same however many lines it has.
function starLayout(title, n, tall){
  const S = NOWLIGHT.LYRIC, r = rng(starSeed(title)), asp = S.ASPECT[tall ? 1 : 0], core = tall ? S.CORE_TALL : S.CORE, pts = [];
  const gap = (p, q) => Math.hypot((p[0] - q[0])*asp, p[1] - q[1]);
  n = Math.max(0, Math.min(S.MOST, Math.floor(n || 0)));
  for(let i = 0; i < n; i++){
    let best = null, bd = -1;
    for(let k = 0; k < S.TRIES || (!best && k < 400); k++){
      const p = [r(), r()], w = 0.75 + 0.5*r();              // (w: a little chance in it, so it is a sky and not a grid)
      if(gap(p, core) < core[2]) continue;
      let d = 1e9; for(const q of pts) d = Math.min(d, gap(p, q));
      if(d*w > bd){ bd = d*w; best = p; }
    }
    pts.push(best || [0.02, 0.02]);
  }
  return pts;
}
// The constellation: each star joined to the nearest one already joined, beginning from the first line's star:
// [from, to] each, in the order they are drawn. It is the shortest way to join them all, so no line crosses another.
function starLinks(pts, tall){
  const asp = NOWLIGHT.LYRIC.ASPECT[tall ? 1 : 0], n = pts.length, out = [];
  if(n < 2) return out;
  const near = new Float64Array(n).fill(1e9), from = new Int32Array(n), inT = new Uint8Array(n);
  let last = 0; inT[0] = 1;
  for(let k = 1; k < n; k++){
    let b = -1;
    for(let j = 0; j < n; j++){
      if(inT[j]) continue;
      const d = Math.hypot((pts[j][0] - pts[last][0])*asp, pts[j][1] - pts[last][1]);
      if(d < near[j]){ near[j] = d; from[j] = last; }
      if(b < 0 || near[j] < near[b]) b = j;
    }
    out.push([from[b], b]); inT[b] = 1; last = b;
  }
  return out;
}
// The box the stars are in, on the screen: [left, top, right, bottom], shares of the screen from its top left. tall: an upright phone;
// bandTop: where the page's own words begin (from the top; none: leave it out); slideX, slideY: how far the nebula's core is from its own place.
function starBox(tall, bandTop, slideX, slideY, out){
  const S = NOWLIGHT.LYRIC, B = tall ? S.BOX_TALL : S.BOX, m = S.SLIDE; out = out || [0, 0, 0, 0];
  const mx = Math.max(0, Math.min(m, B[0] - S.EDGE, 1 - S.EDGE - B[2])), sx = Math.max(-mx, Math.min(mx, slideX || 0)), sy = Math.max(-m, Math.min(0.02, slideY || 0));   // (down: hardly, the strip is there)
  out[0] = B[0] + sx; out[1] = Math.max(0.02, B[1] + sy); out[2] = B[2] + sx; out[3] = B[3] + sy;
  if(typeof bandTop === 'number') out[3] = Math.max(out[1] + (B[3] - B[1])*S.SQUASH, Math.min(out[3], bandTop - S.BAND_GAP));
  return out;
}
// How many of a song's stars are lit once `done` of its `count` sung lines have ended (more lines than stars: they share them evenly).
function starsLit(done, count){
  const most = NOWLIGHT.LYRIC.MOST; done = Math.max(0, Math.min(count, done || 0));
  return count <= most ? done : Math.floor(done*most/count);
}
// The song's end: how far the lines are drawn (0..1, over LINK_S, done GLOW_S before the last note) and how bright: they come
// in dim, brighten, glow through the last GLOW_S, then settle to DIM and stay. left: seconds of the song left; since: seconds since its last note.
function starEnding(left, since){
  const S = NOWLIGHT.LYRIC, draw = left >= 0 ? clamp01(1 - (left - S.GLOW_S)/S.LINK_S) : 0;
  const glow = sstep(0.3, 1, draw)*(1 - sstep(0, S.SETTLE_S, since || 0));
  return { draw: draw, glow: glow, level: draw > 0 ? S.DIM + (1 - S.DIM)*glow : 0 };
}
// A lantern on its way, t 0..1: where it is between its card (x0, y0) and its star (x1, y1) (shares of the screen), how
// large (of its size at lift-off) and how bright (secs: how long its way takes). It leaves slowly, sways a little, and fades as its star comes up.
// lanternSecs: how long a way that far takes (dx in screen widths, dy in screen heights).
function lanternSecs(dx, dy, aspect){ const S = NOWLIGHT.LYRIC; return Math.max(S.FLY_S[0], Math.min(S.FLY_S[1], Math.hypot(dx*(aspect || 1), dy)/S.SPEED)); }
function lanternAt(t, x0, y0, x1, y1, ph, aspect, out, secs){
  const S = NOWLIGHT.LYRIC; t = clamp01(t); out = out || [0, 0, 0, 0];
  const e = t*t*(3 - 2*t);
  out[0] = x0 + (x1 - x0)*e + S.SWAY/Math.max(0.2, aspect || 1)*Math.sin(Math.PI*t)*Math.sin(2*Math.PI*(S.SWAY_TURNS*t + (ph || 0)));
  out[1] = y0 + (y1 - y0)*e;
  out[2] = 1 + (S.LANTERN_END - 1)*e;
  out[3] = sstep(0, S.LIFT_S/(secs || S.FLY_S[0]), t)*(1 - sstep(S.ARRIVE, 1, t));
  return out;
}
// The sky of one song, frame by frame: which stars are up, which lanterns are in the air, how far the lines are drawn.
// step(dt, o): o.song { title, count, done } (the song's sung lines, and how many have ended; none: no lyrics, or the switch off),
// o.left (seconds of the song left; -1: not known), o.playing, o.reduce, o.small, o.tall, o.can (a lantern may lift just now), o.U (the light's place),
// o.from ([x, y]: the lit card's top edge on the screen), o.box (the stars' box there) and o.aspect: for how long a lantern's way is.
function createStarSky(){
  const S = NOWLIGHT.LYRIC;
  const K = { show: 0, key: '', title: '', n: 0, tall: false, pts: [], links: [], join: new Float32Array(S.MOST), lv: new Float32Array(S.MOST), ph: new Float32Array(S.MOST), hz: new Float32Array(S.MOST), big: new Float32Array(S.MOST),
              lit: -1, air: [], lifted: 0, since: 0, draw: 0, glow: 0, line: 0, t: 0, laid: 0 };
  function lay(song, tall){
    K.title = song.title; K.tall = tall; K.n = Math.min(S.MOST, song.count);
    K.pts = starLayout(song.title, K.n, tall); K.links = starLinks(K.pts, tall);
    K.join.fill(0); K.links.forEach((l, k) => { K.join[l[1]] = k + 1; });
    const r = rng(starSeed(song.title) ^ 0x5bd1e995);
    for(let i = 0; i < K.n; i++){ K.ph[i] = r(); K.hz[i] = S.BREATH_HZ[0] + (S.BREATH_HZ[1] - S.BREATH_HZ[0])*r(); K.big[i] = r(); }
    K.lv.fill(0); K.lit = -1; K.air.length = 0; K.since = 0; K.draw = K.glow = K.line = 0; K.laid++;
  }
  function step(dt, o){
    const song = o.song && o.song.count > 0 ? o.song : null, key = song ? song.title + '\n' + song.count + '\n' + (o.tall ? 1 : 0) : '';
    // another song (or the switch, or the screen turned): the sky that was there goes, then the new one is laid
    const to = key === K.key && song ? 1 : 0;
    K.show += (to - K.show)*(1 - Math.exp(-dt/(to ? S.FADE_S : S.FADE_S/2)));
    if(Math.abs(to - K.show) < 0.004) K.show = to;
    if(key !== K.key && (K.show <= 0 || !K.key)){ K.key = key; K.show = 0; if(song) lay(song, !!o.tall); else { K.n = 0; K.pts = []; K.links = []; K.air.length = 0; K.lit = -1; K.draw = K.glow = K.line = 0; } }
    if(!K.n || !song || key !== K.key) return K;
    if(!o.reduce) K.t += dt;
    // a line has just ended: a lantern for its star (one line, the song playing, the light on its card, room in the air; not once the lines are drawn)
    const lit = Math.min(K.n, starsLit(song.done, song.count));
    if(K.lit >= 0 && lit === K.lit + 1 && o.playing && !o.reduce && o.can && K.draw <= 0 && K.air.length < (o.small ? S.AIR_SMALL : S.AIR)){
      let secs = S.FLY_S[0];
      if(o.from && o.box){ const p = K.pts[K.lit]; secs = lanternSecs(o.box[0] + p[0]*(o.box[2] - o.box[0]) - o.from[0], o.box[1] + p[1]*(o.box[3] - o.box[1]) - o.from[1], o.aspect); }
      K.air.push({ star: K.lit, t: 0, secs: secs, ph: (K.lit*0.618034) % 1, U: +o.U || 0, x0: -1, y0: -1 }); K.lifted++;
    }
    K.lit = lit;
    for(let j = K.air.length - 1; j >= 0; j--){ const a = K.air[j]; a.t += dt/a.secs; if(a.t >= 1 || a.star >= lit) K.air.splice(j, 1); }   // (arrived; or the song was skipped back: its line is not over any more)
    // the song's end
    K.since = o.left >= 0 && o.left < 0.25 ? K.since + dt : 0;
    const E = starEnding(o.left, K.since);
    K.draw = E.draw >= K.draw ? E.draw : K.draw + (E.draw - K.draw)*(1 - Math.exp(-dt/0.8));   // (skipped back from the end: they are undrawn, not cut)
    if(K.draw < 0.002 && E.draw === 0) K.draw = 0;
    K.glow += (E.glow - K.glow)*(1 - Math.exp(-dt/0.3));
    K.line = sstep(0, 0.08, K.draw)*(S.DIM + (1 - S.DIM)*K.glow);
    // each star: up once its line has ended (with its lantern, as that arrives); at the end the lines bring up any that never were, so the shape is whole
    const reach = K.draw*(K.links.length + 3);
    for(let i = 0; i < K.n; i++){
      let up = i < lit ? 1 : 0;
      for(const a of K.air) if(a.star === i) up = sstep(S.ARRIVE, 1, a.t);
      if(K.draw > 0 && up < 1) up = Math.max(up, i === 0 ? clamp01(reach) : sstep(0.6, 1, clamp01((reach - (K.join[i] - 1))/4)));
      K.lv[i] += (up - K.lv[i])*(1 - Math.exp(-dt/(up > K.lv[i] ? S.IN_S : S.OUT_S)));
      if(K.lv[i] < 0.002 && up === 0) K.lv[i] = 0;
    }
    return K;
  }
  return { state: K, step: step };
}
const LSTAR_VS = ['attribute float aSize; attribute float aLevel; uniform vec4 uBox; uniform float uDpr, uGrow; varying float vA;',
  'void main(){ vA = aLevel; vec2 s = uBox.xy + position.xy*uBox.zw;',
  '  gl_PointSize = aSize*uDpr*uGrow; gl_Position = vA > 0.004 ? vec4(s.x*2.0 - 1.0, 1.0 - s.y*2.0, 0.0, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }'].join('\n');
const LSTAR_FS = ['precision mediump float; uniform vec3 uCol; varying float vA;',
  'void main(){ vec2 c = abs(gl_PointCoord - 0.5)*2.0; float r2 = dot(c, c);',
  '  float core = exp(-r2*60.0) + 0.3*exp(-r2*9.0);',
  '  float rays = (exp(-c.y*34.0)*(1.0 - c.x)*(1.0 - c.x) + exp(-c.x*34.0)*(1.0 - c.y)*(1.0 - c.y))*0.45;',   // four soft points
  '  float a = (core + rays)*(1.0 - smoothstep(0.75, 1.0, max(c.x, c.y)));',
  '  gl_FragColor = vec4(mix(uCol, vec3(1.0, 0.97, 0.9), exp(-r2*30.0))*(a*vA), 1.0); }'].join('\n');
// The constellation's lines: thin soft ribbons on the screen, each from the star already joined (aA) to the one it joins (aB),
// drawn one after another (uDraw 0..1), stopping a little short of each star.
const LLINE_VS = ['attribute vec2 aA; attribute vec2 aB; attribute float aSide; attribute float aEnd; attribute float aOrd;',
  'uniform vec4 uBox; uniform vec2 uRes; uniform float uWidth, uDraw, uCount; varying float vSide; varying float vAlong; varying float vP; varying float vLen;',
  'void main(){',
  '  vec2 pa = (uBox.xy + aA*uBox.zw)*uRes, pb = (uBox.xy + aB*uBox.zw)*uRes, d = pb - pa;',
  '  float len = max(length(d), 0.001); vec2 nrm = vec2(-d.y, d.x)/len;',
  '  vec2 p = mix(pa, pb, aEnd) + nrm*aSide*uWidth;',
  '  vSide = aSide; vAlong = aEnd; vLen = len; vP = clamp((uDraw*(uCount + 3.0) - aOrd)/4.0, 0.0, 1.0);',
  '  gl_Position = vec4(p.x/uRes.x*2.0 - 1.0, 1.0 - p.y/uRes.y*2.0, 0.0, 1.0);',
  '}'].join('\n');
const LLINE_FS = ['precision mediump float; uniform vec3 uCol; uniform float uLevel; uniform vec2 uGap; varying float vSide; varying float vAlong; varying float vP; varying float vLen;',
  'void main(){',
  '  float a = 1.0 - vSide*vSide; a *= a;',
  '  a *= 1.0 - smoothstep(vP*1.06 - 0.06, vP*1.06, vAlong);',                                   // drawn this far
  '  float px = vAlong*vLen; a *= smoothstep(uGap.x, uGap.y, px)*smoothstep(uGap.x, uGap.y, vLen - px);',   // not into the stars themselves
  '  gl_FragColor = vec4(uCol*(a*uLevel), 1.0);',
  '}'].join('\n');
// A lantern: a small paper body, wider at its top, a flame low in it, and its warm glow round it (a point on the screen).
const LANTERN_VS = ['attribute float aSize; attribute float aLevel; uniform float uDpr; varying float vA;',
  'void main(){ vA = aLevel; gl_PointSize = aSize*uDpr; gl_Position = vA > 0.004 ? vec4(position.x*2.0 - 1.0, 1.0 - position.y*2.0, 0.0, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }'].join('\n');
const LANTERN_FS = ['precision mediump float; uniform vec3 uHead; varying float vA;',
  'void main(){ vec2 p = (gl_PointCoord - 0.5)*2.0; float r2 = dot(p, p);',
  '  float glow = 0.42*exp(-r2*7.0) + 0.2*exp(-r2*2.2);',
  '  vec2 q = p/vec2(0.25, 0.34); float wide = 1.0 - 0.2*q.y - 0.22*q.y*q.y;',                 // wider at the top, narrow at the foot
  '  float body = (1.0 - smoothstep(0.7, 1.0, abs(q.x)/max(0.2, wide)))*(1.0 - smoothstep(0.78, 1.0, abs(q.y)));',
  '  vec2 f = (p - vec2(0.0, 0.14))/vec2(0.085, 0.13); float flame = exp(-dot(f, f));',
  '  vec3 col = uHead*(glow + 0.5*body) + vec3(1.0, 0.92, 0.74)*(0.85*flame);',
  '  gl_FragColor = vec4(col*((1.0 - smoothstep(0.8, 1.0, sqrt(r2)))*vA), 1.0); }'].join('\n');


// The Lyric stars, for the scene that is being made (rig: what now-light.js lends each part). step: a frame of it.
function createLyricStars(rig){
  const { THREE, scene, camera, canvas, cam, at, neb } = rig, N = NOWLIGHT, NB = N.NEB;
  // Lyric stars 🏮: a small warm lantern lifts off the lit card as a sung line ends, drifts up and fades into a star
  // of its own in the sky above the strip; at the song's end faint lines join the stars. All of it is points and thin
  // ribbons laid on the screen itself: the stars and the lines behind everything but the clouds, the lanterns behind
  // the film (so one rises from behind the card's top edge, never over a picture). Made the first time a song with
  // lyrics plays with the switch on: until then nothing of it exists (the scene is as it was, to the pixel).
  const LS = N.LYRIC;
  const lst = { sky: createStarSky(), made: false, laid: -1, pts: null, lines: null, lan: null, uBox: { value: new THREE.Vector4(0, 0, 1, 1) }, box: [0, 0, 1, 1], swell: createNebSwell(), eye: 0,
                bandTop: 2, bandMin: 2, from: [0.5, 0.6], strip: [0.5, 0.3, 0, 0.14], shown: 0, tmp: [0, 0, 0, 0], small: Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < N.SMALL_SIDE };
  const lstV = new THREE.Vector3(), lstV2 = new THREE.Vector3();
  function lstMake(){
    lst.made = true;
    const M = LS.MOST, dyn = (a, c) => { const b = new THREE.BufferAttribute(a, c); b.setUsage(THREE.DynamicDrawUsage); return b; };
    const add = { blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true };
    { const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', dyn(new Float32Array(M*3), 3)); geo.setAttribute('aSize', dyn(new Float32Array(M), 1)); geo.setAttribute('aLevel', dyn(new Float32Array(M), 1));
      const mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: LSTAR_VS, fragmentShader: LSTAR_FS, uniforms: { uBox: lst.uBox, uDpr: { value: 1 }, uGrow: { value: 1 }, uCol: { value: new THREE.Vector3().fromArray(LS.COL) } } }, add));
      lst.pts = new THREE.Points(geo, mat); lst.pts.frustumCulled = false; lst.pts.renderOrder = -1.3; lst.pts.visible = false; scene.add(lst.pts); }
    { const E = M - 1, geo = new THREE.BufferGeometry(), idx = [];
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(E*12), 3));
      geo.setAttribute('aA', dyn(new Float32Array(E*8), 2)); geo.setAttribute('aB', dyn(new Float32Array(E*8), 2));
      const side = new Float32Array(E*4), end = new Float32Array(E*4), ord = new Float32Array(E*4);
      for(let k = 0; k < E; k++){ side.set([-1, 1, -1, 1], k*4); end.set([0, 0, 1, 1], k*4); ord.fill(k, k*4, k*4 + 4); const v = k*4; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }
      geo.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1)); geo.setAttribute('aOrd', new THREE.BufferAttribute(ord, 1));
      geo.setIndex(idx); geo.setDrawRange(0, 0);
      const mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: LLINE_VS, fragmentShader: LLINE_FS, side: THREE.DoubleSide,
        uniforms: { uBox: lst.uBox, uRes: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 1 }, uGap: { value: new THREE.Vector2(5, 11) }, uDraw: { value: 0 }, uCount: { value: 0 }, uLevel: { value: 0 }, uCol: { value: new THREE.Vector3().fromArray(LS.COL) } } }, add));
      lst.lines = new THREE.Mesh(geo, mat); lst.lines.frustumCulled = false; lst.lines.renderOrder = -1.35; lst.lines.visible = false; scene.add(lst.lines); }
    { const A = LS.AIR, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', dyn(new Float32Array(A*3), 3)); geo.setAttribute('aSize', dyn(new Float32Array(A), 1)); geo.setAttribute('aLevel', dyn(new Float32Array(A), 1));
      const mat = new THREE.ShaderMaterial(Object.assign({ vertexShader: LANTERN_VS, fragmentShader: LANTERN_FS, uniforms: { uDpr: { value: 1 }, uHead: { value: new THREE.Vector3().fromArray(LS.HEAD) } } }, add));
      lst.lan = new THREE.Points(geo, mat); lst.lan.frustumCulled = false; lst.lan.renderOrder = 1.3; lst.lan.visible = false; scene.add(lst.lan); }
  }
  // A frame of it. o.stars: false (the switch is off), null (no lyrics just now), or { title, count, done }.
  function lstStep(dt, o, L, on, e, reduce){
    const so = o.stars || null;
    if(!lst.made){ if(!so || !(so.count > 0)) return; lstMake(); }
    const aspect = cam.w/Math.max(1, cam.h), tall = aspect < 0.8, K = lst.sky.state;
    // the box the stars are in: it slides a little with the nebula's core, and ends above the page's own words (the highest they have been this song: it does not breathe line by line)
    let sx = 0, sy = 0;
    if(neb.built && neb.on > 0.002){ const c = neb.pass.mat.uniforms.uCore.value; sx = c.x - NB.CORE_AT[0]; sy = NB.CORE_AT[1] - c.y; }
    const bd = o.band && o.band.bottom > o.band.top ? o.band : null;
    if(bd) lst.bandMin = Math.min(lst.bandMin, bd.top); else lst.bandMin = 2;
    lst.bandTop += (lst.bandMin - lst.bandTop)*(1 - Math.exp(-dt/1.5));
    const box = starBox(tall, lst.bandTop < 1.5 ? lst.bandTop : undefined, sx, sy, lst.box), bw = box[2] - box[0], bh = box[3] - box[1];
    camera.updateMatrixWorld();
    at(on.U, LS.FROM, lstV).project(camera);
    const from = lstV.z < 1 && Math.abs(lstV.x) < 1.2 && Math.abs(lstV.y) < 1.2 ? (lst.from[0] = (lstV.x + 1)/2, lst.from[1] = (1 - lstV.y)/2, lst.from) : null;
    lst.sky.step(dt, { song: so, left: o.song && o.song.len > 0 ? Math.max(0, o.song.len - o.song.at) : -1, playing: !!o.playing, reduce: reduce, small: lst.small, tall: tall,
                       can: !!from && on.here > 0.5, U: on.U, from: from, box: box, aspect: aspect });
    const seen = K.show > 0 && K.n > 0;
    lst.pts.visible = seen; lst.lines.visible = seen && K.draw > 0; lst.lan.visible = seen && K.air.length > 0;
    lst.shown = 0;
    if(!seen) return;
    const pa = lst.pts.geometry.attributes;
    if(K.laid !== lst.laid){                                 // another song's sky: its places, and its lines
      lst.laid = K.laid;
      const px = lst.small ? LS.PX_SMALL : LS.PX, la = lst.lines.geometry.attributes;
      for(let i = 0; i < K.n; i++){ pa.position.array.set([K.pts[i][0], K.pts[i][1], 0], i*3); pa.aSize.array[i] = px[0] + (px[1] - px[0])*K.big[i]; }
      K.links.forEach((l, k) => { const a = K.pts[l[0]], b = K.pts[l[1]]; for(let v = 0; v < 4; v++){ la.aA.array.set(a, k*8 + v*2); la.aB.array.set(b, k*8 + v*2); } });
      pa.position.needsUpdate = pa.aSize.needsUpdate = la.aA.needsUpdate = la.aB.needsUpdate = true;
      lst.pts.geometry.setDrawRange(0, K.n); lst.lines.geometry.setDrawRange(0, K.links.length*6);
    }
    lst.uBox.value.set(box[0], box[1], bw, bh);
    // where the strip is on the screen (as the nebula reads it): a star that near it is out
    at(cam.c - 1.5, 0, lstV).project(camera); at(cam.c + 1.5, 0, lstV2).project(camera);
    if(lstV.z < 1 && lstV2.z < 1 && Math.abs(lstV2.x - lstV.x) > 0.02){
      const x0 = (lstV.x + 1)/2, y0 = (lstV.y + 1)/2, x1 = (lstV2.x + 1)/2, y1 = (lstV2.y + 1)/2;
      lst.strip[0] = (x0 + x1)/2; lst.strip[1] = (y0 + y1)/2; lst.strip[2] = Math.max(-1.5, Math.min(1.5, (y1 - y0)/(x1 - x0)));
      at(cam.c, 0.5, lstV).project(camera); at(cam.c, -0.5, lstV2).project(camera);
      lst.strip[3] = Math.max(0.02, Math.min(0.4, Math.abs(lstV.y - lstV2.y)/4));
    }
    lst.eye += (clamp01(o.eye || 0) - lst.eye)*(1 - Math.exp(-dt/NB.EYE_S));
    const all = K.show*(1 - (1 - LS.EYE)*lst.eye), far = sstep(0.3, 0.8, cam.wide);   // (the whole film in view: the strip is no line across the screen any more, and the box is clear of it)
    const bandOn = bd ? 1 : 0, bandMid = bd ? (bd.top + bd.bottom)/2 : 0, bandHalf = bd ? (bd.bottom - bd.top)/2 : 0;
    for(let i = 0; i < K.n; i++){
      const x = box[0] + K.pts[i][0]*bw, y = box[1] + K.pts[i][1]*bh;
      const above = (1 - y) - (lst.strip[1] + lst.strip[2]*(x - lst.strip[0]));
      let lv = K.lv[i]*(far + (1 - far)*sstep(LS.STRIP[0]*lst.strip[3], LS.STRIP[1]*lst.strip[3], above));
      if(bandOn) lv *= sstep(bandHalf, bandHalf + 0.03, Math.abs(y - bandMid));
      if(!reduce) lv *= 1 - LS.BREATH*(0.5 + 0.5*Math.sin(2*Math.PI*(K.t*K.hz[i] + K.ph[i])));
      pa.aLevel.array[i] = LS.LEVEL*all*lv*(1 + LS.STAR_GLOW*K.glow);
      if(pa.aLevel.array[i] > 0.004) lst.shown++;
    }
    pa.aLevel.needsUpdate = true;
    const su = lst.pts.material.uniforms; su.uDpr.value = cam.dpr; su.uGrow.value = 1 + 0.2*K.glow;
    // the lines (Reduce Motion: they come up together, not drawn one after another)
    if(lst.lines.visible){
      const u = lst.lines.material.uniforms;
      u.uRes.value.set(canvas.width, canvas.height); u.uWidth.value = LS.LINE_PX*cam.dpr; u.uGap.value.set(LS.LINE_GAP[0]*cam.dpr, LS.LINE_GAP[1]*cam.dpr);
      u.uCount.value = K.links.length; u.uDraw.value = reduce ? 1 : K.draw;
      u.uLevel.value = LS.LINE_LEVEL*K.line*all*(reduce ? sstep(0, 0.6, K.draw) : 1);
    }
    // the lanterns: each from its own card's top edge to its own star; the bass makes them glow a little more
    const sw = lst.swell.step(dt, o.playing ? (L.glow - N.GLOW_REST)/(1 - N.GLOW_REST) : 0, reduce);
    if(lst.lan.visible){
      const a = lst.lan.geometry.attributes, size = (lst.small ? LS.LANTERN_PX_SMALL : LS.LANTERN_PX)*(1 + (LS.LANTERN_FAR - 1)*cam.wide);
      for(let j = 0; j < LS.AIR; j++){
        const f = K.air[j];
        if(!f){ a.aLevel.array[j] = 0; continue; }
        at(f.U, LS.FROM, lstV).project(camera);
        if(lstV.z < 1 && Math.abs(lstV.x) < 3 && Math.abs(lstV.y) < 3){ f.x0 = (lstV.x + 1)/2; f.y0 = (1 - lstV.y)/2; }
        else if(f.x0 < 0){ f.x0 = 0.5; f.y0 = 0.6; }
        const p = K.pts[f.star], q = lanternAt(f.t, f.x0, f.y0, box[0] + p[0]*bw, box[1] + p[1]*bh, f.ph, aspect, lst.tmp, f.secs);
        a.position.array.set([q[0], q[1], 0], j*3); a.aSize.array[j] = size*q[2];
        a.aLevel.array[j] = LS.LANTERN_LEVEL*all*q[3]*(1 + LS.BASS*sw)*(bandOn ? 1 - LS.WORDS*(1 - sstep(bandHalf, bandHalf + 0.05, Math.abs(q[1] - bandMid))) : 1);
      }
      a.position.needsUpdate = a.aSize.needsUpdate = a.aLevel.needsUpdate = true;
      lst.lan.material.uniforms.uDpr.value = cam.dpr;
    }
  }
  return { stars: lst, step: lstStep };
}

Object.assign(parts, { starSeed, starLayout, starLinks, starBox, starsLit, starEnding, lanternSecs, lanternAt, createStarSky, createLyricStars });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
