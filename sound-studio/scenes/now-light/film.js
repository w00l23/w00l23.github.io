// Now Light 🎞️, its film in 3D: the strip's and the frames' shaders, and createFilm: the film itself, its frames, the
// cards' pictures as they arrive, your photos, a new film dealt, the words written on it, and each frame's look.
(function(root, node){
'use strict';
const parts = node ? require('./settings.js') : root.NowLightParts;   // (settings.js, read before this one, begins the list)
const { SILK_F, STRIP_M, NOWLIGHT, GL, FRAME_W, WIN_V, TAIL, SCENES, silkSpecks, createMoments, popLevel, paintPhoto, paintCard, deepen, sparkle, paintWords,
        PAINTED_SPOTS, LINES, neonDraw, coverRect, photoEdges, PAINTED, pictureOrder, ALIVE, cutOut, brightSpots, insideBox, glowOut, PICTURE_PACK,
        wordsLayout, clamp01, frameLook, endingLit, sstep, silkLevels, silkPhases, silkDustAt, smartLines, STILL_PART, goldAt, traceAt, moveAt, storyAt,
        storyFrom, wordsMoving } = parts;
// Where this file was read from: the picture cards' pack is beside it.
const ASKED = (function(){ try{ const sc = root.document && root.document.currentScript; return (sc && sc.src) || ''; }catch(e){ return ''; } })();

// ---- The scene in 3D (three.js) --------------------------------------------------
const SILK_F_DUST = Array.from({ length: SILK_F.DUST_N });

// The film and its frames are drawn where the dance has the strip: each corner
// knows how far along the strip it is (aU) and how far across (aAcross), and
// is placed on the smooth curve through the strip's STRIP_M places (crAt above
// is this sum, in JavaScript).
const FRAME_VS = [
  'uniform vec3 uP[' + STRIP_M + ']; uniform vec3 uA[' + STRIP_M + ']; uniform vec2 uSpan; uniform vec4 uFloat;',   // (uFloat: for the orca's moment, the cards rise and fall on her sea: which way is up and how far, and where the swell is)
  'attribute float aU; attribute float aAcross;',
  'varying vec2 vUv; varying float vDist;',
  'vec3 cr(vec3 a, vec3 b, vec3 c, vec3 d, float f){ return b + 0.5*f*(c - a + f*(2.0*a - 5.0*b + 4.0*c - d + f*(3.0*(b - c) + d - a))); }',
  'void main(){',
  '  vUv = uv;',
  '  float x = clamp((aU - uSpan.x)*uSpan.y, 0.0, ' + (STRIP_M - 1).toFixed(1) + '), fi = min(floor(x), ' + (STRIP_M - 2).toFixed(1) + '), f = x - fi;',
  '  int i = int(fi), i0 = i > 0 ? i - 1 : 0, i3 = i < ' + (STRIP_M - 2) + ' ? i + 2 : ' + (STRIP_M - 1) + ';',
  '  vec3 pb = uP[i], pc = uP[i + 1], ab = uA[i], ac = uA[i + 1];',
  '  bool first = i == 0, last = i == ' + (STRIP_M - 2) + ';',                 // (past either end it runs straight on)
  '  vec3 p = cr(first ? 2.0*pb - pc : uP[i0], pb, pc, last ? 2.0*pc - pb : uP[i3], f) + cr(first ? 2.0*ab - ac : uA[i0], ab, ac, last ? 2.0*ac - ab : uA[i3], f)*aAcross;',
  '  if(uFloat.x != 0.0 || uFloat.y != 0.0 || uFloat.z != 0.0) p += uFloat.xyz*(0.65*sin(uFloat.w + aU*2.1) + 0.35*sin(uFloat.w*0.77 - aU*3.3 + 1.3));',   // (untouched unless her sea is there)
  '  vec4 mv = modelViewMatrix*vec4(p, 1.0); vDist = -mv.z; gl_Position = projectionMatrix*mv;',
  '}'].join('\n');
const FRAME_FS = (function(){ const F = SILK_F, S = NOWLIGHT.SILK; return [
  'precision mediump float;',
  'uniform sampler2D tPic; uniform sampler2D tLine;',
  'uniform float uLit, uPast, uLine, uFlick, uGlow, uGrainAmt, uSepiaLevel, uVivid, uShine, uStar, uDraw, uSeed, uFlare, uTrace, uStyle, uBeat;',
  'uniform vec2 uBand, uLens;',
  'uniform vec3 uGrain, uSepia, uLineCol, uWarm; uniform vec2 uFog;',
  'uniform vec4 uSilk, uSilkPh; uniform vec3 uDust[' + F.DUST_N + '];',      // Silk Water on this card: x under the light, y passed (faint), z its gold, w the bass's swell; its four waves; its specks
  'varying vec2 vUv; varying float vDist;',
  'float hash(vec2 p){ p = fract(p*vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.x); }',
  'void main(){',
  '  vec2 uv = vUv; float sheen = 0.0, shade = 0.0, gold = 0.0;',
  '  if(uSilk.x + uSilk.y > 0.003){',                                           // Silk Water (silkWater and silkGold above are this, in JavaScript)
  '    vec2 p = (vUv - 0.5)*vec2(4.0, 3.0);',
  '    float i1 = p.x*' + GL(F.Q1) + ' + uSilkPh.x, i2 = p.x*' + GL(F.Q2) + ' - uSilkPh.z;',
  '    float a1 = p.y*' + GL(F.K1) + ' + ' + GL(F.W1) + '*sin(i1) + uSilkPh.y;',
  '    float a2 = p.y*' + GL(F.K2) + ' - p.x*' + GL(F.S2) + ' + ' + GL(F.W2) + '*sin(i2) + uSilkPh.w;',
  '    float a3 = p.x*' + GL(F.K3X) + ' + p.y*' + GL(F.K3Y) + ' + uSilkPh.x + uSilkPh.z;',
  '    float c1 = cos(a1), c2 = cos(a2), c3 = cos(a3);',
  '    float h = ' + GL(F.A1) + '*sin(a1) + ' + GL(F.A2) + '*sin(a2) + ' + GL(F.A3) + '*sin(a3);',
  '    float hx = ' + GL(F.A1*F.W1*F.Q1) + '*c1*cos(i1) + ' + GL(F.A2) + '*c2*(' + GL(F.W2*F.Q2) + '*cos(i2) - ' + GL(F.S2) + ') + ' + GL(F.A3*F.K3X) + '*c3;',
  '    float hy = ' + GL(F.A1*F.K1) + '*c1 + ' + GL(F.A2*F.K2) + '*c2 + ' + GL(F.A3*F.K3Y) + '*c3;',
  '    uv = clamp(vUv + vec2(hx, hy)*(' + GL(S.WARP) + '*(uSilk.x*(1.0 + ' + GL(S.SWELL) + '*uSilk.w) + 0.5*uSilk.y)), 0.0, 1.0);',   // the picture under a fold, bent a little
  '    float g = (hy*' + GL(F.LY) + ' - hx*' + GL(F.LX) + ')/' + GL(F.GN) + ';',
  '    sheen = smoothstep(' + GL(F.S0) + ', ' + GL(F.S1) + ', g); sheen *= sheen;',
  '    shade = smoothstep(' + GL(F.S0) + ', ' + GL(F.S1) + ', -g);',
  '    if(uSilk.z > 0.003){',                                                   // the light's card: the gold
  '      float down = 1.0 - vUv.y, mid = ' + GL(F.BEAM_X) + ' - ' + GL(F.BEAM_LEAN) + '*down;',
  '      float bx = (vUv.x + hx*0.003 - mid)/(' + GL(F.BEAM_W0) + ' + ' + GL(F.BEAM_W1) + '*down);',
  '      gold = exp(-bx*bx)*(0.25 + 0.75*vUv.y)*' + GL(S.BEAM) + ';',           // the beam from above
  '      float sx = (vUv.x - mid)/(' + GL(F.SQ_W0) + ' + ' + GL(F.SQ_W1) + '*down);',
  '      float line = smoothstep(' + GL(F.SQ_T0) + ', ' + GL(F.SQ_T1) + ', sin(vUv.y*' + GL(F.SQ_K) + ' + ' + GL(F.SQ_WOB) + '*sin(p.x*' + GL(F.SQ_Q) + ' + uSilkPh.x) + ' + GL(F.SQ_H) + '*h));',
  '      float dash = smoothstep(0.15, 0.8, sin(p.x*5.3 + 1.7*c1));',
  '      gold += line*dash*exp(-sx*sx)*(1.0 - smoothstep(' + GL(F.SQ_Y[0]) + ', ' + GL(F.SQ_Y[1]) + ', vUv.y))*(1.0 - smoothstep(' + GL(F.SQ_FAR[0]) + ', ' + GL(F.SQ_FAR[1]) + ', vDist))*' + GL(S.SQUIG) + ';',   // its reflection, in squiggles
  '      for(int k = 0; k < ' + F.DUST_N + '; k++){ vec2 d = clamp((vUv - uDust[k].xy)*vec2(' + GL(4/3/F.DUST_R) + ', ' + GL(1/F.DUST_R) + '), -6.0, 6.0); gold += uDust[k].z*exp(-dot(d, d)); }',   // the specks
  '      gold *= uSilk.z;',
  '    }',
  '  }',
  '  vec3 pic = texture2D(tPic, uv).rgb;',
  '  float lum = dot(pic, vec3(0.299, 0.587, 0.114));',
  '  vec2 q = vUv - 0.5; float vig = 1.0 - 1.5*dot(q, q);',                  // an old print is darker at its corners
  '  vec2 cell = floor(vUv*vec2(168.0, 126.0));',
  '  float n = mix(hash(cell + uGrain.x), hash(cell + uGrain.y), uGrain.z) - 0.5;',
  '  float tone = pow(lum, 0.62); tone = mix(tone, tone*tone*(3.0 - 2.0*tone), 0.5);',   // an old print: the middle tones lifted, with some bite
  '  float svig = 1.0 - 1.2*dot(q, q);',
  '  vec3 paper = mix(uSepia*0.17, mix(uSepia, vec3(1.0, 0.93, 0.8), 0.25), tone);',        // warm shadows, creamy lights
  '  vec3 sep = paper*svig*uFlick*uSepiaLevel + n*uGrainAmt*(0.45 + 0.55*tone);',
  '  if(uPast > 0.003){',                                                                    // faint scratches and specks, still (nothing flickers)
  '    float sx = 0.08 + 0.38*hash(vec2(uSeed, 1.7)), sy = 0.56 + 0.36*hash(vec2(uSeed, 4.3));',
  '    float l1 = (1.0 - smoothstep(0.0008, 0.0034, abs(vUv.x - sx - 0.006*sin(vUv.y*5.0 + uSeed))))*smoothstep(0.25, 0.75, 0.5 + 0.5*sin(vUv.y*7.0 + uSeed*3.0));',
  '    float l2 = (1.0 - smoothstep(0.0006, 0.0026, abs(vUv.x - sy - 0.004*sin(vUv.y*9.0))))*smoothstep(0.35, 0.8, 0.5 + 0.5*sin(vUv.y*11.0 + uSeed));',
  '    vec2 d1 = (vUv - vec2(hash(vec2(uSeed, 9.1)), hash(vec2(uSeed, 2.9))))*vec2(1.333, 1.0), d2 = (vUv - vec2(hash(vec2(uSeed, 6.2)), hash(vec2(uSeed, 8.8))))*vec2(1.333, 1.0);',
  '    sep += paper*(l1 - 0.6*l2)*' + GL(NOWLIGHT.SCRATCH*2.2) + ' + vec3(' + GL(NOWLIGHT.SCRATCH) + ')*(l1*0.5) - paper*0.3*((1.0 - smoothstep(0.003, 0.008, length(d1))) + (1.0 - smoothstep(0.002, 0.007, length(d2))));',
  '  }',
  '  vec3 film = vec3(0.014, 0.014, 0.022);',
  '  vec2 e = min(vUv, 1.0 - vUv);',
  '  float ed = min(e.x*1.333, e.y);',                                                       // how far in from the frame's edge
  '  vec3 ln = texture2D(tLine, vUv).rgb;',                                                  // the neon lines: red how strong, green/red when drawn
  '  float rev = clamp((uDraw*1.2 - ln.g/max(ln.r, 0.004))*5.0, 0.0, 1.0);',
  '  float neon = ln.r*(mix(' + GL(NOWLIGHT.LINE_GHOST) + ', 1.0, rev) + 1.1*rev*(1.0 - rev));',   // (the pen's tip is a little brighter)
  '  vec3 col = film + (uLineCol*neon + vec3(0.16)*neon*neon)*uLine;',
  '  sep = sep*(1.0 - ' + GL(S.SHADE*0.7) + '*shade*uSilk.y) + uSepia*(sheen*' + GL(S.SHEEN*0.5) + '*uSilk.y);',   // a passed card's water: a faint ripple, in sepia
  '  col = mix(col, max(sep, 0.0), uPast);',
  '  vec3 live = max(mix(vec3(lum), pic, 1.0 + uVivid), 0.0);',              // under the light: its colours richer than its paint...
  '  live += live*live*(uShine*(0.45 + 0.55*uGlow));',                         // ...its own lights blooming with the glow...
  '  live = live*(0.92 + 0.24*uGlow) + uWarm*((0.03 + 0.05*uGlow)*vig);',      // ...and the light's warmth through it, most in its middle
  '  live = mix(live, live*vec3(0.42, 0.8, 0.86) + vec3(0.0, 0.03, 0.04), ' + GL(S.BODY) + '*uSilk.x);',   // the water over it: dark teal...
  '  live = live*(1.0 - ' + GL(S.SHADE) + '*shade*uSilk.x) + vec3(0.2, 0.62, 0.6)*(sheen*' + GL(S.SHEEN) + '*uSilk.x*(1.0 + ' + GL(S.SWELL) + '*uSilk.w))',   // ...glossy on each fold's bright side, darker on the other...
  '       + vec3(1.0, 0.8, 0.42)*gold;',                                       // ...and the gold
  '  col = mix(col, live, uLit);',
  '  if(uFlare > 0.003){',                                                   // the light lands: the card's lines draw themselves (as large as the picture now is)
  '    vec2 lu = (vUv - 0.5)/uLens.x + vec2(0.5 + uLens.y, 0.5); vec3 l = texture2D(tLine, lu).rgb;',
  '    float at = l.g/max(l.r, 0.004); vec3 ink = vec3(1.0, 0.76, 0.42);',     // a pen, stroke by stroke, in gold
  '    if(uStyle > 0.5 && uStyle < 1.5){ at = lu.x; ink = vec3(1.0, 0.93, 0.74); }',                                  // from one side to the other, in cream
  '    else if(uStyle > 1.5 && uStyle < 2.5){ at = 1.15*length((lu - 0.5)*vec2(1.333, 1.0)); ink = vec3(1.0, 0.66, 0.52); }',   // out from the heart, in peach
  '    else if(uStyle > 2.5 && uStyle < 3.5){ at = 1.0 - lu.y + 0.05*sin(lu.x*26.0); ink = vec3(0.6, 0.78, 1.0); }',   // poured from the top, in soft blue
  '    else if(uStyle > 3.5 && uStyle < 4.5){ vec2 p = lu*vec2(44.0, 33.0), i = floor(p), k = p - i; k = k*k*(3.0 - 2.0*k);',   // gold soaking into the lines, patch by patch
  '      at = mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), k.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), k.x), k.y); }',
  '    else if(uStyle > 4.5) ink = vec3(0.66, 0.82, 1.0);',                                                             // a blue bead running the strokes
  '    float gone = uTrace*1.25 - at, done = clamp(gone*5.0, 0.0, 1.0);',
  '    float pen = uStyle > 4.5 ? done*(0.35 + (0.65 + 0.25*uBeat)*exp(-max(gone, 0.0)*11.0)) : done + (0.5 + 0.5*uBeat)*done*(1.0 - done);',          // (the pen's tip is brighter; the bead leaves a faint trail)
  // (laid over the picture, not added to it: a line is never brighter than its own colour)
  '    col = mix(col, ink, clamp(uFlare*l.r*pen, 0.0, 1.0)*step(uBand.x, lu.y)*step(lu.y, uBand.y));',
  '  }',
  '  vec3 rimCol = mix(mix(uLineCol, uSepia, uPast), vec3(1.0, 0.82, 0.55), uLit);',          // a thin glowing film border: blue to come, cream once passed, gold under the light
  '  float rim = mix(mix(0.3, 0.34, uPast), 0.34 + 0.3*uGlow, uLit);',
  '  col += rimCol*rim*((1.0 - smoothstep(0.004, 0.015, ed)) + 0.28*exp(-ed*34.0));',
  '  float fog = 1.0 - smoothstep(uFog.x, uFog.y, vDist);',
  '  if(fog < 0.01) discard;',                                              // far off it is gone into the dark (and hides nothing)
  '  gl_FragColor = vec4(col, fog);',
  '}'].join('\n'); })();
const FILM_FS = [
  'precision mediump float;',
  'uniform float uLightU, uHere, uGlow, uReach, uN, uWinU, uWinV, uAll, uStar; uniform vec3 uWarm, uLineCol; uniform vec2 uFog, uWave;',
  'varying vec2 vUv; varying float vDist;',
  'void main(){',
  '  float U = vUv.x, v = vUv.y, fu = fract(U);',
  '  bool onStrip = U > 0.0 && U < uN;',
  '  if(onStrip && abs(fu - 0.5) < uWinU*0.5 && abs(v - 0.5) < uWinV*0.5) discard;',   // the picture's own place
  '  float m = (1.0 - uWinV)*0.5, hv = abs(abs(v - 0.5) - (0.5 - m*0.5));',           // the sprocket holes, in both margins
  '  float hu = abs(fract(U*4.0) - 0.5);',
  '  float hole = (1.0 - smoothstep(0.22, 0.27, hu))*(1.0 - smoothstep(m*0.24, m*0.32, hv));',
  '  float rim = 1.0 - smoothstep(0.0, 0.02, min(v, 1.0 - v));',
  '  float d = U - uLightU, dw = (U - uWave.x)/2.2;',
  '  float lit = max(exp(-d*d/(uReach*uReach))*uHere, uAll) + uWave.y*exp(-dw*dw);',   // (the ending: the whole strip takes some of the warmth; and, on the last note, the wave that runs along it)
  '  vec3 col = vec3(0.034, 0.03, 0.044) + uLineCol*rim*0.16*(1.0 - uStar) + uWarm*lit*(0.07 + 0.2*uGlow);',   // (Stardust: its edge is dots, not a line...
  '  float a = (0.66 + 0.1*lit)*(1.0 - hole)*(1.0 - ' + (1 - NOWLIGHT.DUST.FILM).toFixed(5) + '*uStar);',              // ...and the film itself is nearly clear)
  '  float fog = 1.0 - smoothstep(uFog.x, uFog.y, vDist);',
  '  gl_FragColor = vec4(col, a*fog);',
  '}'].join('\n');
const STAR_VS = [
  'attribute float aSize; attribute float aPhase; attribute vec3 aCol;',
  'uniform float uTime, uTwinkle, uDpr; varying vec3 vCol;',
  'void main(){',
  '  float tw = 1.0 - uTwinkle*(0.5 + 0.5*sin(uTime*(0.7 + 0.9*fract(aPhase*7.0)) + aPhase*6.2832));',
  '  vCol = aCol*tw; gl_PointSize = aSize*uDpr; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0);',
  '}'].join('\n');
const STAR_FS = [
  'precision mediump float; varying vec3 vCol;',
  'void main(){ vec2 c = gl_PointCoord - 0.5; float a = 1.0 - smoothstep(0.1, 0.5, length(c)); gl_FragColor = vec4(vCol*a, 1.0); }'].join('\n');

// The ghost side's smoke and dust: soft round puffs, pale white-gold (gold as

// The film, for the scene that is being made (rig: what now-light.js lends each part). step: a frame of it.
function createFilm(rig){
  const { THREE, doc, scene, cam, small, light, dealer, film0, strip, ribbon, fog, warm, lineCol, dustU } = rig, N = NOWLIGHT, n = N.FRAMES;
  // the film
  const filmMat = new THREE.ShaderMaterial({ vertexShader: FRAME_VS, fragmentShader: FILM_FS, transparent: true, side: THREE.DoubleSide,
    uniforms: { uLightU: { value: 0 }, uHere: { value: 1 }, uGlow: { value: 0 }, uReach: { value: 1 }, uAll: { value: 0 }, uWave: { value: new THREE.Vector2(-9, 0) }, uN: { value: n }, uWinU: { value: FRAME_W }, uWinV: { value: WIN_V }, uWarm: { value: warm }, uLineCol: { value: lineCol }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan, uStar: dustU, uFloat: { value: new THREE.Vector4() } } });
  const film = new THREE.Mesh(ribbon(-TAIL, n + TAIL, 0.5, 460, false), filmMat);
  film.frustumCulled = false; film.renderOrder = 2; scene.add(film);

  // the frames
  const PX = small ? N.PIC_SMALL : N.PIC, NEAR = small ? N.PIC_NEAR : N.PIC, near = [];   // near: the frames painted at NEAR, the oldest first
  function grain(f, px){                                   // a frame's picture, made of this many pixels (what was on it is gone: it is painted next)
    const c = f.pg.canvas; if(c.width === px) return;
    c.width = c.height = px; f.pg.setTransform(px/400, 0, 0, px/300, 0, 0);
  }
  function comeNear(f){                                    // the light's card, with the eye near it: finer
    if(NEAR === PX || near[near.length - 1] === f) return;
    const i = near.indexOf(f); if(i >= 0) near.splice(i, 1);
    near.push(f); grain(f, NEAR);
    if(near.length > N.NEAR_KEPT){ const g = near.shift(); grain(g, PX); paint(g, g.a); }
  }
  const frames = [], edge = { c: null, g: null, big: null, kept: new WeakMap() };
  for(let i = 0; i < n; i++){
    const S = { scene: SCENES[film0[i].s], v: film0[i].v };
    const pc = doc.createElement('canvas'); pc.width = pc.height = PX;
    const pg = pc.getContext('2d'); pg.setTransform(PX/400, 0, 0, PX/300, 0, 0);
    const lc = doc.createElement('canvas'); lc.width = lc.height = PX;
    const lg = lc.getContext('2d'); lg.setTransform(PX/400, 0, 0, PX/300, 0, 0);
    const pic = new THREE.CanvasTexture(pc), line = new THREE.CanvasTexture(lc);
    const mat = new THREE.ShaderMaterial({ vertexShader: FRAME_VS, fragmentShader: FRAME_FS, transparent: true, side: THREE.DoubleSide,
      uniforms: { tPic: { value: pic }, tLine: { value: line }, uLit: { value: 0 }, uPast: { value: 0 }, uLine: { value: 1 }, uFlick: { value: 1 }, uGlow: { value: 0 },
                  uDraw: { value: 0 }, uFlare: { value: 0 }, uTrace: { value: 0 }, uBeat: { value: 0 }, uStyle: { value: 0 }, uBand: { value: new THREE.Vector2(-1, 2) }, uLens: { value: new THREE.Vector2(1, 0) }, uSeed: { value: i*1.37 + 0.5 }, uGrainAmt: { value: N.GRAIN }, uSepiaLevel: { value: N.SEPIA_LEVEL }, uVivid: { value: N.VIVID }, uShine: { value: N.SHINE }, uGrain: { value: new THREE.Vector3() }, uSepia: { value: new THREE.Vector3(N.SEPIA[0], N.SEPIA[1], N.SEPIA[2]) },
                  uLineCol: { value: lineCol }, uWarm: { value: warm }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan, uStar: dustU, uFloat: { value: new THREE.Vector4() },
                  uSilk: { value: new THREE.Vector4() }, uSilkPh: { value: new THREE.Vector4() }, uDust: { value: SILK_F_DUST.map(() => new THREE.Vector3()) } } });
    const mesh = new THREE.Mesh(ribbon(i + 0.5 - FRAME_W/2, i + 0.5 + FRAME_W/2, WIN_V/2, 10, true), mat);
    mesh.frustumCulled = false; mesh.renderOrder = 3; scene.add(mesh);
    const f = { i: i, S: S, pg: pg, lg: lg, pic: pic, line: line, mat: mat, photo: null, card: null, cut: null, show: S.scene.paint ? 1 : 0,   // card: a picture card's picture, once it is ready (cut: its layers, if its story needs them); show: how far the frame has eased in (a painted one is there from the start)
                ph: 0, w: 0, a: 0, painted: false, at: 0, flick: 0.6 + 0.4*((i*0.618) % 1),
                st: 0, specks: silkSpecks(i), lines: [], wMoving: false,
                life: 0, tilt: 0, draw: -1, pops: [], sparks: [], landed: -1, from: -1, gph: 0, draws: 0, ink: 0 };   // ph, w: where what loops in it is, and how far through its story; a: how alive it was when last painted
    frames.push(f);
    outline(f);
  }
  // A frame's picture, painted at how alive it is just now (0: still). The
  // moment's other numbers are the light's.
  const moments = createMoments();
  const life = { doc: doc, a: 0, w: 0, pulse: 0, bloom: 0, strings: light.state.strings, quiet: 1, voice: 0, rings: moments.state.rings, drop: -1, beats: 0, beatAge: 9 };
  const beat = { n: 0, k: 0, at: -9 };                      // the last sparkle
  const silk = { on: 0, ph: [0, 0, 0, 0], d: [0, 0, 0], lv: [0, 0, 0, 0] };   // Silk Water: how far the switch has eased in
  // the song's words (wordsLayout): whether they are shown, the line last handed over, and the one being written
  let tipAt = -9;
  let landings = 0;                                        // how many times the light has landed on a card: the lines' style goes by it
  const wd = { show: false, reduce: false, id: null, line: null, lay: null, wait: false }, wmc = doc.createElement('canvas').getContext('2d');
  const measure = (s, px) => { wmc.font = N.WORDS.FONT.replace('{px}', px); return wmc.measureText(s).width; };
  function paint(f, a){
    life.a = f.a = a; life.w = f.w; life.tilt = f.tilt;
    life.gph = f.gph;
    life.pops = f.pops.map(p => ({ x: p.x, y: p.y, e: popLevel(cam.t - p.at) }));
    if(f.photo) paintPhoto(f.pg, f.photo, f.ph, life);     // a photo of your own comes before the frame's own card
    else if(f.card) paintCard(f.pg, f.card, f.S.scene.alive, f.cut, f.ph, life);
    else if(f.S.scene.paint){ f.pg.save(); deepen(f.pg, life); f.S.scene.paint(f.pg, f.ph, f.S.v, life); if(a > 0.01 && f.S.scene.more) f.S.scene.more(f.pg, f.gph, life); sparkle(f.pg, life.pops, a); f.pg.restore(); }
    else { f.pg.fillStyle = '#05060f'; f.pg.fillRect(0, 0, 400, 300); }   // a picture card whose picture is still on its way
    if(wd.show && f.lines.length) paintWords(f.pg, f.lines, cam.t, wd.reduce, f.pg.canvas.width/400);   // its words, over its picture
    f.pic.needsUpdate = true; f.painted = true; f.at = cam.turn;
  }
  // A frame's own small lights (none known for a photo of yours).
  function spotsOf(f){ return f.photo ? [] : f.card ? f.sparks : (PAINTED_SPOTS[f.S.scene.name] || []).map(p => ({ x: p[0], y: p[1] })); }
  // How rich a frame is under the light goes by what it shows: a painted scene, a picture card, a photo.
  function dress(f){
    const u = f.mat.uniforms;
    u.uVivid.value = f.photo ? N.VIVID_PHOTO : f.card ? N.VIVID_PICTURE : N.VIVID;
    u.uShine.value = f.photo ? N.SHINE_PHOTO : f.card ? N.SHINE_PICTURE : N.SHINE;
  }
  // A frame's neon lines, painted once: its scene's own, its picture card's
  // traced ones, or, for a photo (and a card with none), the picture's
  // strongest edges, found in a small soft copy of it. See neonDraw for how
  // the canvas is read: red how strong, green over red when it is drawn.
  function outline(f){
    const lg = f.lg, img = f.photo || f.card, name = f.S.scene.picture;
    lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-over'; lg.fillStyle = '#000'; lg.fillRect(0, 0, PX, PX);
    lg.restore();
    if(!f.photo && name && LINES[name]){
      if(img) neonDraw(lg, LINES[name]);                   // (with no picture yet it has none)
      f.line.needsUpdate = true;
      return;
    }
    lg.save(); lg.shadowColor = '#fff'; lg.shadowBlur = PX/70;
    if(img){
      lg.setTransform(1, 0, 0, 1, 0, 0);
      let ok = false;
      try{
        const E = N.PHOTO_EDGE, c = coverRect(img.naturalWidth || img.width, img.naturalHeight || img.height);
        let had = edge.kept.get(img);                      // (found once for each picture, and kept: a film is dealt new pictures in one go)
        if(!had){
          if(!edge.c){
            edge.big = doc.createElement('canvas'); edge.big.width = edge.big.height = E*2;
            edge.c = doc.createElement('canvas'); edge.c.width = edge.c.height = E;
            edge.g = edge.c.getContext('2d', { willReadFrequently: true });
          }
          edge.big.getContext('2d').drawImage(img, c.x, c.y, c.w, c.h, 0, 0, E*2, E*2);   // made small in two steps, so it is soft
          edge.g.clearRect(0, 0, E, E); edge.g.drawImage(edge.big, 0, 0, E, E);
          const im = edge.g.getImageData(0, 0, E, E), d = im.data, lum = new Float32Array(E*E);
          for(let k = 0; k < E*E; k++) lum[k] = 0.299*d[k*4] + 0.587*d[k*4 + 1] + 0.114*d[k*4 + 2];
          const a = photoEdges(lum, E, E, N.PHOTO_LINE);
          for(let k = 0; k < E*E; k++){ d[k*4] = d[k*4 + 1] = d[k*4 + 2] = 255; d[k*4 + 3] = a[k]; }
          edge.g.putImageData(im, 0, 0);
          had = doc.createElement('canvas'); had.width = had.height = E; had.getContext('2d').drawImage(edge.c, 0, 0);
          edge.kept.set(img, had);
        }
        lg.imageSmoothingEnabled = true; lg.drawImage(had, 0, 0, PX, PX); ok = true;
      }catch(e){}
      if(!ok){ lg.setTransform(PX/400, 0, 0, PX/300, 0, 0); lg.strokeStyle = '#fff'; lg.lineWidth = 2.6; lg.strokeRect(30, 26, 340, 248); }   // a picture that cannot be read back: its place, at least
    } else {
      lg.strokeStyle = '#fff'; lg.lineWidth = 2.6; lg.lineJoin = lg.lineCap = 'round';
      if(f.S.scene.line) f.S.scene.line(lg, f.S.v);        // (a picture card with no picture yet has none)
    }
    lg.restore();
    lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'multiply';   // ...drawn from the bottom up
    const gr = lg.createLinearGradient(0, 0, 0, PX); gr.addColorStop(0, 'rgb(255,242,0)'); gr.addColorStop(1, 'rgb(255,8,0)');
    lg.fillStyle = gr; lg.fillRect(0, 0, PX, PX);
    lg.restore();
    f.line.needsUpdate = true;
  }
  // The picture cards' pictures. Their pack is read now, with the strip already
  // up, and they are made ready one after another (the ones the light will
  // reach first to begin with): each is kept as a small copy at a frame's own
  // size, so drawing it costs little and a phone holds little. A card whose
  // picture cannot be had (the pack is missing from this copy) becomes a
  // painted scene instead.
  const cards = {};                                        // each card's picture by its name, once it is ready: { c, cut } (false: it cannot be had)
  function wear(f){                                        // a frame takes its scene's picture (a card that cannot be had: a painted scene instead)
    const name = f.S.scene.picture, got = name ? cards[name] : null;
    if(name && got === false) f.S = { scene: PAINTED[f.i % PAINTED.length], v: (f.S.v + 1 + (f.i >> 2)) % 4 };
    f.card = got ? got.c : null; f.cut = got ? got.cut : null;
    f.sparks = got ? got.sparks : []; f.pops = [];
  }
  function pictures(){
    const names = pictureOrder(frames.map(f => f.S.scene.picture), light.state.pos);
    if(!names.length) return;
    const got = (name, card) => {                          // a card's picture has come (or cannot): the frames that show it now put it on
      cards[name] = card;
      for(const f of frames) if(f.S.scene.picture === name){ wear(f); if(!f.photo){ dress(f); outline(f); f.painted = false; } }
    };
    const begin = pack => {
      (function next(){
        if(rig.lost() || !names.length) return;
        const name = names.shift(), src = pack && pack[name];
        if(!src){ got(name, false); return next(); }
        const img = new root.Image();
        img.onerror = () => { got(name, false); next(); };
        img.onload = () => {
          if(rig.lost()) return;
          let c = null, first = null;                    // first: the picture as the graphics chip shrinks it. On a small screen c is a plain copy of it, dot for dot
          try{
            const r = coverRect(img.naturalWidth, img.naturalHeight);
            first = c = doc.createElement('canvas', true); c.width = small && N.CAMERA.ON ? NEAR : Math.round(PX*1.25); c.height = Math.round(c.width*0.75);
            const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
            g.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
            if(small){ c = doc.createElement('canvas'); c.width = first.width; c.height = first.height; c.getContext('2d').drawImage(first, 0, 0); }
          }catch(e){ c = null; }
          img.onload = img.onerror = null; img.src = '';   // the big picture is let go: the small copy is what the frame draws
          if(!c) got(name, false);
          else {
            const alive = ALIVE[name];
            let cut = null;                                // a card whose thing moves bodily is cut in two now (without that, it is still alive: only that thing stays where it is)
            if(alive && alive.cut){ try{ cut = cutOut(doc, c, alive.cut); }catch(e){ cut = null; } }
            let sparks = [];                               // its own small lights, for the beats to sparkle
            try{
              const E = N.PHOTO_EDGE, sc = doc.createElement('canvas'); sc.width = sc.height = E;
              const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(first, 0, 0, E, E);   // (first: shrunk another way, its lights come out at other places)
              const d = sg.getImageData(0, 0, E, E).data, lum = new Float32Array(E*E);
              for(let k = 0; k < E*E; k++) lum[k] = 0.299*d[k*4] + 0.587*d[k*4 + 1] + 0.114*d[k*4 + 2];
              sparks = brightSpots(lum, E, E, N.POP.SPOTS).map(p => ({ x: p[0]*400/E, y: p[1]*300/E }))
                .filter(p => !cut || !insideBox(alive.cut.box, p));   // (not on a thing that moves: the sparkle would be left behind)
            }catch(e){ sparks = []; }
            if(first !== c) first.width = first.height = 0;
            if(alive && alive.glow){ try{ cut = Object.assign(cut || {}, { glow: glowOut(doc, c, alive.glow) }); }catch(e){} }   // its own lights, lifted out (without that they stay as painted)
            got(name, { c: c, cut: cut, sparks: sparks });
          }
          next();
        };
        img.src = src;
      })();
    };
    if(root.NOW_LIGHT_FRAMES) return begin(root.NOW_LIGHT_FRAMES);
    const tag = doc.createElement('script');
    tag.src = ASKED.replace(/[^\/]*$/, m => PICTURE_PACK + (m.indexOf('?') >= 0 ? m.slice(m.indexOf('?')) : '')) || PICTURE_PACK;   // beside this file, and of its version
    tag.onload = () => begin(root.NOW_LIGHT_FRAMES || null);
    tag.onerror = () => { tag.remove(); console.warn('Now Light: its picture cards (' + PICTURE_PACK + ') are missing from this copy; painted scenes take their places.'); begin(null); };
    doc.head.appendChild(tag);
  }
  // Your own photos (pictures already loaded: images or canvases; none, or an
  // empty list: the painted scenes alone). photoPlan says which frames they take.
  let photos = [];
  function setPhotos(list){
    photos = (list || []).filter(p => p && (p.naturalWidth || p.width)).slice(-N.PHOTO_KEEP);
    const plan = dealer.photos(n, photos.length);
    for(const f of frames){
      const p = plan[f.i] < 0 ? null : photos[plan[f.i]];
      if(p === f.photo) continue;
      f.photo = p;
      dress(f);
      outline(f);
      f.painted = false;                                   // its picture is painted the next time it is seen
    }
    return plan;
  }
  // A new film: every frame is dealt a picture again (new scenes in a new order,
  // and, of your photos, other ones). Done with the light out.
  function deal(){
    const sc = dealer.scenes(n), ph = dealer.photos(n, photos.length);
    while(near.length) grain(near.shift(), PX);
    for(const f of frames){
      f.S = { scene: SCENES[sc[f.i].s], v: sc[f.i].v };
      wear(f);
      f.photo = ph[f.i] < 0 ? null : photos[ph[f.i]];
      dress(f); outline(f);
      f.painted = false; f.w = 0; f.ph = 0; f.lines = [];   // (a new film: no words on it yet)
      f.life = 0; f.a = 0; f.draw = -1; f.pops = []; f.landed = -1; f.from = -1; f.gph = 0;
    }
  }
  const late = [];
  // A frame of it: the words, then each frame's look, and which of their pictures are painted again.
  function step(dt, o, L, on, e, reduce){
    const lpos = on.U - 0.5;                               // the light's place for the frames' looks: read straight along the strip, not as a ring
    const fine = o.quality === undefined || o.quality >= 0.75;
    // the song's words: a line that has just begun is written onto the frame under the light (only while the light
    // is on the strip: one begun while it is out is written once it is back, if the line is still being sung),
    // word by word as the page says they are sung
    { const W = N.WORDS, wo = o.words, show = !!wo || wo === null;
      if(show !== wd.show){ wd.show = show; for(const f of frames) if(f.lines.length) f.painted = false; }   // (the switch: shown, or hidden, at once)
      wd.reduce = reduce;
      if(wo && wo.text){
        if(wo.id !== wd.id){ wd.id = wo.id; wd.line = null; wd.lay = wordsLayout(wo.text, measure); wd.wait = wd.lay.rows.length > 0; }
        if(wd.wait){                                        // (not written yet: the light may be out just now, after a skip; it is written once it is back)
          const i = Math.floor(on.U), lay = wd.lay;
          if(on.here > 0.5 && i >= 0 && i < n){
            wd.wait = false;
            const f = frames[i];
            let live = 0; for(const l of f.lines) if(l.out < 0) live++;
            for(const l of f.lines) if(l.out < 0 && live >= W.KEEP){ l.out = cam.t; live--; }   // the oldest make room
            wd.line = { lay: lay, at: [], out: -1 }; f.lines.push(wd.line);
          }
        }
        if(wd.line){ let total = 0; for(const r of wd.line.lay.rows) total += r.length;
          const k = Math.min(total, Math.max(0, Math.floor(wo.k || 0)));
          while(wd.line.at.length < k) wd.line.at.push(cam.t); }
      }
      for(const f of frames) if(f.lines.length && f.lines[0].out >= 0 && cam.t - f.lines[0].out >= W.OUT_S) f.lines.shift();   // one that has faded away is let go
    }

    // the frames: their look, and which of their pictures are painted again.
    // Only the light's own card is alive (painted every time). A frame a solo's
    // bloom lights, a sepia one, one to come: each is painted once and holds
    // still. With Reduce Motion nothing is alive.
    life.pulse = clamp01((L.glow - N.GLOW_REST)/(1 - N.GLOW_REST)); life.bloom = L.bloom; life.quiet = L.quiet; life.beats = L.beats; life.beatAge = L.t - L.beatAt;
    { const M = moments.step(dt, { voice: o.voice, beats: L.beats, surge: o.surge, playing: o.playing, reduce: reduce }); life.voice = M.voice; life.drop = M.drop; }
    late.length = 0;
    // a beat: one sparkle, on the light's own card, on one of its own small lights
    if(L.beats !== beat.n){
      beat.n = L.beats;
      if(!reduce && o.playing && cam.t - tipAt >= N.ARRIVE.BEAT_GAP) tipAt = cam.t;
      const f = frames[Math.floor(on.U)];
      const spots = f ? spotsOf(f) : [];
      if(!reduce && o.playing && spots.length && on.here > 0.5 && cam.t - beat.at >= N.POP.GAP_S){
        const p = spots[(beat.k += 3) % spots.length];
        beat.at = cam.t; f.pops.push({ x: p.x, y: p.y, at: cam.t });
      }
    }
    const tip = reduce ? 0 : Math.exp(-(cam.t - tipAt)/N.ARRIVE.BEAT_S);   // the pen's tip, on a beat
    const silkTo = o.silk ? 1 : 0;            // Silk Water: the switch eases in, and out
    if(silk.on !== silkTo){ silk.on += (silkTo - silk.on)*(1 - Math.exp(-dt/N.SILK.FADE_S)); if(Math.abs(silkTo - silk.on) < 0.004) silk.on = silkTo; }
    for(const f of frames){
      const k = frameLook(f.i, lpos, L.bloom, n, true), u = f.mat.uniforms;
      const has = f.photo || f.card || f.S.scene.paint ? 1 : 0;   // a picture card is dark film until its picture is ready, then eases in
      if(f.show !== has){ f.show += (has - f.show)*(1 - Math.exp(-dt/N.CARD_IN_S)); if(Math.abs(has - f.show) < 0.004) f.show = has; }
      k.past *= f.show;
      const own = k.lit*(0.25 + 0.75*on.here)*f.show, ended = rig.end.on ? endingLit(rig.end.turn[f.i], e, n)*f.show : 0, lit = Math.max(own, ended);
      u.uLit.value = lit; u.uPast.value = k.past; u.uLine.value = N.LINE_LEVEL*(1 - k.past)*(1 - lit)*f.show;
      const drawTo = reduce ? 1 : 1 - sstep(N.DRAW[0], N.DRAW[1], k.d);   // its lines draw in as the light comes near
      f.draw = f.draw < 0 || reduce ? drawTo : f.draw + (drawTo - f.draw)*(1 - Math.exp(-dt/N.DRAW_S));
      u.uDraw.value = f.draw;
      u.uGlow.value = rig.end.wave > 0 ? Math.min(1, rig.end.glow + N.FINALE.GLOW*rig.end.wave*Math.exp(-Math.pow((f.i + 0.5 - rig.end.waveU)/N.FINALE.WIDTH, 2))) : rig.end.glow;
      u.uFlick.value = 1 - (1 - L.flick)*f.flick;
      u.uGrain.value.set(L.grainA + f.i*3.1, L.grainB + f.i*3.1, L.grainMix);
      const under = frameLook(f.i, lpos, 0, n, true).lit*on.here*f.show, here = reduce ? 0 : under;   // the light itself on this card (not a solo's bloom)
      const a = reduce ? 0 : Math.max(here, ended*N.END_ALIVE), seen = lit > 0.004 || k.past > 0.004;
      // its water (Silk Water): it flows while the card is alive, and is left as it stopped
      const lv = silkLevels(silk.on, under, k.past, ended, a, silk.lv);
      u.uSilk.value.set(lv[0], lv[1], lv[2], L.swell);
      if(lv[0] + lv[1] > 0.003){
        f.st += dt*lv[3];
        silkPhases(f.st, f.i, silk.ph); u.uSilkPh.value.set(silk.ph[0], silk.ph[1], silk.ph[2], silk.ph[3]);
        if(lv[2] > 0.003) for(let j = 0; j < f.specks.length; j++){ silkDustAt(f.specks[j], f.st, silk.d); u.uDust.value[j].set(silk.d[0], silk.d[1], silk.d[2]); }
      }
      // the light lands: once each visit (again only after the card has gone quiet and the light comes back)
      if(here > N.ARRIVE.AT && f.landed < 0){
        const how = smartLines({ bpm: o.bpm || 0, pace: o.playing ? L.speed : 0, warm: !!o.warm, energy: o.energy || 0, phrase: o.phrase || null, turn: landings++ });
        f.landed = cam.t + how.wait; f.draws = how.draw; f.ink = how.gold; f.from = -1;
        const band = (!f.photo && STILL_PART[f.S.scene.name]) || [-1, 2];
        u.uStyle.value = how.style; u.uBand.value.set(band[0], band[1]);   // another style each time, as the song is now
      }
      else if(f.landed >= 0 && here <= 0 && f.life === 0) f.landed = -1;
      const since = f.landed >= 0 && !reduce ? cam.t - f.landed : -1;
      u.uFlare.value = f.ink*goldAt(since, f.draws)*f.show; u.uTrace.value = traceAt(since, f.draws); u.uBeat.value = tip;
      // its life: it comes as fast as the card is lit, and lets go slowly once the light has moved on
      f.life = reduce ? 0 : Math.max(a, f.life*Math.exp(-dt/N.FADE_OUT_S));
      if(f.life < 0.025 && a <= N.ALIVE_MIN) f.life = 0;
      while(f.pops.length && cam.t - f.pops[0].at > N.POP.LIFE_S) f.pops.shift();
      if(f.life > N.ALIVE_MIN){
        const move = f.landed >= 0 && !reduce ? moveAt(since, f.draws) : here > 0 ? 0 : 1;   // (waiting for its lines: held; lit by the ending, not landed on: it goes)
        f.ph = (f.ph + dt/N.LOOP_S*f.life*move) % 1;       // what loops in it goes round, slower as it is less alive: so it eases in, and out
        f.gph = (f.gph + dt/N.LOOP_S*f.life) % 1;          // its guests' own round, which does not wait
        f.tilt = Math.max(-1, Math.min(1, k.d*1.2 + N.DEPTH.SWAY*Math.sin(cam.t*Math.PI*2/N.DEPTH.SWAY_S)));
        if(here > N.ALIVE_MIN){                            // its story goes with the light's place, once its lines are drawn
          if(f.landed >= 0 && since < f.draws + N.ARRIVE.HOLD) f.w = 0;
          else { const at = storyAt(f.i, L.su, n); if(f.from < 0) f.from = at; f.w = storyFrom(at, f.from); }
        }
        { const lean = Math.max(-1, Math.min(1, f.tilt))*f.life;   // the lines lie on the picture as it is drawn just now (deepen)
          if(f.photo) u.uLens.value.set(1, 0); else u.uLens.value.set(1 + N.DEPTH.ZOOM*f.life, N.DEPTH.BACK*lean/400); }
        if(here > 0.3 && rig.shots.near < 0.9) comeNear(f);
        if(here > N.ALIVE_MIN || !f.painted) paint(f, f.life);   // the light's card: every time
        else if(a > N.ALIVE_MIN){ f.a = f.life; late.push(f); }   // one the ending has lit: these take turns
        else if((cam.turn + f.i) % 2 === 0) paint(f, f.life);     // one letting go: every other time
      } else {
        if(f.a > 0 && seen) paint(f, 0);                   // it has let go: painted once more, at rest
        f.a = 0;
        if((reduce || !seen) && (f.w !== 0 || f.ph !== 0 || f.gph !== 0)){ f.w = 0; f.ph = 0; f.gph = 0; f.painted = false; }   // gone dark again (or Reduce Motion): it is put back as it began
        if(seen && !f.painted) paint(f, 0);                // still: painted once
      }
    }
    if(late.length){                                       // the ending's frames: the few that have waited longest
      late.sort((a, b) => a.at - b.at);
      for(let j = 0, most = Math.min(late.length, fine ? N.END_PAINTS : Math.ceil(N.END_PAINTS/2)); j < most; j++) paint(late[j], late[j].a);
    }
    if(wd.show) for(const f of frames){                     // words still being written (or fading): painted again, even on a still frame...
      const moving = f.lines.length > 0 && wordsMoving(f.lines, cam.t);
      if((moving || f.wMoving) && f.at !== cam.turn) paint(f, f.a);   // ...and once more when they have stopped, so a still frame keeps them as they ended
      f.wMoving = moving;
    }
  }
  return { frames: frames, mat: filmMat, silk: silk, step: step, pictures: pictures, setPhotos: setPhotos, deal: deal };
}

Object.assign(parts, { STAR_VS, STAR_FS, createFilm });
})(typeof window !== 'undefined' ? window : this, typeof module === 'object' && !!module.exports);
