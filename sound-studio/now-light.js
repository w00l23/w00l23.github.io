// Now Light 🎞️ — a film strip in the dark, and the light that is "now".
//
// A long strip of film curves through dark space, a frame for each card:
// twenty-one. Five are small scenes painted here, each on a loop (stars, a
// bee, the ocean, a butterfly, a guitar's silhouette); the others are the
// picture cards (the twenty-two paintings in now-light-frames/). Each song is
// dealt its own film: twenty-one of the cards, in a new order (createDealer;
// the others are first on the next song's film). (A strip is
// never shorter than NOWLIGHT.FRAMES: with fewer cards than that, some are on
// it twice, in other colours.) One warm light travels along the strip: with a
// song playing, once, from the first frame to the last (ONE JOURNEY A SONG:
// journeyPlan, and createLight). The frame it stands
// behind is in full colour and alive. The frames it has passed are the
// past: sepia, with a soft film grain, faint scratches and a gentle flicker,
// like an old film; the life in one lets go over a few seconds, and after a
// while it is forgotten and goes dark again. The frames ahead are the future:
// dark film with the scene's main shapes in thin neon lines (traced by hand:
// LINES), which draw in as the light comes near. Every frame has a thin
// glowing border.
//
// COMING ALIVE. Each card has a small story of its own, told once while the
// light is on it: the hourglass turns over and its star-sand runs, the paper
// boat sails, the balloon rises, the fireflies leave their jar, a shooting
// star crosses the Milky Way, the bee goes from flower to flower, the
// butterfly opens its wings... (ALIVE below, and the five painted scenes.)
//   only the light's card comes alive (it fades in, then its story begins),
//               and as the light moves on everything in it slows to a stop
//               over a few seconds: it is left as its story ended, in sepia.
//   depth       under the light a card draws a touch nearer, and what was cut
//               out of it slides a little against the rest (DEPTH).
//   beats       each sparkles one of the card's own small lights (POP).
//   arrival     as the light lands, the card's lines draw themselves, in
//               another style each time, at the song's pace (ARRIVE, smartLines).
//   guests      while the light stays: birds, boats, fish, fireflies, falling
//               stars, butterflies... each card its own (MORE). When it has gone dark again it is put back
//               as it began, for the light's next visit.
//   the story   goes with the light's place on the strip, so with the song's
//               tempo (STORY); what loops in a card (waves, a flame, a sway)
//               goes round once in LOOP_S, slower as the card is less lit.
//   the music   the bass is in each card as it is in the light (a moon's
//               halo, a lamp, a flame swell with it), each turn of the bass
//               upward plucks the next of four strings (the guitar's, the
//               violin's), and a solo makes the moment bigger.
//   layers      a card whose thing moves bodily (boat, balloon, hourglass,
//               the dancers, the flame) is cut in two when its picture
//               arrives: the thing, and the picture without it (the hole
//               filled from what is round it). No other pictures are needed.
//   no story    a card with none of its own (a photo of yours, a card added
//               later) draws slowly nearer and a soft light comes up in it.
// With Reduce Motion nothing in a card moves: it only fades in.
//
// SILK WATER (a switch, off unless the page asks for it: o.silk). Water over
// the pictures, inside each picture's own frame and nowhere else: dark teal,
// glossy like silk, its long folds flowing slowly, and the picture under it
// bent a very little by them.
//   the light's card   the water flows; a gold beam comes down through it, its
//                      reflection lies on the water in short gold squiggles,
//                      and a few gold specks are adrift in it
//   a passed card      keeps a very faint ripple, in sepia, held still where
//                      it stopped as the light moved on
//   a card to come     none
//   the bass           the light's card's ripples swell with it, softly
//                      (SILK.SWELL): with how much bass a passage has, over
//                      seconds; never with a beat
// It is part of the frame's own shader (no second picture, nothing to lay
// over), so it is clipped to the picture by what it is. A card a solo's bloom
// lights is not the light's card: it has no water. Every wave in it
// takes twenty seconds or more to come round, so nothing in it comes near
// three changes a second. With Reduce Motion it is a still sheen.
//
// THE DANCE. The strip itself moves with the music: it is a smooth curve
// through 49 places along its length, and those places move.
//   its shapes  the arc it has at rest (a quiet part: it only breathes), and
//               the big curves of a loud part, a new one each time: an S-wave
//               along its length, a helix (its middle winds round where it
//               would lie), a ribbon twist. A solo is a spiral, opening wider
//               the farther from the light. One shape becomes another over
//               two to four seconds, and a shape stays a while (DANCE, SHAPES).
//               A loud part or a solo counts once it has lasted a moment; a
//               new song begins quiet.
//   the bass    is the size of its waves (a passage's bass, as in Silk Water)
//   the tempo   is how fast they travel: once round in sixteen beats
//   the light   still travels it, and round the light's card the strip is
//               calm, so the card can be read; no part of the strip turns
//               more than 35 degrees from how it lies at rest; its two ends,
//               where the light goes out and comes up, do not dance
//   the eye     stands where it stood, and goes with the strip's movement
//               only in part, and slowly: it never turns for the dance
//   the ending  it eases back into its arc before the eye draws back
// With Reduce Motion the strip holds its arc and does not dance.
//
// THE GHOST SIDE (a switch, on at first). Now and then a ghost passes just
// behind the film, along the strip. A train: an engine and its cars painted
// see-through with soft glowing edges, warm windows that flicker to the beat,
// spoked wheels that turn, thick smoke from its chimney (bigger on the bass) and
// wisps through its cars, rails in sharp lines and a beam from its lamp; a star
// train, it leaves a soft ribbon of coloured smoke on the strip behind it (rose,
// violet, blue, teal, in slow bands) and stardust off its wheels. Or a
// flame horse, galloping with no rider: a shadow of a horse with an ember edge,
// on fire as it runs (flames rising off its back and streaming behind it), a
// mane of fire, burning hooves that leave burning hoofprints, and a flowing
// tail of fire that streams on along the strip behind it, burning from flame
// orange through red into rose smoke. Or, rarely, a haunted ghost ship of
// green glass, its sails ripped to rags that flow back like curtains, sailing along the strip as if on water, letting little
// lanterns go that rise slowly behind it, and a wake of moonlight; or, in turn
// with it, a great sky whale, a grandmother orca with her grandchild over her back, swimming slowly by, both of glass (a purple neon
// edge, a galaxy and tiny gold stars drifting inside), leaving the sea behind it on the strip: swells of waves, bubbles rising,
// a breathing spout and drips; and for a moment the tape under her turns to the rolling sea of a little planet (its cards riding its swells; her reflection in it; the swells
// breathing with the song; the big moon's path of light across it; its tops mirror the Nebula, its depths open into space), the sky
// deepens to purple with pink clouds at its edges, and pink and gold bubbles rise everywhere, each mirroring the Nebula, two holding a moon. Each breaks into dust that drifts off. One at a time, never two. The horse (its code still
// calls it the rider) or the train (turn about) comes at a big moment
// of the song (a loud part or a solo beginning), never sooner than twenty
// seconds after the last (a moment that falls sooner is kept in mind while its
// part of the song lasts), and with no big moment for forty seconds one comes
// anyway. A ghost goes along with the eye, so it stays in view. They are drawn
// before the film and the frames, so they are never over a picture; where the
// strip has turned in its dance, more of a ghost shows. Nothing of a ghost turns
// brighter or dimmer more than three times a second. With Reduce Motion a ghost
// stands still and only fades in and out, slowly.
//
// THE MUSIC.
//   the tempo   sets how fast the light travels: NOWLIGHT.BEATS beats of the
//               song for each frame (a 62 BPM ballad: about eight seconds a
//               frame). A change of tempo eases in over a few seconds.
//   the bass    is the light's glow: it swells with the bass against the
//               song's own level, and a little more on a kick.
//   a big solo  blooms the light wider: the frames either side of it come up
//               in colour too, and its halo grows.
// The page gives this file its numbers (the studio's own bass, tempo and
// solo read); nothing here listens to anything by itself.
//
// CALM. Nothing here may flicker more than three times a second:
//   the glow    may change direction only once in NOWLIGHT.TURN_MS
//   the flicker (the old frames' brightness) glides to a new level once in
//               FLICKER_MS at the soonest, all the old frames together
//   the grain   is two grain patterns cross-faded, a new one every GRAIN_MS
//   a card     nothing in one blinks faster than once in two seconds, and
//               what follows the bass follows the glow, with its limit
// With Reduce Motion the light travels at REDUCE_PACE of its pace and evenly
// (no lingering), no card moves (each fades in as the light arrives, and that
// is all), the old frames have a still grain and no flicker, the stars do not
// twinkle and the eye has no drift of its own (it still goes along the strip
// with the light, at the light's slow pace).
//
// THE PICTURE CARDS are named in PICTURES below. Their pixels come from
// now-light-frames.js (the same pictures as data URLs, made by
// tools/now_light_frames.py), read once the strip is up, so the painted frames
// never wait for it; each card eases in as its picture is ready, the ones the
// light will reach first to begin with. A card is a frame like any other:
// ahead of the light its outline (found in the picture: where its light
// changes most), under the light full colour and alive, and sepia once
// passed. If the pack is missing, painted scenes take the cards' places.
//
// YOUR OWN PHOTOS. setPhotos(list) puts pictures of your own on the strip, as
// frames among the painted ones (photoPlan says which frames: a few photos
// take turns, with a painted scene between any two; a strip's worth, and every
// frame is a photo). A photo is a frame like any other: ahead of the light it
// is its outline only (found in the picture itself: where its light changes
// most), under the light it is in full colour, drawing slowly nearer with a
// soft light in it, and once passed it is sepia.
//
// THE ENDING. The page says how far into its last half minute the song is
// (0..1, the same read as Above the Storms' ending). Through it every frame
// comes up in colour, one after another, outward from where the light stood
// when the ending began, and the eye draws back until the whole film is in
// view: on the last note all of it is lit. With Reduce Motion the frames
// light the same way and the eye stays where it is.
//
// THE EYE stands in front of the film, at a place on the strip that follows
// the light's, so the light's frame is always near and facing us and the
// strip runs away into the dark on both sides. At the strip's end the light
// goes out, the picture dips to dark, and it comes up again at the beginning.
//
// STARDUST ✨ (a switch, on at first: o.dust). The strip is drawn as sparkle
// dots tracing its lines: the film's two edges, each sprocket hole, each
// picture's border. The dark film under them is nearly clear; the pictures are
// as they were, sharp inside their frames. Behind it all a faint purple haze
// and more tiny stars fill the sky (an upright phone's tall view too).
//   the dots    twinkle softly, each on its own slow wave; a few four-pointed
//               glints stand along the lines, breathing
//   the bass    the dots shimmer brighter with the light's glow
//   the voice   a glint pops along the edge as a note is sung
//   the ending  the dots drift apart like dust and gather back into the
//               strip, before the last note's wave (the pictures stay)
//   the pace    when frames run long the dots are thinned first (DUST.DIAL)
// Nothing in it turns brighter or dimmer more than three times a second. With
// Reduce Motion the sparkle is still: no twinkle, no pop, no drift.
//
// GLOW TRAIL 🌠 (a switch, on at first: o.trail). The light leaves a soft
// glow behind it on the strip and round the cards it has passed, fading out
// over about two and a half cards: warm at the light, cooling into the old
// film's sepia. It lies behind the film (a short ribbon on the same curve, so
// it bends with the dance), and the cards are drawn over it: it shows round
// them, through the film and its sprocket holes, never over a picture.
//   sparkles    a few, slow: born just behind the light in the film's
//               margins, drifting off its edge and fading (TRAIL.SPARKS)
//   the bass    the trail lasts a little longer (eased: it never jumps)
//   the beat    one soft pulse, never more than three times a second
// With Reduce Motion it is still: the glow alone, no pulse, no sparkles.
//
// HOW IT IS DRAWN. three.js (the copy in vendor/, no outside address), in a
// WebGL picture of its own that the page lays into its frame. The strip is one
// ribbon along a curve (dark celluloid, sprocket holes you can see the stars
// through), placed by its vertex shader on the curve the dance has made for
// this moment; each frame is a small bent patch of it with two small pictures:
// its scene, painted on a 2D canvas (only the light's own frame is painted
// again each time; every other is painted once and kept), and its outline,
// painted once. A
// frame's look (outline, sepia or colour) is mixed in its shader from how far
// along the strip the light is. The light itself is a soft warm sprite behind
// the film, so it shows round the frame and through the sprocket holes.
// Under the light a frame's colours are a little richer than its paint, and
// its own lights bloom with the glow (VIVID, SHINE).
//
// This file is only read when the style is first chosen (sound_studio.html,
// "Now Light"), after vendor/three-r128.min.js. The part that needs neither a
// browser nor three.js (the light's travel, its limits, a frame's look, which
// frames are photos, a photo's outline, the ending's order, each card's story,
// Silk Water, the strip's dance) is checked by: node tools/now_light_check.js
(function(root){
'use strict';
// Where this file was read from: the picture cards' pack is beside it.
const ASKED = (function(){ try{ const sc = root.document && root.document.currentScript; return (sc && sc.src) || ''; }catch(e){ return ''; } })();

// ← the numbers to turn
const NOWLIGHT = {
  FRAMES: 21,            // frames on the strip (with more cards than that, each song is dealt this many of them, and the rest come round in the next songs: createDealer)
  // the light's pace
  BEATS: 8,              // ← beats of the song the light spends on one frame (4: twice as fast)
  BPM_RANGE: [40, 200],  // a tempo outside this is not believed
  NO_TEMPO_S: 7.5,       // seconds a frame while a song plays and no tempo is read yet
  REST_S: 14,            // ...and with nothing playing: a slow drift
  PACE_TAU: 3,           // seconds for a change of pace to ease in
  DWELL: 0.55,           // how much the light lingers on each frame before moving on (0: an even glide)
  REDUCE_PACE: 0.4,      // Reduce Motion: this share of the pace, and no lingering
  // one journey a song: with a song of a known length the light crosses the film once, first frame to last, and never goes back
  JOURNEY: {
    FASTEST_S: [4, 8],   // ← it never spends less than this long on a frame (the second: with Reduce Motion); a song too short for the whole film begins part of the way along it
    LAST_S: 8,           // a song with no ending of its own: the light is on the last frame this long before the last note
    LEAP: 1.2,           // the song's place is this many frames from the light's (you skipped): the light goes out, and comes up where the song is
    OUT_S: 0.7, IN_S: 0.9,   // seconds for it to go out, and to come up
    NEW_S: 6,            // a skip back to within this long of the song's beginning is the song begun again: a new film
    FOLLOW_S: 0.6,       // how closely the light keeps to the song's place
    HOLD_E: 0.1,         // while the ending's film is still lit (this far into the ending, or more) the light does not leap: it waits for the film to go dark again
  },
  // which frames the light brings up
  LIT_CORE: 0.3,         // within this far of the light (in frames) a frame is fully in colour...
  REACH: 0.9,            // ...and by this far it is not lit at all
  BLOOM_REACH: 1.7,      // ← a big solo adds this much to the reach: the neighbours come up too
  MEMORY: 6,             // frames behind the light that stay sepia...
  FORGET: 4,             // ...and over this many more they fade back to the dark
  // the glow, with the bass
  GLOW_REST: 0.32,       // the light's glow with no bass
  GLOW_GAIN: 2.4,        // how much a swell of bass (against its own last few seconds) lifts it
  GLOW_KICK: 0.35,       // ...and what a kick adds
  GLOW_UP: 0.14, GLOW_DOWN: 0.55,   // seconds: how quickly it rises, and settles
  GLOW_REDUCE: 0.3,      // Reduce Motion: this share of the swell
  TURN_MS: 340,          // the glow may change direction only this often: under three times a second
  // the bloom, with a solo
  BLOOM_UP: 1.5, BLOOM_DOWN: 3.5,   // seconds to open, and to close
  // the old frames
  FLICKER: 0.09,         // how far their brightness dips (0: no flicker)
  FLICKER_MS: [380, 900],   // a new level this often, glided to: under three times a second
  GRAIN: 0.06,           // the grain's strength (0: none)
  GRAIN_MS: 420,         // a new grain pattern this often, cross-faded
  SEPIA: [1.0, 0.80, 0.56],   // the old frames' tone
  SEPIA_LEVEL: 0.88,     // ...and how bright they sit (the light's frame is 1)
  SCRATCH: 0.055,        // the old film's faint scratches (0: none)
  // the look
  LIGHT: [1.0, 0.66, 0.30],   // the light: warm orange
  LINE: [0.42, 0.56, 0.92],   // the outlines of the frames to come: soft blue
  LINE_LEVEL: 0.95,      // how bright those lines are at their fullest
  DRAW: [0.7, 2.8],      // ← they draw in as the light comes: all there this many frames ahead of it (the first), not begun this far ahead (the second)
  LINE_GHOST: 0.16,      // ...and before that they are only this faint
  DRAW_S: 0.5,           // seconds for a frame's drawing to follow (a skip does not make it jump)
  FADE_OUT_S: 2.4,       // ← a passed card's life lets go over about this long (it does not stop at once)
  // depth under the light: the picture draws a touch nearer, and its layers slide against each other (card units, of 400 across)
  DEPTH: { ZOOM: 0.035, BACK: 2, NEAR: 2.5, MOTES: 9, SWAY: 0.4, SWAY_S: 13, MOTE_LEVEL: 0.3 },
  // the light lands on a card: its lines draw themselves (traceAt, goldAt)
  ARRIVE: { AT: 0.2, DRAW_S: 2.4, BEATS: 3, DRAW: [1.6, 5], HOLD: 0.4, FADE_S: 1.4, SHARE: 0.45, WAIT_S: 1.2,   // ← begins when this much light is on the card; drawn in BEATS beats of the song (DRAW_S with no tempo), inside DRAW; held HOLD, gone FADE_S later; never more than SHARE of the card's time under the light; a sung line starting within WAIT_S is waited for
            LOUD: 0.52, CALM: [3, 5, 1], WARM: [0, 2, 4], GOLD: [0.42, 0.56], STYLES: 6,   // the song above LOUD (how big it is just now) draws in a WARM style, brighter; below, a CALM one
            BEAT_GAP: 0.4, BEAT_S: 0.25 },                                                 // the pen's tip glows on a beat: no more often than BEAT_GAP, dying away over BEAT_S
  // beats: a sparkle on one of the light's card's own small lights
  POP: { GAP_S: 0.55, LIFE_S: 1.8, SPOTS: 10 },
  // what a card may take from the song besides the glow (createMoments): the voice, the beats' rings, a big drop
  MOMENT: {
    VOICE_AVG_S: 6, VOICE_GAIN: 5, VOICE_MID: 0.35,   // the voice is read against its own last VOICE_AVG_S seconds, this many times over, about VOICE_MID
    VOICE_S: [0.35, 0.9],                             // ← seconds: how softly it comes up, and lets go (and it may turn only once in TURN_MS)
    RING_GAP_S: 1.2, RING_S: 3.4,                     // ← a beat's ring on the water: no sooner than this after the last one, and how long it spreads (so three at once at the most)
    DROP_S: 13,                                       // ← how long the lanterns a big drop lets go are rising (a drop within this of the last one is let pass)
  },
  LOOP_S: 8,             // seconds for what loops in the light's card to come round (slower as the card is less lit)
  // coming alive: the light's own card
  STORY: 1.24,           // ← a card's story runs while the light crosses this many frames, the card in the middle (at 62 BPM: about ten seconds)
  ALIVE_MIN: 0.004,      // a card less alive than this is not painted again: it holds still
  END_ALIVE: 0.5,        // the ending's frames are this much alive (what loops in them; their stories are not told again)
  PLUCK_S: [0.18, 0.8],  // a string the bass has plucked: seconds to take the light, and to let it go (it is at its brightest a third of a second after: no sooner than the glow itself may turn)
  QUIET_S: [1.5, 4],     // with no turn of the bass for this long, the strings play by themselves, softly
  VIVID: 0.3,            // ← under the light a painted frame's colours are this much richer than its paint (0: as painted)
  VIVID_PHOTO: 0.1,      // ...and a photo's, this much: faces stay faces
  SHINE: 0.24,           // under the light a frame's own lights bloom this much, more with the glow (0: not at all)
  SHINE_PHOTO: 0.1,      // ...and a photo's, this much: a bright sky stays a sky
  VIVID_PICTURE: 0.14, SHINE_PICTURE: 0.22,   // a picture card under the light: between the two (it is a painting already)
  CARD_IN_S: 0.7,        // a card whose picture has just arrived eases in over about this long
  // your own photos
  PHOTO_TIMES: 1,        // ← how many times a photo may be on one film (1: never twice; 3: a few photos take turns along it)...
  PHOTO_SHARE: 0.5,      // ...and together they take no more than this share of the frames, until there are more photos than that
  PHOTO_ZOOM: 0.06,      // how far a photo under the light draws nearer (0: it holds still); so does a card with no story of its own
  PHOTO_GLOW: 0.14,      // ...the soft light that comes up in its middle, more with the bass (0: none)
  PHOTO_SWEEP: 0.1,      // ...and the one that crosses it once each time round (0: none)
  PHOTO_EDGE: 256,       // its outline is found in a small copy this many pixels each way
  PHOTO_LINE: 0.055,     // ...and is this share of the picture: its strongest edges, drawn thin
  PHOTO_SOFT: 3,         // the small copy is softened this many times first, so specks (stars, grain) are not drawn: the shapes are
  PHOTO_W: 800,          // a photo is kept this wide (and 4:3)
  PHOTO_KEEP: 42,        // ← how many photos are kept (the latest): two films' worth, so each song's film can be of different ones
  STARS: 260,            // far stars behind the strip
  PIC: 512, PIC_SMALL: 256,   // a frame's picture, in pixels each way (the second on a small screen)
  SMALL_SIDE: 620,       // the screen's short side, in points, under which it is "small"
  MAX_DPR: 2,            // the scene is never drawn finer than this...
  PIXELS: 3.2e6, PIXELS_SMALL: 2.0e6,   // ...nor with more pixels than this
  // the camera
  FOV: 38,               // degrees, top to bottom, on a wide screen
  FOV_ACROSS_MIN: 36,    // an upright phone opens the view until it is this wide, in degrees
  // The eye goes along the strip with the light, slowly: it stands in front of
  // a place on the strip that follows the light's, a little behind it, and
  // never hurries. So the light is seen to move from frame to frame, and the
  // frame it is on is always near and facing us. At the strip's end the light
  // goes out, the picture dips to dark (END_DARK), and both are at the
  // strip's beginning when it comes up again.
  EYE_DIST: 12,          // how far in front of the film the eye stands
  EYE_DIST_TALL: 8.5,    // ...on a screen held upright (as tall as wide and more, all the way at twice as tall): nearer, so the cards are not small in its narrow view
  EYE_UP: 1.1,           // ...and how far above the strip's middle
  AIM_UP: 1.7,           // it looks this far above the strip, so the strip sits under the middle of the screen (where the words are)
  FOLLOW_TAU: 6,         // seconds for the eye to catch the light up
  FOLLOW_MAX: 1.2,       // ...and the most it travels, in frames a second
  END_DARK: 0.92,        // how dark the picture goes while the light is out at the strip's end (0: not at all)
  DRIFT: [0.35, 0.2], DRIFT_S: [46, 61],   // the eye's own slow drift: how far (along the strip, up), and how long each takes to come round
  // the ending (the song's last half minute; the page says how far into it the song is)
  END_FIRST: 0.03,       // the first frame begins to come up this far into the ending...
  END_RISE: 0.14,        // ...each takes this share of it to come up...
  END_BY: 0.85,          // ...and the last is up this far through it: what is left (four and a half seconds of thirty) is the last note's wave
  // the cards stay clear of the light: however loud the bass or big the solo, the light round the film keeps under a ceiling,
  // and an eye from Vision over the film (its sheen is light added to the bright shapes) eases off as the light grows
  CLEAR: { OVER: 0.07, EYE_FROM: 0.55, EYE_MIN: 0.3, EYE_IN_S: 0.3, EYE_HOLD_S: 1.5, EYE_OUT_S: 2.5 },   // ← the most a solo's bloom lays over the cards · the glow from which an eye's sheen eases · the least it eases to (at a full glow, or a full bloom) · how soon it answers a light that grows, how long it then holds, and how slowly all of it comes back (seconds: it goes with the light's strength, not with each kick of it)
  END_EYE: [0.05, 0.4],  // the ending's eye (the page lends its butterfly eye, Vision, to the ending): it begins to come this far into the ending, and is all there by this far (about a second and a half in, to twelve)
  END_WIDE: [0.04, 0.8], // the eye draws back between these, until the whole film is in view
  END_FIT: 0.86,         // ...filling this share of the screen
  END_DIST: [26, 84],    // the nearest and the farthest it stands for that
  END_AIM_UP: 0.085,     // it looks this far above the film (a share of its distance), so the film sits under the words
  END_FOG: [170, 240],   // the dark lifts: the film can be seen this far
  END_FILM: 0.7,         // how much of the light's warmth the whole strip takes at the end
  // the last note: with the whole film lit (END_BY), one wave of light runs along it from its first frame and reaches the light on the last note, where the light swells
  FINALE: {
    WIDTH: 2.2,          // how wide the wave is, in frames
    GLOW: 0.85,          // ← how much brighter the frames it passes are (as much as a strong beat's glow; 0: no wave)
    FILM: 0.5,           // ...and the film itself, under it
    TOP: 0.98,           // the wave is at the light this far through the ending: the last note (the page's reading of the ending trails the song by about this)
    CALM: 0.45,          // while the wave runs the frames do not take the beat's glow, but this steady one: each brightens once, as the wave passes
    SWELL: 0.9,          // ← how much larger the light grows as the wave reaches it (0: it does not)
    SWELL_S: 1.6,        // seconds for it to swell, and to settle after
  },
  END_PAINTS: 4,         // frames lit by the ending that are painted again each time (they take turns)
  FOG: [22, 40],         // the strip fades into the dark between these distances from the eye
  // The dance: the strip's own movement with the music (none with Reduce Motion)
  DANCE: {
    AMOUNT: 1,            // ← how much it dances (0: it holds its arc, as it did before it could move)
    SIZE: [0.5, 0.3, 0.2],   // its size while a song plays: this much always, this much more with a passage's bass, and this much with the song's size
    REST: 0.4,            // ...and with nothing playing
    AMOUNT_S: 1.5,        // seconds for its size to follow
    STILL_S: 0.6,         // ...and to settle into its arc when Reduce Motion is switched on
    TRAVEL: 0.5,          // ← the tempo: its waves come round once while the light crosses this many... 1/TRAVEL frames (0.5: once in sixteen beats)
    LEN: { WAVE: 9, DEPTH: 13, HELIX: 7, TWIST: 10 },   // how long each wave is, in frames
    LOUD: [0.47, 0.64],   // the song's size: under the first it is quiet (the arc), over the second it is loud (big curves)
    LOUD_HOLD_S: [1.5, 5],   // ...held this long before it counts: loud, and quiet again
    LOUD_TURN_S: 24,      // a loud part longer than this goes on to the next big curve
    LOUD_SHAPES: ['swave', 'helix', 'twist'],   // the big curves, in turn
    SOLO: [0.25, 0.5],    // a solo: the spiral from the second of these, until under the first
    SOLO_HOLD_S: 1,       // ...held this long before it counts
    STAY_S: [4, 6],       // a shape stays at least this long: before or after a solo's spiral, and otherwise
    MORPH_S: [2, 4],      // seconds one shape takes to become another
    SWAY: 2.5,            // ← how far the tail (the strip away from the light's card) swings: this many times the shapes' own sizes (the twist is not made bigger: no frame turns its edge to the eye)
    KICK: 0.15, KICK_IN_S: 0.4, KICK_BACK_S: 1.2,  // a bass hit swells the tail up to this much wider (about half of it shows: it is easing back as it rises), at its widest about this long after the hit, and back over about the second; it starts and stops gently, so the strip's two sides never jolt (at a quick tempo the swells run together into one slow breath)
    LOUD_WIDE: 0.3, LOUD_SLOW: 0.55, LOUD_S: 1.5,     // a loud part: the swing this much wider and this much slower, eased in and out over about this long
    CALM: 1, CALM_W: 2.4, STEADY: 1.8, CALM_S: 2.5,   // round the light's card the strip moves this much less: not at all within STEADY frames of the light (its card and its two neighbours, edge to edge), and it eases back over about CALM_W frames past that; it comes and goes (the light going out at the strip's end, coming up at its beginning) over about CALM_S
    SPIRAL_GROW: 7,       // the spiral is at its widest this many frames from the light
    ENDS: [0.3, 5],       // the strip's two ends do not dance: still within the first of these (in frames) of either end, the whole dance from the second on
    END: [0.02, 0.3],     // through this part of the ending it eases back into its arc
    EYE: 0.5, EYE_S: 2.5, // the eye goes with the strip's movement where it stands by this share, and this slowly
  },
  // The ghost side: apparitions just behind the film (a switch: the page says o.ghost; none without it)
  GHOST: {
    OPACITY: 0.5,         // ← how bright they are at the most (ghostly)
    GAP_S: [20, 40],      // one comes at a big moment of the song, no sooner than the first of these after the last began; with no big moment by the second, one comes anyway
    FIRST_S: 8,           // a new song's first: this far in, at the soonest
    END: [0.02, 0.15],    // none begins in the song's ending, and one that is there fades out through this part of it
    FADE_S: 0.8,          // the switch eases them out, and in, over about this long
    REST: 0.6, LEAN: 0.3, // where the strip lies as at rest this much of a ghost shows; all of it where the strip has turned this far (radians: about 17 degrees)
    REVEAL_S: 1,          // ...followed over about this long
    DIM_BEHIND: 0.62,     // where the sentinel or the boat is painted, this much of what is behind it is held back (the rest shows through)
    BEHIND: 0.18,         // how far behind the film they are (in the scene's units)
    LEFT: 2,              // when the eye goes back along the strip by more than this many frames (to its beginning, for the light's next pass), a ghost that is there is over
    POOL: 1600,           // puffs of smoke and specks of dust, at the most: one pool, used again
    DUST_S: [3, 5],       // a speck of dust fades out over this long
    DUST_GROW: 0.5,       // ...growing this much wider as it goes
    DRAG_S: 0.5,          // what it was moving with leaves it over about this long: then it only drifts
    STILL: { IN_S: 3, HOLD_S: 5, OUT_S: 4, SHARE: 0.5 },   // Reduce Motion: a ghost stands still, fades in, stays and fades out over these, with this share of its puffs
    TRAIN: {
      SIZE: 0.9,          // the engine's length, in film heights
      ACROSS: 0.43,       // its rails: this far up the film from its middle (0.5: its top edge), behind the sprocket holes
      RUN_S: 8.5,         // it crosses what of the strip is in view in about this long...
      SHORT_VIEW: 4.5, SHORT_CARS: 2,   // where fewer frames than this are in view (an upright phone), it is the engine and one car
      PACE: [0.45, 1.1],  // ...but no slower and no faster than these (frames a second)
      TO: 0.8,            // it breaks up this far from the eye's place toward the right edge of the view
      IN_S: 1,            // it fades in over this long, already running
      BREAK_S: 0.9,       // it breaks up from its front back, over this long
      CARRY: 0.35,        // its dust keeps this share of its speed, for a moment
      RISE: 0.14,         // ...and then drifts up this fast (units a second)
      GOLD: 0.35,         // how gold its dust turns (0: pale as its smoke)
      PUFFS: 0.9, PUFF_SIZE: [0.15, 0.22], PUFF_LIGHT: [0.07, 0.11],   // the smoke inside it: this many puffs for each one of a part's count (GHOST_TRAIN), each this large (of the engine's length) and this bright, laid evenly over the part
      EDGE_STEP: 0.03, EDGE_SIZE: 0.078, EDGE_LIGHT: 0.08,   // ...and small beads of smoke this far apart along its edges, so the painted edge stays smoky
      BODY: 0.95,         // ← how bright its painted engine and cars are (a soft glowing edge, thin mist inside)
      SPIN: 0.45,         // its wheels turn this many times a second: six spokes, so under three go by a second
      CRANK: 0.04,        // the rod on its driving wheels goes round this far (the engine's length)
      PLUME: { EVERY: 0.24, LIFE: 3.6, SIZE: [0.11, 0.23], BASS: 0.6, BASS_AT: [0.15, 0.7] },   // ← thick smoke from the chimney: a puff this often, each this long, from this large growing by this much; a full bass makes a new puff this much bigger
      STEAM: { COUNT: 8, SPEED: 0.32, LIGHT: 0.34 },   // wisps that drift back through the cars: this many, this fast (engine lengths a second), this bright
      WINDOW: { LIGHT: 0.95, WANDER: 0.06, DIP: 0.32, DIP_S: 0.5, GAP_S: 0.9 },   // ← its windows' light: it wanders a little, and on a beat dips this far for this long, never sooner than GAP_S after the last (under three turns a second)
      WHEELS: 0.9, RAILS: 0.8,   // how bright its wheels and its rails are
      BEAM: 0.5,                 // ...and its lamp's beam
      BEAM_OUT_S: 0.35,          // as it breaks up its beam goes out over this long
      RAIL_PAST: 1, RAIL_AHEAD: 1.5, RAIL_SEGS: 10,   // its rails are lit this far behind it and ahead of it (frames), drawn in this many pieces
      BEND_SEGS: 8,                                   // it bends as the strip does: this many pieces, tail to nose
      SHORT_RUN: 0.5,                                 // near the strip's beginning it cannot come in from out of view: it still runs this share of its usual way (as far as the view lets it), and slower
      // The star train: it leaves a slow ribbon of coloured smoke on the strip behind it (rose, violet, blue, teal: the colour
      // moves slowly through them, so the ribbon is in long bands), and stardust off its wheels along the rails.
      COLOURS: { RATE: 60, LIFE: [5.5, 7], SIZE: [0.2, 0.34], LIGHT: 0.24, RISE: [0.02, 0.06], SPREAD: 0.09, HUE_S: 6, PALE: 0.5 },   // ← puffs a second from its chimney (each this long, this large of its length, this bright, rising this fast); its colour goes round once in HUE_S; PALE: how much of its old white plume is left
      STARDUST: { RATE: 36, LIFE: [2.5, 3.5], SIZE: [0.026, 0.045], LIGHT: 1.3, RISE: [0.008, 0.03] },   // ← specks a second off its wheels, left on the rails
    },
    RIDER: {              // the sentinel on his horse: smoke round a moving frame (riderPose), sharp light only at its hooves
      SIZE: 0.46,         // one of his own units (about his horse's height at the withers), in film heights
      ACROSS: 0.46,       // where his hooves fall: this far up the film from its middle, just behind its top edge
      BACK: 0.45,         // ...and this much farther behind it than the train (the scene's units): he is long, and the strip bends
      STRIDE: 0.95,       // ← one stride of the gallop carries him this far (frames), so his hooves do not slide...
      STRIDE_S: [0.85, 1.4],   // ...and takes no less than the first of these, no more than the second
      RUN_S: 7, PACE: [0.7, 1.15], FLOOR: 0.7,   // as the train's, but he is never made to dawdle (FLOOR: frames a second, at the least)
      TO: 0.8, IN_S: 1.2, BREAK_S: 1.2,
      SHORT: { SIZE: 0.8, PACE: 0.36, TO: 0.9 },   // where the view is short (an upright phone) he is smaller and slower, so he is not gone in a moment
      CARRY: 0.25, RISE: 0.12, GOLD: 0.35,
      LIGHT: 0.95,        // ← how bright the smoke round him is, against RIDER_BONES...
      WISP: 0.3,          // ...and how much of that shows while he is whole (he is painted: horse, cape and man)
      BODY: 1,            // how bright the painting of him is
      HOOF: 30, TRAIL_S: 1.6,    // burning hoofprints a second, left where its lowest hoof is, each burning out in about this long
      ROAD: { AT: 1, IN: 1.5, HOLD: 4.5, OUT: 2.5, LIGHT: 1.7, BOX: [-11, 6, -2.4, 0.4] },   // ← for a moment the tape under it becomes its road: red nebula and
      // embers, its own glowing hoofprints cooling behind it. From this long after it comes, over this long, held this long, fading this long; this bright; where (its units)
      FOAL: { SIZE: 0.56, AT: [0.38, -0.04], STRIDE: 1.3 },   // ← its foal, of the same red glass, running beside it: this big (of it), where (its units), strides a second
      // The flame horse: no rider now. A shadow of a horse (its body dark, an ember edge), a mane of fire, and a long tail of fire
      // that it leaves on the strip behind it: puffs of fire off its tail's tip, flame orange as they are born, burning red and on into rose smoke.
      FIRE: {
        RATE: 64,          // ← puffs of fire a second, streaming off the tip of its tail
        LIFE: [2.6, 3.6],  // ...each burning out over this long (so the tail is a few frames long)
        SIZE: [0.24, 0.36], // ...this large as it is born (of the horse's height), growing as dust does
        LIGHT: 0.6,        // ← how bright
        DRIFT: [0.025, 0.06], // it rises this fast as it cools (units a second): slowly, so it streams back along the strip
        BASS: 0.45, BASS_AT: [0.15, 0.7],   // a full bass: born this much bigger
        HOT: 1.3, COOL: 2.9,   // its colour: born flame orange (1: gold), burnt to rose smoke (2: red, 3: deep rose) (see GHOST_FS)
        BODY: 1.7,         // the wisps round its body: ember red...
        EMBERS: 2.6,       // ...and what it breaks into at the end: embers going to rose smoke
        FLARE: 95, FLARE_LIFE: [0.8, 1.2], FLARE_SIZE: [0.15, 0.24], FLARE_LIGHT: 1.3, FLARE_RISE: [0.16, 0.3], FLARE_TO: 2.1,   // ← flames a second peeling off its body as it runs (each this long, this big, this bright, rising this fast), left behind it
      },
    },
    BOAT: {               // the ghost ship (a pirate galleon, in teal ghost glass): rare, it sails along the strip as if on water
      FIRST_S: 30, GAP_S: 75, PATIENCE_S: 25,   // ← rare: the first this far into a song, then this long after the one before; it waits this long at the most for a quiet part
      SIZE: 1.02,         // the side of the square it is painted in, in film heights (the boat fills about three quarters of it)
      ACROSS: 0.47,       // its waterline: this far up the film from its middle, just behind its top edge
      BACK: 0.45,         // ...and this much farther behind it than the train (the scene's units)
      RUN_S: 10, PACE: [0.45, 0.75], FLOOR: 0.4, TO: 0.75,   // as the train's, but it is in no hurry
      SHORT: { SIZE: 0.85, PACE: 0.3, TO: 0.85 },   // where the view is short (an upright phone) it is smaller and slower
      IN_S: 1.6, BREAK_S: 1.6,
      CARRY: 0.2, RISE: 0.1, GOLD: 0.3,
      BODY: 0.95,         // how bright the painting of it is
      SPRAY: 70,          // specks it breaks into
      WAKE: 5,            // ...and this many a second off its stern as it sails
      // The lantern boat: as it sails it lets little lanterns go, which rise slowly into the sky behind it, and leaves a moonlit wake.
      LANTERNS: { RATE: 1.4, LIFE: [6, 8], SIZE: 0.1, LIGHT: 4, HALO: 0.3, HALO_LIGHT: 0.55, RISE: [0.045, 0.08], SWAY: 0.02 },   // ← lanterns a second; each this long, this large (of its size), its warm halo this large and bright, rising this fast
      GLINTS: { RATE: 40, LIFE: [3, 4], SIZE: [0.03, 0.05], LIGHT: 0.8 },   // ← specks of moonlight a second on its wake, along the waterline
    },
    WHALE: {              // the sky whale: it takes turns with the sailboat (whale first), and is in less of a hurry still
      SIZE: 1.55,         // its length, in film heights
      ACROSS: 0.36,       // its belly: this far up the film from its middle (it swims just over the film's top edge)
      BACK: 0.55,         // ...and this much farther behind it than the train
      RUN_S: 12, PACE: [0.38, 0.6], FLOOR: 0.38, TO: 0.75,
      SHORT: { SIZE: 1.05, PACE: 0.26, TO: 0.85 },   // an upright phone: smaller and slower
      IN_S: 2, BREAK_S: 2.2,
      CARRY: 0.15, RISE: 0.08, GOLD: 0.15,
      BODY: 0.95,         // how bright the painting of it is
      SPRAY: 110,         // specks it breaks into
      GLASS_LIGHT: 1.6,   // ← she is glass, lit from within: this much brighter than the other ghosts
      CALF: { SIZE: 0.4, AT: [0.33, 0.36], STROKE: 1.35 },   // ← her grandchild: this big (of her), swimming close over her back just behind her fin (in her picture), its flukes beating this much quicker than hers
      // For a moment the strip under her turns into the sea of a little planet: real swells rolling under her (the far ones higher
      // and darker), foam on the near crests, glints; its tops mirror the Nebula, its depths open into space and stars (SEA_FS);
      // her reflection wavering in it, the big moon's path of light across it. It blooms in, stays and fades (no flash).
      // FLOAT: the cards ride its swells this far (in her lengths); SONG: the swells grow this much in the song's louder parts,
      // eased over SONG_S seconds (a passage, never a beat); MOON_PATH: how bright the moon's path on the water is.
      UNDER: { BUBBLES: 110, SMALL: 70, SIZE: [4, 34], RISE: [0.04, 0.1], LIGHT: 0.75, TINT: 0.42, MIRROR: 0.22, MIRROR_LIGHT: 0.7, GOLD: 0.45, MOONS: [[-0.62, 0.42, 64], [0.7, 0.55, 44]], MOON_RISE: 0.012 },   // ← with the ocean, the whole screen goes under water as your ocean world: this many bubbles (SMALL on a phone), this big (pixels), rising this fast (screens a second), this bright; and the sky deepened to purple this much. Each bubble, pink or gold (this many gold), mirrors a slice of the Nebula (this much of the screen across, this bright) and a few stars: ocean and space at once. MOONS: bubbles holding a moon (where, how big), rising this slowly
      SEA: { AT: 2.5, IN: 1.5, HOLD: 4.5, OUT: 2.5, LIGHT: 1.7, BOX: [-2.4, 1.9, -1.7, 0.3], FLOAT: 0.035, SONG: 1, SONG_S: 1.5, MOON_PATH: 1 },   // ← seconds after she comes, over how long, how bright; BOX: its place in her units (across, then up from just under her belly)
      SWIM: 0.9,          // its flukes sweep and its fin rolls: radians a second (about one stroke in seven seconds)
      // The water whale: made of water (light rippling slowly inside it), and it leaves the sea behind it on the strip:
      // ocean waves (rows of puffs along swells that keep their place as it swims on), bubbles rising, a breathing spout, drips
      WATER: {
        WAVES: 3, WAVE_RATE: 56,    // ← rows of waves, and puffs a second in each
        WAVE_LEN: 0.42, WAVE_AMP: 0.045, WAVE_GAP: 0.065, WAVE_Y: 0.07,   // ...a swell this long (in its lengths along the strip), this high, the rows this far apart (of its length)
        WAVE_SIZE: [0.035, 0.05], WAVE_LIGHT: 0.6, WAVE_LIFE: [3.4, 4.4],   // ...each puff: this big, this bright, gone in this long
        FOAM: 0.75,                 // ...the top row is foam: paler, brighter on the crests
        BUBBLES: 7, BUBBLE_SIZE: [0.03, 0.055], BUBBLE_RISE: [0.06, 0.11], BUBBLE_LIFE: [3, 4.2],   // ← bubbles a second, left behind it, rising slowly
        SPOUT: 30, SPOUT_RISE: [0.26, 0.4], SPOUT_LIFE: [1.3, 1.8], SPOUT_BREATH: 0.6,   // a fan of mist from its blowhole, breathing (radians a second)
        DRIPS: 10,                  // drops a second, falling from its belly and fin
        AQUA: -0.03, DEEP: -1.4,    // its colour (see GHOST_FS: below 0 is water): born aqua, fading to deep sea blue
      },
    },
  },
  // Silk Water (a switch: the page says o.silk; off without it)
  SILK: {
    FADE_S: 1.2,          // the switch eases the water in, and out, over about this long
    FLOW: 1,              // ← how fast it flows (2: twice as fast)
    HZ: [0.050, 0.036, 0.043, 0.029],   // its four slow waves: times round in a second (20 to 35 seconds each)
    BODY: 0.42,           // how much of the picture's colour the water takes for its dark teal (0: none)
    SHEEN: 0.18,          // its gloss: the bright side of each fold...
    SHADE: 0.32,          // ...and the dark side
    WARP: 0.0022,         // how far a fold bends the picture under it (about 1% of the picture at most)
    SWELL: 0.5,           // ← the bass: the ripples are this much bigger at its fullest
    SWELL_BASS: [0.1, 0.6],   // ...from no swell at this much bass to all of it at this much
    SWELL_S: [1.0, 1.2],  // the bass is smoothed over this long, twice: the swell follows a passage, never a beat
    SWELL_SLACK: 0.04,    // ...and it moves only once the smoothed bass has left it by this much
    PAST: 0.3,            // a passed card keeps this much of it: still, in sepia
    BEAM: 0.26,           // the light's card: a gold beam from above...
    SQUIG: 0.5,           // ...its reflection on the water, in short gold squiggles...
    DUST: 0.5,            // ...and a few gold specks, adrift
    END_GOLD: 0.45,       // the ending's frames have this much of the gold
  },
  // The song's words on the film (a switch: the page says o.words; see wordsAt below for what it hands over)
  WORDS: {
    KEEP: 2,              // a frame keeps its last this many lines (an older one fades away as a new one is written)
    IN_S: 0.45,           // each word comes in over about this long, as it is written...
    RISE: 3,              // ...settling this far down into its place (in the card's 400 x 300; none with Reduce Motion)
    OUT_S: 0.9,           // a line that makes room fades away over about this long
    SIZE: 25, MIN: 15,    // its letters: this tall, made smaller (down to MIN) before a long line is broken in two
    WIDE: 360,            // the widest a row may be (of the card's 400)
    ROW: 1.22,            // a row's height, in letters
    INK: [255, 246, 228], // warm white: under the light as written; once passed it goes sepia with the picture
    OLD: 0.62,            // an older line is this bright
    BAND: 0.55,           // the soft dark under the words, at its darkest (so they read over a bright picture)
    FONT: 'italic 500 {px}px "Iowan Old Style", Georgia, "Times New Roman", serif',
  },
  // Glow Trail 🌠 (a switch, on at first: the page says o.trail; without it nothing of it is drawn, to the pixel)
  TRAIL: {
    FADE_S: 0.8,          // the switch eases it in, and out, over about this long
    LEN: 3.0,             // ← the glow the light leaves behind it fades out over this many frames (it reads over about two and a half)...
    BASS_LEN: 0.8,        // ...and the bass makes it last this many frames longer (the light's glow, eased: no jump)
    LEN_S: 1.6,           // seconds for its length to follow the bass
    LEVEL: 0.30,          // ← how bright it is just behind the light (it is added behind the film: the cards are drawn over it, never under)
    HALF: 0.66,           // how far across it reaches, of the film's height (0.5: the film's edge): a soft halo just past the edges
    HEAD: [1.0, 0.68, 0.34],    // warm at the head (the light's orange)...
    TAIL: [0.62, 0.48, 0.34],   // ...cooling into the old film's sepia as it fades
    PULSE: 0.32, PULSE_S: 0.6, PULSE_GAP_S: 0.34,   // a beat: this much brighter, settling over PULSE_S; never twice in PULSE_GAP_S (under three times a second)
    SPARKS: 10, SPARKS_SMALL: 6,   // ← sparkle dust in the trail: this many at most (a small screen: the second)
    SPARK_LIFE_S: [3.2, 5.0],      // each lives this long, drifting slowly off the strip's edge
    SPARK_SIZE: 0.07,     // its width, in the scene's units
    SPARK_LEVEL: 0.55,    // how bright
    SPARK_ACROSS: [0.40, 0.60],    // where across it is born: in the film's margins (the pictures are within 0.37): never on a picture
  },
  // Lyric stars 🏮 (a switch, on at first: the page says o.stars; without it nothing of it is made or drawn, to the pixel)
  LYRIC: {
    FADE_S: 1.0,          // the switch eases it in, and out; a new song's sky changes over about this long too
    MOST: 80,             // ← one star a sung line, up to this many (a longer song: its lines share them evenly)
    // where they are: in the sky above the strip, spread out, the same places for the same song
    BOX: [0.09, 0.07, 0.91, 0.39],        // ← on a wide screen: left, top, right, bottom (shares of the screen, from its top left)...
    BOX_TALL: [0.08, 0.05, 0.92, 0.42],   // ...and on an upright phone
    ASPECT: [4.0, 1.05],  // how wide that box is for how tall, wide and upright: the stars are spread for it
    CORE: [0.585, 0.41, 0.2], CORE_TALL: [0.64, 0.4, 0.16],   // the nebula's light show, in that box (across, down, how far round it, in box heights): no star there
    TRIES: 24,            // each star is put the farthest from the others of this many places tried
    SLIDE: 0.05, EDGE: 0.04,   // they slide with the nebula's core, never more than this much of the screen, and never nearer its sides than this
    BAND_GAP: 0.03, SQUASH: 0.5,   // the page's own words: the box ends this far above them, and is never squashed under this share of its height (a star still among them is out)
    STRIP: [1.15, 1.9],   // nor by the film: a star this near the strip's middle is out, all there by this far (in half heights of the film on the screen)
    // a star
    PX: [18, 27], PX_SMALL: [16, 23],   // how wide, in points (most of that is its soft halo and its four fine points)
    LEVEL: 0.85,          // ← how bright one sits
    BREATH: 0.2, BREATH_HZ: [0.05, 0.13],   // each breathes: this much dimmer and back, this many times a second (none with Reduce Motion)
    IN_S: 1.1, OUT_S: 1.4,   // one comes up, and goes, over about this long
    COL: [1.0, 0.9, 0.72],   // warm cream (the nebula's own stars are pink and pale blue)
    // a lantern: it lifts off the lit card as a sung line ends, drifts up and fades into its star
    FLY_S: [7, 12], SPEED: 0.075,   // ← how long one takes from the card to its star: as long as keeps it this slow (screen heights a second, on the whole), within these
    AIR: 3, AIR_SMALL: 2, // ← how many may be in the air at once (a line that ends with that many up: its star comes up without one)
    LANTERN_PX: 30, LANTERN_PX_SMALL: 26,   // how wide at lift-off, in points (its paper body is about a third of that; the rest is its glow)
    LANTERN_END: 0.4,     // ...and this share of it as it arrives
    LANTERN_FAR: 0.6,     // with the whole film in view (the ending) it is this share of its size: the cards are small there
    LANTERN_LEVEL: 0.8,   // ← how bright
    BASS: 0.35,           // ← the bass: this much more glow at its fullest (eased: a passage, never a beat)
    LIFT_S: 0.8,          // it comes up over about this long at lift-off...
    ARRIVE: 0.68,         // ...and from this far along its way it fades as its star comes up
    FROM: 0.43,           // it lifts from here across the film (0.5: the film's top edge; the pictures are within 0.37): from behind the film's margin, never over a picture
    SWAY: 0.012, SWAY_TURNS: 1.6,   // it sways this far side to side (of the screen's height), this many times on its way
    WORDS: 0.75,          // behind the page's own words it is this much dimmer
    HEAD: [1.0, 0.62, 0.3],   // the light's own orange
    // the constellation: at the song's end faint lines join the stars, glow, and stay dim
    LINK_S: 6,            // ← the lines draw in over this many seconds, each star to the nearest one already joined...
    GLOW_S: 4,            // ← ...and are all there this long before the last note: they glow till then (so it is seen before the page's postcard comes up)...
    SETTLE_S: 3,          // ...then settle over this long...
    DIM: 0.25,            // ← ...to this much, and stay
    LINE_LEVEL: 0.5,      // how bright a line is at its fullest
    LINE_PX: 1.5, LINE_GAP: [5, 11],   // half its width, in points (soft-edged) · it stops short of a star: nothing within the first, all there by the second (points)
    STAR_GLOW: 0.5,       // the stars are this much brighter while the lines glow
    EYE: 0.7,             // through the butterfly's eye: this much of all of it
  },
  // Stardust (a switch: the page says o.dust; without it the strip is drawn as it was, to the pixel)
  DUST: {
    FADE_S: 0.9,          // the switch eases it in, and out, over about this long
    STEP: 0.036,          // ← a dot every this far along a line, in frames (smaller: more dots)
    HOLE: 10,             // dots round each sprocket hole
    LOOSE: 0.14,          // this share more, a little off the lines: loose dust (never inside a picture)
    SMALL: 0.62,          // a small screen draws this share of them
    SIZE: [0.034, 0.1],   // a dot's whole width, soft halo and all, in the scene's units: most are near the first
    MIN_PT: 1.7,          // ...and it is never drawn narrower than this many points: fainter instead
    LEVEL: 0.95,          // ← how bright the dots are
    FILM: 0.3,            // how much of the dark film stays under them (1: all of it; 0: the dots alone)
    TWINKLE: 0.5,         // how far a dot dims as it twinkles (0: steady)
    TWINKLE_HZ: [0.1, 0.4],   // ...each on its own slow wave: times round in a second
    // the bass: the dots shimmer brighter with the light's glow
    SHIMMER: 1.3,         // ← this much brighter at the glow's fullest (0: not at all)
    SHIMMER_SHARE: 0.45,  // ...this share of the dots: those do not twinkle. A dot does one or the other, never both (the two together would flicker)
    SHIMMER_UP: 0.16, SHIMMER_DOWN: 0.6,   // seconds: how quickly it rises, and settles
    SHIMMER_TURN_MS: 520, // it may change direction only this often: twice a second at the most
    // the glints: a few four-pointed stars along the lines
    GLINTS: 3,            // to a frame
    GLINT_SIZE: 0.5,      // how wide one is at its brightest, in the scene's units
    GLINT_REST: [0.06, 0.34],   // how bright one is by itself (most are near the first), breathing slowly...
    GLINT_HZ: [0.07, 0.16],     // ...this many times round in a second
    // the voice: a glint pops along the edge as a note is sung
    POP: { RISE: 1.1, FLOOR: 0.03, AVG_S: 0.9, GAP_MS: 430, IN_S: 0.22, OUT_S: 1.15, LEVEL: 0.95 },   // the voice over this many times its own last second (and over FLOOR) · no sooner than GAP_MS after the last · a pop comes up and fades over these
    // the sky behind: a faint purple haze, and more tiny stars
    HAZE: 0.26,           // ← how bright the haze is (0: none)
    HAZE_END: 0.5,        // ...and through the ending it gives way by this much: the butterfly's eye makes every colour richer, and the lit film is the picture then
    STARS: 340,           // tiny stars more, spread higher and lower than the far stars are (an upright phone's tall view)
    // the song's end: the dots drift apart like dust, and gather back into the strip, before the last note's wave
    DRIFT: { AT: [0.62, 0.66], OUT_S: 2.8, HOLD_S: 0.5, IN_S: 3.0, BACK_S: 1.0, FAR: 2.4, SWIRL: 0.3, DIM: 0.4 },   // it begins as the ending passes AT (a share of it; a skip to later than that: none) · seconds apart, held, and gathering · seconds to gather if the song is skipped back · how far a dot goes (the scene's units), how far it wanders there, and how much it dims
    // the pace guard: when frames run long the dots are thinned first, before the page makes the picture smaller
    DIAL: { SHARES: [1, 0.7, 0.5, 0.35], SLOW: 1.14, CLEAN: 1.045, DOWN_S: 1, UP_S: 10, EASE_S: 0.8 },   // the share of the dots drawn, step by step · a frame's gap over SLOW times the screen's own for DOWN_S: a step down; under CLEAN for UP_S: a step up (a step up that does not hold waits twice as long)
  },
  // Nebula 🌌 (a switch: the page says o.neb, and which look in o.nebLook; without it the sky is as it was, to the pixel)
  NEB: {
    FADE_S: 1.4,          // the switch eases it in, and out, over about this long
    LEVEL: 0.8,           // ← how bright it is
    EYE: 0.5,             // ← ...and this much of that through the butterfly's eye (o.eye): that eye makes every colour richer
    EYE_S: 0.8,           // (eased over about this long)
    END: 0.75,            // ...and through the ending, when the lit film is the picture
    // where it is: all of it in the empty sky above the strip, dark by the cards and the words
    DARK: 0.13,           // ← how much of it is left by the strip (0: none)
    BELOW: 0.3,           // ...and under the strip, at the most
    ROSE_DARK: 0.065,     // ← Rose, the larger nebula: less of it by the strip, so the strip stays as dark as before
    NEAR: [1.1, 2.2],     // it stays that dark to this far above the strip's middle, and is all there by this far (in half heights of the film on the screen)...
    RISE: 0.12, FALL: 0.2,   // ...and this much of the screen's height farther (above · below)
    WIDE: 0.5,            // the ending, the whole film in view: this much of it everywhere
    WORDS: 0.6,           // ← where the page's own words are (o.band), this much of it is taken away again...
    WORDS_SOFT: 0.1,      // ...fading out over this much of the screen's height above and below them
    // its clouds: three depths, far, middle and near
    SCALE: 2.6,           // how much cloud a screen's height shows (more: smaller clouds)
    TALL: 1.9,            // ...and an upright phone this many times more, so its narrow view is not one cloud
    FREQ: [0.7, 1.5, 3.1],       // how fine each depth's cloud is: far, middle, near
    DEPTH: [0.2, 0.5, 0.9],      // ← how far each depth slides across the screen as the eye turns and travels, as a share of what the stars do (parallax)
    TURN: 3.9, TRAVEL: 0.02,     // ...the stars' own: this far for a radian the eye turns (in SCALE's units) · and this far for a frame it travels
    DRIFT: [0.003, 0.0065, 0.012],   // ← each depth's own slow drift across the screen, a second (in SCALE's units: the near one is under half a hundredth of the screen's height)
    LANES: 0.6,           // how dark the dust lanes are (0: none)
    // the bass: a glow that swells, softly
    SWELL: 0.24,          // ← this much brighter at the bass's fullest (Rose: SWELL_ROSE)...
    SWELL_ROSE: 0.12,     // ...Rose's clouds, less: there the bass is the core's breath (CORE_BREATH, CORE_LIFT)
    CORE: 1.3,            // ...and the thick of the cloud glows this much more (Violet)
    SWELL_UP: 0.55, SWELL_DOWN: 1.9,   // seconds: how slowly it rises, and settles (a passage, never a beat)
    // the lit card: its colour leans the clouds a little (warm on a red card, cool on a blue one)
    TINT: 0.45,           // ← how far, at the most (0: not at all)
    TINT_S: 2.6,          // eased over about this long
    PROBE_S: 1.5,         // the card under the light is looked at this often
    // its looks. Each is three colours (the cloud's dark, its body, its light), and where a warm and a cool card lean them
    LOOKS: {
      rose:   { BASE: [[0.012, 0.008, 0.045], [0.40, 0.15, 0.82], [1.00, 0.16, 0.36]],      // a hot rose core, violet edges (and ROSE_TEAL's faint wisps): night, violet, rose
                WARM: [[0.020, 0.008, 0.042], [0.50, 0.15, 0.74], [1.00, 0.20, 0.30]],      // ...leaning warm: a redder violet, a warmer rose
                COOL: [[0.008, 0.012, 0.055], [0.32, 0.17, 0.88], [0.94, 0.18, 0.50]] },    // ...leaning cool: a bluer violet, the rose toward orchid
      violet: { BASE: [[0.16, 0.05, 0.42], [0.34, 0.12, 0.78], [0.05, 0.66, 0.64]],          // deep violet, teal edges: deep, violet, teal
                WARM: [[0.30, 0.05, 0.36], [0.60, 0.13, 0.62], [0.36, 0.42, 0.74]],          // ...leaning warm: plum, rose-violet, and a dusk blue at the edges
                COOL: [[0.08, 0.06, 0.46], [0.20, 0.16, 0.86], [0.03, 0.64, 0.80]] },        // ...leaning cool: blue-violet, and a bluer teal
    },
    LOOK: 'rose',         // ← the look it has unless the page names another (o.nebLook)
    LOOK_S: 1.6,          // one look turns into the other over about this long
    // rose: three sheets, one to a depth: a dim violet veil far off, the violet body turning rose near the core, faint teal wisps near
    VEIL: 0.16,           // ← how bright the far veil is (a little more near the core)
    BODY: [0.30, 0.38],   // ← the body: how bright, and how much more near the core
    RIM: 0.14,            // the body's thin edges: a little light of their own (the beat's flicker is here)
    ROSE_TEAL: [0.10, 0.66, 0.66], WISPS: 0.3,   // ← the near wisps' teal, and how bright (faint: away from the core, and where the body is thin)
    // rose: its core, big and bold: a hot magenta middle, red round it, then the rose light; soft-rolled, never clipped flat
    CORE_AT: [0.57, 0.8], // ← where it is on the screen: from the left, from the bottom
    CORE_R: [0.0079, 0.0495, 0.12, 0.92],     // how wide the hot middle is, its red glow, the bloom, and the halo the clouds turn rose in (squared, in screen heights)
    CORE_LIGHT: [4.6, 0.85, 0.22],          // ← how bright the hot middle, the glow and the bloom are (rolled off softly toward full, the hue kept)
    CORE_HOT: [1, 0.2, 0.62],             // the hot middle: magenta
    CORE_RED: [1, 0.05, 0.16],              // ...and its glow, red
    ROSE_LEVEL: 1.15,     // ← Rose is this much bolder than LEVEL
    CORE_BREATH: 0.3,     // ← the bass: the core grows this much wider (squared) at its fullest...
    CORE_LIFT: 0.45,      // ...and this much brighter
    // rose: dark dust wrapped round the core like a cocoon, its inner edges lit by it
    COCOON: [0.39, 0.54, 0.75, 0.99],      // where it is: from this far from the core it thickens, and thins out again by the last two (in the halo's units)
    COCOON_DARK: 0.9,    // ← how much it hides
    COCOON_RIM: 0.9,     // ← how bright its lit edges are
    DUST_STRIP: 0.6,      // ← the dust by the strip: the fade to dark there is ragged dust, not a smooth gradient
    // rose: light from the baby stars, beaming out through the gas in wide slow wings
    // Polish (Rose): each a strength, 0 for none.
    POL_RIM: 0.6,        // ← the gas's edges that face the core are lit by it, warm (the clouds look round, lit from inside)
    POL_BILLOW: 0.28, POL_BILLOW_S: 70,   // ← the gas churns slowly in itself as it drifts (how far, in the far cloud's measure; seconds for one round)
    POL_STARGLOW: 1.0,
    // Depth (Rose): her own nearest smoke, where it is thick and in front of the lit gas, is dark dust: it drifts with the smoke
    // (the near depth drifts quickest, so it slides over the gas behind it). Never over the hot middle; the light is drawn over it.
    DEPTH_FRONT: 0.6,     // ← how dark the dust in front is (0: none)
    DEPTH_FRONT_RIM: 0.13,   // ...and its edges, lit faintly rose by the core
    DEPTH_AIR: 0.5,       // ← the furthest gas, where nothing is in front of it, a little bluer and paler: far off (0: none)    // ← the large baby stars light a small bubble of gas round each, lavender
    LIGHT_HALO: 0.32,     // (the halo's size the light's dust is measured in: kept as it was when the nebula grew, so the light, the petals and their dust stay just as they were)
    RAY_DUST: [0.26, 0.36, 0.50, 0.66],    // the dust that stops the beams (where the cocoon was before the core grew: the turning light is kept just as it was)
    RAYS: 3,              // how many beams (two wings opposite, a third fainter)
    RAY_W: [0.05, 0.22],  // how wide a beam is at the core, and far out (it spreads like a wing)
    RAY_LEN: 0.7,        // how far they reach (screen heights)
    RAY_REST: 0.22, RAY_VOICE: 0.3,        // ← how bright with nobody singing, and how much more with the voice
    RAY_TURN: [0.015, 0.22],               // radians a second they sweep round: at rest, and with the voice at its fullest
    RAY_S: [0.5, 2.0],    // seconds: how quickly they follow the voice up, and back
    RAY_AVG_S: 6, RAY_GAIN: 6,   // the voice is read against its own last RAY_AVG_S seconds, this many times over (a line sung out: a full sweep)
    // rose: baby stars in the core, small bright points with four-pointed glints; the treble lights new ones
    BABY: 30, BABY_BIG: 6, BABY_NEW: 12,   // how many in all · how many of them large · how many only come with the treble
    BABY_R: 0.19,         // how far from the core's middle they are scattered (screen heights, most near the middle)
    BABY_PX: [[3, 7], [16, 26]],           // how wide, in points: small, large
    BABY_IN_S: 0.45, BABY_OUT_S: 1.6,      // a new star comes up over this long and fades over this long (never quicker than three times a second)
    BABY_TWINKLE: 0.35,
    // The light show in the core's middle (only there): petals of light, a rose opening. They do not spin: they sway slowly to and fro
    // like a slow dance, curl and uncurl as they breathe, and open with the voice (longer, brighter), closing again when nobody sings.
    PETALS: 5,            // how many
    PETAL_W: [0.07, 0.26],                // how wide a petal is (radians) at the middle, and at its tip
    PETAL_LEN: [0.15, 0.27],              // how far they reach (screen heights): closed, and open at a line sung out
    PETAL_CURL: [1.1, 2.3],               // how much they curl round as they go out (radians a screen height): the breath's two ends
    PETAL_SWAY: [0.10, 0.22],             // how far they sway to and fro (radians): at rest, and with the voice
    PETAL_SWAY_S: 12, PETAL_BREATH_S: 8,  // seconds for one sway there and back, and one breath (slow: a slow song's few bars)
    PETAL_S: [1.2, 3.0],                  // seconds: how softly they open with the voice, and close
    PETAL_REST: 0.14, PETAL_VOICE: 0.42,  // ← how bright closed, and how much more open
    PETAL_COL: [1, 0.52, 0.8],            // their light: pink-white
    CORE_CLEAR: [0.04, 0.3],              // the core's light and the stars' beams fade out this near the strip (screen heights above it): the strip stays dark   // the rest breathe this much, slowly
    CORE_SLIDE: 0.3, CORE_MOST: 0.3,   // it slides with the far clouds, this share of their way, and never more than this much of the screen from its place
    CORE_TALL: 1.9,       // an upright phone: the core is this many times smaller, so its narrow view still fades to the dark
    // its stars: three sizes; a few twinkle, the rest are steady
    STARS: [520, 140, 36], STAR_PX: [[2.6, 3.8], [5, 7], [12, 18]],   // how many of each · how wide, in points
    STARS_SMALL: 0.6,     // a small screen draws this share of them
    TWINKLE: [0.06, 0.15, 0.3],  // the share of each size that twinkles...
    TWINKLE_DEPTH: 0.6,   // ...dimming this far, each on its own slow wave
    // its cost: the clouds are worked out small and laid over the sky (they are soft: nothing is lost)
    PIXELS: 130e3, PIXELS_SMALL: 110e3,   // at the most this many pixels of cloud (a small screen: fewer)
    OCTAVES: 5, OCTAVES_SMALL: 4,        // how fine the cloud's noise is
    SKIP_UNDER: 0.75,     // the page's quality under this: the clouds are worked out every second frame
    // Mood sky 🌦 (a switch: the page says o.mood, and hands over the song's spectrum in o.freq; without it the sky is as it was).
    // The song is read all the way through for two things: its drive (how full it is against its own usual level, with the tempo)
    // and its light (the treble's share of the sound, and whether its key sounds major or minor). Four moods are scored from those,
    // sad, happy, calm and intense, and blended slowly: the sky leans toward each by its share, and never switches.
    MOOD: {
      BLEND_S: 6,           // ← seconds for the sky to follow a new reading (twice this with Reduce Motion)
      READ_S: 2.5,          // a reading settles over this long before it is scored
      SLOW_S: 45,           // the song's own running level, to hear a chorus against
      QUIET: 0.03,          // below this level there is no song to read
      FULL: [0.30, 0.62], LIFT: 1.6,       // the level, from a sparse sound to a full one · how far a lift over the song's own level moves the energy
      BRIGHT: [0.10, 0.24], // the treble's share of the bass, the middle and the treble: from dark to airy
      TEMPO: [70, 130],     // BPM: from slow to driving (a small part of the reading: the tempo read wanders)
      KEY_S: 20, KEY_HZ: [260, 2100], KEY_SURE: [0.04, 0.2],   // the key: the notes heard over about this long, in this band · how clearly major or minor before it counts at all, and in full
      REST: 0.3,            // ← a mood must score over this to take the sky: under it the sky stays as it always was
      SHARP: 5,             // how decisively the leading mood takes the blend (a soft maximum)
      MOST: 0.85,           // ← how far the moods take the sky, at the most
      // sad: cooler and dimmer, with soft rain in the sky above the strip (never on the film)
      SAD_MIX: [0.30, 0.05, 0.10, 0.14, 0.80, 0.14, 0.50, 0.10, 1.00], SAD_DIM: 0.26, SAD_PACE: 0.8,   // the gas's red turned toward blue · this much dimmer · the clouds drift this much of their usual pace
      RAIN: 110, RAIN_SMALL: 70,            // how many streaks (a small screen)
      RAIN_LEN: [0.05, 0.13], RAIN_S: [1.7, 2.8], RAIN_SLANT: 0.2,   // how long a streak is (screen heights) · seconds to fall the screen · how far it leans
      RAIN_LEVEL: 0.45, RAIN_COL: [0.59, 0.73, 1.0],                 // ← how bright the rain is, and its pale blue
      // happy: a warm golden haze in the gas, and more sparkle
      HAPPY_MIX: [1.03, 0.04, 0, 0.24, 0.95, 0, 0, 0.04, 0.72],
      GOLD: [1.0, 0.73, 0.33], HAZE: 0.16,  // ← the haze's colour (soft gold), and how bright
      SPARKS: 160, SPARKS_SMALL: 90, SPARK_PX: [4, 9], SPARK_LEVEL: 0.9, SPARK_COL: [1.0, 0.9, 0.7],   // the extra sparkles: how many, how wide in points, ← how bright, and their gold-white
      // calm: softer and still, with faint mist drifting
      CALM_SOFT: 0.2, CALM_DIM: 0.1, CALM_PACE: 0.5,   // this much of the colour taken out · this much dimmer · the clouds drift at this much of their pace
      MIST: 0.11, MIST_COL: [0.69, 0.74, 0.93], MIST_DRIFT: 0.02,   // ← how bright the mist is, its pale blue-lilac, and how slowly it drifts
      // intense: deeper colours, faster clouds, and a slow shimmer (well under three turns a second; none with Reduce Motion)
      HOT_RICH: 0.4, HOT_GAIN: 1.08, HOT_PACE: 2.0,    // ← this much more colour · this much brighter · the clouds drift this many times faster
      SHIMMER: 0.06, SHIMMER_HZ: 1.1,
    },
  },
};
// The water's shape: the numbers its shader and silkWater/silkGold below share.
const SILK_F = { K1: 4.2, W1: 1.5, Q1: 1.1, A1: 0.5,          // the long folds
                 K2: 7.3, S2: 1.9, W2: 1.1, Q2: 2.3, A2: 0.32,   // the finer ones across them
                 K3X: 2.6, K3Y: 1.9, A3: 0.18,                   // a slow swell under both
                 LX: 0.6, LY: 0.8, GN: 3, S0: 0.2, S1: 0.95,     // the gloss: where the light is, and how narrow its bands
                 BEAM_X: 0.6, BEAM_LEAN: 0.16, BEAM_W0: 0.05, BEAM_W1: 0.1,   // the beam: where it comes in at the top, how it leans and widens going down
                 SQ_W0: 0.06, SQ_W1: 0.13, SQ_K: 88, SQ_WOB: 1.8, SQ_Q: 3.3, SQ_H: 1.9, SQ_T0: 0.8, SQ_T1: 0.97, SQ_Y: [0.36, 0.62], SQ_FAR: [16, 28],   // its reflection: thin wavy lines, in the picture's lower part, not drawn far off
                 DUST_N: 5, DUST_R: 0.013 };                     // the specks

function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function sstep(a, b, x){ const u = clamp01((x - a)/(b - a)); return u*u*(3 - 2*u); }
// A small seeded random source, so a frame's stars are the same stars every time.
function rng(seed){
  let a = seed >>> 0;
  return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; };
}

// ---- The light: where it is, how it glows (no browser needed) ----------------
// Glow Trail: how many frames behind the light its glow reaches, with the light's glow at `glow` (the bass)
function trailLen(glow){ const N = NOWLIGHT, T = N.TRAIL; return T.LEN + T.BASS_LEN*clamp01((glow - N.GLOW_REST)/(1 - N.GLOW_REST)); }
// ...and how bright it is d frames behind the light (0..1 of its LEVEL; the shader's own sum, in JavaScript)
function trailAt(d, len){ const t = clamp01(d/len); return (1 - t)*(1 - t)*sstep(-0.35, 0.3, d); }
// Frames a second for a tempo: BEATS beats a frame.
function paceFor(bpm, playing, reduce){
  const N = NOWLIGHT;
  let fps = !playing ? 1/N.REST_S : (bpm >= N.BPM_RANGE[0] && bpm <= N.BPM_RANGE[1]) ? bpm/60/N.BEATS : 1/N.NO_TEMPO_S;
  if(reduce) fps *= N.REDUCE_PACE;
  return fps;
}
// How one frame looks with the light at pos (both in frames; the strip is read
// as a ring, so the far past and the far future meet in the dark):
//   lit   0..1  in full colour, alive
//   past  0..1  sepia (it fades out again MEMORY..MEMORY+FORGET frames behind)
//   line  0..1  dark, its outline only
function frameLook(i, pos, bloom, n, straight){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  let d = straight ? i - pos : (i - pos) % n;             // (straight: the strip is not a ring; what is ahead of the light has not been seen, however far)
  if(!straight){ if(d < -n/2) d += n; else if(d >= n/2) d -= n; }   // d > 0: still to come; d < 0: passed
  const reach = N.REACH + N.BLOOM_REACH*clamp01(bloom || 0);
  const lit = 1 - sstep(N.LIT_CORE, reach, Math.abs(d));
  const age = -d;
  const past = age > 0 ? sstep(0.15, 0.85, age)*(1 - sstep(N.MEMORY, Math.min(straight ? n : n/2, N.MEMORY + N.FORGET), age)) : 0;
  return { d: d, lit: lit, past: past, line: (1 - lit)*(1 - past) };
}
// One journey a song. A song len seconds long, whose ending (the whole film
// coming up) is its last `ending` seconds (0: it has none): the light sets out
// from frame `from`, crosses `count` frames at an even `pace` (frames a
// second), and is on the last frame from `to` seconds in. A long song crosses
// the whole film; one too short to give every frame FASTEST_S begins part of
// the way along, so the last frame is always where it ends.
// at0: the song was already this far in when the light set out (the film
// before it was still lit): it crosses what frames there is time for in the
// time that is left.
function journeyPlan(len, ending, n, reduce, at0){
  const J = NOWLIGHT.JOURNEY;
  n = n || NOWLIGHT.FRAMES;
  len = Math.max(0.001, +len || 0);
  const to = Math.max(len*0.5, len - Math.max(+ending || 0, J.LAST_S));
  at0 = Math.max(0, Math.min(to*0.5, +at0 || 0));
  const count = Math.max(0, Math.min(n - 1, Math.floor((to - at0)/J.FASTEST_S[reduce ? 1 : 0])));
  return { from: n - 1 - count, count: count, at0: at0, to: to, pace: count/(to - at0) };
}
// ...and where the light is `at` seconds into it (its even travel, in frames:
// a frame's middle at a whole number).
function journeyAt(plan, at){ return plan.from + plan.count*clamp01(((+at || 0) - plan.at0)/(plan.to - plan.at0)); }
// Where the frames' stories are read from: the light's even travel, but the
// first frame's story is told whole as the light sets out from it (twice as
// quickly: the light begins on its middle), and the last frame's goes on to
// its end once the light has arrived (`since` seconds ago, at the pace it came).
function journeyStory(plan, u, since){
  const h = NOWLIGHT.STORY/2;
  if(!plan.count) return plan.from;                        // (a song of a few seconds: the light is on the last frame all along, its story at its middle)
  if(since > 0) return plan.from + plan.count + Math.min(h, since*plan.pace);
  const d = u - plan.from;
  return d < h ? plan.from - h + 2*Math.max(0, d) : u;
}

// The light itself. step(dt, o) once a frame; o: { bpm, bass, solo, playing, reduce, song, ending }.
// song: { at, len, ending } (seconds; the song's place, its length, and how
// long its ending is) while a song of a known length is the music: the light
// then goes by the song's place (one journey a song). Without one (the
// microphone, nothing loaded) it goes by the tempo, round and round. `out` is
// how far it has gone out for a leap (you skipped; a new song), and `deals`
// counts the times the film is to be dealt new pictures: each is counted with
// the light fully out.
function createLight(random){
  const N = NOWLIGHT, rnd = random || Math.random;
  const S = { u: 0, pos: 0, speed: 1/N.REST_S, t: 0,
              avg: 0, kick: 0, glow: N.GLOW_REST, dir: 0, turnAt: -1e9, turns: 0,
              beats: 0, beatAt: -1e9, hits: [0, 0, 0, 0], strings: [0, 0, 0, 0], quiet: 1,   // each turn of the glow upward plucks the next of four strings
              bloom: 0,
              journey: false, out: 0, leap: false, again: false, deals: 0, at: 0, len: 0, at0: 0, su: 0, id: undefined,
              low: 0, even: 0, swell: 0, swellDir: 0, swellAt: -1e9,   // Silk Water: the bass in its ripples
              flick: 1, flickFrom: 1, flickTo: 1, flickAt: 0, flickLen: 0.5,
              grainA: rnd()*97, grainB: rnd()*97, grainMix: 0, grainAt: 0 };
  function kick(ratio){ S.kick = Math.max(S.kick, Math.min(1, 0.45 + 0.15*(ratio || 1))); }
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0));
    o = o || {};
    const reduce = !!o.reduce, playing = !!o.playing, lerp = tau => 1 - Math.exp(-dt/tau);
    const first = S.t === 0, fresh = first || !!o.fresh, J = N.JOURNEY, song = o.song && o.song.len > 0 && isFinite(o.song.len) ? o.song : null;
    S.t += dt;
    // where it is
    if(song){                                              // a song: wherever the song is
      // another song (the page says which song it is, `id`), or this one from its beginning (its place has gone back to the start), or the first after none
      if(!first && (!S.journey || (song.id !== undefined && S.id !== undefined && song.id !== S.id) || (song.at < S.at - 1 && song.at < J.NEW_S))) S.again = true;
      S.journey = true; S.at = +song.at || 0; S.len = song.len; S.id = song.id;
      if(fresh){                                           // the scene has just come on (or come back): the light is where the song is, with no going out; a song that began meanwhile has its new film at once
        if(S.again){ S.again = false; S.deals++; }
        S.at0 = 0; S.leap = false; S.out = 0;
      }
      const held = S.again && (o.ending || 0) > J.HOLD_E;  // a new song waits for the last one's lit film to go dark (a skip does not wait)
      if(S.again && S.out >= 1 - dt/J.OUT_S) S.at0 = +song.at || 0;   // a new song's light sets out now, from the film's first frame
      const P = journeyPlan(song.len, song.ending, N.FRAMES, reduce, S.at0), to = journeyAt(P, song.at);
      if(fresh) S.u = to;
      const gap = to - S.u;
      if(!S.leap && !held && (S.again || Math.abs(gap) > J.LEAP)) S.leap = true;
      if(S.leap){
        S.out = Math.min(1, S.out + dt/J.OUT_S);
        if(S.out >= 1){ S.u = to; S.leap = false; if(S.again){ S.again = false; S.deals++; } }
      } else {
        S.out = Math.max(0, S.out - dt/J.IN_S);
        if(Math.abs(gap) <= J.LEAP) S.u += gap*lerp(J.FOLLOW_S);
      }
      S.speed += ((playing ? P.pace : 0) - S.speed)*lerp(N.PACE_TAU);
      S.su = journeyStory(P, S.u, S.leap || S.again ? 0 : song.at - P.to);
    } else {                                               // no song: by the tempo, round and round
      S.journey = false; S.leap = S.again = false; S.id = undefined; S.out = Math.max(0, S.out - dt/J.IN_S);
      S.speed += (paceFor(o.bpm || 0, playing, reduce) - S.speed)*lerp(N.PACE_TAU);
      const was = S.u, turn = N.FRAMES - 0.5;              // (the light is out as it passes the strip's end: there the next round's pictures are dealt)
      S.u += S.speed*dt;
      if(was < turn && S.u >= turn) S.deals++;
      if(S.u >= N.FRAMES) S.u -= N.FRAMES;
      S.su = S.u;
    }
    const dwell = reduce ? 0 : N.DWELL;
    S.pos = S.u - dwell*Math.sin(2*Math.PI*S.u)/(2*Math.PI);   // slow over a frame's middle, quicker between two
    if(S.pos < 0) S.pos += N.FRAMES;
    // its glow
    const bass = clamp01(o.bass || 0);
    S.avg += (bass - S.avg)*lerp(4);
    S.kick *= Math.exp(-dt/0.35);
    const swell = playing ? clamp01((bass - S.avg*0.9)*N.GLOW_GAIN + S.kick*N.GLOW_KICK) : 0;
    const want = N.GLOW_REST + (1 - N.GLOW_REST)*swell*(reduce ? N.GLOW_REDUCE : 1);
    let dir = want > S.glow + 0.002 ? 1 : want < S.glow - 0.002 ? -1 : 0;
    if(dir && dir !== S.dir){
      if((S.t - S.turnAt)*1000 >= N.TURN_MS){
        S.dir = dir; S.turnAt = S.t; S.turns++;
        if(dir > 0 && playing){ S.beats++; S.beatAt = S.t; S.hits[S.beats % 4] = 1; }
      }
      else dir = 0;                                        // too soon to turn: it holds where it is
    }
    if(dir) S.glow += (want - S.glow)*lerp(dir > 0 ? N.GLOW_UP : N.GLOW_DOWN);
    // what the bass plays: a plucked string takes the light quickly and lets it go slowly
    S.quiet = playing ? sstep(N.QUIET_S[0], N.QUIET_S[1], S.t - S.beatAt) : 1;
    for(let j = 0; j < 4; j++){
      S.strings[j] += (S.hits[j] - S.strings[j])*lerp(S.hits[j] > S.strings[j] ? N.PLUCK_S[0] : 0.2);
      S.hits[j] *= Math.exp(-dt/N.PLUCK_S[1]);
    }
    // its bloom
    const solo = playing ? clamp01(o.solo || 0) : 0;
    S.bloom += (solo - S.bloom)*lerp(solo > S.bloom ? N.BLOOM_UP*(reduce ? 2 : 1) : N.BLOOM_DOWN);
    // Silk Water's swell: how much bass there is, not each beat of it. The bass
    // is smoothed twice over, so a kick does not show in it at all: the ripples
    // are bigger through a passage with a lot of bass and settle after it.
    // (With Reduce Motion, or nothing playing: none.)
    // What is left of the beat after that is taken out by slack: the swell
    // only moves once the smoothed bass has left it by SWELL_SLACK, and, like
    // the glow, it may change direction only once in TURN_MS.
    const K = N.SILK, calm = reduce || !playing;
    S.low += (bass - S.low)*lerp(K.SWELL_S[0]);
    S.even += ((calm ? 0 : sstep(K.SWELL_BASS[0], K.SWELL_BASS[1], S.low)) - S.even)*lerp(K.SWELL_S[1]);
    const slack = calm ? 0 : K.SWELL_SLACK, gap = S.even - S.swell;
    let sdir = gap > slack ? 1 : gap < -slack ? -1 : 0;
    if(calm && sdir > 0) sdir = 0;                         // at rest it only settles
    if(sdir && sdir !== S.swellDir){
      if((S.t - S.swellAt)*1000 >= N.TURN_MS){ S.swellDir = sdir; S.swellAt = S.t; }
      else sdir = 0;
    }
    if(sdir) S.swell += Math.max(-2*dt, Math.min(2*dt, S.even - sdir*slack - S.swell));
    if(calm && S.swell < 1e-4) S.swell = 0;
    // the old frames: their brightness, and their grain
    if(reduce){
      S.flick = S.flickFrom = S.flickTo = 1 - N.FLICKER*0.5; S.flickAt = S.t; S.grainMix = 0; S.grainAt = S.t;
    } else {
      let k = (S.t - S.flickAt)/S.flickLen;
      if(k >= 1){
        S.flickFrom = S.flickTo; S.flickTo = 1 - N.FLICKER*rnd();
        S.flickAt = S.t; S.flickLen = (N.FLICKER_MS[0] + (N.FLICKER_MS[1] - N.FLICKER_MS[0])*rnd())/1000; k = 0;
      }
      S.flick = S.flickFrom + (S.flickTo - S.flickFrom)*k*k*(3 - 2*k);
      let g = (S.t - S.grainAt)*1000/N.GRAIN_MS;
      if(g >= 1){ S.grainA = S.grainB; S.grainB = rnd()*97; S.grainAt = S.t; g = 0; }
      S.grainMix = g*g*(3 - 2*g);
    }
    return S;
  }
  return { state: S, step: step, kick: kick };
}
// What the cards of the forest pond take from the song besides the light's
// glow. step(dt, { voice, beats, surge, playing, reduce }): voice 0..1, the
// page's; beats, how many the light has counted; surge, when the page last heard
// a big section land (any number that grows: only its change is read). Returns
//   voice  0..1  the voice, soft, against its own last few seconds
//   rings  how old each beat's ring is, in seconds (the newest last)
//   drop   how long ago the last big drop was, in seconds (-1: none lately)
function createMoments(){
  const N = NOWLIGHT, M = N.MOMENT, S = { voice: 0, rings: [], drop: -1, avg: -1, dir: 0, turnAt: -1e9, t: 0, beats: -1, surge: null };
  function step(dt, o){
    S.t += dt;
    const on = !!o.playing && !o.reduce, vo = on ? clamp01(o.voice || 0) : 0;
    if(on) S.avg = S.avg < 0 ? vo : S.avg + (vo - S.avg)*(1 - Math.exp(-dt/M.VOICE_AVG_S));
    const want = on && vo > 0.02 ? clamp01(M.VOICE_MID + (vo - S.avg)*M.VOICE_GAIN) : 0;
    let dir = want > S.voice + 0.01 ? 1 : want < S.voice - 0.01 ? -1 : 0;
    if(dir && dir !== S.dir){ if((S.t - S.turnAt)*1000 >= N.TURN_MS){ S.dir = dir; S.turnAt = S.t; } else dir = 0; }
    if(dir) S.voice += (want - S.voice)*(1 - Math.exp(-dt/M.VOICE_S[dir > 0 ? 0 : 1]));
    for(let j = 0; j < S.rings.length; j++) S.rings[j] += dt;
    while(S.rings.length && S.rings[0] >= M.RING_S) S.rings.shift();
    const beats = o.beats || 0;
    if(S.beats >= 0 && beats !== S.beats && on && (!S.rings.length || S.rings[S.rings.length - 1] >= M.RING_GAP_S)) S.rings.push(0);
    S.beats = beats;
    if(S.drop >= 0){ S.drop += dt; if(S.drop >= M.DROP_S) S.drop = -1; }
    const surge = +o.surge || 0;
    if(S.surge !== null && surge > S.surge && on && S.drop < 0) S.drop = 0;
    S.surge = surge;
    return S;
  }
  return { state: S, step: step };
}
// How far through its story frame i is, with the light at u (the light's even
// travel, before its lingering): 0 until the light is STORY/2 short of the
// frame's middle, 1 once it is that far past. The strip is read as a ring.
function storyAt(i, u, n){
  n = n || NOWLIGHT.FRAMES;
  let d = (u - i) % n;
  if(d < -n/2) d += n; else if(d >= n/2) d -= n;
  return clamp01(d/NOWLIGHT.STORY + 0.5);
}
// Where the light stands on the strip (0..FRAMES, a frame's middle at i + 0.5)
// and how much of it is there: at the strip's end it goes out, and it comes
// up again at the beginning.
function lightOnStrip(pos, n){
  n = n || NOWLIGHT.FRAMES;
  let U = pos + 0.5;
  if(U >= n) U -= n;
  return { U: U, here: sstep(0, 0.45, U)*(1 - sstep(n - 0.45, n, U)) };
}

// Which frames are your photos. Returns, for each frame, a photo's place in
// the list, or -1: a painted scene. A few photos take turns (each PHOTO_TIMES
// times at most, PHOTO_SHARE of the strip at most, spread evenly, so a painted
// scene stands between any two); more than that, and each is on the strip
// once; a strip's worth, and every frame is a photo.
function photoPlan(count, n){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  const plan = new Array(n).fill(-1);
  count = Math.max(0, Math.min(n, Math.floor(count || 0)));
  if(!count) return plan;
  const slots = Math.max(count, Math.min(Math.floor(n*N.PHOTO_SHARE), count*N.PHOTO_TIMES));
  for(let k = 0; k < slots; k++) plan[Math.floor((k + 0.5)*n/slots)] = k % count;
  return plan;
}
// A bag of `count` things (0 … count-1), drawn from without looking: draw(k)
// gives k of them, no two the same while there are enough, and every one of
// them comes out once before any comes out again.
function createBag(count, random){
  const rnd = random || Math.random;
  count = Math.max(0, Math.floor(count || 0));
  let left = [];
  function fill(taken){
    left = [];
    for(let i = 0; i < count; i++) left.push(i);
    for(let i = count - 1; i > 0; i--){ const j = Math.floor(rnd()*(i + 1)), t = left[i]; left[i] = left[j]; left[j] = t; }
    if(taken.length < count) left = left.filter(x => taken.indexOf(x) >= 0).concat(left.filter(x => taken.indexOf(x) < 0));   // (the ones this draw already holds come out last)
  }
  function draw(k){
    const out = [];
    if(!count) return out;
    while(out.length < k){ if(!left.length) fill(out.length < count ? out : []); out.push(left.pop()); }
    return out;
  }
  return { draw: draw, count: count };
}
// The order the picture cards' pictures are made ready in. film: the picture
// name on each frame (none for a painted scene); at: where the light is. Those on
// the film come first, the nearest ahead of the light first, and then all the
// rest: the film holds fewer cards than there are, and a later one is dealt them.
function pictureOrder(film, at){
  const n = film.length, ahead = i => ((i - at) % n + n) % n, names = [];
  const add = name => { if(name && names.indexOf(name) < 0) names.push(name); };
  film.map((name, i) => i).sort((a, b) => ahead(a) - ahead(b)).forEach(i => add(film[i]));
  PICTURES.forEach(add);
  return names;
}
// Who deals a film its pictures. scenes(n): which of the `sceneCount` scenes
// each of n frames shows ({ s, v }: the scene, and which of its four colourings
// when it is on the film more than once), a new order each time, and never
// beginning with the scene the last film began with. photos(n, count): which
// frames are photos (photoPlan), and which of the `count` photos each is, or
// -1: with more photos than places, each film has different ones, and all are
// seen before any is seen again.
function createDealer(sceneCount, random){
  const rnd = random || Math.random, sb = createBag(sceneCount, rnd);
  let pb = createBag(0, rnd), first = -1;
  function scenes(n){
    const got = sb.draw(n);
    if(got[0] === first){ const j = got.findIndex(x => x !== first); if(j > 0){ got[0] = got[j]; got[j] = first; } }
    first = got[0];
    const seen = {};
    return got.map(s => { seen[s] = (seen[s] || 0) + 1; return { s: s, v: (seen[s] - 1) % 4 }; });
  }
  function photos(n, count){
    count = Math.max(0, Math.floor(count || 0));
    if(pb.count !== count) pb = createBag(count, rnd);
    const plan = photoPlan(Math.min(count, n), n), got = pb.draw(plan.filter(x => x >= 0).length);
    let k = 0;
    return plan.map(x => x < 0 ? -1 : got[k++]);
  }
  return { scenes: scenes, photos: photos };
}
// The biggest 4:3 piece of a w x h picture: its middle across, a little above
// its middle down (where the faces are).
function coverRect(w, h, aspect){
  aspect = aspect || 4/3;
  let cw = w, ch = w/aspect;
  if(ch > h){ ch = h; cw = h*aspect; }
  return { x: (w - cw)/2, y: (h - ch)*0.4, w: cw, h: ch };
}
// A photo's outline: where its light changes most. lum: w*h brightnesses
// (0..255); keep: the share of the picture that may be line. Returns w*h
// levels (0..255). The picture is softened first, so its grain is not drawn;
// an edge is kept only along its ridge, so it is a line and not a band; and
// a flat picture has no outline at all.
function photoEdges(lum, w, h, keep, passes){
  const count = w*h, raw = new Float32Array(count), mag = new Float32Array(count), dir = new Uint8Array(count), out = new Uint8ClampedArray(count);
  let soft = new Float32Array(count), from = lum;
  for(let pass = 0, most = Math.max(1, passes === undefined ? NOWLIGHT.PHOTO_SOFT : passes); pass < most; pass++){
    const to = pass ? new Float32Array(count) : soft;
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
      let sum = 0;
      for(let j = -1; j <= 1; j++){
        const yy = y + j < 0 ? 0 : y + j >= h ? h - 1 : y + j;
        for(let i = -1; i <= 1; i++){ const xx = x + i < 0 ? 0 : x + i >= w ? w - 1 : x + i; sum += from[yy*w + xx]; }
      }
      to[y*w + x] = sum/9;
    }
    from = soft = to;
  }
  let max = 0;
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){
    const i = y*w + x;
    const gx = soft[i - w + 1] + 2*soft[i + 1] + soft[i + w + 1] - soft[i - w - 1] - 2*soft[i - 1] - soft[i + w - 1];
    const gy = soft[i + w - 1] + 2*soft[i + w] + soft[i + w + 1] - soft[i - w - 1] - 2*soft[i - w] - soft[i - w + 1];
    const m = Math.sqrt(gx*gx + gy*gy), ax = Math.abs(gx), ay = Math.abs(gy);
    raw[i] = m; if(m > max) max = m;
    dir[i] = ax > 2.414*ay ? 0 : ay > 2.414*ax ? 1 : (gx > 0) === (gy > 0) ? 2 : 3;   // which way its light changes: across, down, or along one of the two diagonals
  }
  if(max < 24) return out;
  const STEP = [1, w, w + 1, w - 1];
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){   // the ridge only: a place that is not weaker than its two neighbours across the edge
    const i = y*w + x, st = STEP[dir[i]];
    mag[i] = raw[i] >= raw[i - st] && raw[i] >= raw[i + st] ? raw[i] : 0;
  }
  const bins = new Uint32Array(256);
  for(let i = 0; i < count; i++) bins[Math.min(255, Math.floor(mag[i]/max*255))]++;
  let b = 255, seen = 0;
  const want = clamp01(keep === undefined ? NOWLIGHT.PHOTO_LINE : keep)*count;
  while(b > 1 && seen + bins[b] < want){ seen += bins[b]; b--; }
  const t = Math.max(16, 0.1*max, b/255*max);              // (a plain picture has few edges: its faint grain is not drawn to make up the share)
  for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){   // the line, and a soft half-step of it either side
    const i = y*w + x;
    const near = Math.max(mag[i - 1], mag[i + 1], mag[i - w], mag[i + w]);
    out[i] = Math.round(255*Math.max(sstep(t*0.7, t*1.5, mag[i]), 0.5*sstep(t*0.7, t*1.5, near)));
  }
  return out;
}
// The ending. Each frame's turn to come up in colour (0: first), outward from
// where the light stands (U0, in frames: a frame's middle is at i + 0.5): the
// frame it is on, then the nearest on either side, and so on to the strip's
// two ends.
function endingOrder(U0, n){
  n = n || NOWLIGHT.FRAMES;
  const order = [];
  for(let i = 0; i < n; i++) order.push(i);
  order.sort((a, b) => Math.abs(a + 0.5 - U0) - Math.abs(b + 0.5 - U0) || a - b);
  const turn = new Array(n);
  order.forEach((i, r) => { turn[i] = r; });
  return turn;
}
// How far up a frame is, 0..1, e of the way through the ending (0..1), for
// its turn: one after another, and at e = 1 all of them.
function endingLit(turn, e, n){
  const N = NOWLIGHT;
  n = n || N.FRAMES;
  if(!(e > 0)) return 0;
  const start = N.END_FIRST + (N.END_BY - N.END_FIRST - N.END_RISE)*(n > 1 ? turn/(n - 1) : 0);
  return sstep(start, start + N.END_RISE, e);
}
// The ending's eye: how much of it shows, 0..1, e of the way through the
// ending (0..1). The page lends its butterfly eye to the ending by this much:
// nothing of it before the ending, all of it from END_EYE's second number on,
// and the same way back as the ending lets go.
function endingEye(e){
  const E = NOWLIGHT.END_EYE;
  return e > 0 ? sstep(E[0], E[1], e) : 0;
}
// A solo's bloom over the cards (the one light drawn in front of the film):
// how much of it shows, for a bloom of 0..1.
function overLight(bloom){ return NOWLIGHT.CLEAR.OVER*bloom; }
// How much of its sheen an eye from Vision keeps over the film, 1 down to
// CLEAR.EYE_MIN: all of it under a quiet light, less as the glow passes
// CLEAR.EYE_FROM or a solo blooms, so the cards are never lost in added light.
function eyeEase(glow, bloom){
  const C = NOWLIGHT.CLEAR;
  const heat = clamp01(Math.max((glow - C.EYE_FROM)/(1 - C.EYE_FROM), bloom));
  return 1 - (1 - C.EYE_MIN)*heat*heat*(3 - 2*heat);
}
// The same, as the page keeps it from frame to frame. A light that grows is
// answered soon (CLEAR.EYE_IN_S); what it came down to is then held
// (EYE_HOLD_S) and only after that does all of it come back, slowly
// (EYE_OUT_S). So under a kicking bass it rests at what the kicks' tops ask
// for and does not ripple with the beat. step(dt, glow, bloom) gives the
// share; reset() is all of it again (another style on screen).
function createEyeEase(){
  const C = NOWLIGHT.CLEAR, S = { k: 1, hold: 0 };
  return { state: S,
           step: function(dt, glow, bloom){
             dt = Math.max(0, dt);
             const to = eyeEase(glow, bloom);
             if(to < S.k){ S.k += (to - S.k)*(1 - Math.exp(-dt/C.EYE_IN_S)); S.hold = C.EYE_HOLD_S; }
             else if(S.hold > 0) S.hold -= dt;
             else S.k += (to - S.k)*(1 - Math.exp(-dt/C.EYE_OUT_S));
             return S.k;
           },
           reset: function(){ S.k = 1; S.hold = 0; return 1; } };
}
// The last note. step(dt, e, U, glow) once a frame: e of the way through the
// ending, the light at U (in frames) and glowing `glow`. It gives
//   U, wave  where the wave of light is (in frames: it sets out from before
//            the film's first frame once every frame is up, at END_BY, and
//            is at the light at FINALE.TOP: the last note, since the page's
//            reading of the ending trails the song a little) and how strong
//            (0..1). It runs once, and only forward: if the ending is left
//            (you skip back, or the next song), it is gone, not run backward.
//   swell    whether the light is to swell (0 or 1): from the wave's last
//            fifth on, while the film is held.
//   glow     the glow the frames and the film take: the light's own until
//            the wave is near, then a steady one (CALM), so that a frame the
//            wave passes brightens once and dims once, whatever the beat is
//            doing. It may change direction only once in TURN_MS, like the
//            light's own.
function createFinale(){
  const N = NOWLIGHT, F = N.FINALE;
  const S = { k: 0, U: -9, wave: 0, swell: 0, waved: false, last: 0, glow: N.GLOW_REST, dir: 0, at: -1e9, t: 0, calm: 0 };
  function step(dt, e, U, glow){
    dt = Math.max(0, dt || 0); S.t += dt;
    const span = Math.max(1e-6, F.TOP - N.END_BY);
    S.k = clamp01((e - N.END_BY)/span);
    if(S.k >= 0.999 || e < S.last - 1e-4) S.waved = true;  // it has run, or the ending is being left
    if(e < N.END_BY*0.5) S.waved = false;                  // (well out of the ending: the next one has its own)
    S.last = e;
    S.U = -2*F.WIDTH + (U + 2*F.WIDTH)*S.k;
    S.wave = S.waved || !(F.GLOW > 0) ? 0 : sstep(0, 0.08, S.k)*(1 - sstep(0.88, 1, S.k));
    S.swell = S.k >= 0.8 && e >= N.END_BY ? 1 : 0;
    S.calm = S.waved ? 0 : sstep(N.END_BY - 0.06, N.END_BY - 0.01, e);
    if(!(e > N.END_BY - 0.07)){ S.glow = glow; S.dir = 0; return S; }   // far from the last note: the light's own glow, as it is
    const want = glow + (F.CALM - glow)*S.calm;
    let dir = want > S.glow + 0.002 ? 1 : want < S.glow - 0.002 ? -1 : 0;
    if(dir && dir !== S.dir){ if((S.t - S.at)*1000 >= N.TURN_MS){ S.dir = dir; S.at = S.t; } else dir = 0; }
    if(dir) S.glow += (want - S.glow)*(1 - Math.exp(-dt/0.06));
    return S;
  }
  return { state: S, step: step };
}

// ---- Silk Water (no browser needed: the shader below draws by these same numbers) ----
// Where a card's four slow waves are, st seconds into its own flowing (a
// card's water only flows while the light is on it): four angles, 0..2π.
// Each card begins somewhere of its own.
function silkPhases(st, seed, out){
  const HZ = NOWLIGHT.SILK.HZ;
  out = out || [0, 0, 0, 0];
  for(let j = 0; j < 4; j++){ const x = st*HZ[j] + (seed + 1)*0.618034*(j + 1) + 0.13*j; out[j] = 2*Math.PI*(x - Math.floor(x)); }
  return out;
}
// How much water a card has: out = [under the light, passed, gold, flow].
//   on      0..1  the switch, eased
//   under   0..1  the light itself on this card (not a solo's bloom: a card
//                 the bloom lights is not the light's card, and has no water)
//   past    0..1  how far it is a passed card (sepia)
//   ended   0..1  how far the ending has lit it
//   alive   0..1  how alive the card is (0 with Reduce Motion, and once passed)
// A card to come has none. The water flows only as the card is alive: a passed
// card's is left as it stopped, and with Reduce Motion it never moves.
function silkLevels(on, under, past, ended, alive, out){
  const S = NOWLIGHT.SILK, here = Math.max(under, ended);
  out = out || [0, 0, 0, 0];
  out[0] = on*here;
  out[1] = on*past*(1 - here)*S.PAST;
  out[2] = on*Math.max(under, ended*S.END_GOLD);
  out[3] = out[0] > 0 ? alive*S.FLOW : 0;
  return out;
}
// The water at a place of the picture (x, y: 0..1 across and up it), its waves
// at ph: its height, its slope each way, the bright side of a fold (sheen,
// 0..1) and the dark side (shade, 0..1).
function silkWater(x, y, ph){
  const F = SILK_F, px = (x - 0.5)*4, py = (y - 0.5)*3;
  const i1 = px*F.Q1 + ph[0], i2 = px*F.Q2 - ph[2];
  const a1 = py*F.K1 + F.W1*Math.sin(i1) + ph[1], a2 = py*F.K2 - px*F.S2 + F.W2*Math.sin(i2) + ph[3], a3 = px*F.K3X + py*F.K3Y + ph[0] + ph[2];
  const c1 = Math.cos(a1), c2 = Math.cos(a2), c3 = Math.cos(a3);
  const h = F.A1*Math.sin(a1) + F.A2*Math.sin(a2) + F.A3*Math.sin(a3);
  const hx = F.A1*c1*F.W1*F.Q1*Math.cos(i1) + F.A2*c2*(F.W2*F.Q2*Math.cos(i2) - F.S2) + F.A3*F.K3X*c3;
  const hy = F.A1*F.K1*c1 + F.A2*F.K2*c2 + F.A3*F.K3Y*c3;
  const g = (hy*F.LY - hx*F.LX)/F.GN, s = sstep(F.S0, F.S1, g);
  return { h: h, hx: hx, hy: hy, c1: c1, sheen: s*s, shade: sstep(F.S0, F.S1, -g) };
}
// The gold on the light's card at that place: the beam from above, its
// reflection in short squiggles lower down (none far from the eye: dist), and
// the specks (dust: a list of [x, y, brightness]). w: silkWater's answer there.
function silkGold(x, y, ph, w, dist, dust){
  const F = SILK_F, S = NOWLIGHT.SILK, px = (x - 0.5)*4, down = 1 - y, mid = F.BEAM_X - F.BEAM_LEAN*down;
  const bx = (x + w.hx*0.003 - mid)/(F.BEAM_W0 + F.BEAM_W1*down);
  let gold = Math.exp(-bx*bx)*(0.25 + 0.75*y)*S.BEAM;
  const sx = (x - mid)/(F.SQ_W0 + F.SQ_W1*down);
  const line = sstep(F.SQ_T0, F.SQ_T1, Math.sin(y*F.SQ_K + F.SQ_WOB*Math.sin(px*F.SQ_Q + ph[0]) + F.SQ_H*w.h));
  const dash = sstep(0.15, 0.8, Math.sin(px*5.3 + 1.7*w.c1));
  gold += line*dash*Math.exp(-sx*sx)*(1 - sstep(F.SQ_Y[0], F.SQ_Y[1], y))*(1 - sstep(F.SQ_FAR[0], F.SQ_FAR[1], dist || 0))*S.SQUIG;
  for(const d of (dust || [])){ const dx = (x - d[0])*4/3, dy = y - d[1]; gold += d[2]*Math.exp(-(dx*dx + dy*dy)/(F.DUST_R*F.DUST_R)); }
  return gold;
}
// A card's gold specks: where each begins, and how it goes (settled once).
function silkSpecks(seed){
  const r = rng(7919*(seed + 1)), list = [];
  for(let k = 0; k < SILK_F.DUST_N; k++) list.push({ x: (r() - 0.5)*0.56, u: r(), rise: 0.006 + 0.008*r(), wob: r(), sway: 0.02 + 0.03*r(), breath: r() });
  return list;
}
// One of them, st seconds into the card's flowing: out = [x, y, brightness].
// It rises slowly through the beam's light, swaying, and breathes; it comes
// and goes at the two ends of its way, so it never appears from nowhere.
function silkDustAt(speck, st, out){
  const F = SILK_F, u0 = speck.u + st*speck.rise, u = u0 - Math.floor(u0), y = 0.1 + 0.8*u;
  out = out || [0, 0, 0];
  out[0] = F.BEAM_X - F.BEAM_LEAN*(1 - y) + speck.x + speck.sway*Math.sin(2*Math.PI*(st*0.031 + speck.wob));
  out[1] = y;
  out[2] = NOWLIGHT.SILK.DUST*Math.sin(Math.PI*u)*(0.65 + 0.35*Math.sin(2*Math.PI*(st*0.11 + speck.breath)));
  return out;
}

// ---- The frames' little scenes (2D canvas) -------------------------------------
// Each is painted in a 400 x 300 space. paint(g, ph, v, m): the scene at phase
// ph (0..1, and 1 is 0 again: every motion in it goes round a whole number of
// times), in its variation v (0..3: its colours, which way it faces), at the
// moment m (below). line(g, v): the same scene as an outline, in white,
// painted once: the scene as it is before the light comes (ph 0, w 0).
const TAU = Math.PI*2;
// The moment a card is painted at:
//   a        0..1  how alive it is (the light on it); what is only there while it is alive fades with this
//   w        0..1  how far through its story (storyAt)
//   pulse    0..1  the bass, as the light's glow has it (so with the glow's limit: under three turns a second)
//   bloom    0..1  a solo
//   strings  four strings' light, each plucked in turn by the bass; quiet 0..1: no bass lately, they play by themselves
//   voice, rings, drop   the voice, the beats' rings and the last big drop (createMoments); not there: none
//   beats, beatAge  how many beats the light has counted, and how long ago the last was (seconds)
// STILL: nothing is happening (a card as it is before the light comes).
const STILL = { a: 0, w: 0, pulse: 0, bloom: 0, strings: [0, 0, 0, 0], quiet: 1 };
function sky(g, top, bottom){
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
}
function flipFor(g, v){ if(v % 2){ g.translate(400, 0); g.scale(-1, 1); } }
// The small things that make a scene alive. All of them are soft and slow: a
// swell that comes once each time round, a mote that wanders a few pixels.
function swell(x){ x = 0.5 + 0.5*Math.sin(TAU*x); return x*x*x*x; }      // quiet most of the time, up once a turn (about two seconds of the eight)
function glint(g, x, y, r, a){                                           // a four-rayed sparkle
  if(a <= 0.01) return;
  g.strokeStyle = g.fillStyle = 'rgba(255,250,236,' + a.toFixed(3) + ')'; g.lineWidth = 1; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
  g.beginPath(); g.arc(x, y, Math.max(0.7, r*0.17), 0, TAU); g.fill();
}
function moteList(seed, count, x0, x1, y0, y1){
  const r = rng(seed), list = [];
  for(let i = 0; i < count; i++) list.push({ x: x0 + (x1 - x0)*r(), y: y0 + (y1 - y0)*r(), p: r(), q: r(), s: 1.3 + 2*r()*r(), k: 1 + Math.floor(r()*2) });
  return list;
}
function motes(g, list, ph, rgb, level){                                 // motes in the air: each wanders round a small loop and breathes
  for(const m of list){
    const a = level*(0.3 + 0.7*(0.5 + 0.5*Math.sin(TAU*(ph + m.p + m.q))));
    g.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
    g.beginPath(); g.arc(m.x + 11*Math.sin(TAU*(ph + m.p)), m.y + 7*Math.cos(TAU*(ph + m.q)), m.s, 0, TAU); g.fill();
  }
}
function softLight(g, x, y, r, rgb, a){                                       // a soft round light
  if(a <= 0.004) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(' + rgb + ',' + Math.min(1, a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2);
}
// A place along a smooth line through the points P, u 0..1 from its first to its last.
function along(P, u){
  const n = P.length - 1, t = clamp01(u)*n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  const at = k => 0.5*(2*b[k] + (c[k] - a[k])*f + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*f*f + (3*b[k] - a[k] - 3*c[k] + d[k])*f*f*f);
  return [at(0), at(1)];
}
// Dust that travels a line, a grain after another: each fades in, goes its way and fades out.
function dust(g, P, count, ph, rgb, a, size, spread){
  if(a <= 0.01) return;
  size = size || 1; spread = spread === undefined ? 3 : spread;
  for(let j = 0; j < count; j++){
    const u = (ph + j/count + 0.37*(j % 3)) % 1, p = along(P, u);
    const al = a*Math.sin(Math.PI*u)*(0.45 + 0.55*(0.5 + 0.5*Math.sin(TAU*(ph + j*0.618))));
    g.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
    g.beginPath(); g.arc(p[0] + spread*Math.sin(TAU*(ph + j*0.29)), p[1] + spread*Math.cos(TAU*(ph + j*0.43)), size*(0.7 + 0.9*((j*0.37) % 1)), 0, TAU); g.fill();
  }
}
// Stars that sparkle one after another. pts: [[x, y], ...]
function twinkles(g, pts, ph, a, size){
  if(a <= 0.01) return;
  size = size || 1;
  for(let j = 0; j < pts.length; j++){ const s = swell(ph + j/pts.length); glint(g, pts[j][0], pts[j][1], size*(2.5 + 4.5*s), 0.9*s*a); }
}
// A shooting star: u 0..1 along its way from (x0, y0) to (x1, y1), its tail behind it.
function shoot(g, x0, y0, x1, y1, u, a, tail){
  if(!(u > 0 && u < 1) || a <= 0.01) return;
  const x = x0 + (x1 - x0)*u, y = y0 + (y1 - y0)*u, L = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0)/L*tail, ty = (y1 - y0)/L*tail, al = a*Math.sin(Math.PI*u);
  const tr = g.createLinearGradient(x - tx, y - ty, x, y);
  tr.addColorStop(0, 'rgba(255,255,255,0)'); tr.addColorStop(1, 'rgba(255,250,235,' + (0.95*al).toFixed(3) + ')');
  g.strokeStyle = tr; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - tx, y - ty); g.lineTo(x, y); g.stroke();
  glint(g, x, y, 5, 0.9*al);
}

// -- stars
const STAR_SKIES = [['#060a26', '#1c2c66'], ['#0a0a2c', '#2c2670'], ['#05102c', '#153c66'], ['#0c0828', '#3a2866']];
function hillsPath(g, v){
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 262);
  g.bezierCurveTo(60, 232 - v*4, 120, 250, 180, 258);
  g.bezierCurveTo(250, 268, 300, 236 + v*5, 400, 252);
  g.lineTo(400, 300); g.closePath();
}
function starList(v){
  const r = rng(101 + v*17), list = [];
  for(let i = 0; i < 46; i++) list.push({ x: r()*400, y: r()*236, s: 0.7 + r()*r()*2.2, k: 1 + Math.floor(r()*2), p: r(), gold: r() < 0.22 });
  return list;
}
const STARS_OF = [0, 1, 2, 3].map(starList);
const GLINTS_OF = STARS_OF.map(l => l.slice().sort((a, b) => b.s - a.s).slice(7, 12));   // the stars that sparkle, one after another
const CONSTELLATION = [[92, 70], [150, 54], [196, 92], [262, 80], [286, 132], [214, 150], [196, 92]];
function moonPath(g){ g.beginPath(); g.arc(296, 74, 27, 0, TAU); }
function paintStars(g, ph, v, m){
  m = m || STILL;
  sky(g, STAR_SKIES[v][0], STAR_SKIES[v][1]);
  if(v === 3){                                             // a pale band of the Milky Way
    g.save(); g.translate(200, 130); g.rotate(-0.5);
    const b = g.createLinearGradient(0, -70, 0, 70);
    b.addColorStop(0, 'rgba(150,140,255,0)'); b.addColorStop(0.5, 'rgba(170,160,255,' + (0.2 + 0.05*Math.sin(TAU*ph)).toFixed(3) + ')'); b.addColorStop(1, 'rgba(150,140,255,0)');
    g.fillStyle = b; g.fillRect(-300, -70, 600, 140); g.restore();
  }
  for(const s of STARS_OF[v]){
    const a = 0.4 + 0.6*(0.5 + 0.5*Math.sin(TAU*(s.k*ph + s.p)));
    g.fillStyle = s.gold ? 'rgba(255,226,170,' + a.toFixed(3) + ')' : 'rgba(214,226,255,' + a.toFixed(3) + ')';
    g.beginPath(); g.arc(s.x, s.y, s.s, 0, TAU); g.fill();
    if(s.s > 2){                                           // a bright one has four fine rays
      g.strokeStyle = g.fillStyle; g.lineWidth = 0.8;
      const L = s.s*3.4*a;
      g.beginPath(); g.moveTo(s.x - L, s.y); g.lineTo(s.x + L, s.y); g.moveTo(s.x, s.y - L); g.lineTo(s.x, s.y + L); g.stroke();
    }
  }
  GLINTS_OF[v].forEach((s, j) => { const a = swell(ph + j/5); glint(g, s.x, s.y, 5 + 7*a + 3*m.pulse, 0.85*a); });   // a sparkle on one star, then on another (larger with the bass)
  if(v === 1){                                             // a crescent Moon, its halo breathing, and swelling with the bass
    softLight(g, 296, 74, 76 + 14*m.pulse, '244,236,208', 0.16 + 0.06*Math.sin(TAU*ph) + 0.12*m.pulse);
    g.fillStyle = '#f4ecd0'; moonPath(g); g.fill();
    g.fillStyle = STAR_SKIES[1][0]; g.beginPath(); g.arc(285, 67, 24, 0, TAU); g.fill();
  }
  if(v === 2){                                             // a constellation, its lines breathing
    g.strokeStyle = 'rgba(190,206,255,' + (0.3 + 0.2*Math.sin(TAU*ph)).toFixed(3) + ')'; g.lineWidth = 1.2;
    g.beginPath(); CONSTELLATION.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.fillStyle = '#eef2ff';
    for(const p of CONSTELLATION){ g.beginPath(); g.arc(p[0], p[1], 2.6, 0, TAU); g.fill(); }
  }
  shoot(g, 24, 44, 376, 150, ((ph % 1) - 0.18)/0.64, 0.85*m.a, 84);   // a comet crosses, slowly, once each time round
  // its story: one shooting star, half way through; in a solo a second one follows it
  shoot(g, 70 + v*14, 36, 260 + v*14, 120, (m.w - 0.4)/0.12, 1, 62 + 20*m.bloom);
  shoot(g, 196 - v*10, 22, 330 - v*10, 96, (m.w - 0.6)/0.1, m.bloom, 50);
  for(let j = 0; j < 2; j++){                              // a low mist over the hills, swaying
    const mx = 110 + j*190 + 55*Math.sin(TAU*(ph + j*0.4)) + 3*(m.tilt || 0), my = 238 - j*10;
    g.save(); g.translate(0, my); g.scale(1, 0.28); g.translate(0, -my);
    softLight(g, mx, my, 124, '170,186,255', 0.14);
    g.restore();
  }
  g.save(); g.translate(5*(m.tilt || 0), 0); g.fillStyle = '#05061a'; hillsPath(g, v); g.fill(); g.restore();
}
function starGlyph(g, x, y, r){
  g.beginPath();
  for(let i = 0; i < 8; i++){ const a = i*Math.PI/4 - Math.PI/2, rr = i % 2 ? r*0.36 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr, y + Math.sin(a)*rr); }
  g.closePath(); g.stroke();
}
function lineStars(g, v){
  const big = STARS_OF[v].slice().sort((a, b) => b.s - a.s).slice(0, 7);
  for(const s of big) starGlyph(g, s.x, s.y, 5 + s.s*2.4);
  if(v === 1){ moonPath(g); g.stroke(); }
  if(v === 2){ g.beginPath(); CONSTELLATION.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.beginPath(); g.moveTo(96, 62); g.lineTo(176, 98); g.stroke(); starGlyph(g, 180, 100, 9);   // the comet
  hillsPath(g, v); g.stroke();
}

// -- a bee, from flower to flower
const BEE_SKIES = [['#27627e', '#4f9a76'], ['#3a5a8a', '#7a8fb8'], ['#1f6a6e', '#6aa884'], ['#4a5486', '#9a86b4']];
const PETALS = ['#d77ad0', '#f0a04e', '#e86f9a', '#8f8cf0'];
// Its story: it waits on the tall flower, flies over to the small one, sits
// there and turns, and flies home again (lower), where it turns back.
const BEE_ON = [[110, 166], [318, 213]];                   // where it sits: over the tall flower, over the small one
function beeLeg(back, t){                                  // a place on one of its two flights, t 0..1
  const A = BEE_ON[back ? 1 : 0], B = BEE_ON[back ? 0 : 1], arc = back ? 34 : 62, fly = Math.sin(Math.PI*t);
  return { x: A[0] + (B[0] - A[0])*t, y: A[1] + (B[1] - A[1])*t - arc*fly, fly: fly,
           lean: 0.7*Math.min(1, fly*3)*Math.atan2((B[1] - A[1]) - arc*Math.PI*Math.cos(Math.PI*t), Math.abs(B[0] - A[0])) };
}
function beeAt(w){
  const back = w >= 0.52, b = beeLeg(back, back ? sstep(0.6, 0.93, w) : sstep(0.1, 0.44, w));
  b.face = 1 - 2*sstep(0.46, 0.58, w) + 2*sstep(0.93, 0.995, w);   // which way it looks: 1 right, -1 left; it turns round on each flower
  return b;
}
function flower(g, x, base, top, r, petal, line, sway){   // sway: how far its head leans just now (its foot stays)
  sway = sway || 0;
  const hx = x + sway;
  g.lineWidth = line ? g.lineWidth : Math.max(1.8, r*0.16); g.lineCap = 'round';
  if(!line) g.strokeStyle = '#1f4f3a';
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + 10 + sway*0.3, (base + top)/2, hx, top + r*0.4); g.stroke();
  for(let i = 0; i < 6; i++){
    const a = i*TAU/6 + 0.3 + sway*0.012;
    g.beginPath(); g.ellipse(hx + Math.cos(a)*r, top + Math.sin(a)*r, r*0.62, r*0.4, a, 0, TAU);
    if(line) g.stroke(); else { g.fillStyle = petal; g.fill(); }
  }
  g.beginPath(); g.arc(hx, top, r*0.5, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#f6cf5a'; g.fill(); }
}
function beeShape(g, b, wingA, line){
  g.save(); g.translate(b.x, b.y); g.scale(Math.abs(b.face) < 0.12 ? (b.face < 0 ? -0.12 : 0.12) : b.face, 1); g.rotate(b.lean);
  // wings: a soft blur that breathes (they are not flapped)
  for(const s of [-1, 1]){
    g.beginPath(); g.ellipse(-3 + s*4, -15, 13, 7.5, s*0.5 - 0.2, 0, TAU);
    if(line) g.stroke(); else { g.fillStyle = 'rgba(236,246,255,' + wingA.toFixed(3) + ')'; g.fill(); }
  }
  g.beginPath(); g.ellipse(0, 0, 18, 12.5, 0, 0, TAU);
  if(line) g.stroke();
  else {
    g.fillStyle = '#f2b632'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#2a1c10'; g.fillRect(-9, -14, 6, 28); g.fillRect(3, -14, 6, 28); g.restore();
  }
  g.beginPath(); g.arc(17, -1.5, 7.5, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#2a1c10'; g.fill(); }
  g.beginPath(); g.moveTo(-18, 0); g.lineTo(-25, 1.5);
  if(!line){ g.strokeStyle = '#2a1c10'; g.lineWidth = 2; }
  g.stroke();
  g.restore();
}
function paintBee(g, ph, v, m){
  m = m || STILL;
  const w = m.w, b = beeAt(w);
  sky(g, BEE_SKIES[v][0], BEE_SKIES[v][1]);
  g.save(); flipFor(g, v);
  const near = 5*(m.tilt || 0);
  g.fillStyle = 'rgba(20,60,44,0.55)';                     // the meadow's edge
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 268); g.quadraticCurveTo(200, 244, 400, 272); g.lineTo(400, 300); g.closePath(); g.fill();
  softLight(g, 66, 44, 176 + 20*m.pulse, '255,244,206', 0.17 + 0.05*Math.sin(TAU*ph) + 0.08*m.pulse);   // the day's light, breathing (and with the bass)
  // the flowers sway; the small one leans under the bee while it sits there, and the tall one nods as it comes home
  g.translate(near, 0);
  flower(g, 104, 300, 196, 21, PETALS[v], false, 6*Math.sin(TAU*ph) + 4*sstep(0.9, 0.95, w)*(1 - sstep(0.95, 1, w)));
  flower(g, 322, 300, 236, 13, PETALS[(v + 2) % 4], false, 4*Math.sin(TAU*ph + 2) - 4*Math.sin(2) - 5*sstep(0.42, 0.46, w)*(1 - sstep(0.58, 0.64, w)));
  for(let j = 0; j < 7; j++){                              // pollen rising from them, a grain at a time
    const u = (ph + j/7) % 1, far = j % 3 === 2, fx = far ? 322 : 104, top = far ? 236 : 196;
    g.fillStyle = 'rgba(255,232,150,' + (0.6*Math.sin(Math.PI*u)).toFixed(3) + ')';
    g.beginPath(); g.arc(fx - 22 + (j*17) % 44 + 8*Math.sin(TAU*(u + j*0.31)), top - 6 - 64*u, 1.3 + 0.9*((j*0.37) % 1), 0, TAU); g.fill();
  }
  // where it has just been: a dotted line, fading (only while it flies)
  if(b.fly > 0.02) for(let k = 1; k <= 9; k++){
    const p = beeAt(w - k*0.011);
    g.fillStyle = 'rgba(255,244,214,' + (0.5*(1 - k/10)*Math.min(1, b.fly*2)*Math.min(1, p.fly*4)).toFixed(3) + ')';
    g.beginPath(); g.arc(p.x, p.y + 4, 1.6, 0, TAU); g.fill();
  }
  b.y += 2.2*Math.sin(TAU*3*ph);                           // it is never quite still in the air
  beeShape(g, b, 0.5 + 0.2*Math.sin(TAU*4*ph));
  g.restore();
}
function lineBee(g, v){
  g.save(); flipFor(g, v);
  flower(g, 104, 300, 196, 21, '', true);
  flower(g, 322, 300, 236, 13, '', true);
  const b = beeAt(0);
  b.x += 34; b.y -= 46;                                    // just above its flower, so the two lines do not tangle
  beeShape(g, b, 0, true);
  g.restore();
}

// -- the ocean
const OCEAN_SKIES = [['#0a1238', '#2a4a86'], ['#3a2a66', '#e08a5a'], ['#16305e', '#7ab0c8'], ['#0c1c44', '#3a6a9a']];
const OCEAN_DISC = ['#f2ecd4', '#ffc878', '#fff0c8', '#dfe8ff'];
const OCEAN_WATER = [['#254f86', '#1b3d70', '#132c58', '#0c1e42'], ['#7a4a78', '#5a3a70', '#3c2a5e', '#241a46'],
                     ['#3a7a9a', '#2a6088', '#1c4670', '#122e54'], ['#2a5a94', '#1e467e', '#143262', '#0c2046']];
const OCEAN_STARS = moteList(77, 11, 8, 392, 8, 118), OCEAN_GLINTS = moteList(91, 9, 24, 376, 176, 288);
const WAVES = [{ y: 156, amp: 5, len: 130, n: 1 }, { y: 186, amp: 7, len: 170, n: -1 }, { y: 220, amp: 9, len: 210, n: 2 }, { y: 258, amp: 11, len: 260, n: -1 }];
function wavePath(g, w, ph, close){
  g.beginPath();
  for(let x = 0; x <= 400; x += 10){
    const y = w.y + w.amp*Math.sin(TAU*(x/w.len + w.n*ph)) + w.amp*0.35*Math.sin(TAU*(x/(w.len*0.37) - w.n*2*ph));
    if(x) g.lineTo(x, y); else g.moveTo(x, y);
  }
  if(close){ g.lineTo(400, 300); g.lineTo(0, 300); g.closePath(); }
}
function paintOcean(g, ph, v, m){
  m = m || STILL;
  sky(g, OCEAN_SKIES[v][0], OCEAN_SKIES[v][1]);
  g.save(); flipFor(g, v);
  const dx = 272, dy = v === 1 ? 128 : 92;
  if(v === 0 || v === 3) for(const s of OCEAN_STARS){      // by night: a few stars, twinkling
    g.fillStyle = 'rgba(224,234,255,' + (0.3 + 0.55*(0.5 + 0.5*Math.sin(TAU*(s.k*ph + s.p)))).toFixed(3) + ')';
    g.beginPath(); g.arc(s.x, s.y, s.s*0.55, 0, TAU); g.fill();
  }
  const hb = 0.5 + 0.5*Math.sin(TAU*ph) + 0.9*m.pulse;     // the disc's halo breathes, and swells with the bass
  softLight(g, dx, dy, 90 + 12*hb, '255,236,200', 0.32 + 0.1*hb);
  g.fillStyle = OCEAN_DISC[v]; g.beginPath(); g.arc(dx, dy, 24, 0, TAU); g.fill();
  WAVES.forEach((w, i) => {
    g.fillStyle = OCEAN_WATER[v][i]; wavePath(g, w, ph, true); g.fill();
    g.strokeStyle = 'rgba(220,236,255,0.28)'; g.lineWidth = 1.4; wavePath(g, w, ph, false); g.stroke();
    if(i === 0) for(let j = 0; j < 9; j++){                // the light's path on the water: it shimmers, wider and brighter with the bass
      const wd = (10 + j*4.5)*(0.55 + 0.45*Math.sin(TAU*(2*ph + j*0.17)))*(1 + 0.4*m.pulse);
      g.fillStyle = 'rgba(255,238,200,' + Math.min(1, 0.5 - j*0.04 + 0.3*m.pulse).toFixed(3) + ')';
      g.fillRect(dx - wd, 166 + j*14, wd*2, 2.4);
    }
  });
  for(const s of OCEAN_GLINTS){ const a = swell(s.k*ph + s.p); glint(g, s.x, s.y, (2.5 + 4.5*a)*(1 + 0.6*m.bloom), Math.min(1, 0.75*a*(1 + m.bloom))); }   // sparkles on the water, here and there (more in a solo)
  g.restore();
}
function lineOcean(g, v){
  g.save(); flipFor(g, v);
  g.beginPath(); g.arc(272, v === 1 ? 128 : 92, 24, 0, TAU); g.stroke();
  for(const w of WAVES){ wavePath(g, w, 0, false); g.stroke(); }
  g.restore();
}

// -- a butterfly
const FLY_SKIES = [['#3a2a6a', '#8a6ab0'], ['#1e3a6e', '#5a8ac0'], ['#2a4a5e', '#6ab09a'], ['#4a2a5e', '#c07a9a']];
const WING = [['#c66ae0', '#7a3ac0'], ['#5aa0f0', '#2a58c8'], ['#4ac8b0', '#1f8a8a'], ['#f09a5a', '#c85a7a']];
function wingPath(g){
  g.beginPath();
  g.moveTo(0, -5); g.bezierCurveTo(30, -56, 82, -50, 72, -9); g.bezierCurveTo(68, 10, 26, 10, 0, 3); g.closePath();
  g.moveTo(0, 3); g.bezierCurveTo(34, 9, 58, 34, 41, 53); g.bezierCurveTo(27, 63, 6, 36, 0, 13); g.closePath();
}
function flyAt(ph){ return { x: 200 + 78*Math.sin(TAU*ph), y: 138 + 30*Math.sin(TAU*(2*ph + 0.2)), tilt: 0.22*Math.sin(TAU*(ph + 0.25)) }; }
const FLY_REST = flyAt(0.06);                              // where it is before the light comes, and where it comes back to
function butterfly(g, p, open, v, line){
  g.save(); g.translate(p.x, p.y); g.rotate(p.tilt);
  for(const s of [-1, 1]){
    g.save(); g.scale(s*open, 1); wingPath(g);
    if(line) g.stroke();
    else {
      const wg = g.createLinearGradient(0, -50, 70, 50);
      wg.addColorStop(0, WING[v][0]); wg.addColorStop(1, WING[v][1]);
      g.fillStyle = wg; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.beginPath(); g.arc(50, -27, 6, 0, TAU); g.arc(33, 34, 4, 0, TAU); g.fill();
    }
    g.restore();
  }
  g.beginPath(); g.ellipse(0, 4, 3.4, 21, 0, 0, TAU);
  if(line) g.stroke(); else { g.fillStyle = '#1c1230'; g.fill(); g.strokeStyle = '#1c1230'; g.lineWidth = 1.6; }
  g.beginPath(); g.moveTo(-1, -15); g.quadraticCurveTo(-10, -32, -15, -36); g.moveTo(1, -15); g.quadraticCurveTo(10, -32, 15, -36); g.stroke();
  g.restore();
}
const FLY_MOTES = moteList(55, 8, 30, 370, 40, 226);
function grass(g, line, ph){
  for(const [x, h, lean0] of [[40, 70, 14], [58, 52, -8], [352, 78, -16], [334, 46, 10], [372, 56, 6]]){
    const lean = lean0 + (line ? 0 : 5*(Math.sin(TAU*(ph + x*0.013)) - Math.sin(TAU*x*0.013)));   // the blades sway, not together
    g.beginPath(); g.moveTo(x, 300); g.quadraticCurveTo(x + lean*0.3, 300 - h*0.6, x + lean, 300 - h);
    if(!line){ g.strokeStyle = 'rgba(16,30,48,0.7)'; g.lineWidth = 4; g.lineCap = 'round'; }
    g.stroke();
  }
}
function paintButterfly(g, ph, v, m){
  m = m || STILL;
  const w = m.w;
  sky(g, FLY_SKIES[v][0], FLY_SKIES[v][1]);
  softLight(g, 110, 80, 150 + 10*Math.sin(TAU*ph) + 18*m.pulse, '255,236,210', 0.3 + 0.08*Math.sin(TAU*ph) + 0.1*m.pulse);   // the sun's light, breathing (and with the bass)
  motes(g, FLY_MOTES, ph, '255,244,220', 0.4);             // seeds on the air
  grass(g, false, ph);
  flower(g, 92, 300, 264, 8, PETALS[(v + 1) % 4], false, 3.5*(Math.sin(TAU*(ph + 0.15)) - Math.sin(TAU*0.15)));   // two small flowers, swaying
  flower(g, 300, 300, 272, 6.5, PETALS[(v + 3) % 4], false, 3*(Math.sin(TAU*(ph + 0.6)) - Math.sin(TAU*0.6)));
  g.save(); flipFor(g, v);
  // its story: it folds its wings, slowly, opens them wide, and then they beat (five slow beats each time
  // round) and carry it off round its figure; toward the end it comes back and rests, wings open
  const fold = sstep(0, 0.07, w)*(1 - sstep(0.07, 0.16, w)), beat = sstep(0.16, 0.26, w)*(1 - sstep(0.88, 1, w));
  const away = sstep(0.16, 0.32, w)*(1 - sstep(0.8, 0.98, w)), p = flyAt(ph), R = FLY_REST;
  butterfly(g, { x: R.x + (p.x - R.x)*away, y: R.y + (p.y - R.y)*away, tilt: R.tilt + (p.tilt - R.tilt)*away },
            (0.95 - 0.73*fold)*(1 - beat) + beat*(0.3 + 0.7*(0.5 + 0.5*Math.cos(TAU*5*ph))), v);
  g.restore();
}
function lineButterfly(g, v){
  grass(g, true, 0);
  flower(g, 92, 300, 264, 8, '', true);
  flower(g, 300, 300, 272, 6.5, '', true);
  g.save(); flipFor(g, v);
  butterfly(g, FLY_REST, 0.95, v, true);
  g.restore();
}

// -- a guitar's silhouette
const DUSK = [['#3a2a6e', '#e88a5a', '#f6c878'], ['#22306e', '#b06aa0', '#f0a880'], ['#4a2a66', '#e0708a', '#f8c090'], ['#1e3466', '#6a8ac8', '#e8c8a0']];
function guitarBody(g){
  g.beginPath(); g.moveTo(0, 74);
  g.bezierCurveTo(60, 74, 66, 10, 34, -4); g.bezierCurveTo(52, -22, 44, -66, 0, -66);
  g.bezierCurveTo(-44, -66, -52, -22, -34, -4); g.bezierCurveTo(-66, 10, -60, 74, 0, 74); g.closePath();
}
function guitarNeck(g){
  g.beginPath(); g.moveTo(-7, -62); g.lineTo(-7, -170); g.lineTo(-12, -176); g.lineTo(-10, -204); g.lineTo(10, -204); g.lineTo(12, -176); g.lineTo(7, -170); g.lineTo(7, -62); g.closePath();
}
const STRINGS = [-4.5, -1.5, 1.5, 4.5];
const DUSK_MOTES = moteList(33, 7, 150, 384, 28, 150);
function guitarPlace(g, v){ g.translate(214, 186); g.rotate(-0.34 + 0.05*v); g.scale(0.78, 0.78); }
function note(g, x, y, s, line){
  g.beginPath(); g.ellipse(x, y, 5*s, 3.6*s, -0.4, 0, TAU);
  if(line) g.stroke(); else g.fill();
  g.beginPath(); g.moveTo(x + 4.4*s, y - 1); g.lineTo(x + 4.4*s, y - 20*s); g.quadraticCurveTo(x + 12*s, y - 17*s, x + 11*s, y - 9*s); g.stroke();
}
function paintGuitar(g, ph, v, m){
  m = m || STILL;
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, DUSK[v][0]); gr.addColorStop(0.62, DUSK[v][1]); gr.addColorStop(1, DUSK[v][2]);
  g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
  g.save(); flipFor(g, v);
  const lx = 96, ly = 208;                                 // the low sun behind it
  softLight(g, lx, ly, 124 + 10*Math.sin(TAU*ph) + 16*m.pulse, '255,238,196', Math.min(1, 0.56 + 0.1*Math.sin(TAU*ph) + 0.14*m.pulse));   // ...its halo breathing, and swelling with the bass
  motes(g, DUSK_MOTES, ph, '255,226,170', 0.5);            // fireflies in the dusk
  g.fillStyle = 'rgba(255,244,214,0.95)'; g.beginPath(); g.arc(lx, ly, 26, 0, TAU); g.fill();
  g.fillStyle = '#140c20';                                 // the ground
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 262); g.quadraticCurveTo(200, 246, 400, 266); g.lineTo(400, 300); g.closePath(); g.fill();
  g.save(); guitarPlace(g, v);
  g.fillStyle = '#140c20'; guitarBody(g); g.fill(); guitarNeck(g); g.fill();
  for(const s of [-1, 1]) for(let k = 0; k < 2; k++){ g.beginPath(); g.arc(s*13, -183 - k*13, 3, 0, TAU); g.fill(); }   // the pegs
  // each turn of the bass upward plays the next string; with no bass they are played in turn anyway, softly
  const pluck = STRINGS.map((x, i) => clamp01(m.strings[i] + (0.2 + 0.6*m.quiet)*Math.pow(0.5 + 0.5*Math.cos(TAU*(ph - i/4)), 6)));
  g.fillStyle = 'rgba(255,214,160,' + (0.2 + 0.22*Math.max(m.pulse, m.quiet*Math.max.apply(null, pluck))).toFixed(3) + ')'; g.beginPath(); g.arc(0, -8, 14, 0, TAU); g.fill();   // the sound hole, warmer with the bass (or, with none, as a string sounds)
  STRINGS.forEach((x, i) => {                              // the strings: the one that sounds takes the light, and swings (a soft blur of where it goes, not a wobble)
    const p = pluck[i], a = 0.22 + 0.5*p, w = 0.5 + 2.6*p;
    g.fillStyle = 'rgba(255,232,190,' + (0.22*p).toFixed(3) + ')';
    g.beginPath(); g.moveTo(x, 36); g.quadraticCurveTo(x*0.9 + w, -67, x*0.8, -170); g.quadraticCurveTo(x*0.9 - w, -67, x, 36); g.fill();
    g.strokeStyle = 'rgba(255,232,190,' + a.toFixed(3) + ')'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(x, 36); g.lineTo(x*0.8, -170); g.stroke();
  });
  g.restore();
  for(let k = 0; k < 3; k++){                              // three notes rising, one after another
    const u = (ph + k/3) % 1, a = Math.sin(Math.PI*u);
    g.fillStyle = g.strokeStyle = 'rgba(255,240,214,' + (0.8*a).toFixed(3) + ')'; g.lineWidth = 1.8;
    note(g, 276 + k*26 + 10*Math.sin(TAU*(u + k/3)), 170 - 120*u, 1.15 + 0.4*m.bloom);   // (larger in a solo)
  }
  g.restore();
}
function lineGuitar(g, v){
  g.save(); flipFor(g, v);
  g.beginPath(); g.arc(96, 208, 26, 0, TAU); g.stroke();
  g.save(); guitarPlace(g, v);
  g.lineWidth /= 0.78;
  guitarBody(g); g.stroke(); guitarNeck(g); g.stroke();
  g.beginPath(); g.arc(0, -8, 14, 0, TAU); g.stroke();
  g.restore();
  note(g, 290, 110, 1.15, true); note(g, 322, 70, 1.15, true);
  g.restore();
}

// -- a photo of your own (and any card with no story of its own)
// Before the light comes it is the picture as it is. Under the light it draws
// slowly nearer (through its moment, and it stays there), a soft light comes
// up in its middle, more with the bass, and another crosses it once each time
// round. (Its sepia, like every frame's, is in the shader.)
function paintPhoto(g, img, ph, m){
  m = m || STILL;
  const N = NOWLIGHT, iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height;
  if(!iw || !ih){ g.fillStyle = '#0a0c18'; g.fillRect(0, 0, 400, 300); return; }
  const c = coverRect(iw, ih), near = sstep(0, 1, m.w);
  const z = 1 + N.PHOTO_ZOOM*(0.85*near + 0.15*m.a*(0.5 - 0.5*Math.cos(TAU*ph))), w = 400*z, h = 300*z, mx = (w - 400)/2, my = (h - 300)/2;
  g.drawImage(img, c.x, c.y, c.w, c.h, -mx + mx*0.6*Math.sin(TAU*ph), -my + my*0.6*Math.sin(TAU*ph + 1.1), w, h);
  if(m.a <= 0.004) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  softLight(g, 200, 150, 190 + 30*m.pulse, '255,226,180', m.a*N.PHOTO_GLOW*(0.5 + 0.5*m.pulse + 0.3*m.bloom));
  if(N.PHOTO_SWEEP > 0){
    const x = -150 + 700*((ph + 0.2) % 1), gr = g.createLinearGradient(x - 90, 0, x + 90, 60);
    gr.addColorStop(0, 'rgba(255,240,214,0)'); gr.addColorStop(0.5, 'rgba(255,240,214,' + (N.PHOTO_SWEEP*m.a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,240,214,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 400, 300);
  }
  g.restore();
}
// A picture of any shape made ready to be a frame: 4:3, PHOTO_W wide. One that
// lies on its side is cut to it; an upright one is kept whole, between soft
// wings of itself.
function fitPhoto(src, doc, width){
  doc = doc || root.document;
  const W = width || NOWLIGHT.PHOTO_W, H = Math.round(W*0.75);
  const sw = src.naturalWidth || src.videoWidth || src.width, sh = src.naturalHeight || src.videoHeight || src.height;
  if(!sw || !sh) throw new Error('Now Light: not a picture');
  const c = doc.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), r = coverRect(sw, sh);
  // On black first, so a picture with see-through parts (a cut-out PNG) is made solid: a frame's picture is read
  // as colour only, and Safari gets the colour of a nearly see-through pixel badly wrong (the glow's green specks).
  // It is also how the kept copy (a JPEG) comes back after a reload, so the photo looks the same both times.
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if(sw >= sh){ g.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, W, H); return c; }
  const tiny = doc.createElement('canvas'); tiny.width = 16; tiny.height = 12;
  tiny.getContext('2d').drawImage(src, r.x, r.y, r.w, r.h, 0, 0, 16, 12);
  const mid = doc.createElement('canvas'); mid.width = 96; mid.height = 72;
  const mg = mid.getContext('2d'); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high'; mg.drawImage(tiny, 0, 0, 96, 72);
  g.drawImage(mid, 0, 0, W, H);
  g.fillStyle = 'rgba(4,5,14,0.5)'; g.fillRect(0, 0, W, H);
  const w = H*sw/sh;
  g.drawImage(src, (W - w)/2, 0, w, H);
  return c;
}

// ---- The song's words, written on the film ----------------------------------------
// As each line is sung it is written onto the frame under the light, word by
// word, low on the card in a soft serif; a frame keeps its last WORDS.KEEP
// lines. They are painted into the frame's own picture, so the frame's look
// does the rest: full colour under the light, sepia once it has passed, and
// all of them up again in the ending.
//
// A line as the page hands it over (o.words): { id, text, k }: id new for each
// line of each song (a line is written once), k how many of its words are sung
// by now. null: nothing sung just now. false: the switch is off (none shown).
//
// How a line lies on the card: one row, as large as fits (SIZE down to MIN);
// longer than that, broken in two (and a third row, if it must, ends in …).
// measure(text, px): its width. Returns { px, rows: [[{ w, x }]] }, x where
// each word begins, the rows centred on the card's middle.
function wordsLayout(text, measure){
  const W = NOWLIGHT.WORDS, ws = String(text).split(/\s+/).filter(Boolean);
  if(!ws.length) return { px: W.SIZE, rows: [] };
  const lay = (row, px) => { const sp = measure(' ', px), widths = row.map(w => measure(w, px)), all = widths.reduce((a, b) => a + b, 0) + sp*(row.length - 1);
    let x = 200 - all/2; return row.map((w, j) => { const o = { w: w, x: x }; x += widths[j] + sp; return o; }); };
  for(let px = W.SIZE; px >= W.MIN; px--) if(measure(ws.join(' '), px) <= W.WIDE) return { px: px, rows: [lay(ws, px)] };
  const px = W.MIN, rows = [[]];                           // too long for one row: broken where the words run out of room
  for(const w of ws){ const row = rows[rows.length - 1]; if(row.length && measure(row.concat(w).join(' '), px) > W.WIDE) rows.push([w]); else row.push(w); }
  if(rows.length > 3){ const rest = rows.splice(2); rows[2] = rest[0].slice(0, -1).concat([rest[0][rest[0].length - 1] + '…']); }
  return { px: px, rows: rows.map(r => lay(r, px)) };
}
// How much of a word shows at time t: it was written at `at` (undefined: not yet).
function wordIn(at, t){ return at === undefined ? 0 : clamp01((t - at)/NOWLIGHT.WORDS.IN_S); }
// The lines of one frame, painted over its picture (g: its 400 x 300 space). lines: oldest first, each
// { lay, at: [when each word was written], out: when it began to fade away (or -1) }. blur: the canvas's
// pixels to a card unit (shadows do not follow the canvas's scale).
function paintWords(g, lines, t, reduce, blur){
  const W = NOWLIGHT.WORDS, font = px => W.FONT.replace('{px}', px);
  let rows = 0; for(const l of lines) rows += l.lay.rows.length;
  if(!rows) return;
  let y = 300 - 16, h = 0;
  for(const l of lines) h += l.lay.rows.length*l.lay.px*W.ROW;
  const top = y - h - 18, band = g.createLinearGradient(0, top, 0, 300);   // a soft dark under them, on the picture (the card stays solid)
  band.addColorStop(0, 'rgba(0,0,0,0)'); band.addColorStop(0.45, 'rgba(0,0,0,' + (W.BAND*0.7).toFixed(3) + ')'); band.addColorStop(1, 'rgba(0,0,0,' + W.BAND + ')');
  const shown = lines.reduce((m, l) => Math.max(m, wordIn(l.at[0], t)*(l.out < 0 ? 1 : 1 - clamp01((t - l.out)/W.OUT_S))), 0);   // (it comes with the first word, and goes with the last line)
  if(shown <= 0) return;
  g.save(); g.globalAlpha = shown; g.fillStyle = band; g.fillRect(0, top, 400, 300 - top); g.restore();
  g.save();
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 5*blur; g.shadowOffsetY = 1*blur;
  for(let i = lines.length - 1; i >= 0; i--){             // the newest at the foot, the older ones above it
    const l = lines[i], lay = l.lay, gone = l.out < 0 ? 1 : 1 - clamp01((t - l.out)/W.OUT_S), level = (i === lines.length - 1 ? 1 : W.OLD)*gone;
    g.font = font(lay.px);
    let k = 0;
    const counted = lay.rows.map(r => { const from = k; k += r.length; return from; });
    for(let r = lay.rows.length - 1; r >= 0; r--){
      lay.rows[r].forEach((wd, j) => {
        const a = wordIn(l.at[counted[r] + j], t);
        if(a <= 0) return;
        const ease = a*a*(3 - 2*a);
        g.fillStyle = 'rgba(' + W.INK.join(',') + ',' + (level*ease).toFixed(3) + ')';
        g.fillText(wd.w, wd.x, y - (reduce ? 0 : W.RISE*(1 - ease)));
      });
      y -= lay.px*W.ROW;
    }
  }
  g.restore();
}
// Whether a frame's words are still moving (a word coming in, a line fading away): then it is painted again.
function wordsMoving(lines, t){
  const W = NOWLIGHT.WORDS;
  for(const l of lines){
    if(l.out >= 0 && t - l.out < W.OUT_S) return true;
    for(const at of l.at) if(t - at < W.IN_S) return true;
  }
  return false;
}

// ---- The picture cards, alive ---------------------------------------------------
// What moves in each picture card while the light is on it: ALIVE[name].
//   paint(g, ph, m, c)  draws over the picture (already drawn), in its own
//                       400 x 300 space, at the moment m (see STILL). With
//                       m = STILL and ph = 0 it adds nothing and moves
//                       nothing: the card is its picture, as its outline has it.
//   cut                 a card whose thing moves bodily names it here, and the
//                       card is cut in two when its picture arrives (cutOut):
//                       c.fg, the thing (thing() draws it, wherever the story
//                       has it), and c.bg, the picture without it (already
//                       drawn in the picture's place).
//                         box   [x0, y0, x1, y1] round the thing
//                         draw(g) fills what is cut out (how solid: opacity)
//                         dark  [lo, hi]: of that, only what is darker than this (a silhouette)
//                         light [lo, hi]: of that, only what is brighter than this (its lights)
//                         solid(g) more to cut out, whatever its light (after dark or light)
//                         grow  the hole is this much wider than the thing
//   glow                a card whose own lights brighten by themselves (the arch's
//                       runes) names them here, and they are lifted out of the
//                       picture when it arrives (glowOut): c.glow
//                         box   [x0, y0, x1, y1] round them
//                         draw(g) fills where they may be; of that, only what is warm or teal, and brighter than what is round it
//   zoom, rise          the whole picture draws this much nearer, and this far up, through its story
// ← to give a new card a story: an entry here under its name. Without one it
//   draws nearer and a soft light comes up in it (paintPhoto).
function lighter(g){ g.globalCompositeOperation = 'lighter'; }
function plain(g){ g.globalCompositeOperation = 'source-over'; }
function poly(g, pts){ g.moveTo(pts[0][0], pts[0][1]); for(let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); }
// The thing cut out of a card, moved by (dx, dy) and turned about (px, py).
function thing(g, c, dx, dy, turn, px, py, alpha){
  if(!c.fg) return;
  const b = c.box;
  g.save();
  if(alpha !== undefined) g.globalAlpha = alpha;
  dx += c.near || 0;                                       // depth: the thing is nearer than what is behind it
  g.translate(px + dx, py + dy); if(Math.abs(turn) > 1e-9) g.rotate(turn); g.translate(-px, -py);
  g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]);
  g.restore();
}
// Notes that rise along a line, one after another.
function notesAlong(g, P, count, ph, a, s){
  for(let k = 0; k < count; k++){
    const u = (ph + k/count) % 1, al = a*Math.sin(Math.PI*u);
    if(al <= 0.01) continue;
    const p = along(P, u);
    g.fillStyle = g.strokeStyle = 'rgba(255,232,170,' + (0.95*al).toFixed(3) + ')'; g.lineWidth = 1.4*s;
    note(g, p[0] + 5*Math.sin(TAU*(2*u + k/count)), p[1], s);
  }
}
// Rings that spread on water from (x, y), one after another.
function ripples(g, x, y, turns, ph, a, count, r0, r1, flat){
  g.lineWidth = 1;
  for(let k = 0; k < count; k++){
    const u = (turns*ph + k/count) % 1, al = a*(1 - u)*Math.min(1, u*5), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = 'rgba(214,226,255,' + (0.5*al).toFixed(3) + ')';
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// A light's path on water, under (x): short bright lines that widen and narrow.
function waterLight(g, x, y, count, step, wide, ph, a, pulse){
  for(let j = 0; j < count; j++){
    const wd = (wide + j*wide*0.34)*(0.5 + 0.5*Math.sin(TAU*(2*ph + j*0.21)))*(1 + 0.4*pulse);
    g.fillStyle = 'rgba(255,240,206,' + Math.max(0, a*(0.32 - j*0.028)).toFixed(3) + ')'; g.fillRect(x - wd, y + j*step, wd*2, 1.5);
  }
}
const MOON = '255,240,200', GOLD = '255,226,160';
// a string's light: what the bass plucked, or (with no bass) its own soft turn
function stringLight(m, ph, i){ return clamp01(m.strings[i] + (0.2 + 0.6*m.quiet)*Math.pow(0.5 + 0.5*Math.cos(TAU*(ph - i/4)), 6)); }

const PIANO_DUST = [[250, 136], [264, 122], [282, 110], [300, 96], [314, 76]], PIANO_NOTES = [[256, 118], [246, 96], [254, 72], [244, 50], [252, 30]];
const CANDLE_SPARKS = [[201, 92], [204, 80], [215, 72], [234, 62], [258, 50], [286, 40]];
const DANCE_MOTES = moteList(303, 9, 110, 290, 150, 226);
const RAIN_LIGHTS = [[311, 56, 24, '255,226,170'], [33, 107, 15, '130,220,226'], [288, 92, 13, '130,220,226'], [188, 92, 11, '255,214,150'], [176, 192, 15, '255,214,150'], [138, 205, 14, '250,190,230'],
                     [151, 234, 14, '130,220,226'], [76, 220, 12, '255,214,150'], [356, 212, 14, '130,220,226'], [306, 180, 11, '255,214,150'], [346, 247, 14, '250,190,230'], [78, 160, 12, '250,190,230']];
const RAIN_DROPS = (function(){
  const r = rng(404), list = [];
  for(let j = 0; j < 10; j++){ const low = j % 4 > 1; list.push({ x: (j % 2 ? 214 : 20) + r()*168, y0: (low ? 150 : 16) + r()*26, y1: (low ? 270 : 130) - r()*10, p: r(), k: j % 3 ? 1 : 2 }); }
  return list;
})();
const RECORD_TRAIL = [[190, 172], [180, 152], [168, 128], [154, 102], [141, 78]];
const LAKE_BOAT = [[200, 173.5], [224, 219.5], [248, 219.5], [233, 241.5], [167, 241.5], [152, 219.5], [176, 219.5]];
const CLOUD_WAKE = [[92, 205, 20, '226,200,226', 0.2], [116, 196, 22, '236,210,230', 0.22], [140, 206, 19, '226,200,226', 0.2], [104, 182, 15, '150,130,170', 0.16], [130, 186, 16, '236,210,230', 0.14], [80, 190, 14, '150,130,170', 0.14]];
const MILKY = [[112, 200], [150, 168], [182, 140], [212, 118], [246, 92], [276, 70], [304, 50], [330, 28]];
const FLIES = (function(){                                 // the fireflies: where each begins in the jar, and where it goes
  const r = rng(1010), list = [];
  for(let j = 0; j < 10; j++) list.push({ sx: 176 + 50*r(), sy: 158 + 70*r(), mx: 190 + 22*r(), ex: 36 + 328*r(), ey: 28 + 112*r(), d: 0.04 + 0.05*j, p: r(), q: r(), k: 1 + (j % 2) });
  return list;
})();
const VIOLIN_NOTES = [[125.5, 100], [280, 97], [111, 140], [301, 149.5]], VIOLIN_RISE = [[214, 168], [232, 146], [226, 120], [242, 96], [236, 70]];
const PEAK_TRAIL = [[301, 36], [272, 51], [238, 68], [196, 90]];
const TAPE_SWIRL = [[212, 212], [250, 222], [285, 205], [302, 172], [288, 146], [256, 122], [238, 96], [246, 72], [272, 58], [300, 60]];
// the hourglass: its outline, and the two places beside its neck where the sky shows between glass and post
const HOURGLASS = [[131, 88], [134, 80.5], [144.5, 72.5], [163.5, 64], [186.5, 58], [210, 56.5], [227.5, 58], [234, 62.5], [235.2, 69], [232.5, 74.5], [232, 79], [234.5, 90], [238.5, 109], [242.5, 128], [247, 139], [248, 147],
                   [250, 162], [253.5, 181], [257.5, 200], [260.5, 208.5], [266.5, 212.5], [268, 216], [266.5, 224], [258.5, 232], [243, 240], [220, 246.5], [196.5, 249.5], [177, 248.5], [167, 243.5], [165, 237],
                   [167.5, 231], [168.5, 223.5], [164.5, 208.5], [159.5, 189], [155.8, 174], [152.8, 162], [149, 147], [145.3, 128], [141.8, 109], [139, 97.5], [138.5, 93], [132.5, 91.5]];
const HOURGLASS_GAPS = [[[153.8, 118], [157.1, 130], [159.8, 140], [164.2, 150], [166.8, 160], [168.3, 170], [169.6, 180], [171.3, 190], [172.4, 196], [173.8, 190], [176.5, 180], [182.2, 170], [190.5, 160], [193.2, 155], [191.5, 150], [179, 140], [166, 130], [157.6, 121]],
                        [[226.3, 114], [223.8, 120], [217.3, 130], [210.1, 140], [205.8, 150], [205.5, 155], [211.6, 160], [228.8, 170], [238.5, 178.5], [240.5, 172], [237.2, 160], [234.8, 150], [233.8, 140], [231.7, 130], [230, 120], [227.6, 112]]];
const HOURGLASS_WAVE = [[[56, 197], [98, 192], [134, 186], [160, 173], [186, 158]], [[214, 146], [234, 129], [262, 118], [298, 119], [336, 107], [352, 92]]];
const CLOUD_BOAT = [[73, 157], [129, 167.5], [152.5, 131], [176.5, 161], [225.5, 145], [199.5, 208], [178, 214.5], [154, 216.5], [127, 218.5], [110, 218.5]];
const BOAT_SWIRL = [[196, 150], [222, 128], [256, 132], [288, 127], [320, 117], [346, 94]];
const BALLOONS = [[71, 236, 30, '255,226,150'], [36.5, 193, 19, '236,180,236'], [126, 190, 19, '255,196,200'], [145, 242, 20, '150,230,226'], [196, 172, 14, '150,230,226'], [138.5, 133, 11.5, '150,226,230'], [242.3, 139.2, 12, '255,226,150'],
                  [175, 87, 7.5, '255,226,150'], [234.6, 86.2, 9.5, '150,226,230'], [348, 43.8, 10, '255,190,200'], [355.8, 75.8, 7, '200,170,240'], [325, 90.4, 8, '255,226,150'], [214.6, 120.8, 7.5, '240,180,220'], [278.8, 132.3, 7, '200,170,240'], [213, 220, 10, '255,226,150']];
const BOKEH = moteList(1616, 8, 30, 370, 60, 280);
const SKY13 = [[140, 50.5], [353, 39], [240.5, 33.5], [79.5, 35], [45, 53.5], [111, 80.5]];   // the stars the last four cards share
// the six cards after them (17-22)
const TRAIN_STEAM = [[242, 142], [230, 132], [212, 126], [190, 122], [164, 118], [138, 114]];
const TRAIN_WINDOWS = [[131, 151], [146, 151], [160, 151], [172, 151], [188, 151], [203, 151]];
const LAMP_MOTHS = moteList(1818, 6, 92, 124, 92, 126), MEADOW = moteList(1819, 7, 20, 230, 205, 262);
const SCOPE_STARS = [[192, 47], [224, 58], [248, 80], [288, 88], [279, 108], [247, 100], [248, 80]];
const PLANE = [[184, 127], [232, 116], [204, 145], [196, 141]];
const PLANE_TRAIL = [[200, 137], [180, 146], [158, 156], [134, 164], [108, 172], [84, 175], [62, 169], [54, 157], [70, 148], [90, 151]];
const SWING_MOTES = moteList(2222, 7, 150, 250, 120, 210);
// the shapes of the layers that stand nearer than their pictures' skies
const VIOLIN = [[112, 117], [119, 111], [131, 110], [143, 117], [178, 140], [190, 139], [201, 155], [224, 157], [241, 169], [245, 185], [239, 203], [227, 212], [210, 212], [198, 205], [192, 193], [172, 181], [159, 172], [121, 133], [112, 126]];
const TAPE = [[69, 123], [200, 95], [232, 171], [99, 217]];
const TAPE_RIBBON = [[152, 201], [161, 216], [150, 232], [148, 243], [158, 248], [180, 242], [200, 224], [214, 213], [234, 198], [251, 195], [261, 202], [255, 216], [228, 224], [208, 222], [195, 214], [184, 198], [183, 186]];
const TRAIN = [[123, 148], [209, 148], [210, 149], [213, 144], [225, 144], [225, 149], [240, 149], [240, 142], [247, 142], [247, 149], [251, 151], [251, 159], [123, 159]];

// the five by the forest pond (23-27)
// The picture's own water inside box, its rows slid a little one against another: a slow ripple (more toward the near side).
function waterRows(g, pic, box, ph, amp){
  if(amp <= 0.01) return;
  const s = pic.width/400, sy = pic.height/300, st = pic.width > 400 ? 2.5 : 5, w = box[2] - box[0];   // (half the rows on a phone: each is a drawing of its own, and Safari takes its time over one)
  for(let y = box[1]; y < box[3]; y += st){
    const d = (y - box[1])/(box[3] - box[1]), dx = amp*(0.35 + 0.65*d)*Math.min(1, d*6)*(Math.sin(TAU*(2*ph + y*0.083)) + 0.5*Math.sin(TAU*(3*ph - y*0.137)));
    g.drawImage(pic, (box[0] - dx)*s, y*sy, w*s, st*sy, box[0], y, w, st + 0.3);
  }
}
// A ring on the water for each beat (rings: how old each is, in seconds).
function beatRings(g, x, y, rings, a, r0, r1, flat){
  if(!rings || a <= 0.01) return;
  for(const t of rings){
    const u = t/NOWLIGHT.MOMENT.RING_S, al = a*(1 - u)*Math.min(1, u*6), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = 'rgba(226,232,255,' + (0.6*al).toFixed(3) + ')'; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// A few warm fireflies, slow: spots are [x, y, how far across, how far up, how many].
function warmFlies(g, ph, a, spots){
  if(a <= 0.01) return;
  lighter(g);
  spots.forEach((q, i) => { for(let j = 0; j < q[4]; j++){
    const o = i*0.31 + j*0.43, x = q[0] + q[2]*(0.5*Math.sin(TAU*(ph + o)) + 0.8*(frac(o*2.7) - 0.5)), y = q[1] + q[3]*(0.5*Math.cos(TAU*(ph + o*1.7)) + 0.8*(frac(o*3.9) - 0.5));
    const b = a*(0.45 + 0.55*(0.5 + 0.5*Math.sin(TAU*(ph + o*2.3))));
    softLight(g, x, y, 7, '255,165,50', 0.55*b); softLight(g, x, y, 2.4, '255,200,90', b);
  } });
  plain(g);
}
// One of several things on a card's cut-out layer (b: the box round it, in the card), moved by (dx, dy), z times its size.
function piece(g, c, b, dx, dy, z, al){
  const k = c.fg.width/(c.box[2] - c.box[0]), ky = c.fg.height/(c.box[3] - c.box[1]), w = b[2] - b[0], h = b[3] - b[1];
  g.save(); if(al !== undefined) g.globalAlpha = al;
  g.drawImage(c.fg, (b[0] - c.box[0])*k, (b[1] - c.box[1])*ky, w*k, h*ky, b[0] + dx, b[1] + dy, w*z, h*z); g.restore();
}
function boxOf(P, pad){ const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min.apply(null, x) - pad, Math.min.apply(null, y) - pad, Math.max.apply(null, x) + pad, Math.max.apply(null, y) + pad]; }
const DOCK_BOAT = [[-23.6, -7.6], [-10, -2], [0, -20.8], [10, -2], [23.6, -7.6], [13.4, 9.6], [-13.4, 9.6]].map(p => [312 + 1.12*p[0], 231 + 1.12*p[1]]);
const RUNES = [[135, 106, 7, 13], [143, 92, 8, 10], [157, 76, 10, 9], [176, 66, 9, 7], [200, 62, 10, 11], [224, 66, 9, 7], [238, 74, 10, 9], [257, 92, 8, 10], [265, 107, 7, 12]];
const ARCH_POND = [152, 174, 248, 239];                   // the pond, as seen between its pillars
const POND_LANTERNS = [[[98, 232], [103, 227], [111, 225.3], [119, 227], [124.5, 232], [121.5, 255], [118, 259], [112, 261], [103, 259.5], [100.5, 255]],
                       [[165.6, 208], [170, 205], [176, 204], [181, 205.3], [184.8, 209], [182.2, 226], [176, 229.2], [169.8, 227.6], [168, 225]],
                       [[228.6, 239], [235, 234], [243, 232], [251, 234], [258.4, 240], [254.6, 264], [252.4, 268], [243, 270.3], [234.4, 268], [231.6, 264]],
                       [[277.4, 216], [282, 212], [288, 210.8], [294, 212.3], [298.6, 217], [296, 235], [293.6, 237.4], [288, 238.3], [281.6, 236.6], [279.4, 234]],
                       [[222.6, 191], [226, 188.3], [229, 187.5], [232.4, 188.4], [235.6, 191], [233.6, 201], [229, 202.8], [224.6, 201]]];
const POND_BOXES = POND_LANTERNS.map(P => boxOf(P, 1));
const POND_RISE = [[150, 172, 0.8, 0], [252, 170, 0.95, 1.6], [196, 172, 0.7, 3.2]];   // the lanterns a big drop lets go: from where on the water, their size, and how many seconds after it
const PATH_LANTERNS = [[104, 250, 1, 0], [215, 220, 0.52, 0.37], [290, 199, 0.4, 0.71]];   // x, y, size, and where in its flicker each is
const BRIDGE_LANTERNS = [[91.5, 147.5, 1], [119.5, 147.5, 1.1], [276, 149, 0.7], [307.6, 148.5, 0.95]], BRIDGE_MIRROR = [[91.5, 270, 0.9], [119.5, 282, 1], [306.5, 256, 0.8]];
const BRIDGE_WATER = [158, 206, 262, 241], BRIDGE_DEEP = [84, 241, 322, 296];   // the water under its arch, and the water before it, where its reflection lies

// the last ride (28): a Ferris wheel and a carousel in a snowy park, before the flats
const WHEEL = [261, 151.3, 50.3];                         // the rim's middle and its radius (the hub sits a little left of it: the wheel is seen a touch from the side)
const WHEEL_TURN = 15*Math.PI/180;                        // ← how far it turns while the light is on it (the whole story: about ten seconds at 62 BPM)
const WHEEL_CARS = [[263.2, 105.7], [280.3, 109.5], [294.5, 118.8], [305.5, 131.1], [312.2, 145.7], [313.2, 162.6], [308.6, 177.2], [299.4, 190.3], [286.8, 198.8], [272.5, 202.6],
                    [257.2, 203.4], [243.1, 198.8], [230.2, 190.3], [220.6, 180.3], [214, 166.5], [212.6, 152.6], [214.5, 138], [220.9, 124.9], [232.2, 114.2], [246.5, 106.9]];
const CAR_BOX = [-4, -4.6, 4, 4.4];                       // a car, round its middle (it hangs from the rim, and stays upright as the wheel turns)
const WHEEL_LEGS = [[[255.6, 150], [259, 150], [232.6, 211.5], [228.4, 211.5]], [[256.8, 152], [259.4, 152], [240.6, 202], [237.6, 202]],
                    [[257.6, 150], [260.6, 150], [279.4, 220.5], [275.6, 220.5]], [[258.4, 152], [261, 152], [283.6, 209.5], [280.6, 209.5]]];
const WHEEL_SPOKE = 2*Math.PI/20;                         // its twenty spokes: the chase steps one of them a beat
const CHASE_S = 0.6;                                      // seconds the chase glides a step (under the beats' shortest gap, two turns of the glow: so it never steps back)
const CAROUSEL = [127.5, 251.5, 33, 16.5];                // the ring of lights under its canopy
const RIDE_LAMPS = [[23.3, 277.5, 1, 0], [222.5, 240.6, 0.9, 0.37], [353.6, 246.5, 0.9, 0.71]];   // x, y, size, and where in its breath each is
// a few windows that go out, or come on, once each while the light is on the card: x0, y0, x1, y1, lit at first, when (in its story)
const RIDE_WINDOWS = [[344, 72.5, 349.6, 77, 1, 0.16], [355.8, 55.1, 361.6, 59.8, 0, 0.3], [64.2, 67.5, 68.4, 71.3, 1, 0.44], [363, 72.2, 368.2, 76.8, 0, 0.58], [56.1, 82, 58.9, 85, 0, 0.72], [358, 89.2, 362.2, 93.2, 1, 0.86]];
const SNOW = (function(){                                 // the flakes: three depths, and the extra ones a drop brings
  const r = rng(2828), list = [];
  const add = (n, size, fall, a, extra) => { for(let j = 0; j < n; j++) list.push({ x: r()*412 - 6, y: -8 + (fall < 300 ? r()*(300 - fall) : 0), fall: fall, s: size*(0.8 + 0.4*r()), a: a, p: r(), w: 2 + 3*r(), q: r(), extra: extra, small: j % 2 }); };
  add(16, 0.55, 120, 0.5, 0); add(14, 0.95, 210, 0.62, 0); add(10, 1.5, 318, 0.75, 0);
  add(16, 0.6, 140, 0.5, 1); add(14, 1, 230, 0.62, 1); add(10, 1.6, 318, 0.75, 1);
  return list;
})();
// Where the band of bulbs is (in spokes): one further a beat, gliding there over CHASE_S.
function chaseStep(beats, age){ return (beats || 0) - 1 + sstep(0, 1, (age === undefined ? 9 : age)/CHASE_S); }
// The wheel's turn: a point of it at (x, y), turned by t about its middle.
function wheelAt(x, y, t){ const dx = x - WHEEL[0], dy = y - WHEEL[1], c = Math.cos(t), s = Math.sin(t); return [WHEEL[0] + dx*c - dy*s, WHEEL[1] + dx*s + dy*c]; }
// The wheel's layers, made once from its cut: the rim and spokes without the cars, each car alone, and the legs (they stand in front and do not turn).
function wheelParts(doc, c){
  if(c.ride) return c.ride;
  const k = c.fg.width/(c.box[2] - c.box[0]), ky = c.fg.height/(c.box[3] - c.box[1]);
  const ring = doc.createElement('canvas'); ring.width = c.fg.width; ring.height = c.fg.height;
  const rg = ring.getContext('2d'); rg.drawImage(c.fg, 0, 0);
  rg.globalCompositeOperation = 'destination-out';
  for(const q of WHEEL_CARS) rg.fillRect((q[0] + CAR_BOX[0] - c.box[0])*k, (q[1] + CAR_BOX[1] - c.box[1])*ky, (CAR_BOX[2] - CAR_BOX[0])*k, (CAR_BOX[3] - CAR_BOX[1])*ky);
  const lb = [226, 148, 286, 222], s = c.bg.width/400, sy = c.bg.height/300;
  const legs = doc.createElement('canvas'); legs.width = Math.ceil((lb[2] - lb[0])*s); legs.height = Math.ceil((lb[3] - lb[1])*sy);
  const lg = legs.getContext('2d');
  lg.drawImage(c.bg, lb[0]*s, lb[1]*sy, legs.width, legs.height, 0, 0, legs.width, legs.height);
  lg.drawImage(c.fg, (c.box[0] - lb[0])*s, (c.box[1] - lb[1])*sy, (c.box[2] - c.box[0])*s, (c.box[3] - c.box[1])*sy);   // (the picture as it was there: its healed place is paler)
  lg.globalCompositeOperation = 'destination-in'; lg.setTransform(s, 0, 0, sy, -lb[0]*s, -lb[1]*sy);
  lg.beginPath(); WHEEL_LEGS.forEach(P => poly(lg, P)); lg.fill();
  const cars = doc.createElement('canvas'); cars.width = c.fg.width; cars.height = c.fg.height;
  const cg = cars.getContext('2d'), cw = (CAR_BOX[2] - CAR_BOX[0])*k, ch = (CAR_BOX[3] - CAR_BOX[1])*ky;
  for(const q of WHEEL_CARS){
    const x = (q[0] - c.box[0])*k, y = (q[1] - c.box[1])*ky, gr = cg.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cg.save(); cg.translate(x, y + 0.2*ky); cg.scale(cw*0.56, ch*0.56); cg.fillStyle = gr; cg.fillRect(-1, -1, 2, 2); cg.restore();
  }
  cg.globalCompositeOperation = 'source-in'; cg.drawImage(c.fg, 0, 0);
  c.ride = { ring: ring, cars: cars, legs: legs, legBox: lb };
  return c.ride;
}

const ALIVE = {
  // a piano on a cloud: a light runs along its keys, gold dust and notes rise from its strings toward the Moon
  '01-piano-on-cloud': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse, k = 0.5 - 0.5*Math.cos(TAU*2*ph);
    lighter(g);
    softLight(g, 320, 62, 52 + 16*p, MOON, a*(0.1 + 0.22*p));                          // the Moon's halo, with the bass
    softLight(g, 121 + 63*k, 160.5 + 14.5*k, 13 + 5*p, '255,236,196', a*(0.3 + 0.4*p));   // along the keys, there and back
    softLight(g, 262, 122, 34 + 12*p, '255,206,140', a*(0.12 + 0.22*p));               // the warmth under the lid
    plain(g);
    dust(g, PIANO_DUST, 9, ph, GOLD, a);
    notesAlong(g, PIANO_NOTES, 3, ph, a, 1.1 + 0.3*m.bloom);                           // (larger in a solo)
    softLight(g, 200, 236, 120, '255,206,170', a*(0.05 + 0.07*(0.5 - 0.5*Math.cos(TAU*ph)) + 0.08*p));   // the cloud breathes under it
    twinkles(g, [[45, 54.5], [140, 50.5], [240.5, 33.5], [92, 88], [357, 87.5], [241.5, 107]], ph, a);
  } },
  // a candle on a cloud: its flame leans this way and that, its light swells with the bass, sparks rise along its smoke
  '02-candle-on-cloud': {
    cut: { box: [184, 84, 216, 134], draw: function(g){
      g.save(); g.translate(200, 110); g.scale(1, 2.1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 10.5); gr.addColorStop(0, '#fff'); gr.addColorStop(0.55, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-11, -11, 22, 22); g.restore();
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, lean = 0.15*Math.sin(TAU*3*ph) + 0.08*Math.sin(TAU*5*ph), tall = 1 + 0.12*Math.sin(TAU*2*ph) + 0.1*p*a, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      if(c.fg){ const b = c.box; g.save(); g.translate(200, 126); g.transform(1, 0, -lean, tall, 0, 0); g.translate(-200, -126); g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore(); }   // the flame, leaning from its foot
      lighter(g);
      softLight(g, 200 + 16*lean, 112, 52 + 30*breathe + 20*p, '255,206,140', a*(0.08 + 0.12*breathe + 0.24*p));   // its light breathes, and swells with the bass
      softLight(g, 200, 214, 100, '255,214,160', a*(0.05 + 0.14*breathe + 0.1*p));     // ...on the cloud under it
      softLight(g, 321, 57, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
      plain(g);
      dust(g, CANDLE_SPARKS, 12, ph, '255,236,196', a, 1.2, 4);
      twinkles(g, [[56.5, 23.5], [201, 44.5], [298, 22.5], [95, 117.5], [352.5, 17], [228.5, 57]], ph, a);
    } },
  // a dance in the moonlight: the two sway, a slow waltz (one sway in four seconds); the Moon swells with the bass
  '03-moonlight-dance': {
    cut: { box: [166, 134, 250, 226], dark: [60, 130], grow: 1.5, draw: function(g){
      const gr = g.createLinearGradient(0, 219, 0, 225.5); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(166, 134, 84, 92);                                  // (their feet stay on the hill)
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse;
      lighter(g);
      const breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      softLight(g, 200, 130, 100 + 26*breathe + 12*p, MOON, a*(0.05 + 0.09*breathe + 0.12*p + 0.1*m.bloom));
      plain(g);
      thing(g, c, 0, 0, 0.034*Math.sin(TAU*2*ph), 204, 228);
      motes(g, DANCE_MOTES, ph, '255,240,206', 0.85*a);                                // fireflies about them
      twinkles(g, [[132, 62.5], [32, 82.5], [236.5, 60.5], [373, 79.5], [58.5, 104]], ph, a);
    } },
  // rain on a window: drops run down the glass, the lights beyond it swell one after another, and with the bass
  '04-rain-on-window': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    RAIN_LIGHTS.forEach((b, j) => softLight(g, b[0], b[1], b[2]*(1.5 + 0.3*p), b[3], a*(0.07 + 0.2*swell(ph + j/RAIN_LIGHTS.length) + 0.16*m.strings[j % 4] + 0.1*p)));
    plain(g);
    for(const d of RAIN_DROPS){
      const u = (d.k*ph + d.p) % 1, y = d.y0 + (d.y1 - d.y0)*(0.25*u + 0.75*u*u), x = d.x + 0.8*Math.sin(TAU*(3*u + d.p)), al = a*Math.min(1, u*6)*Math.min(1, (1 - u)*4);
      if(al <= 0.01) continue;
      const tr = g.createLinearGradient(d.x, y - 14, d.x, y);
      tr.addColorStop(0, 'rgba(220,232,255,0)'); tr.addColorStop(1, 'rgba(220,232,255,' + (0.5*al).toFixed(3) + ')');
      g.strokeStyle = tr; g.lineWidth = 1.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(d.x, y - 14); g.lineTo(x, y); g.stroke();
      g.fillStyle = 'rgba(240,246,255,' + (0.85*al).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill();
    }
  } },
  // a record player in the sky: the record turns (two soft glints go round on it), notes and gold dust rise from it
  '05-record-player-in-the-sky': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    softLight(g, 67, 52, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 200, 240, 84, '226,206,255', a*(0.04 + 0.12*p));                      // the cloud under it, with the bass
    g.save(); g.translate(194.5, 187); g.scale(1, 11.2/52);
    g.beginPath(); g.arc(0, 0, 51, 0, TAU); g.arc(0, 0, 10.5, 0, TAU, true); g.clip('evenodd');
    g.rotate(TAU*((2*ph) % 1));
    for(const s of [0, Math.PI]) for(const [half, al] of [[0.34, 0.24], [0.1, 0.3]]){
      g.fillStyle = 'rgba(255,244,224,' + (al*a).toFixed(3) + ')'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 52, s - half, s + half); g.closePath(); g.fill();
    }
    g.restore();
    plain(g);
    dust(g, RECORD_TRAIL, 8, ph, GOLD, a);
    notesAlong(g, RECORD_TRAIL, 3, ph, a, 1.2 + 0.3*m.bloom);
    g.fillStyle = 'rgba(255,240,200,' + (0.85*a).toFixed(3) + ')'; g.beginPath(); g.arc(195 + 38*Math.cos(TAU*2*ph), 187 + 8*Math.sin(TAU*2*ph), 2, 0, TAU); g.fill();   // a glint going round on the record
    twinkles(g, [[293, 95], [82, 15.5], [186.5, 100], [38.5, 37], [285.5, 39.5], [120, 58.5]], ph, a);
  } },
  // a lighthouse: its beam swings a little about where it is painted, lamp and beam brighter with the bass; the Moon's path on the sea shimmers
  '06-lighthouse-night': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*2*ph);
    lighter(g);
        shimmer(g, 6, 222, 228, 292, ph, a*(0.8 + 0.4*p), 30, '190,214,255');              // the sea shimmers
    const ang = Math.PI + 0.27 + 0.14*Math.sin(TAU*ph), ex = 301.5 + 300*Math.cos(ang), ey = 99 + 300*Math.sin(ang), sx = -Math.sin(ang)*24, sy = Math.cos(ang)*24;
    const gr = g.createLinearGradient(301.5, 99, ex, ey);
    gr.addColorStop(0, 'rgba(255,236,180,' + (a*(0.1 + 0.22*p)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(301.5, 96); g.lineTo(ex + sx, ey + sy); g.lineTo(ex - sx, ey - sy); g.lineTo(301.5, 102); g.closePath(); g.fill();
    softLight(g, 301.5, 100, 24 + 14*breathe + 16*p, '255,232,160', a*(0.3 + 0.2*breathe + 0.4*p));   // the lamp breathes
    softLight(g, 68, 50, 44 + 8*p, MOON, a*(0.06 + 0.1*p));
    waterLight(g, 75, 228, 8, 7.4, 5, ph, a, p);
    plain(g);
    twinkles(g, [[304, 46], [374.5, 92], [36.5, 94.5], [24, 47.5], [348.5, 68], [139.5, 15]], ph, a);
  } },
  // a paper boat on a moonlit lake: it sails across, rings spread from it, the Moon's path on the water shimmers
  '07-paper-boat-moon-lake': {
    cut: { box: [149, 170, 251, 245], grow: 4, rows: true, draw: function(g){ g.beginPath(); poly(g, LAKE_BOAT); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.06, 0.96, m.w) : 0, x = 66*go;
      lighter(g);
      softLight(g, 200, 82, 60 + 14*p, MOON, a*(0.08 + 0.18*p));
      waterLight(g, 200, 246, 7, 6.5, 9, ph, a, p);
      for(let j = 0; j < 6; j++){                                                       // ...and where the boat lay, once it has sailed on (so the water it leaves is water)
        const wd = (4 + j*1.6)*(0.55 + 0.45*Math.sin(TAU*(2*ph + j*0.27)));
        g.fillStyle = 'rgba(255,240,206,' + (0.2*Math.min(1, go*5)).toFixed(3) + ')'; g.fillRect(200 + 5*Math.sin(j*2.3) - wd, 187 + j*9.5, wd*2, 1.4);
      }
      plain(g);
      ripples(g, 200 + x, 242, 2, ph, a, 3, 30, 78, 0.11);
      for(let k = 0; k < 5; k++){                                                       // its wake: short lines on the water behind it, while it is under way
        const u = (2*ph + k/5) % 1;
        g.fillStyle = 'rgba(214,226,255,' + (1.6*a*go*(1 - go)*(1 - u)).toFixed(3) + ')'; g.fillRect(153 + x - 34*u - k*5, 238 + (k % 3)*3, 14, 1.1);
      }
      thing(g, c, x, 1.3*Math.sin(TAU*2*ph), 0.02*Math.sin(TAU*3*ph), 200, 232);       // the boat, bobbing
      twinkles(g, [[191, 24], [73, 96.5], [294, 100.5], [317, 54.5], [95.5, 214], [275.5, 228]], ph, a);
    } },
  // a hot-air balloon at dusk: it rises, gently, and sways; its burner glows with the bass
  '08-hot-air-balloon-dusk': {
    cut: { box: [127, 39, 247, 209], grow: 5, rows: true, draw: function(g){
      g.beginPath(); g.moveTo(187, 41); g.bezierCurveTo(220, 41, 244, 68, 244, 102); g.bezierCurveTo(244, 135, 216, 160, 205, 176); g.lineTo(198.5, 190); g.lineTo(198.5, 207); g.lineTo(175, 207); g.lineTo(175, 190); g.lineTo(169.5, 176);
      g.bezierCurveTo(158, 160, 129.5, 137, 129.5, 104); g.bezierCurveTo(129.5, 68, 154, 41, 187, 41); g.closePath(); g.fill();
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, x = c.fg ? 4.5*Math.sin(TAU*ph) : 0, y = c.fg ? -30*sstep(0.05, 0.97, m.w) : 0, turn = c.fg ? 0.04*Math.sin(TAU*ph) : 0;
      thing(g, c, x, y, turn, 187, 104);
      lighter(g);
      softLight(g, 187 + x - 79*turn, 181 + y, 15 + 10*p, '255,196,120', a*(0.25 + 0.5*p));   // the burner
      softLight(g, 187 + x, 108 + y, 62, '255,226,180', a*(0.04 + 0.14*p));            // ...lights it from inside
      plain(g);
      twinkles(g, [[199, 26.5], [111, 83], [351, 83.5], [258.5, 58], [43, 78.5], [252, 141], [334.5, 193.5]], ph, a);
    } },
  // a telescope under the Milky Way: a shooting star crosses it, half way through (in a solo, a second); its stars sparkle
  '09-telescope-milky-way': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, k = along(MILKY, 0.5 - 0.5*Math.cos(TAU*ph));
    lighter(g);
    softLight(g, k[0], k[1], 60 + 14*p, '206,190,255', a*(0.1 + 0.14*p));              // a soft light travels up the Milky Way and back
    plain(g);
    MILKY.forEach((q, j) => { const s = swell(ph + 0.5 + j/MILKY.length); glint(g, q[0] + 9*Math.sin(j*2.4), q[1] + 7*Math.cos(j*1.7), 2 + 7*s, 0.95*s*a); });
    shoot(g, 40, 20, 170, 100, ((ph % 1) - 0.3)/0.4, a, 58);                            // a meteor each time round
    shoot(g, 118, 34, 322, 128, (m.w - 0.4)/0.12, a, 54 + 22*m.bloom);
    shoot(g, 176, 18, 356, 92, (m.w - 0.62)/0.1, a*m.bloom, 44);
    glint(g, 291.5, 150.5, 3 + 5*p, a*(0.25 + 0.6*p));                                 // the telescope's glass catches the light
    twinkles(g, [[87.5, 138], [209, 33.5], [373, 145], [342, 80], [360, 32.5], [99.5, 40]], ph, a);
  } },
  // fireflies in a jar: one after another they leave it and wander off, each blinking slowly; the jar's light swells with the bass
  '10-fireflies-in-a-jar': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
    lighter(g);
    softLight(g, 200, 190, 62 + 22*breathe + 12*p, '255,232,160', a*(0.05 + 0.09*breathe + 0.15*p));
    softLight(g, 323, 47, 40, MOON, a*0.07);
    for(const f of FLIES){
      const t = sstep(f.d, f.d + 0.42, m.w), q = along([[f.sx, f.sy], [f.mx, 150], [f.mx, 118], [f.ex, f.ey]], t);
      const b = a*(0.3 + 0.7*(0.5 + 0.5*Math.sin(TAU*(f.k*ph + f.p)))), x = q[0] + (2 + 4*t)*Math.sin(TAU*(ph + f.q)), y = q[1] + (2 + 3*t)*Math.cos(TAU*(ph + f.p));
      softLight(g, x, y, 7 + 3*m.bloom, '255,236,150', 0.55*b);
      g.fillStyle = 'rgba(255,250,214,' + b.toFixed(3) + ')'; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill();
    }
    plain(g);
    twinkles(g, [[135.5, 18.5], [168, 55], [337.5, 133.5], [28, 134]], ph, a);
  } },
  // a violin on a cloud: each turn of the bass sounds its next string, its notes glow one after another, new ones rise from it
  '11-violin-on-cloud': {
    cut: { box: [108, 106, 290, 230], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, VIOLIN); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(151, 226); g.lineTo(285, 136); g.stroke(); } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, rock = c.fg ? 0.033*Math.sin(TAU*2*ph) : 0, lift = c.fg ? -2*Math.sin(TAU*ph) : 0;
    thing(g, c, 0, lift, rock, 205, 195);                                               // it rocks on its cloud, as if played
    g.save(); g.translate(205 + (c.near || 0), 195 + lift); g.rotate(rock); g.translate(-205, -195);
    lighter(g);
    softLight(g, 60, 50, 44 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 207, 178, 50 + 12*p, '255,196,130', a*(0.05 + 0.16*p));               // its own warmth, with the bass
    VIOLIN_NOTES.forEach((q, j) => softLight(g, q[0], q[1], 13, '255,226,150', a*(0.5*swell(ph + j/4) + 0.3*m.strings[j])));
    g.lineCap = 'round';
    for(let i = 0; i < 4; i++){
      const s = stringLight(m, ph, i), o = i - 1.5;
      g.strokeStyle = 'rgba(255,226,170,' + (a*(0.1 + 0.6*s)).toFixed(3) + ')'; g.lineWidth = 0.5 + 0.7*s;
      g.beginPath(); g.moveTo(131 - 0.544*o, 125 + 0.84*o); g.lineTo(236 - 0.544*o, 193 + 0.84*o); g.stroke();
    }
    g.restore();
    plain(g);
    notesAlong(g, VIOLIN_RISE, 3, ph, a, 0.8 + 0.3*m.bloom);
    twinkles(g, [[175.5, 110.5], [271.5, 120.5], [266.5, 33], [15, 54.5]], ph, a);
  } },
  // a shooting star over mountains: mist drifts between the ranges, sparks fall back along the star's tail, and a second star crosses beside it
  '12-shooting-star-mountains': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    g.save(); g.translate(0, 190); g.scale(1, 0.3); g.translate(0, -190);
    softLight(g, 210, 190, 170, '255,170,190', a*(0.06 + 0.14*p));                     // the last light on the horizon, with the bass
    g.restore();
    plain(g);
    for(let j = 0; j < 3; j++){
      const my = 200 + j*24, mx = 70 + j*130 + 75*Math.sin(TAU*(ph + j*0.37));
      g.save(); g.translate(0, my); g.scale(1, 0.2); g.translate(0, -my); softLight(g, mx, my, 130, '226,210,255', 0.3*a); g.restore();
    }
    shoot(g, 372, 20, 60, 150, ((ph % 1) - 0.22)/0.56, a, 92);                         // a comet crosses, slowly
    dust(g, PEAK_TRAIL, 8, ph, '255,250,235', a, 0.9, 1.5);
    glint(g, 300, 36.5, 5 + 6*p, a*(0.35 + 0.55*p));                                   // its head flares with the bass
    shoot(g, 30, 98, 136, 44, (m.w - 0.42)/0.12, a, 46 + 24*m.bloom);                  // (longer in a solo)
    twinkles(g, [[119.5, 44], [53, 42.5], [169, 17], [386, 15.5], [328, 93]], ph, a);
  } },
  // a cassette: its reels turn, gold dust travels its ribbon of sound toward the Moon
  '13-cassette-ribbon': {
    cut: { box: [66, 92, 265, 251], grow: 2, draw: function(g){
      g.beginPath(); poly(g, TAPE); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); TAPE_RIBBON.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
    } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, lift = c.fg ? -4*Math.sin(TAU*ph) : 0, tip = c.fg ? 0.03*Math.sin(TAU*2*ph) : 0;
    thing(g, c, 0, lift, tip, 150, 155);                                                // it floats
    lighter(g);
    softLight(g, 315, 62, 46 + 10*p, MOON, a*(0.07 + 0.14*p));
    g.save(); g.translate(150 + (c.near || 0), 155 + lift); g.rotate(tip); g.translate(-150, -155);
    for(const [cx, cy, r] of [[125.4, 153.1, 23], [178.3, 137.7, 18]]){
      g.save(); g.translate(cx, cy); g.rotate(TAU*(ph % 1));
      g.strokeStyle = 'rgba(255,226,180,' + (0.2*a).toFixed(3) + ')'; g.lineWidth = r - 12.5;
      for(const s of [0, Math.PI]){ g.beginPath(); g.arc(0, 0, (r + 12.5)/2, s - 0.4, s + 0.4); g.stroke(); }   // light going round on the spool
      g.fillStyle = 'rgba(255,244,220,' + (0.5*a).toFixed(3) + ')';
      for(let k = 0; k < 6; k++){ g.rotate(TAU/6); g.fillRect(6.4, -0.9, 3.4, 1.8); }                            // ...and the hub's teeth
      g.restore();
    }
    softLight(g, 152, 146, 40, '255,220,170', a*0.14*p);                               // its window, with the bass
    g.restore();
    plain(g);
    dust(g, TAPE_SWIRL, 14, ph, GOLD, a, 1.1, 2.5);
    twinkles(g, SKY13.concat([[271, 190], [312, 142.5]]), ph, a);
  } },
  // an hourglass among the stars: its sand runs; it turns over, slowly; the sand finds its place and runs again
  '14-hourglass-stars': {
    cut: { box: [128, 53, 271, 252], grow: 2, draw: function(g){ g.beginPath(); poly(g, HOURGLASS); poly(g, HOURGLASS_GAPS[0]); poly(g, HOURGLASS_GAPS[1]); g.fill('evenodd'); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, w = m.w;
      const turn = c.fg ? Math.PI*sstep(0.1, 0.44, w) : 0, settle = sstep(0.44, 0.6, w);   // half a turn about its neck; then, as it is the same shape either way up, the picture itself fades back in: the sand is where it belongs
      const up = c.fg ? 1 - sstep(0.07, 0.12, w) + sstep(0.44, 0.52, w) : 1;               // it stands upright: the sand can run
      const more = sstep(0.44, 0.5, w)*(1 - sstep(0.6, 0.78, w));                          // just turned: it pours
      lighter(g); softLight(g, 318, 62, 46 + 10*p, MOON, a*(0.07 + 0.14*p)); plain(g);
      for(const P of HOURGLASS_WAVE) dust(g, P, 7, ph, GOLD, a, 1, 2.5);               // gold dust along the wave of sound behind it
      if(settle < 1) thing(g, c, 0, 0, turn, 200, 152);
      if(settle > 0) thing(g, c, 0, 0, 0, 200, 152, settle);
      for(let j = 0; j < 11; j++){                                                      // star-sand: grains fall from the neck to the pile
        if(j > 5 && more < 0.05) break;
        const u = (3*ph + j/11 + 0.31*(j % 2)) % 1, fall = 0.35*u + 0.65*u*u, al = a*up*(j > 5 ? more : 1)*Math.min(1, u*8)*(1 - 0.6*u);
        g.fillStyle = (j % 3 ? 'rgba(255,236,180,' : 'rgba(255,255,255,') + al.toFixed(3) + ')';
        g.beginPath(); g.arc(200.6 + 7.6*fall + 1.1*Math.sin(TAU*(2*u + j*0.3)), 156 + 36*fall, 0.6 + 0.5*((j*0.37) % 1), 0, TAU); g.fill();
      }
      twinkles(g, [[205, 196], [215, 200], [197, 202], [224, 204], [209, 207]], ph, a*up*(0.7 + 0.3*more), 0.55);   // the pile glitters
      twinkles(g, [[178, 122], [197, 129], [212, 120]], ph + 0.5, a*up*0.6, 0.55);                           // ...and the sand still to run
      lighter(g); softLight(g, 207, 104, 30, '255,244,214', a*0.16*p); softLight(g, 224, 180, 26, '255,244,214', a*0.14*p); plain(g);   // the glass, with the bass
      twinkles(g, SKY13.concat([[284.5, 144], [67, 96]]), ph, a);
    } },
  // a paper boat on the clouds: it sails on, over a swell of cloud; gold dust travels the music it trails
  '15-paper-boat-clouds': {
    cut: { box: [70, 128, 229, 222], grow: 4, rows: 9, draw: function(g){
      g.beginPath(); poly(g, CLOUD_BOAT); g.fill();
      const gr = g.createLinearGradient(110 - 0.1165*8, 218.5 - 0.993*8, 110, 218.5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');   // its foot fades, so it sits in the cloud wherever it sails
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(60, 120, 180, 110); g.globalCompositeOperation = 'source-over';
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.06, 0.96, m.w) : 0, x = 50*go, y = -5*Math.sin(Math.PI*go) + (c.fg ? 1.5*Math.sin(TAU*2*ph) : 0);
      lighter(g); softLight(g, 315, 64, 46 + 10*p, MOON, a*(0.07 + 0.14*p)); plain(g);
      dust(g, BOAT_SWIRL, 12, ph, GOLD, a, 1.1, 2.5);
      if(go > 0) for(const q of CLOUD_WAKE) softLight(g, q[0], q[1], q[2], q[3], 0.45*q[4]*Math.min(1, go*4));   // the cloud closes where it lay
      thing(g, c, x, y, 0.026*Math.sin(TAU*2*ph), 150, 200);
      for(let k = 0; k < 5; k++)                                                        // the cloud at its foot, rolling, once it is under way
        softLight(g, 116 + x + k*19 + 3*Math.sin(TAU*(2*ph + k*0.23)), 218.5 - k*2.4 + y*0.4 + 1.2*Math.cos(TAU*(2*ph + k*0.31)), 12, '238,214,236', 0.3*Math.min(1, go*6));
      lighter(g); softLight(g, 150 + x, 180 + y, 60, '255,214,150', a*(0.04 + 0.14*p)); plain(g);   // its own gold, with the bass
      twinkles(g, SKY13.concat([[270.5, 150.5], [284.5, 118]]), ph, a);
    } },
  // glowing balloons: they glow one after another, a few together with each turn of the bass, all of them in a solo; the picture rises a little
  '16-glowing-balloons': { zoom: 0.05, rise: 5, paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    softLight(g, 252, 49, 34 + 10*p, '255,244,206', a*(0.1 + 0.2*p));
    BALLOONS.forEach((b, j) => softLight(g, b[0], b[1], b[2]*1.8, b[3], a*(0.08 + 0.26*swell(ph + j/BALLOONS.length) + 0.3*m.strings[j % 4] + 0.25*m.bloom)));
    plain(g);
    motes(g, BOKEH, ph, '255,236,214', 0.3*a);                                          // small lights adrift among them
    twinkles(g, SKY13, ph, a);
  } },
  // a night train on a viaduct: a light runs along its windows and back, its lamp glows with the bass, its steam drifts away behind it
  '17-night-train-viaduct': {
    cut: { box: [120, 140, 254, 161], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, TRAIN); g.fill(); } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse, k = 0.5 - 0.5*Math.cos(TAU*ph), at = along(TRAIN_WINDOWS, k), x = c.fg ? -26 + 52*sstep(0.04, 0.96, m.w) : 0;
    if(c.fg){ const b = c.box; g.drawImage(c.fg, b[0] + x*sstep(0, 0.04, m.w), b[1], b[2] - b[0], b[3] - b[1]); }   // the train, on its way over (it stays on its rails: no depth of its own)
    const dx = c.fg ? x*sstep(0, 0.04, m.w) : 0;
    lighter(g);
    softLight(g, 340, 37, 40 + 10*p, MOON, a*(0.07 + 0.12*p));                         // the Moon's halo, with the bass
    TRAIN_WINDOWS.forEach((q, j) => softLight(g, q[0] + dx, q[1], 8, '255,214,140', a*(0.16 + 0.24*swell(ph + j/TRAIN_WINDOWS.length))));   // the windows, one after another
    softLight(g, at[0] + dx, at[1], 14 + 4*p, '255,232,180', a*(0.28 + 0.3*p));        // ...and a light along them, there and back
    softLight(g, 249 + dx, 153, 12 + 9*p, '255,226,160', a*(0.24 + 0.36*p));          // its lamp
    softLight(g, 190, 176, 80, '226,206,255', a*(0.05 + 0.1*p));                       // the arches catch it
    shimmer(g, 212, 258, 268, 292, ph, a, 9, '220,226,255');                           // the river below
    plain(g);
    g.save(); g.translate(dx, 0); dust(g, TRAIN_STEAM, 14, ph, '236,230,255', 0.65*a, 1.3, 4); g.restore();   // its steam, drifting back
    twinkles(g, [[35, 16], [64, 30], [118, 32], [247, 55], [283, 34], [372, 22], [15, 79]], ph, a);
  } },
  // a lamp post in a field: its lantern breathes with the bass, moths circle it, meteors fall as the light goes by (more in a solo)
  '18-lamp-post-meteors': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
    lighter(g);
    softLight(g, 107, 108, 36 + 38*breathe + 18*p, '255,206,130', a*(0.14 + 0.24*breathe + 0.3*p));   // the lantern breathes
    softLight(g, 110, 232, 70 + 40*breathe, '255,214,150', a*(0.05 + 0.14*breathe + 0.1*p));          // ...on the grass at its foot
    plain(g);
    motes(g, LAMP_MOTHS, ph, '255,236,200', 0.85*a);   // moths about the light
    motes(g, MEADOW, ph, '255,240,190', 0.55*a);                                        // fireflies in the grass
    shoot(g, 262, 34, 180, 82, (m.w - 0.3)/0.12, a, 40 + 20*m.bloom);
    shoot(g, 360, 22, 280, 68, (m.w - 0.5)/0.12, a, 40 + 20*m.bloom);
    shoot(g, 322, 78, 250, 120, (m.w - 0.68)/0.1, a*m.bloom, 36);                      // (a third in a solo)
    twinkles(g, [[150, 44], [31, 18], [226, 37], [279, 102], [365, 128], [47, 117], [330, 151]], ph, a);
  } },
  // a lone tree under a galaxy: stars go slowly round its arms, its heart glows with the bass, a comet crosses as the light goes by
  '19-lone-tree-galaxy': {
    cut: { box: [84, 22, 316, 168], draw: function(g){
      g.translate(200, 95); g.scale(1, 0.62);
      const gr = g.createRadialGradient(0, 0, 70, 0, 0, 114); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-116, -116, 232, 232);
    } },
    paint: function(g, ph, m, c){
    const a = m.a, p = m.pulse;
    if(c.fg){                                                                           // the galaxy turns, slowly, in its own tilted plane
      const b = c.box, turn = 0.42*sstep(0, 1, m.w);
      g.save(); g.translate(200 + (c.near || 0)*0.4, 95); g.scale(1, 0.62); g.rotate(turn); g.scale(1, 1/0.62); g.translate(-200, -95); g.drawImage(c.fg, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore();
    }
    lighter(g);
    softLight(g, 200, 90, 30 + 16*p, '255,236,200', a*(0.18 + 0.36*p));                 // the galaxy's heart
    softLight(g, 200, 92, 110, '196,170,255', a*(0.04 + 0.08*p));
    g.save(); g.translate(0, 252); g.scale(1, 0.25); g.translate(0, -252);
    softLight(g, 200, 252, 190, '255,170,200', a*(0.05 + 0.1*p)); g.restore();          // the last light on the horizon
    plain(g);
    for(let arm = 0; arm < 2; arm++) for(let j = 0; j < 9; j++){                       // stars going round the two arms, a whole turn a story
      const r = 18 + j*9.5, th = TAU*ph + arm*Math.PI + 1.15*Math.log(r/18) + j*0.07;
      const x = 200 + r*1.45*Math.cos(th), y = 90 + r*0.62*Math.sin(th), s = swell(ph + j/9 + arm*0.5);
      g.fillStyle = 'rgba(255,244,230,' + (a*(0.25 + 0.55*s)*(1 - j/12)).toFixed(3) + ')';
      g.beginPath(); g.arc(x, y, 0.8 + 0.9*s, 0, TAU); g.fill();
    }
    glint(g, 310, 137, 3 + 5*p, a*(0.3 + 0.5*p));                                      // the comet's head
    shoot(g, 40, 40, 150, 12, (m.w - 0.42)/0.14, a, 46 + 20*m.bloom);
    twinkles(g, [[73, 13], [140, 70], [356, 85], [50, 170], [270, 180], [117, 192], [365, 45]], ph, a);
  } },
  // a telescope under a constellation: the constellation's lines are drawn star to star as the light goes by, its stars flare as they are reached; the glass catches the bass
  '20-telescope-constellation': {
    paint: function(g, ph, m){
    const a = m.a, p = m.pulse, n = SCOPE_STARS.length - 1, run = n*sstep(0.12, 0.82, m.w);
    lighter(g);
    softLight(g, 52, 37, 38 + 10*p, MOON, a*(0.07 + 0.12*p));
    softLight(g, 250, 160, 14 + 10*p, '255,226,160', a*(0.2 + 0.45*p));        // the glass
    { const u = (ph % 1)*n, j = Math.min(n - 1, Math.floor(u)), b = SCOPE_STARS[j], d = SCOPE_STARS[j + 1], f = u - j, x = b[0] + (d[0] - b[0])*f, y = b[1] + (d[1] - b[1])*f, al = a*Math.min(1, (ph % 1)*8, (1 - ph % 1)*8);
      softLight(g, x, y, 17, '255,236,190', 0.75*al); glint(g, x, y, 7, al); }            // a bead of light runs its lines
    shoot(g, 386, 120, 180, 196, ((ph % 1) - 0.4)/0.4, 0.8*a, 56);                      // and a meteor goes by, low
    plain(g);
    if(run > 0 && a > 0.01){
      g.strokeStyle = 'rgba(255,236,190,' + (0.9*a).toFixed(3) + ')'; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(SCOPE_STARS[0][0], SCOPE_STARS[0][1]);
      for(let j = 0; j < n && j < run; j++){ const b = SCOPE_STARS[j], c = SCOPE_STARS[j + 1], f = Math.min(1, run - j); g.lineTo(b[0] + (c[0] - b[0])*f, b[1] + (c[1] - b[1])*f); }
      g.stroke();
    }
    SCOPE_STARS.forEach((q, j) => { const near = Math.max(0, 1 - Math.abs(run - j)), s = swell(ph + j/n); glint(g, q[0], q[1], 3 + 5*s + 6*near, a*(0.55*s + 0.6*near)); });
    twinkles(g, [[135, 81], [33, 134], [323, 22], [370, 51], [148, 210], [55, 146], [366, 148]], ph, a);
  } },
  // a paper plane in the stars: it bobs on the air, gold dust runs back along its swirl of a trail
  '21-paper-plane-stars': {
    cut: { box: [182, 113, 235, 147], grow: 2, rows: true, draw: function(g){ g.beginPath(); poly(g, PLANE); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, y = c.fg ? 4.5*Math.sin(TAU*2*ph) : 0, x = c.fg ? 4*Math.sin(TAU*ph) : 0;
      lighter(g); softLight(g, 335, 45, 38 + 10*p, MOON, a*(0.07 + 0.12*p)); plain(g);
      dust(g, PLANE_TRAIL, 18, ph, GOLD, a, 1.5, 3);
      thing(g, c, x, y, 0.09*Math.sin(TAU*2*ph + 0.6) - 0.09*Math.sin(0.6), 208, 130);   // the plane, bobbing
      lighter(g); softLight(g, 210 + x, 130 + y, 36, '255,236,200', a*(0.05 + 0.15*p)); plain(g);
      twinkles(g, [[35, 84], [134, 81], [371, 103], [283, 176], [88, 113], [149, 21], [268, 65]], ph, a);
    } },
  // a swing from the Moon: it sways, more with the bass; the Moon glows, motes drift about it
  '22-moon-swing': {
    cut: { box: [170, 90, 228, 227], grow: 2, rows: true, draw: function(g){
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(185, 99); g.lineTo(179, 214); g.moveTo(213, 94); g.lineTo(217, 214); g.stroke();
      g.fillRect(172, 212, 52, 13);
    } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, turn = c.fg ? (0.055 + 0.03*p)*Math.sin(TAU*2*ph) : 0;
      lighter(g);
      softLight(g, 190, 62, 70 + 18*p, MOON, a*(0.08 + 0.18*p + 0.1*m.bloom));          // the Moon, with the bass
      softLight(g, 199, 240, 80, '255,214,170', a*(0.03 + 0.1*p));                     // ...on the clouds
      plain(g);
      thing(g, c, 0, 0, turn, 199, 96);
      motes(g, SWING_MOTES, ph, '255,240,206', 0.45*a);
      twinkles(g, [[69, 42], [272, 63], [307, 39], [119, 98], [287, 151], [31, 141], [348, 79]], ph, a);
    } },
  // a paper boat by a dock: it drifts, slowly, its candle's light breathes in the paper, and each beat leaves a soft ring round it
  '23-paper-boat-dock': {
    cut: { box: [282, 204, 342, 245], grow: 3, rows: true, draw: function(g){ g.beginPath(); poly(g, DOCK_BOAT); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse, go = c.fg ? sstep(0.04, 0.98, m.w) : 0, x = 312 - 19*go, y = -5*go, breathe = 0.5 - 0.5*Math.cos(TAU*ph);
      lighter(g);
      softLight(g, 243, 80, 40 + 10*p, MOON, a*(0.1 + 0.2*p));                          // the Moon's halo, with the bass
      waterLight(g, 238, 206, 4, 3, 3, ph, 0.5*a, 0);
      for(let j = 0; j < 7; j++){                                                       // the candle's light on the water
        const wd = (9 - j*0.7)*(0.6 + 0.4*Math.sin(TAU*(2*ph + j*0.23)));
        g.fillStyle = 'rgba(255,206,120,' + (a*(0.42 - j*0.05)*(0.6 + 0.4*breathe)).toFixed(3) + ')'; g.fillRect(x - wd, 243 + y + j*3, wd*2, 1.5);
      }
      plain(g);
      beatRings(g, x, 240 + y, m.rings, a, 22, 40, 0.2);
      thing(g, c, x - 312, y + 0.9*a*Math.sin(TAU*2*ph), 0.03*a*Math.sin(TAU*ph), 312, 240);
      lighter(g);
      softLight(g, x, 224 + y, 40 + 8*breathe + 6*p, '255,170,80', a*(0.2 + 0.14*breathe + 0.1*p));
      softLight(g, x, 228 + y, 15, '255,190,90', a*(0.2 + 0.14*breathe));
      plain(g);
    } },
  // a stone arch before a pond: its runes glow as the voice sings, and the pond seen through it ripples
  '24-stone-arch': {
    glow: { box: [120, 46, 280, 222], draw: function(g){ for(const q of RUNES){ g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], 0, 0, TAU); g.fill(); } g.fillRect(124, 139, 13.5, 80); g.fillRect(262, 139, 13, 80); } },
    paint: function(g, ph, m, c, pic){
      const a = m.a, v = m.voice || 0;
      waterRows(g, pic, ARCH_POND, ph, 1.1*a);
      g.save(); g.beginPath(); g.rect(ARCH_POND[0], ARCH_POND[1], ARCH_POND[2] - ARCH_POND[0], ARCH_POND[3] - ARCH_POND[1]); g.clip();   // (a box, not the pond's exact shape: that costs a phone twice as much)
      ripples(g, 231, 224, 1, ph, a, 3, 5, 46, 0.22); ripples(g, 190, 208, 1, ph + 0.4, 0.7*a, 2, 3, 30, 0.2);
      lighter(g); waterLight(g, 232, 203, 5, 3.2, 4, ph, 0.7*a, 0); plain(g);
      g.restore();
      lighter(g);
      if(c.glow && a > 0.01){ const b = c.glow.box, w = b[2] - b[0], h = b[3] - b[1];
        g.save();
        g.globalAlpha = 0.75*a*(0.06 + 0.94*v); g.drawImage(c.glow.sharp, b[0], b[1], w, h);   // the runes themselves...
        g.globalAlpha = 0.42*a*v; g.drawImage(c.glow.soft, b[0], b[1], w, h);                  // ...and their halo
        g.restore(); }
      softLight(g, 131, 178, 50, '255,180,90', 0.26*a*v); softLight(g, 269, 178, 50, '255,180,90', 0.26*a*v);   // ...and warm the stone round them
      plain(g);
    } },
  // lanterns on a pond: the near ones bob, each in its own time; a big drop lets a few small ones go, and they rise, slowly
  '25-lantern-pond': {
    cut: { box: [94, 184, 302, 273], grow: 2, rows: true, draw: function(g){ g.beginPath(); POND_LANTERNS.forEach(P => poly(g, P)); g.fill(); } },
    paint: function(g, ph, m, c){
      const a = m.a, p = m.pulse;
      if(a <= 0.01){ thing(g, c, -(c.near || 0), 0, 0, 200, 230); return; }
      POND_BOXES.forEach((b, j) => {
        const x = (b[0] + b[2])/2, foot = b[3], r = (b[2] - b[0])/2, dy = c.fg ? a*(0.5 + 0.11*r)*Math.sin(TAU*(2*ph + j*0.23)) : 0, dx = c.fg ? a*0.5*Math.sin(TAU*(ph + j*0.4)) : 0;
        ripples(g, x, foot - 2, 1, ph + j*0.2, 0.8*a, 2, r*0.9, r*2.9, 0.2);
        if(c.fg) piece(g, c, b, dx, dy, 1);
        lighter(g);
        softLight(g, x + dx, foot - 1.1*r + dy, r*(2 + 0.4*p), '255,150,60', a*(0.16 + 0.22*p + 0.06*Math.sin(TAU*(ph + j*0.3))));
        for(let k = 0; k < 4; k++){ const wd = r*(0.8 - 0.1*k)*(0.6 + 0.4*Math.sin(TAU*(2*ph + k*0.27 + j*0.2))); g.fillStyle = 'rgba(255,206,120,' + (a*(0.3 - 0.06*k)).toFixed(3) + ')'; g.fillRect(x - wd, foot + 3 + k*r*0.36, wd*2, 1.2); }
        plain(g);
      });
      if(c.fg && m.drop >= 0) POND_RISE.forEach((q, j) => {
        const u = (m.drop - q[3])/(NOWLIGHT.MOMENT.DROP_S - POND_RISE[2][3]); if(u <= 0 || u >= 1) return;
        const b = POND_BOXES[4], z = q[2]*(1 - 0.35*u), al = a*Math.min(1, u*8)*Math.min(1, (1 - u)*3), x = q[0] + 5*Math.sin(TAU*(u + j*0.3)), y = q[1] - 4 - 104*sstep(-0.15, 1.15, u);
        piece(g, c, b, x - b[0], y - b[1], z, al);
        lighter(g); softLight(g, x + 7*z, y + 10*z, 22*z, '255,190,100', 0.4*al); plain(g);
      });
    } },
  // an observatory on a hill: the lanterns by its path flicker as candles do, slowly, and light the stones; one shooting star crosses
  '26-observatory': { paint: function(g, ph, m){
    const a = m.a, p = m.pulse;
    lighter(g);
    for(const q of PATH_LANTERNS){
      const f = 0.72 + 0.16*Math.sin(TAU*(2*ph + q[3])) + 0.12*Math.sin(TAU*(3*ph + q[3]*2.3));
      softLight(g, q[0], q[1], (20 + 5*f + 5*p)*q[2], '255,168,70', a*(0.3*f + 0.12*p));   // (amber, and close about the glass: a wide pale light over grass is a green one)
      softLight(g, q[0], q[1], 66*q[2], '255,120,40', 0.17*a*f);
      g.save(); g.translate(q[0] + 34*q[2], q[1] + 16*q[2]); g.scale(1, 0.34); softLight(g, 0, 0, 58*q[2], '255,130,50', 0.24*a*f); g.restore();   // ...on the stones
    }
    plain(g);
    shoot(g, 236, 30, 148, 96, (m.w - 0.45)/0.16, a, 60);
    twinkles(g, [[219, 19], [147, 112], [216, 108], [269, 115], [380, 85]], ph, 0.7*a, 0.7);
  } },
  // a bridge with lanterns: they swell with the bass, all together, and so do their lights on the water; the bridge's reflection ripples
  '27-lantern-bridge': { paint: function(g, ph, m, c, pic){
    const a = m.a, p = m.pulse, e = 0.35 + 0.65*p;
    waterRows(g, pic, BRIDGE_DEEP, ph, 1.5*a); waterRows(g, pic, BRIDGE_WATER, ph, a);
    ripples(g, 238, 229, 1, ph, a, 3, 8, 52, 0.2); ripples(g, 156, 224, 1, ph + 0.5, 0.6*a, 2, 5, 26, 0.2);
    lighter(g);
    for(const q of BRIDGE_LANTERNS){ softLight(g, q[0], q[1], (12 + 6*p)*q[2], '255,180,80', 0.34*a*e); softLight(g, q[0], q[1], (34 + 10*p)*q[2], '255,130,50', 0.24*a*e); }
    BRIDGE_MIRROR.forEach((q, j) => { g.save(); g.translate(q[0] + 0.8*Math.sin(TAU*(2*ph + j*0.3)), q[1]); g.scale(1, 1.3); softLight(g, 0, 0, 18*q[2], '255,150,60', a*(0.14 + 0.3*p)); g.restore(); });
    plain(g);
  } },
  // the last ride: the wheel turns, very slowly, and a band of its bulbs steps round it on the beat; the carousel's lights
  // swell with the bass; snow falls, more after a drop; the lamps breathe; a few windows go out, or come on
  '28-last-ride': {
    cut: { box: [204, 96, 320, 210], grow: 0.8, light: [125, 185],
           draw: function(g){ g.beginPath(); g.arc(WHEEL[0], WHEEL[1], WHEEL[2] + 2.6, 0, TAU); g.fill(); },
           solid: function(g){ for(const q of WHEEL_CARS) g.fillRect(q[0] + CAR_BOX[0], q[1] + CAR_BOX[1], CAR_BOX[2] - CAR_BOX[0], CAR_BOX[3] - CAR_BOX[1]); } },
    paint: function(g, ph, m, c, pic){
      const a = m.a, p = m.pulse, small = pic.width <= 400;
      // the windows (behind everything else)
      if(a > 0.01) for(const q of RIDE_WINDOWS){
        const u = sstep(q[5], q[5] + 0.05, m.w), lit = q[4] ? 1 - u : u, x = q[0], y = q[1], w = q[2] - q[0], h = q[3] - q[1];
        if(q[4]){ if(u > 0.01){ g.fillStyle = rgba('30,32,62', 0.92*u*a); g.fillRect(x - 0.3, y - 0.3, w + 0.6, h + 0.6); } }
        else if(lit > 0.01){
          g.fillStyle = rgba('236,196,150', 0.9*lit*a); g.fillRect(x, y, w, h);
          g.fillStyle = rgba('120,92,84', 0.7*lit*a); g.fillRect(x + w/2 - 0.3, y, 0.6, h); g.fillRect(x, y + h*0.45, w, 0.5);
          lighter(g); softLight(g, x + w/2, y + h/2, 6, '255,190,120', 0.22*lit*a); plain(g);
        }
      }
      // the wheel: its rim and spokes turn, its cars ride round upright, its legs stand in front
      const t = WHEEL_TURN*sstep(0, 1, m.w);
      if(a <= 0.01){ thing(g, c, -(c.near || 0), 0, 0, WHEEL[0], WHEEL[1]); return; }   // (still: the wheel as the picture has it)
      const doc = typeof document !== 'undefined' ? document : null;
      if(c.fg && doc && c.bg){
        const P = wheelParts(doc, c), b = c.box;
        g.save(); g.translate(c.near || 0, 0);
        g.save(); g.translate(WHEEL[0], WHEEL[1]); g.rotate(t); g.translate(-WHEEL[0], -WHEEL[1]);
        g.drawImage(P.ring, b[0], b[1], b[2] - b[0], b[3] - b[1]); g.restore();
        for(const q of WHEEL_CARS){ const at = wheelAt(q[0], q[1], t), cb = [q[0] + CAR_BOX[0], q[1] + CAR_BOX[1], q[0] + CAR_BOX[2], q[1] + CAR_BOX[3]]; piece(g, { fg: P.cars, box: b }, cb, at[0] - q[0], at[1] - q[1], 1); }
        g.drawImage(P.legs, P.legBox[0], P.legBox[1], P.legBox[2] - P.legBox[0], P.legBox[3] - P.legBox[1]);
        g.restore();
      }
      else thing(g, c, 0, 0, t, WHEEL[0], WHEEL[1]);      // (no page to make its layers in: it turns whole)
      lighter(g);
      // ...and a band of its bulbs, a spoke further on each beat (gliding there), the spoke under it lit to the hub
      const step = chaseStep(m.beats, m.beatAge), at0 = -TAU/4 + 0.3 + t + WHEEL_SPOKE*step;
      const nb = small ? 5 : 9;
      for(let k = 0; k < nb; k++){
        const d = (k - (nb - 1)/2)/((nb - 1)/2), wgt = Math.exp(-2.2*d*d), an = at0 + d*0.42, x = WHEEL[0] + WHEEL[2]*Math.cos(an), y = WHEEL[1] + WHEEL[2]*Math.sin(an);
        softLight(g, x, y, 5, '255,200,240', 0.2*a*wgt*(0.7 + 0.3*p)); softLight(g, x, y, 1.8, '255,246,228', 0.6*a*wgt);
      }
      for(let k = 1; k <= (small ? 3 : 6); k++){ const r = WHEEL[2]*k/(small ? 4 : 7), x = WHEEL[0] - 2.5*(1 - r/WHEEL[2]) + r*Math.cos(at0), y = WHEEL[1] + r*Math.sin(at0); softLight(g, x, y, 1.8, '255,240,226', 0.3*a*(0.4 + 0.6*r/WHEEL[2])); }
      // the carousel, with the bass
      const e = 0.25 + 0.75*p;
      softLight(g, CAROUSEL[0], CAROUSEL[1] - 4, 50, '214,170,255', a*(0.05 + 0.2*p));
      g.save(); g.translate(CAROUSEL[0], CAROUSEL[1] + 20); g.scale(1, 0.4); softLight(g, 0, 0, 70, '255,196,196', a*(0.06 + 0.18*p)); g.restore();
      const nc = small ? 12 : 22;
      for(let k = 0; k < nc; k++){
        const an = TAU*k/nc, sn = Math.sin(an); if(sn < -0.35) continue;
        softLight(g, CAROUSEL[0] + CAROUSEL[2]*Math.cos(an), CAROUSEL[1] + CAROUSEL[3]*sn, 2.2 + 0.8*p, '255,232,214', a*(0.12 + 0.36*e)*(0.6 + 0.4*sn));
      }
      // the lamps, breathing (amber, and close about the glass)
      for(const q of RIDE_LAMPS){
        const f = 0.5 + 0.5*Math.sin(TAU*(ph + q[3]));
        softLight(g, q[0], q[1], 6*q[2], '255,214,150', a*(0.4 + 0.3*f)); softLight(g, q[0], q[1], (16 + 6*f)*q[2], '255,150,60', a*(0.12 + 0.16*f));
        g.save(); g.translate(q[0], q[1] + 13*q[2]); g.scale(1, 0.3); softLight(g, 0, 0, 22*q[2], '255,150,70', a*(0.06 + 0.1*f)); g.restore();
      }
      plain(g);
    } },
};
// ---- More life under the light ------------------------------------------------
// Two things on top of a card's own story. ARRIVAL: the few seconds after the
// light lands on it (a sheen passes, a ring opens, little stars burst out, its
// own lights come on one after another, and its outline catches gold, which
// the frame's shader does). MORE: its guests while the light stays: birds,
// boats, fireflies, falling stars... Every guest goes round in whole turns of
// ph (so nothing jumps), fades with m.a, is warm gold or soft blue, and is
// never quick.
const frac = x => x - Math.floor(x);
const rgba = (rgb, a) => 'rgba(' + rgb + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
const WARM = '255,224,160', PEACH = '255,196,170', SKYBLUE = '188,212,255', LILAC = '214,190,255', NIGHT = '18,14,38';
function dot(g, x, y, r, rgb, a){ if(a <= 0.01) return; g.fillStyle = rgba(rgb, a); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
// a falling star, once each time round, `at` in it
function meteor(g, ph, at, x0, y0, x1, y1, a, tail){ shoot(g, x0, y0, x1, y1, frac(ph - at)/0.18, a, tail || 52); }
// Things that drift up (turns > 0) or down (< 0) through a box [x0, y0, x1, y1], swaying.
function floaters(g, ph, a, box, count, turns, kind, rgb, size){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const u = frac(ph*Math.abs(turns) + j*0.618), al = a*Math.min(1, 2.2*Math.sin(Math.PI*u));
    if(al <= 0.02) continue;
    const x = box[0] + (box[2] - box[0])*frac(j*0.381 + 0.13) + 9*Math.sin(TAU*(u + j*0.29));
    const y = turns > 0 ? box[3] - (box[3] - box[1])*u : box[1] + (box[3] - box[1])*u;
    kind(g, x, y, size*(0.8 + 0.45*frac(j*0.73)), al, rgb, TAU*(u + j*0.17));
  }
}
function aSpark(g, x, y, s, a, rgb){ dot(g, x, y, 1.5*s, rgb, a); dot(g, x, y, 3.6*s, rgb, 0.18*a); }
function aPetal(g, x, y, s, a, rgb, turn){
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.ellipse(x, y, 4.2*s, 2.1*s*(0.45 + 0.55*Math.abs(Math.cos(turn))), turn, 0, TAU); g.fill();
}
function aLeaf(g, x, y, s, a, rgb, turn){
  g.save(); g.translate(x, y); g.rotate(turn);
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.moveTo(-5*s, 0); g.quadraticCurveTo(0, -3.2*s, 5*s, 0); g.quadraticCurveTo(0, 3.2*s, -5*s, 0); g.fill();
  g.restore();
}
function aHeart(g, x, y, s, a, rgb){
  g.fillStyle = rgba(rgb, 0.85*a);
  g.beginPath(); g.moveTo(x, y + 4*s);
  g.bezierCurveTo(x - 8*s, y - 2*s, x - 3.5*s, y - 7*s, x, y - 2.5*s);
  g.bezierCurveTo(x + 3.5*s, y - 7*s, x + 8*s, y - 2*s, x, y + 4*s); g.fill();
}
function aNote(g, x, y, s, a, rgb){ g.fillStyle = g.strokeStyle = rgba(rgb, 0.95*a); g.lineWidth = 1.5*s; note(g, x, y, s); }
function aLantern(g, x, y, s, a, rgb){
  softLight(g, x, y, 15*s, rgb, 0.55*a);
  g.fillStyle = rgba(rgb, 0.88*a); g.beginPath(); g.moveTo(x - 3.2*s, y + 4*s);
  g.bezierCurveTo(x - 6.8*s, y - 1*s, x - 4.8*s, y - 7.5*s, x, y - 7.5*s);
  g.bezierCurveTo(x + 4.8*s, y - 7.5*s, x + 6.8*s, y - 1*s, x + 3.2*s, y + 4*s); g.closePath(); g.fill();
  dot(g, x, y + 1.4*s, 2*s, '255,244,214', 0.95*a);
}
const BALLOON_HUES = ['255,214,150', '188,212,255', '214,190,255', '255,196,170'];
function aBalloon(g, x, y, s, a, rgb, turn){
  const hue = BALLOON_HUES[Math.floor(Math.abs(x)) % 4];
  softLight(g, x, y, 15*s, hue, 0.3*a);
  g.fillStyle = rgba(hue, 0.82*a); g.beginPath(); g.ellipse(x, y, 6*s, 7.4*s, 0, 0, TAU); g.fill();
  dot(g, x - 2*s, y - 2.6*s, 1.5*s, '255,255,255', 0.6*a);
  g.strokeStyle = rgba(hue, 0.55*a); g.lineWidth = 0.8;
  g.beginPath(); g.moveTo(x, y + 7.4*s); g.quadraticCurveTo(x + 4*s*Math.sin(turn), y + 14*s, x, y + 20*s); g.stroke();
}
// Fireflies wandering about (cx, cy), each on its own loop.
function fireflies(g, ph, a, cx, cy, rx, ry, count, rgb){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const k = 1 + (j % 2), x = cx + rx*(0.5*(frac(j*0.71) - 0.5)*2 + 0.5*Math.sin(TAU*(k*ph + j*0.61))), y = cy + ry*(0.4*(frac(j*0.37) - 0.5)*2 + 0.6*Math.sin(TAU*((3 - k)*ph + j*0.43)));
    const b = a*(0.35 + 0.65*(0.5 + 0.5*Math.sin(TAU*(ph*2 + j*0.23))));
    softLight(g, x, y, 7.5, rgb, 0.6*b); dot(g, x, y, 1.4, '255,250,224', b);
  }
}
// A little flight of birds, from (x0, y0) to (x1, y1) once each time round.
function birds(g, ph, a, x0, y0, x1, y1, count, s, rgb){
  const u = frac(ph + 0.07), al = a*Math.min(1, 2.4*Math.sin(Math.PI*u));
  if(al <= 0.02) return;
  const dir = x1 > x0 ? 1 : -1;
  g.strokeStyle = rgba(rgb, 0.9*al); g.lineWidth = 1.5*s; g.lineCap = 'round'; g.lineJoin = 'round';
  for(let j = 0; j < count; j++){
    const x = x0 + (x1 - x0)*u - dir*j*15*s, y = y0 + (y1 - y0)*u + (j % 2 ? 1 : -1)*j*5*s + 3*Math.sin(TAU*(2*ph + j*0.3)), f = Math.sin(TAU*(11*ph + j*0.27));
    g.beginPath(); g.moveTo(x - 7*s, y - 3.4*s*f); g.quadraticCurveTo(x - 3*s, y - 2*s - 2*s*f, x, y); g.quadraticCurveTo(x + 3*s, y - 2*s - 2*s*f, x + 7*s, y - 3.4*s*f); g.stroke();
  }
}
// A small butterfly (or moth) at (x, y): open 0..1 is how wide its wings are just now.
function flit(g, x, y, s, open, rgb, a){
  if(a <= 0.02) return;
  const w = 0.25 + 0.75*open;
  softLight(g, x, y, 11*s, rgb, 0.28*a);
  for(const d of [-1, 1]){
    g.fillStyle = rgba(rgb, 0.9*a); g.beginPath(); g.ellipse(x + d*4.4*s*w, y - 2*s, 4.6*s*w, 3.6*s, d*-0.5, 0, TAU); g.fill();
    g.fillStyle = rgba(rgb, 0.7*a); g.beginPath(); g.ellipse(x + d*3*s*w, y + 2.6*s, 2.9*s*w, 2.4*s, d*0.4, 0, TAU); g.fill();
  }
  g.strokeStyle = rgba(NIGHT, 0.8*a); g.lineWidth = 1.2*s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 3.4*s); g.lineTo(x, y + 3.6*s); g.stroke();
}
// ...fluttering round a loop
function flutter(g, ph, a, cx, cy, rx, ry, s, rgb, off){
  const x = cx + rx*Math.sin(TAU*(ph + off)), y = cy + ry*Math.sin(TAU*(2*ph + off*1.7)) + 3*Math.sin(TAU*(6*ph + off));
  flit(g, x, y, s, 0.5 + 0.5*Math.cos(TAU*(17*ph + off)), rgb, a);
}
// A fish leaps out of the water at (x, y), once each time round, and leaves rings.
function leap(g, ph, at, x, y, a, s){
  if(a <= 0.01) return;
  const u = frac(ph - at)/0.2;
  for(const end of [0, 1]){
    const v = frac(ph - at - 0.2*end)/0.24;
    if(v < 1){
      g.strokeStyle = rgba(SKYBLUE, 0.7*a*(1 - v)*Math.min(1, v*6)); g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(x + 40*s*end, y, (4 + 22*v)*s, (1.5 + 5*v)*s, 0, 0, TAU); g.stroke();
    }
  }
  if(u > 0 && u < 1){
    const fx = x + 40*s*u, fy = y - 36*s*Math.sin(Math.PI*u), tip = Math.atan2(-36*Math.PI*Math.cos(Math.PI*u), 40), al = a*Math.min(1, 5*Math.sin(Math.PI*u));
    g.save(); g.translate(fx, fy); g.rotate(tip);
    g.fillStyle = rgba('226,236,255', al); g.beginPath(); g.ellipse(0, 0, 7*s, 2.8*s, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-6*s, 0); g.lineTo(-11*s, -3.6*s); g.lineTo(-11*s, 3.6*s); g.closePath(); g.fill();
    g.restore();
    for(let k = 1; k < 4; k++) dot(g, fx - 8*k*s, fy + 4*k*s, 1.1*s, SKYBLUE, al*(0.6 - 0.14*k));
  }
}
// A little sail boat with a lantern, crossing from x0 to x1 once each time round.
function sailing(g, ph, a, x0, x1, y, s){
  const u = frac(ph + 0.12), al = a*Math.min(1, 3*Math.sin(Math.PI*u));
  if(al <= 0.02) return;
  const x = x0 + (x1 - x0)*u, by = y + 1.4*Math.sin(TAU*3*ph);
  g.fillStyle = rgba(NIGHT, 0.92*al);
  g.beginPath(); g.moveTo(x - 13*s, by); g.lineTo(x + 13*s, by); g.lineTo(x + 8*s, by + 5*s); g.lineTo(x - 8*s, by + 5*s); g.closePath(); g.fill();
  g.fillStyle = rgba('224,230,255', 0.9*al);
  g.beginPath(); g.moveTo(x, by - 20*s); g.lineTo(x + 10*s, by - 2*s); g.lineTo(x, by - 2*s); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x - 2*s, by - 16*s); g.lineTo(x - 9*s, by - 2*s); g.lineTo(x - 2*s, by - 2*s); g.closePath(); g.fill();
  softLight(g, x + 9*s, by - 3*s, 13*s, WARM, 0.75*al); dot(g, x + 9*s, by - 3*s, 1.6*s, '255,250,224', al);
  for(let j = 0; j < 4; j++){ g.fillStyle = rgba(WARM, 0.4*al*(1 - j/4)); g.fillRect(x + 9*s - (2 + j*2)*s + 2*Math.sin(TAU*(3*ph + j*0.3)), by + (8 + j*4)*s, (4 + j*4)*s, 1.2); }
}
// Curtains of soft light, slowly waving: thin rays side by side, one gradient.
function aurora(g, ph, a, x0, x1, y, h, rgb, off){
  if(a <= 0.01) return;
  const gr = g.createLinearGradient(0, -h*0.55, 0, h*0.55), n = 50, step = (x1 - x0)/n;
  gr.addColorStop(0, rgba(rgb, 0)); gr.addColorStop(0.68, rgba(rgb, 0.34*a)); gr.addColorStop(1, rgba(rgb, 0));
  for(let k = 0; k < n; k++){
    const x = x0 + step*(k + 0.5), wave = y + 12*Math.sin(TAU*(ph + x/240 + off)) + 6*Math.sin(TAU*(2*ph - x/130 + off));
    g.save(); g.fillStyle = gr;
    g.globalAlpha = (0.62 + 0.23*Math.sin(TAU*(x/53 + ph + off)) + 0.15*Math.sin(TAU*(x/31 - 2*ph)))*Math.min(1, 3*Math.sin(Math.PI*(k + 0.5)/n));
    g.translate(x, wave); g.fillRect(-step/2, -h*0.55, step, h*1.1);
    g.restore();
  }
}
// A ribbon of sound flowing along P: a waving line, with beads of light on it.
function soundLine(g, ph, a, P, amp, waves, rgb, width){
  if(a <= 0.01) return;
  const at = u => { const p = along(P, u), w = amp*Math.sin(TAU*(waves*u - 2*ph))*Math.sin(Math.PI*u); return [p[0], p[1] + w]; };
  g.strokeStyle = rgba(rgb, 0.6*a); g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); for(let k = 0; k <= 36; k++){ const q = at(k/36); g[k ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.stroke();
  for(let j = 0; j < 4; j++){ const u = frac(ph + j/4), q = at(u), al = a*Math.sin(Math.PI*u); softLight(g, q[0], q[1], 9, rgb, 0.7*al); dot(g, q[0], q[1], 1.7, '255,252,236', al); }
}
// Rings of light that spread from (x, y) (flat: how much they are seen side on).
function halos(g, ph, a, x, y, r0, r1, flat, count, rgb, turns){
  if(a <= 0.01) return;
  for(let k = 0; k < count; k++){
    const u = frac(turns*ph + k/count), al = a*(1 - u)*Math.min(1, u*5), r = r0 + (r1 - r0)*u;
    if(al <= 0.01) continue;
    g.strokeStyle = rgba(rgb, 0.55*al); g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, TAU); g.stroke();
  }
}
// Specks going round (cx, cy) on a tilted ring, the near side brighter.
function orbit(g, ph, a, cx, cy, rx, ry, tilt, count, rgb){
  if(a <= 0.01) return;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  for(let j = 0; j < count; j++){
    const th = TAU*(ph + j/count), u = rx*Math.cos(th), v = ry*Math.sin(th), near = 0.5 + 0.5*Math.sin(th);
    const x = cx + u*c - v*s, y = cy + u*s + v*c;
    dot(g, x, y, 0.9 + 1.4*near, rgb, a*(0.3 + 0.6*near));
    if(j % 5 === 0) glint(g, x, y, 3 + 3*near, a*near);
  }
}
// A drifting wisp of cloud light.
function wisps(g, ph, a, y, rgb){
  for(let j = 0; j < 2; j++){
    const u = frac(ph + j*0.5), x = -70 + 540*u, al = a*Math.sin(Math.PI*u);
    if(al <= 0.02) continue;
    g.save(); g.translate(0, y + j*16); g.scale(1, 0.24); g.translate(0, -(y + j*16)); softLight(g, x, y + j*16, 88, rgb, 0.3*al); g.restore();
  }
}
// Stars hung on a thread from (x, y), swinging.
function hung(g, ph, a, x, y, len, r, off){
  if(a <= 0.01) return;
  const th = 0.16*Math.sin(TAU*(2*ph + off)), ex = x + len*Math.sin(th), ey = y + len*Math.cos(th);
  g.strokeStyle = rgba(WARM, 0.45*a); g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
  softLight(g, ex, ey + r, r*2.6, WARM, 0.45*a);
  g.strokeStyle = g.fillStyle = rgba('255,236,186', 0.95*a); g.lineWidth = 1; starGlyph(g, ex, ey + r, r); g.fill();
}
const CASSIOPEIA = [[46, 96], [72, 122], [96, 100], [120, 126], [146, 104]];

// Each card's guests, by its name.
const MORE = {
  stars: function(g, ph, m){ const a = m.a;
    aurora(g, ph, a, 0, 400, 150, 60, '120,190,255', 0);
    meteor(g, ph, 0.04, 380, 30, 250, 96, a); meteor(g, ph, 0.52, 40, 24, 190, 96, a);
    fireflies(g, ph, a, 100, 246, 80, 22, 6, WARM); fireflies(g, ph + 0.4, a, 310, 240, 70, 20, 5, WARM);
  },
  bee: function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 214, 112, 96, 34, 1.5, SKYBLUE, 0.1);
    floaters(g, ph, a, [0, 0, 400, 270], 12, -1, aPetal, PEACH, 1.2);
    birds(g, ph, a, -40, 70, 440, 40, 3, 1.1, '255,250,236');
  },
  ocean: function(g, ph, m){ const a = m.a;
    sailing(g, ph, a, 30, 250, 160, 0.95);
    leap(g, ph, 0.22, 70, 246, a, 1.2); leap(g, ph, 0.68, 286, 268, a, 1);
    birds(g, ph + 0.45, a, 430, 96, -40, 66, 3, 1, '226,236,255');
  },
  butterfly: function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 126, 150, 62, 40, 1.6, WARM, 0.35); flutter(g, ph, a, 282, 176, 54, 34, 1.2, SKYBLUE, 0.8);
    floaters(g, ph, a, [0, 0, 400, 300], 16, -1, aPetal, '255,214,230', 1.1);
  },
  guitar: function(g, ph, m){ const a = m.a;
    if(a > 0.01) for(let j = 0; j < 7; j++){                                    // the low sun's rays, slowly swaying
      const th = -Math.PI*0.5 + TAU*j/7 + 0.3*Math.sin(TAU*ph), w = 0.09;
      g.fillStyle = rgba('255,230,180', 0.09*a); g.beginPath(); g.moveTo(96, 208); g.lineTo(96 + 230*Math.cos(th - w), 208 + 230*Math.sin(th - w)); g.lineTo(96 + 230*Math.cos(th + w), 208 + 230*Math.sin(th + w)); g.closePath(); g.fill();
    }
    birds(g, ph, a, -40, 86, 440, 40, 5, 1.1, NIGHT);
    floaters(g, ph, a, [150, 40, 250, 190], 5, 1, aNote, '255,232,190', 0.95);
    fireflies(g, ph, a, 320, 246, 70, 18, 5, WARM);
  },
  '01-piano-on-cloud': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [58, 30, 180, 170], 5, 1, aNote, '255,222,160', 1);
    floaters(g, ph, a, [20, 10, 380, 230], 12, -1, aSpark, WARM, 1);
    meteor(g, ph, 0.1, 30, 22, 150, 76, a);
    halos(g, ph, a, 196, 176, 24, 150, 0.34, 3, WARM, 2);
    wisps(g, ph, a, 254, '255,206,190');
  },
  '02-candle-on-cloud': function(g, ph, m){ const a = m.a;
    flutter(g, ph, a, 202, 98, 44, 18, 1, '255,232,196', 0); flutter(g, ph, a, 200, 116, 62, 26, 0.8, SKYBLUE, 0.55);
    floaters(g, ph, a, [178, 20, 228, 98], 8, 2, aSpark, '255,190,120', 1);
    halos(g, ph, a, 201, 201, 40, 130, 0.26, 2, WARM, 1);
    meteor(g, ph, 0.3, 40, 26, 150, 84, a);
    wisps(g, ph, a, 256, '226,200,255');
  },
  '03-moonlight-dance': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [132, 50, 276, 190], 6, 1, aHeart, PEACH, 1);
    floaters(g, ph, a, [0, 0, 400, 240], 14, -1, aPetal, '255,214,230', 1);
    halos(g, ph, a, 204, 228, 30, 160, 0.14, 3, WARM, 2);
    meteor(g, ph, 0.18, 30, 24, 140, 78, a); meteor(g, ph, 0.66, 384, 30, 290, 92, a);
  },
  '04-rain-on-window': function(g, ph, m){ const a = m.a;
    if(a <= 0.01) return;
    for(let j = 0; j < 2; j++){                                                  // a car goes by in the street: its lamps, out of focus
      const u = frac(ph + j*0.5), x = j ? 460 - 520*u : -60 + 520*u, al = a*Math.sin(Math.PI*u), y = 236 + j*22;
      softLight(g, x, y, 34, j ? '255,150,130' : '255,226,170', 0.55*al); softLight(g, x + (j ? 30 : -30), y, 30, j ? '255,150,130' : '255,226,170', 0.45*al);
    }
    for(let j = 0; j < 16; j++){                                                 // more drops, running down the glass
      const u = frac((1 + j % 2)*ph + j*0.381), x = 14 + 376*frac(j*0.618 + 0.21), y0 = 10 + (j % 2)*136, y = y0 + 122*u*u + 4*u, al = a*Math.min(1, u*6)*Math.min(1, (1 - u)*5);
      if(al <= 0.02) continue;
      g.strokeStyle = rgba('220,232,255', 0.24*al); g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 6 - 14*u); g.lineTo(x, y); g.stroke();
      g.fillStyle = rgba('240,246,255', 0.82*al); g.beginPath(); g.ellipse(x, y, 1.5, 2.3, 0, 0, TAU); g.fill();
    }
    for(let j = 0; j < 7; j++){                                                  // splashes on the sill
      const u = frac(3*ph + j*0.277)/0.5;
      if(u < 1){ g.strokeStyle = rgba('226,236,255', 0.7*a*(1 - u)); g.lineWidth = 1; g.beginPath(); g.ellipse(24 + 352*frac(j*0.618), 284, 2 + 11*u, 0.8 + 3*u, 0, 0, TAU); g.stroke(); }
    }
  },
  '05-record-player-in-the-sky': function(g, ph, m){ const a = m.a;
    halos(g, ph, a, 195, 180, 34, 150, 0.42, 4, WARM, 2);
    floaters(g, ph, a, [232, 30, 346, 172], 5, 1, aNote, '255,222,160', 1);
    floaters(g, ph, a, [20, 10, 380, 220], 10, -1, aSpark, SKYBLUE, 1);
    meteor(g, ph, 0.2, 384, 22, 270, 80, a);
    wisps(g, ph, a, 258, '226,200,255');
  },
  '06-lighthouse-night': function(g, ph, m){ const a = m.a;
    sailing(g, ph, a, 10, 236, 238, 1.15);
    birds(g, ph + 0.3, a, -40, 130, 440, 92, 3, 1.1, '226,232,255');
    meteor(g, ph, 0.6, 130, 14, 244, 68, a);
    leap(g, ph, 0.46, 150, 278, a, 0.9);
  },
  '07-paper-boat-moon-lake': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 62, 164, 66, 20, 7, WARM); fireflies(g, ph + 0.5, a, 336, 166, 62, 20, 7, WARM);
    leap(g, ph, 0.16, 56, 252, a, 1.2); leap(g, ph, 0.62, 312, 270, a, 1);
    meteor(g, ph, 0.04, 30, 18, 140, 74, a); meteor(g, ph, 0.5, 372, 24, 280, 80, a);
    floaters(g, ph, a, [20, 196, 380, 296], 7, 1, aLantern, '255,190,120', 0.95);
  },
  '08-hot-air-balloon-dusk': function(g, ph, m){ const a = m.a;
    birds(g, ph, a, -50, 240, 450, 208, 5, 1.1, NIGHT);
    floaters(g, ph, a, [160, 196, 216, 300], 8, -1, aPetal, '255,226,170', 0.9);
    floaters(g, ph, a, [26, 60, 110, 290], 2, 1, aBalloon, WARM, 1.15);
    wisps(g, ph, a, 262, '255,224,210');
    meteor(g, ph, 0.4, 376, 16, 288, 58, a);
  },
  '09-telescope-milky-way': function(g, ph, m){ const a = m.a;
    meteor(g, ph, 0.05, 250, 20, 384, 96, a); meteor(g, ph, 0.56, 24, 70, 132, 148, a);
    { const u = frac(ph + 0.2), al = a*Math.sin(Math.PI*u), x = -10 + 420*u, y = 118 - 76*u;   // a satellite, steady, going over
      for(let k = 0; k < 5; k++) dot(g, x - k*6, y + k*1.1, 1.8 - k*0.28, SKYBLUE, al*(1 - k/5)); softLight(g, x, y, 9, SKYBLUE, 0.6*al); }
    fireflies(g, ph, a, 78, 252, 70, 18, 7, '214,255,190'); fireflies(g, ph + 0.3, a, 338, 254, 56, 18, 5, '214,255,190');
  },
  '10-fireflies-in-a-jar': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [14, 190, 386, 296], 16, 1, aSpark, '255,236,150', 1.1);
    fireflies(g, ph, a, 200, 176, 96, 62, 7, '255,236,150');
    meteor(g, ph, 0.36, 40, 20, 156, 78, a);
    halos(g, ph, a, 200, 190, 40, 120, 0.9, 2, '255,236,160', 1);
  },
  '11-violin-on-cloud': function(g, ph, m){ const a = m.a;
    soundLine(g, ph, a, [[228, 196], [276, 178], [308, 138], [346, 118], [392, 78]], 11, 2.2, WARM, 1.6);
    soundLine(g, ph + 0.5, a, [[150, 140], [112, 160], [78, 138], [44, 152], [6, 122]], 10, 2, LILAC, 1.4);
    floaters(g, ph, a, [120, 40, 214, 150], 4, 1, aHeart, PEACH, 0.85);
    floaters(g, ph, a, [20, 10, 380, 220], 10, -1, aSpark, WARM, 1);
    meteor(g, ph, 0.45, 372, 20, 262, 74, a);
    wisps(g, ph, a, 262, '226,200,255');
  },
  '12-shooting-star-mountains': function(g, ph, m){ const a = m.a;
    aurora(g, ph, a, 0, 400, 74, 74, '130,230,220', 0); aurora(g, ph, a, 0, 400, 100, 58, '180,160,255', 0.4);
    birds(g, ph + 0.5, a, 440, 176, -40, 140, 5, 1, NIGHT);
    meteor(g, ph, 0.08, 40, 18, 176, 74, a); meteor(g, ph, 0.72, 196, 12, 96, 66, a);
    floaters(g, ph, a, [10, 228, 390, 296], 9, 1, aSpark, WARM, 0.9);
  },
  '13-cassette-ribbon': function(g, ph, m){ const a = m.a;
    soundLine(g, ph, a, [[74, 150], [54, 128], [32, 142], [14, 108], [0, 118]], 9, 2, SKYBLUE, 1.5);
    soundLine(g, ph + 0.3, a, [[222, 176], [262, 172], [306, 188], [350, 166], [398, 176]], 10, 2.4, WARM, 1.6);
    floaters(g, ph, a, [64, 16, 196, 108], 4, 1, aNote, '255,222,160', 1);
    meteor(g, ph, 0.25, 30, 16, 142, 64, a);
    orbit(g, ph, a, 150, 156, 112, 34, -0.24, 22, WARM);
  },
  '14-hourglass-stars': function(g, ph, m){ const a = m.a;
    orbit(g, ph, a, 200, 154, 112, 30, -0.22, 30, WARM);
    orbit(g, 1 - ph, a, 200, 150, 92, 22, 0.3, 18, SKYBLUE);
    meteor(g, ph, 0.14, 30, 30, 134, 86, a); meteor(g, ph, 0.64, 388, 92, 300, 140, a);
    floaters(g, ph, a, [20, 10, 380, 230], 10, -1, aSpark, WARM, 1);
  },
  '15-paper-boat-clouds': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [240, 40, 386, 250], 5, 1, aLantern, '255,190,120', 1);
    floaters(g, ph, a, [14, 60, 92, 220], 3, 1, aLantern, '255,190,120', 0.8);
    leap(g, ph, 0.2, 290, 256, a, 1.2); leap(g, ph, 0.7, 34, 268, a, 1);
    meteor(g, ph, 0.42, 36, 24, 152, 74, a);
    wisps(g, ph, a, 266, '255,214,220');
  },
  '16-glowing-balloons': function(g, ph, m){ const a = m.a;
    floaters(g, ph, a, [20, 24, 380, 300], 9, 1, aBalloon, WARM, 1.1);
    floaters(g, ph, a, [0, 0, 400, 260], 18, -1, aPetal, '255,226,190', 0.75);
    meteor(g, ph, 0.33, 24, 18, 136, 66, a);
  },
  '17-night-train-viaduct': function(g, ph, m){ const a = m.a, x = -26 + 52*sstep(0.04, 0.96, m.w);
    if(a > 0.01) for(let j = 0; j < 8; j++){                                     // its steam, rolling up and back
      const u = frac(2*ph + j/8), al = a*(1 - u)*Math.min(1, u*6);
      softLight(g, 243 + x - 92*u, 140 - 34*u - 4*Math.sin(TAU*(u + j*0.3)), 5 + 17*u, '232,228,255', 0.5*al);
    }
    if(a > 0.01){ const bx = 251 + x, gr = g.createLinearGradient(bx, 154, bx + 90, 154); gr.addColorStop(0, rgba(WARM, 0.45*a)); gr.addColorStop(1, rgba(WARM, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(bx, 153); g.lineTo(bx + 90, 142); g.lineTo(bx + 90, 168); g.closePath(); g.fill(); }   // the lamp's beam ahead of it
    birds(g, ph, a, -40, 76, 440, 104, 4, 0.95, '214,214,255');
    fireflies(g, ph, a, 62, 232, 58, 30, 6, WARM); fireflies(g, ph + 0.5, a, 340, 236, 52, 30, 6, WARM);
    meteor(g, ph, 0.12, 60, 14, 176, 72, a); meteor(g, ph, 0.62, 300, 22, 208, 76, a);
  },
  '18-lamp-post-meteors': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 196, 244, 160, 26, 10, WARM);
    floaters(g, ph, a, [0, 0, 400, 270], 10, -1, aLeaf, '255,206,140', 1);
    meteor(g, ph, 0.06, 254, 80, 176, 126, a, 40); meteor(g, ph, 0.4, 390, 70, 296, 124, a, 40); meteor(g, ph, 0.74, 210, 14, 130, 62, a, 40);
    halos(g, ph, a, 107, 232, 14, 92, 0.2, 3, WARM, 1);
  },
  '19-lone-tree-galaxy': function(g, ph, m){ const a = m.a;
    fireflies(g, ph, a, 199, 228, 78, 34, 10, WARM);
    floaters(g, ph, a, [150, 222, 252, 292], 7, -1, aLeaf, '255,196,160', 0.9);
    floaters(g, ph, a, [20, 180, 380, 262], 10, 1, aSpark, LILAC, 0.9);
    meteor(g, ph, 0.14, 30, 46, 152, 108, a); meteor(g, ph, 0.58, 390, 150, 284, 204, a);
  },
  '20-telescope-constellation': function(g, ph, m){ const a = m.a, run = (CASSIOPEIA.length - 1)*sstep(0.24, 0.9, m.w);
    if(a > 0.01){
      const sweep = 0.11*Math.sin(TAU*ph), th = -2.05 + sweep, gr = g.createLinearGradient(250, 160, 250 + 130*Math.cos(th), 160 + 130*Math.sin(th));
      gr.addColorStop(0, rgba(WARM, 0.34*a)); gr.addColorStop(1, rgba(WARM, 0));                    // the glass searches the sky
      g.fillStyle = gr; g.beginPath(); g.moveTo(250, 160); g.lineTo(250 + 140*Math.cos(th - 0.12), 160 + 140*Math.sin(th - 0.12)); g.lineTo(250 + 140*Math.cos(th + 0.12), 160 + 140*Math.sin(th + 0.12)); g.closePath(); g.fill();
      if(run > 0){                                                                                   // a second constellation draws itself
        g.strokeStyle = rgba(SKYBLUE, 0.85*a); g.lineWidth = 1.8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(CASSIOPEIA[0][0], CASSIOPEIA[0][1]);
        for(let j = 0; j < CASSIOPEIA.length - 1 && j < run; j++){ const b = CASSIOPEIA[j], c = CASSIOPEIA[j + 1], f = Math.min(1, run - j); g.lineTo(b[0] + (c[0] - b[0])*f, b[1] + (c[1] - b[1])*f); }
        g.stroke();
      }
      CASSIOPEIA.forEach((q, j) => { const s = swell(ph + j/5 + 0.3); glint(g, q[0], q[1], 3 + 5*s, a*(0.35 + 0.6*s)); });
    }
    meteor(g, ph, 0.7, 388, 40, 300, 112, a);
    fireflies(g, ph, a, 322, 262, 66, 20, 7, WARM);
  },
  '21-paper-plane-stars': function(g, ph, m){ const a = m.a;
    for(const [off, y, s, dip] of [[0.15, 74, 0.55, 26], [0.62, 216, 0.75, -22]]){                   // two more planes pass
      const u = frac(ph + off), al = a*Math.min(1, 3*Math.sin(Math.PI*u)), x = -40 + 480*u, py = y + dip*Math.sin(TAU*u);
      if(al <= 0.02) continue;
      for(let k = 1; k <= 7; k++){ const v = u - k*0.022; dot(g, -40 + 480*v, y + dip*Math.sin(TAU*v) + 2, 1.5*s + 0.5, WARM, al*(0.7 - k*0.085)); }
      g.save(); g.translate(x, py); g.rotate(Math.atan2(dip*TAU*Math.cos(TAU*u), 480)); g.scale(s, s);
      g.fillStyle = rgba('255,244,228', 0.95*al); g.beginPath(); g.moveTo(24, 0); g.lineTo(-18, -11); g.lineTo(-8, 0); g.closePath(); g.fill();
      g.fillStyle = rgba('214,200,226', 0.95*al); g.beginPath(); g.moveTo(24, 0); g.lineTo(-8, 0); g.lineTo(-14, 9); g.closePath(); g.fill();
      g.restore();
    }
    meteor(g, ph, 0.36, 60, 20, 180, 80, a);
    floaters(g, ph, a, [20, 10, 380, 200], 10, -1, aSpark, WARM, 1);
  },
  '22-moon-swing': function(g, ph, m){ const a = m.a;
    hung(g, ph, a, 160, 78, 62, 8, 0); hung(g, ph, a, 229, 90, 40, 6, 0.3); hung(g, ph, a, 156, 62, 118, 5, 0.6);
    floaters(g, ph, a, [150, 90, 240, 250], 12, -1, aSpark, WARM, 0.9);
    meteor(g, ph, 0.22, 36, 22, 134, 82, a); meteor(g, ph, 0.68, 386, 70, 292, 136, a);
    wisps(g, ph, a, 254, '255,206,200');
  },
  // (the five by the forest pond are calm ones: a few slow fireflies, and no more)
  '23-paper-boat-dock': function(g, ph, m){ warmFlies(g, ph, m.a, [[90, 226, 50, 18, 2], [326, 190, 34, 18, 2]]); },
  '24-stone-arch': function(g, ph, m){ warmFlies(g, ph, m.a, [[200, 200, 40, 24, 2], [60, 226, 30, 18, 1], [338, 236, 30, 18, 1]]); },
  '25-lantern-pond': function(g, ph, m){ warmFlies(g, ph, m.a, [[60, 210, 34, 20, 2], [338, 214, 34, 20, 2]]); },
  '26-observatory': function(g, ph, m){ warmFlies(g, ph, m.a, [[140, 224, 34, 18, 2], [300, 240, 36, 20, 3]]); },
  '27-lantern-bridge': function(g, ph, m){ warmFlies(g, ph, m.a, [[172, 214, 30, 14, 1], [290, 226, 30, 18, 2], [60, 220, 30, 18, 1]]); },
  // the last ride: its snow, three depths, slow; after a drop, more of it for a while (fewer flakes on a phone)
  '28-last-ride': function(g, ph, m, c){ const a = m.a, small = !!(c && c.bg && c.bg.width <= 400);
    if(a <= 0.01) return;
    const heavy = m.drop >= 0 ? sstep(0, 1.5, m.drop)*(1 - sstep(6, NOWLIGHT.MOMENT.DROP_S, m.drop)) : 0;
    const more = heavy*30;
    let j = 0;
    for(const f of SNOW){
      if(small && f.small) continue;
      let al = a*f.a;
      if(f.extra){ al *= clamp01(more - j++); if(al <= 0.01) continue; }
      const u = frac(ph + f.p), y = f.y + f.fall*u, x = f.x + 5*u + f.w*Math.sin(TAU*(u + f.q));
      dot(g, x, y, f.s, '236,238,255', al*Math.min(1, u*8)*Math.min(1, (1 - u)*8));
    }
  },
};

// The light lands on a card: its lines draw themselves over the picture, t
// seconds after it did. How far the drawing has got, and how bright it is: it
// comes up softly, holds, and fades. (The frame's shader draws it, in one of
// ARRIVE's styles: a pen along the strokes, from one side, out from the heart,
// poured from the top, dust gathering, a bead running the strokes.)
// d: how long this drawing takes (smartLines chooses it).
function traceAt(t, d){ return t >= 0 ? sstep(0, 1, t/(d || NOWLIGHT.ARRIVE.DRAW_S)) : 0; }
function goldAt(t, d){ const A = NOWLIGHT.ARRIVE, end = (d || A.DRAW_S) + A.HOLD; return t >= 0 ? sstep(0, 0.5, t)*(1 - sstep(end, end + A.FADE_S, t)) : 0; }
// How the next drawing goes, from what the song is doing as the light lands.
// s: { bpm (0: none), pace (the light's frames a second; 0: still), warm (the
// song has been read), energy (how big it is just now, 0..1), phrase: null, or
// { next: seconds till a sung line starts (-1: none), len: its length, left:
// seconds left of the line being sung }, turn: how many landings before this }.
// Returns { wait, draw, style, gold }.
function smartLines(s){
  const A = NOWLIGHT.ARRIVE, turn = s.turn || 0, p = s.phrase;
  let draw = s.bpm > 0 ? A.BEATS*60/s.bpm : A.DRAW_S, wait = 0;
  if(p && p.next >= 0 && p.next <= A.WAIT_S && p.len > 0){ wait = p.next; draw = p.len; }   // a line is about to start: drawn with it
  else if(p && p.left >= A.DRAW[0]) draw = p.left;                                          // one is being sung: finished as it ends
  draw = Math.max(A.DRAW[0], Math.min(A.DRAW[1], draw));
  if(s.pace > 0){ const room = A.SHARE*NOWLIGHT.STORY/s.pace; draw = Math.max(1.2, Math.min(draw, room - A.HOLD - wait)); }   // a fast song leaves the card time for its story
  const loud = s.energy >= A.LOUD, list = loud ? A.WARM : A.CALM;
  return { wait: wait, draw: draw, style: s.warm ? list[turn % list.length] : turn % A.STYLES, gold: s.warm ? A.GOLD[loud ? 1 : 0] : (A.GOLD[0] + A.GOLD[1])/2 };
}
// While its lines draw, a card holds the pose they were drawn from (its loop and
// its story at the start), so nothing is seen twice; then it eases into motion.
// move: how fast its loop goes, t seconds after the light landed. storyFrom: its
// story, s along its way, told from where it was when the holding ended.
function moveAt(t, d){ const A = NOWLIGHT.ARRIVE, end = (d || A.DRAW_S) + A.HOLD; return t >= 0 ? sstep(end, end + A.FADE_S, t) : 0; }
function storyFrom(s, from){ return clamp01((s - from)/Math.max(0.05, 1 - from)); }
// A painted scene's lines are of it at rest. Where a part of it moves (the
// waves, the bee, the butterfly), only the still part is drawn on: from this
// height to that one (0 the card's bottom, 1 its top). (The bee is drawn just
// above its flower, not on itself, so it is left out.)
const STILL_PART = { bee: [-1, 0.43] };
for(const k in MORE) if(ALIVE[k]) ALIVE[k].more = MORE[k];

const NO_CUT = {};
// A picture card at the moment m. pic: its picture (4:3); alive: its entry in
// ALIVE, or none; cut: its layers (cutOut), or none.
function paintCard(g, pic, alive, cut, ph, m){
  m = m || STILL;
  if(!alive) return paintPhoto(g, pic, ph, m);
  const c = cut || NO_CUT;
  g.save();
  if(alive.zoom){ const near = sstep(0, 1, m.w), z = 1 + alive.zoom*near; g.translate(200, 150 - (alive.rise || 0)*near); g.scale(z, z); g.translate(-200, -150); }
  const lean = deepen(g, m);
  if(c !== NO_CUT) c.near = NOWLIGHT.DEPTH.NEAR*lean;
  g.drawImage(c.bg || pic, 0, 0, 400, 300);
  alive.paint(g, ph, m, c, c.bg || pic);
  if(m.a > 0.01){
    if(alive.more) alive.more(g, m.gph === undefined ? ph : m.gph, m, c);
    sparkle(g, m.pops, m.a);
    g.save(); g.translate(NOWLIGHT.DEPTH.MOTES*lean, 0); motes(g, NEAR_MOTES, ph, '255,236,214', NOWLIGHT.DEPTH.MOTE_LEVEL*m.a); g.restore();
  }
  g.restore();
}
// The depth's base: the whole card a touch nearer as it comes alive, the far
// layer leaning one way. Returns how far the card leans (-1..1, 0 when still).
function deepen(g, m){
  const D = NOWLIGHT.DEPTH, lean = Math.max(-1, Math.min(1, (m.tilt || 0)))*m.a, z = 1 + D.ZOOM*m.a;
  if(z !== 1){ g.translate(200, 150); g.scale(z, z); g.translate(-200 - D.BACK*lean, -150); }
  return lean;
}
// A card cut in two for its story. pic: its picture, a canvas. Returns
// { fg, bg, box }: the thing (cropped to its box, see-through round it), and
// the picture without it (where it was, filled from what is beside it: row by
// row if cut.rows, else from all round). Browser only.
function cutOut(doc, pic, cut){
  const W = pic.width, H = pic.height, s = W/400, sy = H/300;
  const mk = (w, h, read) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  const b = cut.box, bx = Math.max(0, Math.floor(b[0]*s)), by = Math.max(0, Math.floor(b[1]*sy)), bw = Math.min(W, Math.ceil(b[2]*s)) - bx, bh = Math.min(H, Math.ceil(b[3]*sy)) - by;
  // the matte: what is cut out, as opacity
  const [mc, mg] = mk(W, H, !!(cut.dark || cut.light));
  mg.save(); mg.setTransform(s, 0, 0, sy, 0, 0); mg.fillStyle = '#fff'; cut.draw(mg); mg.restore();
  if(cut.dark || cut.light){                               // ...of that, only what is dark (light: only what is bright)
    const [, rg] = mk(bw, bh, true);
    rg.drawImage(pic, bx, by, bw, bh, 0, 0, bw, bh);
    const src = rg.getImageData(0, 0, bw, bh).data, im = mg.getImageData(bx, by, bw, bh), d = im.data;
    for(let k = 0; k < d.length; k += 4){ const l = 0.299*src[k] + 0.587*src[k + 1] + 0.114*src[k + 2]; d[k + 3] = Math.round(d[k + 3]*(cut.light ? sstep(cut.light[0], cut.light[1], l) : 1 - sstep(cut.dark[0], cut.dark[1], l))); }
    mg.putImageData(im, bx, by);
  }
  if(cut.solid){ mg.save(); mg.setTransform(s, 0, 0, sy, 0, 0); mg.fillStyle = '#fff'; cut.solid(mg); mg.restore(); }   // ...and all of these, however bright
  const [fg, fgc] = mk(bw, bh);
  fgc.drawImage(pic, bx, by, bw, bh, 0, 0, bw, bh);
  fgc.globalCompositeOperation = 'destination-in'; fgc.drawImage(mc, bx, by, bw, bh, 0, 0, bw, bh);
  const [bg, bgc] = mk(W, H);
  bgc.drawImage(pic, 0, 0);
  bgc.globalCompositeOperation = 'destination-out';
  bgc.drawImage(mc, 0, 0);
  const grow = (cut.grow || 0)*s;
  if(grow) for(let k = 0; k < 8; k++) bgc.drawImage(mc, Math.cos(k*Math.PI/4)*grow, Math.sin(k*Math.PI/4)*grow);
  // ...filled from what is next to it (a patch a little larger than the hole is healed by itself, so the far parts of the picture do not tint it)
  const pad = Math.ceil(grow + 7*s), hx = Math.max(0, bx - pad), hy = Math.max(0, by - pad), hw = Math.min(W, bx + bw + pad) - hx, hh = Math.min(H, by + bh + pad) - hy;
  const [patch, pc] = mk(hw, hh, !!cut.rows);
  pc.drawImage(bg, hx, hy, hw, hh, 0, 0, hw, hh);
  if(cut.rows) fillRows(pc, hw, hh, Math.max(2, Math.round(3*s)), Math.max(2, Math.round((cut.rows === true ? 3 : cut.rows)*sy)));
  heal(doc, patch);
  bgc.globalCompositeOperation = 'destination-over'; bgc.drawImage(patch, hx, hy);
  mc.width = mc.height = patch.width = patch.height = 0;
  return { fg: fg, bg: bg, box: [bx/s, by/sy, (bx + bw)/s, (by + bh)/sy] };
}
// A card's own lights, lifted out of it: what is warm or teal and
// brighter than what is round it, inside glow.draw's shapes. Returns
// { sharp, soft, box }: they themselves, and a small copy of them that is a
// soft halo drawn large. Browser only.
function glowOut(doc, pic, glow){
  const s = pic.width/400, sy = pic.height/300, b = glow.box, w = Math.round((b[2] - b[0])*s), h = Math.round((b[3] - b[1])*sy);
  const mk = (cw, ch, read) => { const c = doc.createElement('canvas'); c.width = cw; c.height = ch; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  const [read, g] = mk(w, h, true), [mc, mg] = mk(w, h, true), [sharp, sg] = mk(w, h);
  g.drawImage(pic, b[0]*s, b[1]*sy, w, h, 0, 0, w, h);
  mg.setTransform(s, 0, 0, sy, -b[0]*s, -b[1]*sy); mg.fillStyle = '#fff'; glow.draw(mg);
  const tw = Math.max(1, Math.round(w/(10*s))), th = Math.max(1, Math.round(h/(10*sy))), [tiny, tg] = mk(tw, th), [round, rg] = mk(w, h, true);
  tg.imageSmoothingEnabled = rg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high'; tg.drawImage(read, 0, 0, tw, th); rg.drawImage(tiny, 0, 0, w, h);   // what is round each place, on the whole
  const im = g.getImageData(0, 0, w, h), d = im.data, m = mg.getImageData(0, 0, w, h).data, o = rg.getImageData(0, 0, w, h).data;
  for(let k = 0; k < d.length; k += 4){                    // (brighter than that, and warm or teal: a light, not lit stone)
    const warm = sstep(4, 34, d[k] - o[k])*sstep(22, 52, d[k] - d[k + 2]), teal = sstep(6, 36, d[k + 1] - o[k + 1])*sstep(10, 40, d[k + 2] - d[k]);
    d[k + 3] = Math.round(m[k + 3]*Math.max(warm, teal));
    const lift = 235/Math.max(60, d[k], d[k + 1], d[k + 2]); d[k] *= lift; d[k + 1] *= lift; d[k + 1] *= 1 - 0.14*warm; d[k + 2] *= lift*(1 - 0.5*warm);   // its own colour at its full light, the gold a little warmer
  }
  tiny.width = tiny.height = round.width = round.height = 0;
  g.putImageData(im, 0, 0); sg.drawImage(read, 0, 0);       // (kept on a canvas that is not read from: Safari draws one that is slowly)
  let from = sharp, cw = w, ch = h;                        // halved and halved again, so nothing of it is skipped
  for(let cut = pic.width > 400 ? 3 : 2; cut > 0; cut--){
    cw = Math.max(1, Math.round(cw/2)); ch = Math.max(1, Math.round(ch/2));
    const [half, hg] = mk(cw, ch); hg.imageSmoothingEnabled = true; hg.drawImage(from, 0, 0, cw, ch);
    if(from !== sharp) from.width = from.height = 0;
    from = half;
  }
  mc.width = mc.height = read.width = read.height = 0;
  return { sharp: sharp, soft: from, box: b };
}
function insideBox(b, p){ return p.x >= b[0] && p.x <= b[2] && p.y >= b[1] && p.y <= b[3]; }
// Fills what is see-through in a canvas row by row: across each row, from the
// colour at the hole's left to the colour at its right. For a thing that lay on
// water or in a sky, whose colours run level: the horizon stays a line, the
// water under it stays dark (healing from all round would grey them together,
// and leave the thing's ghost). k: how many pixels each side is read from;
// soft: how far up and down the fill is then smoothed (more for a bank of
// cloud, which has no level lines to keep: it becomes a mist). What has no
// side to read from is left for heal().
function fillRows(g, w, h, k, soft){
  const im = g.getImageData(0, 0, w, h), d = im.data, filled = new Uint8Array(w*h);
  const side = (y, x, step) => {                           // the mean of the k whole pixels from x on, going step
    let r = 0, gr = 0, b = 0, c = 0;
    for(let j = 0; j < k; j++){ const xx = x + j*step; if(xx < 0 || xx >= w) break; const o = (y*w + xx)*4; if(d[o + 3] < 250) break; r += d[o]; gr += d[o + 1]; b += d[o + 2]; c++; }
    return c ? [r/c, gr/c, b/c] : null;
  };
  for(let y = 0; y < h; y++){
    let x = 0;
    while(x < w){
      if(d[(y*w + x)*4 + 3] >= 250){ x++; continue; }
      let x1 = x; while(x1 < w && d[(y*w + x1)*4 + 3] < 250) x1++;
      const A = side(y, x - 1, -1), B = side(y, x1, 1), L = A || B, R = B || A;
      if(L) for(let xx = x; xx < x1; xx++){
        const o = (y*w + xx)*4, t = (xx - x + 0.5)/(x1 - x), a = d[o + 3]/255;
        for(let c = 0; c < 3; c++) d[o + c] = d[o + c]*a + (L[c] + (R[c] - L[c])*t)*(1 - a);
        d[o + 3] = 255; filled[y*w + xx] = 1;
      }
      x = x1;
    }
  }
  const src = new Uint8ClampedArray(d);                    // ...then smoothed up and down, so no row stands out as a streak
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    if(!filled[y*w + x]) continue;
    let r = 0, gr = 0, b = 0, c = 0;
    for(let j = -soft; j <= soft; j++){ const yy = y + j; if(yy < 0 || yy >= h || !filled[yy*w + x]) continue; const o = (yy*w + x)*4; r += src[o]; gr += src[o + 1]; b += src[o + 2]; c++; }
    const o = (y*w + x)*4; d[o] = r/c; d[o + 1] = gr/c; d[o + 2] = b/c;
  }
  g.putImageData(im, 0, 0);
}
// Fills what is see-through in a canvas from what is round it: the picture is
// made smaller and smaller (each time a hole's edge creeps inward), and the
// small ones are laid back under the large, the smallest first. Soft, and
// right at a hole's edge, which is what shows when the thing over it moves.
function heal(doc, c){
  const levels = [c];
  let w = c.width, h = c.height;
  while(w > 1 || h > 1){
    w = Math.max(1, Math.ceil(w/2)); h = Math.max(1, Math.ceil(h/2));
    const d = doc.createElement('canvas'); d.width = w; d.height = h;
    const g = d.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(levels[levels.length - 1], 0, 0, w, h);
    levels.push(d);
  }
  for(let i = levels.length - 2; i >= 0; i--){
    const g = levels[i].getContext('2d');
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.imageSmoothingEnabled = true;
    g.drawImage(levels[i + 1], 0, 0, levels[i].width, levels[i].height);
    g.restore();
  }
  const g = c.getContext('2d');                            // what is still a little see-through is closed with itself
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over';
  for(let k = 0; k < 3; k++) g.drawImage(c, 0, 0);
  g.restore();
  for(let i = 1; i < levels.length; i++) levels[i].width = levels[i].height = 0;
}

// ---- The picture cards' neon lines ---------------------------------------------------
// What a picture card to come shows: its main shapes only, traced by hand over
// the painting (no stars, no dust, no bokeh), in the card's own 400 x 300.
// A stroke is a string of points "x,y x,y ...": a smooth line through them;
// begun with L: straight from point to point; with O: an oval, "O cx,cy rx,ry"
// (one radius: a circle). They are listed in the order they are drawn in.
// A card with none here (one added later) has its picture's strongest edges.
function moonLines(outer, inner){ return [outer, inner]; }
const MOON_R = moonLines('309,43 321,50 328,65 322,79 309,86 296,84 287,76', '287,76 300,75 311,66 314,55 309,43');   // the Moon four of the paintings share
function balloonLines(list){
  const out = [];
  for(const b of list){
    const x = b[0], y = b[1], rx = +(b[2]*0.9).toFixed(1), ry = +(b[2]*1.08).toFixed(1), k = y + ry;
    out.push('O ' + x + ',' + y + ' ' + rx + ',' + ry);
    if(b[2] > 9 && k + 18 <= 306) out.push(x + ',' + k.toFixed(1) + ' ' + (x - 2.5) + ',' + (k + 9).toFixed(1) + ' ' + (x + 1) + ',' + (k + 18).toFixed(1));
  }
  return out;
}
function archLines(list){                                  // [x0, x1, foot] of each arch of the viaduct
  return list.map(a => { const x0 = a[0], x1 = a[1], f = a[2], m = (x0 + x1)/2; return x0 + ',' + f + ' ' + x0 + ',182 ' + (x0 + 6) + ',172 ' + m + ',168.5 ' + (x1 - 6) + ',172 ' + x1 + ',182 ' + x1 + ',' + f; });
}
// the two trees the forest pond's cards stand between, and the far shore
const FOREST = ['40,0 44,40 49,75 45,110 36,140 18,160 0,167', '88,18 80,50 72,76 67,110 63,140 70,164 88,178 106,188', '73,66 95,49 118,35 142,24 167,17', '353,20 366,55 372,90 377,132 388,155 400,167', '334,62 344,85 352,106 356,139 347,166 323,177 299,193', '333,57 318,47 303,43 278,26'];
const FAR_SHORE = ['108,170 135,166 160,172 190,171', '252,172 280,168 310,166'];
const LANTERN = (x, y, k) => ['L ' + [[-4, 5], [-5, -4], [5, -4], [4, 5], [-4, 5]].map(p => (x + p[0]*k) + ',' + (y + p[1]*k)).join(' '), 'L ' + [[-6.5, -4], [0, -9], [6.5, -4], [-6.5, -4]].map(p => (x + p[0]*k) + ',' + (y + p[1]*k)).join(' ')];
const PAPER_LANTERN = (x, y, w, h) => ['L ' + [[-0.5, -0.32], [-0.3, -0.48], [0, -0.5], [0.3, -0.48], [0.5, -0.32], [0.36, 0.45], [0, 0.5], [-0.36, 0.45], [-0.5, -0.32]].map(p => (x + p[0]*w).toFixed(1) + ',' + (y + p[1]*h).toFixed(1)).join(' ')];
const LINES = {
  '01-piano-on-cloud': [
    '163,120 192,92 220,65', '220,65 237,62 253,64', '253,64 240,80 250,88 270,93 276,103 266,114 248,124 236,128', 'L 212,82 240,146',
    'L 150,135 155,120 196,125 198,142 150,135', 'L 125,147 125,133 150,133', '198,132 240,128 268,129 282,134 283,158 264,164 244,176 232,189 212,190 188,188',
    'L 125,147 200,164 188,175 110,156 125,147', 'L 110,156 110,166 188,188 188,175', 'L 117,156 190,174',
    'L 133,174 135,208 141,208 142,178', 'L 208,190 210,232 218,232 221,188', 'L 259,167 260,202 267,202 268,165', 'L 167,185 168,218 178,219 180,188', 'L 160,221 188,222',
    '56,222 66,202 92,188 112,188 128,196', '272,188 292,180 312,190 330,204 348,226 338,240 312,244 296,258 272,262 248,272 216,278 188,276 166,264 140,266 118,262 102,250 82,246 62,234 56,222',
    '92,222 112,208 134,214', '150,248 178,234 200,244', '226,236 250,222 276,230',
    '314,38 328,42 334,58 329,73 314,81 300,80 294,73', '294,73 307,73 317,64 320,51 314,38'],
  '02-candle-on-cloud': [
    '200,95 196,107 195,118 200,125 205,119 204,107 200,95', 'L 200,125 200,132', 'O 200,134 16,4', 'L 184,134 184,198', 'L 216,134 216,198', 'O 199,201 45,10',
    '88,252 97,240 117,230 122,215 137,203 154,200', '244,206 247,230 272,231 307,239 322,252 312,265 282,268 242,264 212,266 187,265 167,260 157,266 127,268 92,265 88,252',
    '122,215 142,217 157,228', '167,260 165,245 180,240 196,246', '247,230 232,236 226,250',
    '205,90 219,72 240,60 263,52 286,40',
    '326,36 338,43 342,57 337,71 322,78 309,75 300,66', '300,66 315,67 325,59 328,47 326,36'],
  '03-moonlight-dance': [
    'O 184,154.5 6.5', 'O 216,158 6', 'O 222,155.5 3',
    'L 177,165 191,165 189,195 179,195 177,165', 'L 190,166 200,151 202,142', 'L 177,166 173,183 176,197', 'L 180,195 175,230', 'L 186,195 192,228',
    'L 214,168 204,145 202,142', 'L 214,170 193,176', 'L 212,166 220,167 219,184', '219,184 228,201 236,214 244,221', '244,221 228,227 210,228 192,226', '192,226 204,211 213,193 214,170',
    'O 200,143 66.5',
    '0,244 60,233 130,226 200,224 270,226 340,233 400,244'],
  '04-rain-on-window': [
    'L 11,11 196,11 196,136 11,136 11,11', 'L 205,11 390,11 390,136 205,136 205,11', 'L 11,145 196,145 196,279 11,279 11,145', 'L 205,145 390,145 390,279 205,279 205,145',
    'O 309,56 21',
    '37,14 35,50 39,82 36,108', 'O 36,111 2.5', '122,30 124,60 120,92', 'O 120,95 2.5', '162,80 159,108 163,126', 'O 163,129 2', '240,14 243,44 239,80 242,100', 'O 242,103 2.5',
    '352,40 349,70 353,102', 'O 353,105 2', '66,150 69,190 65,232', 'O 65,235 2.5', '150,160 147,190 151,216 148,240', 'O 148,243 2.5', '236,156 239,190 235,214', 'O 235,217 2',
    '332,150 330,186 334,220 331,248', 'O 331,251 2.5'],
  '05-record-player-in-the-sky': [
    'L 144,174 263,174 283,201 123,201 144,174', 'L 123,201 123,217 283,217 283,201', 'O 195,187 52,11.5', 'O 195,186 10,2.5', 'L 254,179 219,185', 'O 254,179 4,3', 'L 213,184 220,183 221,188 214,189 213,184',
    'O 140,83 3.5,3', 'L 143,83 143,70', 'O 157,110 3.5,3', 'L 160,110 160,97', 'O 173,143 3.5,3', 'L 176,143 176,130 180,134', 'O 203,120 3.5,3', 'L 206.5,120 206.5,107 211,111',
    '64,274 65,256 80,240 100,237 116,240 130,248 143,246', '143,246 134,232 135,218', '283,218 293,233 292,250 280,258 268,259 274,274', '296,274 297,256 310,245 324,247 334,258 336,274', 'L 64,275 336,275',
    '104,258 118,244 140,249 146,262', '208,219 214,240 240,246 256,232 254,219',
    '68,33 56,38 49,52 52,64 62,73 76,73 87,66', '87,66 74,66 66,58 63,47 68,33'],
  '06-lighthouse-night': [
    'L 292,114 288,204', 'L 311,114 316,204', 'L 287,111 317,111 317,114 287,114 287,111', 'L 293.5,111 293.5,91 310,91 310,111', 'L 302,91 302,111', 'L 290,91 301.5,77 313,91 290,91', 'O 301.5,74.5 2',
    'L 291,127.5 312,127.5', 'L 290.5,143.5 312.5,143.5', 'L 290,160 313,160', 'L 289,176.5 314,176.5', 'L 288.5,193.5 315,193.5',
    '231,298 240,238 262,212 277,205 337,200 377,204 400,210',
    'L 291,96 76,26', 'L 291,102 92,49',
    'L 0,214 249,214', 'L 58,238 88,238', 'L 50,251 92,251', 'L 62,263 98,263', 'L 52,276 106,276', 'L 64,286 100,286', '150,232 160,229 170,232', '118,258 128,255 138,258', '178,272 188,269 198,272',
    '67,31 56,37 51,50 55,62 65,68.5 76,68 84.5,62', '84.5,62 72,62 64,54 62,43 67,31'],
  '07-paper-boat-moon-lake': [
    'L 154,220 246,220 232,240 168,240 154,220', 'L 177,220 200,175.5 223,220', 'L 200,175.5 200,220', 'L 196,220 168,240',
    'O 200,83.5 33.5',
    '0,170 75,168 150,173 200,175 300,176 400,179', 'L 0,183 148,184', 'L 250,184 400,185',
    '140,240 150,246 170,249', '262,240 250,246 230,249',
    'L 172,252 228,252', 'L 160,264 236,264', 'L 178,276 216,276', 'L 150,289 250,289'],
  '08-hot-air-balloon-dusk': [
    '174.5,175.5 161,158 141,132 130,104 132,82 142,62 160,47 187,42 214,47 232,62 242,82 243,104 233,132 214,158 199.5,175.5',
    '187,42 165,60 151,95 154,130 166,157 178,175', '187,42 177,65 174,100 178,140 184,175', '187,42 198,65 200,100 196,140 189,175', '187,42 211,60 222,95 219,130 206,157 195,175',
    'L 175,176 179,190', 'L 199,176 195,190', 'L 176,190 198,190 197,206 177,206 176,190', 'L 176,198 197,198',
    '318,93.5 308,80 303.5,68 307,58 320,51.5 333,58 337,68 332,80 322,93.5', '320,52 313,70 318,93', 'L 317,99 323,99 323,104 317,104 317,99',
    '0,272 22,260 46,242 67,247 97,262 127,267 152,277 162,297', '232,298 247,285 267,280 292,262 297,247 322,245 347,246 377,252 400,262', '46,242 56,255 76,257', '322,246 330,258 350,258'],
  '09-telescope-milky-way': [
    'L 219,189 288,147 296,156 228,200 219,189', 'O 292,152 4,6', 'L 233,180 241,191', 'L 264,161 272,173', 'L 219,189 214,194 222,204 228,200',
    'L 252,188 237,226', 'L 254,188 259,228', 'L 255,188 277,224',
    '0,250 50,240 100,233 160,228 200,226 300,227 400,233',
    '40,232 80,192 110,160 150,130 185,95 228,62 265,25 288,0', '112,232 150,200 190,176 222,136 265,106 300,72 345,46 400,4',
    'L 42,73 100,40', 'L 94,40 106,40', 'L 100,34 100,46'],
  '10-fireflies-in-a-jar': [
    'L 170.5,122.5 229.5,122.5 229.5,133 170.5,133 170.5,122.5', '173,133 172,142 165,151 164.5,162 164.5,224 169,235 181,240 200,241 221,240 231,235 235.5,224 235.5,162 235,151 228,142 227,133', 'L 174.5,153 174.5,227',
    '0,195 47,192 97,195 162,189', '238,189 297,187 347,182 400,173',
    '20,300 24,282 31,269', '50,300 46,280 40,271', '88,300 95,276', '300,300 305,278 314,269', '340,300 336,281', '370,300 377,273',
    '322,29 333,35 338,47 334,59 323,65 313,64 306,58.5', '306,58.5 318,58 326,50 327,40 322,29'],
  '11-violin-on-cloud': [
    '160,160 166,146 180,141 193,146 199,156 208,158 222,159 236,168 242,182 238,198 226,208 212,210 200,204 195,192 186,184 172,178 162,172 160,160',
    'L 125,127 177,161', 'L 130,121 182,155', 'O 119,122 6,5', 'L 126,118 131,112', 'L 134,124 141,119', 'L 122,133 117,138', 'L 180,160 228,192', 'L 219,184 235,194 229,201 214,191 219,184', 'L 213,175 205,188',
    '202,165 210,169 220,172', '190,182 197,189 205,198', 'L 151,225 284,137',
    '62,267 68,252 85,242 102,240 108,222 130,217 150,222 164,214', '232,210 250,207 275,219 288,237 300,247 320,246 338,257 340,270 330,278 200,279 70,279 62,267', '108,222 113,240 130,250', '200,262 215,248 238,252', '288,237 273,244 267,258',
    'O 126.5,99.5 3.5,3', 'L 130,99.5 130,87', 'O 280,99.5 3.5,3', 'L 283.5,99.5 283.5,87', 'O 110,140 3.5,3', 'L 113.5,140 113.5,128 117,131', 'O 300,150 3.5,3', 'L 303.5,150 303.5,138 307,141',
    '61,30.5 50,37 44,50 47,62 56,69 69,70 80,64', '80,64 67,63 59,55 56,43 61,30.5'],
  '12-shooting-star-mountains': [
    'L 300,36 192,92', 'L 300,36 214,88', 'L 292,36 308,36', 'L 300,28 300,44',
    '0,197 32,197 62,190 97,174 127,157 157,139.5 177,154 200,167 227,170',
    '0,207 32,200 67,192 92,182 122,190 141,199.5 167,197 187,176 212,170 237,160 262,182 282,200 307,202 347,187 400,157',
    '0,236 37,247 77,237 137,212 172,222 222,225 252,232 297,222 322,207 357,210 400,212',
    '0,272 32,262 72,275 117,280 162,272 222,282 272,272 322,280 400,272'],
  '13-cassette-ribbon': [
    'L 71.5,125 199,98 229,170 100,214 71.5,125', 'L 85,132 192,108 213,152 103,185 85,132', 'O 123.5,152.5 23', 'O 123.5,152.5 9', 'O 178,139 22', 'O 178,139 9', 'L 122,197 210,172 216,185 129,210',
    '152,201 161,216 150,232 148,243 158,248 180,242 200,224 214,213 234,198 251,195 261,202 255,216 228,224 208,222 195,214 184,198 183,186',
    '215,212 250,222 285,206 303,175 290,148 258,122 238,98 248,72 272,58 294,58',
    '0,70 30,62 45,52 70,60 90,70 130,76', '292,116 318,108 335,112 352,92 372,84 400,90',
    '0,175 20,166 45,172 60,192', '300,196 322,178 345,183 362,166 400,170', '0,250 30,236 55,244 85,236 115,255 150,262', '250,268 280,248 305,254 335,232 370,240 400,225'
  ].concat(MOON_R),
  '14-hourglass-stars': [
    '134,81 145,72 170,62 200,57 228,57 236,63 232,72 214,82 188,89 160,94 141,96 133,89 134,81',
    '165,233 180,226 205,218 240,210 262,209 268,216 262,228 238,240 205,248 180,249 167,243 165,233',
    '157,97 155,112 162,126 178,137 193,147 198,153 195,162 182,173 176,188 178,205 188,218', '222,86 224,102 219,116 210,128 205,140 206,152 214,162 229,170 241,184 243,200 238,212',
    '162,121 180,118 205,112 219,107', '180,212 194,198 204,192 216,200 233,205',
    'L 142,96 171,226', 'L 148,96 177,224', 'L 228,80 253,209', 'L 233,79 259,208',
    '56,197 98,192 134,186 160,173 188,158', '214,146 234,129 262,118 298,119 336,107 352,92',
    '0,176 18,159 40,151 52,168 72,175 95,200', '300,205 320,183 345,188 362,161 385,150 400,156', '0,262 40,248 80,260 120,255', '280,262 320,248 360,262 400,240'
  ].concat(MOON_R),
  '15-paper-boat-clouds': [
    'L 73,157 129,167.5 152.5,131 176.5,161 225.5,145 199.5,208 110,218.5 73,157', 'L 74,158 156,192 225,146', 'L 110,218 156,192 199,208', 'L 152.5,131 157,192', 'L 129,168 156,182 176.5,161',
    '196,150 222,128 256,132 288,127 320,117 346,94 362,82', '198,159 226,141 261,146 296,138 330,119',
    '0,190 20,172 45,166 62,182 75,196', '32,232 68,218 100,227 132,233 172,228', '200,214 225,196 250,200 270,184 300,188 320,172 345,160 370,170 400,150', '0,258 35,244 70,252 105,246 140,262', '230,258 262,244 290,250 330,236 370,246 400,232', '92,224 130,231 172,223 212,212'
  ].concat(MOON_R),
  '16-glowing-balloons': balloonLines([[71, 236, 28], [36.5, 193, 19], [126, 190, 19], [145, 242, 20], [196, 172, 14], [138.5, 133, 12], [242, 139, 12], [175, 87, 8], [234.5, 86, 10], [348, 44, 10], [356, 76, 7], [325, 90, 8], [214.5, 121, 8], [279, 132, 7], [213, 220, 11], [15, 268, 18], [101, 282, 19]])
    .concat(['O 252,53.5 16', '232,256 260,234 290,242 320,216 350,222 400,196', '0,150 25,130 52,134 72,114']),
  '17-night-train-viaduct': [
    'L 124,149 165,149 165,158 124,158 124,149', 'L 167.5,149 209,149 209,158 167.5,158 167.5,149', 'L 210,150 214,145.5 224,145.5 224,150 241,150 241,143.5 246,143.5 246,150 250,152 250,158 210,158 210,150',
    'L 130,153 135,153', 'L 143,153 148,153', 'L 156,153 160,153', 'L 173,153 178,153', 'L 186,153 191,153', 'L 199,153 203,153', 'L 215,152 220,152',
    '243,141 236,134 222,130 204,124 180,122 160,114 135,112 112,103',
    'L 52,160 360,160', 'L 58,166 352,166'
  ].concat(archLines([[89, 121, 198], [133.5, 166.5, 212], [177.5, 211.5, 222], [224, 256, 216], [268.5, 300, 198]]), [
    '0,120 20,114 45,131 75,142 100,147', '300,150 330,137 357,127 380,131 400,143',
    '0,145 30,165 65,188 100,215 150,245 200,262 238,272', '400,198 360,215 320,240 280,262 252,290',
    '341,28 345.5,36 342,44 336,47 330,46.5', '330,46.5 337,43 340,37 341,28']),
  '18-lamp-post-meteors': [
    'L 94.5,104 101,95 107.5,92 114,95 120,104 94.5,104', 'L 107.5,85 107.5,92', 'L 97,105 101,123 114,123 118,105', 'L 107.5,105 107.5,123', 'L 101,123 103,128 112,128 114,123',
    'L 105.5,129 104,196 102,228', 'L 110,129 111,196 113,228', 'L 103,134 112.5,134', 'L 101.5,190 113.5,190', 'L 99,228 116,228 118,233 97,233 99,228',
    '0,222 22,219.5 57,217 97,225', '119,230 167,237 222,247 272,259.5 322,269.5 400,287',
    'L 138,70 162,57', 'L 309,57 352,29', 'L 211,117 247,93', 'L 300,137.5 324,122.5',
    '0,150 22,152 47,172 77,184 100,182', '124,194 135,189 160,196 195,204 230,196 260,206 285,194 312,188 330,170 352,166 370,150 400,146',
    '30,241 34,226 40,218', '55,237 54,223 50,214', '130,246 135,232', '10,263 14,249 20,240'],
  '19-lone-tree-galaxy': [
    '191,236 177,239 166,234 163,224 168,214 172,205 182,200 190,194 202,193 211,197 221,200 228,208 234,217 233,228 224,235 212,234 205,238', 'L 197,236 196,253', 'L 203,236 204,253', 'L 199,242 191,232', 'L 201,242 211,230',
    '0,279.5 50,277 125,267 165,255 200,251 240,255 280,265 350,277 400,284',
    'O 200,95 9,6',
    '209,93 214,103 200,111 179,108 169,93 180,76 209,67 247,70 275,86 284,108 268,132', '191,97 186,87 200,79 221,82 231,97 220,115 191,126 153,122 125,106 116,84 133,62',
    '102,122 132,141 176,147', '250,46 284,60 298,85',
    'L 309,139.5 360,117',
    '0,262 30,259 60,267 95,268', '300,262 330,268 365,261 400,268'],
  '20-telescope-constellation': [
    'L 192,47.5 224.5,59 248,80.5 288,88 279,108.5 247,99.5 248,80.5',
    'L 187,47.5 197,47.5', 'L 192,42.5 192,52.5', 'L 219.5,59 229.5,59', 'L 224.5,54 224.5,64', 'L 243,80.5 253,80.5', 'L 248,75.5 248,85.5', 'L 283,88 293,88', 'L 288,83 288,93', 'L 274,108.5 284,108.5', 'L 279,103.5 279,113.5', 'L 242,99.5 252,99.5', 'L 247,94.5 247,104.5',
    'L 248,164 255,156.5 300,192 295,199 248,164', 'O 251,160 5,6', 'L 286,175 303,188', 'L 271,184 271,197', 'L 269,196 251,264', 'L 272,198 274,262', 'L 275,196 297,263', 'L 260,232 285,232',
    '0,292 47,282 97,277 147,267 197,259.5 247,249.5', '299,245 347,244.5 400,252',
    '0,184 22,179.5 52,197 87,217 122,222 147,229.5 167,242', '297,222 322,212 352,197 377,184.5 400,179.5',
    '52,24.5 45,30 43.5,39 47,46 55,48 63,47', '63,47 55,43 50,36 49,30 52,24.5'],
  '21-paper-plane-stars': [
    'L 185,129 231.5,116.5 209,142 201.5,136 197.5,144.5 194,134 185,129', 'L 194,134 231.5,116.5', 'L 201.5,136 231.5,116.5',
    '194,137 180,146 158,156 134,164 108,172 84,175 62,169 54,157 70,148 90,151',
    '0,157 20,165 50,187 80,200 120,220 165,230 200,235 240,230 280,220 320,210 345,185 365,165 380,150 400,142',
    '0,215 30,222 60,235 100,250 150,256', '250,262 280,245 310,248 340,228 370,232 400,215',
    '337,33 343,39 345,47 340,54 332,58 324,56.5', '324,56.5 332,53 337,47 338.5,40 337,33'],
  '22-moon-swing': [
    '199.5,15 176,23 160,38 153,60 157,80 172,96 192,103 214,99 233,82.5', '233,82.5 212,91 192,88 178,76 172,58 176,38 186,25 199.5,15',
    'L 186,100 180,214', 'L 212,94 216,214', 'L 174.5,214.5 222,214.5 222,222 174.5,222 174.5,214.5',
    '0,187 22,180 57,190 97,215 127,225 167,232 197,247 247,242 287,232 307,215 332,210 357,195 400,185', '0,245 40,235 80,250 120,262 170,262', '240,265 290,255 330,262 370,240 400,245'],
  '23-paper-boat-dock': [
    'L ' + DOCK_BOAT.concat([DOCK_BOAT[0]]).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), 'L 300.8,228.8 312,232 323.2,228.8', 'L 312,207.7 312,232', 'L 297,241.8 312,232 327,241.8',
    'L 0,285 60,263 97,252 135,234 189,217', 'L 189,217 252,220', 'L 252,224 194,262 137,300',
    'L 180,220 180,202.5 188,202.5 188,217', 'L 132,237 132,219 142,219 142,235', 'L 58,262 58,240 73,240 73,257', 'L 252,250 252,205 260,205 260,250', 'L 223,278 223,229 234,229 234,278', 'L 174,300 174,257 191,257 191,300',
    '241,67 250,74 251,85 243,92 228,88', '228,88 239,87 245,79 241,67'
  ].concat(FAR_SHORE, FOREST),
  '24-stone-arch': [
    '122,118 127,96 138,78 155,63 172,53 185,48', 'L 185,47 214,47 209,81 191,81 185,47', '214,48 232,54 250,66 262,80 271,96 278,118', '152,110 160,97 175,85 191,81', '209,81 226,86 239,98 247,110',
    'L 113,121 147,121 154,127 153,133 147,136 113,133 113,121', 'L 253,121 287,121 287,133 253,136 246,132 246,126 253,121',
    'L 117,136 115,222 108,228 108,250', 'L 150,136 150,218 154,222 153,250', 'L 250,136 250,218 246,222 246,250', 'L 283,136 284,222 290,228 290,250',
    '127,147 131,141 136,146 133,153 130,160 134,167 128,173', '134,186 128,193 134,199 130,206 126,201 129,213', '273,147 269,141 264,146 267,153 270,160 266,167 272,173', '266,186 272,193 266,199 270,206 274,201 271,213',
    'O 135,112.5 3.2', 'O 265,112.5 3.2', '133,107 135,101 140,103', '267,107 265,101 260,103', '170,68 174,63 178,68 182,64', '230,68 226,63 222,68 218,64',
    'L 153,250 178,242 220,242 246,250'
  ].concat(FOREST),
  '25-lantern-pond': POND_LANTERNS.map(P => 'L ' + P.concat([P[0]]).map(p => p.join(',')).join(' ')).concat(
    ['L 112,233 112,259', 'L 176,208 176,228', 'L 244,240 244,269', 'L 288,216 288,237', 'O 112,259 26,6', 'O 243,268 30,7', 'O 176,228 22,5', 'O 288,236 22,5'],
    PAPER_LANTERN(156, 189, 10, 12), PAPER_LANTERN(190, 184, 8, 9), PAPER_LANTERN(266, 188, 9, 11), PAPER_LANTERN(214, 180, 6, 8), PAPER_LANTERN(222, 150, 11, 14), PAPER_LANTERN(244, 83, 8, 10), PAPER_LANTERN(240, 132, 5, 7), FAR_SHORE, FOREST),
  '26-observatory': [
    '251,127 252,112 262,100 280,94 297,95 308,104 314,116 316,127', 'L 250,127 317,127 317,131 250,131 250,127', '263,124 266,108 278,97', '275,124 278,106 288,96', 'L 252,131 252,164', 'L 314,131 314,158', 'L 264,165 264,145 267,139 270,137 273,139 276,145 276,165',
    'L 207,115 237,132 233,139 204,121 207,115', 'L 235,134 243,137', 'L 221,140 212,166', 'L 224,140 224,167', 'L 227,140 235,166',
    '193,161 205,157 228,155 250,155', 'L 193,161 193,173 215,178 243,179 243,168', '193,161 205,167 225,168 243,168', 'L 266,168 266,180 312,171',
    '104,274 140,256 175,245 210,234 240,222 256,210 257,200 247,187 241,179', '205,280 215,258 250,240 272,222 287,208 282,196 272,187 262,178',
    '88,200 125,199 150,191 170,180 192,170', '95,148 130,146 165,151 205,147 245,145'
  ].concat(LANTERN(104, 250, 2.1), LANTERN(215, 220, 1.1), LANTERN(290, 199, 0.8),
    ['10,0 16,50 30,80 32,130 14,180 0,200', '70,20 62,70 55,110 52,150 62,196 85,212 110,224', '64,66 90,46 120,30 160,18 194,12', '375,40 377,100 387,160 400,194', '340,62 352,110 361,160 348,194 326,207 302,227', '338,62 310,45 281,31']),
  '27-lantern-bridge': [
    '124,153 150,143 175,137 200,134 224,133 250,136 268,140 290,149 303,154', '124,172 150,160 175,152 200,148 224,147 250,149 268,153 290,162 304,169', '128,189 150,178 175,167 200,161 224,159 250,162 268,167 290,176 305,183', '136,206 150,190 170,178 195,172 224,170 250,174 265,186 271,198',
    'L 114,190 114,155 124,155 125,190', 'L 87,182 87,153 96,153 96,180', 'L 302,180 302,155 311,155 311,180', 'L 173,178 173,138 179,138 179,178', 'L 221,170 221,133 227,133 227,170', 'L 264,174 264,139 269,139 269,174', '96,156 120,147 150,139 185,135', '96,170 112,165'
  ].concat(LANTERN(91.5, 148, 1), LANTERN(119.5, 148, 1.1), LANTERN(276, 149, 0.7), LANTERN(307.6, 148.5, 0.95),
    ['104,252 140,262 180,272 224,273 260,268 290,256 312,244', '126,272 160,279 200,283 240,279 268,272', 'L 115,245 115,274', 'L 173,250 173,284', 'L 221,250 221,281'], FOREST),
  '28-last-ride': [
    'O 261,151.3 50.3', 'O 259.5,151.5 34', 'L 258.5,151.5 258.5,101', 'L 258.5,151.5 308,135', 'L 258.5,151.5 291,192', 'L 258.5,151.5 226,192', 'L 258.5,151.5 213,135',
    'L 257,151 230.5,211.5', 'L 259.5,151 277.5,220.5', 'L 240,204 276,204 276,214 240,214 240,204',
    'O 127.5,250.5 33,17', 'L 126.7,229 95,255', 'L 126.7,229 127.5,267.5', 'L 126.7,229 160.5,248', 'O 128.5,271 28,9',
    'L 23.3,279 25,299', 'L 222.5,242 222.5,262', 'L 353.6,248 352.8,266',
    'L 0,62.5 87.5,62.5 87.5,126', 'L 173,36 329,36 329,108', 'L 333,42 400,42', 'L 0,37 170,37',
    'L 193,190 230,206 236,206', 'L 292,207 318,214 318,226', '160,300 190,276 214,256 230,240'],
};
// A stroke's points, close enough together to be drawn a piece at a time.
function strokePoints(s){
  const parts = s.trim().split(/\s+/), kind = parts[0] === 'L' || parts[0] === 'O' ? parts.shift() : '', P = parts.map(p => p.split(',').map(Number)), out = [];
  if(kind === 'O'){
    const rx = P[1][0], ry = P[1].length > 1 ? P[1][1] : rx;
    for(let k = 0; k <= 32; k++) out.push([P[0][0] + rx*Math.cos(TAU*k/32 - TAU/4), P[0][1] + ry*Math.sin(TAU*k/32 - TAU/4)]);
  } else if(kind === 'L'){
    out.push(P[0]);
    for(let j = 1; j < P.length; j++){
      const a = P[j - 1], b = P[j], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])/12));
      for(let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0])*k/n, a[1] + (b[1] - a[1])*k/n]);
    }
  } else {
    const n = (P.length - 1)*6;
    for(let k = 0; k <= n; k++) out.push(along(P, k/n));
  }
  return out;
}
// The lines, on a canvas filled black (the card's 400 x 300): red is how strong
// a line is, and green over red is when it is drawn (0 first, 1 last), which the
// frame's shader reads to draw them in as the light comes near. A soft halo
// first, then the bright thread: they look like thin neon.
function neonDraw(g, list){
  g.save();
  g.globalCompositeOperation = 'lighten';
  g.lineCap = g.lineJoin = 'round';
  const all = list.map(strokePoints), n = all.length;
  for(const pass of [[7, 0.1], [4.4, 0.24], [2.1, 1]]){
    g.lineWidth = pass[0];
    all.forEach((pts, k) => {
      for(let j = 1; j < pts.length; j++){
        const when = 0.03 + 0.67*k/n + 0.3*j/(pts.length - 1), v = 255*pass[1];
        g.strokeStyle = 'rgb(' + Math.round(v) + ',' + Math.round(v*when) + ',0)';
        g.beginPath(); g.moveTo(pts[j - 1][0], pts[j - 1][1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke();
      }
    });
  }
  g.restore();
}
// Where a painting has its own small lights (its stars, lamps, sparks): the
// places a beat can sparkle. lum: w*h brightnesses (0..255). Returns up to
// `most` places, [x, y] in pixels of lum, the strongest first, none near another.
function brightSpots(lum, w, h, most){
  const found = [], R = 4;
  for(let y = R; y < h - R; y += 1) for(let x = R; x < w - R; x += 1){
    const v = lum[y*w + x];
    if(v < 130) continue;
    let top = true, sum = 0, n = 0, lit = 0;
    for(let j = -R; j <= R && top; j++) for(let i = -R; i <= R; i++){
      const o = lum[(y + j)*w + x + i];
      if(o > v){ top = false; break; }
      if(Math.max(Math.abs(i), Math.abs(j)) === R){ sum += o; n++; if(o > v - 45) lit++; }   // the ground round it
    }
    if(top && v - sum/n > 45 && lit <= n*0.15) found.push([x, y, v - sum/n]);
  }
  found.sort((a, b) => b[2] - a[2]);
  const out = [], apart = w/10;
  for(const s of found){
    if(out.length >= (most || 10)) break;
    if(out.every(o => Math.hypot(o[0] - s[0], o[1] - s[1]) > apart)) out.push([s[0], s[1]]);
  }
  return out;
}
// The sparkles of the last beats. pops: [{ x, y, e }], e how bright just now.
function sparkle(g, pops, a){
  if(!pops || !pops.length || a <= 0.01) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for(const p of pops){
    const e = p.e*a;
    if(e <= 0.01) continue;
    softLight(g, p.x, p.y, 8 + 6*p.e, '255,232,190', 0.45*e);
    glint(g, p.x, p.y, 3 + 5*p.e, 0.85*e);
  }
  g.restore();
}
// How bright a sparkle is, `t` seconds after its beat: a soft rise, a slow letting go.
function popLevel(t){ return t < 0 ? 0 : t < 0.18 ? sstep(0, 0.18, t) : Math.exp(-(t - 0.18)/0.4); }
// Glints of light on water, within a box: short level lines that come and go.
function shimmer(g, x0, y0, x1, y1, ph, a, count, rgb){
  if(a <= 0.01) return;
  for(let j = 0; j < count; j++){
    const u = (j*0.618 + 0.07) % 1, v = (j*0.381 + 0.11) % 1, al = a*(0.12 + 0.6*swell(ph + j*0.137));
    const x = x0 + (x1 - x0)*u + 7*Math.sin(TAU*(ph + j*0.21)), y = y0 + (y1 - y0)*v, wd = 3 + 7*v;
    g.fillStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')'; g.fillRect(x - wd, y, wd*2, 1.5);
  }
}
// Depth: a few soft specks in front of the picture, which move the most.
const NEAR_MOTES = moteList(4040, 5, 20, 380, 40, 270);

// The cards (more than the strip has frames: see FRAMES). First the five painted here...
const PAINTED = [
  { name: 'stars',     paint: paintStars,     line: lineStars },
  { name: 'bee',       paint: paintBee,       line: lineBee },
  { name: 'ocean',     paint: paintOcean,     line: lineOcean },
  { name: 'butterfly', paint: paintButterfly, line: lineButterfly },
  { name: 'guitar',    paint: paintGuitar,    line: lineGuitar },
];
PAINTED.forEach(s => { s.more = MORE[s.name]; });
// ...then the picture cards: the paintings in now-light-frames/ (name.webp),
// in their numbers' order.
// ← to add one: its picture in that folder, its name here, then python3 tools/now_light_frames.py
const PICTURES = [
  '01-piano-on-cloud',
  '02-candle-on-cloud',
  '03-moonlight-dance',
  '04-rain-on-window',
  '05-record-player-in-the-sky',
  '06-lighthouse-night',
  '07-paper-boat-moon-lake',
  '08-hot-air-balloon-dusk',
  '09-telescope-milky-way',
  '10-fireflies-in-a-jar',
  '11-violin-on-cloud',
  '12-shooting-star-mountains',
  '13-cassette-ribbon',
  '14-hourglass-stars',
  '15-paper-boat-clouds',
  '16-glowing-balloons',
  '17-night-train-viaduct',
  '18-lamp-post-meteors',
  '19-lone-tree-galaxy',
  '20-telescope-constellation',
  '21-paper-plane-stars',
  '22-moon-swing',
  '23-paper-boat-dock',
  '24-stone-arch',
  '25-lantern-pond',
  '26-observatory',
  '27-lantern-bridge',
  '28-last-ride',
];
const PAINTED_SPOTS = { stars: [[92, 70], [196, 92], [286, 132], [150, 54], [262, 80]], bee: [[104, 196], [322, 236], [66, 44], [214, 150]], ocean: [[286, 196], [236, 228], [330, 262], [96, 210]], butterfly: [[120, 90], [300, 70], [340, 170], [60, 150]], guitar: [[290, 110], [322, 70], [110, 214], [214, 150]] };
const PICTURE_PACK = 'now-light-frames.js';   // their pixels, as data URLs: window.NOW_LIGHT_FRAMES[name]
const SCENES = PAINTED.concat(PICTURES.map(name => ({ name: name, picture: name, alive: ALIVE[name] || null })));
// The strip's frames: the cards in turn, and round again in the painted scenes' next colours.
function sceneOf(i){ return { scene: SCENES[i % SCENES.length], v: Math.floor(i/SCENES.length) % 4 }; }

// ---- The strip's shape, and its dance (no browser needed) -------------------------
// Where the strip runs at rest: in from far away on the left, across in front
// of the eye, and away again on the right, a little higher. It never turns its
// edge to the eye, so the light's frame can be read wherever the light is.
const PATH = [[-22, 4.4, -18], [-14, 2.0, -9], [-6.2, 0.5, -2.8], [1.4, 0.2, 0], [9, 1.1, -3.6], [16.2, 3.0, -10.4], [22.5, 5.8, -20]];
const FRAME_W = 0.9, WIN_V = 0.735;       // a frame's picture: this share of its step along the strip, and of the film's height
const TAIL = 1.5;                         // the strip runs this many frames past its frames at both ends, into the dark
const STRIP_M = 49;                       // the strip is known at this many places along it (two to a frame); between them it is a smooth curve
// The curve through PATH (a centripetal Catmull-Rom spline, read by its length:
// the same curve, to the same numbers, as three.js's CatmullRomCurve3, which
// drew the strip before it could move).
function pathCurve(){
  const P = PATH, l = P.length, DIV = 200, len = [0];
  const d2 = (a, b) => (a[0] - b[0])*(a[0] - b[0]) + (a[1] - b[1])*(a[1] - b[1]) + (a[2] - b[2])*(a[2] - b[2]);
  const before = [0, 1, 2].map(k => 2*P[0][k] - P[1][k]), after = [0, 1, 2].map(k => 2*P[l - 1][k] - P[l - 2][k]);
  function point(t, out){
    const p = (l - 1)*t; let i = Math.floor(p), w = p - i;
    if(w === 0 && i === l - 1){ i = l - 2; w = 1; }
    const p0 = i > 0 ? P[i - 1] : before, p1 = P[i], p2 = P[i + 1], p3 = i + 2 < l ? P[i + 2] : after;
    let dt0 = Math.pow(d2(p0, p1), 0.25), dt1 = Math.pow(d2(p1, p2), 0.25), dt2 = Math.pow(d2(p2, p3), 0.25);
    if(dt1 < 1e-4) dt1 = 1; if(dt0 < 1e-4) dt0 = dt1; if(dt2 < 1e-4) dt2 = dt1;
    for(let k = 0; k < 3; k++){
      const x0 = p0[k], x1 = p1[k], x2 = p2[k], x3 = p3[k];
      const t1 = ((x1 - x0)/dt0 - (x2 - x0)/(dt0 + dt1) + (x2 - x1)/dt1)*dt1, t2 = ((x2 - x1)/dt1 - (x3 - x1)/(dt1 + dt2) + (x3 - x2)/dt2)*dt1;
      out[k] = x1 + w*(t1 + w*(-3*x1 + 3*x2 - 2*t1 - t2 + w*(2*x1 - 2*x2 + t1 + t2)));
    }
    return out;
  }
  { let a = point(0, [0, 0, 0]), sum = 0; for(let d = 1; d <= DIV; d++){ const b = point(d/DIV, [0, 0, 0]); sum += Math.sqrt(d2(a, b)); len.push(sum); a = b; } }
  function tOf(u){                                         // how far along the spline a share u of its length is
    const target = u*len[DIV]; let low = 0, high = DIV;
    while(low <= high){ const i = Math.floor(low + (high - low)/2), c = len[i] - target; if(c < 0) low = i + 1; else if(c > 0) high = i - 1; else { high = i; break; } }
    const i = high; if(len[i] === target || i >= DIV) return i/DIV;
    return (i + (target - len[i])/(len[i + 1] - len[i]))/DIV;
  }
  const a = [0, 0, 0], b = [0, 0, 0];
  return { LEN: len[DIV],
    pointAt: (u, out) => point(tOf(u), out),
    tangentAt: (u, out) => { const t = tOf(u); point(Math.max(0, t - 1e-4), a); point(Math.min(1, t + 1e-4), b); const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], m = Math.sqrt(x*x + y*y + z*z) || 1; out[0] = x/m; out[1] = y/m; out[2] = z/m; return out; } };
}
// A smooth curve through evenly spaced values (three numbers each, in arr), x
// places along them: the vertex shader's own sum, so the film is drawn where
// this says it is.
function crAt(arr, M, x, out){
  x = x < 0 ? 0 : x > M - 1 ? M - 1 : x;
  const i = Math.min(Math.floor(x), M - 2), f = x - i;
  for(let k = 0; k < 3; k++){
    const b = arr[i*3 + k], c = arr[i*3 + 3 + k], a = i > 0 ? arr[i*3 - 3 + k] : 2*b - c, d = i < M - 2 ? arr[i*3 + 6 + k] : 2*c - b;   // (past either end it runs straight on)
    out[k] = b + 0.5*f*(c - a + f*(2*a - 5*b + 4*c - d + f*(3*(b - c) + d - a)));
  }
  return out;
}
// The strip at rest, for n frames: at STRIP_M places along it, its middle (C),
// the way it runs (T), the film's own "up" (B: it banks a little, like a
// ribbon) and the side that faces the eye (N).
function stripBase(n){
  n = n || NOWLIGHT.FRAMES;
  const cv = pathCurve(), LEN = cv.LEN, pitch = LEN/(n + 2*TAIL), filmH = pitch*FRAME_W*0.75/WIN_V, M = STRIP_M, dU = (n + 2*TAIL)/(M - 1);
  const C = new Float32Array(M*3), T = new Float32Array(M*3), B = new Float32Array(M*3), Nn = new Float32Array(M*3), c = [0, 0, 0], t = [0, 0, 0], b = [0, 0, 0], q = [0, 0, 0];
  function frame(U, c, t, b){                              // the film's middle, direction and "up" at U, exactly
    const s = clamp01((U + TAIL)*pitch/LEN);
    cv.pointAt(s, c); cv.tangentAt(s, t);
    let bx = -t[1]*t[0], by = 1 - t[1]*t[1], bz = -t[1]*t[2]; const m = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= m; by /= m; bz /= m;   // straight up, less what of it lies along the strip
    const a = 0.2*Math.sin(s*Math.PI*2.2), ca = Math.cos(a), sa = Math.sin(a);          // ...banked about the strip's own direction
    b[0] = bx*ca + (t[1]*bz - t[2]*by)*sa; b[1] = by*ca + (t[2]*bx - t[0]*bz)*sa; b[2] = bz*ca + (t[0]*by - t[1]*bx)*sa;
  }
  for(let i = 0; i < M; i++){
    frame(-TAIL + i*dU, c, t, b);
    C.set(c, i*3); T.set(t, i*3); B.set(b, i*3);
    Nn.set([t[1]*b[2] - t[2]*b[1], t[2]*b[0] - t[0]*b[2], t[0]*b[1] - t[1]*b[0]], i*3);
  }
  return { n: n, M: M, U0: -TAIL, dU: dU, LEN: LEN, pitch: pitch, filmH: filmH, C: C, T: T, B: B, N: Nn,
    at: (U, across, out) => { frame(U, c, t, q); out[0] = c[0] + q[0]*across*filmH; out[1] = c[1] + q[1]*across*filmH; out[2] = c[2] + q[2]*across*filmH; return out; } };
}
// The shapes it dances through. Each is how big its parts are (in the scene's
// own units; a frame's picture is about 1.9 high), and DANCE.LEN says how long
// each part's wave is:
//   wave    it rises and falls along its length (an S, seen from the front)
//   depth   it bends toward the eye and away
//   helix   its middle winds round where it would lie at rest
//   spiral  ...and that winding opens wider the farther from the light
//   twist   it turns about its own length, like a ribbon (radians)
const SHAPES = {
  arc:    { wave: 0.16, depth: 0.14, helix: 0,    spiral: 0,   twist: 0.03 },   // quiet: the arc it has at rest, breathing
  swave:  { wave: 0.75, depth: 0.32, helix: 0,    spiral: 0,   twist: 0.1 },
  helix:  { wave: 0.1,  depth: 0.1,  helix: 0.65, spiral: 0,   twist: 0.14 },
  twist:  { wave: 0.2,  depth: 0.22, helix: 0,    spiral: 0,   twist: 0.46 },
  spiral: { wave: 0.06, depth: 0.1,  helix: 0.12, spiral: 0.8, twist: 0.16 },   // a solo
};
const SHAPE_PARTS = ['wave', 'depth', 'helix', 'spiral', 'twist'];
// The dance. step(dt, o) once a frame; o: { playing, reduce, energy, solo,
// bass, beats, pace, lightU, here, ending, warm }:
//   beats   the light's count of bass hits: each new one kicks the tail a little
//   energy  0..1  how big the song is just now (quiet: the arc; loud, a chorus: big curves, a new one each time)
//   solo    0..1  a solo (the spiral)
//   warm    false while a new song is still being read: its size is not believed yet
//   bass    0..1  how much bass the passage has, smoothed (the waves' size)
//   pace    the light's pace, in frames a second: the tempo (how fast the waves travel)
//   lightU, here  where the light is, and how much of it is there: the strip is calm round the light's card
//   ending  0..1  the song's ending: it eases back into its arc
// It fills P (the film's middle) and A (half... the film's height, as a
// direction) at the strip's STRIP_M places; at(U, across) reads a point of it.
function createDance(base){
  const N = NOWLIGHT.DANCE, M = base.M, TAU2 = Math.PI*2;
  const D = { P: new Float32Array(base.C), A: new Float32Array(M*3), amt: 0, phase: 0, t: 0,
              shape: 'arc', since: 1e9, cur: Object.assign({}, SHAPES.arc), from: Object.assign({}, SHAPES.arc), to: SHAPES.arc, k: 1, morphS: N.MORPH_S[0], morphs: 0,
              loud: false, loudT: 0, quietT: 0, loudFor: 0, soloT: 0, turn: -1, tilt: 0,
              hit: 0, aim: 0, kick: 0, kickV: 0, beat: undefined, wide: 0, wideV: 0, amtV: 0, here: -1, cu: 0 };   // here, cu: the calm round the light, eased, and where it is   // hit, aim, kick, kickV: a bass hit, what it asks of the tail (eased), and the tail's kick from it, and how fast that is going; beat: the light's count of them; wide: how loud the part is, eased
  for(let i = 0; i < M*3; i++) D.A[i] = base.B[i]*base.filmH;
  const tw = new Float32Array(M), ends = new Float32Array(M), tmp = [0, 0, 0];
  for(let i = 0; i < M; i++){ const U = base.U0 + i*base.dU; ends[i] = sstep(N.ENDS[0], N.ENDS[1], U)*(1 - sstep(base.n - N.ENDS[1], base.n - N.ENDS[0], U)); }   // (the light goes out at one end and comes up at the other: the calm round it comes and goes there, so nothing there is left to be thrown about)
  // eases D[key] toward `to` like a soft spring that never overshoots (D[key + 'V'] is how fast it is going), settled in
  // about tau: unlike a plain easing it never sets off or stops all at once, which the strip's far parts would show as a jolt
  function ease(key, to, tau, dt){ const w = 2/tau, e = D[key] - to, c = D[key + 'V'] + w*e, ew = Math.exp(-w*dt); D[key] = to + (e + c*dt)*ew; D[key + 'V'] = (D[key + 'V'] - w*c*dt)*ew; }
  function choose(dt, o){
    // (the song's size is only believed while a song plays and has been read: a new song begins quiet, and nothing is counted through a pause)
    if(!o.playing || o.warm === false){ D.loud = false; D.loudT = D.quietT = D.loudFor = D.soloT = 0; return 'arc'; }
    const e = clamp01(o.energy || 0), solo = clamp01(o.solo || 0);
    D.loudT = e > N.LOUD[1] ? D.loudT + dt : 0; D.quietT = e < N.LOUD[0] ? D.quietT + dt : 0; D.soloT = solo >= N.SOLO[1] ? D.soloT + dt : 0;
    if(!D.loud && D.loudT >= N.LOUD_HOLD_S[0]){ D.loud = true; D.turn++; D.loudFor = 0; }
    if(D.loud && D.quietT >= N.LOUD_HOLD_S[1]) D.loud = false;
    if(D.loud){ D.loudFor += dt; if(D.loudFor > N.LOUD_TURN_S){ D.turn++; D.loudFor = 0; } }
    if(o.reduce) return 'arc';                              // (Reduce Motion: the song is still read, for the ghost side's moments, but the strip holds its arc)
    if(D.soloT >= N.SOLO_HOLD_S || (D.shape === 'spiral' && solo > N.SOLO[0])) return 'spiral';
    return D.loud ? N.LOUD_SHAPES[D.turn % N.LOUD_SHAPES.length] : 'arc';
  }
  function step(dt, o){
    dt = Math.max(0, Math.min(0.1, dt || 0)); o = o || {};
    const lerp = tau => 1 - Math.exp(-dt/tau);
    D.t += dt; D.since += dt;
    // which shape, and the morph into it
    const want = choose(dt, o);
    if(want !== D.shape && D.since >= (want === 'spiral' || D.shape === 'spiral' ? N.STAY_S[0] : N.STAY_S[1])){
      for(const p of SHAPE_PARTS) D.from[p] = D.cur[p];
      D.to = SHAPES[want]; D.k = 0; D.shape = want; D.since = 0; D.morphs++;
      D.morphS = N.MORPH_S[0] + (N.MORPH_S[1] - N.MORPH_S[0])*((D.morphs*0.618034) % 1);
    }
    if(D.k < 1){ D.k = Math.min(1, D.k + dt/D.morphS); const s = D.k*D.k*(3 - 2*D.k); for(const p of SHAPE_PARTS) D.cur[p] = D.from[p] + (D.to[p] - D.from[p])*s; }
    // how big: the bass, and the song's size; none with Reduce Motion, none by the ending's end
    const size = o.playing ? N.SIZE[0] + N.SIZE[1]*clamp01(o.bass || 0) + N.SIZE[2]*clamp01(o.energy || 0) : N.REST;
    const to = o.reduce ? 0 : N.AMOUNT*size*(1 - sstep(N.END[0], N.END[1], clamp01(o.ending || 0)));
    ease('amt', to, o.reduce ? N.STILL_S : N.AMOUNT_S, dt); if(D.amt < 0) D.amt = 0; if(D.amt < 2e-3 && to === 0){ D.amt = 0; D.amtV = 0; }   // (under a five-hundredth of its size it is the arc: nothing to see in the last step)
    // a bass hit: a small kick, eased in and eased back (none with Reduce Motion, or nothing playing). It goes
    // through three easings, so it never starts or stops all at once: a kick that leapt (as it once did, in
    // 50 ms) jolted the far parts of the strip on every beat, a hiccup at both sides of the screen
    const beat = o.beats;
    if(beat !== undefined && D.beat !== undefined && beat !== D.beat && o.playing && !o.reduce) D.hit = 1;
    D.beat = beat;
    if(o.reduce || !o.playing) D.hit = 0;
    D.hit *= Math.exp(-dt/(N.KICK_BACK_S/3));             // (by about KICK_BACK_S past its widest it is all but back)
    D.aim += (D.hit - D.aim)*lerp(N.KICK_IN_S/3);
    ease('kick', D.aim, N.KICK_IN_S*2/3, dt);
    if(D.hit === 0 && D.kick < 1e-4 && D.aim < 1e-4){ D.kick = D.aim = D.kickV = 0; }
    // a loud part: a wider, slower swing
    ease('wide', D.loud && !o.reduce ? 1 : 0, N.LOUD_S, dt); D.wide = clamp01(D.wide);
    // how far its waves have travelled: with the tempo, slower through a loud part (they stop where they are with Reduce Motion)
    if(!o.reduce){ D.phase += TAU2*dt*Math.max(0, o.pace || 0)*N.TRAVEL*(1 - N.LOUD_SLOW*D.wide); if(D.phase > TAU2*10) D.phase -= TAU2*10; }
    const swing = N.SWAY*(1 + N.LOUD_WIDE*D.wide)*(1 + N.KICK*D.kick);   // the tail's swing (its place; not its twist)
    // the strip
    const c = D.cur, L = N.LEN, ph = D.phase, lightU = o.lightU === undefined ? -1e9 : o.lightU, hereTo = o.lightU === undefined ? 0 : clamp01(o.here === undefined ? 1 : o.here), C = base.C, B = base.B, Nn = base.N, P = D.P, A = D.A;
    // the calm round the light comes and goes slowly, so the tail's full swing is never let loose there all at once;
    // when the light leaps (from the strip's end to its beginning) the calm fades where it was, and only then goes after it
    if(D.here < 0){ D.here = hereTo; D.cu = lightU; }
    const leapt = Math.abs(lightU - D.cu) > 2;
    if(!leapt || D.here < 0.01) D.cu = lightU;
    { const to = leapt ? 0 : hereTo, most = dt/N.CALM_S; D.here += Math.max(-most, Math.min(most, to - D.here)); }   // (at an even pace: no sudden start)
    const here = D.here*D.here*(3 - 2*D.here), calmU = D.cu;   // (eased at both ends of its way, so the calm never sets off or stops all at once)
    if(D.amt === 0){ P.set(C); for(let i = 0; i < M*3; i++) A[i] = B[i]*base.filmH; D.tilt = 0; return D; }
    for(let i = 0; i < M; i++){
      const U = base.U0 + i*base.dU, far = Math.max(0, Math.abs(U - calmU) - N.STEADY)/N.CALM_W, a = D.amt*ends[i]*(1 - N.CALM*here*Math.exp(-far*far));
      const r = c.helix + c.spiral*(1 - here + here*Math.min(1, Math.abs(U - calmU)/N.SPIRAL_GROW)), th = TAU2*U/L.HELIX - 0.8*ph;
      const up = a*(c.wave*Math.sin(TAU2*U/L.WAVE - ph) + r*Math.cos(th)), out = a*(c.depth*Math.sin(TAU2*U/L.DEPTH - 0.7*ph + 1.3) + r*Math.sin(th));
      tw[i] = a*c.twist*Math.sin(TAU2*U/L.TWIST - 0.6*ph + 0.5);
      for(let k = 0; k < 3; k++) P[i*3 + k] = C[i*3 + k] + (B[i*3 + k]*up + Nn[i*3 + k]*out)*swing;
    }
    // the film's "up" there: turned by the twist, and square to the way the strip now runs (so a frame stays a rectangle)
    let least = 1;
    for(let i = 0; i < M; i++){
      const j0 = i > 0 ? i - 1 : 0, j1 = i < M - 1 ? i + 1 : M - 1;
      let tx = P[j1*3] - P[j0*3], ty = P[j1*3 + 1] - P[j0*3 + 1], tz = P[j1*3 + 2] - P[j0*3 + 2]; const tm = Math.sqrt(tx*tx + ty*ty + tz*tz) || 1; tx /= tm; ty /= tm; tz /= tm;
      const ct = Math.cos(tw[i]), st = Math.sin(tw[i]);
      let bx = B[i*3]*ct + Nn[i*3]*st, by = B[i*3 + 1]*ct + Nn[i*3 + 1]*st, bz = B[i*3 + 2]*ct + Nn[i*3 + 2]*st;
      const along = bx*tx + by*ty + bz*tz; bx -= tx*along; by -= ty*along; bz -= tz*along;
      const bm = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= bm; by /= bm; bz /= bm;
      A[i*3] = bx*base.filmH; A[i*3 + 1] = by*base.filmH; A[i*3 + 2] = bz*base.filmH;
      const facing = (ty*bz - tz*by)*Nn[i*3] + (tz*bx - tx*bz)*Nn[i*3 + 1] + (tx*by - ty*bx)*Nn[i*3 + 2];   // how far it still faces the way it faces at rest
      if(facing < least) least = facing;
    }
    D.tilt = Math.acos(Math.max(-1, Math.min(1, least)));   // the most any part of it is turned from how it lies at rest, in radians
    return D;
  }
  function at(U, across, out){
    const x = (U - base.U0)/base.dU;
    crAt(D.P, M, x, out); crAt(D.A, M, x, tmp);
    out[0] += tmp[0]*across; out[1] += tmp[1]*across; out[2] += tmp[2]*across;
    return out;
  }
  return { state: D, step: step, at: at };
}

// ---- The ghost side (no browser needed) -------------------------------------------
// Apparitions just behind the film: part sharp lines, part smoke. A ghost is
//   lines   a few small flat pictures of sharp glowing lines (a wheel, a rail),
//           cut from one sheet (GHOST_CELL)
//   puffs   soft round puffs of pale smoke, each held to a part of the ghost,
//           until the ghost breaks up: then each is let go as a speck of dust,
//           drifts slowly and fades out
// One pool of puffs serves every ghost (GHOST.POOL), used again each time.
// To add a ghost (a whale, a bird, a lantern): its lines get a place on the
// sheet (GHOST_SHEET and ghostCell; they are painted in ghostSheet, below), its shape a list like
// GHOST_TRAIN's, and its movement a step like `trains` in createGhosts.
const GHOST_CELL = { rail: 0, beam: 1, engine: 2, coach: 3, wheel: 4, puff: 5, window: 6 };   // the sheet: four across, two down
const GHOST_SHEET = [2048, 1024];
const GHOST_BOX = { engine: [-0.52, 0.64, -0.02, 0.66], coach: [-0.44, 0.44, 0.02, 0.52] };   // what of the train's own size the engine's and a car's painting covers: x0, x1, y0, y1
function ghostCell(cell, out){           // a place on the sheet, as the picture's own u0, v0, u1, v1 (a hair inside it)
  const cx = cell % 4, cy = (cell - cx)/4, pad = 2;
  out[0] = cx/4 + pad/GHOST_SHEET[0]; out[1] = 1 - (cy + 1)/2 + pad/GHOST_SHEET[1]; out[2] = (cx + 1)/4 - pad/GHOST_SHEET[0]; out[3] = 1 - cy/2 - pad/GHOST_SHEET[1];
  return out;
}
// The train, from its side, running to the right: x along it and y up from the
// rail, in its own size (1: about the engine's length). It is a ghost of smoke:
// each car is boxes of puffs [x0, x1, y0, y1, how many] for its body, `edge`
// lines [x, y, x, y, ...] that beads of smoke follow to form its shape, and
// `lit` windows [x, y] of warm smoke; its wheels are [x, radius].
// A coach: its arched roof and square ends.
const GHOST_COACH = [[-0.36, 0.14, -0.36, 0.385, -0.24, 0.412, -0.12, 0.428, 0, 0.433, 0.12, 0.428, 0.24, 0.412, 0.36, 0.385, 0.36, 0.14, -0.36, 0.14]];
// The engine: its cab and roof, boiler and round nose, chimney, dome and cowcatcher.
const GHOST_ENGINE = [
  [-0.44, 0.16, -0.44, 0.47, -0.12, 0.47, -0.12, 0.16], [-0.475, 0.49, -0.28, 0.525, -0.085, 0.49],
  [-0.12, 0.37, 0.265, 0.37], [0.355, 0.37, 0.4, 0.365, 0.44, 0.33, 0.45, 0.27, 0.43, 0.2, 0.4, 0.175], [-0.44, 0.155, 0.43, 0.155],
  [0.285, 0.37, 0.278, 0.475, 0.25, 0.54, 0.38, 0.54, 0.352, 0.475, 0.345, 0.37], [0.035, 0.37, 0.05, 0.41, 0.09, 0.428, 0.13, 0.41, 0.145, 0.37],
  [0.43, 0.155, 0.565, 0.045, 0.43, 0.045],
];
const GHOST_WINDOWS = [-0.24, -0.08, 0.08, 0.24].map(x => [x, 0.29]);
const GHOST_TRAIN = {
  cars: [
    { at: 0,     boxes: [[-0.44, -0.1, 0.17, 0.5, 17], [-0.1, 0.42, 0.17, 0.37, 20], [0.27, 0.36, 0.37, 0.54, 4], [0.03, 0.15, 0.37, 0.44, 2], [0.42, 0.55, 0.05, 0.2, 4]], wheels: [[-0.3, 0.085], [-0.08, 0.085], [0.14, 0.085], [0.41, 0.05]], edge: GHOST_ENGINE, lit: [[-0.335, 0.36], [-0.22, 0.36]] },   // the engine: its cab, boiler, chimney, dome and nose
    { at: -0.98, boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
    { at: -1.8,  boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
    { at: -2.62, boxes: [[-0.36, 0.36, 0.13, 0.4, 19]], wheels: [[-0.23, 0.055], [0.23, 0.055]], edge: GHOST_COACH, lit: GHOST_WINDOWS },
  ],
  chimney: [0.315, 0.56], lamp: [0.54, 0.3], front: 0.56, half: 0.4, ring: 0.78,   // half: from a car's middle to its end   // ring: a wheel's rim, as a share of its picture's half-width
  SPAN: 1.16, beam: 0.24,   // the beam's picture: this long, in the train's size, from the lamp; and of its height, each side of its middle
};
// The sentinel on his horse, a ghost of smoke as the train is. In his own
// units (1: about his horse's height at the withers), x forward and y up from
// the ground. riderPose(gait) is where he is at that moment of a gallop's
// stride (0..1; null: standing still): `bones`, each [x0, y0, r0, x1, y1, r1]
// with smoke held round it (r: how thick at each end), the four `hooves`, his
// horse's eye (`head`) and where he sits (`seat`). He rides: the horse rocks
// with its gallop, and he lifts out of the saddle and leans with it. RIDER_BONES says
// which bone is which, and how its smoke looks: n puffs, this bright, this gold.
const GHOST_RIDER = { front: 1.25, back: -1.35, hoof: 0.085 };
const RIDER_MAN = new Set(['torso', 'helm', 'thigh', 'shin', 'armUp', 'armLow', 'cape', 'capeEnd', 'plume', 'rein']);   // (the flame horse has no rider: these of riderPose's bones are not drawn)
const RIDER_BONES = [
  // name, puffs, light, gold
  ['rump', 44, 0.15, 0], ['chest', 40, 0.15, 0], ['neck', 34, 0.16, 0], ['head', 18, 0.2, 0], ['ear', 4, 0.2, 0],
  ['farHindUp', 9, 0.08, 0], ['farHindLow', 9, 0.09, 0], ['farForeUp', 9, 0.08, 0], ['farForeLow', 9, 0.09, 0],
  ['hindUp', 16, 0.15, 0], ['hindLow', 14, 0.18, 0], ['foreUp', 16, 0.15, 0], ['foreLow', 14, 0.18, 0],
  ['farHindFoot', 4, 0.1, 0], ['farForeFoot', 4, 0.1, 0], ['hindFoot', 5, 0.2, 0], ['foreFoot', 5, 0.2, 0],
  ['tail', 16, 0.13, 0], ['tailEnd', 18, 0.11, 0], ['mane', 20, 0.13, 0],
  ['torso', 30, 0.19, 0.15], ['helm', 12, 0.22, 0.15], ['thigh', 9, 0.18, 0.1], ['shin', 9, 0.18, 0.1], ['armUp', 8, 0.18, 0.1], ['armLow', 8, 0.2, 0.2],
  ['cape', 22, 0.11, 0], ['capeEnd', 20, 0.08, 0], ['plume', 14, 0.18, 0.9], ['rein', 8, 0.16, 0.7],
];
const TAIL_BONE = RIDER_BONES.findIndex(b => b[0] === 'tail'), TAIL_END = RIDER_BONES.findIndex(b => b[0] === 'tailEnd');   // (where its fire is born)
const tailDrop = te => te[4] - 0.1;
// where flames peel off the flame horse as it runs: [bone, how many in a hundred]
const FLARE_BONES = [['rump', 30], ['chest', 28], ['neck', 14], ['mane', 20], ['hindUp', 4], ['foreUp', 4]].map(([n, w]) => [RIDER_BONES.findIndex(b => b[0] === n), w]);   // how far its painted tail has fallen at its picture's edge, past its tail's tip (te: the tailEnd bone)
// A hoof through one stride, from the moment it lands: [when, x from the hip,
// y, the slope of its pastern]. It moves through these smoothly, never stopping
// dead: on the ground going back, tucked up behind, swung under and reached out.
const GALLOP = {
  fore: [[0, 0.38, 0.05, -1.05], [0.11, 0.1, 0.05, -0.9], [0.23, -0.2, 0.05, -1.1], [0.33, -0.38, 0.09, -1.7], [0.47, -0.3, 0.3, -2.5], [0.63, 0.0, 0.42, -2.3], [0.8, 0.38, 0.3, -1.2], [0.92, 0.48, 0.13, -0.85]],
  hind: [[0, 0.3, 0.05, -1.05], [0.12, 0.02, 0.05, -0.9], [0.25, -0.28, 0.05, -1.15], [0.36, -0.5, 0.11, -1.75], [0.51, -0.47, 0.27, -2.35], [0.67, -0.14, 0.31, -2.0], [0.83, 0.24, 0.23, -1.25], [0.93, 0.36, 0.11, -0.95]],
};
function gallopAt(keys, p){                              // [x, y, slope] at p (0..1), round and round
  const n = keys.length; let i = n - 1; while(i > 0 && keys[i][0] > p) i--;
  const key = k => { const w = Math.floor(k/n), q = keys[k - w*n]; return [q[0] + w, q[1], q[2], q[3]]; };
  const a = key(i), b = key(i + 1), z = key(i - 1), c = key(i + 2), h = b[0] - a[0], t = (p - a[0])/h, t2 = t*t, t3 = t2*t;
  return [1, 2, 3].map(j => (2*t3 - 3*t2 + 1)*a[j] + (t3 - 2*t2 + t)*h*(b[j] - z[j])/(b[0] - z[0]) + (3*t2 - 2*t3)*b[j] + (t3 - t2)*h*(c[j] - a[j])/(c[0] - a[0]));
}
function riderPose(gait){
  const TAU2 = Math.PI*2, run = gait !== null && gait !== undefined, ph = run ? gait : 0;
  const swing = at => run ? Math.cos(TAU2*(ph - at)) : 0, wave = (k, a) => run ? a*Math.sin(TAU2*(ph - k)) : 0;
  // the horse: highest as all four leave the ground, its nose up as its hind legs drive and down as its fore legs take it
  const bob = 0.045*swing(0.9), th = 0.075*swing(0.12), nod = 0.06*swing(0.7), ct = Math.cos(th), st = Math.sin(th);
  const on = (x, y) => [x*ct - (y - 0.9)*st, 0.9 + bob + x*st + (y - 0.9)*ct];          // a place on the horse
  const bone = (a, ra, b, rb) => [a[0], a[1], ra, b[0], b[1], rb];
  // A leg: its hoof on its way round the stride, the pastern above it, and the knee between that and the hip (forward in front, back behind).
  const leg = (hip, off, fore) => {
    const hx = hip[0], hy = hip[1], P = 0.11, L1 = 0.43, L2 = 0.4;
    const k_ = run ? gallopAt(fore ? GALLOP.fore : GALLOP.hind, (ph + off) % 1) : [(fore ? 0.07 : -0.08) + (off > 0.3 ? 0.05 : -0.05), 0.05, -1.2];
    const hoofY = Math.max(0.05, k_[1]), c = Math.cos(k_[2]), sn = Math.sin(k_[2]);
    let fx = hx + k_[0] - P*c, fy = hoofY - P*sn, dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy);
    if(d > L1 + L2 - 0.004){ dx *= (L1 + L2 - 0.004)/d; dy *= (L1 + L2 - 0.004)/d; d = L1 + L2 - 0.004; fx = hx + dx; fy = hy + dy; }
    const a = Math.acos(Math.max(-1, Math.min(1, (L1*L1 + d*d - L2*L2)/(2*L1*d)))), k = Math.atan2(dy, dx) + (fore ? a : -a);
    const kx = hx + L1*Math.cos(k), ky = hy + L1*Math.sin(k), tx = fx + P*c, ty = Math.max(0.04, fy + P*sn);
    return { up: [hx, hy, fore ? 0.11 : 0.15, kx, ky, 0.05], low: [kx, ky, 0.045, fx, fy, 0.032], foot: [fx, fy, 0.032, tx, ty, 0.045], hoof: [tx, ty] };
  };
  // (they land one after another: the two hind, the two fore, and then it is in the air)
  const hind = leg(on(-0.56, 0.86), 0.0, false), farHind = leg(on(-0.42, 0.9), 0.88, false), farFore = leg(on(0.5, 0.86), 0.64, true), fore = leg(on(0.36, 0.82), 0.52, true);
  // the man: he lifts out of the saddle and sits again, and leans forward as his horse's nose goes down
  const rise = run ? 0.045*(1 + swing(0.35)) : 0, lean = run ? 0.2 + 0.07*swing(0.6) : 0.02;
  const seat = on(-0.03, 1.13); seat[1] += rise;
  const up = (x, h) => [seat[0] + x + lean*h/0.55, seat[1] + h - 0.5*lean*lean*h];       // a place on him: x from his seat, h up from it
  const shoulder = up(0.12, 0.31), hand = on(0.42 + 0.5*nod, 1.27 + nod), mouth = on(1.08, 1.17 + 1.4*nod);
  const elbow = [(shoulder[0] + hand[0])/2 - 0.07, (shoulder[1] + hand[1])/2 - 0.09];
  const stirrup = on(0.16, 0.62), knee = [(seat[0] + stirrup[0])/2 + 0.19, (seat[1] + stirrup[1])/2 + 0.05];
  const lift = run ? 0 : -0.3, neckTop = on(0.8, 1.44 + nod), tailMid = on(-0.98, (run ? 1.1 : 0.9) + wave(0.25, 0.13));
  const capeMid = up(-0.38, 0.26 + lift*0.4 + wave(0.35, 0.12)), capeTip = up(-0.84 - lift*0.4, 0.2 + lift + wave(0.7, 0.2));
  const B = {
    rump: bone(on(-0.56, 0.9), 0.23, on(-0.06, 0.82), 0.22), chest: bone(on(-0.06, 0.82), 0.22, on(0.44, 0.87), 0.23),
    neck: bone(on(0.4, 0.98), 0.17, neckTop, 0.09), head: bone(on(0.82, 1.47 + nod), 0.1, on(1.13, 1.18 + 1.4*nod), 0.05), ear: bone(on(0.8, 1.55 + nod), 0.035, on(0.78, 1.72 + nod), 0.008),
    farHindUp: farHind.up, farHindLow: farHind.low, farForeUp: farFore.up, farForeLow: farFore.low, hindUp: hind.up, hindLow: hind.low, foreUp: fore.up, foreLow: fore.low,
    farHindFoot: farHind.foot, farForeFoot: farFore.foot, hindFoot: hind.foot, foreFoot: fore.foot,
    tail: bone(on(-0.72, 1.02), 0.06, tailMid, 0.1), tailEnd: bone(tailMid, 0.1, on(run ? -1.32 : -1.06, (run ? 0.86 : 0.42) + wave(0.55, 0.22)), 0.03),
    mane: bone(on(0.74, 1.66 + nod), 0.035, on(0.22, (run ? 1.24 : 1.14) + wave(0.4, 0.1)), 0.07),
    torso: bone(up(-0.02, 0.03), 0.12, up(0.12, 0.33), 0.14), helm: bone(up(0.17, 0.53), 0.11, up(0.2, 0.59), 0.09),
    thigh: bone(seat, 0.085, knee, 0.06), shin: bone(knee, 0.055, stirrup, 0.035),
    armUp: bone(shoulder, 0.065, elbow, 0.045), armLow: bone(elbow, 0.045, hand, 0.035),
    cape: bone(up(0.06, 0.31), 0.09, capeMid, 0.18), capeEnd: bone(capeMid, 0.18, capeTip, 0.07),
    plume: bone(up(0.18, 0.71), 0.045, up(-0.2, 0.71 + wave(0.3, 0.1)), 0.015),
    rein: bone(hand, 0.012, mouth, 0.008),
  };
  return { bones: RIDER_BONES.map(b => B[b[0]]), hooves: [hind.hoof, fore.hoof, farHind.hoof, farFore.hoof], head: on(0.93, 1.43 + nod), seat: seat };
}
// When one comes. step(dt, o) once a frame says 'rider', 'train' or null (the
// two take turns, he first); o: { on, playing, warm, ending, loud, quiet,
// solo, busy }:
//   on            the switch
//   loud, quiet   the dance's read: a loud part is on (its beginning is a big moment); the music has gone quiet again
//   solo          a solo is on (its beginning: a big moment too)
//   busy          a ghost is still there
// One comes at a big moment, but no sooner than GAP_S[0] after the last began.
// A big moment that falls sooner than that is kept in mind for as long as its
// part of the song lasts, so a chorus or a solo that begins too soon still
// gets its ghost, a little way into it. With no big moment by GAP_S[1], one
// comes anyway.
function ghostClock(){
  const N = NOWLIGHT.GHOST;
  const C = { since: N.GAP_S[0] - N.FIRST_S, loud: false, solo: false, train: false, lead: false, last: '', count: 0 };   // train, lead: a loud part's ghost, a solo's, is waited for
  function step(dt, o){
    o = o || {};
    if(o.solo && !C.solo) C.lead = true;
    if(o.loud && !C.loud) C.train = true;
    C.loud = !!o.loud; C.solo = !!o.solo;
    if(!o.solo) C.lead = false;                                                             // its part of the song is over: its moment has passed
    if(!o.loud) C.train = false;
    if(o.warm === false){ C.since = Math.min(C.since, N.GAP_S[0] - N.FIRST_S); C.train = C.lead = false; return null; }   // a new song: its first is FIRST_S in, at the soonest (and never sooner after the last song's last)
    if(!o.on || !o.playing || (o.ending || 0) > N.END[0]) return null;                   // (the wait is not counted through these)
    C.since += Math.max(0, dt || 0);
    if(C.since < N.GAP_S[0] || o.busy) return null;
    if(!(C.lead || (C.train && !o.quiet) || C.since >= N.GAP_S[1])) return null;          // (a loud part's ghost waits out a quiet dip in it; a solo's does not)
    C.since = 0; C.last = C.last === 'rider' ? 'train' : 'rider'; C.count++; C.train = C.lead = false;
    return C.last;
  }
  return { state: C, step: step };
}
// The ghost sailboat's clock, and the sky whale's: rare, and never with another
// ghost; the two take turns, the whale first. step(dt, o) once a frame says
// 'whale', 'boat' or null; o: { on, playing, warm, ending, loud, busy }
// (busy: another ghost is there). The first comes FIRST_S into a song at the
// soonest, then GAP_S after the one before; it waits for a quiet part, but not
// for more than PATIENCE_S.
function boatClock(){
  const F = NOWLIGHT.GHOST.BOAT, E = NOWLIGHT.GHOST.END;
  const C = { since: F.GAP_S - F.FIRST_S, count: 0, last: '' };
  function step(dt, o){
    o = o || {};
    if(o.warm === false){ C.since = Math.min(C.since, F.GAP_S - F.FIRST_S); return null; }
    if(!o.on || !o.playing || (o.ending || 0) > E[0]) return null;
    C.since += Math.max(0, dt || 0);
    if(C.since < F.GAP_S || o.busy || (o.loud && C.since < F.GAP_S + F.PATIENCE_S)) return null;
    C.since = 0; C.count++; C.last = C.last === 'whale' ? 'boat' : 'whale';
    return C.last;
  }
  return { state: C, step: step };
}
// The ghosts themselves. start(kind, o) begins one; o: { c, left, right, reduce }
// (the eye's place on the strip, how far of the strip is in view either side of
// it, in frames; Reduce Motion). step(dt, c) once a frame while one is there (c:
// the eye's place now: a ghost goes along with the eye, so it stays in view).
// What is to be drawn is in pos, size, alpha, gold (the puffs: where, how wide,
// how bright, how gold) and qpos, quv, qalpha (the lines' pictures, `quads` of
// them: four corners each), and in `rider`, how far through its stride the
// sentinel's horse is.
function createGhosts(base, dance, seed){
  const N = NOWLIGHT.GHOST, T = N.TRAIN, BN = N.BOAT, RN = N.RIDER, R = GHOST_TRAIN, H = GHOST_RIDER, HB = RIDER_BONES, POOL = N.POOL, QUADS = 130, D = dance.state, M = base.M, r = rng(seed || 20261208), TAU2 = Math.PI*2;
  const G = { pos: new Float32Array(POOL*3), size: new Float32Array(POOL), alpha: new Float32Array(POOL), gold: new Float32Array(POOL),
              qpos: new Float32Array(QUADS*12), quv: new Float32Array(QUADS*8), qalpha: new Float32Array(QUADS*4), quads: 0, maxQuads: QUADS,
              active: false, kind: '', still: false, phase: '', bass: 0, beatAt: -1e9, plume: 0, t: 0, bt: 0, show: 0, shown: 0, head: 0, to: 0, pace: 0, cars: 0, c: 0, U: 0, bound: 0, live: 0, events: 0,
              rider: { on: false, gait: null, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, road: 0, run: 0 },
              boat: { on: false, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0 },
              whale: { on: false, o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], k: 0, a: 0, sea: 0, run: 0 } };
  const RD = { on: false, head: 0, head0: 0, to: 0, pace: 0, phase: 'run', bt: 0, hoof: 0, fire: 0, flare: 0, tailY: -1, gait: 0, size: 1, age: 0 }, FR = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };
  const BT = { on: false, head: 0, to: 0, pace: 0, phase: 'run', bt: 0, wake: 0, lanterns: 0, glints: 0, size: 1 };
  const WH = { on: false, head: 0, head0: 0, to: 0, pace: 0, phase: 'run', bt: 0, wake: 0, waves: 0, spout: 0, drips: 0, size: 1, age: 0 }, WN = N.WHALE, FI = RN.FIRE, WA = N.WHALE.WATER;
  // each puff: 0 gone, 1 held to a part of the ghost, 2 let go (dust)
  const mode = new Uint8Array(POOL), part = new Uint8Array(POOL), f32 = () => new Float32Array(POOL);
  const lx = f32(), ly = f32(), lz = f32(), a0 = f32(), s0 = f32(), wob = f32(), order = f32(), vx = f32(), vy = f32(), vz = f32(), dx = f32(), dy = f32(), dz = f32(), age = f32(), life = f32(), fin = f32(), g0 = f32(), g1 = f32();
  G.mode = mode; G.part = part; G.lx = lx; G.ly = ly;   // (each held puff: which car it is held to, and where on it)
  // The train, and its rows of places along the strip: for its bend (SEG + 1)
  // and for its rails.
  const SEG = T.BEND_SEGS, RS = T.RAIL_SEGS, PER = SEG + RS + 2;
  const TR = { on: false, head: 0, to: 0, pace: 0, phase: 'run', bt: 0, i1: 0, colours: 0, stardust: 0, born: new Int32Array(64), big: new Float32Array(64) };
  G.train = TR;
  const F = []; for(let i = 0; i < PER; i++) F.push({ o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 });   // the places: where, and their own along, up and toward-the-eye
  const p = [0, 0, 0], a = [0, 0, 0], q0 = [0, 0, 0], q1 = [0, 0, 0], rn = [0, 0, 0], uv = [0, 0, 0, 0], bent = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };
  let spare = 0;
  // The strip at U, as it is now: a place `across` it and just behind it, the
  // way it runs, its "up", the side that faces the eye, and how far it has
  // turned from how it lies at rest.
  function frameAt(U, across, f){
    const x = Math.max(0.2, Math.min(M - 1.2, (U - base.U0)/base.dU));
    crAt(D.P, M, x, p); crAt(D.A, M, x, a); crAt(D.P, M, x - 0.2, q0); crAt(D.P, M, x + 0.2, q1); crAt(base.N, M, x, rn);
    let tx = q1[0] - q0[0], ty = q1[1] - q0[1], tz = q1[2] - q0[2]; const tm = Math.sqrt(tx*tx + ty*ty + tz*tz) || 1; tx /= tm; ty /= tm; tz /= tm;
    const al = a[0]*tx + a[1]*ty + a[2]*tz; let bx = a[0] - tx*al, by = a[1] - ty*al, bz = a[2] - tz*al; const bm = Math.sqrt(bx*bx + by*by + bz*bz) || 1; bx /= bm; by /= bm; bz /= bm;
    const nx = ty*bz - tz*by, ny = tz*bx - tx*bz, nz = tx*by - ty*bx, rm = Math.sqrt(rn[0]*rn[0] + rn[1]*rn[1] + rn[2]*rn[2]) || 1;
    f.x[0] = tx; f.x[1] = ty; f.x[2] = tz; f.y[0] = bx; f.y[1] = by; f.y[2] = bz; f.z[0] = nx; f.z[1] = ny; f.z[2] = nz;
    for(let k = 0; k < 3; k++) f.o[k] = p[k] + a[k]*across - f.z[k]*N.BEHIND;
    { const cx = ny*rn[2] - nz*rn[1], cy = nz*rn[0] - nx*rn[2], cz = nx*rn[1] - ny*rn[0]; f.lean = Math.atan2(Math.sqrt(cx*cx + cy*cy + cz*cz), nx*rn[0] + ny*rn[1] + nz*rn[2]); }   // (the angle between the two, steady even when it is small)
    return f;
  }
  const reveal = lean => N.REST + (1 - N.REST)*sstep(0, N.LEAN, lean);   // how much of a ghost shows there
  function showing(dt, lean){ const to = reveal(lean); G.shown = dt > 0 ? G.shown + (to - G.shown)*(1 - Math.exp(-dt/N.REVEAL_S)) : to; return G.shown; }   // ...followed slowly: a ghost running along the strip does not shimmer for every small turn of it
  function clear(){ mode.fill(0); G.alpha.fill(0); G.size.fill(0); G.quads = 0; G.bound = 0; G.live = 0; G.plume = 0; G.beatAt = -1e9; spare = 0; TR.on = false; RD.on = false; G.rider.on = false; G.rider.a = 0; G.rider.road = 0; BT.on = false; G.boat.on = false; G.boat.a = 0; WH.on = false; G.whale.on = false; G.whale.a = 0; G.whale.sea = 0; }
  function beat(){ if(G.active && !G.still && G.t - G.beatAt >= T.WINDOW.GAP_S) G.beatAt = G.t; }   // a beat of the song: the windows flicker to it
  function hold(i, pt, x, y, z, size, bright, front){   // a puff, held to a part
    mode[i] = 1; part[i] = pt; lx[i] = x; ly[i] = y; lz[i] = z; s0[i] = size; a0[i] = bright; wob[i] = r()*TAU2; order[i] = front; G.gold[i] = 0;
  }
  function free(i, velX, velY, velZ, driftX, driftY, driftZ, secs, fadeIn, goldTo){   // ...let go, or born loose: a speck of dust
    mode[i] = 2; vx[i] = velX; vy[i] = velY; vz[i] = velZ; dx[i] = driftX; dy[i] = driftY; dz[i] = driftZ; age[i] = 0; life[i] = secs; fin[i] = fadeIn; g0[i] = G.gold[i]; g1[i] = goldTo;
  }
  function slot(){ for(let k = 0; k < POOL - G.bound; k++){ const i = G.bound + (spare + k) % (POOL - G.bound); if(!mode[i]){ spare = (i - G.bound + 1) % (POOL - G.bound); return i; } } return -1; }
  const dustS = () => N.DUST_S[0] + (N.DUST_S[1] - N.DUST_S[0])*r();
  function quad(cell, f, cx, cy, hw, hh, bright, x1, y1){   // one of the lines' pictures: about (cx, cy) of the part f, hw by hh (or, with x1, y1: from (cx, cy) to (x1, y1))
    const q = G.quads; if(q >= QUADS) return; G.quads = q + 1;
    const xa = x1 === undefined ? cx - hw : cx, xb = x1 === undefined ? cx + hw : x1, ya = y1 === undefined ? cy - hh : cy, yb = y1 === undefined ? cy + hh : y1;
    for(let c = 0; c < 4; c++){ const X = c & 1 ? xb : xa, Y = c & 2 ? yb : ya; for(let k = 0; k < 3; k++) G.qpos[q*12 + c*3 + k] = f.o[k] + f.x[k]*X + f.y[k]*Y; G.qalpha[q*4 + c] = bright; }
    ghostCell(cell, uv); G.quv.set([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]], q*8);
  }
  function spin(cell, f, cx, cy, hw, ang, bright){         // a picture about (cx, cy) of the part f, hw to each side, turned
    const q = G.quads; if(q >= QUADS) return; G.quads = q + 1; const co = Math.cos(ang)*hw, si = Math.sin(ang)*hw;
    for(let c = 0; c < 4; c++){ const u = c & 1 ? 1 : -1, v = c & 2 ? 1 : -1, X = cx + u*co - v*si, Y = cy + u*si + v*co; for(let k = 0; k < 3; k++) G.qpos[q*12 + c*3 + k] = f.o[k] + f.x[k]*X + f.y[k]*Y; G.qalpha[q*4 + c] = bright; }
    ghostCell(cell, uv); G.quv.set([uv[0], uv[1], uv[2], uv[1], uv[0], uv[3], uv[2], uv[3]], q*8);
  }
  // A picture laid along the train in n pieces that share their edges, so it
  // bends as the strip does, with no gap. at(j): the place of the j-th edge (0
  // to n); y0, y1: its foot and its top there, up from the rail; ua..ub, va..vb:
  // the part of the picture that is drawn (the rest of its place on the sheet
  // is empty: nothing of a ghost reaches where nothing is seen); bright(j): how
  // bright that edge is.
  const sB = [0, 0, 0], sT = [0, 0, 0];
  function strip(cell, n, at, y0, y1, ua, ub, va, vb, bright){
    ghostCell(cell, uv); const u0 = uv[0] + (uv[2] - uv[0])*ua, u1 = uv[0] + (uv[2] - uv[0])*ub, v0 = uv[1] + (uv[3] - uv[1])*va, v1 = uv[1] + (uv[3] - uv[1])*vb; let pa = 0;
    for(let j = 0; j <= n; j++){
      const f = at(j), al = bright(j);
      if(j > 0 && G.quads < QUADS){
        const q = G.quads++, a0_ = u0 + (u1 - u0)*(j - 1)/n, a1_ = u0 + (u1 - u0)*j/n;
        for(let c = 0; c < 3; c++){ G.qpos[q*12 + c] = sB[c]; G.qpos[q*12 + 3 + c] = f.o[c] + f.y[c]*y0; G.qpos[q*12 + 6 + c] = sT[c]; G.qpos[q*12 + 9 + c] = f.o[c] + f.y[c]*y1; }
        G.qalpha[q*4] = G.qalpha[q*4 + 2] = pa; G.qalpha[q*4 + 1] = G.qalpha[q*4 + 3] = al;
        G.quv.set([a0_, v0, a1_, v0, a0_, v1, a1_, v1], q*8);
      }
      for(let c = 0; c < 3; c++){ sB[c] = f.o[c] + f.y[c]*y0; sT[c] = f.o[c] + f.y[c]*y1; }
      pa = al;
    }
  }
  const FB = { o: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0], lean: 0 };   // (a place on the strip ahead of a train, for its beam)
  // -- the train
  const trainBack = () => R.cars[G.cars - 1].at - R.half;    // where its last car ends
  const lastU = base.n + 0.7;                                // (no ghost goes past here: the strip's last place is just beyond)
  // The way one runs: from out of view on the left to where it breaks up. len:
  // its length, in frames; run: how far it runs when it has the room.
  function course(tr, o, len, run, how){
    const first = base.U0 + 0.4 + len;                       // the first place its nose can be with all of it on the strip
    tr.pace = Math.max(how.PACE[0], Math.min(how.PACE[1], (o.right - o.left)/how.RUN_S));
    tr.head = Math.max(first, G.still ? Math.min(base.n + 0.8, o.c + 0.25*(o.right - o.c) + len/2) : o.left - 0.3);   // (Reduce Motion: it stands in view)
    tr.to = Math.max(tr.head + 1, o.c + how.TO*(o.right - o.c), Math.min(tr.head + T.SHORT_RUN*run, o.right - 0.5));
    tr.pace = Math.max(how.FLOOR || how.PACE[0]*T.SHORT_RUN, tr.pace*Math.min(1, (tr.to - tr.head)/run));   // (with less far to go it goes slower: it is not over in a blink)
    return first;
  }
  // Puffs laid evenly over a box: the part is cut into rows of near-square
  // places, as many places as it has puffs, one puff somewhere in each; every
  // row has its share, within one, spread over its whole width.
  function fill(b, n, put){
    const w = b[1] - b[0], h = b[3] - b[2], cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n*w/Math.max(1e-6, h))))), rows = Math.ceil(n/cols);
    for(let row = 0; row < rows; row++){ const k0 = Math.floor(row*n/rows), cnt = Math.floor((row + 1)*n/rows) - k0;
      for(let col = 0; col < cnt; col++) put(b[0] + w*(col + 0.15 + 0.7*r())/cnt, b[2] + h*(row + 0.15 + 0.7*r())/rows); }
  }
  const between_ = a => a[0] + (a[1] - a[0])*r();
  function beads(line, step, put){                           // places along a line [x, y, x, y, ...], `step` apart
    let d = step/2;
    for(let j = 0; j + 3 < line.length; j += 2){ const dx = line[j + 2] - line[j], dy = line[j + 3] - line[j + 1], m = Math.hypot(dx, dy);
      for(; d < m; d += step) put(line[j] + dx*d/m + (r() - 0.5)*0.006, line[j + 1] + dy*d/m + (r() - 0.5)*0.006);
      d -= m; }
  }
  function beginRider(o, share){
    const short = o.right - o.left < T.SHORT_VIEW, S_ = RN.SHORT;
    RD.size = short ? S_.SIZE : 1;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: RN.RUN_S, TO: S_.TO } : RN;
    const len = (H.front - H.back)*base.filmH*RN.SIZE*RD.size/base.pitch;
    RD.on = true; RD.phase = 'run'; RD.bt = 0; RD.hoof = 0; RD.fire = 0; RD.flare = 0; RD.tailY = -1; RD.gait = 0; RD.age = 0;
    course(RD, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how); RD.head0 = RD.head;
    // his smoke, held to his bones: how far along its bone, how far across it, and how big
    let i = 0;
    HB.forEach((b, bi) => { if(RIDER_MAN.has(b[0])) return;   // (the flame horse has no rider)
      const n = Math.max(2, Math.round(b[1]*share));
      for(let j = 0; j < n; j++){ const u = (j + 0.15 + 0.7*r())/n, v = (((j*0.618034) % 1) - 0.5)*1.7 + 0.2*(r() - 0.5);
        hold(i++, bi, u, v, (r() - 0.5)*0.08, 0.85 + 0.3*r(), b[2]*RN.LIGHT*(0.85 + 0.3*r()), 0); G.gold[i - 1] = FI.BODY; } });
    G.bound = i;
  }
  // the boat: its places are shares of the square it is painted in, from its middle and up from its waterline
  function beginBoat(o, share){
    const short = o.right - o.left < T.SHORT_VIEW, S_ = BN.SHORT;
    BT.size = short ? S_.SIZE : 1;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: BN.RUN_S, TO: S_.TO } : BN;
    const len = 0.8*base.filmH*BN.SIZE*BT.size/base.pitch;
    BT.on = true; BT.phase = 'run'; BT.bt = 0; BT.wake = 0; BT.lanterns = 0; BT.glints = 0;
    course(BT, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how);
    // the specks it will break into, unseen till then: over its hull, and over its two sails (wider the lower)
    let i = 0;
    for(let j = 0, n = Math.round(BN.SPRAY*share); j < n; j++){
      let x, y;
      if(j % 3 === 0){ x = -0.33 + 0.65*r(); y = 0.02 + 0.13*r(); }
      else { const u = r(); y = 0.2 + 0.5*u; x = (r() - 0.5)*0.5*(1 - 0.35*u) + 0.04; }
      hold(i++, 0, x, y, (r() - 0.5)*0.05, 0.05 + 0.04*r(), 0, (0.4 - x)/0.8);
    }
    G.bound = i;
  }
  // the whale: its places are shares of its length, from its middle (X) and up from its belly's lowest (Y); see WHALE_BOX
  function beginWhale(o, share){
    const short = o.right - o.left < T.SHORT_VIEW, S_ = WN.SHORT;
    WH.size = short ? S_.SIZE : 1;
    const how = short ? { PACE: [S_.PACE, S_.PACE], FLOOR: S_.PACE, RUN_S: WN.RUN_S, TO: S_.TO } : WN;
    const len = 0.9*base.filmH*WN.SIZE*WH.size/base.pitch;
    WH.on = true; WH.phase = 'run'; WH.bt = 0; WH.wake = 0; WH.waves = 0; WH.spout = 0; WH.drips = 0; WH.age = 0;
    course(WH, o, len, o.c + how.TO*(o.right - o.c) - (o.left - 0.3), how); WH.head0 = WH.head;
    // the specks it will break into, unseen till then: over its body, thickest where it is deepest
    let i = 0;
    for(let j = 0, n = Math.round(WN.SPRAY*share); j < n; j++){
      const x = -0.35 + 0.82*r(), deep = 0.15*(1 - Math.pow((x - 0.12)/0.5, 2)), y = 0.23 + (r() - 0.5)*2*Math.max(0.04, deep);
      hold(i++, 0, x, y, (r() - 0.5)*0.05, 0.05 + 0.04*r(), 0, (0.47 - x)/0.85);
    }
    G.bound = i;
  }
  function begin(o, share){
    if(G.kind === 'rider') return beginRider(o, share);
    if(G.kind === 'boat') return beginBoat(o, share);
    if(G.kind === 'whale') return beginWhale(o, share);
    G.cars = o.right - o.left < T.SHORT_VIEW ? T.SHORT_CARS : R.cars.length;      // (an upright phone sees few frames: a shorter train)
    const back = trainBack(), run = o.c + T.TO*(o.right - o.c) - (o.left - 0.3);          // how far it runs, when it has the room
    let i = 0;
    TR.on = true; TR.phase = 'run'; TR.bt = 0; TR.colours = 0; TR.stardust = 0; TR.born.fill(-1); TR.big.fill(1);
    course(TR, o, (R.front - back)*base.filmH*T.SIZE/base.pitch, run, T);
    R.cars.slice(0, G.cars).forEach((car, ci) => { for(const b of car.boxes) fill(b, Math.max(1, Math.round(b[4]*T.PUFFS*share)),
      (x, y) => { hold(i++, ci, x, y, (r() - 0.5)*0.1, between_(T.PUFF_SIZE), between_(T.PUFF_LIGHT), (R.front - (car.at + x))/(R.front - back)); });
      const order_ = x => (R.front - (car.at + x))/(R.front - back);
      for(const line of car.edge) beads(line, T.EDGE_STEP/share, (x, y) => { hold(i++, ci, x, y, 0, T.EDGE_SIZE*(0.85 + 0.3*r()), T.EDGE_LIGHT*(0.85 + 0.3*r()), order_(x)); }); });
    hold(i++, 0, R.lamp[0], R.lamp[1], 0, 0.14, 0.9, 0);                  // its lamp
    hold(i++, 0, R.lamp[0] + 0.03, R.lamp[1], 0, 0.42, 0.2, 0); G.gold[i - 1] = 0.75;   // ...and a warm halo round it
    TR.i1 = G.bound = i;
  }
  // The strip bends, so a train does: a row of places along it, tail to nose,
  // and each part of it lies between the two nearest (one flat place for a whole
  // car would poke its ends through the film where the strip curves away).
  function puffAt(U){ place(U, FB); for(let c = 0; c < 3; c++) FB.o[c] -= FB.z[c]*0.07; return FB; }   // (a puff is large and flat: a little farther back, so it stays well behind the film)
  let bK = 1, bBack = 0, bEach = 1;                          // (what `bend` is asked with)
  function bend(s){                                          // s: how far along the train, in its own size (a car's place + a place in the car)
    const u = Math.max(0, Math.min(SEG - 1e-6, (s - bBack)/bEach)), j = Math.floor(u), w = u - j, fa = F[j], fb = F[j + 1], da = (s - bBack - j*bEach)*bK, db = da - bEach*bK;
    for(let c = 0; c < 3; c++){ bent.o[c] = (fa.o[c] + fa.x[c]*da)*(1 - w) + (fb.o[c] + fb.x[c]*db)*w; bent.x[c] = fa.x[c] + (fb.x[c] - fa.x[c])*w; bent.y[c] = fa.y[c] + (fb.y[c] - fa.y[c])*w; bent.z[c] = fa.z[c] + (fb.z[c] - fa.z[c])*w; }
    return bent;
  }
  function place(U, f){ return frameAt(U, T.ACROSS, f); }
  function train(dt, along){
    const back = trainBack(), tr = TR;
    if(!appear(T.IN_S)) return;
    // where it is now
    const k = base.filmH*T.SIZE, perFrame = k/base.pitch, each = (R.front - back)/SEG;
    if(!G.still){
      tr.to += along;                                       // (the place it breaks up at goes along with the eye, and so does it: it crosses the view as fast whatever the song's pace)
      tr.head = Math.min(lastU, tr.head + tr.pace*dt + along);
      if(tr.phase === 'run' && (tr.head >= tr.to || tr.head >= lastU - 1.4)){ tr.phase = 'break'; tr.bt = 0; }
      if(tr.phase === 'break') tr.bt += dt;
    }
    for(let j = 0; j <= SEG; j++) place(tr.head - (SEG - j)*each*perFrame, F[j]);
    { const tail = tr.head - (R.front - back)*perFrame, from = tail - T.RAIL_PAST, to = tr.head + T.RAIL_AHEAD;
      for(let j = 0; j <= RS; j++) place(from + (to - from)*j/RS, F[SEG + 1 + j]); }
    G.head = tr.head; G.to = tr.to; G.pace = tr.pace; G.phase = tr.phase; G.bt = tr.bt; G.U = tr.head;
    const shown = showing(dt, F[SEG >> 1].lean);
    // its smoke, then its painting
    G.quads = 0; G.plume = 0;
    const lines = G.show*(G.still || tr.phase === 'run' ? 1 : 1 - sstep(0, T.BREAK_S, tr.bt));
    const speed = G.still ? 0 : (tr.pace + (dt > 0 ? along/dt : 0))*base.pitch;   // in the scene's units a second
    bK = k; bBack = back; bEach = each;
    // its smoke: held, or let go from the front back as it breaks up
    for(let i = 0; i < tr.i1; i++){
      if(mode[i] !== 1) continue;
      const w = G.still ? 0 : 0.006, f = bend(R.cars[part[i]].at + lx[i] + w*Math.sin(G.t*0.7 + wob[i])), Y = (ly[i] + w*Math.sin(G.t*0.9 + wob[i]*1.7))*k, Z = lz[i]*k;
      for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y + f.z[c]*Z;
      G.size[i] = s0[i]*k; G.alpha[i] = a0[i]*G.show*shown;
      if(tr.phase === 'break' && tr.bt >= T.BREAK_S*order[i]){
        const c = speed*T.CARRY, j = 0.16;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*T.RISE, f.y[1]*T.RISE, f.y[2]*T.RISE, dustS(), 0, T.GOLD);
        a0[i] = G.alpha[i]; s0[i] = G.size[i];
      }
    }
    // its painting: the engine and cars, their windows and wheels and the rod;
    // the smoke from its chimney and through its cars; and two rails under it,
    // lit only round the train. (Every picture keeps its own place among the
    // lines' pictures, seen or not, so none takes over another's.)
    if(!(lines > 0.002)) return;
    const lit = lines*shown, br = lit*T.WHEELS, solid = lit*T.BODY, turn = G.still ? 0 : -G.t*TAU2*T.SPIN;
    const W = T.WINDOW, du = (G.t - G.beatAt)/W.DIP_S, dip = du >= 0 && du < 1 ? W.DIP*(0.5 - 0.5*Math.cos(TAU2*du)) : 0;
    for(let c = 0; c < G.cars; c++) for(const w of R.cars[c].wheels){ const rad = w[1]*(c ? 1.22 : 1.14); spin(GHOST_CELL.wheel, bend(R.cars[c].at + w[0]), 0, rad*k, rad*k/R.ring, turn, br); }   // (the wheels first: their places among the pictures are the first)
    for(let c = 0; c < G.cars; c++){
      const car = R.cars[c], name = c ? 'coach' : 'engine', bx = GHOST_BOX[name];
      strip(GHOST_CELL[name], 4, j => bend(car.at + bx[0] + (bx[1] - bx[0])*j/4), bx[2]*k, bx[3]*k, 0, 1, 0, 1, () => solid);
      car.lit.forEach((w, wi) => { const glow = G.still ? 1 : 1 - W.WANDER + W.WANDER*Math.sin(G.t*1.5 + wi*2.3 + c*1.7) - dip*(0.6 + 0.4*((wi + c) % 2));
        quad(GHOST_CELL.window, bend(car.at + w[0]), 0, w[1]*k, (c ? 0.066 : 0.056)*k, 0.075*k, lit*W.LIGHT*glow); });
    }
    { const car = R.cars[0], a_ = car.wheels[0], b_ = car.wheels[2], rx = T.CRANK*Math.cos(turn), y = (a_[1]*1.14 + T.CRANK*Math.sin(turn))*k;   // the rod on its driving wheels
      strip(GHOST_CELL.rail, 3, j => bend(car.at + a_[0] + rx + (b_[0] - a_[0])*j/3), y - 0.075*k, y + 0.075*k, 0.1, 0.9, 0, 1, () => br); }
    if(!G.still){
      // thick soft puffs from the chimney, drifting back, curling, fading
      const PL = T.PLUME, life = PL.LIFE, slots = Math.ceil(PL.LIFE/PL.EVERY) + 1, first = Math.floor(G.t/PL.EVERY);
      const chim = bend(R.chimney[0]), more = 1 + PL.BASS*sstep(PL.BASS_AT[0], PL.BASS_AT[1], G.bass);
      for(let n = 0; n < slots; n++){
        const m = first - (((first - n) % slots) + slots) % slots, age = G.t - m*PL.EVERY, x = age/life;
        if(m >= 0 && tr.born[n] !== m){ tr.born[n] = m; tr.big[n] = more; }   // (its size is settled as it is born)
        const on = m >= 0 && x < 1 && !(tr.phase === 'break' && age < tr.bt);
        if(!on){ spin(GHOST_CELL.puff, chim, 0, R.chimney[1]*k, 0, 0, 0); continue; }
        const h = Math.abs(Math.sin(m*127.1)*43758.5) % 1, side = m % 2 ? 1 : -1;
        const at = R.chimney[0] - 0.42*age - 0.06*age*age, up = R.chimney[1] + 0.05 + 0.19*Math.sqrt(age) + 0.045*Math.sin(age*2.2 + m)*side;
        const size = (PL.SIZE[0] + PL.SIZE[1]*Math.sqrt(x))*(0.85 + 0.3*h)*tr.big[n];
        spin(GHOST_CELL.puff, puffAt(tr.head - (R.front - at)*perFrame), 0, up*k, size*k, side*age*0.7 + h*6, Math.min(1, lit*1.5)*T.COLOURS.PALE*sstep(0, 0.12, age)*Math.pow(1 - x, 1.1));
        G.plume++;
      }
      // and wisps that drift back through its cars
      const SM = T.STEAM, len = R.front - back;
      for(let n = 0; n < SM.COUNT; n++){
        const u = (G.t*SM.SPEED/len + n/SM.COUNT) % 1, side = n % 2 ? 1 : -1;
        const at = R.front - 0.25 - u*(len - 0.2), up = 0.2 + 0.11*((n*0.618) % 1) + 0.03*Math.sin(G.t*0.8 + n);
        spin(GHOST_CELL.puff, puffAt(tr.head - (R.front - at)*perFrame), 0, up*k, (0.14 + 0.1*u)*k, side*G.t*0.35 + n, lit*SM.LIGHT*Math.sin(Math.PI*u));
      }
      if(tr.phase === 'run'){
        // a ribbon of coloured smoke from its chimney, left on the strip behind it: its colour moves slowly round, so it is in long bands
        const CO = T.COLOURS, hue = 3.5 + 2*(0.5 - 0.5*Math.cos(TAU2*G.t/CO.HUE_S));
        tr.colours += CO.RATE*dt;
        while(tr.colours >= 1){ tr.colours -= 1; const i = slot(); if(i < 0) break;
          const f = bend(R.chimney[0] - 0.04*r()), Y = (R.chimney[1] + 0.03 + CO.SPREAD*r())*k, Z = (r() - 0.5)*0.06*k;
          for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y + f.z[c]*Z;
          G.gold[i] = hue + 0.15*(r() - 0.5); a0[i] = CO.LIGHT*lit; s0[i] = (CO.SIZE[0] + (CO.SIZE[1] - CO.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
          const up = CO.RISE[0] + (CO.RISE[1] - CO.RISE[0])*r(), bk = -0.15*speed;
          free(i, f.x[0]*bk, f.x[1]*bk, f.x[2]*bk, f.y[0]*up, f.y[1]*up, f.y[2]*up, CO.LIFE[0] + (CO.LIFE[1] - CO.LIFE[0])*r(), 0.4, Math.min(6.5, G.gold[i] + 0.7)); }
        // stardust off its wheels, left along the rails
        const SD = T.STARDUST;
        tr.stardust += SD.RATE*dt;
        while(tr.stardust >= 1){ tr.stardust -= 1; const i = slot(); if(i < 0) break;
          const car = R.cars[Math.floor(r()*G.cars)], w = car.wheels[Math.floor(r()*car.wheels.length)], f = bend(car.at + w[0] + (r() - 0.5)*0.08), Y = (0.005 + 0.04*r())*k;
          for(let c = 0; c < 3; c++) G.pos[i*3 + c] = f.o[c] + f.y[c]*Y;
          G.gold[i] = 0.7 + 0.25*r(); a0[i] = SD.LIGHT*lit; s0[i] = (SD.SIZE[0] + (SD.SIZE[1] - SD.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
          const up = SD.RISE[0] + (SD.RISE[1] - SD.RISE[0])*r();
          free(i, 0, 0, 0, f.y[0]*up, f.y[1]*up, f.y[2]*up, SD.LIFE[0] + (SD.LIFE[1] - SD.LIFE[0])*r(), 0.15, 0.2); }
      }
    }
    { const tail = tr.head - (R.front - back)*perFrame, from = tail - T.RAIL_PAST, to = tr.head + T.RAIL_AHEAD, R0 = SEG + 1, hw = 0.11*k;
      for(let rail = 0; rail < 2; rail++) for(let j = 0; j < RS; j++){
        const fa = F[R0 + j], fb = F[R0 + j + 1], q = G.quads; if(q >= QUADS) break; G.quads = q + 1;
        const up = rail*0.035*k, far = rail*0.3;                            // the far rail: a little higher on the screen, and fainter
        for(let c = 0; c < 4; c++){ const f = c & 1 ? fb : fa, Y = up + (c & 2 ? hw : -hw), U = from + (to - from)*(j + (c & 1))/RS;
          for(let n = 0; n < 3; n++) G.qpos[q*12 + c*3 + n] = f.o[n] + f.y[n]*Y - f.z[n]*far;
          G.qalpha[q*4 + c] = lines*shown*T.RAILS*(rail ? 0.55 : 1)*sstep(from, from + 1, U)*(1 - sstep(to - 1, to, U)); }
        ghostCell(GHOST_CELL.rail, uv); const vm = (uv[1] + uv[3])/2, vh = (uv[3] - uv[1])/8; G.quv.set([uv[0], vm - vh, uv[2], vm - vh, uv[0], vm + vh, uv[2], vm + vh], q*8);
      } }
    // the beam of its lamp (after its wheels and its rails, which keep their
    // places among the line pictures): it goes out as it breaks up
    const glow = G.show*shown, breaking = !G.still && tr.phase === 'break';
    const lampU = tr.head - (R.front - R.lamp[0])*perFrame, nose = glow*T.BEAM*(breaking ? 1 - sstep(0, T.BEAM_OUT_S, tr.bt) : 1), bh = R.SPAN*R.beam;
    const room = Math.max(0, Math.min(1, (lastU - lampU)/(R.SPAN*perFrame))), cutoff = 1 - sstep(0.8, 1, room);   // (near the strip's end there is less room ahead: the beam is shorter, and fades out to its end, never squeezed)
    strip(GHOST_CELL.beam, 2, j => place(lampU + R.SPAN*perFrame*room*j/2, FB), (R.lamp[1] - bh)*k, (R.lamp[1] + bh)*k, 0, room, 0.5 - R.beam, 0.5 + R.beam, j => nose*(1 - cutoff*j/2));
  }
  // how much of one shows as it comes (false: Reduce Motion's still one has had its time, and is over)
  function appear(inS){
    const S = N.STILL;
    if(!G.still){ G.show = sstep(0, inS, G.t); return true; }
    G.show = sstep(0, S.IN_S, G.t)*(1 - sstep(S.IN_S + S.HOLD_S, S.IN_S + S.HOLD_S + S.OUT_S, G.t));
    if(G.t >= S.IN_S + S.HOLD_S + S.OUT_S){ clear(); G.active = false; return false; }
    return true;
  }
  // -- the sentinel
  function rider(dt, along){
    if(!appear(RN.IN_S)) return;
    const k = base.filmH*RN.SIZE*RD.size, perFrame = k/base.pitch;
    if(!G.still){
      RD.to += along;
      RD.head = Math.min(lastU, RD.head + RD.pace*dt + along);
      if(RD.phase === 'run' && (RD.head >= RD.to || RD.head >= lastU - 1.4)){ RD.phase = 'break'; RD.bt = 0; }
      if(RD.phase === 'break') RD.bt += dt;
    }
    G.head = RD.head; G.to = RD.to; G.pace = RD.pace; G.phase = RD.phase; G.bt = RD.bt; G.U = RD.head;
    const f = frameAt(RD.head - H.front*perFrame, RN.ACROSS, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*RN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (RD.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const P = G.rider; P.on = true; if(!G.still) RD.gait = (RD.gait + dt*Math.max(1/RN.STRIDE_S[1], Math.min(1/RN.STRIDE_S[0], RD.pace/RN.STRIDE))) % 1;
    P.gait = G.still ? null : RD.gait;
    const pose = riderPose(P.gait), at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    // his smoke: held round his bones, or let go from the front back
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      let X, Y, size;
      if(part[i] < HB.length){ const b = pose.bones[part[i]], u = lx[i], dx = b[3] - b[0], dy = b[4] - b[1], m = Math.hypot(dx, dy) || 1, rad = b[2] + (b[5] - b[2])*u;
        X = b[0] + dx*u - dy/m*rad*ly[i]; Y = b[1] + dy*u + dx/m*rad*ly[i]; size = Math.abs(ly[i]) === 1 ? s0[i] : Math.max(0.1, Math.min(0.32, rad*1.4 + 0.08))*s0[i]; }
      else { X = pose.head[0]; Y = pose.head[1]; size = s0[i]; }
      const w = G.still ? 0 : 0.006; X += w*Math.sin(G.t*0.7 + wob[i]); Y += w*Math.sin(G.t*0.9 + wob[i]*1.7);
      at3(i, X, Y, lz[i]); G.size[i] = size*k; G.alpha[i] = a0[i]*lit*RN.WISP;
      if(RD.phase === 'break' && RD.bt >= RN.BREAK_S*Math.max(0, Math.min(1, (H.front - X)/(H.front - H.back)))){
        const c = speed*RN.CARRY, j = 0.14;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*RN.RISE, f.y[1]*RN.RISE, f.y[2]*RN.RISE, dustS(), 0, FI.EMBERS);
        a0[i] = G.alpha[i]; s0[i] = G.size[i];
      }
    }
    // burning hoofprints: little flames left on the strip where its lowest hoof is (a steady few a second, so the whole never pulses with its stride)
    if(!G.still && RD.phase === 'run'){
      RD.hoof += RN.HOOF*dt;
      let lo = pose.hooves[0]; for(const h of pose.hooves) if(h[1] < lo[1]) lo = h;
      while(RD.hoof >= 1){ RD.hoof -= 1; const i = slot(); if(i < 0) break;
        at3(i, lo[0] + 0.08*(r() - 0.5), Math.max(0.02, lo[1] - 0.02) + 0.04*r(), (r() - 0.5)*0.05);
        G.gold[i] = 1.15; a0[i] = 0.65*lit; s0[i] = (0.14 + 0.06*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.03*r(), up = 0.05 + 0.06*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, RN.TRAIL_S*(0.8 + 0.4*r()), 0.3, 2.5); }
      // its long tail of fire: puffs born off the end of its tail (where the painted tail ends) and left where they were born,
      // so as it runs on they stream behind it, burning from flame orange to red and on into rose smoke as they rise and fade
      RD.fire += FI.RATE*dt;
      const tb = pose.bones[TAIL_BONE], te = pose.bones[TAIL_END], more = 1 + FI.BASS*sstep(FI.BASS_AT[0], FI.BASS_AT[1], G.bass);
      // flames peeling off its body, from the top of it (fire rises), left behind as it runs on, burning out fast
      RD.flare += FI.FLARE*dt;
      while(RD.flare >= 1){ RD.flare -= 1; const i = slot(); if(i < 0) break;
        let w = r()*100, bi = FLARE_BONES[0][0]; for(const [b, n] of FLARE_BONES){ if(w < n){ bi = b; break; } w -= n; }
        const b = pose.bones[bi], u = r(), rad = b[2] + (b[5] - b[2])*u;
        at3(i, b[0] + (b[3] - b[0])*u - rad*0.3*r(), b[1] + (b[4] - b[1])*u + rad*(0.9 + 0.35*r()), (r() - 0.5)*0.08);   // (on its top edge: over its body the painting would dim them)
        const fz = 0.5 + 0.5*Math.sin(G.t*1.1 + 2);   // (its size wanders slowly, as the tail's does)
        G.gold[i] = 1.1; a0[i] = FI.FLARE_LIGHT*lit; s0[i] = (FI.FLARE_SIZE[0] + (FI.FLARE_SIZE[1] - FI.FLARE_SIZE[0])*fz)*more*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.03 - 0.05*r(), up = FI.FLARE_RISE[0] + (FI.FLARE_RISE[1] - FI.FLARE_RISE[0])*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, FI.FLARE_LIFE[0] + (FI.FLARE_LIFE[1] - FI.FLARE_LIFE[0])*r(), 0.15, FI.FLARE_TO); }
      RD.tailY = RD.tailY < 0 ? te[4] : RD.tailY + (te[4] - RD.tailY)*Math.min(1, dt/0.9);   // (its tip's height, followed slowly: the trail waves gently, not with each stride)
      while(RD.fire >= 1){ RD.fire -= 1; const i = slot(); if(i < 0) break;
        const u = r(), X = te[3] + (H.back - 0.12 - te[3])*u, Y = RD.tailY + (tailDrop(te) - te[4])*u + 0.06*(r() - 0.5);   // (from its tail's tip out to its picture's edge, along its droop)
        at3(i, X, Y, (r() - 0.5)*0.06);
        // (its size and how long it burns wander slowly, not puff by puff: so the whole of the fire never flickers)
        const sw = 0.5 + 0.5*Math.sin(G.t*1.3), lw = 0.5 + 0.5*Math.sin(G.t*0.7 + 1);
        G.gold[i] = FI.HOT; a0[i] = FI.LIGHT*lit; s0[i] = (FI.SIZE[0] + (FI.SIZE[1] - FI.SIZE[0])*sw)*more*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const c = -0.06 - 0.08*r(), up = FI.DRIFT[0] + (FI.DRIFT[1] - FI.DRIFT[0])*r();
        free(i, f.x[0]*c, f.x[1]*c, f.x[2]*c, f.y[0]*up, f.y[1]*up, f.y[2]*up, FI.LIFE[0] + (FI.LIFE[1] - FI.LIFE[0])*lw, 0.5, FI.COOL); }
    }
    // where he is, for his painting (the horse, the cape and the man: each its own colour)
    G.quads = 0;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.k = k; P.a = lit*RN.BODY*(G.still || RD.phase === 'run' ? 1 : 1 - sstep(0, RN.BREAK_S, RD.bt));
    // its road, for a moment
    P.run = (RD.head - RD.head0)*base.pitch;   // (how far it has run along the strip: the road keeps its place on the strip, so it flows back under it)
    RD.age += dt; const RO = RN.ROAD, r0_ = RO.AT, r1_ = r0_ + RO.IN + RO.HOLD;
    P.road = G.show*sstep(r0_, r0_ + RO.IN, RD.age)*(1 - sstep(r1_, r1_ + RO.OUT, RD.age))*(G.still || RD.phase === 'run' ? 1 : 1 - sstep(0, RO.OUT, RD.bt));   // (as it breaks up, its road fades slowly)
  }
  // -- the sailboat: it sails along the strip, throwing up a little spray, and breaks up from its bow back
  function boat(dt, along){
    if(!appear(BN.IN_S)) return;
    const k = base.filmH*BN.SIZE*BT.size, perFrame = k/base.pitch;
    if(!G.still){
      BT.to += along;
      BT.head = Math.min(lastU, BT.head + BT.pace*dt + along);
      if(BT.phase === 'run' && (BT.head >= BT.to || BT.head >= lastU - 1.4)){ BT.phase = 'break'; BT.bt = 0; }
      if(BT.phase === 'break') BT.bt += dt;
    }
    G.head = BT.head; G.to = BT.to; G.pace = BT.pace; G.phase = BT.phase; G.bt = BT.bt; G.U = BT.head;
    const f = frameAt(BT.head - 0.4*perFrame, BN.ACROSS, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*BN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (BT.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      at3(i, lx[i], ly[i], lz[i]); G.size[i] = s0[i]*k; G.alpha[i] = 0;
      if(BT.phase === 'break' && BT.bt >= BN.BREAK_S*order[i]){
        const c = speed*BN.CARRY, j = 0.14;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*BN.RISE, f.y[1]*BN.RISE, f.y[2]*BN.RISE, dustS(), 0.5, BN.GOLD);
        a0[i] = 0.3*lit; s0[i] = G.size[i];
      }
    }
    if(!G.still && BT.phase === 'run'){
      BT.wake += BN.WAKE*dt;
      while(BT.wake >= 1){ BT.wake -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.36 - 0.06*r(), 0.06*r(), 0);
        G.gold[i] = 0; a0[i] = 0.22*lit; s0[i] = 0.08*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        free(i, 0, 0, 0, f.y[0]*0.04*r(), f.y[1]*0.04*r(), f.y[2]*0.04, 2, 0.4, BN.GOLD); }
      // lanterns it lets go, rising slowly into the sky behind it: a warm core and its soft halo, going together
      const LA = BN.LANTERNS;
      BT.lanterns += LA.RATE*dt;
      while(BT.lanterns >= 1){ BT.lanterns -= 1; const i = slot(), h = slot(); if(i < 0 || h < 0){ if(i >= 0) mode[i] = 0; break; }
        const X = -0.25 + 0.45*r(), Y = 0.1 + 0.05*r(), up = LA.RISE[0] + (LA.RISE[1] - LA.RISE[0])*r(), sx = (r() - 0.5)*LA.SWAY, secs = LA.LIFE[0] + (LA.LIFE[1] - LA.LIFE[0])*r();
        at3(i, X, Y, 0.01); at3(h, X, Y, 0);
        G.gold[i] = 0.6; a0[i] = LA.LIGHT*lit; s0[i] = LA.SIZE*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        G.gold[h] = 1.05; a0[h] = LA.HALO_LIGHT*lit; s0[h] = LA.HALO*k; G.size[h] = s0[h]; G.alpha[h] = 0;
        for(const j of [i, h]) free(j, 0, 0, 0, f.y[0]*up + f.x[0]*sx, f.y[1]*up + f.x[1]*sx, f.y[2]*up + f.x[2]*sx, secs, 1.2, j === i ? 0.9 : 1.15); }
      // its wake: specks of moonlight along the waterline behind it
      const GL = BN.GLINTS;
      BT.glints += GL.RATE*dt;
      while(BT.glints >= 1){ BT.glints -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.3 - 0.08*r(), -0.005 + 0.025*r(), (r() - 0.5)*0.03);
        G.gold[i] = 0.05; a0[i] = GL.LIGHT*lit; s0[i] = (GL.SIZE[0] + (GL.SIZE[1] - GL.SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        free(i, 0, 0, 0, 0, 0, 0, GL.LIFE[0] + (GL.LIFE[1] - GL.LIFE[0])*r(), 0.3, 0); }
    }
    G.quads = 0;
    const P = G.boat; P.on = true;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.k = k; P.a = lit*BN.BODY*(G.still || BT.phase === 'run' ? 1 : 1 - sstep(0, BN.BREAK_S, BT.bt));
  }
  // -- the sky whale: it swims slowly along the strip, bubbles rising off its back, and breaks up from its head back
  function whale(dt, along){
    if(!appear(WN.IN_S)) return;
    const k = base.filmH*WN.SIZE*WH.size, perFrame = k/base.pitch;
    if(!G.still){
      WH.to += along;
      WH.head = Math.min(lastU, WH.head + WH.pace*dt + along);
      if(WH.phase === 'run' && (WH.head >= WH.to || WH.head >= lastU - 1.4)){ WH.phase = 'break'; WH.bt = 0; }
      if(WH.phase === 'break') WH.bt += dt;
    }
    G.head = WH.head; G.to = WH.to; G.pace = WH.pace; G.phase = WH.phase; G.bt = WH.bt; G.U = WH.head;
    const f = frameAt(WH.head - 0.5*perFrame, WN.ACROSS, FR); for(let c = 0; c < 3; c++) f.o[c] -= f.z[c]*WN.BACK;
    const shown = showing(dt, f.lean), lit = G.show*shown, speed = G.still ? 0 : (WH.pace + (dt > 0 ? along/dt : 0))*base.pitch;
    const at3 = (i, X, Y, Z) => { for(let n = 0; n < 3; n++) G.pos[i*3 + n] = f.o[n] + f.x[n]*X*k + f.y[n]*Y*k + f.z[n]*Z*k; };
    for(let i = 0; i < G.bound; i++){
      if(mode[i] !== 1) continue;
      at3(i, lx[i], ly[i], lz[i]); G.size[i] = s0[i]*k; G.alpha[i] = 0;
      if(WH.phase === 'break' && WH.bt >= WN.BREAK_S*order[i]){
        const c = speed*WN.CARRY, j = 0.12;
        free(i, f.x[0]*c + (r() - 0.5)*j, f.x[1]*c + (r() - 0.5)*j, f.x[2]*c + (r() - 0.5)*j, f.y[0]*WN.RISE, f.y[1]*WN.RISE, f.y[2]*WN.RISE, dustS(), 0.5, WN.GOLD);
        a0[i] = 0.3*lit; s0[i] = G.size[i];
      }
    }
    if(!G.still && WH.phase === 'run'){
      const len = 0.9*WN.SIZE*WH.size/base.pitch*base.filmH;   // (its length, in frames along the strip)
      // ocean waves: each row's puffs are born at its flukes at the height of a swell fixed to the strip, so as it swims on they lie along the swell
      WH.waves += WA.WAVE_RATE*WA.WAVES*dt;
      while(WH.waves >= 1){ WH.waves -= 1; const i = slot(); if(i < 0) break;
        const row = Math.floor(r()*WA.WAVES), ph = 2*Math.PI*(WH.head/(WA.WAVE_LEN*len) + row*0.06), top = row === WA.WAVES - 1;   // (the rows nearly in step: swells, one behind another)
        at3(i, -0.44 + 0.06*r(), WA.WAVE_Y + row*WA.WAVE_GAP + WA.WAVE_AMP*(0.7 + 0.3*row/(WA.WAVES - 1))*Math.sin(ph), (r() - 0.5)*0.03);
        const crest = 0.5 + 0.5*Math.sin(ph);
        G.gold[i] = top ? WA.AQUA*(1 - WA.FOAM*crest) : WA.AQUA - 0.25*row; a0[i] = WA.WAVE_LIGHT*lit*(top ? 0.75 + 0.35*crest : 0.8); s0[i] = (WA.WAVE_SIZE[0] + (WA.WAVE_SIZE[1] - WA.WAVE_SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        free(i, 0, 0, 0, 0, 0, 0, WA.WAVE_LIFE[0] + (WA.WAVE_LIFE[1] - WA.WAVE_LIFE[0])*r(), 0.3, WA.DEEP); }
      // bubbles, left behind it, rising slowly
      WH.wake += WA.BUBBLES*dt;
      while(WH.wake >= 1){ WH.wake -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.35 + 0.5*r(), 0.16 + 0.14*r(), (r() - 0.5)*0.04);
        G.gold[i] = WA.AQUA; a0[i] = 0.7*lit; s0[i] = (WA.BUBBLE_SIZE[0] + (WA.BUBBLE_SIZE[1] - WA.BUBBLE_SIZE[0])*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const up = WA.BUBBLE_RISE[0] + (WA.BUBBLE_RISE[1] - WA.BUBBLE_RISE[0])*r();
        free(i, 0, 0, 0, f.y[0]*up, f.y[1]*up, f.y[2]*up, WA.BUBBLE_LIFE[0] + (WA.BUBBLE_LIFE[1] - WA.BUBBLE_LIFE[0])*r(), 0.5, -0.6); }
      // its spout: a fan of mist from its blowhole, breathing slowly (never a burst)
      WH.spout += WA.SPOUT*(0.6 + 0.4*Math.sin(G.t*WA.SPOUT_BREATH))*dt;
      while(WH.spout >= 1){ WH.spout -= 1; const i = slot(); if(i < 0) break;
        at3(i, 0.29 + 0.02*(r() - 0.5), 0.34, (r() - 0.5)*0.03);
        G.gold[i] = WA.AQUA; a0[i] = 0.8*lit; s0[i] = (0.035 + 0.025*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const sx = (r() - 0.5)*0.22 - 0.04, up = WA.SPOUT_RISE[0] + (WA.SPOUT_RISE[1] - WA.SPOUT_RISE[0])*r();
        free(i, f.x[0]*sx, f.x[1]*sx, f.x[2]*sx, f.y[0]*up, f.y[1]*up, f.y[2]*up, WA.SPOUT_LIFE[0] + (WA.SPOUT_LIFE[1] - WA.SPOUT_LIFE[0])*r(), 0.2, -0.7); }
      // drops falling from its belly and fin
      WH.drips += WA.DRIPS*dt;
      while(WH.drips >= 1){ WH.drips -= 1; const i = slot(); if(i < 0) break;
        at3(i, -0.1 + 0.45*r(), 0.12 + 0.03*r(), 0);
        G.gold[i] = WA.AQUA; a0[i] = lit; s0[i] = (0.045 + 0.02*r())*k; G.size[i] = s0[i]; G.alpha[i] = 0;
        const dn = -0.13 - 0.06*r();
        free(i, 0, 0, 0, f.y[0]*dn, f.y[1]*dn, f.y[2]*dn, 1.4 + 0.5*r(), 0.3, -0.8); }
    }
    G.quads = 0;
    const P = G.whale; P.on = true;
    for(let c = 0; c < 3; c++){ P.o[c] = f.o[c]; P.x[c] = f.x[c]; P.y[c] = f.y[c]; }
    P.k = k; P.a = lit*WN.BODY*(G.still || WH.phase === 'run' ? 1 : 1 - sstep(0, WN.BREAK_S, WH.bt));
    // the ocean under her, for a moment
    P.run = (WH.head - WH.head0)*base.pitch;   // (how far she has swum along the strip: the ocean under her keeps its place on the strip, so it flows back past her)
    WH.age += dt; const SE = WN.SEA, s0_ = SE.AT, s1_ = s0_ + SE.IN + SE.HOLD;
    P.sea = G.show*sstep(s0_, s0_ + SE.IN, WH.age)*(1 - sstep(s1_, s1_ + SE.OUT, WH.age))*(G.still || WH.phase === 'run' ? 1 : 1 - sstep(0, WN.BREAK_S, WH.bt));
  }
  // -- dust: every puff that has been let go
  function dust(dt){
    const drag = Math.exp(-dt/N.DRAG_S); let live = 0;
    for(let i = 0; i < POOL; i++){
      if(mode[i] === 1){ live++; continue; }
      if(mode[i] !== 2) continue;
      age[i] += dt; const x = age[i]/life[i];
      if(x >= 1){ mode[i] = 0; G.alpha[i] = 0; G.size[i] = 0; continue; }
      live++;
      vx[i] *= drag; vy[i] *= drag; vz[i] *= drag;
      G.pos[i*3] += (vx[i] + dx[i])*dt; G.pos[i*3 + 1] += (vy[i] + dy[i])*dt; G.pos[i*3 + 2] += (vz[i] + dz[i])*dt;
      G.alpha[i] = a0[i]*(fin[i] ? sstep(0, fin[i], age[i]) : 1)*(1 - sstep(0, 1, x));
      G.size[i] = s0[i]*(1 + N.DUST_GROW*x);
      G.gold[i] = g0[i] + (g1[i] - g0[i])*sstep(0, 0.35, x);
    }
    G.live = live;
  }
  function start(kind, o){
    o = o || {}; clear();
    const c = o.c === undefined ? base.n/2 : o.c, view = { c: c, left: o.left === undefined ? c - 3 : o.left, right: o.right === undefined ? c + 3 : o.right };
    if(view.right - view.left < 2){ view.left = c - 2; view.right = c + 2; }
    G.kind = kind === 'boat' || kind === 'rider' || kind === 'whale' ? kind : 'train'; G.still = !!o.reduce; G.phase = 'run'; G.t = 0; G.bt = 0; G.show = 0; G.active = true; G.events++; G.c = c;
    begin(view, G.still ? N.STILL.SHARE : 1);
    step(0, c);
    return G;
  }
  function step(dt, c, bass){
    if(!G.active) return G;
    dt = Math.max(0, Math.min(0.1, dt || 0)); G.t += dt; G.bass = bass || 0;
    if(c !== undefined && c < G.c - N.LEFT){ clear(); G.active = false; return G; }   // the eye has gone back to the strip's beginning (a cut, in the dark): the ghost is left far behind, out of view, and is over
    let along = c === undefined || G.still ? 0 : c - G.c; if(c !== undefined) G.c = c;
    if(!(along > 0 && along < 0.1)) along = 0;               // how far the eye has gone along the strip since (not its leap back to the strip's beginning; and a ghost never goes back)
    if(G.kind === 'rider') rider(dt, along); else if(G.kind === 'boat') boat(dt, along); else if(G.kind === 'whale') whale(dt, along); else train(dt, along);
    if(!G.active) return G;
    dust(dt);
    if(!G.still && G.live === 0 && (!TR.on || TR.phase === 'break') && (!RD.on || (RD.phase === 'break' && RD.bt >= RN.BREAK_S)) && (!BT.on || (BT.phase === 'break' && BT.bt >= BN.BREAK_S)) && (!WH.on || (WH.phase === 'break' && WH.bt >= WN.BREAK_S))){ clear(); G.active = false; }
    return G;
  }
  return Object.assign(G, { start: start, step: step, beat: beat, frameAt: frameAt, reveal: reveal, partOf: i => part[i] });
}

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
const GL = v => v.toFixed(5);                 // a number, as the shader reads one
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
// dust), added to what is behind them. And its lines: pictures from the sheet.
const GHOST_VS = [
  'attribute float aSize; attribute float aAlpha; attribute float aGold;',
  'uniform float uScale, uMax; varying float vA; varying float vGold;',
  'void main(){',
  '  vA = aAlpha; vGold = aGold;',
  '  vec4 mv = modelViewMatrix*vec4(position, 1.0);',
  '  gl_PointSize = min(uMax, aSize*uScale/max(0.5, -mv.z));',
  '  gl_Position = aAlpha > 0.0005 ? projectionMatrix*mv : vec4(2.0, 2.0, 2.0, 1.0);',   // (a puff that is gone is not drawn at all)
  '}'].join('\n');
const GHOST_FS = [
  'precision mediump float; uniform float uOpacity; varying float vA; varying float vGold;',
  'void main(){',
  '  float a = 1.0 - smoothstep(0.0, 1.0, length(gl_PointCoord - 0.5)*2.0);',
  '  vec3 c = vGold > 3.4 ? (vGold < 4.5 ? mix(vec3(1.0, 0.5, 0.85), vec3(0.64, 0.45, 1.0), clamp(vGold - 3.5, 0.0, 1.0)) : vGold < 5.5 ? mix(vec3(0.64, 0.45, 1.0), vec3(0.3, 0.6, 1.0), vGold - 4.5) : mix(vec3(0.3, 0.6, 1.0), vec3(0.3, 0.95, 0.82), min(1.0, vGold - 5.5))) : vGold < 0.0 ? (vGold > -1.0 ? mix(vec3(0.62, 0.95, 1.0), vec3(0.22, 0.5, 1.0), -vGold) : mix(vec3(0.22, 0.5, 1.0), vec3(0.36, 0.3, 0.9), min(1.0, -vGold - 1.0))) : vGold <= 1.0 ? mix(vec3(0.95, 0.93, 0.86), vec3(1.0, 0.76, 0.36), vGold) : vGold <= 2.0 ? mix(vec3(1.0, 0.76, 0.36), vec3(1.0, 0.3, 0.2), vGold - 1.0) : mix(vec3(1.0, 0.3, 0.2), vec3(0.62, 0.1, 0.3), min(1.0, vGold - 2.0));',   // (past gold: fire, burning to red and on into rose smoke; below 0: water, aqua to deep sea blue; from 3.5: the star train's colours, rose, violet, blue, teal)
  '  gl_FragColor = vec4(c*(a*vA*uOpacity), 1.0);',
  '}'].join('\n');
const GHOST_LIVE_VS = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
// Its light is added, and what is behind it is dimmed a little wherever it is
// painted: so over the Nebula's bright clouds it keeps its colours and its shape,
// and still lets them through. (Over the dark sky the dimming shows nothing.)
const GHOST_LIVE_FS = 'precision mediump float; uniform sampler2D tMap; uniform float uOpacity, uDim; varying vec2 vUv;\nvoid main(){ vec4 t = texture2D(tMap, vUv); gl_FragColor = vec4(t.rgb*(t.a*uOpacity), smoothstep(0.0, 0.14, t.a)*min(1.0, uOpacity*1.3)*uDim); }';
// The sea under the grandmother orca, for a moment: real water seen from the side, on the curve of a little planet. Three swells, the
// far ones darker and slower, each rolling with two or three long waves; foam breaking softly along the near crests, glints on the
// water, a haze of light above it; the water lifts a little under her and ripples in her wake. It all keeps its place on the strip
// and flows back past her as she swims (uRun, in her lengths). vUv: across her box, and up it; uBox: the box, in her lengths.
const SEA_FS = ['precision mediump float; uniform float uT, uRun, uO, uDim, uNeb, uK, uSong, uV0; uniform vec4 uBox, uWBox; uniform vec3 uMoon; uniform vec2 uScr; uniform sampler2D tNeb, tWhale; varying vec2 vUv;',
  'vec3 sky(vec2 p){ p = clamp(p, 0.0, 1.0); return uNeb > 0.5 ? texture2D(tNeb, p).rgb*1.5 : mix(vec3(0.5, 0.12, 0.42), vec3(0.16, 0.08, 0.42), p.y); }',   // (the Nebula's picture, where it is on the screen; else a soft violet space)
  'float hsh(float n){ return fract(sin(n)*43758.5453); }',
  'float vn(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f); return mix(hsh(i), hsh(i + 1.0), f); }',
  'float swell(float x, float t, float k){',   // (one swell's height at x: its long waves, rolling slowly)
  '  return 0.034*sin(x*2.3*k + t*0.55 + k*1.7) + 0.022*sin(x*4.1*k - t*0.42 + k*4.1) + 0.011*sin(x*7.7*k + t*0.9 + k*2.3); }',
  'void main(){',
  '  float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y);',
  '  float base = 0.0 - 0.085*X*X;',   // (the curve of the planet)
  '  float lift = 0.022*exp(-pow((X - 0.08)/0.32, 2.0)), wake = X < -0.25 ? 0.009*sin(X*38.0 + uT*2.2)*exp((X + 0.25)*2.2) : 0.0;',
  '  vec2 sc = gl_FragCoord.xy/uScr; vec3 col = vec3(0.0); float a = 0.0;',
  '  for(int i = 0; i < 3; i++){ float fi = float(i), x = X + uRun*(0.55 + 0.22*fi);',
  '    float s = base + 0.06*(2.0 - fi) + swell(x, uT, 1.0 + 0.23*fi)*(0.6 + 0.2*fi)*(1.0 + 0.5*uSong) + (fi > 1.5 ? lift + wake : 0.0);',   // (the swells breathe with the song: taller in its louder parts)   // (the far swells higher, as the sea looks from a little above it)
  '    float d = s - Y;',   // (how deep this point is under this swell)
  '    if(d > 0.0){ vec3 deep = mix(vec3(0.06, 0.1, 0.38), vec3(0.04, 0.2, 0.52), fi*0.5), top = mix(vec3(0.2, 0.36, 0.8), vec3(0.3, 0.85, 0.98), fi*0.5);',
  '      vec3 c = mix(top, deep, smoothstep(0.0, 0.45, d));',
  '      float crest = (swell(x, uT, 1.0 + 0.23*fi) + 0.04)/0.13;',   // (higher on its crests)
  '      float foam = smoothstep(0.03, 0.0, d)*smoothstep(0.35, 0.8, crest)*smoothstep(0.3, 0.7, vn(x*26.0 - uT*0.6 + fi*7.0))*(0.5 + 0.45*fi);',
  '      float edge = smoothstep(0.012, 0.0, d)*(0.35 + 0.3*fi);',
  '      float gl = 0.0; if(fi > 1.5){ float gx = floor(x*30.0), gy = floor(d*30.0); float r = hsh(gx*7.1 + gy*13.7); vec2 f = vec2(fract(x*30.0), fract(d*30.0)) - 0.5;',
  '        gl = step(0.93, r)*smoothstep(0.22, 0.0, length(f))*(0.5 + 0.5*sin(uT*0.8 + r*40.0))*smoothstep(0.35, 0.03, d); }',   // (glints, twinkling slowly)
  '      float up = smoothstep(0.16, 0.0, d)*(0.35 + 0.2*fi);',   // (its upper part mirrors the space above it, as water mirrors the sky)
  '      c = mix(c, sky(vec2(sc.x, sc.y + 2.0*d*uK))*0.85 + vec3(0.05, 0.18, 0.3), up);',
  '      float low = smoothstep(0.12, 0.7, d);',   // (and deep down it becomes the space itself: the Nebula, and stars)
  '      vec2 sg = vec2(x, Y)*vec2(26.0, 26.0); float sr = hsh(floor(sg.x)*7.3 + floor(sg.y)*19.1); vec2 sf = fract(sg) - 0.5;',
  '      float st = step(0.9, sr)*smoothstep(0.16, 0.0, length(sf))*(0.6 + 0.4*sin(uT*0.6 + sr*30.0));',
  '      c = mix(c, sky(sc)*0.9 + vec3(0.03, 0.02, 0.08), low*0.85) + vec3(1.0, 0.9, 0.97)*st*low;',
  '      if(fi > 1.5){ float wx = X + 0.014*sin(Y*48.0 + uT*1.2) + 0.008*sin(Y*90.0 - uT*0.9), wy = 2.0*s - Y;',   // (her reflection in the near water, wavering)
  '        vec2 wu = vec2((wx - uWBox.x)/(uWBox.y - uWBox.x), uV0 + (wy - uWBox.z)/(uWBox.w - uWBox.z)*(1.0 - uV0));',
  '        if(wu.x > 0.0 && wu.x < 1.0 && wu.y > uV0 && wu.y < 1.0){ vec4 wt = texture2D(tWhale, wu); c = mix(c, c*0.55 + wt.rgb*1.1, wt.a*0.85*smoothstep(0.55, 0.02, d)*(0.8 + 0.2*sin(Y*70.0 + uT*1.5))); }',
  '        if(uMoon.z > 0.0 && uMoon.y > sc.y){ float w = 0.02 + 0.12*(uMoon.y - sc.y), pth = exp(-pow((sc.x - uMoon.x)/w, 2.0))*smoothstep(0.6, 0.0, d);',   // (the moon lays a path of light on the water)
  '          vec2 g = vec2(x*30.0, d*46.0 + 0.6*sin(x*9.0 + uT*0.8)), gi = floor(g); float r = hsh(gi.x*3.7 + gi.y*11.3); vec2 f = fract(g) - 0.5 - (vec2(hsh(r*91.0), hsh(r*57.0)) - 0.5)*0.6;',   // (glitter scattered on the moving water, never a grid)
  '          float sp = step(0.55, r)*smoothstep(0.2, 0.0, length(f*vec2(0.6, 1.4)))*(0.5 + 0.5*sin(uT*0.9 + r*50.0));',
  '          c += vec3(0.92, 0.88, 1.0)*pth*(0.3 + 1.4*sp)*uMoon.z; } }',
  '      c += vec3(0.75, 0.95, 1.0)*(edge + foam) + vec3(1.0)*gl;',
  '      float al = mix(0.62, 0.88, fi*0.5);',
  '      col = mix(col, c, al); a = mix(a, 1.0, al); }',
  '    else if(fi < 0.5){ float h = smoothstep(0.09, 0.0, -d); col += vec3(0.3, 0.8, 1.0)*h*0.35; a = max(a, h*0.25); } }',   // (a haze of light just above the far water)
  '  float fade = smoothstep(0.0, 0.18, vUv.x)*smoothstep(1.0, 0.8, vUv.x)*smoothstep(0.0, 0.35, vUv.y);',
  '  a *= fade; col *= fade;',
  '  gl_FragColor = vec4(col*uO, a*min(1.0, uO*1.3)*uDim); }'].join('\n');
// The flame horse's road: for a moment the tape under it is red nebula and embers, held to the strip (so it flows back under it as it runs):
// her clouds recoloured crimson and its own slow clouds, a glowing top it runs on, a heat haze over it, stars, embers rising slowly, and its
// hoofprints, glowing where it has been and cooling behind it. (X, Y: its own units, its hooves at 0)
const ROAD_FS = ['precision mediump float; uniform float uT, uRun, uO, uDim, uNeb; uniform vec4 uBox; uniform vec2 uScr; uniform sampler2D tNeb; varying vec2 vUv;',
  'float hsh(float n){ return fract(sin(n)*43758.5453); }',
  'float vn(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f); return mix(hsh(i), hsh(i + 1.0), f); }',
  'float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); float n = i.x + i.y*57.0; return mix(mix(hsh(n), hsh(n + 1.0), f.x), mix(hsh(n + 57.0), hsh(n + 58.0), f.x), f.y); }',
  'void main(){',
  '  float X = mix(uBox.x, uBox.y, vUv.x), Y = mix(uBox.z, uBox.w, vUv.y), x = X + uRun;',   // (x: where on the strip)
  '  float top = -0.04 + 0.012*sin(x*3.1 + uT*0.4) + 0.008*sin(x*7.3 - uT*0.3), d = top - Y;',
  '  vec2 sc = gl_FragCoord.xy/uScr; vec3 col; float a;',
  '  if(d < 0.0){ float h = smoothstep(0.22, 0.0, -d)*(0.7 + 0.3*vn(x*5.0 - uT*0.5)); col = vec3(1.0, 0.3, 0.1)*h*0.4; a = h*0.22; }',   // (a heat haze just over it)
  '  else {',
  '    vec3 n = uNeb > 0.5 ? texture2D(tNeb, sc).rgb : vec3(0.2); float l = clamp(dot(n, vec3(0.45, 0.3, 0.45))*2.1, 0.0, 1.0);',
  '    vec2 cp = vec2(x*0.45, Y*0.75); cp.x += 0.6*vn2(cp*1.7 + 3.0) + uT*0.01;',   // (its own slow clouds, swirled)
  '    float q = vn2(cp)*0.62 + vn2(cp*2.3 + 7.0)*0.38;',
  '    float m = clamp(0.4*l + 1.6*(q - 0.26), 0.0, 1.0)*(1.0 - 0.35*smoothstep(0.6, 2.2, d));',   // (deeper down, more open space)
  '    vec3 c = mix(vec3(0.025, 0.0, 0.012), vec3(0.6, 0.02, 0.08), smoothstep(0.12, 0.62, m));',   // (space → crimson...)
  '    c = mix(c, vec3(1.0, 0.3, 0.12), smoothstep(0.6, 0.95, m)*0.65);',   // (...→ flame where they are brightest)
  '    c += vec3(0.5, 0.04, 0.1)*smoothstep(0.6, 0.0, d)*0.35;',   // (warmer near its top)
  '    c += vec3(1.0, 0.5, 0.22)*smoothstep(0.025, 0.0, d) + vec3(1.0, 0.18, 0.08)*smoothstep(0.25, 0.0, d)*0.35;',   // (its glowing top)
  '    vec2 sg = vec2(x, Y)*22.0; float sr = hsh(floor(sg.x)*7.3 + floor(sg.y)*19.1); vec2 sf = fract(sg) - 0.5;',
  '    c += mix(vec3(1.0, 0.8, 0.5), vec3(1.0, 0.9, 0.9), step(0.95, sr))*step(0.9, sr)*smoothstep(0.16, 0.0, length(sf))*(0.55 + 0.45*sin(uT*0.6 + sr*30.0))*smoothstep(0.1, 0.4, d);',   // (stars)
  '    vec2 eg = vec2(x*9.0, (Y + uT*0.07)*9.0); float er = hsh(floor(eg.x)*3.7 + floor(eg.y)*11.3); vec2 ef = fract(eg) - 0.5 - (vec2(hsh(er*91.0), hsh(er*57.0)) - 0.5)*0.6;',
  '    c += vec3(1.0, 0.42, 0.15)*step(0.86, er)*smoothstep(0.12, 0.0, length(ef))*(0.5 + 0.5*sin(uT*0.7 + er*40.0))*smoothstep(0.05, 0.3, d)*smoothstep(1.6, 0.6, d);',   // (embers rising slowly)
  '    float cell = floor(x/0.75), fx = (fract(x/0.75) - 0.5)*0.75 + 0.1*(hsh(cell*5.3) - 0.5), r = hsh(cell*3.1);',   // (its hoofprints: where it has been, cooling behind it)
  '    float pr = step(0.2, r)*smoothstep(1.0, 0.0, length(vec2(fx/0.2, (d - 0.05)/0.055)))*smoothstep(0.45, 0.1, X)*exp(min(0.0, X - 0.1)*0.55);',
  '    c += vec3(1.0, 0.6, 0.25)*pr*2.0 + vec3(1.0, 0.25, 0.1)*smoothstep(2.5, 0.0, length(vec2(fx/0.2, (d - 0.05)/0.055)))*step(0.2, r)*smoothstep(0.45, 0.1, X)*exp(min(0.0, X - 0.1)*0.55)*0.3;',
  '    col = c; a = 0.9*smoothstep(2.4, 1.5, d); }',
  '  float fade = smoothstep(0.0, 0.2, vUv.x)*smoothstep(1.0, 0.8, vUv.x);',
  '  a *= fade; col *= fade;',
  '  gl_FragColor = vec4(col*uO, a*min(1.0, uO*1.3)*uDim); }'].join('\n');
const GHOST_LINE_VS = 'attribute float aAlpha; varying vec2 vUv; varying float vA;\nvoid main(){ vUv = uv; vA = aAlpha; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
const GHOST_LINE_FS = 'precision mediump float; uniform sampler2D tSheet; uniform float uOpacity; varying vec2 vUv; varying float vA;\nvoid main(){ gl_FragColor = vec4(texture2D(tSheet, vUv).rgb*(vA*uOpacity), 1.0); }';
// The sheet of the ghosts' pictures, painted once, in their own colours on black
// (they are added to what is behind them). Its places are GHOST_CELL's: the
// rails in sharp pale gold and the lamp's soft beam; the engine and a car in
// moonlight blue, a soft glowing edge round a thin mist (never glass: no shine,
// no solid panel); a spoked wheel; a puff of smoke; a warm window.
const GHOST_INK = 'rgb(255,242,209)';
const GHOST_INKS = { moon: '214,230,255', shade: '150,172,232', violet: '188,156,255', warm: '255,214,150', gold: '255,190,90', lamp: '255,196,110',
                     water: '120,205,255', waterDeep: '70,120,255', aqua: '170,245,255', emberEdge: '255,104,72', emberFar: '190,60,80', ember: '230,44,70', flame: '255,110,60', flameHot: '255,220,140' };   // (the flame horse's)
function ghostSheet(doc){
  const c = doc.createElement('canvas'); c.width = GHOST_SHEET[0]; c.height = GHOST_SHEET[1];
  const g = c.getContext('2d'), S = GHOST_SHEET[0]/4, z = S/256, TAU2 = Math.PI*2, R_ = GHOST_TRAIN, P = S/R_.SPAN;
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // (w and blur in the sheet's own pixels, whatever the drawing's scale)
  const line = (w, blur, draw, col, a) => { const sc = g.getTransform ? Math.abs(g.getTransform().a) || 1 : 1; g.save(); g.strokeStyle = col || GHOST_INK; g.lineWidth = w*z/sc; g.globalAlpha = a === undefined ? 1 : a;
    g.save(); g.globalAlpha *= 0.6; g.shadowColor = col || GHOST_INK; g.shadowBlur = blur*z; g.beginPath(); draw(); g.stroke(); g.restore(); g.beginPath(); draw(); g.stroke(); g.restore(); };   // its glow, then the line itself
  const cell = (k, draw) => { const x = (k % 4)*S, y = Math.floor(k/4)*S; g.save(); g.beginPath(); g.rect(x, y, S, S); g.clip(); g.translate(x, y); draw(); g.restore(); };
  cell(GHOST_CELL.rail, () => line(6, 10, () => { g.moveTo(-8*z, S/2); g.lineTo(S + 8*z, S/2); }));
  // its lamp's beam: a soft cone of pale gold ahead of it, brightest at the lamp
  cell(GHOST_CELL.beam, () => { g.translate(0, S/2); g.scale(P, -P);
    for(let i = 0; i < 12; i++){ const half = 0.012 + 0.2*(1 - i/12), len = 0.55 + 0.4*(1 - i/12), gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,236,190,0.085)'); gr.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0.008); g.lineTo(len, half); g.lineTo(len, -half); g.lineTo(0, -0.008); g.closePath(); g.fill(); } });
  // the engine and a car
  const INK = '255,208,128', rnd = rng(7);   // (its ghost glass: gold)
  const body = (name, shapes, lines) => cell(GHOST_CELL[name], () => {
    const own = doc.createElement('canvas'); own.width = own.height = S; const q = own.getContext('2d');
    const b = GHOST_BOX[name], X = x => (x - b[0])/(b[1] - b[0])*S, Y = y => S - (y - b[2])/(b[3] - b[2])*S;
    const trace = pts => { q.beginPath(); pts.forEach((pt, i) => i ? q.lineTo(X(pt[0]), Y(pt[1])) : q.moveTo(X(pt[0]), Y(pt[1]))); q.closePath(); };
    q.lineJoin = q.lineCap = 'round';
    for(const pts of shapes){ q.save(); trace(pts); q.clip();
      q.fillStyle = 'rgba(200,135,40,0.11)'; q.fillRect(0, 0, S, S);
      for(let i = 0; i < 70; i++){ const x = rnd()*S, y = rnd()*S, rad = 18 + rnd()*55, gr = q.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(' + INK + ',0.06)'); gr.addColorStop(1, 'rgba(' + INK + ',0)'); q.fillStyle = gr; q.fillRect(x - rad, y - rad, 2*rad, 2*rad); }
      trace(pts); q.strokeStyle = 'rgba(' + INK + ',0.17)'; q.lineWidth = 26; q.shadowColor = 'rgb(' + INK + ')'; q.shadowBlur = 24; q.stroke(); q.restore(); }   // (light gathers just inside the edge)
    for(const pts of shapes){ q.save(); trace(pts); q.strokeStyle = 'rgba(' + INK + ',0.66)'; q.lineWidth = 4.5; q.shadowColor = 'rgb(255,186,80)'; q.shadowBlur = 16; q.stroke(); q.stroke(); q.restore(); }
    for(const l of lines){ q.save(); q.beginPath(); q.moveTo(X(l[0]), Y(l[1])); q.lineTo(X(l[2]), Y(l[3])); q.strokeStyle = 'rgba(' + INK + ',0.42)'; q.lineWidth = 4; q.shadowColor = 'rgb(' + INK + ')'; q.shadowBlur = 8; q.stroke(); q.restore(); }
    // the edge is broken here and there, more toward its foot: mist, not a pane
    q.globalCompositeOperation = 'destination-out';
    for(let i = 0; i < 90; i++){ const x = rnd()*S, y = S*Math.sqrt(rnd()), rad = 14 + rnd()*34, gr = q.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - rad, y - rad, 2*rad, 2*rad); }
    g.drawImage(own, 0, 0, S, S);
  });
  const dome = (cx, y, rad, n) => Array.from({ length: n + 1 }, (_, i) => [cx - rad*Math.cos(i*Math.PI/n), y + rad*1.15*Math.sin(i*Math.PI/n)]);
  body('engine', [
    [[-0.44, 0.16], [-0.44, 0.47], [-0.13, 0.47], [-0.13, 0.16]],                                         // its cab
    [[-0.49, 0.47], [-0.45, 0.515], [-0.29, 0.54], [-0.12, 0.515], [-0.08, 0.47]],                        // ...and roof
    [[-0.13, 0.19], [-0.13, 0.385], [0.40, 0.385], [0.445, 0.36], [0.47, 0.29], [0.445, 0.21], [0.40, 0.19]],   // boiler and round nose
    [[0.285, 0.385], [0.29, 0.49], [0.248, 0.575], [0.268, 0.6], [0.368, 0.6], [0.388, 0.575], [0.346, 0.49], [0.35, 0.385]],   // chimney
    dome(0.09, 0.385, 0.062, 10), dome(-0.045, 0.385, 0.033, 8),
    [[0.44, 0.165], [0.61, 0.025], [0.44, 0.025]],                                                        // cowcatcher
  ], [[0.02, 0.19, 0.02, 0.385], [0.2, 0.19, 0.2, 0.385], [0.4, 0.19, 0.4, 0.385], [-0.47, 0.158, 0.48, 0.158], [0.48, 0.16, 0.5, 0.035], [0.53, 0.1, 0.535, 0.035]]);
  body('coach', [
    [[-0.36, 0.13], [-0.36, 0.385], [0.36, 0.385], [0.36, 0.13]],
    [[-0.385, 0.385], [-0.34, 0.43], [-0.18, 0.455], [0.18, 0.455], [0.34, 0.43], [0.385, 0.385]],
    [[-0.2, 0.455], [-0.18, 0.49], [0.18, 0.49], [0.2, 0.455]],
  ], [[-0.36, 0.2, 0.36, 0.2], [-0.44, 0.15, -0.36, 0.15], [0.36, 0.15, 0.44, 0.15], [-0.3, 0.11, 0.3, 0.11]]);
  cell(GHOST_CELL.wheel, () => { const m = S/2, R = S/2*R_.ring;
    g.fillStyle = 'rgba(120,145,210,0.12)'; g.beginPath(); g.arc(m, m, R, 0, TAU2); g.fill();
    const st = (w, a, draw) => { g.save(); g.strokeStyle = 'rgba(' + INK + ',' + a + ')'; g.lineWidth = w; g.shadowColor = 'rgb(' + INK + ')'; g.shadowBlur = 18; g.beginPath(); draw(); g.stroke(); g.restore(); };
    st(34, 0.9, () => g.arc(m, m, R - 8, 0, TAU2));                         // the tyre
    st(9, 0.55, () => g.arc(m, m, R - 46, 0, TAU2));                        // the rim inside it
    st(20, 0.78, () => { for(let k = 0; k < 6; k++){ const a = k*TAU2/6; g.moveTo(m + Math.cos(a)*34, m + Math.sin(a)*34); g.lineTo(m + Math.cos(a)*(R - 46), m + Math.sin(a)*(R - 46)); } });
    g.fillStyle = 'rgba(' + INK + ',0.85)'; g.beginPath(); g.arc(m, m, 40, 0, TAU2); g.fill();   // the hub
    g.fillStyle = 'rgba(' + INK + ',0.5)'; g.beginPath(); g.arc(m, m, R - 46, 0.55, 2.6); g.closePath(); g.fill(); });   // its counterweight
  cell(GHOST_CELL.puff, () => ghostPuff(g, S/2, S/2, S/2));
  cell(GHOST_CELL.window, () => { g.shadowColor = 'rgb(255,190,90)'; g.shadowBlur = 90; g.fillStyle = 'rgba(255,200,110,0.95)';
    const x = S*0.22, y = S*0.2, w = S*0.56, h = S*0.6, rad = S*0.2;
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + rad); g.arcTo(x, y, x + rad, y, rad); g.arcTo(x + w, y, x + w, y + rad, rad); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.fill();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(60,35,20,0.75)'; g.lineWidth = 16; g.beginPath(); g.moveTo(S/2, y); g.lineTo(S/2, y + h); g.moveTo(x, S*0.52); g.lineTo(x + w, S*0.52); g.stroke(); });
  return c;
}
// A lumpy puff of smoke about (x, y), R to its edge: round blobs, and a faint curl.
function ghostPuff(g, x, y, R){
  const q = rng(31), INK = GHOST_INKS.moon;
  const blob = (bx, by, rad, a) => { const gr = g.createRadialGradient(bx, by, 0, bx, by, rad); gr.addColorStop(0, 'rgba(' + INK + ',' + a + ')'); gr.addColorStop(0.6, 'rgba(' + INK + ',' + a*0.55 + ')'); gr.addColorStop(1, 'rgba(' + INK + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, rad, 0, Math.PI*2); g.fill(); };
  blob(x, y, R*0.6, 0.42);
  for(let i = 0; i < 9; i++){ const a = i*Math.PI*2/9 + q(), d = R*(0.34 + 0.12*q()); blob(x + Math.cos(a)*d, y + Math.sin(a)*d, R*(0.28 + 0.14*q()), 0.4); }
  g.save(); g.strokeStyle = 'rgba(' + INK + ',0.09)'; g.lineWidth = R/16; g.shadowColor = 'rgb(' + INK + ')'; g.shadowBlur = R/18; g.beginPath();
  for(let i = 0; i <= 60; i++){ const t = i/60, a = t*7.5, d = R*(0.06 + 0.44*t); i ? g.lineTo(x + Math.cos(a)*d, y + Math.sin(a)*d) : g.moveTo(x + Math.cos(a)*d, y + Math.sin(a)*d); } g.stroke(); g.restore();
}

// ---- The painted ghosts (they need a browser): the sentinel and the sailboat -------
// One picture, painted again as they move. Each thing is painted in parts, each
// part a soft glowing edge round a thin mist, in its own colour; a part laid
// over another first cuts a dark gap into it, so the parts read apart.
const LIVE_PX = 448;                                      // the picture's side: about as sharp as a phone shows it
const RIDER_BOX = [-1.55, 1.5, -0.05, 2.05];             // what of his own space his picture covers: x0, x1, y0, y1
const BOAT_BOX = [-0.5, 0.5, -0.22, 0.78];                // ...and the sailboat's square, from its middle and up from its waterline
const WHALE_BOX = [-0.5, 0.5, -0.1, 0.5];                // ...and the whale's: its length across, from its middle; up from just under its belly (the picture's top part)
function ghostPainter(doc){
  const make = () => { const c = doc.createElement('canvas'); c.width = c.height = LIVE_PX; return c; };
  const TAU2 = Math.PI*2, INK = GHOST_INKS;
  const mist = make(), puff = doc.createElement('canvas'); puff.width = puff.height = 128;
  ghostPuff(puff.getContext('2d'), 64, 64, 64);
  { const m = mist.getContext('2d'), q = rng(19); for(let i = 0; i < 130; i++){ const x = q()*LIVE_PX, y = q()*LIVE_PX, rad = 14 + q()*44, gr = m.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(235,240,255,0.13)'); gr.addColorStop(1, 'rgba(235,240,255,0)'); m.fillStyle = gr; m.fillRect(x - rad, y - rad, 2*rad, 2*rad); } }
  const col = (ink, a) => 'rgba(' + ink + ',' + a + ')';
  // one part: shape(ctx) adds its outline to the path. o: { rim, fill, gap, w, limbs (made of limbs that overlap: no inner glow, which would trace each) }
  // (it is painted straight onto the picture, with no layer of its own: on a phone the picture is painted as it moves)
  function part(g, shape, ink, o){
    o = o || {};
    g.lineJoin = g.lineCap = 'round';
    g.beginPath(); shape(g);
    if(o.gap){ g.globalCompositeOperation = 'destination-out'; g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = o.gap; g.stroke(); g.fill(); g.globalCompositeOperation = 'source-over'; }
    g.strokeStyle = col(ink, 0.15); g.lineWidth = 16; g.stroke();                       // a soft glow round it...
    g.strokeStyle = col(ink, o.rim === undefined ? 0.7 : o.rim); g.lineWidth = o.w || 5; g.stroke();   // ...and its edge
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';   // (only the outer half of each: the limbs inside one another leave no lines)
    g.fillStyle = col(ink, o.fill === undefined ? 0.13 : o.fill); g.fill();
    if(!o.limbs){ g.save(); g.clip(); g.strokeStyle = col(ink, 0.17); g.lineWidth = 20; g.stroke(); g.restore(); }   // light gathers just inside its edge
  }
  // the mist in them all, laid once over what has been painted
  const misted = (g, h) => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.drawImage(mist, 0, 0, LIVE_PX, h, 0, 0, LIVE_PX, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  // a limb that tapers from one round end to the other
  function capsule(c, x0, y0, r0, x1, y1, r1){
    const d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), b = d > Math.abs(r0 - r1) ? Math.acos((r0 - r1)/d) : 0.01;
    c.moveTo(x0 + r0*Math.cos(a + b), y0 + r0*Math.sin(a + b)); c.arc(x0, y0, r0, a + b, a - b + TAU2); c.arc(x1, y1, r1, a - b, a + b); c.closePath();
  }
  const dot = (g, x, y, rad, ink, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col(ink, a)); gr.addColorStop(1, col(ink, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU2); g.fill(); };
  const line = (g, ink, a, w, draw) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col(ink, a*0.25); g.lineWidth = w*3.2; g.beginPath(); draw(g); g.stroke(); g.strokeStyle = col(ink, a); g.lineWidth = w; g.stroke(); g.restore(); };

  // a tongue of flame from (x0, y0) to its tip (x1, y1), w wide at its root, bending by b (pixels, across it): white-gold at its root, red, then gone
  function flame(g, x0, y0, x1, y1, w, b, a){
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, mx = (x0 + x1)/2 + nx*b, my = (y0 + y1)/2 + ny*b;
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, col(INK.flameHot, a)); gr.addColorStop(0.3, col(INK.flame, a*0.85)); gr.addColorStop(0.7, col(INK.ember, a*0.5)); gr.addColorStop(1, col(INK.ember, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 + nx*w, y0 + ny*w); g.quadraticCurveTo(mx + nx*w*0.7, my + ny*w*0.7, x1, y1); g.quadraticCurveTo(mx - nx*w*0.7, my - ny*w*0.7, x0 - nx*w, y0 - ny*w); g.closePath(); g.fill();
  }
  // a strand of fire along the points pts (pixels), w wide at its root and narrowing to nothing: ember at its root, flame along it, red to its tip
  function strand(g, pts, w, a){
    const n = pts.length - 1, L = [], R = [];
    for(let j = 0; j <= n; j++){ const p = pts[j], q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, ww = w*Math.pow(1 - j/n, 0.6)*(0.6 + 0.4*Math.sin(Math.PI*Math.min(1, 2.5*j/n)));
      L.push([p[0] - dy/d*ww, p[1] + dx/d*ww]); R.push([p[0] + dy/d*ww, p[1] - dx/d*ww]); }
    const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[n][0], pts[n][1]);
    gr.addColorStop(0, col(INK.emberEdge, a*0.5)); gr.addColorStop(0.3, col(INK.flame, a)); gr.addColorStop(0.65, col(INK.ember, a*0.75)); gr.addColorStop(1, col(INK.ember, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(L[0][0], L[0][1]); for(let j = 1; j <= n; j++) g.lineTo(L[j][0], L[j][1]); for(let j = n; j >= 0; j--) g.lineTo(R[j][0], R[j][1]); g.closePath(); g.fill();
  }
  // -- the flame horse: a shadow of a horse, an ember edge round its dark body; a mane of fire, a tail of fire streaming back
  // (the rest of its tail is left on the strip, as puffs: RIDER.FIRE), fire at its hooves, an ember for an eye. t: seconds
  // (its flames flicker slowly with it: under half a time a second)
  const NAME = {}; RIDER_BONES.forEach((b, i) => { NAME[b[0]] = i; });
  // (and its foal, of the same glass, running beside it, in front of it: smaller, its stride its own, its fire softer and its tail short)
  function rider(g, pose, t, gait){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX);
    const S0 = LIVE_PX/(RIDER_BOX[1] - RIDER_BOX[0]), FO = NOWLIGHT.GHOST.RIDER.FOAL, z = FO.SIZE;
    horse(g, pose, t, S0, RIDER_BOX[0], RIDER_BOX[3], 1);
    if(z > 0){   // (its gallop is painted once, FOAL_STEPS pictures of it, the first time each is needed, and then only laid on: a second horse painted every frame was too much for a phone)
      const n = FOAL_STEPS, i = gait === null || gait === undefined ? n : Math.floor((((t || 0)*FO.STRIDE + 0.4) % 1)*n) % n;
      if(!foalSteps) foalSteps = []; let c = foalSteps[i];
      if(!c){ c = foalSteps[i] = doc.createElement('canvas'); c.width = Math.ceil(LIVE_PX*z); c.height = Math.ceil((RIDER_BOX[3] - RIDER_BOX[2])*S0*z);
        horse(c.getContext('2d'), riderPose(i < n ? (i + 0.5)/n : null), 3.1 + i*0.37, S0*z, RIDER_BOX[0], RIDER_BOX[3], z); }
      g.drawImage(c, Math.round((FO.AT[0] + RIDER_BOX[0]*z - RIDER_BOX[0])*S0), Math.round((RIDER_BOX[3] - FO.AT[1] - RIDER_BOX[3]*z)*S0)); }
  }
  const FOAL_STEPS = 16; let foalSteps = null;
  function horse(g, pose, t, S, x0, y1, z){
    const X = x => (x - x0)*S, Y = y => (y1 - y)*S, big = z >= 1;
    const B = n => pose.bones[NAME[n]], ft = t || 0, fl = (k, hz) => 0.85 + 0.15*Math.sin(ft*hz + k*1.9);
    const limbs = names => c => { for(const n of names){ const b = B(n); capsule(c, X(b[0]), Y(b[1]), b[2]*S, X(b[3]), Y(b[4]), b[5]*S); } };
    const nk = B('neck'), hd = B('head'), tl = B('tail'), te = B('tailEnd'), rp = B('rump'), ch = B('chest');
    const nl = Math.hypot(nk[3] - nk[0], nk[4] - nk[1]), dx = (nk[3] - nk[0])/nl, dy = (nk[4] - nk[1])/nl, px = -dy, py = dx;   // along its neck, and across it (toward its crest)
    const at = (u, s) => [nk[0] + (nk[3] - nk[0])*u + px*s, nk[1] + (nk[4] - nk[1])*u + py*s];
    const wither = [at(0, 0.27)[0] - dx*0.2, at(0, 0.27)[1] - dy*0.2], poll = at(1, 0.07), throat = at(1, -0.09), breast = at(0, -0.21), crestC = at(0.45, 0.36), underC = at(0.6, -0.1);
    part(g, limbs(['farHindUp', 'farHindLow', 'farHindFoot', 'farForeUp', 'farForeLow', 'farForeFoot']), INK.emberFar, { rim: 0.45, fill: 0.08, limbs: true });
    // its tail of fire: a horse's tail, high from the dock, arching and falling back in long strands of flame that
    // fan a little and wave slowly, out to the picture's edge (behind its body; past it, the puffs carry it on)
    g.globalCompositeOperation = 'lighter';
    { const p0 = [tl[0] + 0.03, tl[1] - 0.02], c0 = [tl[3] + 0.06, tl[4] + 0.16], p1 = [te[3], te[4]], p2 = big ? [RIDER_BOX[0] + 0.03, tailDrop(te)] : [te[3] - 0.25, te[4] - 0.08];
      const along = s => { if(s < 0.7){ const u = s/0.7, v = 1 - u; return [v*v*p0[0] + 2*u*v*c0[0] + u*u*p1[0], v*v*p0[1] + 2*u*v*c0[1] + u*u*p1[1]]; }
        const u = (s - 0.7)/0.3; return [p1[0] + (p2[0] - p1[0])*u, p1[1] + (p2[1] - p1[1])*u]; };
      for(let k = 0; k < (big ? 9 : 5); k++){ const f = k/(big ? 8 : 4) - 0.5, a = (k % 3 === 1 ? 0.7 : 0.45)*fl(k, 1.6)*(big ? 1 : 0.7), w = (k % 3 === 1 ? 0.06 : 0.042)*S;
        const pts = []; for(let j = 0, J = big ? 18 : 10; j <= J; j++){ const sj = j/J, q = along(sj); pts.push([X(q[0]), Y(q[1] + f*0.22*sj + 0.05*sj*Math.sin(ft*1.3 - sj*4 + k*0.9))]); }
        strand(g, pts, w, a); } }
    g.globalCompositeOperation = 'source-over';
    // its body: the barrel, legs and head, the neck full and arched (from the withers along its crest to the poll, down its throat), its cheek.
    // It is red ghost glass, as the orca is glass: an intense red neon edge, and inside it a red glow (its edges drawn, then all inside
    // cleared and filled, so no line is left between limbs)
    const body = c => { limbs(['rump', 'chest', 'neck', 'head', 'ear', 'hindUp', 'hindLow', 'hindFoot', 'foreUp', 'foreLow', 'foreFoot'])(c);
      c.moveTo(X(wither[0]), Y(wither[1])); c.quadraticCurveTo(X(crestC[0]), Y(crestC[1]), X(poll[0]), Y(poll[1])); c.lineTo(X(throat[0]), Y(throat[1])); c.quadraticCurveTo(X(underC[0]), Y(underC[1]), X(breast[0]), Y(breast[1])); c.closePath();
      c.moveTo(X(hd[0] + 0.12), Y(hd[1] - 0.04)); c.arc(X(hd[0]), Y(hd[1] - 0.04), 0.12*S, 0, TAU2); c.closePath();
      capsule(c, X(hd[0] + 0.05), Y(hd[1] - 0.02), 0.085*S, X(hd[3]), Y(hd[4]), 0.062*S); };
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = big ? 9 : 6; g.beginPath(); body(g); g.stroke(); g.globalCompositeOperation = 'source-over';
    for(const [lw, a, ink] of [[16, 0.3, '255,40,64'], [5, 1, '255,105,105'], [2, 1, '255,232,220']]){ g.strokeStyle = col(ink, a); g.lineWidth = lw*(big ? 1 : 0.72); g.beginPath(); body(g); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); body(g); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(70,2,16,0.55)'; g.fill(); g.globalCompositeOperation = 'lighter'; { const lg = g.createLinearGradient(0, Y(1.35), 0, Y(0)); lg.addColorStop(0, 'rgba(255,64,84,0.55)'); lg.addColorStop(0.5, 'rgba(235,32,60,0.34)'); lg.addColorStop(1, 'rgba(200,20,50,0.12)'); g.fillStyle = lg; g.fill(); } g.globalCompositeOperation = 'source-over';   // (dark red glass, lit red within)
    line(g, INK.emberEdge, 0.3, 2.5, c => { c.moveTo(X(rp[0] - 0.08), Y(rp[1] + 0.17)); c.quadraticCurveTo(X(ch[0]), Y(ch[1] + 0.17), X(wither[0] - 0.02), Y(wither[1] - 0.02)); });   // embers along its back
    for(const n of ['hindLow', 'foreLow']){ const b = B(n); dot(g, X(b[0]), Y(b[1]), 0.07*S, INK.emberEdge, 0.22); }   // its knees and hocks
    // its mane of fire: a soft glow along its crest, and tongues of flame streaming back from it
    g.globalCompositeOperation = 'lighter';
    for(let k = 0; k < (big ? 5 : 3); k++){ const u = big ? 0.1 + 0.2*k : 0.2 + 0.3*k, p0 = at(u, 0.2 + 0.1*Math.sin(Math.PI*u)); dot(g, X(p0[0]), Y(p0[1]), 0.12*S, INK.flame, 0.16); }
    for(let k = 0, K = big ? 16 : 7; k < K; k++){ const u = 0.03 + 0.95*k/(K - 1), r0 = at(u, 0.15 + 0.1*Math.sin(Math.PI*u)), Ln = (0.22 + 0.2*Math.sin(Math.PI*(0.2 + 0.8*u)))*fl(k, 2.4)*(k % 2 ? 0.75 : 1);
      flame(g, X(r0[0]), Y(r0[1]), X(r0[0] - dx*Ln*1.2 + px*Ln*0.6), Y(r0[1] - dy*Ln*1.2 + py*Ln*0.6 + 0.05), 0.03*S, Math.sin(ft*1.7 + k*1.3)*12*z, big ? 0.5 : 0.4); }
    // fire at its hooves, trailing back
    // (each hoof wrapped in flames licking up and back from it, a glow beneath it, brighter as it nears the strip)
    for(let i = 0; i < 4; i++){ const h = pose.hooves[i], a = (i < 2 ? 0.8 : 0.4)*(0.75 + 0.25*sstep(0.35, 0.05, h[1]));
      dot(g, X(h[0] - 0.03), Y(h[1] - 0.01), 0.16*S, INK.flame, a*0.45);
      for(let j = 0; j < (big ? 4 : 2); j++){ const L = (0.3 + 0.09*j)*fl(i*4 + j, 2.2)*(big ? 1 : 0.8); flame(g, X(h[0] + 0.04 - 0.03*j), Y(h[1] - 0.02), X(h[0] - L*(0.6 + 0.15*j)), Y(h[1] + L*(0.85 - 0.2*j)), (0.055 - 0.008*j)*S, 7*Math.sin(ft*1.9 + i + j), a*(1 - 0.15*j)); }
      dot(g, X(h[0]), Y(h[1]), 10*z, INK.flameHot, a*(big ? 0.7 : 0.5)); }
    g.globalCompositeOperation = 'source-over';
    dot(g, X(hd[3] - 0.01), Y(hd[4] - 0.015), 5*z, INK.emberEdge, 0.6);   // its nostril
    dot(g, X(pose.head[0]), Y(pose.head[1]), 10*z, INK.ember, 1); dot(g, X(pose.head[0]), Y(pose.head[1]), 4*z, INK.flameHot, 1);   // its eye, an ember
    // (no mist over it: its glass is clear)
  }

  // -- the sky whale, a grandmother orca: a great slow ghost, swimming right; her flukes sweep and her paddle fin rolls. Her eye
  // patch and white belly are an orca's; her back fin an old female's (shorter, curved back, an old nick in it), and a few faint
  // scars from a long life. No mouth line (no smile: just an orca passing by). In the top of the
  // picture (WHALE_BOX): x across it 0..1, y down it (0.24 at the picture's top). t: seconds (Reduce Motion: still)
  let whaleGalaxy = null;
  function whale(g, t){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX); g.lineJoin = g.lineCap = 'round';
    const sw = NOWLIGHT.GHOST.WHALE.SWIM, fl = 0.03*Math.sin(t*sw), fin = 0.05*Math.sin(t*sw + 1.2), bob = 0.012*Math.sin(t*sw*0.5);
    const W = (x, y) => [P(x), P(y - 0.24 + bob + 0.025*Math.sin(t*sw - x*2.4)*(1 - x))];   // (its body bends a little, most at its tail)
    const mv = (c, x, y) => { const q = W(x, y); c.moveTo(q[0], q[1]); }, ln = (c, x, y) => { const q = W(x, y); c.lineTo(q[0], q[1]); }, qd = (c, x1, y1, x, y) => { const a = W(x1, y1), b = W(x, y); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); };
    const hh = n => { const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v); };
    for(let i = 0; i < 9; i++){ const u = (t*0.08 + i/9) % 1, q = W(0.1 - 0.06*u + 0.02*Math.sin(i*2.1), 0.6 - 0.32*u + 0.04*Math.sin(i*3.7)); dot(g, q[0], q[1], P(0.008 + 0.012*((i*7) % 3)), i % 3 ? '255,170,225' : INK.lamp, 0.7*Math.sin(Math.PI*u)); }   // little pink and gold bubbles trailing off her
    // She is glass: a see-through body with a purple neon edge, and inside it a galaxy, soft swirls of violet and blue and tiny gold
    // stars drifting slowly through her. (Her flukes, back fin and body are one shape: their edges are drawn, then all inside them
    // is cleared and filled with the glass, so no line is left where one meets another.)
    const neon = (path, k) => { for(const [lw, a, ink] of [[30, 0.16, '150,80,255'], [14, 0.4, '178,112,255'], [6, 1, '214,170,255'], [2.4, 1, '250,240,255']]){ g.strokeStyle = col(ink, a); g.lineWidth = lw*k; g.beginPath(); path(g); g.stroke(); } };
    const glass = (path, inside) => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); path(g); g.fill(); g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(52,22,120,0.5)'; g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(100,55,210,0.22)'; g.fillRect(0, 0, LIVE_PX, LIVE_PX); inside(); g.restore(); g.globalCompositeOperation = 'source-over'; };
    // the galaxy in a body that M maps: swirls, a pale band of the Milky Way, its gold stars. (It is painted once, a strip twice her
    // length, and slides slowly through her; its stars in two sets that twinkle in turn)
    const galaxy = (M, k, n) => {
      if(!whaleGalaxy){ const GW = LIVE_PX*2, GH = Math.round(LIVE_PX*0.44), mk = () => { const c = doc.createElement('canvas'); c.width = GW; c.height = GH; return c; };
        whaleGalaxy = { sky: mk(), a: mk(), b: mk() }; const q = whaleGalaxy.sky.getContext('2d'), X = u => u*GW, Y = v => v*GH;
        for(let i = 0; i < 26; i++){ const r_ = LIVE_PX*(0.05 + 0.05*hh(i + 3.1)); dot(q, X(hh(i + 1.3)), Y(0.15 + 0.7*hh(i + 2.2)), r_, ['170,110,255', '90,130,255', '225,110,235', '130,90,255'][i % 4], 0.35 + 0.25*hh(i + 4.4)); }
        q.lineCap = 'round';
        for(let j = 0; j < 14; j++){ const y0 = Y(0.2 + 0.045*j); q.strokeStyle = col(j % 2 ? '140,170,255' : '200,160,255', 0.36); q.lineWidth = 1.2 + (j % 3)*0.6; q.beginPath();   // its swirls
          for(let i = 0; i <= 96; i++){ const x = GW*i/96, u = i/96*TAU2*2, y = y0 + GH*(0.035*Math.sin(u*3 + j*1.7) + 0.018*Math.sin(u*7 + j)); i ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); }
        q.strokeStyle = col('170,185,255', 0.12); q.lineWidth = GH*0.18; q.beginPath(); for(let i = 0; i <= 48; i++){ const x = GW*i/48, y = Y(0.5 + 0.12*Math.sin(i/48*TAU2*2)); i ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke();   // the Milky Way
        [whaleGalaxy.a, whaleGalaxy.b].forEach((c, set) => { const z = c.getContext('2d');   // its gold stars, in two sets
          for(let i = 0; i < 40; i++){ const x = X(hh(i + set*50 + 0.7)), y = Y(0.08 + 0.84*hh(i + set*50 + 0.2)), r_ = 4 + 3*hh(i + set*50 + 0.1);
            dot(z, x, y, r_, INK.lamp, 0.9); z.fillStyle = col('255,246,220', 1); z.beginPath(); z.arc(x, y, 1.1 + 0.8*hh(i + set*50 + 0.5), 0, TAU2); z.fill(); } }); }
      const G = whaleGalaxy, a = M(0, 0.28), b = M(1, 0.72), dw = (b[0] - a[0])*1, off = ((t*0.012) % 1)*G.sky.width/2, sw_ = G.sky.width/2;
      const lay = (c, al) => { if(al <= 0.01) return; g.globalAlpha = al; g.drawImage(c, off, 0, sw_, c.height, a[0], a[1], dw, b[1] - a[1]); g.globalAlpha = 1; };
      lay(G.sky, 1); if(n){ lay(G.a, 0.55 + 0.4*Math.sin(t*0.7)); lay(G.b, 0.55 - 0.4*Math.sin(t*0.7)); } };
    const flukes = (M, f) => c => { const m = (x, y) => { const q = M(x, y); c.moveTo(q[0], q[1]); }, d = (x1, y1, x, y) => { const a = M(x1, y1), b = M(x, y); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); };
      m(0.15, 0.5); d(0.09, 0.47 + f, 0.005, 0.452 + f*1.15); d(0.05, 0.492 + f, 0.068, 0.512 + f); d(0.05, 0.535 + f, 0.008, 0.578 + f*1.15); d(0.09, 0.552 + f, 0.15, 0.53); c.closePath(); };
    const shape = (M, pts) => c => { let q = M(pts[0], pts[1]); c.moveTo(q[0], q[1]); for(let i = 2; i < pts.length; i += 4){ const a = M(pts[i], pts[i + 1]), b = M(pts[i + 2], pts[i + 3]); c.quadraticCurveTo(a[0], a[1], b[0], b[1]); } c.closePath(); };
    const one = (M, f, big) => {   // an orca of glass, mapped by M: her (big) or her grandchild
      const k = big ? 1 : 0.62, fl_ = flukes(M, f.fl);
      const fin_ = big ? shape(M, [0.645, 0.386, 0.6, 0.315, 0.52, 0.298, 0.548, 0.31, 0.553, 0.33, 0.546, 0.36, 0.545, 0.338, 0.55, 0.37, 0.542, 0.41]) : shape(M, [0.63, 0.39, 0.6, 0.34, 0.55, 0.325, 0.565, 0.36, 0.545, 0.41]);
      const body_ = big ? shape(M, [0.12, 0.515, 0.32, 0.46, 0.5, 0.405, 0.7, 0.36, 0.87, 0.41, 0.975, 0.44, 0.965, 0.5, 0.955, 0.565, 0.82, 0.585, 0.6, 0.63, 0.38, 0.59, 0.24, 0.548, 0.12, 0.515]) : shape(M, [0.12, 0.515, 0.32, 0.45, 0.52, 0.4, 0.72, 0.36, 0.88, 0.41, 0.985, 0.445, 0.97, 0.505, 0.955, 0.57, 0.82, 0.59, 0.6, 0.635, 0.38, 0.59, 0.24, 0.548, 0.12, 0.515]);
      const all = c => { fl_(c); fin_(c); body_(c); };
      neon(fl_, k); neon(fin_, k); neon(body_, k);
      glass(all, () => { galaxy(M, k, big ? 34 : 12); g.strokeStyle = col('175,115,255', 0.3); g.lineWidth = 16*k; g.beginPath(); body_(g); g.stroke(); });
      // her markings, pale and see-through: the white belly sweeping up her flank, the eye patch, the soft grey saddle
      const pale = (path, a, w) => { g.save(); g.beginPath(); path(g); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col('235,228,255', a); g.fill(); g.strokeStyle = col('255,250,255', a*0.9); g.lineWidth = 10*w; g.stroke(); g.restore();
        g.strokeStyle = col('245,238,255', 0.7); g.lineWidth = w; g.beginPath(); path(g); g.stroke(); };   // (milky glass: the galaxy still shows through)
      pale(big ? shape(M, [0.95, 0.535, 0.9, 0.585, 0.75, 0.597, 0.6, 0.615, 0.45, 0.588, 0.37, 0.56, 0.32, 0.535, 0.42, 0.56, 0.55, 0.57, 0.8, 0.565, 0.95, 0.535]) : shape(M, [0.95, 0.54, 0.88, 0.592, 0.72, 0.6, 0.52, 0.612, 0.36, 0.545, 0.55, 0.57, 0.95, 0.54]), 0.3, 2*k);
      part(g, big ? shape(M, [0.715, 0.468, 0.755, 0.432, 0.82, 0.448, 0.79, 0.478, 0.715, 0.468]) : shape(M, [0.71, 0.47, 0.76, 0.432, 0.83, 0.452, 0.8, 0.48, 0.71, 0.47]), 0.62, 1.8*k);
      if(big) line(g, '200,190,255', 0.3, 4, shape(M, [0.4, 0.425, 0.45, 0.4, 0.51, 0.395, 0.45, 0.4, 0.4, 0.425]));
      // her paddle fin, its own piece of glass in front of her, rolling slowly
      const pad = shape(M, big ? [0.77, 0.582, 0.75, 0.65 + f.fin, 0.695, 0.68 + f.fin*1.3, 0.65, 0.68 + f.fin*1.3, 0.675, 0.625 + f.fin*0.6, 0.7, 0.595, 0.735, 0.588] : [0.77, 0.588, 0.75, 0.65 + f.fin, 0.7, 0.675 + f.fin*1.3, 0.66, 0.675 + f.fin*1.3, 0.68, 0.62 + f.fin*0.6, 0.7, 0.596, 0.735, 0.59]);
      neon(pad, k*0.8); glass(pad, () => galaxy(M, k*0.6, 0));
      { const q = M(big ? 0.845 : 0.855, big ? 0.488 : 0.49); dot(g, q[0], q[1], 4*k, '240,235,255', 0.9); } };
    one(W, { fl: fl, fin: fin }, true);
    // her grandchild, in front of her, close over her back just behind her fin, as calves ride in the slipstream: smaller, its flukes beating a
    // little quicker, drifting a little ahead and back of its place
    { const CA = NOWLIGHT.GHOST.WHALE.CALF, cx = CA.AT[0] + 0.015*Math.sin(t*0.23), cy = CA.AT[1] + 0.008*Math.sin(t*0.37 + 1), z_ = CA.SIZE;
      one((x, y) => W(cx + (x - 0.55)*z_, cy + (y - 0.5)*z_), { fl: 0.035*Math.sin(t*sw*CA.STROKE + 0.8), fin: 0.04*Math.sin(t*sw*CA.STROKE + 2) }, false); }
    // (no mist over her: glass is clear)
  }

  // -- the ghost ship (haunted green, its sails rags flowing back): in a square of LIVE_PX, facing right
  const P = v => v*LIVE_PX;
  const smoke = (g, x, y, rad, a) => { g.globalAlpha = a; g.drawImage(puff, P(x - rad), P(y - rad), P(2*rad), P(2*rad)); g.globalAlpha = 1; };
  function boat(g, t){
    g.clearRect(0, 0, LIVE_PX, LIVE_PX); g.lineJoin = g.lineCap = 'round';
    const TEAL = '165,255,185', panes = [], pane = (shape, o) => { part(g, shape, TEAL, o); panes.push(shape); };   // (its ghost glass: a haunted green)
    const full = 0.012*Math.sin(t*0.9), flap = 0.012*Math.sin(t*2.2), hh = n => { const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v); };
    for(let i = 0; i < 7; i++){ const u = (t*0.11 + i/7) % 1; smoke(g, 0.3 - 0.24*u, 0.78 + 0.025*Math.sin(i*1.7 + t*0.5), 0.06 + 0.08*u, 0.75*Math.sin(Math.PI*u)); }
    for(let i = 0; i < 3; i++) line(g, INK.shade, 0.45 - 0.1*i, 3, c => { const y = 0.8 + 0.035*i; for(let k = 0; k <= 24; k++){ const x = 0.1 + 0.032*k - 0.03*i, yy = y + 0.01*Math.sin(k*0.9 - t*1.4 + i); k ? c.lineTo(P(x), P(yy)) : c.moveTo(P(x), P(yy)); } });
    g.save(); g.translate(P(0.5), P(0.7)); g.rotate(0.035*Math.sin(t*0.8)); g.translate(P(-0.5), P(-0.7));
    // A haunted ghost ship: a galleon, its stern castle high, three masts whose sails are ripped to long rags that hang like curtains
    // and flow back in a wind no one feels; a torn jib, a black flag with a skull, a green lantern at its stern. All of it green ghost glass.
    const masts = [[0.3, 0.5, 0.2], [0.5, 0.6, 0.05], [0.68, 0.6, 0.12]];   // (each: across, foot, top)
    line(g, TEAL, 0.8, 4, c => { for(const m of masts){ c.moveTo(P(m[0]), P(m[1])); c.lineTo(P(m[0]), P(m[2])); } c.moveTo(P(0.86), P(0.56)); c.lineTo(P(0.98), P(0.47)); });   // masts and bowsprit
    line(g, TEAL, 0.3, 1.4, c => { c.moveTo(P(0.5), P(0.06)); c.lineTo(P(0.97), P(0.475)); c.moveTo(P(0.5), P(0.06)); c.lineTo(P(0.14), P(0.48)); c.moveTo(P(0.68), P(0.13)); c.lineTo(P(0.9), P(0.53)); c.moveTo(P(0.3), P(0.21)); c.lineTo(P(0.13), P(0.49)); });   // rigging
    const curtains = (cx, yt, yb, w, k) => c => {   // (a sail ripped to rags: strips hanging from its yard, each its own length, flowing back, slowest at the top)
      const n = 5, sw = w/n, M = 7;
      for(let j = 0; j < n; j++){
        const x0 = cx - w/2 + sw*(j + 0.06 + 0.08*hh(j + k*3.3)), x1 = x0 + sw*(0.72 + 0.12*hh(j*2.1 + k)), len = (yb - yt)*(0.7 + 0.5*hh(j*1.7 + k*5.1)), ph = j*0.9 + k*1.7;
        const at = v => -(0.008 + 0.05*v*v)*(1 + 0.35*Math.sin(t*1.1 + ph - v*2.4)) + 0.012*v*Math.sin(t*0.7 + ph*1.3);   // (how far back it has blown, this far down)
        const nar = v => 1 - 0.45*v;
        c.moveTo(P(x0), P(yt));
        for(let m = 1; m <= M; m++){ const v = m/M; c.lineTo(P(x0 + at(v) + (x1 - x0)*(1 - nar(v))/2), P(yt + len*v)); }
        c.lineTo(P((x0 + x1)/2 + at(1.08) - 0.004), P(yt + len*(1.06 + 0.06*hh(j + k))));   // its torn tip
        for(let m = M; m >= 1; m--){ const v = m/M; c.lineTo(P(x1 + at(v) - (x1 - x0)*(1 - nar(v))/2), P(yt + len*v - 0.012*hh(m + j*7 + k))); }
        c.lineTo(P(x1), P(yt)); c.closePath(); } };
    const SAILS = [[0.5, 0.09, 0.3, 0.17], [0.5, 0.33, 0.56, 0.24], [0.68, 0.16, 0.34, 0.14], [0.68, 0.37, 0.56, 0.19], [0.3, 0.24, 0.45, 0.13]];   // (across, top, foot, width)
    SAILS.forEach((q, k) => pane(curtains(q[0], q[1], q[2], q[3], k), { rim: 0.9, fill: 0.14, gap: 4, w: 3.5 }));
    line(g, TEAL, 0.7, 3, c => { for(const q of SAILS){ c.moveTo(P(q[0] - q[3]/2 - 0.015), P(q[1])); c.lineTo(P(q[0] + q[3]/2 + 0.015), P(q[1])); } });   // their yards
    pane(c => { c.moveTo(P(0.69), P(0.15)); c.quadraticCurveTo(P(0.85 + full), P(0.3), P(0.96), P(0.48)); c.lineTo(P(0.9), P(0.47 + 0.02*Math.sin(t*1.3))); c.lineTo(P(0.86), P(0.5)); c.lineTo(P(0.8), P(0.455 + 0.02*Math.sin(t*1.1 + 1))); c.lineTo(P(0.73), P(0.5)); c.quadraticCurveTo(P(0.74 + full), P(0.33), P(0.69), P(0.15)); c.closePath(); }, { rim: 0.9, fill: 0.12, gap: 5, w: 3.5 });   // its jib, torn
    part(g, c => { c.moveTo(P(0.5), P(0.03)); c.quadraticCurveTo(P(0.445), P(0.02 + flap), P(0.39), P(0.035 + flap)); c.lineTo(P(0.39), P(0.085 + flap)); c.quadraticCurveTo(P(0.445), P(0.07 + flap), P(0.5), P(0.078)); c.closePath(); }, '40,60,50', { rim: 0.8, fill: 0.75, w: 3 });   // its black flag...
    { const fx = P(0.443), fy = P(0.055 + flap*0.85), u = P(0.01); g.fillStyle = col('236,240,255', 0.85); g.strokeStyle = col('236,240,255', 0.8); g.lineWidth = u*0.45;   // ...a skull and crossed bones on it
      g.beginPath(); g.moveTo(fx - u*1.5, fy - u*0.4); g.lineTo(fx + u*1.5, fy + u*1.6); g.moveTo(fx + u*1.5, fy - u*0.4); g.lineTo(fx - u*1.5, fy + u*1.6); g.stroke();
      g.beginPath(); g.arc(fx, fy - u*0.5, u, 0, TAU2); g.fill(); g.fillRect(fx - u*0.55, fy + u*0.2, u*1.1, u*0.6);
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(fx - u*0.38, fy - u*0.55, u*0.28, 0, TAU2); g.arc(fx + u*0.38, fy - u*0.55, u*0.28, 0, TAU2); g.fill(); g.globalCompositeOperation = 'source-over'; }
    pane(c => { c.moveTo(P(0.12), P(0.49)); c.lineTo(P(0.27), P(0.49)); c.lineTo(P(0.29), P(0.6)); c.quadraticCurveTo(P(0.55), P(0.61), P(0.8), P(0.6)); c.lineTo(P(0.88), P(0.55));
      c.quadraticCurveTo(P(0.85), P(0.7), P(0.7), P(0.765)); c.quadraticCurveTo(P(0.45), P(0.795), P(0.24), P(0.765)); c.quadraticCurveTo(P(0.14), P(0.69), P(0.12), P(0.49)); c.closePath(); }, { rim: 1, fill: 0.15, gap: 8 });   // its hull, its stern castle high
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(70,255,140,0.36)'; g.beginPath(); for(const sh of panes) sh(g); g.fill(); g.restore();   // (teal light within its sails and hull)
    line(g, TEAL, 0.5, 2.5, c => { c.moveTo(P(0.29), P(0.585)); c.lineTo(P(0.81), P(0.585)); c.moveTo(P(0.13), P(0.505)); c.lineTo(P(0.27), P(0.505)); c.moveTo(P(0.2), P(0.69)); c.quadraticCurveTo(P(0.5), P(0.725), P(0.83), P(0.655)); });   // its rails and a wale
    g.strokeStyle = col(TEAL, 0.6); g.lineWidth = 2; for(const x of [0.37, 0.46, 0.55, 0.64, 0.73]) g.strokeRect(P(x) - 5, P(0.645) - 4, 10, 8);   // its gunports
    const GL = '170,255,150'; for(const x of [0.165, 0.225]) dot(g, P(x), P(0.55), 10, GL, 0.9);   // its stern windows, lit
    dot(g, P(0.115), P(0.465), 40, GL, 0.5); dot(g, P(0.115), P(0.465), 10, GL, 1);   // its stern lantern, green
    g.restore();
    line(g, '170,255,150', 0.5, 2.5, c => { for(let k = 0; k < 4; k++){ const y = 0.81 + 0.022*k, w = 0.05 - 0.008*k, x = 0.12 + 0.012*Math.sin(t*1.1 + k*1.7); c.moveTo(P(x - w), P(y)); c.quadraticCurveTo(P(x), P(y + 0.008*Math.sin(t*1.3 + k)), P(x + w), P(y)); } });   // its lamp, in the water
    misted(g, LIVE_PX);
  }
  return { rider: rider, boat: boat, whale: whale };
}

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
function createDial(){
  const A = NOWLIGHT.DUST.DIAL, S = { i: 0, ms: 0, slow: 0, calm: 0, need: A.UP_S, upAt: -1e9, t: 0 };
  function step(dt, gapMs, paceMs){
    dt = Math.max(0, Math.min(0.1, dt || 0)); S.t += dt;
    const pace = paceMs > 0 ? paceMs : 1000/60;
    if(!(gapMs > 0 && gapMs < 250)) return A.SHARES[S.i];  // (the scene has been away: no reading)
    S.ms = S.ms ? S.ms + (gapMs - S.ms)*0.08 : gapMs;
    if(S.ms > pace*A.SLOW){
      S.calm = 0; S.slow += dt;
      if(S.slow >= A.DOWN_S && S.i < A.SHARES.length - 1){ if(S.t - S.upAt < 4) S.need = Math.min(80, S.need*2); S.i++; S.slow = 0; }
    } else if(S.ms < pace*A.CLEAN){
      S.slow = 0;
      if(S.i > 0){ S.calm += dt; if(S.calm >= S.need){ S.calm = 0; S.i--; S.upAt = S.t; } }
    } else { S.slow = 0; S.calm = Math.max(0, S.calm - dt); }
    return A.SHARES[S.i];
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
  'uniform vec2 uOff0, uOff1, uOff2, uRes; uniform float uAsp, uScale, uSwell, uWide, uRay, uRayAng, uStar; uniform vec3 uPetal; uniform vec2 uBill; uniform vec4 uStrip; uniform vec3 uBand; uniform vec3 uDeep, uViolet, uTeal, uNight, uRViolet, uRose; uniform vec3 uCore; uniform float uLook; uniform vec4 uMood; uniform vec2 uMoodFx; varying vec2 vUv;',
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

function create(THREE, doc, random){
  THREE = THREE || root.THREE; doc = doc || root.document;
  if(!THREE || !doc) throw new Error('Now Light needs three.js and a page');
  // Every canvas the scene makes is noted (weakly: one it has already let go is
  // not kept), so dispose() can give their memory back at once. Safari on an
  // iPhone counts canvas memory against a fixed cap and frees it only when it
  // collects garbage, and coming back to Now Light builds them all again.
  const page = doc, made = [];
  doc = { createElement(tag){ const el = page.createElement(tag); if(typeof WeakRef === 'function' && String(tag).toLowerCase() === 'canvas') made.push(new WeakRef(el)); return el; },
          get head(){ return page.head; } };
  const N = NOWLIGHT, n = N.FRAMES;
  const canvas = doc.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x02030a, 1);
  let lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(N.FOV, 1, 0.1, 400);
  const light = createLight();
  const dealer = createDealer(SCENES.length, random), film0 = dealer.scenes(n);   // which scene each frame shows: dealt anew for each song
  let dealt = 0;

  // the strip: where it lies at rest, and its dance
  const base = stripBase(n), dance = createDance(base), pitch = base.pitch, filmH = base.filmH;   // (a 4:3 picture)
  const tmpT = new THREE.Vector3(), tmpA = [0, 0, 0];
  const strip = { uP: { value: dance.state.P }, uA: { value: dance.state.A }, uSpan: { value: new THREE.Vector2(base.U0, 1/base.dU) } };   // what the film and every frame are placed by
  function at(U, across, out){ dance.at(U, across, tmpA); return out.set(tmpA[0], tmpA[1], tmpA[2]); }       // a point of the film as it is now: U along it (in frames), across -0.5..0.5 of its height
  function atRest(U, across, out){ base.at(U, across, tmpA); return out.set(tmpA[0], tmpA[1], tmpA[2]); }   // ...and where it lies at rest
  function ribbon(U0, U1, half, steps, unitUv){
    const pos = new Float32Array((steps + 1)*6), uv = new Float32Array((steps + 1)*4), along = new Float32Array((steps + 1)*2), across = new Float32Array((steps + 1)*2), idx = [], p = new THREE.Vector3();
    for(let k = 0; k <= steps; k++){
      const f = k/steps, U = U0 + (U1 - U0)*f;
      atRest(U, -half, p); pos.set([p.x, p.y, p.z], k*6);
      atRest(U, half, p); pos.set([p.x, p.y, p.z], k*6 + 3);
      along.set([U, U], k*2); across.set([-half, half], k*2);
      if(unitUv) uv.set([f, 0, f, 1], k*4); else uv.set([U, 0.5 - half, U, 0.5 + half], k*4);
      if(k < steps){ const a = k*2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('aU', new THREE.BufferAttribute(along, 1));
    geo.setAttribute('aAcross', new THREE.BufferAttribute(across, 1));
    geo.setIndex(idx);
    return geo;
  }
  const dustU = { value: 0 };                                // Stardust: how far its switch has eased in (the film's and the frames' own lines give way to the dots by this)
  const fog = new THREE.Vector2(N.FOG[0], N.FOG[1]), warm = new THREE.Vector3(N.LIGHT[0], N.LIGHT[1], N.LIGHT[2]), lineCol = new THREE.Vector3(N.LINE[0], N.LINE[1], N.LINE[2]);

  // the far stars: many, small and far
  {
    const r = rng(20261207), pos = new Float32Array(N.STARS*3), size = new Float32Array(N.STARS), phase = new Float32Array(N.STARS), col = new Float32Array(N.STARS*3);
    for(let i = 0; i < N.STARS; i++){
      const a = (r() - 0.5)*2.6, e = (r() - 0.35)*1.5, R = 150 + r()*120;
      pos.set([Math.sin(a)*Math.cos(e)*R, Math.sin(e)*R, -Math.cos(a)*Math.cos(e)*R], i*3);
      size[i] = 1.2 + r()*r()*2.6; phase[i] = r();
      const b = 0.34 + 0.66*r(), gold = r() < 0.18;
      col.set(gold ? [b, b*0.86, b*0.62] : [b*0.8, b*0.88, b], i*3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    var starMat = new THREE.ShaderMaterial({ vertexShader: STAR_VS, fragmentShader: STAR_FS, uniforms: { uTime: { value: 0 }, uTwinkle: { value: 0.3 }, uDpr: { value: 1 } },
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
    const stars = new THREE.Points(geo, starMat); stars.frustumCulled = false; stars.renderOrder = 0;
    scene.add(stars);
  }
  // the light: a soft warm glow behind the film, and a wider, fainter one.
  // (The order things are drawn in: the stars, the glow, the film over it, the
  // frames last. The film and the frames keep their depth, so a near part of
  // the strip hides a far one; the glow is simply under them all.)
  // Its picture is worked out number by number and kept solid (the light's colour times its strength, on black),
  // not drawn as a see-through gradient: Safari keeps a see-through canvas as colour-times-strength in whole
  // numbers, and where the light is faint, getting the colour back from that goes wrong by a lot. On an iPhone
  // that showed as dark green specks all through the glow. Added to the scene, a solid picture gives the same light.
  function glowTex(stops){
    const SZ = 256, c = doc.createElement('canvas'); c.width = c.height = SZ;
    const g = c.getContext('2d'), img = g.createImageData(SZ, SZ), d = img.data;
    const G = N.LIGHT[1]/N.LIGHT[0], B = N.LIGHT[2]/N.LIGHT[0], mid = (SZ - 1)/2;
    for(let y = 0; y < SZ; y++) for(let x = 0; x < SZ; x++){
      const r = Math.min(1, Math.hypot(x - mid, y - mid)/(SZ/2));
      let k = 0; while(k < stops.length - 2 && r > stops[k + 1][0]) k++;
      const a0 = stops[k], a1 = stops[k + 1], a = a0[1] + (a1[1] - a0[1])*Math.max(0, Math.min(1, (r - a0[0])/(a1[0] - a0[0])));
      const o = (y*SZ + x)*4;
      d[o] = Math.round(255*a); d[o + 1] = Math.round(255*G*a); d[o + 2] = Math.round(255*B*a); d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(c);
  }
  const glowMap = glowTex([[0, 1], [0.16, 0.62], [0.36, 0.26], [0.62, 0.08], [1, 0]]);
  const mkGlow = order => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true })); s.renderOrder = order; scene.add(s); return s; };
  const glow = mkGlow(1);                                           // (the wide halo that sat round it, a blurred smear over the film, is gone)
  const bloomS = mkGlow(4);                                           // a solo's bloom: over the film, faint and wide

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

  // the ghost side: its smoke and dust (points) and its lines (small flat
  // pictures), drawn after the light's glow and before the film and the frames,
  // and without depth: so wherever the film is, they are behind it (they show
  // faintly through the dark film, as the light's glow does, and clearly
  // through its sprocket holes and past its edges; never over a picture).
  const ghosts = createGhosts(base, dance), gclock = ghostClock(), ghost = { on: 0, same: 1, opacity: 0 };
  const gOpacity = { value: 0 }, gDyn = (arr, k) => { const b = new THREE.BufferAttribute(arr, k); b.setUsage(THREE.DynamicDrawUsage); return b; };
  const gPuffGeo = new THREE.BufferGeometry();
  gPuffGeo.setAttribute('position', gDyn(ghosts.pos, 3)); gPuffGeo.setAttribute('aSize', gDyn(ghosts.size, 1)); gPuffGeo.setAttribute('aAlpha', gDyn(ghosts.alpha, 1)); gPuffGeo.setAttribute('aGold', gDyn(ghosts.gold, 1));
  const gPuffMat = new THREE.ShaderMaterial({ vertexShader: GHOST_VS, fragmentShader: GHOST_FS, uniforms: { uOpacity: gOpacity, uScale: { value: 1 }, uMax: { value: 64 } },
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
  const gPuffs = new THREE.Points(gPuffGeo, gPuffMat); gPuffs.frustumCulled = false; gPuffs.renderOrder = 1.5; gPuffs.visible = false; scene.add(gPuffs);
  const gLineGeo = new THREE.BufferGeometry();
  gLineGeo.setAttribute('position', gDyn(ghosts.qpos, 3)); gLineGeo.setAttribute('uv', gDyn(ghosts.quv, 2)); gLineGeo.setAttribute('aAlpha', gDyn(ghosts.qalpha, 1));
  { const idx = []; for(let q = 0; q < ghosts.maxQuads; q++){ const v = q*4; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); } gLineGeo.setIndex(idx); }
  const gLineMat = new THREE.ShaderMaterial({ vertexShader: GHOST_LINE_VS, fragmentShader: GHOST_LINE_FS, uniforms: { uOpacity: gOpacity, tSheet: { value: new THREE.CanvasTexture(ghostSheet(doc)) } },
    blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
  const gLines = new THREE.Mesh(gLineGeo, gLineMat); gLines.frustumCulled = false; gLines.renderOrder = 1.5; gLines.visible = false; scene.add(gLines);
  { const gl = renderer.getContext(), range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE); gPuffMat.uniforms.uMax.value = Math.min(512, range && range[1] || 64); }   // (the widest a puff can be drawn here)
  const gV = new THREE.Vector3();
  function inView(){                                         // how far of the strip is on the screen, either side of the eye's place (in frames)
    const edge = dir => { let k = 0; for(; k < 7; k += 0.5){ at(cam.c + dir*(k + 0.5), 0.5, gV).project(camera); if(!(Math.abs(gV.x) < 1 && Math.abs(gV.y) < 1.2 && gV.z < 1)) break; } return cam.c + dir*k; };
    return [Math.max(-1, edge(-1)), Math.min(n + 1, edge(1))];
  }
  // The painted ghosts (the sentinel, the sailboat): one picture, painted as
  // they move, and set on the strip. It is built the first time one comes.
  let live = null;
  function livePicture(){
    if(live) return live;
    const c = doc.createElement('canvas'); c.width = c.height = LIVE_PX;
    const tex = new THREE.CanvasTexture(c); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const geo = new THREE.BufferGeometry(), pos = gDyn(new Float32Array(12), 3), uvs = gDyn(new Float32Array(8), 2);
    geo.setAttribute('position', pos); geo.setAttribute('uv', uvs); geo.setIndex([0, 1, 2, 2, 1, 3]);
    const mat = new THREE.ShaderMaterial({ vertexShader: GHOST_LIVE_VS, fragmentShader: GHOST_LIVE_FS, uniforms: { tMap: { value: tex }, uOpacity: { value: 0 }, uDim: { value: N.GHOST.DIM_BEHIND } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 1.6; mesh.visible = false; scene.add(mesh);
    live = { g: c.getContext('2d'), paint: ghostPainter(doc), tex: tex, pos: pos, uvs: uvs, mat: mat, mesh: mesh, at: -1, tAt: -1, of: '' };
    return live;
  }
  // the ocean under the grandmother orca: its own picture, set under her (built the first time it comes)
  let seaPic = null;
  function seaPicture(){
    if(seaPic) return seaPic;
    const SE = N.GHOST.WHALE.SEA, B = SE.BOX;
    const geo = new THREE.BufferGeometry(), pos = gDyn(new Float32Array(12), 3), uvs = gDyn(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2);
    geo.setAttribute('position', pos); geo.setAttribute('uv', uvs); geo.setIndex([0, 1, 2, 2, 1, 3]);
    const mat = new THREE.ShaderMaterial({ vertexShader: GHOST_LIVE_VS, fragmentShader: SEA_FS, uniforms: { uT: { value: 0 }, uRun: { value: 0 }, uO: { value: 0 }, uDim: { value: N.GHOST.DIM_BEHIND }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, uScr: { value: new THREE.Vector2(1, 1) }, tNeb: { value: null }, uNeb: { value: 0 }, uK: { value: 0.1 }, uSong: { value: 0 }, tWhale: { value: null }, uWBox: { value: new THREE.Vector4(WHALE_BOX[0], WHALE_BOX[1], WHALE_BOX[2], WHALE_BOX[3]) }, uV0: { value: 1 - (WHALE_BOX[3] - WHALE_BOX[2])/(WHALE_BOX[1] - WHALE_BOX[0]) }, uMoon: { value: new THREE.Vector3() } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);   // (over the tape, under the pictures: the tape under her turns to sea, and its pictures float in it)
    seaPic = { pos: pos, mat: mat, mesh: mesh };
    return seaPic;
  }
  // (the ocean and the bubbles are built, and their shaders made ready, as soon as she comes, while she is still faint: the
  // moment itself then blooms in with no hitch)
  let seaReady = false; const seaV0 = new THREE.Vector3(), seaV1 = new THREE.Vector3();
  function seaWarm(){
    if(seaReady) return; seaReady = true;
    const S = seaPicture(), W = underWater();
    S.mat.uniforms.uO.value = 0; W.mat.uniforms.uA.value = 0; W.tmat.uniforms.uA.value = 0;
    S.mesh.visible = W.pts.visible = W.tint.visible = true; renderer.compile(scene, camera); S.mesh.visible = W.pts.visible = W.tint.visible = false;
  }
  let seaSong = 0, seaAt = -1, floated = false;
  function seaStep(base, o){
    if(ghosts.active && ghosts.kind === 'whale') seaWarm();
    const R = ghosts.whale, a = ghosts.active && ghosts.kind === 'whale' && R.on ? base*R.sea*N.GHOST.WHALE.SEA.LIGHT : 0, SE = N.GHOST.WHALE.SEA;
    // the song, eased slowly (a passage, never a beat): the swells breathe with it
    const dt_ = seaAt < 0 ? 0 : Math.max(0, Math.min(0.1, ghosts.t - seaAt)); seaAt = ghosts.t;
    seaSong += ((o && o.playing ? clamp01(o.bass || 0) : 0) - seaSong)*(1 - Math.exp(-dt_/SE.SONG_S));
    // the cards ride her sea: they rise and fall gently with its swells while it is there
    const fl = a > 0.002 && !ghosts.still ? Math.min(1, a/SE.LIGHT)*SE.FLOAT*R.k : 0;
    if(fl > 0 || floated){ floated = fl > 0; for(const f of frames) f.mat.uniforms.uFloat.value.set(R.y[0]*fl, R.y[1]*fl, R.y[2]*fl, ghosts.t*0.55); }
    if(!(a > 0.002)){ if(seaPic) seaPic.mesh.visible = false; return; }
    const S = seaPicture(), B = SE.BOX, P = S.pos.array, U = S.mat.uniforms;
    U.uSong.value = seaSong*SE.SONG; U.tWhale.value = live ? live.tex : null;
    { const UN = N.GHOST.WHALE.UNDER, m = UN.MOONS[0], tt = ghosts.still ? 0 : ghosts.t, my = ((m[1] + 1.2 + tt*UN.MOON_RISE*2) % 2.4 + 2.4) % 2.4 - 1.2, mx = m[0] + 0.012*Math.sin(tt*0.7 + 100.4) + 0.006*Math.sin(tt*1.3 + 200.8);   // (where the big moon is: as its bubble rises)
      U.uMoon.value.set(0.5 + 0.5*mx, 0.5 + 0.5*my, live ? SE.MOON_PATH*sstep(-0.2, 0.1, my) : 0); }
    U.uT.value = ghosts.still ? 2 : ghosts.t; U.uRun.value = ghosts.still ? 0 : R.run/R.k;   // (how far she has swum, in her lengths)
    renderer.getDrawingBufferSize(U.uScr.value);
    const nebHere = !!(neb.rt && neb.on > 0.01); U.uNeb.value = nebHere ? 1 : 0; U.tNeb.value = nebHere ? neb.rt.texture : null;
    seaV0.set(R.o[0], R.o[1], R.o[2]).project(camera); seaV1.set(R.o[0] + R.y[0]*R.k, R.o[1] + R.y[1]*R.k, R.o[2] + R.y[2]*R.k).project(camera);   // (how much of the screen, up it, one of her lengths is)
    U.uK.value = 0.5*Math.hypot(seaV1.x - seaV0.x, seaV1.y - seaV0.y);
    for(let c = 0; c < 4; c++){ const X = (c & 1 ? B[1] : B[0])*R.k, Y = (c & 2 ? B[3] : B[2])*R.k; for(let i = 0; i < 3; i++) P[c*3 + i] = R.o[i] + R.x[i]*X + R.y[i]*Y; }
    S.pos.needsUpdate = true; U.uO.value = Math.min(1, a); S.mesh.visible = true;
  }
  // the flame horse's road (built the first time it comes, and made ready while it is still faint)
  let roadPic = null, roadReady = false;
  function roadPicture(){
    if(roadPic) return roadPic;
    const RO = N.GHOST.RIDER.ROAD, B = RO.BOX;
    const geo = new THREE.BufferGeometry(), pos = gDyn(new Float32Array(12), 3), uvs = gDyn(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2);
    geo.setAttribute('position', pos); geo.setAttribute('uv', uvs); geo.setIndex([0, 1, 2, 2, 1, 3]);
    const mat = new THREE.ShaderMaterial({ vertexShader: GHOST_LIVE_VS, fragmentShader: ROAD_FS, uniforms: { uT: { value: 0 }, uRun: { value: 0 }, uO: { value: 0 }, uDim: { value: N.GHOST.DIM_BEHIND }, uBox: { value: new THREE.Vector4(B[0], B[1], B[2], B[3]) }, uScr: { value: new THREE.Vector2(1, 1) }, tNeb: { value: null }, uNeb: { value: 0 } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2.5; mesh.visible = false; scene.add(mesh);   // (over the tape, under the pictures, as the orca's sea)
    roadPic = { pos: pos, mat: mat, mesh: mesh };
    return roadPic;
  }
  function roadStep(base){
    if(ghosts.active && ghosts.kind === 'rider' && !roadReady){ roadReady = true; const R_ = roadPicture(); R_.mat.uniforms.uO.value = 0; R_.mesh.visible = true; renderer.compile(scene, camera); R_.mesh.visible = false; }
    const R = ghosts.rider, RO = N.GHOST.RIDER.ROAD, a = ghosts.active && ghosts.kind === 'rider' && R.on ? base*R.road*RO.LIGHT : 0;
    if(!(a > 0.002)){ if(roadPic) roadPic.mesh.visible = false; return; }
    const S = roadPicture(), B = RO.BOX, P = S.pos.array, U = S.mat.uniforms;
    U.uT.value = ghosts.still ? 2 : ghosts.t; U.uRun.value = ghosts.still ? 0 : R.run/R.k; renderer.getDrawingBufferSize(U.uScr.value);
    const nebHere = !!(neb.rt && neb.on > 0.01); U.uNeb.value = nebHere ? 1 : 0; U.tNeb.value = nebHere ? neb.rt.texture : null;
    for(let c = 0; c < 4; c++){ const X = (c & 1 ? B[1] : B[0])*R.k, Y = (c & 2 ? B[3] : B[2])*R.k; for(let i = 0; i < 3; i++) P[c*3 + i] = R.o[i] + R.x[i]*X + R.y[i]*Y; }
    S.pos.needsUpdate = true; U.uO.value = Math.min(1, a); S.mesh.visible = true;
  }
  // ...and with it the sky deepens to purple, pink clouds at its edges (behind the tape and the cards), and bubbles rise all over
  // the screen, in front of everything, slowly (pink and gold, a shiny rim, a few large and most small; two hold a moon)
  let under = null;
  function underWater(){
    if(under) return under;
    const U = N.GHOST.WHALE.UNDER, count = small ? U.SMALL : U.BUBBLES, q = rng(57), pos = new Float32Array(count*3), ph = new Float32Array(count*2);
    for(let i = 0; i < count; i++){ const b = q(); pos[i*3] = q()*2.2 - 1.1; pos[i*3 + 1] = q()*2.4 - 1.2; pos[i*3 + 2] = U.SIZE[0] + (U.SIZE[1] - U.SIZE[0])*b*b*b; ph[i*2] = q()*6.283; ph[i*2 + 1] = U.RISE[0] + (U.RISE[1] - U.RISE[0])*q(); }
    U.MOONS.forEach((m, j) => { pos[j*3] = m[0]; pos[j*3 + 1] = m[1]; pos[j*3 + 2] = m[2]*(small ? 0.85 : 1); ph[j*2] = 100 + j*1.7 + 0.4; ph[j*2 + 1] = U.MOON_RISE; });   // (a moon in one or two bigger ones, rising slowest)
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 2));
    // (a bubble is a little round mirror, pink or gold: inside it, the Nebula's picture turned about and bent as a ball bends it, and a few stars; round it a
    // shiny rim; and in one or two bigger ones, a moon)
    const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 0 }, uPx: { value: 1 }, tNeb: { value: null }, uNeb: { value: 0 }, uSpan: { value: U.MIRROR }, uMirror: { value: U.MIRROR_LIGHT }, uGold: { value: U.GOLD } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,   // (added to what is behind; only a moon covers it)
      vertexShader: 'attribute vec2 ph; uniform float uT, uPx; varying float vS, vId, vMoon; varying vec2 vC;\nvoid main(){ float y = mod(position.y + 1.2 + uT*ph.y*2.0, 2.4) - 1.2; float x = position.x + 0.012*sin(uT*0.7 + ph.x) + 0.006*sin(uT*1.3 + ph.x*2.0);\n  vS = position.z; vMoon = step(50.0, ph.x); vId = ph.x - 100.0*vMoon; vC = vec2(x, y)*0.5 + 0.5; gl_PointSize = position.z*uPx; gl_Position = vec4(x, y, 0.0, 1.0); }',
      fragmentShader: ['precision mediump float; uniform float uA, uNeb, uSpan, uMirror, uGold; uniform sampler2D tNeb; varying float vS, vId, vMoon; varying vec2 vC;',
        'float star(vec2 p, vec2 at, float s){ return 1.0 - smoothstep(0.0, s, length(p - at)); }',
        'void main(){ vec2 d = gl_PointCoord - 0.5; d.y = -d.y; float r = length(d)*2.0; if(r > 1.0) discard;',
        '  vec2 m = vec2(-d.x, -d.y)*2.0*uSpan*(1.0 + 0.9*r*r);',   // (turned about, as a ball mirrors what is behind you, and bent most at its edge)
        '  vec3 space = uNeb > 0.5 ? texture2D(tNeb, clamp(vC + m, 0.0, 1.0)).rgb*1.6 : mix(vec3(0.55, 0.12, 0.45), vec3(0.2, 0.1, 0.5), 0.5 + 0.5*m.y/uSpan);',
        '  vec2 h = vec2(fract(vId*1.71), fract(vId*2.93)) - 0.5, h2 = vec2(fract(vId*3.37), fract(vId*0.77)) - 0.5, h3 = vec2(fract(vId*5.13), fract(vId*4.21)) - 0.5;',
        '  float st = star(d, h*0.6, 0.05) + 0.8*star(d, h2*0.55, 0.04) + 0.6*star(d, h3*0.5, 0.035);',
        '  float inside = (1.0 - smoothstep(0.75, 0.95, r))*uMirror;',
        '  float rim = (0.22 + 0.78*smoothstep(0.55, 0.92, r))*(1.0 - smoothstep(0.92, 1.0, r)), shine = 0.7*(1.0 - smoothstep(0.0, 0.22, length(d - vec2(-0.16, 0.16))*2.0));',
        '  bool gold = fract(vId*7.31) < uGold; vec3 tint = gold ? vec3(1.0, 0.7, 0.28) : vec3(1.0, 0.5, 0.84);',   // (pink, or gold)
        '  vec3 c = space*mix(vec3(1.0), tint, gold ? 0.75 : 0.45)*inside + tint*(gold ? 0.2 : 0.1)*inside + vec3(1.0, 0.92, 0.97)*st*inside + mix(vec3(1.0), tint, 0.4)*(rim*0.85 + shine);',
        '  float cover = 0.0; if(vMoon > 0.5){ vec2 md = (d - vec2(0.03, -0.02))/0.3; float mr = length(md);',   // (a moon inside: lit from above left, a few soft craters)
        '    if(mr < 1.0){ vec3 n = vec3(md, sqrt(1.0 - mr*mr)); float lit = 0.35 + 0.65*max(0.0, dot(n, normalize(vec3(-0.5, 0.5, 0.75))));',
        '      float cr = 0.0; for(int k = 0; k < 5; k++){ float fk = float(k); vec2 at = vec2(fract(sin(fk*12.9 + vId)*437.5), fract(sin(fk*78.2 + vId)*917.3))*1.2 - 0.6; cr += (0.12 + 0.06*fract(fk*0.37))*(1.0 - smoothstep(0.08, 0.2, length(md - at))); }',
        '      float mo = 1.0 - smoothstep(0.92, 1.0, mr); cover = 0.88*mo; c = c*(1.0 - mo) + vec3(0.95, 0.92, 1.0)*(0.5 + 0.6*lit)*(1.0 - 0.6*cr)*mo; }',
        '    c += vec3(0.7, 0.6, 1.0)*0.25*(1.0 - smoothstep(0.9, 1.5, mr))*step(1.0, mr); }',
        '  gl_FragColor = vec4(c*uA, cover*uA); }'].join('\n') });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 6; pts.visible = false; scene.add(pts);
    const tmat = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uT: { value: 0 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'precision mediump float; uniform float uA, uT; varying vec2 vP;\nvoid main(){ float e = smoothstep(0.45, 1.35, length(vP*vec2(1.0, 0.85)));\n  float cl = 0.5 + 0.5*sin(vP.x*3.1 + vP.y*2.3 + 1.7 + uT*0.03)*sin(vP.y*4.2 - vP.x*1.3 - uT*0.02);\n  vec3 c = mix(vec3(0.09, 0.02, 0.19), vec3(0.62, 0.12, 0.42), e*(0.45 + 0.55*cl)); float a = uA*(0.5 + 0.5*e); gl_FragColor = vec4(c*a, a); }' });
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tmat); tint.frustumCulled = false; tint.renderOrder = 1.5;   // (deep purple space with pink clouds at its edges: behind the tape and the cards, over the Nebula's own picture)
    tint.visible = false; scene.add(tint);
    under = { pts: pts, mat: mat, tint: tint, tmat: tmat };
    return under;
  }
  function underStep(base){
    const R = ghosts.whale, a = ghosts.active && ghosts.kind === 'whale' && R.on ? base*R.sea : 0;
    if(!(a > 0.002)){ if(under){ under.pts.visible = false; under.tint.visible = false; } return; }
    const W = underWater(), U = N.GHOST.WHALE.UNDER;
    W.mat.uniforms.uT.value = ghosts.still ? 0 : ghosts.t; W.mat.uniforms.uA.value = Math.min(1, a*U.LIGHT/0.6); W.mat.uniforms.uPx.value = renderer.getPixelRatio();
    const nebHere = !!(neb.rt && neb.on > 0.01); W.mat.uniforms.uNeb.value = nebHere ? 1 : 0; W.mat.uniforms.tNeb.value = nebHere ? neb.rt.texture : null;   // (its bubbles mirror the Nebula while it is there; else a soft slice of violet space)
    W.tmat.uniforms.uA.value = Math.min(1, a/0.6)*U.TINT; W.tmat.uniforms.uT.value = W.mat.uniforms.uT.value; W.pts.visible = W.tint.visible = true;
  }
  const bclock = boatClock();   // (the sailboat and the whale, in turn)
  // once a frame, after the eye has been placed: the painting of the sentinel or the boat, where it has got to
  function paintedStep(o, e){
    const GS = N.GHOST, on = ghosts.active && (ghosts.kind === 'rider' || ghosts.kind === 'boat' || ghosts.kind === 'whale'), R = ghosts.kind === 'boat' ? ghosts.boat : ghosts.kind === 'whale' ? ghosts.whale : ghosts.rider;
    const base = on && R.on ? ghost.on*ghost.same*(1 - sstep(GS.END[0], GS.END[1], e))*ghosts.shown : 0, show = GS.OPACITY*base*R.a*2.8*(ghosts.kind === 'whale' ? N.GHOST.WHALE.GLASS_LIGHT : 1);   // (the painting is thin, so it is drawn the brighter)
    seaStep(base, o); underStep(base); roadStep(base);
    if(!(show > 0.002)){ if(live) live.mesh.visible = false; return; }
    const L = livePicture(), P = L.pos.array, T = L.uvs.array, isBoat = ghosts.kind === 'boat', isWhale = ghosts.kind === 'whale', clock = ghosts.still ? 2 : ghosts.t;
    // (it moves: painted thirty times a second; where it is moves every frame. The flame horse's gallop is painted
    // every frame when the screen runs slower than about 55 a second (a warm phone): at 40-50 frames a second its
    // thirty-a-second picture came only every other frame, 20-25 strides of its legs a second, and it looked to lag)
    const fdt = L.tAt >= 0 ? Math.max(0, ghosts.t - L.tAt) : 0; L.tAt = ghosts.t;
    if(L.at < 0 || L.of !== ghosts.kind || Math.abs(ghosts.t - L.at) >= 1/31 - (ghosts.kind === 'rider' ? 0.75*fdt : 0)){
      if(isBoat) L.paint.boat(L.g, clock); else if(isWhale) L.paint.whale(L.g, clock); else L.paint.rider(L.g, riderPose(R.gait), clock, R.gait);
      L.tex.needsUpdate = true; L.at = ghosts.t; L.of = ghosts.kind;
    }
    const B = isBoat ? BOAT_BOX : isWhale ? WHALE_BOX : RIDER_BOX, v0 = 1 - (B[3] - B[2])/(B[1] - B[0]);
    for(let c = 0; c < 4; c++){ const X = (c & 1 ? B[1] : B[0])*R.k, Y = (c & 2 ? B[3] : B[2])*R.k; for(let i = 0; i < 3; i++) P[c*3 + i] = R.o[i] + R.x[i]*X + R.y[i]*Y; T[c*2] = c & 1; T[c*2 + 1] = c & 2 ? 1 : v0; }
    L.pos.needsUpdate = L.uvs.needsUpdate = true;
    L.mat.uniforms.uOpacity.value = Math.min(1, show); L.mesh.visible = true;
  }
  function ghostStart(kind, reduce, look){ const v = inView(); ghost.same = 1; return ghosts.start(kind, { c: cam.c, left: v[0], right: v[1], reduce: !!reduce, look: look }); }

  // the film
  const filmMat = new THREE.ShaderMaterial({ vertexShader: FRAME_VS, fragmentShader: FILM_FS, transparent: true, side: THREE.DoubleSide,
    uniforms: { uLightU: { value: 0 }, uHere: { value: 1 }, uGlow: { value: 0 }, uReach: { value: 1 }, uAll: { value: 0 }, uWave: { value: new THREE.Vector2(-9, 0) }, uN: { value: n }, uWinU: { value: FRAME_W }, uWinV: { value: WIN_V }, uWarm: { value: warm }, uLineCol: { value: lineCol }, uFog: { value: fog }, uP: strip.uP, uA: strip.uA, uSpan: strip.uSpan, uStar: dustU, uFloat: { value: new THREE.Vector4() } } });
  const film = new THREE.Mesh(ribbon(-TAIL, n + TAIL, 0.5, 460, false), filmMat);
  film.frustumCulled = false; film.renderOrder = 2; scene.add(film);

  // the frames
  const small = Math.min(root.innerWidth || 1e4, root.innerHeight || 1e4) < N.SMALL_SIDE;
  const PX = small ? N.PIC_SMALL : N.PIC;
  const frames = [], edge = { c: null, g: null, big: null, kept: new WeakMap() };
  const cam = { c: -1, last: 0, t: 0, w: 0, h: 0, dpr: 0, turn: 0, wide: 0, sway: new THREE.Vector3() };   // sway: how far the strip's dance has moved the eye   // c: the place on the strip the eye is at, in frames; wide: how far it has drawn back for the ending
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
  const life = { a: 0, w: 0, pulse: 0, bloom: 0, strings: light.state.strings, quiet: 1, voice: 0, rings: moments.state.rings, drop: -1, beats: 0, beatAge: 9 };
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
    if(wd.show && f.lines.length) paintWords(f.pg, f.lines, cam.t, wd.reduce, PX/400);   // its words, over its picture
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
        if(lost || !names.length) return;
        const name = names.shift(), src = pack && pack[name];
        if(!src){ got(name, false); return next(); }
        const img = new root.Image();
        img.onerror = () => { got(name, false); next(); };
        img.onload = () => {
          if(lost) return;
          let c = null;
          try{
            const r = coverRect(img.naturalWidth, img.naturalHeight);
            c = doc.createElement('canvas'); c.width = Math.round(PX*1.25); c.height = Math.round(c.width*0.75);
            const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
            g.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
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
              const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(c, 0, 0, E, E);
              const d = sg.getImageData(0, 0, E, E).data, lum = new Float32Array(E*E);
              for(let k = 0; k < E*E; k++) lum[k] = 0.299*d[k*4] + 0.587*d[k*4 + 1] + 0.114*d[k*4 + 2];
              sparks = brightSpots(lum, E, E, N.POP.SPOTS).map(p => ({ x: p[0]*400/E, y: p[1]*300/E }))
                .filter(p => !cut || !insideBox(alive.cut.box, p));   // (not on a thing that moves: the sparkle would be left behind)
            }catch(e){ sparks = []; }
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
    for(const f of frames){
      f.S = { scene: SCENES[sc[f.i].s], v: sc[f.i].v };
      wear(f);
      f.photo = ph[f.i] < 0 ? null : photos[ph[f.i]];
      dress(f); outline(f);
      f.painted = false; f.w = 0; f.ph = 0; f.lines = [];   // (a new film: no words on it yet)
      f.life = 0; f.a = 0; f.draw = -1; f.pops = []; f.landed = -1; f.from = -1; f.gph = 0;
    }
  }

  // Stardust: the dots, the glints, the haze and the tiny stars. Built the first
  // time the switch is on (a film with it off never makes them), and not drawn
  // at all while it is off. The dots and the glints are placed by the strip's
  // own curve, so they dance with it; they keep the film's depth (a near part
  // of the strip hides a far one's dots) and are drawn after the frames.
  const DU = N.DUST;
  const dust = { on: 0, t: 0, share: 1, shown: 0, built: false, shim: createShimmer(), drift: createDrift(), dial: createDial(), glints: null, view: [0, 0], viewAt: -1e9,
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

  // Nebula 🌌: layered gas clouds behind everything, and stars of three sizes.
  // Built the first time its switch is on (a film with it off never makes
  // them), and not drawn at all while it is off. The clouds are worked out
  // small, into a picture of their own, and that picture is laid over the
  // whole sky before anything else is drawn; while it is on, Stardust's haze
  // gives way to it.
  const NB = N.NEB;
  const sky = createSkyMood();
  const neb = { on: 0, built: false, t: 0, td: 0, rain: null, sparks: null, eye: 0, swell: createNebSwell(), ray: 0, rayAng: 0.6, petal: 0, petalT: 0, billT: 0, voiceAvg: -1, treb: 0, trebAvg: 0, baby: null, warm: 0, warmTo: 0, probeAt: -1e9, probe: null, rgb: [0, 0, 0],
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
                  uStrip: { value: new THREE.Vector4(0.5, 0.3, 0, 0.14) }, uBand: v3(), uDeep: v3(), uViolet: v3(), uTeal: v3(), uNight: v3(), uRViolet: v3(), uRose: v3(), uCore: v3(), uLook: { value: 0 }, uMood: { value: new THREE.Vector4() }, uMoodFx: { value: new THREE.Vector2(1, 0) } } });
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
    if(!neb.built) return;
    const seen = neb.on > 0.002;
    neb.lay.visible = neb.stars.visible = neb.babies.visible = seen;
    if(!seen){ neb.yaw = null; neb.rain.visible = neb.sparks.visible = false; return; }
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
      neb.strip[3] = Math.max(0.02, Math.min(0.4, Math.abs(nebV.y - nebV2.y)/4));
    }
    u.uStrip.value.set(neb.strip[0], neb.strip[1], neb.strip[2], neb.strip[3]); u.uWide.value = cam.wide;
    // ...and where the page's own words are, if it shows any (o.band: their top and bottom, as shares of the screen from its top)
    { const bd = o.band, k = 1 - Math.exp(-dt/0.6);
      if(bd && bd.bottom > bd.top){ const y = 1 - (bd.top + bd.bottom)/2, hh = (bd.bottom - bd.top)/2;
        if(neb.band[2] < 0.01){ neb.band[0] = y; neb.band[1] = hh; } else { neb.band[0] += (y - neb.band[0])*k; neb.band[1] += (hh - neb.band[1])*k; }
        neb.band[2] += (1 - neb.band[2])*k;
      } else { neb.band[2] += (0 - neb.band[2])*k; if(neb.band[2] < 0.004) neb.band[2] = 0; }
      u.uBand.value.set(neb.band[0], neb.band[1], neb.band[2]); }
    // the eye's turn and travel: each depth slides by its share (a leap, to a new song or back from away, moves nothing)
    camera.getWorldDirection(nebV);
    const yaw = Math.atan2(nebV.x, -nebV.z), pitch = Math.asin(Math.max(-1, Math.min(1, nebV.y)));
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
    neb.lay.material.uniforms.uLevel.value = neb.level;
    const su = neb.stars.material.uniforms; su.uTime.value = neb.t; su.uTwinkle.value = reduce ? 0 : 1; su.uDpr.value = cam.dpr; su.uLevel.value = neb.on;
    // the clouds' own picture (when the page is short of time: every second frame; they are slow)
    neb.turn++;
    if(neb.turn <= 2 || o.quality === undefined || o.quality >= NB.SKIP_UNDER || neb.turn % 2 === 0){
      renderer.setRenderTarget(neb.rt); renderer.render(neb.pass.scene, neb.pass.cam); renderer.setRenderTarget(null);
    }
  }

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

  const fin = createFinale();
  const end = { on: false, turn: null, wave: 0, waveU: -9, swell: 0, glow: 0, fitFor: '', eye: new THREE.Vector3(), aim: new THREE.Vector3() };   // the ending: each frame's turn, and where the eye stands to see the whole film
  const late = [];
  const lp = new THREE.Vector3(), fp = new THREE.Vector3(), aim = new THREE.Vector3(), eye = new THREE.Vector3(), along = new THREE.Vector3(), out = new THREE.Vector3();
  function size(w, h, dpr){
    const budget = Math.min(w, h) < N.SMALL_SIDE ? N.PIXELS_SMALL : N.PIXELS;
    dpr = Math.max(0.5, Math.min(dpr || 1, N.MAX_DPR, Math.sqrt(budget/Math.max(1, w*h))));
    if(w === cam.w && h === cam.h && Math.abs(dpr - cam.dpr) < 0.01) return;
    cam.w = w; cam.h = h; cam.dpr = dpr;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    const aspect = w/h;
    camera.aspect = aspect;
    camera.fov = Math.max(N.FOV, Math.min(84, 2*Math.atan(Math.tan(N.FOV_ACROSS_MIN*Math.PI/360)/aspect)*180/Math.PI));
    camera.updateProjectionMatrix();
    starMat.uniforms.uDpr.value = dpr;
  }
  // The whole film in view: the eye in front of its middle and a little above,
  // as near as shows every frame within END_FIT of the screen (an upright
  // phone's narrow view stands farther back, and at END_DIST's most the
  // strip's two ends run off its sides).
  function wholeFilm(){
    const key = cam.w + 'x' + cam.h;
    if(end.fitFor === key) return;
    end.fitFor = key;
    const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), p = new THREE.Vector3(), pts = [];
    for(let i = 0; i <= n; i++) for(const a of [-0.5, 0.5]){ const q = atRest(i, a, new THREE.Vector3()); pts.push(q); lo.min(q); hi.max(q); }
    const mid = lo.clone().add(hi).multiplyScalar(0.5), dir = new THREE.Vector3(0, 0.2, 1).normalize(), probe = camera.clone();
    let D = N.END_DIST[0];
    for(; D <= N.END_DIST[1]; D += 2){
      end.eye.copy(mid).addScaledVector(dir, D);
      end.aim.copy(mid); end.aim.y += N.END_AIM_UP*D;
      probe.position.copy(end.eye); probe.lookAt(end.aim); probe.updateMatrixWorld(true);
      let fits = true;
      for(const q of pts){ p.copy(q).project(probe); if(Math.abs(p.x) > N.END_FIT || Math.abs(p.y) > N.END_FIT){ fits = false; break; } }
      if(fits) break;
    }
    end.dist = Math.min(D, N.END_DIST[1]);
  }
  // A frame of it, laid into the page's own picture. o: { w, h, dpr, bpm, bass, solo, energy, warm, ending, playing, reduce, quality, silk, ghost, song, dust, voice, surge, pace, stars }
  function frame(ctx, now, o){
    if(lost) throw new Error('Now Light: the 3D picture was lost');
    const dt = cam.last ? Math.max(0, Math.min(0.1, (now - cam.last)/1000)) : 0.016;
    const away = cam.last > 0 && now - cam.last > 1000;    // the scene has been away (another style, a hidden tab): it comes back wherever the song is now
    const gapMs = cam.last ? now - cam.last : 0;           // the real time since the last frame (Stardust's pace guard)
    cam.last = now; cam.t += dt; cam.turn++;
    if(away){ o = Object.assign({}, o, { fresh: true }); cam.c = -1; end.on = false; }
    const reduce = !!o.reduce, L = light.step(dt, o), on = lightOnStrip(L.pos, n);
    on.here *= 1 - L.out;                                  // (gone out for a leap: you skipped, or a new song)
    if(L.out >= 0.999) end.on = false;                     // (a skip inside the ending: its order is reckoned again from where the light comes up)
    if(L.deals !== dealt){ dealt = L.deals; deal(); }      // a new song (or, with no song, the strip's end): a new film, dealt in the dark
    const lpos = on.U - 0.5;                               // the light's place for the frames' looks: read straight along the strip, not as a ring
    size(Math.max(2, Math.round(o.w)), Math.max(2, Math.round(o.h)), o.dpr);

    // the ending: how far into it the song is, and each frame's turn to come up (settled as it begins)
    const e = clamp01(o.ending || 0), fine = o.quality === undefined || o.quality >= 0.75;
    if(e > 0.001){ if(!end.on){ end.on = true; end.turn = endingOrder(on.U, n); } }
    else end.on = false;
    // ...and the last note: a wave of light from the film's first frame to the light, then the light swells (with Reduce Motion: the swell alone)
    { const F = fin.step(dt, e, on.U, L.glow);
      end.waveU = F.U; end.wave = reduce ? 0 : F.wave; end.glow = F.glow;
      end.swell += (F.swell - end.swell)*(1 - Math.exp(-dt/(N.FINALE.SWELL_S/2.5)));
      if(end.swell < 0.001 && !F.swell) end.swell = 0; }
    // the strip's dance: its shape for this moment
    dance.step(dt, { playing: !!o.playing, reduce: reduce, energy: o.energy, solo: o.solo, bass: L.even, beats: L.beats, pace: L.speed, lightU: on.U, here: on.here, ending: e, warm: o.warm });
    // the ghost side: whether one comes now, and where the one that is there has got to
    { const GS = N.GHOST, D = dance.state, to = o.ghost ? 1 : 0;
      if(ghost.on !== to){ ghost.on += (to - ghost.on)*(1 - Math.exp(-dt/GS.FADE_S)); if(Math.abs(to - ghost.on) < 0.004) ghost.on = to; }
      const kind = gclock.step(dt, { on: !!o.ghost, playing: !!o.playing, warm: o.warm, ending: e, loud: D.loud, quiet: D.quietT > 0.5, solo: D.soloT >= N.DANCE.SOLO_HOLD_S, busy: ghosts.active || cam.c < 0 });
      if(kind) ghostStart(kind, reduce);
      const sail = bclock.step(dt, { on: !!o.ghost, playing: !!o.playing, warm: o.warm, ending: e, loud: D.loud, busy: ghosts.active || cam.c < 0 });
      if(sail) ghostStart(sail, reduce);
      if(ghosts.active){
        ghosts.step(dt, cam.c, o.bass);
        const same = ghosts.still === reduce ? 1 : 0;        // (Reduce Motion switched on, or off, while one is there: that one fades away)
        if(ghost.same !== same){ ghost.same += (same - ghost.same)*(1 - Math.exp(-dt/GS.FADE_S)); if(Math.abs(same - ghost.same) < 0.004) ghost.same = same; }
      }
      ghost.opacity = gOpacity.value = ghosts.active ? GS.OPACITY*ghost.on*ghost.same*(1 - sstep(GS.END[0], GS.END[1], e)) : 0;
      const seen = ghost.opacity > 0.002;
      gPuffs.visible = gLines.visible = seen;
      if(seen){
        for(const k of ['position', 'aSize', 'aAlpha', 'aGold']) gPuffGeo.attributes[k].needsUpdate = true;
        for(const k of ['position', 'uv', 'aAlpha']) gLineGeo.attributes[k].needsUpdate = true;
        gLineGeo.setDrawRange(0, ghosts.quads*6);
        gPuffMat.uniforms.uScale.value = canvas.height/(2*Math.tan(camera.fov*Math.PI/360));
      }
    }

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
      const own = k.lit*(0.25 + 0.75*on.here)*f.show, ended = end.on ? endingLit(end.turn[f.i], e, n)*f.show : 0, lit = Math.max(own, ended);
      u.uLit.value = lit; u.uPast.value = k.past; u.uLine.value = N.LINE_LEVEL*(1 - k.past)*(1 - lit)*f.show;
      const drawTo = reduce ? 1 : 1 - sstep(N.DRAW[0], N.DRAW[1], k.d);   // its lines draw in as the light comes near
      f.draw = f.draw < 0 || reduce ? drawTo : f.draw + (drawTo - f.draw)*(1 - Math.exp(-dt/N.DRAW_S));
      u.uDraw.value = f.draw;
      u.uGlow.value = end.wave > 0 ? Math.min(1, end.glow + N.FINALE.GLOW*end.wave*Math.exp(-Math.pow((f.i + 0.5 - end.waveU)/N.FINALE.WIDTH, 2))) : end.glow;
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

    // the light
    const reach = N.REACH + N.BLOOM_REACH*L.bloom;
    filmMat.uniforms.uLightU.value = on.U; filmMat.uniforms.uHere.value = on.here; filmMat.uniforms.uGlow.value = end.glow; filmMat.uniforms.uReach.value = 0.55 + 0.6*reach;
    filmMat.uniforms.uAll.value = N.END_FILM*sstep(0.2, 1, e);
    filmMat.uniforms.uWave.value.set(end.waveU, N.FINALE.FILM*end.wave);
    const lift = sstep(0, 0.5, e);                         // the ending: the dark lifts, so the far frames can be seen coming up
    fog.set(N.FOG[0] + (N.END_FOG[0] - N.FOG[0])*lift, N.FOG[1] + (N.END_FOG[1] - N.FOG[1])*lift);
    // the eye: it keeps a place of its own on the strip, and that place goes after the light's
    const first = cam.c < 0;
    if(first || on.here < 0.04) cam.c = on.U;              // (while the light is out, in the dark: it is at the strip's beginning, and does not travel back along the strip)
    else {
      const step = (on.U - cam.c)*(1 - Math.exp(-dt/N.FOLLOW_TAU)), most = N.FOLLOW_MAX*dt;
      cam.c += Math.max(-most, Math.min(most, step));
    }
    atRest(cam.c - 1.5, 0, along); atRest(cam.c + 1.5, 0, fp);   // which way the strip runs there at rest (over three frames, so its banking does not turn the eye; nor does its dance)
    along.subVectors(fp, along).setY(0).normalize(); out.set(-along.z, 0, along.x);
    atRest(cam.c, 0, fp);
    at(cam.c, 0, lp).sub(fp);                              // the dance has moved the strip this far from there: the eye goes with it, in part and slowly
    if(first) cam.sway.copy(lp); else cam.sway.lerp(lp, 1 - Math.exp(-dt/N.DANCE.EYE_S));
    fp.addScaledVector(cam.sway, N.DANCE.EYE);
    const tall = clamp01(cam.h/Math.max(1, cam.w) - 1);   // 0 on a screen as wide as tall or wider, 1 at twice as tall
    eye.copy(fp).addScaledVector(out, N.EYE_DIST + (N.EYE_DIST_TALL - N.EYE_DIST)*tall); eye.y += N.EYE_UP;
    if(!reduce){ eye.addScaledVector(along, N.DRIFT[0]*Math.sin(cam.t*Math.PI*2/N.DRIFT_S[0])); eye.y += N.DRIFT[1]*Math.sin(cam.t*Math.PI*2/N.DRIFT_S[1]); }
    aim.copy(fp); aim.y += N.AIM_UP;
    // ...and through the ending it draws back, slowly, until the whole film is in view (not with Reduce Motion)
    const wideTo = reduce ? 0 : sstep(N.END_WIDE[0], N.END_WIDE[1], e);
    if(first) cam.wide = wideTo; else cam.wide += (wideTo - cam.wide)*(1 - Math.exp(-dt/1.2));
    if(cam.wide < 0.0005 && wideTo === 0) cam.wide = 0;
    if(cam.wide > 0){ wholeFilm(); const w = cam.wide*cam.wide*(3 - 2*cam.wide); eye.lerp(end.eye, w); aim.lerp(end.aim, w); }
    camera.position.copy(eye); camera.lookAt(aim);
    at(on.U, 0, lp);
    const back = tmpT.copy(lp).sub(eye).normalize();       // the glow sits a little behind the film, as seen from the eye
    const g = on.here;
    glow.position.copy(lp).addScaledVector(back, 0.5);
    const far = cam.wide;                                  // seen from far off (the ending), the light is drawn larger, so it is still a light
    const big = 1 + N.FINALE.SWELL*end.swell;              // the last note: it swells
    glow.scale.setScalar(filmH*(2.5 + 1.1*L.glow + 1.6*L.bloom)*(1 + 0.7*far)*big);
    glow.material.opacity = g*Math.min(1, 0.54 + 0.4*L.glow + 0.2*end.swell);
    bloomS.position.copy(lp);
    bloomS.scale.setScalar(filmH*(3 + 6*L.bloom));
    bloomS.material.opacity = g*overLight(L.bloom);
    starMat.uniforms.uTime.value = cam.t; starMat.uniforms.uTwinkle.value = reduce ? 0 : 0.3;
    paintedStep(o, e);
    trailStep(dt, o, L, on, e, reduce);
    nebStep(dt, o, L, on, e, reduce);
    lstStep(dt, o, L, on, e, reduce);
    dustStep(dt, gapMs, o, L, e, reduce);

    renderer.render(scene, camera);
    ctx.drawImage(canvas, 0, 0, o.w, o.h);
    if(on.here < 0.999 && N.END_DARK && cam.wide < 0.999){ // the strip's end: a slow dip to dark, and back (not while the whole film is in view: the eye is not going anywhere)
      ctx.fillStyle = 'rgba(2,3,10,' + (N.END_DARK*(1 - on.here)*(1 - cam.wide)).toFixed(3) + ')';
      ctx.fillRect(0, 0, o.w, o.h);
    }
    return L;
  }
  function dispose(){
    scene.traverse(ob => {
      if(ob.geometry) ob.geometry.dispose();
      if(ob.material){ for(const k in (ob.material.uniforms || {})){ const v = ob.material.uniforms[k].value; if(v && v.isTexture) v.dispose(); } if(ob.material.map) ob.material.map.dispose(); ob.material.dispose(); }
    });
    if(neb.rt) neb.rt.dispose();
    if(neb.pass){ neb.pass.scene.traverse(ob => { if(ob.geometry) ob.geometry.dispose(); if(ob.material) ob.material.dispose(); }); }
    renderer.dispose();
    try{ renderer.forceContextLoss(); }catch(e){}
    canvas.width = canvas.height = 0;
    for(const r of made){ const c = r.deref(); if(c) c.width = c.height = 0; }   // the cards, frames, ghosts and the rest: given back now, not whenever Safari collects
    made.length = 0;
    lost = true;
  }
  pictures();
  return { frame: frame, kick: function(ratio){ light.kick(ratio); ghosts.beat(); }, setPhotos: setPhotos, dispose: dispose, ok: () => !lost, light: light.state, canvas: canvas,
           dotsAt: () => dust.dial.at(), dotsBack: i => dust.dial.back(i),   // Stardust's dial: the step it is on, and given back to one (createDial)
           debug: { frames: frames, deal: deal, dealer: dealer, camera: camera, cam: cam, end: end, at: at, atRest: atRest, dance: dance, pitch: pitch, filmH: filmH, silk: silk, renderer: renderer,
                    ghosts: ghosts, ghostClock: gclock, ghost: ghost, boatClock: bclock, ghostStart: ghostStart, inView: inView, dust: dust, neb: neb, sky: sky, trail: trail, stars: lst } };
}

const api = { NOWLIGHT: NOWLIGHT, chaseStep: chaseStep, SCENES: SCENES, PAINTED: PAINTED, PICTURES: PICTURES, ALIVE: ALIVE, STILL: STILL, sceneOf: sceneOf, paceFor: paceFor, frameLook: frameLook, lightOnStrip: lightOnStrip, storyAt: storyAt, endingEye: endingEye, overLight: overLight, eyeEase: eyeEase, createEyeEase: createEyeEase, journeyPlan: journeyPlan, journeyAt: journeyAt, journeyStory: journeyStory, createBag: createBag, createDealer: createDealer, pictureOrder: pictureOrder, createFinale: createFinale, createLight: createLight, createMoments: createMoments, trailLen: trailLen, trailAt: trailAt,
              starSeed: starSeed, starLayout: starLayout, starLinks: starLinks, starBox: starBox, starsLit: starsLit, starEnding: starEnding, lanternAt: lanternAt, lanternSecs: lanternSecs, createStarSky: createStarSky,
              PATH: PATH, STRIP_M: STRIP_M, SHAPES: SHAPES, pathCurve: pathCurve, stripBase: stripBase, createDance: createDance, crAt: crAt,
              GHOST_TRAIN: GHOST_TRAIN, GHOST_RIDER: GHOST_RIDER, RIDER_BONES: RIDER_BONES, riderPose: riderPose, boatClock: boatClock, GALLOP: GALLOP, gallopAt: gallopAt, GHOST_CELL: GHOST_CELL, ghostCell: ghostCell, ghostClock: ghostClock, createGhosts: createGhosts,
              silkLevels: silkLevels, silkPhases: silkPhases, silkWater: silkWater, silkGold: silkGold, silkSpecks: silkSpecks, silkDustAt: silkDustAt, SILK_F: SILK_F,
              dustLayout: dustLayout, dustHoles: dustHoles, dustInPicture: dustInPicture, dustLevel: dustLevel, createShimmer: createShimmer, glintLayout: glintLayout, createGlints: createGlints, createDrift: createDrift, createDial: createDial, hazePixels: hazePixels,
              nebWarmth: nebWarmth, nebColours: nebColours, nebShade: nebShade, nebWords: nebWords, createNebSwell: createNebSwell, nebBabies: nebBabies, nebSize: nebSize, nebStars: nebStars, nebFS: nebFS, SKY_MOODS: SKY_MOODS, skyKey: skyKey, skyScores: skyScores, skyBlend: skyBlend, createSkyMood: createSkyMood, skyPace: skyPace, skyRain: skyRain, skySparks: skySparks,
              FRAME_W: FRAME_W, WIN_V: WIN_V, TAIL: TAIL,
              photoPlan: photoPlan, coverRect: coverRect, photoEdges: photoEdges, paintPhoto: paintPhoto, paintCard: paintCard, cutOut: cutOut, glowOut: glowOut, LINES: LINES, MORE: MORE, traceAt: traceAt, goldAt: goldAt, smartLines: smartLines, moveAt: moveAt, storyFrom: storyFrom, STILL_PART: STILL_PART, strokePoints: strokePoints, neonDraw: neonDraw, brightSpots: brightSpots, popLevel: popLevel, fitPhoto: fitPhoto, wordsLayout: wordsLayout, wordIn: wordIn, wordsMoving: wordsMoving, paintWords: paintWords, endingOrder: endingOrder, endingLit: endingLit, create: create };
if(typeof module === 'object' && module.exports) module.exports = api; else root.NowLight = api;
})(typeof window !== 'undefined' ? window : this);
