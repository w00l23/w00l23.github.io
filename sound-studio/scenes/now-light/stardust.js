// Now Light 🎞️, its Stardust ✨ (the strip as sparkle dots, its glints, the haze and the tiny stars) and its Glow Trail:
// where the dots are and how they shimmer (no browser needed), their shaders, createTrail and createDust.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { WIN_V, FRAME_W, NOWLIGHT, rng, TAIL, clamp01, sstep, STRIP_M, GL, trailLen, STAR_FS } = parts;

// ---- Stardust: the strip as sparkle dots (the parts that need no browser) ----
// Where the dots are. Each is a place on the film (U along it, in frames;
// across -0.5..0.5 of its height) on one of its lines: kind 0 an edge, 1 a
// sprocket hole's outline, 2 a picture's border, 3 loose dust a little off a
// line. They are in a shuffled order, so drawing only the first share of them
// thins every line evenly (the pace guard, and a small screen).
function dustHoles(){ const m = (1 - WIN_V)/2; return { v: 0.5 - m*0.5, hv: m*0.28, hu: 0.245/4 }; }   // a sprocket hole, as FILM_FS draws it: its middle (from the film's middle), half its height, half its width
function dustInPicture(U, a, n){ return U > 0 && U < n && Math.abs(U - Math.floor(U) - 0.5) < FRAME_W/2 && Math.abs(a) < WIN_V/2; }
function dustLayout(n, seed){
  const D = NOWLIGHT.DUST, r = rng(seed || 20261211), dots = [], H = dustHoles();
  const ACROSS = WIN_V/(FRAME_W*0.75);                     // a step along the film is this many times as long as the same step across it
  const gauss = () => (r() + r() + r() - 1.5)/1.5;
  const put = (U, a, kind) => {
    const big = r(), s = big*big*big;                      // most dots are small, a few large
    const th = r()*Math.PI*2, up = 0.25 + 0.75*r(), far = 0.35 + 0.65*r();
    const hz = D.TWINKLE_HZ[0] + (D.TWINKLE_HZ[1] - D.TWINKLE_HZ[0])*r(), bass = r() < D.SHIMMER_SHARE;   // (hz 0: it does not twinkle; it shimmers with the bass)
    dots.push({ U: U, a: a, kind: kind, size: D.SIZE[0] + (D.SIZE[1] - D.SIZE[0])*s, seed: r(), hz: bass ? 0 : hz,
                bright: (kind === 3 ? 0.45 : 0.7) + 0.3*r(), dx: Math.cos(th)*far, dy: (up - 0.25)*far*1.3, dz: Math.sin(th)*far });
  };
  // the film's two edges
  for(let U = -TAIL; U <= n + TAIL; U += D.STEP) for(const side of [-1, 1]) put(Math.min(n + TAIL, U + D.STEP*0.8*r()), side*0.497, 0);
  // the sprocket holes: four to a frame, in both margins
  for(let k = Math.ceil(-TAIL*4); k < (n + TAIL)*4; k++){
    const cu = (k + 0.5)/4;
    if(cu - H.hu < -TAIL || cu + H.hu > n + TAIL) continue;
    const w = 2*H.hu, h = 2*H.hv/ACROSS, per = 2*(w + h);   // (its outline's length, in frames)
    for(const side of [-1, 1]) for(let j = 0; j < D.HOLE; j++){
      let d = ((j + 0.7*r())/D.HOLE)*per, x, y;
      if(d < w){ x = d; y = 0; } else if(d < w + h){ x = w; y = d - w; } else if(d < 2*w + h){ x = 2*w + h - d; y = h; } else { x = 0; y = per - d; }
      put(cu - H.hu + x, side*(H.v - H.hv + y*ACROSS), 1);
    }
  }
  // each picture's border (a hair outside the picture: no dot sits on it)
  const OUT = 0.006;
  for(let i = 0; i < n; i++){
    const u0 = i + 0.5 - FRAME_W/2 - OUT, w = FRAME_W + 2*OUT, a0 = -WIN_V/2 - OUT*ACROSS, h = (WIN_V + 2*OUT*ACROSS)/ACROSS, per = 2*(w + h);
    for(let d0 = 0; d0 < per; d0 += D.STEP){
      const d = Math.min(per - 1e-6, d0 + D.STEP*0.8*r()); let x, y;
      if(d < w){ x = d; y = 0; } else if(d < w + h){ x = w; y = d - w; } else if(d < 2*w + h){ x = 2*w + h - d; y = h; } else { x = 0; y = per - d; }
      put(u0 + x, a0 + y*ACROSS, 2);
    }
  }
  // loose dust: a little off a line, never inside a picture
  for(let k = 0, lines = dots.length, want = Math.round(lines*D.LOOSE), tries = 0; k < want && tries < want*8; tries++){
    const from = dots[Math.floor(r()*lines)], U = from.U + gauss()*0.05, a = from.a + gauss()*0.035;
    if(U < -TAIL || U > n + TAIL || Math.abs(a) > 0.56 || dustInPicture(U, a, n)) continue;
    put(U, a, 3); k++;
  }
  for(let i = dots.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)), t = dots[i]; dots[i] = dots[j]; dots[j] = t; }
  return dots;
}
// How bright a dot is: its own slow twinkle (t: the sparkle's own clock, which
// stands still with Reduce Motion), or, for a dot that does not twinkle
// (hz 0: it keeps the brightness its own number gives it), the bass's shimmer.
function dustLevel(dot, t, shim){
  const D = NOWLIGHT.DUST;
  return dot.bright*(1 - D.TWINKLE*(0.5 + 0.5*Math.sin(2*Math.PI*(t*dot.hz + dot.seed))))*(1 + (dot.hz > 0 ? 0 : D.SHIMMER*shim));
}
// The bass in the dots: it follows the light's glow (0..1 over its rest), and
// may change direction only once in SHIMMER_TURN_MS. With Reduce Motion: none.
function createShimmer(){
  const D = NOWLIGHT.DUST, S = { v: 0, dir: 0, at: -1e9, t: 0 };
  function step(dt, pulse, reduce){
    dt = Math.max(0, Math.min(0.1, dt || 0)); S.t += dt;
    const want = reduce ? 0 : clamp01(pulse || 0);
    let dir = want > S.v + 0.012 ? 1 : want < S.v - 0.012 ? -1 : 0;
    if(dir && dir !== S.dir){
      if((S.t - S.at)*1000 >= D.SHIMMER_TURN_MS){ S.dir = dir; S.at = S.t; }
      else dir = 0;                                        // too soon to turn: it holds
    }
    if(dir) S.v += (want - S.v)*(1 - Math.exp(-dt/(dir > 0 ? D.SHIMMER_UP : D.SHIMMER_DOWN)));
    return S.v;
  }
  return { state: S, step: step };
}
// The glints: where they stand (on the film's edges and on the pictures'
// borders, GLINTS to a frame), and how bright each is: breathing slowly by
// itself, and popped by the voice. A pop goes to a glint in view that is at
// rest; never two within POP.GAP_MS; a popped glint is left alone until it has
// faded. With Reduce Motion they are still, and none pops.
function glintLayout(n, seed){
  const D = NOWLIGHT.DUST, r = rng(seed || 20261213), out = [];
  for(let k = -1; k <= n; k++) for(let j = 0; j < D.GLINTS; j++){
    const U = k + (j + 0.15 + 0.7*r())/D.GLINTS, line = r();
    let a = line < 0.36 ? 0.497 : line < 0.6 ? -0.497 : (line < 0.8 ? 1 : -1)*(WIN_V/2 + 0.004);
    if(Math.abs(a) < 0.45 && !(U > 0 && U < n)) a = a > 0 ? 0.497 : -0.497;   // (past the strip's frames there are no borders)
    const q = r();
    out.push({ U: U, a: a, seed: r(), hz: D.GLINT_HZ[0] + (D.GLINT_HZ[1] - D.GLINT_HZ[0])*r(), rest: D.GLINT_REST[0] + (D.GLINT_REST[1] - D.GLINT_REST[0])*q*q });
  }
  return out;
}
function createGlints(list, random){
  const D = NOWLIGHT.DUST, P = D.POP, rnd = random || Math.random, n = list.length;
  const S = { level: new Float32Array(n), at: new Float32Array(n).fill(-1e9), gain: new Float32Array(n), t: 0, clock: 0, avg: 0, last: -1e9, pops: 0 };
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0)); o = o || {};
    const reduce = !!o.reduce, voice = o.playing ? clamp01(o.voice || 0) : 0;
    S.t += dt; if(!reduce) S.clock += dt;
    if(!reduce && voice > P.FLOOR && voice > S.avg*P.RISE && (S.t - S.last)*1000 >= P.GAP_MS){
      const left = o.left === undefined ? -1e9 : o.left, right = o.right === undefined ? 1e9 : o.right;
      let pick = -1, seen = 0;
      for(let i = 0; i < n; i++) if(list[i].U >= left && list[i].U <= right && S.t - S.at[i] > P.IN_S + P.OUT_S){ seen++; if(rnd()*seen < 1) pick = i; }   // one of those in view and at rest, each as likely
      if(pick >= 0){ S.at[pick] = S.t; S.gain[pick] = P.LEVEL*(0.6 + 0.4*clamp01((voice - S.avg)/0.2)); S.last = S.t; S.pops++; }
    }
    S.avg += (voice - S.avg)*(1 - Math.exp(-dt/P.AVG_S));
    for(let i = 0; i < n; i++){
      const g = list[i], rest = g.rest*(reduce ? 0.8 : 0.6 + 0.4*Math.sin(2*Math.PI*(S.clock*g.hz + g.seed)));
      const since = S.t - S.at[i], pop = reduce ? 0 : since < P.IN_S ? sstep(0, P.IN_S, since) : 1 - sstep(0, P.OUT_S, since - P.IN_S);
      S.level[i] = Math.min(1, rest + S.gain[i]*pop);
    }
    return S.level;
  }
  return { state: S, step: step, list: list };
}
// The song's end: how far apart the dots are (0: the strip; 1: dust). It
// begins once, as the ending passes DRIFT.AT, and runs by its own clock: apart,
// held a moment, gathered again, all before the last note's wave. A skip back
// out of the ending gathers them at once; it can begin again only after the
// ending is over. With Reduce Motion: never.
function createDrift(){
  const R = NOWLIGHT.DUST.DRIFT, S = { k: 0, phase: 'rest', t: 0, armed: true, e: 0 };
  const ease = x => { x = clamp01(x); return x*x*(3 - 2*x); };
  function step(dt, e, reduce){
    dt = Math.max(0, Math.min(0.1, dt || 0)); e = clamp01(e || 0);
    const was = S.e; S.e = e;
    if(e < 0.05) S.armed = true;
    if(reduce){ S.phase = 'rest'; S.k = 0; return 0; }
    if(S.phase === 'rest' && S.armed && e >= R.AT[0] && e <= R.AT[1] && e >= was){ S.phase = 'out'; S.t = 0; S.armed = false; }
    else if((S.phase === 'out' || S.phase === 'in') && e < R.AT[0] - 0.08){ S.phase = 'back'; S.t = 0; S.from = S.k; }
    if(S.phase === 'out'){ S.t += dt; S.k = ease(S.t/R.OUT_S); if(S.t >= R.OUT_S + R.HOLD_S){ S.phase = 'in'; S.t = 0; } }
    else if(S.phase === 'in'){ S.t += dt; S.k = 1 - ease(S.t/R.IN_S); if(S.t >= R.IN_S){ S.phase = 'rest'; S.k = 0; } }
    else if(S.phase === 'back'){ S.t += dt; S.k = S.from*(1 - ease(S.t/R.BACK_S)); if(S.t >= R.BACK_S){ S.phase = 'rest'; S.k = 0; } }
    return S.k;
  }
  return { state: S, step: step };
}
// The pace guard: the share of the dots that is drawn. gapMs: the real time
// since the last frame; paceMs: the screen's own (the page says; 60 a second
// without it). Slow for DOWN_S: a step down. Clean for UP_S: a step up, and a
// step up that does not hold makes the next one wait twice as long.
// small: a small screen's shorter list of shares.
function createDial(small){
  const A = NOWLIGHT.DUST.DIAL, SH = small ? A.SHARES_SMALL : A.SHARES, S = { i: 0, ms: 0, slow: 0, calm: 0, need: A.UP_S, upAt: -1e9, t: 0 };
  function step(dt, gapMs, paceMs){
    dt = Math.max(0, Math.min(0.1, dt || 0)); S.t += dt;
    const pace = paceMs > 0 ? paceMs : 1000/60;
    if(!(gapMs > 0 && gapMs < 250)) return SH[S.i];  // (the scene has been away: no reading)
    S.ms = S.ms ? S.ms + (gapMs - S.ms)*0.08 : gapMs;
    if(S.ms > pace*A.SLOW){
      S.calm = 0; S.slow += dt;
      if(S.slow >= A.DOWN_S && S.i < SH.length - 1){ if(S.t - S.upAt < 4) S.need = Math.min(80, S.need*2); S.i++; S.slow = 0; }
    } else if(S.ms < pace*A.CLEAN){
      S.slow = 0;
      if(S.i > 0){ S.calm += dt; if(S.calm >= S.need){ S.calm = 0; S.i--; S.upAt = S.t; } }
    } else { S.slow = 0; S.calm = Math.max(0, S.calm - dt); }
    return SH[S.i];
  }
  // at(): the step it is on. back(i): given back to step i at once, if that is more of the dots than now (the page lends the
  // ending's steps down: see nowLightEndingLends), with its wait for a step up as at first; a step down soon after doubles it again.
  function at(){ return S.i; }
  function back(i){ if(!(i >= 0) || i >= S.i) return; S.i = i; S.slow = 0; S.calm = 0; S.need = A.UP_S; S.upAt = S.t; }
  return { state: S, step: step, at: at, back: back };
}
// The haze's picture, worked out number by number and solid (as the glow's is:
// see glowTex): soft purple cloud in a wandering band, pinker where it is
// thick, fading to nothing at the picture's edges. w, h: its size; returns its
// r, g, b, 0..1, three to a pixel.
function hazePixels(w, h, seed){
  const r = rng(seed || 20261221), G = 64, lat = new Float32Array(G*G);
  for(let i = 0; i < G*G; i++) lat[i] = r();
  const at = (x, y) => lat[(((y % G) + G) % G)*G + (((x % G) + G) % G)];
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx*fx*(3 - 2*fx); fy = fy*fy*(3 - 2*fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a)*fx + (c - a)*fy + (a - b - c + d)*fx*fy; };
  const out = new Float32Array(w*h*3);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const u = x/(w - 1), v = y/(h - 1);
    let f = 0, amp = 0.5, px = u*6 + 3.1, py = v*3.2 + 7.7;
    for(let k = 0; k < 5; k++){ f += amp*noise(px, py); px = px*2.03 + 11.3; py = py*2.03 + 5.9; amp *= 0.5; }
    const mid = 0.56 + 0.1*Math.sin(u*5.2 + 0.8), band = Math.exp(-Math.pow((v - mid)/0.34, 2));
    let d = sstep(0.32, 0.82, f/0.97)*(0.4 + 0.6*band);     // cloud everywhere, thicker along the band
    d *= sstep(0, 0.14, u)*sstep(0, 0.14, 1 - u)*sstep(0, 0.16, v)*sstep(0, 0.16, 1 - v);
    const o = (y*w + x)*3;
    out[o] = d*0.36 + d*d*0.2; out[o + 1] = d*0.2 + d*d*0.05; out[o + 2] = d*0.62 + d*d*0.2;
  }
  return out;
}
// A place on the film as it is now, for the dots' and the glints' vertex shaders (FRAME_VS's own sum).
const DUST_STRIP = [
  'uniform vec3 uP[' + STRIP_M + ']; uniform vec3 uA[' + STRIP_M + ']; uniform vec2 uSpan;',
  'attribute float aU; attribute float aAcross;',
  'vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return b + 0.5*f*(c - a + f*(2.0*a - 5.0*b + 4.0*c - d + f*(3.0*(b - c) + d - a))); }',
  'vec3 onFilm(){',
  '  float x = clamp((aU - uSpan.x)*uSpan.y, 0.0, ' + (STRIP_M - 1).toFixed(1) + '), fi = min(floor(x), ' + (STRIP_M - 2).toFixed(1) + '), f = x - fi;',
  '  int i = int(fi), i0 = i > 0 ? i - 1 : 0, i3 = i < ' + (STRIP_M - 2) + ' ? i + 2 : ' + (STRIP_M - 1) + ';',
  '  vec3 pb = uP[i], pc = uP[i + 1], ab = uA[i], ac = uA[i + 1];',
  '  bool first = i == 0, last = i == ' + (STRIP_M - 2) + ';',
  '  return cr(first ? 2.0*pb - pc : uP[i0], pb, pc, last ? 2.0*pc - pb : uP[i3], f) + cr(first ? 2.0*ab - ac : uA[i0], ab, ac, last ? 2.0*ac - ab : uA[i3], f)*aAcross;',
  '}'].join('\n');
// Glow Trail: a soft ribbon behind the film, just behind the light (its own
// short piece of strip, moved along with the light: uOff), placed by the same
// curve as the film, so it follows the strip's tilt and dance.
const TRAIL_VS = [
  'uniform vec3 uP[' + STRIP_M + ']; uniform vec3 uA[' + STRIP_M + ']; uniform vec2 uSpan; uniform float uOff;',
  'attribute float aU; attribute float aAcross;',
  'varying vec2 vT; varying float vDist;',
  'vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return b + 0.5*f*(c - a + f*(2.0*a - 5.0*b + 4.0*c - d + f*(3.0*(b - c) + d - a))); }',
  'void main(){',
  '  vT = vec2(-aU, aAcross);',
  '  float x = clamp((aU + uOff - uSpan.x)*uSpan.y, 0.0, ' + (STRIP_M - 1).toFixed(1) + '), fi = min(floor(x), ' + (STRIP_M - 2).toFixed(1) + '), f = x - fi;',
  '  int i = int(fi), i0 = i > 0 ? i - 1 : 0, i3 = i < ' + (STRIP_M - 2) + ' ? i + 2 : ' + (STRIP_M - 1) + ';',
  '  vec3 pb = uP[i], pc = uP[i + 1], ab = uA[i], ac = uA[i + 1];',
  '  bool first = i == 0, last = i == ' + (STRIP_M - 2) + ';',
  '  vec3 p = cr(first ? 2.0*pb - pc : uP[i0], pb, pc, last ? 2.0*pc - pb : uP[i3], f) + cr(first ? 2.0*ab - ac : uA[i0], ab, ac, last ? 2.0*ac - ab : uA[i3], f)*aAcross;',
  '  vec4 mv = modelViewMatrix*vec4(p, 1.0); vDist = -mv.z; gl_Position = projectionMatrix*mv;',
  '}'].join('\n');
const TRAIL_FS = [
  'precision mediump float;',
  'uniform float uLen, uLevel, uHalf; uniform vec3 uHead, uTail; uniform vec2 uFog;',
  'varying vec2 vT; varying float vDist;',
  'void main(){',
  '  float d = vT.x, t = clamp(d/uLen, 0.0, 1.0), q = abs(vT.y)/uHalf;',          // d: frames behind the light
  '  float fall = (1.0 - t)*(1.0 - t)*smoothstep(-0.35, 0.3, d);',                   // (it begins under the light itself, and is gone LEN behind it)
  '  float w = exp(-q*q*2.4)*(1.0 - smoothstep(0.75, 1.0, q));',
  '  float fog = 1.0 - smoothstep(uFog.x, uFog.y, vDist);',
  '  gl_FragColor = vec4(mix(uHead, uTail, smoothstep(0.0, 0.8, t))*(uLevel*fall*w*fog), 1.0);',
  '}'].join('\n');
const SPARK_VS = [DUST_STRIP,
  'attribute float aLevel; attribute float aSize;',
  'uniform float uScale, uMaxPx; uniform vec2 uFog;',
  'varying float vA;',
  'void main(){',
  '  vec4 mv = modelViewMatrix*vec4(onFilm(), 1.0); float dist = max(0.5, -mv.z);',
  '  vA = aLevel*(1.0 - smoothstep(uFog.x, uFog.y, dist));',
  '  gl_PointSize = min(uMaxPx, aSize*uScale/dist);',
  '  mv.xyz *= 1.0 - 0.08/length(mv.xyz);',
  '  gl_Position = vA > 0.004 ? projectionMatrix*mv : vec4(2.0, 2.0, 2.0, 1.0);',
  '}'].join('\n');
const SPARK_FS = [
  'precision mediump float; varying float vA;',
  'void main(){ vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c)*4.0; float a = (exp(-r2*14.0) + 0.25*exp(-r2*3.0))*(1.0 - smoothstep(0.6, 1.0, r2)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62)*(a*vA), 1.0); }'].join('\n');
const DUST_VS = (function(){ const D = NOWLIGHT.DUST, R = D.DRIFT; return [DUST_STRIP,
  'attribute vec4 aLook; attribute vec3 aDrift;',                               // its width, its own number, its twinkle's pace, how bright it is; and where it drifts to
  'uniform float uTime, uShim, uLevel, uScale, uMinPx, uMaxPx, uDrift; uniform vec2 uFog;',
  'varying vec3 vCol;',
  'void main(){',
  '  float s = aLook.y;',
  '  vec3 p = onFilm() + aDrift*(uDrift*' + GL(R.FAR) + ') + vec3(sin(uTime*0.5 + s*40.0), cos(uTime*0.4 + s*23.0), sin(uTime*0.3 + s*57.0))*(uDrift*' + GL(R.SWIRL) + ');',
  '  vec4 mv = modelViewMatrix*vec4(p, 1.0); float dist = max(0.5, -mv.z);',
  '  float fog = 1.0 - smoothstep(uFog.x, uFog.y, dist);',
  '  float tw = 1.0 - ' + GL(D.TWINKLE) + '*(0.5 + 0.5*sin(6.28318*(uTime*aLook.z + s)));',   // (dustLevel above is this, in JavaScript)
  '  float px = aLook.x*uScale/dist, thin = min(1.0, px/uMinPx);',               // one too small to draw is drawn at the least size, fainter
  '  float b = aLook.w*tw*(1.0 + (aLook.z > 0.0 ? 0.0 : ' + GL(D.SHIMMER) + '*uShim))*uLevel*fog*thin*(1.0 - ' + GL(R.DIM) + '*uDrift);',   // (a dot twinkles, or shimmers with the bass: never both)
  '  float k = fract(s*7.31);',
  '  vCol = (k < 0.2 ? vec3(1.0, 0.86, 0.6) : mix(vec3(1.0, 0.95, 0.88), vec3(0.8, 0.76, 1.0), fract(s*3.17)))*b;',   // a few gold; the rest warm white to pale lilac
  '  gl_PointSize = clamp(px, uMinPx, uMaxPx);',
  '  mv.xyz *= 1.0 - 0.07/length(mv.xyz);',                                      // a hair nearer the eye than the film it lies on (the same place on the screen)
  '  gl_Position = b > 0.004 ? projectionMatrix*mv : vec4(2.0, 2.0, 2.0, 1.0);',
  '}'].join('\n'); })();
const DUST_FS = [
  'precision mediump float; varying vec3 vCol;',
  'void main(){ vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c)*4.0; float a = (exp(-r2*16.0) + 0.3*exp(-r2*3.5))*(1.0 - smoothstep(0.6, 1.0, r2)); gl_FragColor = vec4(vCol*a, 1.0); }'].join('\n');
const GLINT_VS = [DUST_STRIP,
  'attribute float aLevel;',
  'uniform float uLevel, uScale, uMaxPx, uSize, uDrift; uniform vec2 uFog;',
  'varying float vA;',
  'void main(){',
  '  vec4 mv = modelViewMatrix*vec4(onFilm(), 1.0); float dist = max(0.5, -mv.z);',
  '  vA = aLevel*uLevel*(1.0 - smoothstep(uFog.x, uFog.y, dist))*(1.0 - uDrift);',
  '  gl_PointSize = min(uMaxPx, uSize*(0.45 + 0.55*aLevel)*uScale/dist);',
  '  mv.xyz *= 1.0 - 0.09/length(mv.xyz);',
  '  gl_Position = vA > 0.004 ? projectionMatrix*mv : vec4(2.0, 2.0, 2.0, 1.0);',
  '}'].join('\n');
const GLINT_FS = [
  'precision mediump float; varying float vA;',
  'void main(){',
  '  vec2 c = abs(gl_PointCoord - 0.5)*2.0; float r2 = dot(c, c);',
  '  float core = exp(-r2*60.0) + 0.22*exp(-r2*9.0);',
  '  float rays = exp(-c.y*46.0)*(1.0 - c.x)*(1.0 - c.x) + exp(-c.x*46.0)*(1.0 - c.y)*(1.0 - c.y);',   // four points: one line across, one up and down
  '  float a = (core + 0.55*rays)*(1.0 - smoothstep(0.7, 1.0, max(c.x, c.y)));',
  '  gl_FragColor = vec4(vec3(1.0, 0.95, 0.84)*(a*vA), 1.0);',
  '}'].join('\n');
const HAZE_VS = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
const HAZE_FS = 'precision mediump float; uniform sampler2D tHaze; uniform float uLevel; varying vec2 vUv;\nvoid main(){ gl_FragColor = vec4(texture2D(tHaze, vUv).rgb*uLevel, 1.0); }';
const STAR2_VS = [                                                               // (STAR_VS, with a level of its own: the stardust's tiny stars ease in with it)
  'attribute float aSize; attribute float aPhase; attribute vec3 aCol;',
  'uniform float uTime, uTwinkle, uDpr, uLevel; varying vec3 vCol;',
  'void main(){',
  '  float tw = 1.0 - uTwinkle*(0.5 + 0.5*sin(uTime*(0.7 + 0.9*fract(aPhase*7.0)) + aPhase*6.2832));',
  '  vCol = aCol*tw*uLevel; gl_PointSize = aSize*uDpr; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0);',
  '}'].join('\n');


// The Glow Trail, for the scene that is being made (rig: what now-light.js lends each part). step: a frame of it.
function createTrail(rig){
  const { THREE, scene, camera, canvas, cam, strip, ribbon, fog } = rig, N = NOWLIGHT;
  // Glow Trail: the light leaves a soft glow behind it, on the strip and round the cards it has passed
  const TR = N.TRAIL, trail = { on: 0, len: TR.LEN, pulse: 0, beat: -1, beatAt: -9, sparks: [], next: 0, mesh: null, pts: null, small: Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < N.SMALL_SIDE };
  function trailMake(){                                      // made the first time it is switched on: off, nothing of it exists (the scene is as it was, to the pixel)
    const back = TR.LEN + TR.BASS_LEN + 0.4, geo = ribbon(-back, 0.45, TR.HALF, 48, false);
    const mat = new THREE.ShaderMaterial({ vertexShader: TRAIL_VS, fragmentShader: TRAIL_FS, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
      uniforms: { uOff: { value: 0 }, uLen: { value: TR.LEN }, uLevel: { value: 0 }, uHalf: { value: TR.HALF }, uHead: { value: new THREE.Vector3().fromArray(TR.HEAD) }, uTail: { value: new THREE.Vector3().fromArray(TR.TAIL) }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan } });
    trail.mesh = new THREE.Mesh(geo, mat); trail.mesh.frustumCulled = false; trail.mesh.renderOrder = 1.2; trail.mesh.visible = false; scene.add(trail.mesh);
    const k = TR.SPARKS, sgeo = new THREE.BufferGeometry(), dyn = (a, c) => { const b = new THREE.BufferAttribute(a, c); b.setUsage(THREE.DynamicDrawUsage); return b; };
    sgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k*3), 3));
    sgeo.setAttribute('aU', dyn(new Float32Array(k), 1)); sgeo.setAttribute('aAcross', dyn(new Float32Array(k), 1));
    sgeo.setAttribute('aLevel', dyn(new Float32Array(k), 1)); sgeo.setAttribute('aSize', dyn(new Float32Array(k), 1));
    const smat = new THREE.ShaderMaterial({ vertexShader: SPARK_VS, fragmentShader: SPARK_FS, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true,
      uniforms: { uScale: { value: 1 }, uMaxPx: { value: 24 }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan } });
    trail.pts = new THREE.Points(sgeo, smat); trail.pts.frustumCulled = false; trail.pts.renderOrder = 3.7; trail.pts.visible = false; scene.add(trail.pts);
    for(let j = 0; j < k; j++) trail.sparks.push({ U: 0, a: 0, a0: 0.5, born: -99, life: 1, v: 0, s: 1 });
  }
  const trailRnd = rng(20261213);
  function trailStep(dt, o, L, on, e, reduce){
    const to = o.trail ? 1 : 0;
    if(!trail.mesh){ if(!to) return; trailMake(); }
    if(trail.on !== to){ trail.on += (to - trail.on)*(1 - Math.exp(-dt/TR.FADE_S)); if(Math.abs(to - trail.on) < 0.004) trail.on = to; }
    const show = trail.on > 0;
    trail.mesh.visible = trail.pts.visible = show;
    if(!show){ for(const s of trail.sparks) s.born = -99; return; }
    // the bass: it lasts a little longer (the light's glow, eased slowly); a beat: one soft pulse
    const lenTo = trailLen(L.glow);
    trail.len += (lenTo - trail.len)*(1 - Math.exp(-dt/TR.LEN_S));
    if(L.beats !== trail.beat){ trail.beat = L.beats; if(!reduce && o.playing && cam.t - trail.beatAt >= TR.PULSE_GAP_S){ trail.beatAt = cam.t; } }
    trail.pulse = reduce ? 0 : Math.exp(-(cam.t - trail.beatAt)/TR.PULSE_S);
    const level = TR.LEVEL*trail.on*on.here*(1 - sstep(0.6, 0.95, e))*(1 + TR.PULSE*trail.pulse);   // (the ending's own light takes over)
    const u = trail.mesh.material.uniforms;
    u.uOff.value = on.U; u.uLen.value = trail.len; u.uLevel.value = level;
    // the sparkle dust: born just behind the light, in the film's margins; it drifts slowly outward and back along, and fades
    const most = trail.small ? TR.SPARKS_SMALL : TR.SPARKS, a = trail.pts.geometry.attributes, mean = (TR.SPARK_LIFE_S[0] + TR.SPARK_LIFE_S[1])/2;
    if(!reduce && o.playing && on.here > 0.6 && cam.t >= trail.next){
      const s = trail.sparks.slice(0, most).find(s => cam.t - s.born > s.life);
      if(s){ const side = trailRnd() < 0.5 ? -1 : 1;
        s.born = cam.t; s.life = TR.SPARK_LIFE_S[0] + (TR.SPARK_LIFE_S[1] - TR.SPARK_LIFE_S[0])*trailRnd();
        s.U = on.U - 0.15 - 0.5*trailRnd(); s.a0 = side*(TR.SPARK_ACROSS[0] + (TR.SPARK_ACROSS[1] - TR.SPARK_ACROSS[0])*trailRnd());
        s.v = side*(0.02 + 0.03*trailRnd()); s.s = 0.6 + 0.8*trailRnd(); }
      trail.next = cam.t + mean/most*(0.6 + 0.8*trailRnd());
    }
    for(let j = 0; j < TR.SPARKS; j++){
      const s = trail.sparks[j], age = cam.t - s.born, f = age/s.life;
      if(j >= most || f < 0 || f >= 1){ a.aLevel.array[j] = 0; continue; }
      a.aU.array[j] = s.U - 0.05*age; a.aAcross.array[j] = s.a0 + s.v*age;
      const tw = 0.75 + 0.25*Math.sin(cam.t*1.3 + j*2.1);
      a.aLevel.array[j] = TR.SPARK_LEVEL*trail.on*on.here*Math.sin(Math.PI*f)*tw*Math.exp(-Math.max(0, on.U - a.aU.array[j] - 0.4)/trail.len);
      a.aSize.array[j] = TR.SPARK_SIZE*s.s;
    }
    a.aU.needsUpdate = a.aAcross.needsUpdate = a.aLevel.needsUpdate = a.aSize.needsUpdate = true;
    trail.pts.material.uniforms.uScale.value = canvas.height/(2*Math.tan(camera.fov*Math.PI/360));
    trail.pts.material.uniforms.uMaxPx.value = 10*cam.dpr;
  }
  return { trail: trail, step: trailStep };
}

// Stardust, for the scene that is being made. step: a frame of it.
function createDust(rig){
  const { THREE, doc, renderer, scene, camera, canvas, cam, strip, fog, dustU, neb, inView } = rig, N = NOWLIGHT, n = N.FRAMES;
  // Stardust: the dots, the glints, the haze and the tiny stars. Built the first
  // time the switch is on (a film with it off never makes them), and not drawn
  // at all while it is off. The dots and the glints are placed by the strip's
  // own curve, so they dance with it; they keep the film's depth (a near part
  // of the strip hides a far one's dots) and are drawn after the frames.
  const DU = N.DUST;
  const dust = { on: 0, t: 0, share: 1, shown: 0, built: false, shim: createShimmer(), drift: createDrift(), dial: createDial(rig.small), glints: null, view: [0, 0], viewAt: -1e9,
                 dots: null, stars: null, haze: null, gl: null, count: 0, small: Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < N.SMALL_SIDE };
  function dustBuild(){
    dust.built = true;
    const gl = renderer.getContext(), range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE), maxPx = Math.min(512, range && range[1] || 64);
    // the dots
    const lay = dustLayout(n), c = lay.length, aU = new Float32Array(c), aAc = new Float32Array(c), look = new Float32Array(c*4), drift = new Float32Array(c*3);
    for(let i = 0; i < c; i++){ const d = lay[i]; aU[i] = d.U; aAc[i] = d.a; look.set([d.size, d.seed, d.hz, d.bright], i*4); drift.set([d.dx, d.dy, d.dz], i*3); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c*3), 3));   // (three.js counts by this; the shader places each by aU, aAcross)
    geo.setAttribute('aU', new THREE.BufferAttribute(aU, 1)); geo.setAttribute('aAcross', new THREE.BufferAttribute(aAc, 1));
    geo.setAttribute('aLook', new THREE.BufferAttribute(look, 4)); geo.setAttribute('aDrift', new THREE.BufferAttribute(drift, 3));
    const mat = new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true,
      uniforms: { uTime: { value: 0 }, uShim: { value: 0 }, uLevel: { value: 0 }, uScale: { value: 1 }, uMinPx: { value: 2 }, uMaxPx: { value: maxPx }, uDrift: { value: 0 }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan } });
    dust.dots = new THREE.Points(geo, mat); dust.dots.frustumCulled = false; dust.dots.renderOrder = 3.5; scene.add(dust.dots); dust.count = c;
    // the glints
    const gl0 = glintLayout(n), gc = gl0.length, gU = new Float32Array(gc), gA = new Float32Array(gc);
    for(let i = 0; i < gc; i++){ gU[i] = gl0[i].U; gA[i] = gl0[i].a; }
    dust.glints = createGlints(gl0);
    const ggeo = new THREE.BufferGeometry(), lv = new THREE.BufferAttribute(dust.glints.state.level, 1); lv.setUsage(THREE.DynamicDrawUsage);
    ggeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(gc*3), 3));
    ggeo.setAttribute('aU', new THREE.BufferAttribute(gU, 1)); ggeo.setAttribute('aAcross', new THREE.BufferAttribute(gA, 1)); ggeo.setAttribute('aLevel', lv);
    const gmat = new THREE.ShaderMaterial({ vertexShader: GLINT_VS, fragmentShader: GLINT_FS, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true,
      uniforms: { uLevel: { value: 0 }, uScale: { value: 1 }, uMaxPx: { value: maxPx }, uSize: { value: DU.GLINT_SIZE }, uDrift: { value: 0 }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan } });
    dust.gl = new THREE.Points(ggeo, gmat); dust.gl.frustumCulled = false; dust.gl.renderOrder = 3.6; scene.add(dust.gl);
    // the haze: a piece of sky far behind everything, with its picture on it
    { const W = 384, H = 192, px = hazePixels(W, H), cv = doc.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d'), img = g.createImageData(W, H), d = img.data;
      for(let k = 0; k < W*H; k++){ d[k*4] = Math.round(255*Math.min(1, px[k*3])); d[k*4 + 1] = Math.round(255*Math.min(1, px[k*3 + 1])); d[k*4 + 2] = Math.round(255*Math.min(1, px[k*3 + 2])); d[k*4 + 3] = 255; }
      g.putImageData(img, 0, 0);
      const NX = 24, NY = 12, R = 300, pos = new Float32Array((NX + 1)*(NY + 1)*3), uv = new Float32Array((NX + 1)*(NY + 1)*2), idx = [];
      for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){
        const a = (i/NX - 0.5)*3.6, e = -0.95 + 2.1*j/NY, k = j*(NX + 1) + i;   // (as the far stars are placed: round the strip's far side, a little below it to well above)
        pos.set([Math.sin(a)*Math.cos(e)*R, Math.sin(e)*R, -Math.cos(a)*Math.cos(e)*R], k*3); uv.set([i/NX, j/NY], k*2);
        if(i < NX && j < NY) idx.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1);
      }
      const hgeo = new THREE.BufferGeometry();
      hgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); hgeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); hgeo.setIndex(idx);
      const tex = new THREE.CanvasTexture(cv); tex.flipY = false;
      const hmat = new THREE.ShaderMaterial({ vertexShader: HAZE_VS, fragmentShader: HAZE_FS, uniforms: { tHaze: { value: tex }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
      dust.haze = new THREE.Mesh(hgeo, hmat); dust.haze.frustumCulled = false; dust.haze.renderOrder = -1; scene.add(dust.haze); }
    // more tiny stars, spread higher and lower than the far stars (an upright phone's tall view)
    { const r = rng(20261215), c2 = DU.STARS, pos = new Float32Array(c2*3), size = new Float32Array(c2), phase = new Float32Array(c2), col = new Float32Array(c2*3);
      for(let i = 0; i < c2; i++){
        const a = (r() - 0.5)*3.4, e = -0.8 + 1.9*r(), R = 160 + r()*110;
        pos.set([Math.sin(a)*Math.cos(e)*R, Math.sin(e)*R, -Math.cos(a)*Math.cos(e)*R], i*3);
        size[i] = 1 + r()*r()*1.6; phase[i] = r();
        const b = 0.3 + 0.6*r(), k = r();
        col.set(k < 0.16 ? [b, b*0.86, b*0.62] : k < 0.5 ? [b*0.86, b*0.78, b] : [b*0.8, b*0.88, b], i*3);   // a few gold, some lilac, the rest pale blue
      }
      const sgeo = new THREE.BufferGeometry();
      sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sgeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      sgeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1)); sgeo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
      const smat = new THREE.ShaderMaterial({ vertexShader: STAR2_VS, fragmentShader: STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 0.3 }, uDpr: { value: 1 }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      dust.stars = new THREE.Points(sgeo, smat); dust.stars.frustumCulled = false; dust.stars.renderOrder = 0; scene.add(dust.stars); }
  }
  // A frame of it: the switch easing, the bass in the dots, the voice in the glints, the ending's drift, and the pace guard.
  function dustStep(dt, gapMs, o, L, e, reduce){
    const to = o.dust ? 1 : 0;
    if(dust.on !== to){ dust.on += (to - dust.on)*(1 - Math.exp(-dt/DU.FADE_S)); if(Math.abs(to - dust.on) < 0.004) dust.on = to; }
    dustU.value = dust.on;
    if(to && !dust.built) dustBuild();
    if(!dust.built) return;
    const seen = dust.on > 0.002;
    dust.dots.visible = dust.gl.visible = dust.haze.visible = dust.stars.visible = seen;
    if(neb.on > 0.998) dust.haze.visible = false;          // (the Nebula has all of the haze's place: it is not drawn under it)
    if(!seen) return;
    if(!reduce) dust.t += dt;                              // the sparkle's own clock: it stands still with Reduce Motion
    const shim = dust.shim.step(dt, o.playing ? (L.glow - N.GLOW_REST)/(1 - N.GLOW_REST) : 0, reduce), apart = dust.drift.step(dt, e, reduce);
    const share = dust.dial.step(dt, gapMs, o.pace)*(dust.small ? DU.SMALL : 1);
    dust.share += (share - dust.share)*(1 - Math.exp(-dt/DU.DIAL.EASE_S)); if(Math.abs(share - dust.share) < 0.002) dust.share = share;
    dust.shown = Math.round(dust.count*dust.share);
    dust.dots.geometry.setDrawRange(0, dust.shown);
    const scale = canvas.height/(2*Math.tan(camera.fov*Math.PI/360)), u = dust.dots.material.uniforms, gu = dust.gl.material.uniforms;
    u.uTime.value = dust.t; u.uShim.value = shim; u.uLevel.value = DU.LEVEL*dust.on; u.uScale.value = scale; u.uMinPx.value = DU.MIN_PT*cam.dpr; u.uDrift.value = apart;
    if(cam.t - dust.viewAt > 0.5 && cam.c >= 0){ dust.viewAt = cam.t; const v = inView(); dust.view[0] = v[0]; dust.view[1] = v[1]; }   // (what of the strip is on the screen: looked up twice a second)
    dust.glints.step(dt, { voice: o.voice, playing: !!o.playing, reduce: reduce, left: dust.view[0], right: dust.view[1] });
    dust.gl.geometry.attributes.aLevel.needsUpdate = true;
    gu.uLevel.value = dust.on; gu.uScale.value = scale; gu.uDrift.value = apart;
    dust.haze.material.uniforms.uLevel.value = DU.HAZE*dust.on*(1 - neb.on)*(1 - DU.HAZE_END*sstep(N.END_EYE[0], N.END_EYE[1], e));   // (the Nebula takes the haze's place)
    const su = dust.stars.material.uniforms; su.uTime.value = cam.t; su.uTwinkle.value = reduce ? 0 : 0.3; su.uDpr.value = cam.dpr; su.uLevel.value = dust.on;
  }
  return { dust: dust, step: dustStep };
}

Object.assign(parts, { dustHoles, dustInPicture, dustLayout, dustLevel, createShimmer, glintLayout, createGlints, createDrift, createDial, hazePixels, createTrail,
                       createDust });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
