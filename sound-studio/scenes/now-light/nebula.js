// Now Light 🎞️, its Nebula 🌌 (the gas clouds and stars behind the film) and its Mood sky 🌦 (the song's mood, read from
// its spectrum): their numbers and shaders (no browser needed), and createNebula.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { sstep, NOWLIGHT, clamp01, rng, GL } = parts;

// ---- Nebula 🌌: gas clouds behind the strip (the parts that need no browser) ----
// How warm a colour is: 1 a red, -1 a blue, 0 a grey or a green (r, g, b: 0..1).
function nebWarmth(r, g, b){
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
  if(!(hi > 0.02)) return 0;
  const sat = (hi - lo)/hi;
  return Math.max(-1, Math.min(1, (r - b)/hi*1.5))*sstep(0.06, 0.4, sat);
}
// A look's three colours for a card that warm (its dark, its body, its light: nine numbers into out).
function nebColours(warm, out, look){
  const B = NOWLIGHT.NEB, K = B.LOOKS[look] || B.LOOKS[B.LOOK], to = warm >= 0 ? K.WARM : K.COOL, k = B.TINT*clamp01(Math.abs(warm)), base = K.BASE;
  out = out || new Float32Array(9);
  for(let i = 0; i < 3; i++) for(let c = 0; c < 3; c++) out[i*3 + c] = base[i][c] + (to[i][c] - base[i][c])*k;
  return out;
}
// How much of the clouds is left at a place: above > 0 is that far above the
// strip's middle (in screen heights), half the film's half height there.
// (NEB_FS below is this, in the shader.)
function nebShade(above, half, wide, look){
  const B = NOWLIGHT.NEB, a = B.NEAR[0]*half, b = B.NEAR[1]*half, dk = B.DARK + (B.ROSE_DARK - B.DARK)*clamp01(look || 0);   // (look 1: Rose)
  const sh = dk + (1 - dk)*sstep(a, b + B.RISE, above) + (B.BELOW - dk)*sstep(a, b + B.FALL, -above);
  return sh + (B.WIDE - sh)*clamp01(wide || 0);
}
// ...and how much is left where the page's own words are: off is how far a place is from the words' middle, half their half height (both in screen heights).
function nebWords(off, half, on){ const B = NOWLIGHT.NEB; return 1 - B.WORDS*clamp01(on)*(1 - sstep(half, half + B.WORDS_SOFT, Math.abs(off))); }
// The bass's swell: the light's glow, followed slowly up and more slowly down.
function createNebSwell(){
  const B = NOWLIGHT.NEB, S = { v: 0, mid: 0 };
  function step(dt, pulse, reduce){
    const to = reduce ? 0 : clamp01(pulse || 0);
    S.mid += (to - S.mid)*(1 - Math.exp(-dt/0.25));        // (first the beat is taken out of it...)
    S.v += (S.mid - S.v)*(1 - Math.exp(-dt/(S.mid > S.v ? B.SWELL_UP : B.SWELL_DOWN)));   // ...then it rises and settles
    if(reduce && S.v < 0.002) S.v = 0;
    return S.v;
  }
  return { state: S, step: step };
}
// The baby stars: [x, y] from the core's middle (screen heights, before the core's own scale), size in points, and which are new (lit by the treble, at threshold th).
function nebBabies(seed){
  const B = NOWLIGHT.NEB, r = rng(seed || 20261225), out = [];
  for(let i = 0; i < B.BABY; i++){
    const big = i < B.BABY_BIG, a = r()*Math.PI*2, d = B.BABY_R*Math.pow(r(), big ? 0.9 : 0.6), px = B.BABY_PX[big ? 1 : 0];
    out.push({ x: Math.cos(a)*d*1.25, y: Math.sin(a)*d*0.85, px: px[0] + (px[1] - px[0])*r(), big: big, fresh: i >= B.BABY - B.BABY_NEW,
               th: 0.15 + 0.7*(i - (B.BABY - B.BABY_NEW))/Math.max(1, B.BABY_NEW), hz: 0.05 + 0.1*r(), ph: r()*6.2832 });
  }
  return out;
}
const NEB_BABY_VS = ['attribute float aSize; attribute float aLevel; uniform vec3 uCore; uniform float uAsp, uDpr, uLevel; varying float vA; varying float vBig;',
  'void main(){ vA = aLevel*uLevel; vBig = step(12.0, aSize);',
  '  vec2 p = uCore.xy*2.0 - 1.0 + position.xy*2.0/uCore.z*vec2(1.0/uAsp, 1.0);',
  '  gl_PointSize = aSize*uDpr/sqrt(uCore.z); gl_Position = vA > 0.004 ? vec4(p, 0.0, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }'].join('\n');
const NEB_BABY_FS = ['precision mediump float; varying float vA; varying float vBig;',
  'void main(){ vec2 c = abs(gl_PointCoord - 0.5)*2.0; float r2 = dot(c, c);',
  '  float core = exp(-r2*40.0) + 0.3*exp(-r2*7.0);',
  '  float rays = (exp(-c.y*30.0)*(1.0 - c.x)*(1.0 - c.x) + exp(-c.x*30.0)*(1.0 - c.y)*(1.0 - c.y))*mix(0.35, 0.8, vBig);',   // four soft points
  '  float a = (core + rays)*(1.0 - smoothstep(0.75, 1.0, max(c.x, c.y)));',
  '  gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.86), vec3(1.0, 0.92, 0.96), exp(-r2*30.0))*(a*vA), 1.0); }'].join('\n');
// How large the clouds are worked out, for a picture w by h.
function nebSize(w, h, small){
  const B = NOWLIGHT.NEB, k = Math.sqrt((small ? B.PIXELS_SMALL : B.PIXELS)/Math.max(1, w*h));
  return [Math.max(16, Math.round(w*Math.min(1, k))), Math.max(16, Math.round(h*Math.min(1, k)))];
}
// Its stars: [angle round, angle up, how far, size in points, phase, twinkle, r, g, b] each. Three sizes.
function nebStars(seed, share){
  const B = NOWLIGHT.NEB, r = rng(seed || 20261224), out = [];
  for(let k = 0; k < 3; k++){
    const c = Math.max(k === 2 ? 6 : 1, Math.round(B.STARS[k]*(share || 1)));
    for(let i = 0; i < c; i++){
      const a = (r() - 0.5)*3.4, e = -0.7 + 1.8*r(), R = 160 + r()*110;
      const px = B.STAR_PX[k][0] + (B.STAR_PX[k][1] - B.STAR_PX[k][0])*r(), b = (k === 2 ? 0.75 : 0.4) + (k === 2 ? 0.25 : 0.55)*r(), hue = r();
      const col = hue < 0.2 ? [b*0.82, b, b*0.98] : hue < 0.5 ? [b*0.86, b*0.8, b] : [b*0.84, b*0.9, b];   // a few sea-green, some lilac, the rest pale blue
      out.push({ k: k, a: a, e: e, R: R, px: px, phase: r(), tw: r() < B.TWINKLE[k] ? B.TWINKLE_DEPTH : 0, col: col });
    }
  }
  return out;
}
// ---- Mood sky 🌦: the song's mood, read from its spectrum (the parts that need no browser) ----
const SKY_MOODS = ['sad', 'happy', 'calm', 'intense'];
const KEY_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KEY_MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];   // how much each note of a major and a minor key is heard (Krumhansl's profiles)
// Whether twelve notes' weights sound major (toward 1) or minor (toward -1); 0 while it is not clear.
function skyKey(chroma){
  let mean = 0; for(let i = 0; i < 12; i++) mean += chroma[i]/12;
  let dev = 0; for(let i = 0; i < 12; i++) dev += (chroma[i] - mean)*(chroma[i] - mean);
  if(!(dev > 1e-12)) return 0;
  const best = [-2, -2];
  for(let which = 0; which < 2; which++){ const P = which ? KEY_MIN : KEY_MAJ; let pm = 0, pd = 0;
    for(let i = 0; i < 12; i++) pm += P[i]/12;
    for(let i = 0; i < 12; i++) pd += (P[i] - pm)*(P[i] - pm);
    for(let r = 0; r < 12; r++){ let c = 0; for(let i = 0; i < 12; i++) c += (chroma[(i + r) % 12] - mean)*(P[i] - pm); c /= Math.sqrt(dev*pd); if(c > best[which]) best[which] = c; } }
  const m = best[0] - best[1], K = NOWLIGHT.NEB.MOOD.KEY_SURE;
  return (m < 0 ? -1 : 1)*sstep(K[0], K[1], Math.abs(m));
}
// The four moods' scores from a reading. f: { drive, bright } 0..1, mode -1..1 (minor..major), tempo 0..1 (under 0: not known).
function skyScores(f){
  const V = clamp01(0.5 + 0.34*(2*f.bright - 1) + 0.22*(f.mode || 0) + (f.tempo >= 0 ? 0.1*(f.tempo - 0.5) : 0));   // how light the song is
  const A = f.drive, low = 1 - sstep(0.38, 0.66, A), mid = sstep(0.45, 0.7, A), high = sstep(0.55, 0.85, A), up = sstep(0.45, 0.75, V), dark = 1 - sstep(0.3, 0.6, V);
  return [low*dark, mid*up, low*(1 - dark), high*(1 - 0.75*up)];     // sad: low and dark · happy: moving and light · calm: low, not dark · intense: driving, and not light
}
// The scores as shares of the sky: a soft maximum, with "no mood" standing at REST, so an unclear reading leaves the sky as it was.
function skyBlend(scores, out){
  const Q = NOWLIGHT.NEB.MOOD; out = out || [0, 0, 0, 0];
  let m = Q.REST; for(let i = 0; i < 4; i++) if(scores[i] > m) m = scores[i];
  let sum = Math.exp(Q.SHARP*(Q.REST - m));
  for(let i = 0; i < 4; i++){ out[i] = Math.exp(Q.SHARP*(scores[i] - m)); sum += out[i]; }
  for(let i = 0; i < 4; i++) out[i] *= Q.MOST/sum*clamp01(scores[i]/Q.REST);   // (and a faint score counts for little)
  return out;
}
// The listener. step(dt, o, reduce): o.mood the switch, o.freq the analyser's bytes (or nothing), o.binHz, o.bpm, o.playing, o.energy and o.warm (the page's own chorus reading). It returns the four shares, eased.
function createSkyMood(){
  const Q = NOWLIGHT.NEB.MOOD;
  const S = { w: [0, 0, 0, 0], to: [0, 0, 0, 0], scores: [0, 0, 0, 0], B: 0, M: 0, T: 0, level: 0, slow: 0, heard: 0, secs: 0, chroma: new Float32Array(12), mode: 0, modeTo: 0, keyAt: 0, song: null,
              f: { drive: 0, bright: 0.5, mode: 0, tempo: -1 } };
  function step(dt, o, reduce){
    dt = Math.max(0.001, Math.min(0.1, dt || 0.016));
    const freq = o.mood && o.playing && o.freq && o.freq.length ? o.freq : null, id = o.song ? o.song.id : '';
    if(id !== S.song){ S.song = id; S.heard = 0; S.secs = 0; S.slow = S.level; S.chroma.fill(0); S.modeTo = 0; }   // a new song is read from scratch (the sky itself carries over: it turns, it never cuts)
    let B = 0, M = 0, T = 0;
    if(freq){
      const n = freq.length, hz = o.binHz || 21.5;
      const b0 = Math.max(1, Math.floor(20/hz)), b1 = Math.max(b0 + 1, Math.ceil(250/hz)), m1 = Math.max(b1 + 1, Math.ceil(2000/hz)), t1 = Math.min(n, Math.max(m1 + 1, Math.ceil(12000/hz)));
      let sb = 0, sm = 0, st = 0;
      for(let i = b0; i < b1; i++) sb += freq[i];
      for(let i = b1; i < m1; i++) sm += freq[i];
      for(let i = m1; i < t1; i++) st += freq[i];
      B = sb/((b1 - b0)*255); M = sm/((m1 - b1)*255); T = st/((t1 - m1)*255);
      // the key: the spectrum's peaks, each counted to its note
      const kd = Math.exp(-dt/Q.KEY_S); for(let k = 0; k < 12; k++) S.chroma[k] *= kd;
      for(let i = Math.max(2, Math.ceil(Q.KEY_HZ[0]/hz)), e = Math.min(n - 1, Math.floor(Q.KEY_HZ[1]/hz)); i < e; i++){
        const v = freq[i]; if(v < freq[i - 1] || v < freq[i + 1]) continue;
        S.chroma[((Math.round(12*Math.log2(i*hz/440)) % 12) + 12) % 12] += v*v*dt/65025; }
      S.keyAt += dt; if(S.keyAt > 1){ S.keyAt = 0; S.modeTo = skyKey(S.chroma); }
    }
    const kf = Math.min(1, dt/0.35);
    S.B += (B - S.B)*kf; S.M += (M - S.M)*kf; S.T += (T - S.T)*kf; S.level += ((B + M + T)/3 - S.level)*kf;
    const live = !!freq && S.level > Q.QUIET;
    S.heard = live ? Math.min(1, S.heard + dt/3) : Math.max(0, S.heard - dt/6);
    if(live) S.secs += dt;
    S.slow += (S.level - S.slow)*Math.min(1, dt/Math.max(1.5, Math.min(Q.SLOW_S, S.secs*0.5)));   // the song's own level: the average of what has been heard so far, then of its last while (a quiet opening does not make the whole first minute a surge)
    S.mode += (S.modeTo - S.mode)*Math.min(1, dt/4);
    if(live){
      const sum = S.B + S.M + S.T + 1e-6, lift = (S.level - S.slow)/Math.max(0.08, S.slow), kr = Math.min(1, dt/Q.READ_S), f = S.f;
      const energy = clamp01(0.2*sstep(Q.FULL[0], Q.FULL[1], S.level) + 0.8*clamp01(0.5 + Q.LIFT*lift));   // mostly the lift: a mastered song is always loud, so its own usual level sits in the middle
      f.tempo = o.bpm > 0 ? sstep(Q.TEMPO[0], Q.TEMPO[1], o.bpm) : -1;
      const drive = clamp01(0.65*energy + 0.2*(o.warm ? clamp01(+o.energy || 0) : energy) + 0.15*(f.tempo < 0 ? 0.3 : f.tempo));
      f.drive += (drive - f.drive)*kr; f.bright += (sstep(Q.BRIGHT[0], Q.BRIGHT[1], S.T/sum) - f.bright)*kr; f.mode = S.mode;
      S.scores = skyScores(f); skyBlend(S.scores, S.to);
      for(let i = 0; i < 4; i++) S.to[i] *= S.heard;
    } else for(let i = 0; i < 4; i++) S.to[i] = 0;         // no song, or the switch off: the sky as it was
    const k = 1 - Math.exp(-dt/(o.mood ? Q.BLEND_S*(reduce ? 2 : 1) : NOWLIGHT.NEB.FADE_S));
    for(let i = 0; i < 4; i++){ S.w[i] += (S.to[i] - S.w[i])*k; if(S.to[i] === 0 && S.w[i] < 0.002) S.w[i] = 0; }
    return S.w;
  }
  return { state: S, step: step, lead: () => { let b = -1, m = 0.15; for(let i = 0; i < 4; i++) if(S.w[i] > m){ m = S.w[i]; b = i; } return b < 0 ? '' : SKY_MOODS[b]; } };
}
// The clouds' pace under a blend (1: their own).
function skyPace(w){ const Q = NOWLIGHT.NEB.MOOD; return 1 + (Q.SAD_PACE - 1)*w[0] + (Q.CALM_PACE - 1)*w[2] + (Q.HOT_PACE - 1)*w[3]; }
// The rain: [across 0..1, phase, seconds to fall, length, level] each.
function skyRain(seed, small){
  const Q = NOWLIGHT.NEB.MOOD, r = rng(seed || 20261213), out = [], c = small ? Q.RAIN_SMALL : Q.RAIN;
  for(let i = 0; i < c; i++) out.push([r(), r(), Q.RAIN_S[0] + (Q.RAIN_S[1] - Q.RAIN_S[0])*r(), Q.RAIN_LEN[0] + (Q.RAIN_LEN[1] - Q.RAIN_LEN[0])*r(), 0.35 + 0.65*r()]);
  return out;
}
// The extra sparkles: places in the sky above the strip's height, like the stars' (angle round, angle up, how far), size in points, phase.
function skySparks(seed, small){
  const Q = NOWLIGHT.NEB.MOOD, r = rng(seed || 20261214), out = [], c = small ? Q.SPARKS_SMALL : Q.SPARKS;
  for(let i = 0; i < c; i++) out.push({ a: (r() - 0.5)*3.4, e: 0.04 + 0.95*r(), R: 160 + r()*110, px: Q.SPARK_PX[0] + (Q.SPARK_PX[1] - Q.SPARK_PX[0])*r()*r(), phase: r() });
  return out;
}
// The lower sky's stars, under the strip's height (as skySparks', but below).
function lowerStars(seed, small){
  const Q = NOWLIGHT.NEB.LOWER, r = rng(seed || 20261221), out = [], c = small ? Q.STARS_SMALL : Q.STARS;
  for(let i = 0; i < c; i++) out.push({ a: (r() - 0.5)*3.4, e: -0.03 - 0.85*r(), R: 160 + r()*110, px: Q.STAR_PX[0] + (Q.STAR_PX[1] - Q.STAR_PX[0])*Math.pow(r(), 3), phase: r(), b: 0.35 + 0.65*r() });
  return out;
}
// Which part of the song this is, for the lower sky. step(dt, o): o.mood the switch, o.playing, o.warm (the page has read this song), o.energy, o.song.
// big 0..1 (a quiet part, a big one), heard 0..1 (whether there is a song to follow at all), both eased.
function createLowerSky(){
  const Q = NOWLIGHT.NEB.LOWER, S = { big: 0, heard: 0, part: 0, held: 0, sure: 0, song: null };
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0));
    const on = o.mood && o.playing && o.warm ? 1 : 0, id = o.song ? o.song.id : '', e = clamp01(+o.energy || 0);
    if(id !== S.song){ S.song = id; S.part = 0; S.held = 0; S.sure = 0; }   // a new song begins quiet (the sky itself turns, it never cuts)
    if(on){
      S.sure = (S.part ? e < Q.BIG[0] : e > Q.BIG[1] && S.held <= 0) ? S.sure + dt : 0;
      if(S.part) S.held += dt; else if(e < Q.BIG[1] - 0.05) S.held = 0;   // (once let go of for its length, a big part must settle before another can begin)
      if(S.sure >= Q.SURE_S || (S.part && S.held > Q.HOLD_S)){ S.part = 1 - S.part; S.sure = 0; }
    }
    S.big += (S.part - S.big)*(1 - Math.exp(-dt/(S.part > S.big ? Q.RISE_S : Q.FALL_S)));
    S.heard += (on - S.heard)*(1 - Math.exp(-dt/Q.RISE_S)); if(!on && S.heard < 0.004) S.heard = 0;
    return S;
  }
  return { state: S, step: step };
}
function skyRainVS(){ const B = NOWLIGHT.NEB, Q = B.MOOD; return [
  'attribute vec4 aRain; attribute vec2 aEnd; uniform float uTime, uLevel, uAsp; uniform vec4 uStrip; uniform vec3 uBand; varying float vA;',
  'void main(){',
  '  float y = 1.15 - fract(aRain.y + uTime/aRain.z)*1.3 - aEnd.x*aRain.w, sl = ' + GL(Q.RAIN_SLANT) + '/uAsp;',
  '  float x = aRain.x*(1.0 + sl) - sl + (1.15 - y)*sl;',                                                      // (it leans as it falls)
  '  float above = y - (uStrip.y + uStrip.z*(x - uStrip.x));',
  '  float sh = smoothstep(' + GL(B.NEAR[0]) + '*uStrip.w, ' + GL(B.NEAR[1]) + '*uStrip.w + ' + GL(B.RISE) + ', above);',   // only in the sky above the strip: none by the cards
  '  sh *= 1.0 - uBand.z*(1.0 - smoothstep(uBand.y, uBand.y + ' + GL(B.WORDS_SOFT) + ', abs(y - uBand.x)));',              // ...and none over the page\'s words
  '  vA = aEnd.y*uLevel*sh*mix(0.15, 1.0, aEnd.x);',
  '  gl_Position = vec4(x*2.0 - 1.0, y*2.0 - 1.0, 0.0, 1.0); }'].join('\n'); }
const SKY_RAIN_FS = 'precision mediump float; uniform vec3 uCol; varying float vA;\nvoid main(){ gl_FragColor = vec4(uCol*vA, 1.0); }';
// The moods' own lines of the clouds' shader: the gas's colour under a blend (uMood: sad, happy, calm, intense; uMoodFx.x the shimmer).
function skyGradeGL(){ const Q = NOWLIGHT.NEB.MOOD, m = (M, c) => '(' + GL(M[c*3]) + '*c.r + ' + GL(M[c*3 + 1]) + '*c.g + ' + GL(M[c*3 + 2]) + '*c.b)'; return [
  'vec3 mood(vec3 c){',
  '  if(uMood.x + uMood.y + uMood.z + uMood.w <= 0.0) return c;',
  '  float l = dot(c, vec3(0.299, 0.587, 0.114));',
  '  vec3 sad = vec3(' + m(Q.SAD_MIX, 0) + ', ' + m(Q.SAD_MIX, 1) + ', ' + m(Q.SAD_MIX, 2) + ')*' + GL(1 - Q.SAD_DIM) + ';',
  '  vec3 hap = vec3(' + m(Q.HAPPY_MIX, 0) + ', ' + m(Q.HAPPY_MIX, 1) + ', ' + m(Q.HAPPY_MIX, 2) + ');',
  '  vec3 calm = mix(vec3(l), c, ' + GL(1 - Q.CALM_SOFT) + ')*' + GL(1 - Q.CALM_DIM) + ';',
  '  vec3 hot = max(mix(vec3(l), c, ' + GL(1 + Q.HOT_RICH) + '), 0.0)*' + GL(Q.HOT_GAIN) + '*uMoodFx.x;',
  '  return c + (sad - c)*uMood.x + (hap - c)*uMood.y + (calm - c)*uMood.z + (hot - c)*uMood.w; }'].join('\n'); }
const NEB_VS = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// The petals of light in the core's middle, as lines of the clouds' shader: PETALS of them round the middle, each curling as it goes out
// (uPetal: x their sway, y their curl, z how far they reach), rounded at the tip.
function nebPetals(B){
  return ['  { float d = length(q0), an = atan(q0.y, q0.x), wd = ' + GL(B.PETAL_W[0]) + ' + ' + GL(B.PETAL_W[1] - B.PETAL_W[0]) + '*min(1.0, d*5.0);',
    '    for(int k = 0; k < ' + B.PETALS + '; k++){ float a0 = uPetal.x + ' + GL(2*Math.PI/B.PETALS) + '*float(k) + uPetal.y*d;',
    '      sr += exp(-(1.0 - cos(an - a0))/(wd*wd)); }',
    '    sr *= (1.0 - smoothstep(uPetal.z*0.45, uPetal.z, d))*smoothstep(0.004, 0.035, d); }'];   // (rounded at their tips, soft at the middle)
}
function nebFS(octaves){ const B = NOWLIGHT.NEB; return [
  '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
  'uniform vec2 uOff0, uOff1, uOff2, uRes; uniform float uAsp, uScale, uSwell, uWide, uRay, uRayAng, uStar; uniform vec3 uPetal; uniform vec2 uBill; uniform vec4 uStrip; uniform vec3 uBand; uniform vec3 uDeep, uViolet, uTeal, uNight, uRViolet, uRose; uniform vec3 uCore; uniform float uLook; uniform vec4 uMood; uniform vec2 uMoodFx; uniform vec2 uLower; varying vec2 vUv;',
  'float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }',
  'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }',
  'float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int k = 0; k < ' + octaves + '; k++){ s += a*n(p); p = p*2.03 + vec2(11.3, 5.9); a *= 0.5; } return s; }',
  skyGradeGL(),
  'void main(){',
  '  vec2 q = (vUv - 0.5)*vec2(uAsp, 1.0)*uScale;',
  '  vec2 pf = q*' + GL(B.FREQ[0]) + ' + uOff0, pm = q*' + GL(B.FREQ[1]) + ' + uOff1, pn = q*' + GL(B.FREQ[2]) + ' + uOff2;',                       // three depths: far, middle, near
  '  vec2 w = vec2(fbm(pf*1.43 + vec2(3.1, 7.7) + uBill), fbm(pf*1.43 + vec2(8.3, 2.8) - uBill.yx));',            // the far depth bends the others: one gas, not three sheets (and churns slowly: uBill)            // the far depth bends the others: one gas, not three sheets
  '  float far = fbm(pf + 1.5*w), mid = fbm(pm + 2.2*w + 4.0), near = fbm(pn - 1.6*w + 9.0);',
  '  float d = clamp(smoothstep(0.34, 0.86, far)*0.75 + smoothstep(0.46, 0.90, mid)*0.45, 0.0, 1.0);',
  '  float wisp = smoothstep(0.5, 0.92, near)*d;',
  '  float ridge = 1.0 - abs(2.0*fbm(pn*0.355 + 2.6*w + 15.0) - 1.0);',
  '  float lane = smoothstep(0.86, 0.985, ridge)*smoothstep(0.40, 0.60, w.y);',                // faint dust lanes, here and there
  '  float edge = smoothstep(0.06, 0.26, d)*(1.0 - smoothstep(0.26, 0.52, d));',               // teal where the cloud thins
  '  vec3 colV = mix(uDeep, uViolet, smoothstep(0.3, 0.8, mid))*d*1.05 + uTeal*edge*0.44 + uTeal*wisp*0.2*(1.0 - d)',                      // violet: deep violet, teal edges
  '            + mix(uViolet, vec3(1.0), 0.42)*d*d*d*0.3*(1.0 + ' + GL(B.CORE) + '*uSwell);',  // the thick of it glows, and more with the bass
  '  vec2 cc = (vUv - uCore.xy)*vec2(uAsp, 1.0); float r = length(cc*vec2(0.7, 1.0) + 0.10*(w - 0.5))*uCore.z, r2 = r*r, h2 = dot(cc*vec2(0.85, 1.0), cc*vec2(0.85, 1.0))*uCore.z*uCore.z;',   // rose: a hot core, nearly round, and the rose round it, whose edge wanders with the gas
  '  float br = 1.0 - ' + GL(B.CORE_BREATH) + '*uSwell, lift = 1.0 + ' + GL(B.CORE_LIFT) + '*uSwell;',                                      // the bass: it pulses, wider and brighter
  '  float hot = exp(-h2*br/' + GL(B.CORE_R[0]) + '), glow = exp(-h2*br/' + GL(B.CORE_R[1]) + '), bloom = exp(-r2*br/' + GL(B.CORE_R[2]) + '), halo = exp(-r2/' + GL(B.CORE_R[3]) + ');',
  '  float dF = smoothstep(0.30, 0.86, far), dM = smoothstep(0.44, 0.90, mid), dN = smoothstep(0.56, 0.94, near);',                         // three sheets: far, middle, near
  '  float rim = smoothstep(0.04, 0.28, dM)*(1.0 - smoothstep(0.28, 0.6, dM));',
  '  float dn = smoothstep(0.36, 0.60, 0.6*mid + 0.4*w.x + 0.15*(ridge - 0.5));',                                                         // the dust's own pattern
  '  float rc = r*' + GL(1/Math.sqrt(B.CORE_R[3])) + ', coc = smoothstep(' + GL(B.COCOON[0]) + ', ' + GL(B.COCOON[1]) + ', rc)*(1.0 - smoothstep(' + GL(B.COCOON[2]) + ', ' + GL(B.COCOON[3]) + ', rc))*dn;',   // the cocoon: dust in a ring round the core
  '  float lit = coc*(1.0 - coc)*4.0*(1.0 - smoothstep(' + GL(B.COCOON[0]) + ', ' + GL(B.COCOON[2]) + ', rc));',                          // ...its inner edges, lit by the core
  '  float cr = r*' + GL(1/Math.sqrt(B.LIGHT_HALO)) + ', cocP = smoothstep(' + GL(B.COCOON[0]) + ', ' + GL(B.COCOON[1]) + ', cr)*(1.0 - smoothstep(' + GL(B.COCOON[2]) + ', ' + GL(B.COCOON[3]) + ', cr))*dn, cocR = smoothstep(' + GL(B.RAY_DUST[0]) + ', ' + GL(B.RAY_DUST[1]) + ', cr)*(1.0 - smoothstep(' + GL(B.RAY_DUST[2]) + ', ' + GL(B.RAY_DUST[3]) + ', cr))*dn;',
  '  float ang = atan(cc.y, cc.x*0.8), ray = 0.0;',
  '  for(int k = 0; k < ' + B.RAYS + '; k++){ float a0 = uRayAng + 3.14159*float(k) + 1.3*float(k/2), wd = ' + GL(B.RAY_W[0]) + ' + ' + GL(B.RAY_W[1] - B.RAY_W[0]) + '*min(1.0, r*2.5); ray += (k < 2 ? 1.0 : 0.45)*exp(-(1.0 - cos(ang - a0))/(wd*wd)); }',   // wings of light, wider as they go
  '  ray *= exp(-r/' + GL(B.RAY_LEN) + ')*smoothstep(0.02, 0.1, r)*(0.25 + dM + 0.6*dF)*(1.0 - 0.8*cocR)*uRay;',                         // seen where they pass through gas; the cocoon's dust stops them
  '  float clear = smoothstep(' + GL(B.CORE_CLEAR[0]) + ', ' + GL(B.CORE_CLEAR[1]) + ', vUv.y - (uStrip.y + uStrip.z*(vUv.x - uStrip.x)));',   // (the strip stays dark)
  '  vec2 q0 = cc*uCore.z; float sr = 0.0;',
  ...nebPetals(B),
  '  sr *= (0.2 + dM + 0.6*dF)*(1.0 - 0.8*cocP)*uStar*clear;',                                                                      // the petals, seen in the gas, stopped by the cocoon
  '  vec3 colR = uRViolet*dF*' + GL(B.VEIL) + '*(1.0 + 0.6*halo)',                                                                       // far: a dim violet veil
  '            + mix(uRViolet, uRose, smoothstep(0.2, 0.8, halo))*(dM*(' + GL(B.BODY[0]) + ' + ' + GL(B.BODY[1]) + '*halo) + rim*' + GL(B.RIM) + ')',   // middle: violet, turning rose by the core
  '            + vec3(' + B.ROSE_TEAL.map(GL).join(', ') + ')*dN*(1.0 - 0.7*dM)*(1.0 - 0.6*halo)*' + GL(B.WISPS) + '',                       // near: faint teal wisps
  '            + uNight*(1.0 - halo)',
  '            + (uRose*bloom*' + GL(B.CORE_LIGHT[2]) + ' + vec3(' + B.CORE_RED.map(GL).join(', ') + ')*glow*' + GL(B.CORE_LIGHT[1]) + ' + vec3(' + B.CORE_HOT.map(GL).join(', ') + ')*hot*' + GL(B.CORE_LIGHT[0]) + ')*lift*clear',   // the core: magenta, red round it, then rose
  '            ;',                                                                         // the baby stars' light
  '  colR = colR*(1.0 - ' + GL(B.COCOON_DARK) + '*coc) + vec3(' + B.CORE_RED.map(GL).join(', ') + ')*lit*' + GL(B.COCOON_RIM) + '*(0.6 + 0.4*lift);',   // the cocoon hides it, and glows red at its inner edge
  '  vec2 toC = -normalize(cc + 1e-5)*0.09; float midT = fbm(pm + toC*' + GL(B.FREQ[1]) + '*' + GL(B.SCALE) + ' + 2.2*w + 4.0);',   // (the gas a little nearer the core)
  '  colR += vec3(1.0, 0.5, 0.52)*smoothstep(0.0, 0.1, mid - midT)*dM*exp(-r2/' + GL(B.CORE_R[3]*0.5) + ')*(1.0 - coc)*clear*' + GL(B.POL_RIM) + ';',   // edges that face the core, lit by it
  '  vec2 qs = cc*uCore.z; float sg = 0.0;',
  ...nebBabies().filter(b => b.big).map(b => "  sg += exp(-dot(qs - vec2(" + GL(b.x) + ", " + GL(b.y) + "), qs - vec2(" + GL(b.x) + ", " + GL(b.y) + "))/" + GL(0.0045*b.px/20) + ");"),
  '  colR += vec3(0.78, 0.55, 1.0)*sg*(0.35 + dM)*' + GL(B.POL_STARGLOW) + ';',   // the large stars light a bubble of gas round them
  '  colR = mix(colR, colR*vec3(0.62, 0.72, 1.12), ' + GL(B.DEPTH_AIR) + '*dF*(1.0 - dM));',   // depth: the far gas, bluer
  '  float fg = smoothstep(0.56, 0.78, near)*(1.0 - clamp(hot + glow, 0.0, 1.0))*smoothstep(0.05, 0.45, halo);',   // depth: the dust in front (DEPTH_FRONT)
  '  colR = colR*(1.0 - ' + GL(B.DEPTH_FRONT) + '*fg) + vec3(1.0, 0.36, 0.5)*fg*(1.0 - fg)*4.0*halo*' + GL(B.DEPTH_FRONT_RIM) + ';',
  '  float mx = max(max(colR.r, colR.g), max(colR.b, 1e-4)); colR *= (1.0 - exp(-mx))/mx;',
  '  vec3 lig = vec3(1.0, 0.42, 0.72)*ray + vec3(' + B.PETAL_COL.map(GL).join(', ') + ')*sr;',   // the turning light and the petals, over the gas (after the roll-off: thin, never clipped), and kept out of the moods: they stay just as they are
  '  vec3 col = mix(mood(colV), mood(colR) + lig, uLook);',
  '  col += vec3(' + B.MOOD.GOLD.map(GL).join(', ') + ')*smoothstep(0.25, 0.8, far)*(' + GL(B.MOOD.HAZE) + '*uMood.y);',                       // happy: a golden haze in the far gas
  '  if(uMood.z > 0.001){ vec2 mp = vec2(q.x*0.32 + uMoodFx.y, q.y*1.7); col += vec3(' + B.MOOD.MIST_COL.map(GL).join(', ') + ')*smoothstep(0.42, 0.8, 0.6*n(mp) + 0.4*n(mp*2.3 + 5.1))*(' + GL(B.MOOD.MIST) + '*uMood.z); }',   // calm: faint mist in long low bands
  '  col *= (1.0 - ' + GL(B.LANES) + '*lane*(1.0 - uLook*bloom))   /* (Rose: the dust lanes keep off the core, so the light show is never covered) */*(1.0 + mix(' + GL(B.SWELL) + ', ' + GL(B.SWELL_ROSE) + ', uLook)*uSwell);',
  '  float above = vUv.y - (uStrip.y + uStrip.z*(vUv.x - uStrip.x)), a = ' + GL(B.NEAR[0]) + '*uStrip.w, b = ' + GL(B.NEAR[1]) + '*uStrip.w;',   // (nebShade above is this, in JavaScript)
  '  float dk = mix(' + GL(B.DARK) + ', ' + GL(B.ROSE_DARK) + ', uLook), sh = dk + (1.0 - dk)*smoothstep(a, b + ' + GL(B.RISE) + ', above) + (' + GL(B.BELOW) + ' - dk)*smoothstep(a, b + ' + GL(B.FALL) + ', -above);',
  '  sh *= 1.0 - ' + GL(B.DUST_STRIP) + '*uLook*dn*(1.0 - sh);',   // (Rose: the fade to dark by the strip is ragged dust)
  '  col *= mix(sh, ' + GL(B.WIDE) + ', uWide)*(1.0 - ' + GL(B.WORDS) + '*uBand.z*(1.0 - smoothstep(uBand.y, uBand.y + ' + GL(B.WORDS_SOFT) + ', abs(vUv.y - uBand.x))));',   // (nebWords)
  // the lower sky's northern lights: two folded curtains, their feet low on the screen, fading as they rise toward the strip (uLower: how much, their clock)
  '  float room = uStrip.y + uStrip.z*(vUv.x - uStrip.x) - 1.15*uStrip.w;',
  '  if(uLower.x > 0.002 && vUv.y < room && room > 0.02){ float x = vUv.x*uAsp, y = vUv.y/room; vec3 au = vec3(0.0);',
  '    for(int k = 0; k < 3; k++){ float fk = float(k), t = uLower.y*(1.0 + 0.3*fk)*(k == 1 ? -1.0 : 1.0), lx = x + 0.10*y*sin(x*1.7 + t + fk);',   // (each sheet leans a little, its own way)
  '      float w1 = sin(lx*2.3 + 1.9*fk + t), w2 = sin(lx*5.3 - 1.4*t + 4.1*fk + 1.3*w1), foot = 0.16 + 0.17*fk + 0.13*w1 + 0.055*w2, up = y - foot;',
  '      float sx = lx*(1.0 + 0.25*fk) + 0.16*w1 + 0.05*w2, st = 0.45*n(vec2(sx*8.0 + 5.0*fk, t*1.3)) + 0.33*n(vec2(sx*19.0 + 2.0, 4.0 - t*1.7)) + 0.22*n(vec2(sx*47.0, 8.0 + t*2.3));',   // its rays: broad, middling and fine
  '      float tall = 0.10 + 0.62*st*st + 0.12*(0.5 + 0.5*w2), body = smoothstep(-0.07, 0.05, up)*exp(-max(up, 0.0)/tall)*(0.30 + 1.25*smoothstep(0.28, 0.74, st));',
  '      body *= (0.30 + 0.70*smoothstep(-0.7, 0.8, sin(lx*1.35 - 0.8*t + 2.4*fk)))*(1.0 - 0.27*fk);',                 // (brighter here, fainter there)
  '      vec3 ac = mix(mix(vec3(' + B.LOWER.COLS[0].map(GL).join(', ') + '), vec3(' + B.LOWER.COLS[1].map(GL).join(', ') + '), smoothstep(0.0, 0.20, up)), vec3(' + B.LOWER.COLS[2].map(GL).join(', ') + '), smoothstep(0.18, 0.6, up)); au += ac*body; }',
  '    col += au*uLower.x*(1.0 - smoothstep(0.72, 1.0, y))*(1.0 - ' + GL(B.WORDS) + '*uBand.z*(1.0 - smoothstep(uBand.y, uBand.y + ' + GL(B.WORDS_SOFT) + ', abs(vUv.y - uBand.x)))); }',
  '  gl_FragColor = vec4(sqrt(max(col, 0.0)) + (h(vUv*uRes + 0.37) - 0.5)/255.0, 1.0);',     // (kept as its root, with a grain: the dark of it has no steps when it is laid over the sky)
  '}'].join('\n'); }
const NEB_LAY_FS = ['precision mediump float; uniform sampler2D tNeb; uniform float uLevel; varying vec2 vUv;',
  'void main(){ vec3 c = texture2D(tNeb, vUv).rgb; c *= c;',
  '  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5453);',
  '  gl_FragColor = vec4(max(c*uLevel + (g - 0.5)/255.0, 0.0), 1.0); }'].join('\n');
const NEB_STAR_VS = [
  'attribute float aSize; attribute float aPhase; attribute float aTw; attribute vec3 aCol;',
  'uniform float uTime, uTwinkle, uDpr, uLevel; varying vec3 vCol;',
  'void main(){',
  '  float tw = 1.0 - aTw*uTwinkle*(0.5 + 0.5*sin(uTime*(0.5 + 0.8*fract(aPhase*7.0)) + aPhase*6.2832));',   // (a fifth of a turn a second at the most)
  '  vCol = aCol*tw*uLevel; gl_PointSize = aSize*uDpr; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0);',
  '}'].join('\n');
const NEB_STAR_FS = [
  'precision mediump float; varying vec3 vCol;',
  'void main(){ vec2 c = (gl_PointCoord - 0.5)*2.0; float r2 = dot(c, c);',
  '  float a = (exp(-r2*14.0) + 0.16*exp(-r2*4.0))*(1.0 - smoothstep(0.75, 1.0, sqrt(r2)));',                  // a bright middle and a soft halo
  '  gl_FragColor = vec4(vCol*a, 1.0); }'].join('\n');


// The Nebula, for the scene that is being made (rig: what now-light.js lends each part). step: a frame of it.
function createNebula(rig){
  const { THREE, doc, renderer, scene, camera, canvas, cam, at, frames } = rig, N = NOWLIGHT, n = N.FRAMES;
  // Nebula 🌌: layered gas clouds behind everything, and stars of three sizes.
  // Built the first time its switch is on (a film with it off never makes
  // them), and not drawn at all while it is off. The clouds are worked out
  // small, into a picture of their own, and that picture is laid over the
  // whole sky before anything else is drawn; while it is on, Stardust's haze
  // gives way to it.
  const NB = N.NEB;
  const sky = createSkyMood(), lower = createLowerSky();
  const neb = { on: 0, built: false, t: 0, td: 0, rain: null, sparks: null, low: null, eye: 0, swell: createNebSwell(), ray: 0, rayAng: 0.6, petal: 0, petalT: 0, billT: 0, voiceAvg: -1, treb: 0, trebAvg: 0, baby: null, warm: 0, warmTo: 0, probeAt: -1e9, probe: null, rgb: [0, 0, 0],
                off: [0, 0, 0, 0], yaw: null, pitch: 0, c: -1, turn: 0, rt: null, pass: null, lay: null, stars: null, w: 0, h: 0, level: 0, col: new Float32Array(9), colR: new Float32Array(9), look: -1,
                strip: [0.5, 0.3, 0, 0.14], band: [0.5, 0.1, 0], small: Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < N.SMALL_SIDE };
  const nebV = new THREE.Vector3(), nebV2 = new THREE.Vector3();
  function nebBuild(){
    neb.built = true;
    const sz = nebSize(canvas.width || 2, canvas.height || 2, neb.small); neb.w = sz[0]; neb.h = sz[1];
    neb.rt = new THREE.WebGLRenderTarget(neb.w, neb.h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false });
    neb.rt.texture.generateMipmaps = false;
    const v2 = () => ({ value: new THREE.Vector2() }), v3 = () => ({ value: new THREE.Vector3() });
    const mat = new THREE.ShaderMaterial({ vertexShader: NEB_VS, fragmentShader: nebFS(neb.small ? NB.OCTAVES_SMALL : NB.OCTAVES), depthTest: false, depthWrite: false,
      uniforms: { uOff0: v2(), uOff1: v2(), uOff2: v2(), uRes: v2(), uAsp: { value: 1 }, uScale: { value: NB.SCALE }, uSwell: { value: 0 }, uRay: { value: 0 }, uRayAng: { value: 0.6 }, uStar: { value: 0 }, uBill: v2(), uPetal: { value: new THREE.Vector3(0, 1.1, 0.15) }, uWide: { value: 0 },
                  uStrip: { value: new THREE.Vector4(0.5, 0.3, 0, 0.14) }, uBand: v3(), uDeep: v3(), uViolet: v3(), uTeal: v3(), uNight: v3(), uRViolet: v3(), uRose: v3(), uCore: v3(), uLook: { value: 0 }, uMood: { value: new THREE.Vector4() }, uMoodFx: { value: new THREE.Vector2(1, 0) }, uLower: v2() } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
    neb.pass = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat: mat };
    neb.pass.scene.add(quad);
    const lmat = new THREE.ShaderMaterial({ vertexShader: NEB_VS, fragmentShader: NEB_LAY_FS, uniforms: { tNeb: { value: neb.rt.texture }, uLevel: { value: 0 } },
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
    neb.lay = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lmat); neb.lay.frustumCulled = false; neb.lay.renderOrder = -2; scene.add(neb.lay);
    // its stars
    { const list = nebStars(0, neb.small ? NB.STARS_SMALL : 1), c = list.length, pos = new Float32Array(c*3), size = new Float32Array(c), phase = new Float32Array(c), tw = new Float32Array(c), col = new Float32Array(c*3);
      for(let i = 0; i < c; i++){ const s = list[i];
        pos.set([Math.sin(s.a)*Math.cos(s.e)*s.R, Math.sin(s.e)*s.R, -Math.cos(s.a)*Math.cos(s.e)*s.R], i*3);
        size[i] = s.px; phase[i] = s.phase; tw[i] = s.tw; col.set(s.col, i*3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1)); geo.setAttribute('aTw', new THREE.BufferAttribute(tw, 1)); geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
      const smat = new THREE.ShaderMaterial({ vertexShader: NEB_STAR_VS, fragmentShader: NEB_STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 1 }, uDpr: { value: 1 }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      neb.stars = new THREE.Points(geo, smat); neb.stars.frustumCulled = false; neb.stars.renderOrder = 0; scene.add(neb.stars); }
    // Mood sky: the rain (thin lines on the screen, in the sky above the strip) and the extra sparkles (points in the sky, like the stars)
    { const list = skyRain(0, neb.small), c = list.length, pos = new Float32Array(c*6), rain = new Float32Array(c*8), end = new Float32Array(c*4);
      for(let i = 0; i < c; i++) for(let v = 0; v < 2; v++){ rain.set(list[i].slice(0, 4), (i*2 + v)*4); end.set([v, list[i][4]], (i*2 + v)*2); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aRain', new THREE.BufferAttribute(rain, 4)); geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 2));
      const mat = new THREE.ShaderMaterial({ vertexShader: skyRainVS(), fragmentShader: SKY_RAIN_FS, uniforms: { uTime: { value: 0 }, uLevel: { value: 0 }, uAsp: { value: 1 }, uStrip: { value: new THREE.Vector4(0.5, 0.3, 0, 0.14) }, uBand: { value: new THREE.Vector3() }, uCol: { value: new THREE.Vector3().fromArray(NB.MOOD.RAIN_COL) } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      neb.rain = new THREE.LineSegments(geo, mat); neb.rain.frustumCulled = false; neb.rain.renderOrder = -1.4; neb.rain.visible = false; scene.add(neb.rain); }
    { const list = skySparks(0, neb.small), c = list.length, pos = new Float32Array(c*3), size = new Float32Array(c), phase = new Float32Array(c), tw = new Float32Array(c), col = new Float32Array(c*3);
      for(let i = 0; i < c; i++){ const s = list[i];
        pos.set([Math.sin(s.a)*Math.cos(s.e)*s.R, Math.sin(s.e)*s.R, -Math.cos(s.a)*Math.cos(s.e)*s.R], i*3);
        size[i] = s.px; phase[i] = s.phase; tw[i] = 0.85; col.set(NB.MOOD.SPARK_COL, i*3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1)); geo.setAttribute('aTw', new THREE.BufferAttribute(tw, 1)); geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.ShaderMaterial({ vertexShader: NEB_STAR_VS, fragmentShader: NEB_STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 1 }, uDpr: { value: 1 }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      neb.sparks = new THREE.Points(geo, mat); neb.sparks.frustumCulled = false; neb.sparks.renderOrder = 0; neb.sparks.visible = false; scene.add(neb.sparks); }
    // the lower sky's stars, under the strip
    { const list = lowerStars(0, neb.small), c = list.length, pos = new Float32Array(c*3), size = new Float32Array(c), phase = new Float32Array(c), tw = new Float32Array(c), col = new Float32Array(c*3), C = NB.LOWER.STAR_COL;
      for(let i = 0; i < c; i++){ const s = list[i];
        pos.set([Math.sin(s.a)*Math.cos(s.e)*s.R, Math.sin(s.e)*s.R, -Math.cos(s.a)*Math.cos(s.e)*s.R], i*3);
        size[i] = s.px; phase[i] = s.phase; tw[i] = 0.6; col.set([C[0]*s.b, C[1]*s.b, C[2]*s.b], i*3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1)); geo.setAttribute('aTw', new THREE.BufferAttribute(tw, 1)); geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.ShaderMaterial({ vertexShader: NEB_STAR_VS, fragmentShader: NEB_STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 1 }, uDpr: { value: 1 }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      neb.low = new THREE.Points(geo, mat); neb.low.frustumCulled = false; neb.low.renderOrder = 0; neb.low.visible = false; scene.add(neb.low); }
    neb.probe = doc.createElement('canvas'); neb.probe.width = neb.probe.height = 8;
    // the baby stars in the core: points on the screen round the core's place, each with a level of its own
    { const list = nebBabies(), c = list.length, pos = new Float32Array(c*3), size = new Float32Array(c), lv = new Float32Array(c);
      for(let i = 0; i < c; i++){ pos.set([list[i].x, list[i].y, 0], i*3); size[i] = list[i].px; }
      const geo = new THREE.BufferGeometry(), la = new THREE.BufferAttribute(lv, 1); la.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); geo.setAttribute('aLevel', la);
      const mat = new THREE.ShaderMaterial({ vertexShader: NEB_BABY_VS, fragmentShader: NEB_BABY_FS, uniforms: { uCore: { value: new THREE.Vector3() }, uAsp: { value: 1 }, uDpr: { value: 1 }, uLevel: { value: 0 } },
        blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
      neb.babies = new THREE.Points(geo, mat); neb.babies.frustumCulled = false; neb.babies.renderOrder = -1.5; scene.add(neb.babies);
      neb.baby = { list: list, lv: lv, attr: la }; }
  }
  // A frame of the baby stars: the treble against its own last few seconds lights the new ones, one after another; the rest breathe slowly.
  function nebBabyStep(dt, o, reduce, u){
    const tr = o.playing ? +o.treble || 0 : 0;
    neb.trebAvg += (tr - neb.trebAvg)*(1 - Math.exp(-dt/4));
    const want = reduce ? 0 : clamp01((tr - neb.trebAvg*0.85)*6 + (o.playing ? 0.15 : 0));
    neb.treb += (want - neb.treb)*(1 - Math.exp(-dt/0.4));
    const B = neb.baby, k = neb.t;
    for(let i = 0; i < B.list.length; i++){
      const s = B.list[i];
      let to = s.fresh ? sstep(s.th, s.th + 0.12, neb.treb) : 1;
      if(!reduce) to *= 1 - NB.BABY_TWINKLE*(0.5 + 0.5*Math.sin(k*s.hz*2*Math.PI + s.ph));
      B.lv[i] += (to - B.lv[i])*(1 - Math.exp(-dt/(to > B.lv[i] ? NB.BABY_IN_S : NB.BABY_OUT_S)));
    }
    B.attr.needsUpdate = true;
    const bu = neb.babies.material.uniforms; bu.uCore.value.copy(u.uCore.value); bu.uAsp.value = u.uAsp.value; bu.uDpr.value = cam.dpr; bu.uLevel.value = neb.level*neb.look*(1 + 0.4*u.uSwell.value);
  }
  // The card under the light: how warm its picture is, all of it at once (looked at now and then; a card that cannot be read is no colour).
  function nebProbe(f){
    try{
      const g = neb.probe.getContext('2d', { willReadFrequently: true });
      g.drawImage(f.pg.canvas, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gr = 0, b = 0;
      for(let k = 0; k < 256; k += 4){ r += d[k]; gr += d[k + 1]; b += d[k + 2]; }
      neb.rgb[0] = r/16320; neb.rgb[1] = gr/16320; neb.rgb[2] = b/16320;
      return nebWarmth(neb.rgb[0], neb.rgb[1], neb.rgb[2]);
    }catch(err){ return 0; }
  }
  // A frame of it: the switch easing, where the strip is on the screen, the eye's turn and travel in its depths, the bass, the card's colour.
  function nebStep(dt, o, L, on, e, reduce){
    const to = o.neb ? 1 : 0;
    if(neb.on !== to){ neb.on += (to - neb.on)*(1 - Math.exp(-dt/NB.FADE_S)); if(Math.abs(to - neb.on) < 0.004) neb.on = to; }
    if(to && !neb.built) nebBuild();
    const mw = sky.step(dt, o, reduce);                    // Mood sky: the song's mood, as four shares (all 0 with its switch off, or no song)
    const lw = lower.step(dt, o);                           // the lower sky: a quiet part of the song, or a big one
    if(!neb.built) return;
    const seen = neb.on > 0.002;
    neb.lay.visible = neb.stars.visible = neb.babies.visible = seen;
    if(!seen){ neb.yaw = null; neb.rain.visible = neb.sparks.visible = neb.low.visible = false; return; }
    if(!reduce){ neb.t += dt; neb.td += dt*skyPace(mw); }  // its own clock, and its drift's (the mood sets the clouds' pace): they stand still with Reduce Motion
    const sz = nebSize(canvas.width, canvas.height, neb.small);
    if(sz[0] !== neb.w || sz[1] !== neb.h){ neb.w = sz[0]; neb.h = sz[1]; neb.rt.setSize(neb.w, neb.h); neb.turn = 0; }
    // where the strip is on the screen: a line through its middle either side of the eye's place, and half its height there
    camera.updateMatrixWorld();
    const u = neb.pass.mat.uniforms;
    at(cam.c - 1.5, 0, nebV).project(camera); at(cam.c + 1.5, 0, nebV2).project(camera);
    if(nebV.z < 1 && nebV2.z < 1 && Math.abs(nebV2.x - nebV.x) > 0.02){
      const x0 = (nebV.x + 1)/2, y0 = (nebV.y + 1)/2, x1 = (nebV2.x + 1)/2, y1 = (nebV2.y + 1)/2;
      neb.strip[0] = (x0 + x1)/2; neb.strip[1] = (y0 + y1)/2; neb.strip[2] = Math.max(-1.5, Math.min(1.5, (y1 - y0)/(x1 - x0)));
      at(cam.c, 0.5, nebV).project(camera); at(cam.c, -0.5, nebV2).project(camera);
      neb.strip[3] = Math.max(0.02, Math.min(0.4, Math.abs(nebV.y - nebV2.y)/4))*Math.min(1, rig.shots.near);   // (a near eye makes the film large: the dark round it stays the size it was, so she keeps her light)
    }
    u.uStrip.value.set(neb.strip[0], neb.strip[1], neb.strip[2], neb.strip[3]); u.uWide.value = cam.wide;
    // ...and where the page's own words are, if it shows any (o.band: their top and bottom, as shares of the screen from its top)
    { const bd = o.band, k = 1 - Math.exp(-dt/0.6);
      if(bd && bd.bottom > bd.top){ const y = 1 - (bd.top + bd.bottom)/2, hh = (bd.bottom - bd.top)/2;
        if(neb.band[2] < 0.01){ neb.band[0] = y; neb.band[1] = hh; } else { neb.band[0] += (y - neb.band[0])*k; neb.band[1] += (hh - neb.band[1])*k; }
        neb.band[2] += (1 - neb.band[2])*k;
      } else { neb.band[2] += (0 - neb.band[2])*k; if(neb.band[2] < 0.004) neb.band[2] = 0; }
      u.uBand.value.set(neb.band[0], neb.band[1], neb.band[2]*(1 - (1 - N.CAMERA.SKY_WORDS)*Math.min(1, rig.shots.off))); }
    // the eye's turn and travel: each depth slides by its share (a leap, to a new song or back from away, moves nothing)
    camera.getWorldDirection(nebV);
    const turned = rig.sky.yaw !== null, yaw = turned ? rig.sky.yaw : Math.atan2(nebV.x, -nebV.z), pitch = turned ? rig.sky.pitch : Math.asin(Math.max(-1, Math.min(1, nebV.y)));   // (in one of the camera's shots: only a share of its turn)
    if(neb.yaw !== null){
      let dy = yaw - neb.yaw; if(dy > Math.PI) dy -= 2*Math.PI; else if(dy < -Math.PI) dy += 2*Math.PI;
      const dc = cam.c - neb.c, dp = pitch - neb.pitch, most = Math.max(0.02, 3*dt);
      if(Math.abs(dy) < most && Math.abs(dp) < most && Math.abs(dc) < N.FOLLOW_MAX*dt*1.5 + 0.02){ neb.off[0] += dy*NB.TURN + dc*NB.TRAVEL; neb.off[1] += dp*NB.TURN; }
    }
    neb.yaw = yaw; neb.pitch = pitch; neb.c = cam.c;
    const aspect = canvas.width/Math.max(1, canvas.height), tall = clamp01(1/Math.max(0.01, aspect) - 1);
    u.uAsp.value = aspect; u.uScale.value = NB.SCALE*(1 + (NB.TALL - 1)*tall); u.uRes.value.set(neb.w, neb.h);
    const F = NB.FREQ, slide = (k, ax, dir) => F[k]*(neb.off[ax]*NB.DEPTH[k] + neb.td*NB.DRIFT[k]*dir);   // (a depth's slide across the screen, in its own cloud's units)
    u.uOff0.value.set(4.3 + slide(0, 0, 1), 2.1 + slide(0, 1, 0.3));
    u.uOff1.value.set(1.7 + slide(1, 0, -0.6), 6.4 + slide(1, 1, 0.8));
    u.uOff2.value.set(8.9 + slide(2, 0, 1), 3.3 + slide(2, 1, -0.45));
    // the bass: the light's glow, followed slowly
    u.uSwell.value = neb.swell.step(dt, o.playing ? (L.glow - N.GLOW_REST)/(1 - N.GLOW_REST) : 0, reduce);
    // the voice: the baby stars' light sweeps round in slow wings, and brightens
    { const vo = o.playing ? +o.voice || 0 : 0;               // (against the voice's own last few seconds: a song's voice band is never quiet)
      if(neb.voiceAvg < 0) neb.voiceAvg = vo; else neb.voiceAvg += (vo - neb.voiceAvg)*(1 - Math.exp(-dt/NB.RAY_AVG_S));
      const v = o.playing ? clamp01(0.3 + (vo - neb.voiceAvg)*NB.RAY_GAIN) : 0;
      neb.ray += (v - neb.ray)*(1 - Math.exp(-dt/(v > neb.ray ? NB.RAY_S[0] : NB.RAY_S[1])));
      if(!reduce) neb.rayAng += dt*(NB.RAY_TURN[0] + (NB.RAY_TURN[1] - NB.RAY_TURN[0])*neb.ray);
      u.uRay.value = NB.RAY_REST + NB.RAY_VOICE*(reduce ? 0 : neb.ray); u.uRayAng.value = neb.rayAng % (2*Math.PI);
      // the petals: they open softly with the same voice, sway to and fro and breathe (Reduce Motion: closed and still)
      neb.petal += (v - neb.petal)*(1 - Math.exp(-dt/(v > neb.petal ? NB.PETAL_S[0] : NB.PETAL_S[1])));
      if(!reduce) neb.petalT += dt;
      const op = reduce ? 0 : neb.petal, T = 2*Math.PI*neb.petalT;
      const sway = (NB.PETAL_SWAY[0] + (NB.PETAL_SWAY[1] - NB.PETAL_SWAY[0])*op)*Math.sin(T/NB.PETAL_SWAY_S);
      const curl = NB.PETAL_CURL[0] + (NB.PETAL_CURL[1] - NB.PETAL_CURL[0])*(0.5 - 0.5*Math.cos(T/NB.PETAL_BREATH_S));
      u.uPetal.value.set(0.3 + sway, curl, NB.PETAL_LEN[0] + (NB.PETAL_LEN[1] - NB.PETAL_LEN[0])*op);
      u.uStar.value = NB.PETAL_REST + NB.PETAL_VOICE*op; }
    // the treble: new baby stars come up
    // the gas churns slowly in itself (Reduce Motion: still)
    if(!reduce) neb.billT += dt;
    { const a = 2*Math.PI*neb.billT/NB.POL_BILLOW_S; u.uBill.value.set(NB.POL_BILLOW*Math.sin(a), NB.POL_BILLOW*Math.sin(a*0.77)); }   // (from where it is at first: the gas starts as it always was)
    nebBabyStep(dt, o, reduce, u);
    // the lit card's colour (through the ending, when every card is lit: none of its own)
    if(cam.t - neb.probeAt > NB.PROBE_S){
      neb.probeAt = cam.t;
      const f = frames[Math.max(0, Math.min(n - 1, Math.floor(on.U)))];
      if(e > 0.3) neb.warmTo = 0; else if(on.here > 0.5 && f && f.painted) neb.warmTo = nebProbe(f);
    }
    neb.warm += (neb.warmTo - neb.warm)*(1 - Math.exp(-dt/NB.TINT_S));
    nebColours(neb.warm, neb.col, 'violet'); nebColours(neb.warm, neb.colR, 'rose');
    u.uDeep.value.set(neb.col[0], neb.col[1], neb.col[2]); u.uViolet.value.set(neb.col[3], neb.col[4], neb.col[5]); u.uTeal.value.set(neb.col[6], neb.col[7], neb.col[8]);
    u.uNight.value.set(neb.colR[0], neb.colR[1], neb.colR[2]); u.uRViolet.value.set(neb.colR[3], neb.colR[4], neb.colR[5]); u.uRose.value.set(neb.colR[6], neb.colR[7], neb.colR[8]);
    // which look (one turns into the other slowly), and where the rose one's core is: it slides a little with the far clouds
    { const lookTo = (NB.LOOKS[o.nebLook] ? o.nebLook : NB.LOOK) === 'rose' ? 1 : 0;
      if(neb.look < 0) neb.look = lookTo; else { neb.look += (lookTo - neb.look)*(1 - Math.exp(-dt/NB.LOOK_S)); if(Math.abs(lookTo - neb.look) < 0.004) neb.look = lookTo; }
      u.uLook.value = neb.look;
      const sx = neb.off[0]*NB.DEPTH[0]*NB.CORE_SLIDE/(aspect*u.uScale.value), sy = neb.off[1]*NB.DEPTH[0]*NB.CORE_SLIDE/u.uScale.value, m = NB.CORE_MOST;
      u.uCore.value.set(NB.CORE_AT[0] - m*Math.tanh(sx/m), NB.CORE_AT[1] - 0.1*Math.tanh(sy/0.1), 1 + (NB.CORE_TALL - 1)*tall); }
    // how bright: less through the butterfly's eye, and through the ending
    neb.eye += (clamp01(o.eye || 0) - neb.eye)*(1 - Math.exp(-dt/NB.EYE_S));
    const dimBy = Math.min(1 - (1 - NB.EYE)*neb.eye, 1 - (1 - NB.END)*sstep(N.END_EYE[0], N.END_EYE[1], e));
    neb.level = NB.LEVEL*(1 + (NB.ROSE_LEVEL - 1)*neb.look)*neb.on*dimBy;
    // Mood sky: the gas's colour, the mist's drift and the shimmer; the rain and the sparkles
    { const Q = NB.MOOD;
      u.uMood.value.set(mw[0], mw[1], mw[2], mw[3]);
      u.uMoodFx.value.set(reduce ? 1 : 1 + Q.SHIMMER*Math.sin(2*Math.PI*Q.SHIMMER_HZ*neb.t), neb.td*Q.MIST_DRIFT);
      const rain = Q.RAIN_LEVEL*mw[0]*neb.on*dimBy*(1 - cam.wide), ru = neb.rain.material.uniforms;
      neb.rain.visible = rain > 0.002;
      if(neb.rain.visible){ ru.uTime.value = neb.t; ru.uLevel.value = rain; ru.uAsp.value = aspect; ru.uStrip.value.copy(u.uStrip.value); ru.uBand.value.copy(u.uBand.value); }
      const sp = Q.SPARK_LEVEL*mw[1]*neb.on*dimBy, pu = neb.sparks.material.uniforms;
      neb.sparks.visible = sp > 0.002;
      if(neb.sparks.visible){ pu.uTime.value = neb.t; pu.uTwinkle.value = reduce ? 0 : 1; pu.uDpr.value = cam.dpr; pu.uLevel.value = sp; } }
    // the lower sky: its stars in a quiet part, its northern lights in a big one (none through the ending's wide view, and none under the orca's ocean: that moment is hers, and her water mirrors the sky)
    { const Q = NB.LOWER, room = (1 - cam.wide)*(1 - sstep(0, 0.5, rig.sea || 0)), all = lw.heard*neb.on*dimBy*room, lu = neb.low.material.uniforms, st = Q.STAR_LEVEL*all*(1 - sstep(0.1, 0.8, lw.big));
      u.uLower.value.set(Q.LIGHTS*lw.heard*room*sstep(0.02, 1, lw.big), 20 + neb.t*Q.DRIFT);
      neb.low.visible = st > 0.004; if(neb.low.visible){ lu.uTime.value = neb.t; lu.uTwinkle.value = reduce ? 0 : 1; lu.uDpr.value = cam.dpr; lu.uLevel.value = st; } }
    neb.lay.material.uniforms.uLevel.value = neb.level;
    const su = neb.stars.material.uniforms; su.uTime.value = neb.t; su.uTwinkle.value = reduce ? 0 : 1; su.uDpr.value = cam.dpr; su.uLevel.value = neb.on;
    // the clouds' own picture (when the page is short of time: every second frame; they are slow)
    neb.turn++;
    if(neb.turn <= 2 || o.quality === undefined || o.quality >= NB.SKIP_UNDER || neb.turn % 2 === 0){
      renderer.setRenderTarget(neb.rt); renderer.render(neb.pass.scene, neb.pass.cam); renderer.setRenderTarget(null);
    }
  }
  return { neb: neb, sky: sky, lower: lower, step: nebStep };
}

Object.assign(parts, { nebWarmth, nebColours, nebShade, nebWords, createNebSwell, nebBabies, nebSize, nebStars, SKY_MOODS, skyKey, skyScores, skyBlend, createSkyMood,
                       skyPace, skyRain, skySparks, createLowerSky, lowerStars, nebFS, createNebula });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
