// The firework sky 🎆 — the Visual Styles under Fireworks (Auto, Peony, Ring,
// Willow, Spiral, Crackle, Flame, Fountain, Comet, Heart) are one scene: the
// sky the studio opens on. Stars streaming past, a moon with a shadow cat on
// it, a city that rises as the song goes (and its own night sky at the end),
// rockets on the kick, each opening into the style's shape, the song's own
// trace along the bottom, and an opening from black and an ending in the dark
// for a song played from its beginning to its end.
//
// This file is the whole scene: it reads nothing of the page's. The page makes
// one (Fireworks.create(document, tools, { theme })) as it opens, and hands
// each call the canvas and the frame as every scene is given it (`f`: see
// sceneFrame in sound_studio.html). Of f it reads
//   w, h       the screen
//   theme      the swatch: stars, windows, rockets and bursts are lit in it
//   reduce     Reduce Motion: no shockwave ring, no blush, one rocket in the last bouquet
//   bass       the star-flight's push, and the swell of the song's trace
//   playing    a song is playing, or the microphone is on (no idle rockets then)
//   player     the song's player as it stands: { at, len, loaded, paused, ended },
//              or null. The city rises by it, and the opening and ending go by it
//   mic, game  the microphone is on, the game is being played: no opening, no ending
//   style      the style on screen: the shape a rocket of the sky's own opens into
// Of the page's tools (lent as it is made) it uses hexRGB, hslToRgb, clamp01
// and wave (the song's trace now, as bytes; null before there is an analyser).
// Between frames (a kick, a hit in the game) it goes by the screen and the
// swatch as the last frame gave them.
// What it gives back:
//   sky(ctx, now, f)          the sky itself, under the rockets and the sparks
//   sparks(ctx, now, f, own)  the rockets and sparks, stepped and painted: over
//                             any style. own: the sky is the Fireworks' this
//                             frame, so an idle rocket may go up
//   blush(ctx, f)             the sky's blush after a burst, over everything
//   launch(x, y, power, style)  a rocket from the bottom to (x, y); it opens
//                             into the style's shape (Auto: one at random)
//   spark(p)                  a spark of somebody else's joins the sky's (the game's hits)
//   flair()                   glitter or crackle for a spark, by chance (the game's showers)
//   clear()                   whatever is in the air is let go (a room was chosen)
//   openArm(fromStart)        the next song opens from black, if it starts from its beginning
//   landed(at)                the song's last note went (at: the frame clock's ms)
//   newSong()                 a new song: the last one's ending is over
//   grown()                   how far the city has taken the frame (0 to 1): the ground does not shake at home
//   state(), tune             what it holds and its numbers, for a check
(function(root){
'use strict';

// The fireworks' shapes, and which one a rocket opens into: the style's own,
// or under Auto a different one each rocket.
const allShapes = ['Peony','Ring','Willow','Spiral','Crackle','Flame','Fountain','Comet','Heart'];
function pickShape(style){
  return style === 'Auto' ? allShapes[Math.floor(Math.random()*allShapes.length)] : style;
}

function create(doc, tools, first){
  // What the last frame said, kept for whatever comes between frames (a kick
  // launches a rocket, the game throws a spark): the canvas, the screen, the
  // swatch (the page's own list: read, never changed) and Reduce Motion.
  let ctx = null;
  let W = 0, H = 0;
  let swatch = (first && first.theme) || ['#ffffff'];
  let reduce = false;
  function see(c, f){ ctx = c; W = f.w; H = f.h; swatch = f.theme; reduce = f.reduce; }

  // --- Deep-space flythrough: stars streaming gently past the camera — the
  // same forward motion the road used to give, but weightless and quiet.
  // Built for the deep, relaxing tracks: something to drift through while
  // you stop and think. Speed rises softly with the bass — a push, never a
  // warp jump. Uses the same "no shadowBlur, additive only" glow discipline
  // as everything else. ---
  const STAR_FAR = 1400;
  const SPACE_FOCAL = 300;
  const stars3d = [];
  // A star's colour: a third stay white-hot, the rest take the swatch's own
  // colours, so the sky is lit in the palette rather than grey. Built once per
  // star as an rgba prefix; a new swatch creeps in as the stars respawn.
  function starTint(){
    if(Math.random() < 0.34) return 'rgba(235,245,255,';
    const [r, g, b] = tools.hexRGB(swatch[Math.floor(Math.random()*swatch.length)]);
    return 'rgba(' + r + ',' + g + ',' + b + ',';
  }
  function newStar(seedAnywhere){
    return {
      x: (Math.random()-0.5)*2.6,   // virtual-plane units, projected through z
      y: (Math.random()-0.5)*1.8,
      z: seedAnywhere ? 40+Math.random()*STAR_FAR : STAR_FAR,
      tint: starTint(),
    };
  }
  for(let i=0;i<230;i++) stars3d.push(newStar(true));

  function drawStarfield(now, bassLevel){
    const w = W, h = H;
    const cx = w/2 + Math.sin(now*0.00013)*w*0.03;  // heading drifts, like slow steering
    const cy = h*0.46 + Math.cos(now*0.0001)*h*0.02;
    const speed = 1.1 + bassLevel*5;
    const unit = Math.min(w, h);
    const outer = ctx.globalAlpha;           // sky() fades the whole flight as the city arrives
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for(const s of stars3d){
      const pz = s.z;
      s.z -= speed;
      if(s.z < 30){ Object.assign(s, newStar(false)); continue; }
      const k = (SPACE_FOCAL/s.z)*unit;
      const sx = cx + s.x*k, sy = cy + s.y*k;
      if(sx < -30 || sx > w+30 || sy < -30 || sy > h+30){ Object.assign(s, newStar(false)); continue; }
      const pk = (SPACE_FOCAL/pz)*unit;
      const near = 1 - s.z/STAR_FAR;
      ctx.strokeStyle = s.tint + Math.min(1, 0.1 + near*0.95).toFixed(3) + ')';
      ctx.lineWidth = 0.5 + near*2.4;
      ctx.beginPath();
      ctx.moveTo(cx + s.x*pk, cy + s.y*pk);  // short streak from last frame's position
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }
    // The moon's corona, in the swatch's first colour: laid here, under the
    // disc drawSpaceMoon paints on top, so the pale moon hangs in coloured
    // light. Fades with the moon itself. One sprite draw, no gradient.
    const ma = Math.max(0, 1 - cityBlend*1.6);
    if(ma > 0.02){
      const { mx, my, r } = moonGeom();
      const R = r*2.3;
      ctx.globalAlpha = outer*ma*0.3;
      ctx.drawImage(glowSprite(swatch[0], 'bloom'), mx - R, my - R, R*2, R*2);
    }
    ctx.restore();
  }

  // --- City night: a dark skyline with tiny flickering windows along the
  // bottom, fireworks blooming above it. It doesn't replace deep space — the
  // scene TRANSITIONS: a song starts among the stars, and as it plays the
  // city slowly rises into frame while the star-flight eases off, like
  // descending home through the night. Fully arrived ~60% into the track.
  let cityBlend = 0; // 0 = pure space, 1 = city night arrived
  let cityGrow = 0;  // late-song: towers grow until the city takes the frame
  let cityBuildings = null, cityWindows = null, cityLights = null, cityW = 0;
  function buildCity(){
    cityW = W;
    cityBuildings = []; cityWindows = []; cityLights = [];
    // the roofline strings: hot pink, mint, cyan, violet, magenta — full chroma, no gold
    const XMAS = ['255,30,120','0,255,150','0,225,255','170,60,255','255,60,230'];
    let x = -20;
    while(x < W + 20){
      const bw = 30 + Math.random()*70;
      const bh = 40 + Math.random()*110;
      cityBuildings.push({x, w: bw, h: bh, antenna: Math.random() < 0.18});
      for(let off = 4; off < bw - 3; off += 8){ // christmas string along the roofline
        cityLights.push({x: x + off, bH: bh,
          col: XMAS[Math.floor(Math.random()*XMAS.length)],
          phase: Math.random()*Math.PI*2});
      }
      const cols = Math.max(1, Math.floor(bw/14));
      const rows = Math.max(1, Math.floor(bh/16));
      for(let c = 0; c < cols; c++){
        for(let r = 0; r < rows; r++){
          if(Math.random() < 0.16){ // most windows are dark — it's late
            cityWindows.push({
              x: x + 6 + c*14, dy: 10 + r*16, bH: bh,
              warm: Math.random() < 0.75, // amber homes, a few cool-blue offices
              phase: Math.random()*Math.PI*2,
              spd: 0.0004 + Math.random()*0.0012,
            });
          }
        }
      }
      x += bw + 2 + Math.random()*8;
    }
  }
  // --- Earth night sky: the finale of the descent. As the towers take the
  // frame, the black of space melts into a deep-blue night with a warm city
  // glow at the horizon, the flying stars give way to FIXED stars that only
  // twinkle, and a moon hangs over the rooftops. The sky stands still now —
  // nobody is driving anymore. We're home.
  let earthStars = null;
  function buildEarthSky(){
    earthStars = [];
    for(let i=0;i<70;i++){
      earthStars.push({x: Math.random(), y: Math.random()*0.55,
        r: 0.6 + Math.random()*1.3, phase: Math.random()*Math.PI*2,
        spd: 0.0005 + Math.random()*0.0012, tint: starTint()});
    }
  }
  // The night sky is the swatch's own: its second colour high up, its first
  // along the horizon as the city's glow — deep, so the sky stays dark, but
  // coloured, never grey. The gradient is rebuilt only when the swatch or the
  // height changes; the arrival (cityGrow) rides on globalAlpha.
  function earthSkyGradient(h){
    const key = swatch.join() + h;
    if(earthSkyGradient._key === key) return earthSkyGradient._g;
    const [r0, g0, b0] = tools.hexRGB(swatch[1]), [r1, g1, b1] = tools.hexRGB(swatch[0]);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, 'rgba(' + (r0*0.18|0) + ',' + (g0*0.18|0) + ',' + (b0*0.26|0) + ',0.6)');
    sky.addColorStop(0.7, 'rgba(' + (r1*0.16|0) + ',' + (g1*0.16|0) + ',' + (b1*0.2|0) + ',0.55)');
    sky.addColorStop(1, 'rgba(' + (r1*0.4|0) + ',' + (g1*0.4|0) + ',' + (b1*0.42|0) + ',0.55)');
    earthSkyGradient._key = key; earthSkyGradient._g = sky;
    return sky;
  }
  function drawEarthSky(now){
    if(cityGrow <= 0.02) return;
    if(!earthStars) buildEarthSky();
    const w = W, h = H, g = cityGrow;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = g;
    ctx.fillStyle = earthSkyGradient(h);
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    for(const s of earthStars){
      const tw = 0.3 + 0.7*Math.abs(Math.sin(now*s.spd + s.phase));
      ctx.fillStyle = s.tint + (tw*g*0.95).toFixed(3) + ')';
      ctx.fillRect(s.x*w, s.y*h, s.r, s.r);
    }
    // The small high moon, haloed in the swatch's first colour (a sprite,
    // not a gradient a frame).
    const mx = w*0.78, my = h*0.16, mr = Math.min(w,h)*0.035, hr = mr*4;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = g*0.45;
    ctx.drawImage(glowSprite(swatch[0], 'bloom'), mx - hr, my - hr, hr*2, hr*2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(232,238,250,' + (g*0.9).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(180,190,215,' + (g*0.25).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(mx - mr*0.3, my - mr*0.2, mr*0.25, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + mr*0.35, my + mr*0.3, mr*0.18, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawCity(now){
    if(cityBlend <= 0.01) return;
    if(!cityBuildings || cityW !== W) buildCity();
    const h = H;
    const rise = (1 - cityBlend)*70;      // skyline climbs up as it fades in
    const scale = 1 + cityGrow*3.2;       // ...then the towers grow to take the frame
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = cityBlend;
    // The towers stay the darkest thing on screen — black cut-outs against a
    // coloured sky — and the windows are lit in the swatch's colours, a neon
    // city rather than an amber one. Two rgba prefixes a frame, not per window.
    ctx.fillStyle = 'rgba(5,3,16,0.96)';
    for(const b of cityBuildings){
      const bh = b.h*scale;
      ctx.fillRect(b.x, h - bh + rise, b.w, bh);
      if(b.antenna) ctx.fillRect(b.x + b.w/2 - 1, h - bh + rise - 12, 2, 12);
    }
    const [wr, wg, wb] = tools.hexRGB(swatch[0]), [cr, cg, cb] = tools.hexRGB(swatch[3]);
    const warmC = 'rgba(' + wr + ',' + wg + ',' + wb + ',', coolC = 'rgba(' + cr + ',' + cg + ',' + cb + ',';
    const wW = 2 + cityGrow*2, wH = 3 + cityGrow*3; // windows swell as we get closer
    for(const wd of cityWindows){
      if(wd.dy > wd.bH - 6) continue;
      const tw = 0.3 + 0.7*Math.abs(Math.sin(now*wd.spd + wd.phase)); // lives flickering
      ctx.fillStyle = (wd.warm ? warmC : coolC) + tw.toFixed(3) + ')';
      ctx.fillRect(wd.x, h - wd.bH*scale + wd.dy*scale + rise, wW, wH);
    }
    // A neon edge along every roofline, in the swatch's second colour — lit
    // as the towers grow (before that the skyline is still below the ribbon,
    // and the edges read as stray dashes).
    ctx.globalCompositeOperation = 'lighter';
    if(cityGrow > 0.02){
      ctx.fillStyle = swatch[1];
      ctx.globalAlpha = cityBlend*cityGrow*0.6;
      for(const b of cityBuildings) ctx.fillRect(b.x, h - b.h*scale + rise, b.w, 1.5);
      ctx.globalAlpha = cityBlend;
    }
    // Christmas strings twinkle on as the towers rise around you
    if(cityGrow > 0.02){
      for(const lt of cityLights){
        const tw = 0.3 + 0.7*Math.abs(Math.sin(now*0.002 + lt.phase));
        ctx.fillStyle = 'rgba(' + lt.col + ',' + (tw*cityGrow).toFixed(3) + ')';
        ctx.fillRect(lt.x, h - lt.bH*scale + rise - 2, 3, 3);
      }
    }
    ctx.restore();
  }

  // --- The shadow cat 🐈‍⬛ — a black silhouette with a slow, mysterious walk.
  // She lives in both halves of the journey: while you're out in space she
  // patrols the crown of a low moon, tilting with its curve; when the descent
  // lands and the city rises, she crossfades down to the rooftops and walks
  // the skyline. Sometimes she just sits, tail wrapped, and watches the
  // show with you. One tiny cyan eye is the only light she gives away. ---
  function moonGeom(){
    const w = W, h = H;
    return { mx: w*0.72, my: h*0.62, r: Math.min(w,h)*0.11 };
  }

  // The space moon fades out as the city arrives (the earth-sky finale
  // brings its own small, high moon — two moons would be one too many).
  function drawSpaceMoon(now){
    const a = Math.max(0, 1 - cityBlend*1.6);
    if(a < 0.02) return;
    const { mx, my, r } = moonGeom();
    ctx.save();
    ctx.globalAlpha = a;
    let g = ctx.createRadialGradient(mx,my,r*0.6,mx,my,r*2.2);
    const [tr, tg, tb] = colorRGB(swatch[0]);   // the halo in the swatch's colour, not grey-white
    g.addColorStop(0,'rgba(' + tr + ',' + tg + ',' + tb + ',0.16)');
    g.addColorStop(1,'rgba(' + tr + ',' + tg + ',' + tb + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(mx-r*2.2,my-r*2.2,r*4.4,r*4.4);
    g = ctx.createRadialGradient(mx-r*0.3,my-r*0.3,r*0.2,mx,my,r);
    g.addColorStop(0,'rgba(233,242,250,0.95)');
    g.addColorStop(1,'rgba(168,186,208,0.9)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(mx,my,r,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(140,160,186,0.3)';
    const craters = [[-0.35,-0.2,0.16],[0.2,-0.45,0.1],[0.34,0.12,0.13],[-0.05,0.32,0.09],[-0.5,0.28,0.07]];
    for(const c of craters){
      ctx.beginPath(); ctx.arc(mx+c[0]*r, my+c[1]*r, c[2]*r, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  const cat = { x: 0, dir: 1, ySmooth: 0, tilt: 0, alpha: 0, surface: '', seeded: false,
                state: 'walk', stateUntil: 0 };

  function cityRoofYAt(x){
    if(!cityBuildings || !cityBuildings.length) return H*0.92;
    // Mirror drawCity()'s own rise/scale math so her paws stay on the pixels.
    const h = H;
    const rise = (1 - cityBlend)*70, scale = 1 + cityGrow*3.2;
    let prev = null, next = null;
    for(const b of cityBuildings){
      if(x >= b.x && x < b.x + b.w) return h - b.h*scale + rise;
      if(b.x + b.w <= x) prev = b;
      else if(!next && b.x > x) next = b;
    }
    // Between buildings she used to fall to the GROUND for a few frames —
    // a canyon dive on every gap once the towers grew. Instead, bridge the
    // two neighbouring rooftops so she steps across like a true cat.
    if(prev && next){
      const gapStart = prev.x + prev.w;
      const span = next.x - gapStart;
      const t = span > 0 ? Math.min(1, Math.max(0, (x - gapStart)/span)) : 0;
      const y1 = h - prev.h*scale + rise, y2 = h - next.h*scale + rise;
      return y1 + (y2 - y1)*t;
    }
    const edge = prev || next;
    return edge ? h - edge.h*scale + rise : h*0.92;
  }

  function updateCat(now, dt){
    const surface = cityBlend < 0.5 ? 'moon' : 'roof';
    if(surface !== cat.surface || !cat.seeded){
      cat.surface = surface; cat.seeded = true;
      if(surface === 'moon'){ const m = moonGeom(); cat.x = m.mx - m.r*0.4; }
      else cat.x = W*(0.2 + Math.random()*0.6);
      cat.ySmooth = 0; // re-settle onto the new surface
    }
    // Crossfade: fully visible on the moon early, fully on the roofs late,
    // briefly gone right at the handoff — as if she took a shortcut.
    cat.alpha = surface === 'moon' ? Math.max(0, 1 - cityBlend*2) : Math.max(0, cityBlend*2 - 1);
    const speed = surface === 'moon' ? 15 : 26;
    if(cat.state === 'walk'){
      cat.x += cat.dir*speed*dt;
      if(now > cat.stateUntil && Math.random() < 0.0015){
        cat.state = 'sit';
        cat.stateUntil = now + 2600 + Math.random()*4000;
      }
    } else if(now > cat.stateUntil){
      cat.state = 'walk';
      cat.stateUntil = now + 5000; // walk a while before considering the next sit
    }
    let targetY, targetTilt = 0;
    if(surface === 'moon'){
      const m = moonGeom();
      const lim = m.r*0.72;
      if(cat.x > m.mx + lim){ cat.dir = -1; cat.x = m.mx + lim; }
      if(cat.x < m.mx - lim){ cat.dir = 1; cat.x = m.mx - lim; }
      const dx = cat.x - m.mx;
      const root = Math.sqrt(Math.max(1, m.r*m.r - dx*dx));
      targetY = m.my - root;              // stand on the top arc of the disc
      targetTilt = Math.atan(dx/root);    // lean with the lunar curve
    } else {
      if(cat.dir > 0 && cat.x > W+90) cat.dir = -1;
      else if(cat.dir < 0 && cat.x < -90) cat.dir = 1;
      targetY = cityRoofYAt(cat.x);
    }
    if(!cat.ySmooth) cat.ySmooth = targetY;
    cat.ySmooth += (targetY - cat.ySmooth)*0.1;
    cat.tilt += (targetTilt - cat.tilt)*0.1;
  }

  function drawCat(now){
    if(cat.alpha < 0.02) return;
    const walking = cat.state === 'walk';
    const phase = cat.x*0.11; // stride tied to distance travelled — no foot-sliding
    const bob = walking ? Math.sin(phase*2)*1.1 : 0;
    const sway = Math.sin(now*0.0016);
    ctx.save();
    ctx.translate(cat.x, cat.ySmooth);
    ctx.rotate(cat.tilt);
    ctx.scale(cat.dir, 1);
    ctx.globalAlpha = cat.alpha;
    ctx.fillStyle = '#04050b';
    ctx.strokeStyle = '#04050b';
    ctx.lineCap = 'round';
    if(walking){
      for(let i=0;i<4;i++){
        const off = [0, Math.PI, Math.PI*0.55, Math.PI*1.55][i];
        const hipX = i < 2 ? 13 : -12;
        const swing = Math.sin(phase+off)*6.5;
        const lift = Math.max(0, Math.cos(phase+off))*2.5;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(hipX, -11+bob);
        ctx.quadraticCurveTo(hipX+swing*0.4, -5+bob, hipX+swing, -lift);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, -15+bob, 19, 7.2, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(21, -21+bob, 5.4, 0, Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(17.5, -25+bob); ctx.lineTo(19, -31+bob); ctx.lineTo(21.5, -25.5+bob);
      ctx.moveTo(22.5, -25.5+bob); ctx.lineTo(25, -30.5+bob); ctx.lineTo(26.5, -24.5+bob);
      ctx.fill();
      ctx.lineWidth = 3; // tail — slow smoke-like sway
      ctx.beginPath();
      ctx.moveTo(-17, -14+bob);
      ctx.bezierCurveTo(-27, -18+bob, -29, -30+sway*3, -33+sway*4, -36+sway*2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-4, -12, 11, 11, 0, 0, Math.PI*2); // haunches
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(6, -16, 7.5, 10, -0.25, 0, Math.PI*2); // chest, leaning up
      ctx.fill();
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(9, 0); ctx.stroke();
      ctx.beginPath();
      ctx.arc(10, -29, 5.6, 0, Math.PI*2); // head tipped high — moongazing
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6, -33); ctx.lineTo(7.5, -39.5); ctx.lineTo(10.5, -34);
      ctx.moveTo(11.5, -34); ctx.lineTo(14.5, -38.5); ctx.lineTo(15.5, -32.5);
      ctx.fill();
      ctx.lineWidth = 3; // tail wrapped around the front paws
      ctx.beginPath();
      ctx.moveTo(-13, -6);
      ctx.quadraticCurveTo(-16, 0, -6, 1);
      ctx.quadraticCurveTo(2+sway, 2, 8+sway*1.5, 1);
      ctx.stroke();
    }
    // one tiny cyan ember of an eye — the only light she gives away (she blinks)
    if(Math.sin(now*0.0007+3) < 0.97){
      ctx.fillStyle = 'rgba(120,255,245,0.85)';
      ctx.beginPath();
      if(walking) ctx.arc(23.5, -22+bob, 1.1, 0, Math.PI*2);
      else ctx.arc(12.5, -30, 1.1, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Particles & rockets ---
  const MAX_PARTICLES = 480;
  const MAX_ROCKETS = 14;
  let particles = [];
  let rockets = [];
  // Keeps the items that pass, in the same array, in order: no new array every frame for the rockets and sparks.
  function keepWhere(list, ok){ let n = 0; for(let i = 0; i < list.length; i++){ const it = list[i]; if(ok(it)) list[n++] = it; } list.length = n; return list; }
  let flashAlpha = 0;
  let flashRGB = '255,255,255';   // the last burst's colour: the sky blushes in it, not in white

  // --- Glow sprites: a particle's light, baked once per colour -------------
  // A spark is a soft disc of its OWN colour, hot only at the very centre
  // (the hue lifted a little toward white, never white — a burst is dozens of
  // these stacked, and a whiter core would blow the centre out), drawn with one
  // drawImage. The glow used to be a thin additive stroke alone, which read as
  // a grey speck. 'bloom' is the wider, softer cousin for the burst clouds and
  // the moons' coronas; 'ring' a soft annulus for the shockwave, soft so the
  // frames it leaves behind in the trail blend into one ripple rather than a
  // set of lines. Rasterized on first use and kept — the gradient is built once
  // per colour, never inside the particle loop.
  const GLOW_PX = 48;
  const glowCache = new Map();
  function colorRGB(c){
    if(c[0] === '#') return tools.hexRGB(c);
    const m = c.match(/[\d.]+/g) || [];
    if(c.startsWith('hsl')) return tools.hslToRgb(+m[0], (+m[1])/100, (+m[2])/100);
    return [+m[0] || 0, +m[1] || 0, +m[2] || 0];
  }
  const glowSpare = [];
  function glowSprite(color, kind){
    const key = (kind || 'glow') + color;
    let sprite = glowCache.get(key);
    if(sprite) return sprite;
    if(glowCache.size > 96){ for(const cv of glowCache.values()) glowSpare.push(cv); glowCache.clear(); }   // the cover's colours change per song; the cache stays small, and its canvases are painted over (drawn at once, never held)
    const [r, g, b] = colorRGB(color);
    const rgb = r + ',' + g + ',' + b;
    const hot = Math.round(r + (255 - r)*0.25) + ',' + Math.round(g + (255 - g)*0.25) + ',' + Math.round(b + (255 - b)*0.25);   // a quarter toward white: hot, still its own colour when dozens stack
    sprite = glowSpare.pop() || doc.createElement('canvas');
    sprite.width = sprite.height = GLOW_PX;   // (also wipes a reused one)
    const c = sprite.getContext('2d'), h = GLOW_PX/2;
    const rg = c.createRadialGradient(h, h, 0, h, h, h);
    if(kind === 'bloom'){
      rg.addColorStop(0, 'rgba(' + rgb + ',0.9)');
      rg.addColorStop(0.35, 'rgba(' + rgb + ',0.45)');
      rg.addColorStop(0.7, 'rgba(' + rgb + ',0.12)');
      rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    } else if(kind === 'ring'){
      rg.addColorStop(0, 'rgba(' + rgb + ',0)');
      rg.addColorStop(0.55, 'rgba(' + rgb + ',0)');
      rg.addColorStop(0.8, 'rgba(' + rgb + ',0.9)');
      rg.addColorStop(0.9, 'rgba(' + rgb + ',0.4)');
      rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    } else {
      rg.addColorStop(0, 'rgba(' + hot + ',0.95)');
      rg.addColorStop(0.12, 'rgba(' + rgb + ',0.9)');
      rg.addColorStop(0.3, 'rgba(' + rgb + ',0.32)');
      rg.addColorStop(0.6, 'rgba(' + rgb + ',0.08)');
      rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    }
    c.fillStyle = rg;
    c.fillRect(0, 0, GLOW_PX, GLOW_PX);
    glowCache.set(key, sprite);
    return sprite;
  }

  function flair(){
    const r = Math.random();
    return { glitter: r < 0.15, crackle: r >= 0.15 && r < 0.3 };
  }

  // Two of the swatch's colours, always different: a burst in two tones reads
  // as a designed firework, four at random as confetti.
  function twoColors(){
    const n = swatch.length, i = Math.floor(Math.random()*n);
    return [swatch[i], swatch[(i + 1 + Math.floor(Math.random()*(n - 1)))%n]];
  }

  // The burst's own cloud: a soft bloom in its colour that hangs where it
  // went off and fades. (It used to be a grey puff.)
  function spawnSmoke(x, y, power, color){
    particles.push({x,y,px:x,py:y,vx:0,vy:-0.05,life:1,decay:0.965,gravity:-0.002,drag:0.995,
      color: color || swatch[0],size:36+power*22,glow:false,type:'smoke'});
  }

  // The shockwave: one ring per burst, in the burst's colour, out fast and
  // gone in a dozen frames — the pop you see before the sparks have travelled.
  function spawnShockwave(x, y, power, color){
    if(reduce) return;
    particles.push({x,y,px:x,py:y,vx:0,vy:0,life:1,decay:0.78,gravity:0,drag:1,   // quick: the sky keeps half of each frame, and a slow ring would leave a bullseye
      color,size:70+power*50,glow:true,type:'wave'});
  }

  function spawnPistil(x, y, power, color){
    const count = 8 + Math.floor(power*4);
    const c = color || swatch[Math.floor(Math.random()*swatch.length)];
    for(let i=0;i<count;i++){
      const angle = Math.random()*Math.PI*2;
      const speed = 0.6 + Math.random()*1.1;
      particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:1,decay:0.955,gravity:0.02,drag:0.98,color:c,size:2,halo:3,glow:true,type:'pistil'});
    }
  }

  function spawnFlame(x, y, power){
    const count = 26 + Math.floor(power*20);
    for(let i=0;i<count;i++){
      const angle = -Math.PI/2 + (Math.random()-0.5)*1.7; // upward cone, like licking flames
      const speed = (1.6 + Math.random()*2.6) * (0.6+power*0.7);
      particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed*0.55,vy:Math.sin(angle)*speed,
        life:1,decay:0.955+Math.random()*0.02,gravity:-0.018,drag:0.965,
        hue:300+Math.random()*35,size:2.6+Math.random()*2.6,glow:true,type:'flame',
        phase:Math.random()*Math.PI*2,wobble:0.5+Math.random()*0.8});
    }
  }

  function spawnFountain(x, y, power){
    const count = 44 + Math.floor(power*22);
    const [c1, c2] = twoColors();   // a second colour laced through the jet
    for(let i=0;i<count;i++){
      const angle = -Math.PI/2 + (Math.random()-0.5)*0.5;
      const speed = (3.2 + Math.random()*3.2) * (0.6+power*0.7);
      particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        life:1,decay:0.972,gravity:0.07,drag:0.985,color:i%3===2?c2:c1,size:2.4+Math.random()*1.8,glow:true,...flair()});
    }
  }

  function spawnComet(x, y, power){
    const count = power > 1.2 ? 2 : 1;
    for(let i=0;i<count;i++){
      const dir = Math.random() < 0.5 ? 1 : -1;
      const speed = 8 + Math.random()*3;
      const c = swatch[Math.floor(Math.random()*swatch.length)];
      particles.push({x,y,px:x,py:y,vx:dir*speed,vy:-2-Math.random()*1.5,
        life:1,decay:0.986,gravity:0.02,drag:0.994,color:c,size:4.2,halo:5,glow:true});
    }
  }

  // A romantic firework shape: particles trace a parametric heart curve outward.
  // Always renders pink/magenta so it reads as "the singer's voice", regardless of theme.
  function spawnHeart(x, y, power){
    const count = 46 + Math.floor(power*16);
    const k = 0.16 * (0.7+power*0.4);
    for(let i=0;i<count;i++){
      const t = (Math.PI*2*i)/count;
      const hx = 16*Math.pow(Math.sin(t),3);
      const hy = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
      particles.push({x,y,px:x,py:y,vx:hx*k,vy:hy*k,
        life:1,decay:0.96,gravity:0.012,drag:0.975,
        hue:320+Math.random()*20,size:2.6+Math.random()*1.8,glow:true,type:'flame',
        phase:Math.random()*Math.PI*2,wobble:0.3+Math.random()*0.4});
    }
  }

  // Every shape is two tones of the swatch (the Heart its own pink), with a
  // pistil in the second, and ends with its bloom, its shockwave and the
  // sky's blush, all in the burst's first colour.
  function spawnBurst(x, y, power, shape){
    const [c1, c2] = twoColors();
    let lead = c1;   // the colour the cloud, the ring and the blush take

    if(shape === 'Peony'){
      const count = 30 + Math.floor(power*22);
      for(let i=0;i<count;i++){
        const angle = (Math.PI*2*i)/count + Math.random()*0.25;
        const speed = (2.2 + Math.random()*3) * (0.6+power*0.8);
        particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
          life:1,decay:0.965,gravity:0.03,color:i%2?c2:c1,size:2.4+Math.random()*2.2,glow:true,...flair()});
      }
      spawnPistil(x, y, power, c2);
    } else if(shape === 'Ring'){
      // two rings, one inside the other, each its own colour, each evenly spaced
      const count = 36 + Math.floor(power*14);
      const speed = 3.4 * (0.6+power*0.7);
      const outer = Math.round(count*0.68);
      for(let i=0;i<count;i++){
        const inner = i >= outer, n = inner ? count - outer : outer, j = inner ? i - outer : i;
        const angle = (Math.PI*2*j)/n, sp = inner ? speed*0.62 : speed;
        particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*sp,vy:Math.sin(angle)*sp,
          life:1,decay:0.975,gravity:0.012,color:inner?c2:c1,size:inner?2.2:2.8,glow:true,...flair()});
      }
      spawnPistil(x, y, power, c2);
    } else if(shape === 'Willow'){
      const count = 20 + Math.floor(power*14);
      for(let i=0;i<count;i++){
        const angle = (Math.PI*2*i)/count + Math.random()*0.3;
        const speed = (1.6 + Math.random()*2) * (0.6+power*0.7);
        particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*0.6,
          life:1,decay:0.985,gravity:0.045,color:i%4===3?c2:c1,size:2.4+Math.random()*1.6,glow:true,...flair()});
      }
      spawnPistil(x, y, power*0.7, c2);
    } else if(shape === 'Spiral'){
      // the two arms turn opposite ways, each in its own colour
      const count = 26 + Math.floor(power*16);
      for(let i=0;i<count;i++){
        const angle = (Math.PI*2*i)/count;
        const speed = (2 + Math.random()*2) * (0.6+power*0.7);
        particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
          life:1,decay:0.97,gravity:0.02,color:i%2?c2:c1,size:2.4+Math.random()*2.2,
          glow:true,spin:0.12*(i%2===0?1:-1),...flair()});
      }
    } else if(shape === 'Crackle'){
      const bursts = 3 + Math.floor(power*2);
      for(let b=0;b<bursts;b++){
        const ox = x + (Math.random()-0.5)*70;
        const oy = y + (Math.random()-0.5)*70;
        const count = 10 + Math.floor(power*6);
        const c = b%2 ? c2 : c1;
        for(let i=0;i<count;i++){
          const angle = Math.random()*Math.PI*2;
          const speed = 1.4 + Math.random()*2.2;
          particles.push({x:ox,y:oy,px:ox,py:oy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
            life:1,decay:0.94,gravity:0.02,color:c,size:2+Math.random()*1.2,glow:true,glitter:true});
        }
      }
    } else if(shape === 'Flame'){
      spawnFlame(x, y, power);
      lead = flameColor(318);
    } else if(shape === 'Fountain'){
      spawnFountain(x, y, power);
    } else if(shape === 'Comet'){
      spawnComet(x, y, power);
    } else if(shape === 'Heart'){
      spawnHeart(x, y, power);
      lead = flameColor(330);
    }
    spawnShockwave(x, y, power, lead);
    spawnSmoke(x, y, power, lead);
    flashRGB = colorRGB(lead).join(',');
  }

  function launchRocket(x, targetY, power, shape){
    if(rockets.length >= MAX_ROCKETS) return;
    // Fast, short flight: the burst should land close to the instant the beat
    // was detected, not half a second later — that gap is what breaks the sync.
    rockets.push({x, y:H, px:x, py:H, targetY,
      vx:(Math.random()-0.5)*0.6, vy:-(11+power*4), z:(Math.random()-0.5)*160,
      color: swatch[Math.floor(Math.random()*swatch.length)], shape, sparkTimer:0});
  }

  // ---- The firework sky's opening and ending --------------------------------
  // The way Above the Storms arrives and leaves with its song. A song that starts
  // from its beginning opens on a black sky: one rocket goes up alone, and the
  // night (the stars, the Moon, the city) comes up behind the fireworks over the
  // next seconds. Over a song's last seconds the sky's lights go down by half;
  // a last bouquet of three rockets is sent up so that it opens on the last
  // note, and the sky goes fully dark as its sparks fall. It is held a moment,
  // and then the sky comes back. A song that follows (the queue) opens from that
  // dark. It is one black cover laid over the sky before the rockets and the
  // sparks are drawn, so the fireworks themselves are never dimmed.
  const FW_SHOW = {
    OPEN: 1,              // ← 0: no opening, the whole sky from the first note
    OPEN_S: 12,           // ← from black to the whole sky takes this long
    END: 1,               // ← 0: no ending
    END_S: 20,            // ← the sky's lights start down this long before the song's last note...
    END_DIM: 0.5,         // ← ...and have gone down this far by the last note (1: black)
    END_MIN_SONG_S: 90,   // ← a song shorter than this has no ending
    BOUQUET: 3,           // ← how many rockets in the last bouquet (0: none; under Reduce Motion: one)
    END_FALL_S: 2.5,      // ← after the last note the sky goes dark at about this pace, as the bouquet's sparks fall
    END_HOLD_S: 7,        // ← the dark is held this long after the last note...
    END_BACK_S: 4,        // ← ...and then the sky eases back at about this pace (and so it does if the song is wound back)
  };
  // on: the opening is running (p < 0: the sky as it stood is going dark first; 0 … 1: black to the whole sky).
  // d: how dark the cover is now, 0 … 1, eased. landed: when the last note went. bouquet: this song's has gone up.
  const fwShow = { armed: false, on: false, p: 0, d: 0, landed: 0, bouquet: false, last: 0 };
  function fwOpenArm(fromStart){ fwShow.armed = !!fromStart; }
  // An opening holds still only for a pause, where the song will carry on from. A song that ended
  // (or was taken away) during its opening has nothing to wait for, so the opening plays itself out.
  function openingWaits(P){ return !!(P && P.loaded && P.paused && !P.ended); }
  function fwShowHolding(now){ return !!fwShow.landed && now - fwShow.landed < FW_SHOW.END_HOLD_S*1000; }   // the dark after a song: no idle rockets yet
  function fwShowPaint(now, f){
    const S = fwShow, O = FW_SHOW;
    const gap = now - (S.last || now);
    const dt = Math.max(0, Math.min(0.05, gap/1000));
    S.last = now;
    const ok = !f.mic && !f.game;
    const P = f.player;                                         // the song's player as it stands (null: there is none yet)
    const playing = !!(P && P.loaded && !P.paused && !P.ended);
    if(gap > 1000 && S.on){ S.on = false; S.d = 0; }           // the sky was away: its opening is not picked up halfway
    if(S.armed && P && f.playing){
      S.armed = false;                                          // once for each song, and only from its beginning
      if(ok && O.OPEN > 0 && P.at < 3){ S.on = true; S.p = -1; }
    }
    if(S.on && !ok) S.on = false;
    let to = 0, tau = O.END_BACK_S;
    const ending = ok && O.END > 0 && !S.on && P && isFinite(P.len) && P.len >= O.END_MIN_SONG_S;
    if(ending){
      const left = P.len - P.at;
      if(S.landed){ if(now - S.landed < O.END_HOLD_S*1000){ to = 1; tau = O.END_FALL_S; } }   // the last note has gone: dark as the sparks fall, held, then back
      else if(P.at > 0){
        const e = tools.clamp01(1 - left/O.END_S);
        to = O.END_DIM*e*e*(3 - 2*e);
        if(to > S.d) tau = 0.5;
        // The last bouquet, sent up so that it opens on the last note: a rocket
        // climbs at about (11 + 4·power) points a frame, sixty frames a second.
        const power = 1.15, topY = H*0.26, lead = (H - topY)/((11 + power*4)*60);
        if(left > 5) S.bouquet = false;                         // wound back: the song will end again
        else if(playing && !S.bouquet && left <= lead + 0.05){
          S.bouquet = true;
          const n = reduce ? Math.min(1, O.BOUQUET) : O.BOUQUET;
          for(let i = 0; i < n; i++){
            const x = W*(n === 1 ? 0.5 : 0.28 + 0.44*i/(n - 1));
            launchRocket(x, topY + H*0.07*Math.abs(i - (n - 1)/2), power, pickShape(f.style));   // the middle one highest
          }
        }
      }
    }
    if(S.on){
      if(S.p < 0){
        to = 1; tau = 0.25;                                      // from the sky as it stands, the dark comes down over a moment
        if(S.d > 0.97){ S.p = 0; S.d = 1; launchRocket(W*0.5, H*0.3, 0.9, pickShape(f.style)); }   // ...and one rocket goes up alone
      }
      if(S.p >= 0){
        if(playing || !openingWaits(P)) S.p += dt/O.OPEN_S;     // a pause holds it; a song that is over, or gone, does not
        const u = tools.clamp01(S.p);
        S.d = 1 - u*u*(3 - 2*u);                                 // (the opening's own clock: never behind it)
        if(S.p >= 1){ S.on = false; S.d = 0; }
        return fwShowCover(S.d);
      }
    }
    if(gap > 1000) S.d = to;                                     // (the sky has just come on screen: it is wherever the song is)
    else S.d += (to - S.d)*(1 - Math.exp(-dt/tau));
    if(S.d < 0.003 && to === 0) S.d = 0;
    fwShowCover(S.d);
  }
  function fwShowCover(d){
    if(d <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, d);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // --- Idle demo: keep the sky alive before/between songs ---
  let lastIdleBurst = 0;
  function maybeIdleFirework(now, f){
    const playing = f.playing;
    if(playing) return;
    if(fwShowHolding(now)) return;   // a song has just ended: its last bouquet has the dark to itself
    if(now - lastIdleBurst > 1800 + Math.random()*1800){
      lastIdleBurst = now;
      const x = Math.random()*W*0.7 + W*0.15;
      const targetY = Math.random()*H*0.4 + H*0.12;
      launchRocket(x, targetY, 0.55+Math.random()*0.55, pickShape(f.style));
    }
  }

  // --- 3D depth: every particle gets a z (depth) component lazily assigned
  // on its first frame (see the update loop below), splitting its existing
  // 2D velocity into a proper 3D direction rather than rewriting every shape's
  // spawn math. Rendering then projects (x,y,z) back to screen space with a
  // simple perspective divide — particles drifting toward the camera (z<0)
  // scale up, ones drifting away (z>0) scale down and pull in toward the
  // burst's own origin point, the way real depth parallax works. ---
  const FOCAL = 420;
  function projectParticle(p){
    // Clamped: a spark that flies toward you can pass the focal plane, and
    // past it FOCAL/(FOCAL+z) flips negative — a negative radius in arc() is
    // an exception, thrown once a frame for the rest of that spark's life,
    // from inside an additive block it then escapes without restoring. It
    // was reachable from an ordinary idle burst. Nothing gets nearer than
    // this; at the clamp a spark is already five times its size.
    const z = Math.max(-FOCAL*0.8, p.z || 0), pz = Math.max(-FOCAL*0.8, p.pz || 0);
    const ox = p.ox !== undefined ? p.ox : p.x;
    const oy = p.oy !== undefined ? p.oy : p.y;
    const scale = FOCAL / (FOCAL + z);
    const pscale = FOCAL / (FOCAL + pz);
    return {
      sx: ox + (p.x-ox)*scale, sy: oy + (p.y-oy)*scale, scale,
      psx: ox + (p.px-ox)*pscale, psy: oy + (p.py-oy)*pscale,
    };
  }

  // Rendering avoids per-particle ctx.save()/shadowBlur — shadowBlur is the
  // single biggest cause of frame drops once dozens of glowing particles
  // overlap, so the "glow" comes from additive ('lighter') blending only: a
  // streak of the colour for the motion, then the glow sprite for the spark
  // itself. Two draws a particle, as before (the sprite replaces the dot).
  function drawStreak(p){
    if(p.type === 'wave'){ drawShockwave(p); return; }
    const {sx, sy, psx, psy, scale} = projectParticle(p);
    const life = Math.max(0, Math.min(1, p.life));
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = life;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(0.5, p.size*1.1*scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(psx, psy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    const r = p.size*(p.halo || 3)*Math.min(scale, 3);   // a spark rushing at you grows, but not into a blob
    ctx.drawImage(glowSprite(p.color), sx - r, sy - r, r*2, r*2);
  }

  function drawShockwave(p){
    const {sx, sy, scale} = projectParticle(p);
    const life = Math.max(0, Math.min(1, p.life));
    const r = p.size*scale*(1.08 - life*life);   // leaps out, then slows as it fades
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = life*0.4;
    ctx.drawImage(glowSprite(p.color, 'ring'), sx - r, sy - r, r*2, r*2);
  }

  // Flame and Heart sparks: a pure hue, never lifted toward white (that was
  // the washed-out pink) — the heat is in the sprite's hot centre, and the
  // spark thins and shrinks as it dies. Colour strings kept per 5° of hue.
  const flameColors = {};
  function flameColor(hue){
    const k = Math.round(hue/5)*5;
    return flameColors[k] || (flameColors[k] = 'hsl(' + k + ',100%,55%)');
  }
  function drawFlame(p){
    const {sx, sy, psx, psy, scale} = projectParticle(p);
    const life = Math.max(0, Math.min(1, p.life));
    const color = flameColor(p.hue);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = life;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.5, p.size*(0.4 + life*0.9)*scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(psx, psy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    const r = p.size*(1.2 + life*2.4)*Math.min(scale, 3);
    ctx.drawImage(glowSprite(color), sx - r, sy - r, r*2, r*2);
  }

  // The burst's cloud is its colour's bloom sprite (see glowSprite), added to
  // the sky rather than laid over it — a lasting coloured halo where the
  // burst was, instead of a grey puff dimming the sparks behind it.
  function drawSmoke(p){
    const {sx, sy, scale} = projectParticle(p);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life))*0.42;
    const r = p.size*scale;
    ctx.drawImage(glowSprite(p.color, 'bloom'), sx-r, sy-r, r*2, r*2);
  }

  // --- Live waveform: the song's actual oscilloscope trace breathing along
  // the bottom of the screen, a neon tube in the swatch's colours end to end.
  // Downsampled to ~256 points and kept soft (no shadowBlur): the glow is a
  // wide faint stroke under a crisp bright one, on the same path. The ribbon
  // swells with the bass. ---
  function drawWaveform(f){
    const w = W, h = H;
    const midY = h*0.94, amp = h*0.045*(1 + f.bass*0.6);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // the gradient is rebuilt only when the swatch or the width changes
    const key = swatch.join() + w;
    if(drawWaveform._key !== key){
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      swatch.forEach((c, i)=> grad.addColorStop(i/(swatch.length - 1), c));
      drawWaveform._key = key; drawWaveform._grad = grad;
    }
    ctx.strokeStyle = drawWaveform._grad;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    let base = 1;
    const data = tools.wave();   // the song's trace as the analyser has it now (bytes), or null before there is one
    if(data){
      const n = data.length, step = 8;
      for(let i=0;i<n;i+=step){
        const x = (i/(n-1))*w;
        const y = midY + ((data[i]-128)/128)*amp;
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
    } else {
      // No track yet: a faint resting line so the element reads as "waiting".
      base = 0.25;
      ctx.moveTo(0, midY); ctx.lineTo(w, midY);
    }
    ctx.globalAlpha = 0.16*base; ctx.lineWidth = 7; ctx.stroke();   // the tube's glow
    ctx.globalAlpha = 0.7*base; ctx.lineWidth = 2; ctx.stroke();    // the tube
    ctx.restore();
  }

  let skyLast = 0;   // when the sky was last painted: the cat's own clock
  // The sky, under the rockets and the sparks: the star-flight, the moon and her cat, the city
  // that rises with the song, the song's trace, and the dark of the sky's opening and ending.
  function sky(c, now, f){
    see(c, f);
    // Scene transition: the further into the song, the more the city arrives
    // and the calmer the star-flight becomes (glide is deliberately slow —
    // you shouldn't catch the moment it changes, only realize it has).
    let cityTarget = 0, growTarget = 0;
    const P = f.player;
    if(P && P.len && P.at > 0){
      const prog = P.at/P.len;
      cityTarget = Math.min(1, prog/0.6);                       // arrive by 60%
      growTarget = Math.max(0, Math.min(1, (prog - 0.6)/0.35)); // take the frame by 95%
    }
    cityBlend += (cityTarget - cityBlend)*0.003;
    cityGrow += (growTarget - cityGrow)*0.003;
    // Sky calms as the city takes over: the flythrough eases to a stop and
    // the stars become a quiet, steady shine above the rooftops.
    ctx.globalAlpha = (1 - cityBlend*0.55)*(1 - cityGrow*0.85);
    drawStarfield(now, f.bass*(1 - cityBlend*0.7)*(1 - cityGrow*0.9));
    ctx.globalAlpha = 1;
    drawSpaceMoon(now);
    drawEarthSky(now);
    drawCity(now);
    const dt = Math.min(0.05, (now - (skyLast || now))/1000);
    skyLast = now;
    updateCat(now, dt);
    drawCat(now);
    drawWaveform(f);
    fwShowPaint(now, f);   // the sky's opening and ending: the dark over the sky, under the rockets and the sparks
  }
  // The rockets and the sparks, stepped once and painted (over any style: the game's sparks are
  // among them). own: the sky is the Fireworks' this frame, so an idle rocket may go up.
  function sparks(c, now, f, own){
    see(c, f);
    if(own) maybeIdleFirework(now, f);
    // rockets rising — state hoisted out of the loop, and the halo is a wide
    // low-alpha under-stroke instead of shadowBlur (the one place that still
    // broke the "glow from 'lighter' only" rule, at up to 14 rockets a frame).
    keepWhere(rockets, r => r.y > r.targetY);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    rockets.forEach(r=>{
      r.px = r.x; r.py = r.y;
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.025;
      r.sparkTimer++;
      if(r.sparkTimer % 2 === 0){
        particles.push({x:r.x,y:r.y,px:r.x,py:r.y,vx:(Math.random()-0.5)*0.5,vy:0.4+Math.random()*0.6,
          life:1,decay:0.85,gravity:0.015,drag:0.96,color:r.color,size:1,glow:true,type:'spark'});   // the trail in the rocket's own colour (gold was the one warm colour left in the sky)
      }
      const rScale = FOCAL / (FOCAL + (r.z||0)); // depth variety between rockets, closer ones read thicker/brighter
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 0.26;                   // soft halo pass
      ctx.lineWidth = 6*rScale;
      ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
      ctx.globalAlpha = 1;                      // crisp core pass
      ctx.lineWidth = 2*rScale;
      ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
      ctx.fillStyle = r.color;   // the head: a coloured bulb with a hot white pin inside
      ctx.beginPath(); ctx.arc(r.x, r.y, 3.2*rScale, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(r.x, r.y, 1.3*rScale, 0, Math.PI*2); ctx.fill();
      if(r.y <= r.targetY){
        spawnBurst(r.x, r.y, 1.1, r.shape);
        if(!reduce) flashAlpha = Math.min(0.07, flashAlpha + 0.04);   // the sky's blush, in the burst's colour; the sky now keeps half of each frame, so a low cap keeps the dark dark. None for reduced motion.
      }
    });
    ctx.restore();

    // particles — hard-capped so a burst pile-up during a loud, busy section
    // can't snowball into a frame-rate death spiral. Drop the oldest first.
    keepWhere(particles, p => p.life > 0.02);
    if(particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES);
    particles.forEach(p=>{
      p.px = p.x; p.py = p.y;
      if(p.z === undefined){
        // First frame of this particle's life: split its existing flat 2D
        // velocity into a 3D direction (same speed, redistributed between the
        // XY plane and depth) so every burst gets real volume, not just a
        // rewrite of each shape's spawn math.
        p.ox = p.x; p.oy = p.y;
        p.z = 0; p.pz = 0;
        const speed = Math.hypot(p.vx, p.vy) || 0.001;
        const elevation = (Math.random()-0.5) * 1.15; // ~ -66deg..66deg
        p.vz = speed * Math.sin(elevation);
        const cosE = Math.cos(elevation);
        p.vx *= cosE; p.vy *= cosE;
      }
      p.pz = p.z;
      if(p.spin){
        const nvx = p.vx*Math.cos(p.spin) - p.vy*Math.sin(p.spin);
        const nvy = p.vx*Math.sin(p.spin) + p.vy*Math.cos(p.spin);
        p.vx = nvx; p.vy = nvy;
      }
      if(p.type === 'flame'){
        p.vx += Math.sin(now*0.01*p.wobble + p.phase)*0.05;
      }
      p.vx += (Math.random()-0.5)*0.0025;
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;
      p.vy += p.gravity;
      const drag = p.drag || 0.985;
      p.vx *= drag;
      p.vy *= drag;
      p.vz *= drag;
      p.life *= p.decay;

      if(p.crackle && !p.crackled && p.life < 0.45 && Math.random() < 0.05){
        p.crackled = true;
        const mc = 3 + Math.floor(Math.random()*3);
        for(let i=0;i<mc;i++){
          const angle = Math.random()*Math.PI*2;
          const speed = 0.8 + Math.random()*1.4;
          particles.push({x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
            life:1,decay:0.92,gravity:0.025,drag:0.97,color:p.color,size:1.1,glow:true,type:'spark'});
        }
      }

      if(p.type === 'smoke'){
        drawSmoke(p);
        return;
      }
      if(p.type === 'flame'){
        drawFlame(p);
        return;
      }
      const flicker = (p.glitter && p.life < 0.4 && !reduce) ? Math.random() > 0.5 : true;   // glitter twinkles, unless motion is reduced
      if(flicker) drawStreak(p);
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // The sky's blush after a burst, in the burst's colour: over everything, and fading.
  function blush(c, f){
    see(c, f);
    if(flashAlpha > 0.003){
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(${flashRGB},${flashAlpha})`;
      ctx.fillRect(0,0,W,H);
      ctx.restore();
      flashAlpha *= 0.82;
    } else {
      flashAlpha = 0;
    }
  }

  return {
    sky, sparks, blush, flair,
    launch(x, targetY, power, style){ launchRocket(x, targetY, power, pickShape(style)); },
    spark(p){ particles.push(p); },
    // The full scenes have no fireworks: whatever was still in the air from a
    // firework style is let go, rather than going on bursting over the new room.
    clear(){ rockets = []; particles = []; },
    openArm(fromStart){ fwOpenArm(fromStart); },
    landed(at){ fwShow.landed = at; },
    newSong(){ fwShow.landed = 0; fwShow.bouquet = false; },
    grown(){ return cityGrow; },
    state(){ return { w: W, h: H, stars: stars3d.length, rockets: rockets.length, sparks: particles.length, city: cityBlend, grown: cityGrow,
                      buildings: cityBuildings ? cityBuildings.length : 0, cityW: cityW, earthStars: earthStars ? earthStars.length : 0,
                      cat: { on: cat.surface, doing: cat.state, alpha: cat.alpha, x: cat.x, y: cat.ySmooth }, blush: flashAlpha, blushRGB: flashRGB,
                      show: { armed: fwShow.armed, on: fwShow.on, p: fwShow.p, dark: fwShow.d, landed: fwShow.landed, bouquet: fwShow.bouquet }, sprites: glowCache.size, spare: glowSpare.length }; },
    inTheAir(){ return { rockets: rockets, sparks: particles }; },   // (for a check: read, not changed)
    tune: { FW_SHOW, MAX_PARTICLES, MAX_ROCKETS, GLOW_PX, FOCAL },
  };
}

const api = { create, shapes: allShapes, pickShape };
if(typeof module !== 'undefined' && module.exports) module.exports = api;
else root.Fireworks = api;
})(typeof window !== 'undefined' ? window : globalThis);
