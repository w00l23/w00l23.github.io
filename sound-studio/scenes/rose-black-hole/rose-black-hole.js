// Rose Black Hole 🌹 — a romantic black hole that slow-dances with the song.
//
// The look is Deep Field's rose black hole (w00l23/deep-field, black-hole/):
// one ray of light per pixel, traced backwards around a non-spinning black
// hole, so the disk's far side arches over the top and its underside shows
// below, as the real thing would. The rose, pink and warm gold are that
// page's own. The shader here is the same one, with three changes so it fits
// a studio frame:
//   the stars    are not in the shader any more: they are a flat sky, baked
//                once as a tile at the screen's own pixels. It leans and
//                slides as the eye moves, and the disk hides what is behind it
//   the disk     its far side arched over the hole, its haze: traced at the
//                window's size in points (half a Retina screen's pixels each
//                way; a phone a little finer), a solid picture of light on
//                black, added to the stars as light. About 4 ms a frame on
//                an M-series laptop. A streak thinner than one of its pixels
//                is left out (not drawn as dots). The dial below traces it
//                smaller when frames run long, down to the soft half-size
//                picture (about 1.5 ms) it first shipped with.
//   the ring     the thin bright line at the shadow's edge is drawn as a
//                true circle over the disk, crisp at any size (its soft
//                rose halo stays in the shader)
// Drawn with plain WebGL in a small picture of its own, which is laid into
// the studio's canvas each frame (so a take, Vision, Pop, the FX pad and the
// postcard see it as they see any room). Nothing is loaded from anywhere.
//
// THE DANCE. Everything is eased, in seconds; nothing answers a single kick,
// and nothing changes direction more than three times a second (createGate).
//   the tempo    the disk sways like breathing: one slow tilt and roll every
//                eight beats (sixteen in a quick song), nine seconds a breath
//                with no tempo to go by
//   the bass     the warm haze round the disk swells and softly fades, and
//                every band of the disk flows up to SPIN faster (taken up
//                over a phrase, never a beat)
//   the voice    the photon ring glows softer and brighter with the singer,
//                against the voice's own last few seconds: a heartbeat
//   the ring's colour   its thin line and the black just inside it carry
//                flowing, iridescent colour, like oil on metal: pink leads,
//                then slowly round all the colours and home to pink
//                (createIris). The bass: the flow a little faster. A chorus:
//                richer. Small glints slide along it.
//   the treble   small rose petals drift round the disk and spiral in; more
//                of them, and brighter, as the top of the song fills
//   a chorus     the whole picture turns a little warmer (more gold), and the
//                eye rises over the disk and draws closer, over a few seconds;
//                in a quiet part it sinks toward the disk's edge and draws back
//   the eye      goes slowly round the hole (once in four minutes; quicker on
//                a lively song), and leans in a little with each swell of the
//                bass. With nothing playing it waits a little way off; a song
//                draws it in. At a big change in the song (a chorus or a drop
//                landing) it takes one of its moments, in turn, each a slow
//                move of some twenty seconds, counted in beats, and home again:
//                  over the rose   it climbs high above the disk, and the rings
//                                  open like a rose seen from above
//                  the fall        a slow glide in toward the ring, the dark
//                                  growing, and back out
//                  the waltz       the picture leans to one side, then the other
//                  the blade       (a long quiet part) down to the disk's edge:
//                                  a thin line of light, the arch standing tall
//                One at a time, never cut short, gentler with lyrics on (and
//                the ring's top never goes up behind the words). See createCamera.
//   the ending   in the last ten seconds a soft gold flare swells and the eye
//                draws back and rises; it is calm again by the last note
// The Colour mood turns the outer disk's colour toward its own (TINT), the rim
// furthest, the cool way only: the outside is always pink to violet, never
// orange. The orange is on the inside only: the gold inner edge, which a warm
// album cover (the page's `core`) carries a little further out. The ring and
// the haze stay, so it is always a rose black hole.
// With lyrics on, the page lifts the words to just above the ring (wordsY),
// so the ring shows.
// With Reduce Motion: the sway is very slow and small, the glow, the ring and
// the petals hold steady, the eye keeps its seat (no moments, no going round,
// no drawing closer), and the ending's flare is half as strong.
//
// THE COST. The trace is the cost, and it goes with the number of pixels
// traced. The scene keeps a dial of its own (createDial): when frames run
// long the disk is traced a step smaller, four steps, and only after those
// are fewer petals drawn; the studio's governor asks the dial first, and
// shrinks the whole canvas only when the dial has nothing left to give. When
// frames have been clean for a while it climbs back the same way.
//
// The small hash that seeds the disk's streaks follows Dave Hoskins'
// "Hash without Sine" (MIT licence), as in Deep Field.
(function(root){
'use strict';

const TAU = Math.PI*2, DEG = Math.PI/180;
const B_CRIT = 2.598076;             // 3*sqrt(3)/2: the edge of the shadow, in Schwarzschild radii
const R_IN = 2.9;                    // the disk's inner edge (the shader's own R_IN)
const TURN_S = 3600;                 // the gas clock's one turn, seconds (every band goes round a whole number of times in it)
const BANDS = 13, BAND_LR0 = 0.9;    // the disk's bands: this many to each e-fold of radius (about eighteen from the inner edge to the rim), counted from this log-radius

const ROSE = {
  // --- the eye ---
  DIST_WIDE: 21, DIST_TALL: 25,      // ← how far the eye is from the hole, on a wide screen and on a tall one (Schwarzschild radii)
  PITCH: 11,                         // ← degrees above the disk
  YAW: 0.6,                          // which side the bright, approaching gas is on (radians)
  CLOSER: 0.14,                      // ← a chorus: this share nearer
  // --- the eye's moments (the camera goes with the song) ---
  RISE: 7, SINK: 3.5,                // ← degrees the eye rises over the disk as the song lifts (a chorus), and sinks toward its edge in a quiet part
  FAR: 0.07,                         // ← a quiet part: this share farther
  FOLLOW_S: 2.5,                     // seconds for the eye to follow the song's rise and fall
  LEAN: [0.018, 0.034],              // ← the bass: the eye leans in this share with each swell of the glow, on a calm song … on a lively one (0: never)
  CIRCLE_DIR: -1,                    // which way round: -1 the eye travels to its right (against the gas, so every band is seen to flow), 1 to its left
  CIRCLE_S: [240, 150],              // ← seconds for the eye to go once round the hole: on a calm song … on a lively one (0: it stays on one side)
  CIRCLE_IDLE_S: 420,                // ...and with nothing playing
  CALM_BPM: 100, LIVELY_BPM: 125,    // at or under the first a song is calm; by the second (and loud) it is lively
  // A big change in the song (a chorus or a drop landing) starts one of these, in turn; a long quiet part starts 'blade'.
  // Each is added to where the eye is: degrees of height and of lean, and the share nearer. One at a time, never cut short.
  MOMENT: {
    rose:  { beats: 32, pitch: 34,   roll: -5, closer: -0.05 },              // ← over the rose: the eye climbs high above the disk, and its rings open like a rose seen from above
    fall:  { beats: 32, pitch: -3,   roll: 4,  closer: 0.34 },               // ← the fall: a slow glide in toward the ring, the dark growing, and back out
    sweep: { beats: 32, pitch: 0,    roll: 0,  closer: 0.10, arc: 50 },      // ← the sweep: the eye flows on to the right, this many degrees further round the hole than it would have gone, a little nearer (Gentle's own; not in the turn below)
    waltz: { beats: 32, pitch: 5,    roll: 10, closer: 0.05, swing: true },  // ← the waltz: the whole picture leans to one side, then the other, once
    blade: { beats: 24, pitch: -6.5, roll: 5,  closer: -0.10 },              // ← the blade: down to the disk's edge and a little back: a thin line of light, the arch standing tall
  },
  MOMENT_ORDER: ['rose', 'fall', 'waltz'],
  MOMENT_MIN_S: 14, MOMENT_MAX_S: 26,   // ← a moment's length is counted in beats, and kept between these
  MOMENT_IN: 0.36, MOMENT_OUT: 0.42,    // the shares of its time spent arriving and leaving
  MOMENT_REST_S: 9,                     // ← at least this long at home between two
  MOMENT_AUTO_S: 38,                    // ← a song with no big change for this long: the next moment starts by itself
  QUIET: 0.36, QUIET_S: 5,              // a quiet part: the song this far under its own usual, for this long
  WORDS_MOMENT: 0.55,                   // ← with lyrics on, a moment is this share of itself (the words stay over a calmer picture)
  IDLE_FAR: 0.2, IDLE_LOW: 2,           // ← with nothing playing the eye waits this share farther off and this much lower; a song draws it in
  IDLE_S: 2.2,
  LEAVE_FAR: 0.28, LEAVE_RISE: 9,       // ← the ending: over its last seconds the eye draws back this share and rises this much
  EYE_S: 0.35,                          // everything the eye does is eased through this once more: nothing starts or stops at once
  PITCH_MIN: 3.8, PITCH_MAX: 58, ROLL_MAX: 14, NEAREST: 0.38, FARTHEST: -0.6,
  // How much the eye moves at all (the page's 🎥 Camera button). Each is a share of what is set above.
  //   still   the eye keeps its seat: a very small, slow lean, nothing else. The light does the dancing.
  //   gentle  the way one films someone beautiful: the best angle, held. No up and down at all (tilt 0): the eye only
  //           flows to the right round the hole and comes closer. Closer as the song lifts; and at a real big change
  //           one slow move, in turn: the fall (a glide in toward the ring) or the sweep (further round to the right).
  //           No lean on the bass, no rise, no dip, no waltz.
  //   full    all of it, up and down too
  // `tilt` is the share of everything that moves the eye up or down or leans it for a moment.
  DANCE: {
    still:  { sway: 0.4, tilt: 0, circle: 0,    follow: 0, lean: 0, moment: 0,    slow: 1,   idle: 0,   leave: 0,   only: [],                rest: 9,  auto: false, quiet: false },
    gentle: { sway: 0.4, tilt: 0, circle: 0.75, follow: 1, lean: 0, moment: 0.75, slow: 1.3, idle: 0.5, leave: 0.5, only: ['fall', 'sweep'], rest: 30, auto: false, quiet: false },
    full:   { sway: 1,   tilt: 1, circle: 1,    follow: 1, lean: 1, moment: 1,    slow: 1,   idle: 1,   leave: 1,   only: null,              rest: 9,  auto: true,  quiet: true },
  },
  DANCE_S: 1.5,                         // seconds to ease from one to another
  STAR_SLIDE: 0.6,                      // ← the stars slide this share of the eye's true turning (1: a real sky; 0: they hold still)
  // --- the sway (the tempo) ---
  SWAY_PITCH: 2.4, SWAY_ROLL: 1.5,   // ← degrees each way
  SWAY_BEATS: 8,                     // one breath is this many beats (doubled or halved to stay between the two below)
  SWAY_MIN_S: 5, SWAY_MAX_S: 12,     // ← a breath is never quicker or slower than this
  SWAY_REST_S: 9,                    // a breath with no tempo to go by
  SWAY_TEMPO_S: 4,                   // seconds for the sway to take up a new tempo
  SWAY_IDLE: 0.6,                    // the share of the sway left with nothing playing
  // --- the glow (the bass) ---
  GLOW_UP_S: 0.32, GLOW_DOWN_S: 1.4, // ← it swells over the first, fades over the second
  GLOW_HOLD_S: 0.7,                  // a kick is over in a tenth of a second: what it asked for is kept this long, so the swell has time to rise
  GLOW_REST: 0.22,                   // the glow with nothing playing
  GLOW_MID: 0.45, GLOW_GAIN: 6.5, GLOW_AVG_S: 3,   // ← with a song: where it sits, and how far the bass moves it from there, read against the bass's own last few seconds (a mastered song's bass is always near full: only its rise and fall is a swell)
  GLOW_HAZE: 0.7, GLOW_DISK: 0.12,   // ← at full glow the haze is this much brighter, and the disk
  FLOW_LAP_S: 30,                    // ← seconds for the disk's inmost band to go once round. Every band further out is slower by Kepler's law (twice as far: 2.8 times as long), so the rim takes about four minutes
  // Some of the disk's bands are purple, so the routes can be told apart (and each seen to flow at its own speed).
  PURPLE: [0.40, 0.20, 1.0],         // ← their colour (linear light; a third of the Colour mood's rim colour is mixed in)
  PURPLE_FROM: 0.56,                 // ← how many: 0 nearly every band … 1 none (about one in three as it is)
  PURPLE_RIM: 0.35,                  // ← the share of it left toward the rim
  PURPLE_MIX: 0.8,                  // ← how purple (the share of the band's own rose that gives way)
  PURPLE_DEEP: 0.22,                 // ← and how much deeper than the rose beside it (so it reads as purple, not as white)
  SPIN: 0.3,                         // ← with the bass at its fullest every band flows this much faster
  SPIN_S: 1.6,                       // ...taken up over this many seconds: the flow swells with a phrase, never with a single beat
  // --- the ring (the voice) ---
  RING_UP_S: 0.3, RING_DOWN_S: 0.9,
  RING_AVG_S: 5,                     // the voice is read against its own last few seconds
  RING_BEHIND: 0.4,                  // the ring where the near side of the disk passes in front of it
  RING_REST: 0.55, RING_LOW: 0.34, RING_HIGH: 1.0,   // ← its light at rest, at its softest, at its brightest
  RING_GAIN: 4.5,
  // --- the ring's living colour (flowing, iridescent: oil on metal with light inside it) ---
  IRI_CYCLE_S: 72,                   // ← seconds for the ring to go once round all the colours and back to pink
  IRI_HOME: 0.36,                    // ← the share of that it rests at pink (pink leads)
  IRI_SPREAD: 34, IRI_SPREAD_CHORUS: 62,   // ← degrees of other colours flowing either side of the leading one (a chorus: richer)
  IRI_SAT: 0.80, IRI_SAT_CHORUS: 1.0,      // ← how deep the colours are
  IRI_FLOW: [0.35, 0.23, 0.5, 0.14], // how fast the pattern drifts round the ring (radians a second, its four waves)
  IRI_BASS: 0.6,                     // ← at full bass glow the colours flow this much faster (they ease back with the glow)
  IRI_MOOD: 0.4,                     // ← how far patches of the ring lean toward the Colour mood's colour (0: not at all)
  IRI_IN: 0.20,                      // ← how far into the black the colour reaches (share of the shadow's radius)
  IRI_GAIN: 0.55,                    // ← how bright the colour in the black is
  IRI_STOPS: 72,                     // the ring's line is painted in this many colours round
  GLINTS: 3,                         // ← small bright glints sliding along the ring
  GLINT_BRIGHT: 0.8,
  // --- the petals (the treble) ---
  PETALS: 64, PETALS_PHONE: 34,      // ← how many, at most
  PETAL_UP_S: 0.5, PETAL_DOWN_S: 1.8,
  PETAL_BORN: 1.2,                   // a petal is born again up to this far beyond PETAL_OUT (so they do not all arrive together)
  PETAL_OUT: 13.5, PETAL_IN: 4.4,    // where one is born and where it is gone (radii)
  PETAL_DRIFT: 0.3,                  // ← radii a second inward (more with the treble)
  PETAL_BRIGHT: 0.6,                 // ← the petals' dimmer
  PETAL_WORDS: 0.3,                  // a petal behind the lyrics keeps this share of its light
  // --- a chorus ---
  CHORUS_IN: 0.52, CHORUS_FULL: 0.76, WARM_S: 2.5,
  WARM: 0.6,                         // ← how far a chorus turns the picture toward gold
  // --- the ending ---
  FLARE_FROM_S: 10, FLARE_FULL_S: 5, // the flare swells between these (seconds before the last note)...
  FLARE_FADE_S: 3.8, FLARE_CALM_S: 0.6,   // ...and fades between these
  FLARE_MIN_SONG_S: 45,              // a song shorter than this has no ending
  FLARE: 1,                          // ← 0: no flare
  FLARE_REDUCE: 0.5,
  // --- the colour mood ---
  TINT: 0.4,                         // ← how far the outer disk's colour turns toward the Colour mood's (0: not at all)
  TINT_REACH: [0.3, 1.0, 1.5],       // ...at the rose band, the mauve band and the rim: the rim turns furthest (times TINT)
  WORDS_CLEAR: 1.1,                  // ← the words keep above the ring's top by this share of its radius (1: touching it)
  WARM_MOOD: [20, 110],              // a mood whose hue is in here (orange, gold, yellow) is a warm one: it never tints the outer disk, which stays pink
  CORE: 0.07, CORE_WIDE: 0.12,       // ← a warm album cover: the inner edge's orange holds this much further out before the rose begins, and the rose is full this much later (shares of the disk). The inside only.
  TINT_S: 1.2,
  // --- Reduce Motion ---
  REDUCE_SWAY: 0.3, REDUCE_SLOW: 4,  // the sway's share and how many times slower
  REDUCE_SPIN: 0.25,                 // the gas's turning
  REDUCE_GLOW: 0.35, REDUCE_RING: 0.6, REDUCE_PETALS: 0.4,   // held steady at these
  REDUCE_FLOW: 0.12, REDUCE_CYCLE: 0.3,   // the ring's colours: a very slow drift (and no glints)
  // --- nothing flickers ---
  TURN_S: 0.36,                      // a light may change direction once in this long: under three times a second
  // --- the cost ---
  TRACE_PX: 1500000, TRACE_PX_PHONE: 440000,  // ← pixels traced a frame at the dial's top (a laptop's window at its full size in points; a phone a little over its own)
  TRACE_MIN: 0.3,
  TWO_STEP: 2.2,                     // stretched further than this to reach the screen, the trace goes up in two steps                    // never coarser than this many traced pixels per point
  DIAL_EXTRAS: [1, 0],                    // the dial: first of all the bent stars and the sparks at the edge go (the newest, least missed)...
  DIAL_GLINTS: [1, 0],                    // ...then the ring's glints...
  DIAL_TRACE: [1, 0.7, 0.5, 0.35, 0.25],  // ...then the share of those pixels (its last step is the soft half-size picture it used to start from)...
  DIAL_PETALS: [1, 0.6, 0.3],             // ...and only then the share of the petals
  DIAL_PETAL_S: 1.2, DIAL_CHECK_MS: 1500, DIAL_CLEAN: 1.045, DIAL_CALM_S: 6, DIAL_WAIT_MS: 2500, DIAL_RUN_MS: 2200,
  OPEN_S: 1.4, OPEN_AFTER_S: 4,                       // it comes out of the dark over this long
  // the ride: Fall in (see createRide). Seconds from its start, unless said.
  RIDE_DIVE_S: 3.4,                  // ← the eye eases toward the ring over this long
  RIDE_OPEN_AT_S: 2.2, RIDE_OPEN_S: 1.6,   // the black opens into the tunnel from here, over this long
  RIDE_HOME_AT_S: 8.0, RIDE_OUT_S: 3.0,    // ← the way home begins here and takes this long (the whole ride: the two together, 11 s)
  RIDE_CLOSE_S: 1.6,                 // the tunnel closes over this long, under the gold light
  RIDE_FLASH_AT_S: 7.1, RIDE_FLASH_UP_S: 1.1, RIDE_FLASH_DOWN_S: 1.8,   // the gold light: one slow swell, up and down
  RIDE_FLASH: 0.4,                   // ← how strong it is (soft: under half)
  RIDE_NEAR: 5.6, RIDE_ZOOM: 0.36,   // at the ring: how far the eye is (radii), and the share of its field of view left
  RIDE_BACK: 0.42,                   // the way home starts from this share of the dive
  RIDE_TRACE: 0.6,                   // the share of the trace's pixels at the deepest (the picture is stretching, which hides it; it keeps the dive's cost level)
  RIDE_QUIT_S: 0.55,                 // let go early (the song's ending near, another style): it all eases home at this pace
  RIDE_END_S: 12.5,                  // a ride is let go when the song has less than this left: the ending's flare is the song's own
  RIDE_REDUCE_S: 3,                  // Reduce Motion: no dive, a crossfade this slow to the curtains and back
  RIDE_REDUCE_FLASH: 0.4, RIDE_REDUCE_PACE: 0.25,
  CORDS: 24, CORDS_PHONE: 18,        // ← the tunnel's cords of light (three to a curtain)
  CORD_PACE: 0.085,                  // ← tunnel lengths a second (one cord takes about 15 s from the far dark to past the eye)
  CORD_BASS: 0.25,                   // ← the bass: up to this much faster
  CORD_LEN: 0.55,                    // a cord's length, as a share of the tunnel
  CORD_SWAY: 0.11,                   // ← radians each way: the aurora's wave
  CORD_HUE: [316, 343],              // pink: orchid to rose, never red
  CORD_BRIGHT: 1,                    // ← the cords' dimmer
  CORD_WORDS: 0.5,                   // the tunnel behind the lyrics is dimmed by this share
  SPARK_BRIGHT: 0.85,                // ← the treble's sparkles
  DIAL_CORDS: [1, 0.66, 0.42],       // the dial, during a ride: the cords give first of all (and the sparkles with the first step)
  STAR_AREA: 2300,                   // one star to this many square points
  // --- the song's moments (see createStage): the jets, the star, the twin. One at a time, each eased from end to end. ---
  STAGE_REST_S: { jets: 8, fall: 6, twin: 20 },   // ← at least this long with nothing on, after each
  STAGE_QUIT_S: 0.6,                 // let go early (a ride asked for, the ending near, the postcard): it eases out over this long
  STAGE_END_S: 2,                    // a moment is over this long before the ending's flare begins (and before a ride that goes by itself)
  // the jets: two soft pink beams from the poles, at a big section landing
  JET_UP_S: 1.2, JET_HOLD_S: 2.5, JET_DOWN_S: 4.3,   // ← they swell, hold, and fade (8 s in all)
  JET_LEN: 0.36, JET_WIDE: 0.17,     // ← how long and how wide, at the most (shares of the screen's short side)
  JET_TALL: 1.6,                     // on a tall screen (a phone held upright) they may be up to this many times longer: there is the room
  JET_BRIGHT: 0.62,                  // ← their dimmer
  JET_FOOT: 0.6,                     // the lower one, which leaves behind the near side of the disk, keeps this share
  JET_KNOTS: 3, JET_KNOT_S: 3.4,     // soft knots of light travel out along each, one every little while: this long from the hole to the tip
  JET_WORDS: 0.32,                   // where a jet passes behind the lyrics it is dimmed by this share
  // the star: a small warm star waits on a slow orbit; at a big section landing it stretches along its path and falls in
  STAR_R: 9.5, STAR_END: 3.0, STAR_Y: 0.5,   // its orbit, where it is gone, and its height over the disk (radii)
  STAR_PACE: 2.5,                    // ← how fast it goes round (1: as a petal does; at 2.5, once in about 35 s)
  STAR_FIRST_S: 12, STAR_AGAIN_S: 14,   // ← it first comes this long into a song, and again this long after one has fallen
  STAR_IN_S: 3,                      // it comes (and goes) over this long
  STAR_FALL_S: 3.6,                  // ← the fall
  STAR_STRETCH: 4.5,                 // ← how many times its own length it is drawn out as it falls
  STAR_SWIRL: 3,                     // falling, it goes round up to this much faster
  STAR_BRIGHT: 0.9, STAR_TRAIL: 6,   // ← its dimmer; how many faint lights follow it as it falls
  GULP_UP_S: 0.5, GULP_DOWN_S: 1.3, GULP: 0.14,   // the ring's light swells this much, once, as the star is taken
  // the twin: in a chorus a small second black hole glides in, the two go once round each other, and it drifts away
  TWIN_IN_S: 6, TWIN_OUT_S: 8,       // ← it arrives and leaves over this long
  TWIN_BEATS: 16, TWIN_MIN_S: 12, TWIN_MAX_S: 18,   // ← once round is this many beats, kept between these
  TWIN_SIZE: 0.3,                    // ← its shadow, as a share of the hole's own
  TWIN_FAR: 3.4, TWIN_FAR_OUT: 7.5,  // how far from the hole it dances, and where it comes from (the hole's shadow radii); never beyond TWIN_FAR_SCREEN of the screen's width
  TWIN_FAR_SCREEN: 0.40,
  TWIN_FLAT: 0.38,                   // its orbit lies in the disk's plane: this much as tall as it is wide
  TWIN_LEAN: 0.015,                  // ← the hole itself leans this share of the short side the other way: the two go round each other
  TWIN_WARM: 0.5, TWIN_CHORUS_S: 3,  // a chorus this full, for this long, brings it...
  TWIN_REST_S: 60,                   // ← ...and not again for this long
  TWIN_BRIGHT: 0.85,
  // --- the space round it: the stars bent by the hole, the petals' time, the sparks at its edge ---
  // lensing: the brighter stars near the hole are shown where its gravity bends their light to (a point lens: pushed
  // outward round it, and drawn out along the ring the nearer they pass), and the bending breathes with the bass
  LENS_E: 1.2,                       // ← how strong: the ring a star straight behind the hole would be spread into (the hole's shadow radii)
  LENS_REACH: 3.6,                   // only stars nearer than this are bent (shadow radii); the bending is nothing by there
  LENS_BASS: 0.24,                   // ← the bass: the bending this much stronger at full glow, this much weaker at none (around its middle)
  LENS_UP_S: 0.45, LENS_DOWN_S: 1.1, // ...eased again after the glow's own easing: a slow swim, never a kick
  LENS_LUM: 0.16,                    // stars at least this bright are bent (the faintest keep their places: they cannot be told)
  LENS_ARC: 2.2,                     // a star is drawn out along the ring at most this many times its width
  LENS_REDUCE: 0.25,                 // Reduce Motion: the bass moves it this share (the glow is held steady there anyway)
  // time stretch: in a quiet part the petals near the ring slow, as time does by a black hole
  STRETCH_MIN: 0.3,                  // ← right by the ring, in a quiet part, a petal's time runs at this share of its pace
  STRETCH_REACH: 4.5,                // it begins this far out from where a petal is gone (radii)
  STRETCH_S: 3,                      // seconds to ease in and out
  STRETCH_REDUCE: 0.5,               // Reduce Motion: half as deep
  // sparks: faint sparks leave the edge of the shadow and fade, more of them on each out-breath of the sway
  SPARKS: 18, SPARKS_PHONE: 10,      // ← how many, at most
  SPARK_S: [3.4, 5.6],               // ← each one's life: one slow rise and fade, this long
  SPARK_OUT: [0.30, 0.75],           // how far it drifts out from the edge (shadow radii)
  SPARK_CURL: 0.5,                   // ...and round it, the way the gas goes (radians)
  SPARK_LIGHT: 0.9,                  // ← their dimmer (faint)
  SPARK_BREATH: 0.8,                 // how much fainter the ones born on the in-breath are (0: all alike)
  SPARK_REDUCE_N: 0.34, SPARK_REDUCE_SLOW: 3,   // Reduce Motion: a third of them, three times slower
  // --- a touch, and the words ---
  // a tap (or a click) lets a petal go where it lands, and it goes slowly round the hole and in (createDrops)
  TAP_MAX: 12,                       // ← at most this many at once (a tap past that is let pass; fewer once the dial has taken petals)
  TAP_S: 5, TAP_FAR_S: 0.45, TAP_MAX_S: 9,   // ← its way in takes this long, and this much longer for each shadow radius further out it began, up to this
  TAP_SWIRL: 2.0,                    // ← how fast it goes round, the way the gas goes: this many shadow radii a second right at the edge, slower further out (as an orbit is)
  TAP_FROM: 1.5, TAP_END: 1.05,      // a tap on the hole itself begins this far out (shadow radii); a petal is gone by here
  TAP_BRIGHT: 1.0,                   // ← its dimmer
  TAP_SIZE: 26,                      // ← its size (points on a 900-point screen; never under 0.7 of that): larger than the petals round it, so it is the one the eye follows
  TAP_GLOW: 0.2,                     // a soft warm light it carries all the way in, so it can be followed
  TAP_BLOOM: 0.45,                   // the soft light where it was let go, as it appears (one rise and fade)
  TAP_REDUCE_SLOW: 2,                // Reduce Motion: twice as slow
  // the lyrics bend a little round the hole: each word a little lower and a little turned the further it is from the
  // line's middle, as if the line lay on a wide arch over the hole (the page sets it once, as a line is made)
  BEND_SAG_EM: 0.22,                 // ← a word at a line's end sits this much lower (of the letters' height)
  BEND_TILT: 3,                      // ← ...and is turned this many degrees
  BEND_MIN_EM: 6,                    // a line shorter than this each side of its middle bends as part of one this wide (short lines stay nearly straight)
};

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a)/(b - a)); return t*t*(3 - 2*t); };
const follow = (cur, to, dt, upS, downS) => cur + (to - cur)*(1 - Math.exp(-dt/(to > cur ? upS : downS)));
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }

// A light that never flickers: it follows what it is given, no faster than
// `rate` a second, and once it has changed direction it holds that direction
// for at least `turnS` (it waits, level, rather than turn back at once).
function createGate(turnS, rate){
  let out = null, dir = 0, turnedAt = -1e9, t = 0;
  return {
    step(x, dt){
      t += dt;
      if(out === null){ out = x; return out; }
      const lim = rate*dt;
      const d = clamp(x - out, -lim, lim);
      const s = d > 1e-5 ? 1 : d < -1e-5 ? -1 : 0;
      if(!s) return out;
      if(s !== dir){
        if(dir && t - turnedAt < turnS) return out;
        dir = s; turnedAt = t;
      }
      out += d;
      return out;
    },
    set(x){ out = x; dir = 0; },
    get value(){ return out === null ? 0 : out; },
  };
}

// The sway: a slow tilt and roll, one breath every few beats.
function swayPeriod(beatMs, playing, reduce){
  let s = ROSE.SWAY_REST_S;
  if(playing && beatMs > 250 && beatMs < 1600){
    s = beatMs*ROSE.SWAY_BEATS/1000;
    while(s < ROSE.SWAY_MIN_S) s *= 2;
    while(s > ROSE.SWAY_MAX_S) s /= 2;
  }
  return reduce ? s*ROSE.REDUCE_SLOW : s;
}
function createSway(){
  let ph = 0, rate = TAU/ROSE.SWAY_REST_S, amp = ROSE.SWAY_IDLE;
  return {
    step(dt, beatMs, playing, reduce){
      const want = TAU/swayPeriod(beatMs, playing, reduce);
      rate += (want - rate)*(1 - Math.exp(-dt/ROSE.SWAY_TEMPO_S));
      ph += rate*dt;
      if(ph > TAU*2) ph -= TAU*2;                              // (the roll goes at half the pace: two breaths is one whole round)
      const a = (playing ? 1 : ROSE.SWAY_IDLE)*(reduce ? ROSE.REDUCE_SWAY : 1);
      amp += (a - amp)*(1 - Math.exp(-dt/2));
      return { pitch: ROSE.PITCH + ROSE.SWAY_PITCH*amp*Math.sin(ph), roll: ROSE.SWAY_ROLL*amp*Math.sin(ph*0.5 + 0.9), phase: ph };
    },
  };
}

// The eye. Where the sway is the breath, this is the dance: the eye goes
// slowly round the hole, rises over the disk as the song lifts and sinks
// toward its edge as the song thins, leans in with each swell of the bass,
// and at a big change in the song takes one of its moments (ROSE.MOMENT).
// With nothing playing it waits a little way off; a song draws it in, and the
// ending sends it back out and up. step() is given the frame's step, what
// the page knows of the song (o), the scene's own ears (e) and the sway (sw).
// Everything is eased twice over (EYE_S), so nothing starts or stops at once.
// With Reduce Motion there is only the slow, small sway.
function createCamera(){
  const c = { yaw: ROSE.YAW, pace: 0, low: 0, loud: 0.5, lively: 0, away: 1, away2: 1, leave: 0, words: 0,
              m: null, next: 0, lastName: '', rest: 1e9, idle: 0, quiet: 0, surge: undefined,
              p1: null, p2: 0, r1: 0, r2: 0, c1: 0, c2: 0, d: null };
  const out = { yaw: ROSE.YAW, pitch: ROSE.PITCH, roll: 0, closer: 0, moment: '', lively: 0 };
  return {
    state: c, out: out,
    step(dt, o, e, sw){
      const playing = !!o.playing, reduce = !!o.reduce;
      const k = tau => 1 - Math.exp(-dt/tau);
      // how much it moves at all: the page's choice, eased
      const D = ROSE.DANCE[o.dance] || ROSE.DANCE.full;
      if(!c.d) c.d = { sway: D.sway, tilt: D.tilt, circle: D.circle, follow: D.follow, lean: D.lean, moment: D.moment, idle: D.idle, leave: D.leave };
      else for(const n in c.d) c.d[n] += (D[n] - c.d[n])*k(ROSE.DANCE_S);
      const d = c.d;
      const bpm = o.beatMs > 250 && o.beatMs < 1600 ? 60000/o.beatMs : 0, beatS = bpm ? 60/bpm : 0.75;
      // how lively the song is: its tempo and how loud it has been running (both must say so), read over seconds
      c.loud += (clamp01(0.35*clamp01(o.bass || 0) + 0.45*clamp01(o.voice || 0) + 0.5*clamp01(o.treble || 0)) - c.loud)*k(3);
      c.lively += ((playing && bpm ? sstep(ROSE.CALM_BPM, ROSE.LIVELY_BPM, bpm)*clamp01((c.loud - 0.35)/0.3) : 0) - c.lively)*k(6);
      // round the hole
      const circleS = playing ? ROSE.CIRCLE_S[0] + (ROSE.CIRCLE_S[1] - ROSE.CIRCLE_S[0])*c.lively : ROSE.CIRCLE_IDLE_S;
      c.pace += ((reduce || !(circleS > 0) ? 0 : TAU/circleS*d.circle) - c.pace)*k(4);
      // the song against its own usual: up in a chorus (the ears' `closer`), down in a quiet part
      const ch = playing && o.warm ? clamp01(o.chorus || 0) : 0.5;
      c.low += ((reduce ? 0 : sstep(0.44, 0.26, ch)) - c.low)*k(ROSE.FOLLOW_S);
      // waiting, with nothing playing; and the ending
      const awayTo = playing || reduce ? 0 : 1;
      if(c.p1 === null) c.away = c.away2 = awayTo;               // (it opens where it belongs: no first glide)
      c.away += (awayTo - c.away)*k(ROSE.IDLE_S); c.away2 += (c.away - c.away2)*k(ROSE.IDLE_S);
      const song = o.song && o.song.len >= ROSE.FLARE_MIN_SONG_S ? o.song : null;
      c.leave += ((song && playing && !reduce ? sstep(ROSE.FLARE_FROM_S, 1.5, song.len - song.at) : 0) - c.leave)*k(0.8);
      c.words += ((o.words ? 1 : 0) - c.words)*k(1.5);
      // the moments
      const may = playing && !reduce;
      const surge = o.surgeAt || 0;
      if(c.surge === undefined) c.surge = surge;
      let start = '';
      const order = D.only || ROSE.MOMENT_ORDER;
      const turn = () => { const n = order[c.next % order.length]; c.next++; return n; };
      const free = may && !o.twin && order.length > 0 && !c.m && c.rest >= Math.max(ROSE.MOMENT_REST_S, D.rest) && !(song && song.len - song.at < ROSE.FLARE_FROM_S + 6);   // (none begins in a song's last seconds: the ending is the eye's own)
      if(surge !== c.surge){ c.surge = surge; if(free) start = turn(); }
      c.quiet = may && o.warm && ch < ROSE.QUIET ? c.quiet + dt : 0;
      if(!c.m){ c.rest += dt; if(playing) c.idle += dt; }
      if(!start && free){
        if(D.quiet && c.quiet >= ROSE.QUIET_S && c.lastName !== 'blade') start = 'blade';
        else if(D.auto && c.idle >= ROSE.MOMENT_AUTO_S && o.warm) start = turn();
      }
      if(start){ const M = ROSE.MOMENT[start]; c.m = { name: start, t: 0, len: clamp(M.beats*beatS, ROSE.MOMENT_MIN_S, ROSE.MOMENT_MAX_S)*D.slow, M: M }; c.lastName = start; }
      let mp = 0, mr = 0, mc = 0, arc = 0;
      if(c.m && reduce) c.m = null;
      if(c.m){
        c.m.t += dt;
        const u = c.m.t/c.m.len, M = c.m.M;
        if(u >= 1){ c.m = null; c.rest = 0; c.idle = 0; }
        else {
          const env = sstep(0, ROSE.MOMENT_IN, u)*(1 - sstep(1 - ROSE.MOMENT_OUT, 1, u));
          mp = M.pitch*env; mc = M.closer*env;
          if(M.arc) arc = M.arc*DEG/((1 - 0.5*ROSE.MOMENT_IN - 0.5*ROSE.MOMENT_OUT)*c.m.len)*env;   // (the further turn, spread over the moment: a faster flow, never a step)
          mr = M.swing ? M.roll*Math.sin(TAU*u)*sstep(0, 0.2, u)*(1 - sstep(0.8, 1, u)) : M.roll*env;   // a swing: one way, then the other, and home
        }
      }
      const wk = (1 - (1 - ROSE.WORDS_MOMENT)*c.words)*(1 - c.leave)*d.moment;   // gentler with lyrics on; and one still going at the ending gives way to it
      c.yaw += ROSE.CIRCLE_DIR*(c.pace + arc*wk)*dt;             // (never wrapped: the sky slides by it)
      const lift = reduce ? 0 : e.closer*d.follow, low = c.low*d.follow, away = c.away2*d.idle, leave = c.leave*d.leave;
      const lean = may ? d.lean*(ROSE.LEAN[0] + (ROSE.LEAN[1] - ROSE.LEAN[0])*c.lively)*clamp01((e.glow - ROSE.GLOW_MID)/(1 - ROSE.GLOW_MID)) : 0;
      const pitchTo = clamp(ROSE.PITCH + d.tilt*((sw.pitch - ROSE.PITCH)*d.sway + ROSE.RISE*lift - ROSE.SINK*low + mp*wk - ROSE.IDLE_LOW*away + ROSE.LEAVE_RISE*leave), ROSE.PITCH_MIN, ROSE.PITCH_MAX);
      const rollTo = clamp(sw.roll*d.sway + mr*wk*d.tilt, -ROSE.ROLL_MAX, ROSE.ROLL_MAX);
      const closerTo = clamp(ROSE.CLOSER*lift - ROSE.FAR*low + mc*wk + lean - ROSE.IDLE_FAR*away - ROSE.LEAVE_FAR*leave, ROSE.FARTHEST, ROSE.NEAREST);
      if(c.p1 === null){ c.p1 = c.p2 = pitchTo; c.r1 = c.r2 = rollTo; c.c1 = c.c2 = closerTo; }
      const ke = k(ROSE.EYE_S);
      c.p1 += (pitchTo - c.p1)*ke; c.p2 += (c.p1 - c.p2)*ke;
      c.r1 += (rollTo - c.r1)*ke; c.r2 += (c.r1 - c.r2)*ke;
      c.c1 += (closerTo - c.c1)*ke; c.c2 += (c.c1 - c.c2)*ke;
      out.yaw = c.yaw; out.pitch = c.p2; out.roll = c.r2; out.closer = c.c2; out.moment = c.m ? c.m.name : ''; out.lively = c.lively;
      return out;
    },
  };
}

// The ending's flare, 0..1, for how many seconds are left of the song.
function flareAt(left, len){
  if(!(ROSE.FLARE > 0) || !(len >= ROSE.FLARE_MIN_SONG_S) || !(left >= 0)) return 0;
  return sstep(ROSE.FLARE_FROM_S, ROSE.FLARE_FULL_S, left)*(1 - sstep(ROSE.FLARE_FADE_S, ROSE.FLARE_CALM_S, left))*ROSE.FLARE;
}

// What the scene hears: the studio's settled bass, voice and treble. The bass
// and the voice are each read against their own last few seconds, the treble
// against its own recent loudest (so a quiet master and a loud one dance
// alike); all three eased, and kept from flickering.
function createEars(){
  const g = { bAvg: -1, bEnv: ROSE.GLOW_REST, peakT: 0.05, vAvg: -1, glow: ROSE.GLOW_REST, ring: ROSE.RING_REST, petals: 0.15, warm: 0, closer: 0, flare: 0, calm: 0, flow: 0, hush: 0 };
  const gate = { glow: createGate(ROSE.TURN_S, 2.2), ring: createGate(ROSE.TURN_S, 2.6), petals: createGate(ROSE.TURN_S, 1.6), flare: createGate(ROSE.TURN_S, 0.5) };
  const out = { glow: g.glow, ring: g.ring, petals: g.petals, warm: 0, closer: 0, flare: 0, calm: 0, spin: 1, hush: 0 };
  return {
    step(dt, o){
      const playing = !!o.playing, reduce = !!o.reduce;
      const bass = clamp01(o.bass || 0), voice = clamp01(o.voice || 0), treble = clamp01(o.treble || 0);
      // the treble's own recent loudest: up at once, down over about twenty seconds
      g.peakT = Math.max(0.02, treble > g.peakT ? treble : g.peakT + (treble - g.peakT)*(1 - Math.exp(-dt/20)));
      let glowTo = ROSE.GLOW_REST, ringTo = ROSE.RING_REST, petalsTo = 0.15;
      if(playing){
        if(g.bAvg < 0) g.bAvg = bass;
        g.bAvg += (bass - g.bAvg)*(1 - Math.exp(-dt/ROSE.GLOW_AVG_S));
        glowTo = clamp01(ROSE.GLOW_MID + (bass - g.bAvg)*ROSE.GLOW_GAIN);
        if(g.vAvg < 0) g.vAvg = voice;
        g.vAvg += (voice - g.vAvg)*(1 - Math.exp(-dt/ROSE.RING_AVG_S));
        const beat = clamp01(0.5 + (voice - g.vAvg)*ROSE.RING_GAIN);
        ringTo = ROSE.RING_LOW + (ROSE.RING_HIGH - ROSE.RING_LOW)*beat;
        petalsTo = 0.12 + 0.88*sstep(0.2, 0.95, treble/g.peakT);
      } else g.vAvg = g.bAvg = -1;
      if(reduce){ glowTo = ROSE.REDUCE_GLOW; ringTo = ROSE.REDUCE_RING; petalsTo = ROSE.REDUCE_PETALS; }   // no pulses: held steady
      // the ending: the flare, and the calm it leaves
      const song = o.song && o.song.len > 0 ? o.song : null;
      const left = song ? song.len - song.at : -1;
      const flareTo = song && playing ? flareAt(left, song.len)*(reduce ? ROSE.FLARE_REDUCE : 1) : 0;
      const calmTo = song && song.len >= ROSE.FLARE_MIN_SONG_S && left >= 0 ? sstep(ROSE.FLARE_FADE_S + 0.6, ROSE.FLARE_CALM_S, left) : 0;
      g.calm = follow(g.calm, calmTo, dt, 0.8, 2.5);
      glowTo *= 1 - 0.5*g.calm; petalsTo *= 1 - 0.6*g.calm;
      g.bEnv = follow(g.bEnv, glowTo, dt, 0.04, ROSE.GLOW_HOLD_S);     // what the bass asked for, kept a moment...
      g.glow = follow(g.glow, g.bEnv, dt, ROSE.GLOW_UP_S, ROSE.GLOW_DOWN_S);   // ...and the glow swelling toward it, never at once
      g.ring = follow(g.ring, ringTo, dt, ROSE.RING_UP_S, ROSE.RING_DOWN_S);
      g.petals = follow(g.petals, petalsTo, dt, ROSE.PETAL_UP_S, ROSE.PETAL_DOWN_S);
      g.flare = follow(g.flare, flareTo, dt, 0.5, 0.7);
      // a chorus, once this song has been read: warmer, and (unless motion is unwanted) closer
      const big = o.warm && playing ? sstep(ROSE.CHORUS_IN, ROSE.CHORUS_FULL, o.chorus || 0) : 0;
      g.warm += (big - g.warm)*(1 - Math.exp(-dt/ROSE.WARM_S));
      g.closer += ((reduce ? 0 : big) - g.closer)*(1 - Math.exp(-dt/ROSE.WARM_S));
      out.glow = gate.glow.step(g.glow, dt);
      out.ring = gate.ring.step(g.ring, dt);
      out.petals = gate.petals.step(g.petals, dt);
      out.flare = gate.flare.step(g.flare, dt);
      // a quiet part: the song well under its own usual (the same reading the eye sinks by), eased over seconds
      g.hush += ((o.warm && playing ? sstep(0.44, 0.26, clamp01(o.chorus || 0)) : 0) - g.hush)*(1 - Math.exp(-dt/ROSE.STRETCH_S));
      out.warm = g.warm; out.closer = g.closer; out.calm = g.calm; out.hush = g.hush;
      g.flow += ((playing ? out.glow : 0) - g.flow)*(1 - Math.exp(-dt/ROSE.SPIN_S));
      out.spin = (1 + ROSE.SPIN*g.flow)*(reduce ? ROSE.REDUCE_SPIN : 1);
      return out;
    },
    state: out,
  };
}

// The dial: what the scene gives when frames run long. The ring's glints go
// first; then the trace gives, all of its steps; the petals only after. give() is the studio's
// governor asking, each time its check finds frames running long (true:
// something was given, or this is the first slow check of a run, or the scene
// has only just opened, and a slow moment is not a pace; false: there is
// nothing left). From the second slow check running, each ask is a step;
// `alike(a, b)` says whether two levels trace the same size here, so a step
// that would give nothing is not counted as one.
// step() climbs back, one step at a time, after a calm spell; a step up that
// does not hold makes the next wait twice as long.
function createDial(){
  // X: the steps before the glints go (the extras); G: the steps before the trace gives (the extras, then the glints)
  const X = ROSE.DIAL_EXTRAS.length - 1, G = X + ROSE.DIAL_GLINTS.length - 1, T = ROSE.DIAL_TRACE.length - 1, MAX = G + T + ROSE.DIAL_PETALS.length - 1;
  const d = { level: 0, max: MAX, pre: G, ms: 16, checkedAt: 0, calm: 0, calmNeed: ROSE.DIAL_CALM_S, upAt: -1e9, born: -1, askedAt: -1e9, asks: 0 };
  return {
    state: d,
    extras(){ return ROSE.DIAL_EXTRAS[Math.min(d.level, X)]; },   // the bent stars and the sparks at the edge: the first to go
    glints(){ return ROSE.DIAL_GLINTS[clamp(d.level - X, 0, G - X)]; },
    trace(){ return ROSE.DIAL_TRACE[clamp(d.level - G, 0, T)]; },
    petals(){ return ROSE.DIAL_PETALS[Math.max(0, d.level - G - T)]; },
    // the song's moments (createStage): drawn more simply once the trace is at half or under, and at the dial's floor none begins
    moments(){ return d.level >= MAX ? 'none' : ROSE.DIAL_TRACE[clamp(d.level - G, 0, T)] <= 0.5 ? 'lean' : 'full'; },
    open(now){ d.born = now; d.calm = 0; },
    give(now, alike){
      if(d.born >= 0 && now - d.born < ROSE.DIAL_WAIT_MS) return true;   // opening: the shader is being made ready, not a pace
      if(d.level >= MAX) return false;
      d.asks = now - d.askedAt < ROSE.DIAL_RUN_MS ? d.asks + 1 : 1;
      d.askedAt = now;
      if(d.asks < 2) return true;                                        // one slow check is a moment (a seek, a song starting): two running is a pace
      if(now - d.upAt < 4000) d.calmNeed = Math.min(60, d.calmNeed*2);
      const from = d.level;
      d.level++; d.calm = 0;
      // a step that would change nothing (a very large window is already traced as small as it goes) is passed over
      while(alike && d.level > G && d.level <= G + T && d.level < MAX && alike(from, d.level)) d.level++;
      return true;
    },
    step(now, gapMs, budgetMs, mayClimb){
      if(gapMs > 0 && gapMs < 100) d.ms += (gapMs - d.ms)*0.05;
      if(now - d.checkedAt < ROSE.DIAL_CHECK_MS) return;
      d.checkedAt = now;
      if(d.level > 0 && mayClimb && d.ms < budgetMs*ROSE.DIAL_CLEAN){
        d.calm += ROSE.DIAL_CHECK_MS/1000;
        if(d.calm >= d.calmNeed){ d.calm = 0; d.level--; d.upAt = now; }
      } else d.calm = Math.max(0, d.calm - ROSE.DIAL_CHECK_MS/1000);
    },
  };
}

// The Colour mood and the disk: the three outer colours of the disk (rose,
// mauve, the dark rim), each turned round the colour wheel toward the mood's
// own hue, the rim furthest. A turn, not a mix: rose mixed with its opposite
// is grey, and a turned rose is still a clear colour. A cool mood is reached
// the cool way round (rose, magenta, violet, blue, teal, green), never through
// red. A warm colour (orange, gold), red itself, and a mood with no colour of
// its own (grey) turn nothing: the outer disk is pink, never orange. The
// orange is the inside's (see uCore: a warm album cover widens it there).
const DISK_OUTER = [[0.96, 0.30, 0.48], [0.66, 0.20, 0.44], [0.34, 0.10, 0.30]];
function rgbToHsl(r, g, b){
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2, d = mx - mn;
  if(d < 1e-6) return [0, 0, l];
  const s = d/(1 - Math.abs(2*l - 1));
  let h = mx === r ? ((g - b)/d) % 6 : mx === g ? (b - r)/d + 2 : (r - g)/d + 4;
  h *= 60; if(h < 0) h += 360;
  return [h, Math.min(1, s), l];
}
function hslToRgb(h, s, l){
  const c = (1 - Math.abs(2*l - 1))*s, hp = ((h % 360) + 360) % 360/60, x = c*(1 - Math.abs(hp % 2 - 1)), m = l - c/2;
  const q = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  return [q[0] + m, q[1] + m, q[2] + m];
}
function tintStops(rgb255, amount){
  const out = DISK_OUTER.map(c => c.slice());
  if(!rgb255 || !(amount > 0)) return out;
  const th = rgbToHsl(rgb255[0]/255, rgb255[1]/255, rgb255[2]/255);
  if(th[1] < 0.15) return out;
  const warm = th[0] >= ROSE.WARM_MOOD[0] && th[0] < ROSE.WARM_MOOD[1];
  if(th[0] >= ROSE.WARM_MOOD[1] && th[0] < 145) th[0] = 145;     // a yellow-green is taken as the first green of the cool family (as the studio's own moods do): never lime
  for(let i = 0; i < 3; i++){
    const c = rgbToHsl(out[i][0], out[i][1], out[i][2]);
    if(warm) continue;                                         // a warm colour never tints the outer disk: it stays pink (the orange is the inside's)
    const turn = (c[0] - th[0] + 360) % 360;                   // degrees down the wheel, the cool way
    if(turn > 200) continue;                                   // red itself, or a rose like the disk's own: nothing to turn
    out[i] = hslToRgb(c[0] - turn*clamp01(amount*ROSE.TINT_REACH[i]), c[1], c[2]);
  }
  return out;
}

// The ring's living colour. The photon ring (its thin line, and the black just
// inside it) carries flowing, iridescent colour: pink leads, and slowly the
// lead goes round all the colours (violet, blue, aqua, green, gold) and comes
// home to pink. Either side of the lead, other colours flow in slow waves that
// drift round the ring. hueAt() is the colour at one place on the ring; the
// shader works the same sum (iriHue), so the line and the light inside it are
// one pattern. Bass: the flow a little faster, easing back with the glow.
// A chorus: richer (deeper colour, more of the other colours). The Colour
// mood: patches of the ring lean toward its colour. Reduce Motion: a very slow
// drift and no glints. Nothing here pulses: every term is a slow wave.
const IRIS_WHEEL = [322, 280, 228, 185, 140, 48, -38];   // pink, violet, blue, aqua, green, gold, and pink again (degrees)
function cycleHue(p){
  p -= Math.floor(p);
  if(p < ROSE.IRI_HOME) return IRIS_WHEEL[0];
  const u = (p - ROSE.IRI_HOME)/(1 - ROSE.IRI_HOME), n = IRIS_WHEEL.length - 1;
  const x = u*u*(3 - 2*u)*n;                                   // it eases out of pink and back into it
  const i = Math.min(n - 1, Math.floor(x));
  return IRIS_WHEEL[i] + (IRIS_WHEEL[i + 1] - IRIS_WHEEL[i])*(x - i);
}
function createIris(random){
  const rnd = random || Math.random;
  const s = { a: [0.4, 2.1, 4.4, 1.7], flow: 0, cyc: 0, hue: IRIS_WHEEL[0], lean: 0, spread: ROSE.IRI_SPREAD, sat: ROSE.IRI_SAT, glint: 0, glints: [] };
  for(let i = 0; i < ROSE.GLINTS; i++) s.glints.push({ th: (i + rnd())*TAU/ROSE.GLINTS, v: 0.16 + 0.14*rnd(), ph: rnd()*TAU, pv: TAU/(6 + 5*rnd()) });
  let fresh = true;
  return {
    state: s,
    // dt seconds on; glow and rich are the ears' bass glow and chorus (0..1); tint is the Colour mood's colour; share is the dial's say on the glints
    step(dt, glow, rich, tint, reduce, share){
      const pace = reduce ? ROSE.REDUCE_FLOW : 1 + ROSE.IRI_BASS*clamp01(glow);
      for(let i = 0; i < 4; i++){ s.a[i] += ROSE.IRI_FLOW[i]*pace*dt; if(s.a[i] > TAU) s.a[i] -= TAU; }
      s.flow += pace*dt; if(s.flow > 3600) s.flow -= 3600;
      s.cyc += dt*(reduce ? ROSE.REDUCE_CYCLE : 1)/ROSE.IRI_CYCLE_S; s.cyc -= Math.floor(s.cyc);
      s.hue = cycleHue(s.cyc);
      s.spread = ROSE.IRI_SPREAD + (ROSE.IRI_SPREAD_CHORUS - ROSE.IRI_SPREAD)*clamp01(rich);
      s.sat = ROSE.IRI_SAT + (ROSE.IRI_SAT_CHORUS - ROSE.IRI_SAT)*clamp01(rich);
      // the Colour mood: the shorter way round to its colour; nothing when it is grey, or straight across the wheel (so the lean never jumps sides)
      let lean = 0;
      if(tint){
        const th = rgbToHsl(tint[0]/255, tint[1]/255, tint[2]/255);
        if(th[1] >= 0.15){ const arc = ((th[0] - s.hue) % 360 + 540) % 360 - 180, x = arc/180; lean = arc*(1 - x*x*x*x)*ROSE.IRI_MOOD; }
      }
      s.lean = fresh ? lean : s.lean + (lean - s.lean)*(1 - Math.exp(-dt/ROSE.TINT_S));
      const g = reduce ? 0 : share;
      s.glint = fresh ? g : s.glint + (g - s.glint)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // the glints fade out and in, never cut
      for(const q of s.glints){ q.th += q.v*pace*dt; if(q.th > TAU) q.th -= TAU; q.ph += q.pv*dt; if(q.ph > TAU) q.ph -= TAU; }
      fresh = false;
    },
    // the colour (degrees) at `ang` round the ring: radians, anticlockwise from the right as the shader sees it
    hueAt(ang){
      const w = 0.55*Math.sin(ang + s.a[0]) + 0.30*Math.sin(2*ang - s.a[1]) + 0.15*Math.sin(3*ang + s.a[2]);
      return s.hue + s.lean*(0.5 + 0.5*Math.sin(2*ang + s.a[3])) + s.spread*w;
    },
    glintLight(q){ const k = Math.max(0, Math.sin(q.ph)); return k*k*s.glint; },   // each comes and goes over a few seconds
  };
}

// How big the trace is, for a frame of w x h points drawn at `dpr` pixels a
// point: `share` of the pixel budget, never finer than the canvas itself.
function traceSize(w, h, dpr, phone, share, forced){
  const budget = (phone ? ROSE.TRACE_PX_PHONE : ROSE.TRACE_PX)*share;
  let k = forced > 0 ? forced : Math.sqrt(budget/Math.max(1, w*h));
  k = clamp(k, ROSE.TRACE_MIN, Math.max(ROSE.TRACE_MIN, forced > 0 ? forced : dpr));
  return { k: k, w: Math.max(2, Math.round(w*k)), h: Math.max(2, Math.round(h*k)) };
}

// The view: half the field of view across the short side (a tall phone frames
// it a little tighter, as Deep Field does), and the shadow's radius on screen.
function tanHalfFor(w, h){ return 0.55*clamp(Math.sqrt(w/h), 0.72, 1); }
function distFor(w, h, closer){ return (h > w ? ROSE.DIST_TALL : ROSE.DIST_WIDE)*(1 - ROSE.CLOSER*closer); }
function shadowRadius(dist, tanHalf, shortSide){
  const s = Math.min(0.999, B_CRIT/dist);
  return Math.tan(Math.asin(s))/tanHalf*shortSide/2;
}
// ...and the other way: how far off the eye is when the shadow is R points across the middle
function distForRadius(R, tanHalf, shortSide){ return B_CRIT/Math.sin(Math.atan(Math.max(1e-6, R)*tanHalf*2/shortSide)); }
// the eye's distance when it is `share` nearer than its seat (less than 0: farther)
function eyeDist(w, h, share){ return (h > w ? ROSE.DIST_TALL : ROSE.DIST_WIDE)*(1 - share); }
// A camera looking at the hole from (yaw, pitch, dist), rolled about its view.
function basis(yaw, pitch, roll, dist){
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const P = [dist*cp*Math.cos(yaw), dist*sp, dist*cp*Math.sin(yaw)];
  const F = [-P[0]/dist, -P[1]/dist, -P[2]/dist];
  const rl = Math.hypot(F[2], F[0]);
  let R = [-F[2]/rl, 0, F[0]/rl];
  let U = [R[1]*F[2] - R[2]*F[1], R[2]*F[0] - R[0]*F[2], R[0]*F[1] - R[1]*F[0]];
  if(roll){
    const c = Math.cos(roll), s = Math.sin(roll);
    const R2 = [R[0]*c + U[0]*s, R[1]*c + U[1]*s, R[2]*c + U[2]*s];
    U = [U[0]*c - R[0]*s, U[1]*c - R[1]*s, U[2]*c - R[2]*s];
    R = R2;
  }
  return { P: P, R: R, U: U, F: F };
}

// How strong the bending is, as a share of LENS_E, for the bass's glow: eased once more after the glow's own easing,
// and kept from flickering as every light here is (createGate). A slow swim, never a kick.
function createLens(){
  let k = -1; const gate = createGate(ROSE.TURN_S, 1.2);
  return {
    step(glow, dt, reduce){
      k = k < 0 ? glow : follow(k, glow, dt, ROSE.LENS_UP_S, ROSE.LENS_DOWN_S);
      return 1 + ROSE.LENS_BASS*clamp((gate.step(k, dt) - ROSE.GLOW_MID)/(1 - ROSE.GLOW_MID), -1, 1)*(reduce ? ROSE.LENS_REDUCE : 1);
    },
    reset(){ k = -1; },
  };
}

// The petals: each on a slow orbit just over the disk, drifting in. `thr` is
// how full the treble must be before it shows; the first of them always do.
function createPetals(n, random){
  const rnd = random || Math.random;
  const list = [];
  const born = (p, fresh) => {
    p.r = fresh ? ROSE.PETAL_IN + rnd()*(ROSE.PETAL_OUT - ROSE.PETAL_IN) : ROSE.PETAL_OUT + rnd()*ROSE.PETAL_BORN;   // born again just beyond the rim, where nothing of it shows yet: it comes in out of the dark, never at once
    p.th = rnd()*TAU;
    p.y = 0.12 + rnd()*0.7;
    return p;
  };
  for(let i = 0; i < n; i++){
    list.push(born({ thr: i < n*0.18 ? 0 : 0.05 + 0.8*(i - n*0.18)/Math.max(1, n*0.82), size: 0.6 + rnd()*0.8,
                     rot: rnd()*TAU, rotV: (rnd() - 0.5)*0.9, flip: rnd()*TAU, flipV: 0.5 + rnd()*0.7,
                     tw: rnd()*TAU, twV: (0.45 + rnd()*0.5)*TAU }, true));
  }
  return {
    list: list,
    // hush: how much of a quiet part this is (0..1, eased; nothing given: none). Near the ring a petal's own time then
    // runs slower, down to STRETCH_MIN of its pace right by it: its drift, its way round and its turning, all alike.
    step(dt, level, reduce, hush){
      const pace0 = reduce ? 0.25 : 1, deep = (1 - ROSE.STRETCH_MIN)*clamp01(hush || 0);
      for(const p of list){
        const pace = deep > 0 ? pace0*(1 - deep*petalNear(p.r)) : pace0;
        p.r -= (ROSE.PETAL_DRIFT + 0.3*level)*pace*dt*Math.sqrt(p.r/9);
        p.th += 2.2/(p.r*Math.sqrt(p.r))*pace*dt;               // round the hole the way the gas goes, quicker close in
        p.rot += p.rotV*pace*dt; p.flip += p.flipV*pace*dt;
        if(!reduce) p.tw += p.twV*dt;                            // its twinkle: under one a second
        if(p.r < ROSE.PETAL_IN) born(p, false);
      }
    },
  };
}
// How near the ring a petal at radius r is, for its time: 1 where it is gone, 0 from STRETCH_REACH further out.
function petalNear(r){ return 1 - sstep(ROSE.PETAL_IN + 0.4, ROSE.PETAL_IN + ROSE.STRETCH_REACH, r); }
// How much of a petal's light shows at radius r: in over the outer stretch, out before the hole.
function petalFade(r){ return sstep(ROSE.PETAL_OUT, ROSE.PETAL_OUT - 2.2, r)*sstep(ROSE.PETAL_IN, ROSE.PETAL_IN + 1.8, r); }

// ---- the shaders ----------------------------------------------------------
const VS = 'attribute vec2 aPos;\nvoid main(){ gl_Position = vec4(aPos, 0.0, 1.0); }\n';
/* One ray per pixel, traced backwards around a Schwarzschild black hole.
   Units: the Schwarzschild radius is 1. The photon sphere is at r = 1.5 and
   light with impact parameter under 3*sqrt(3)/2 falls in. The disk is a thin
   sheet in the y = 0 plane. Colours are worked in linear light and only
   turned to screen values at the end. What comes out is solid: light on
   black, which the page adds to the stars. */
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2  uRes;
uniform vec3  uCam, uRight, uUp, uFwd;
uniform float uTanHalf;   // half the field of view across the short side
uniform float uTurn;      // the gas's own clock: 0 to 1 once in ${TURN_S} seconds, then round again
uniform float uArm;       // how far round the two arms of light have swept, radians
uniform float uSeed;      // the dither's seed (held still with Reduce Motion)
uniform float uGlow;      // 0..1, the bass: the haze swells
uniform float uRing;      // 0..1, the voice: the ring's soft halo
uniform float uWarm;      // 0..1, a chorus: toward gold
uniform float uFlare;     // 0..1, the ending's gold flare
uniform float uCore;      // 0..1, a warm album cover: the inner edge's orange reaches a little further out
uniform vec3  uC2, uC3, uC4;   // the disk's three outer colours (rose, mauve, the rim), turned toward the Colour mood
uniform vec4  uIriA;      // the ring's living colour: its four waves, how far each has drifted (radians)
uniform vec4  uIri;       // ...its leading colour, its lean toward the Colour mood, its spread (all in turns of the wheel), and its depth
uniform float uIriFlow;   // ...the clock its swirls flow by
uniform float uIriGain;   // ...and how bright it is in the black just inside the ring
uniform vec2  uShift;     // the hole a little off the middle of the picture, in this trace's pixels (the twin: the two lean round each other)

const float PI     = 3.14159265;
const float R_IN   = 2.9;      // the disk, just inside the last stable orbit
const float R_OUT  = 12.0;
const float R_FAR  = 16.0;     // march inside this sphere; bend analytically outside
const float B_CRIT = 2.598076; // 3*sqrt(3)/2: the edge of the shadow
const int   STEPS  = 150;
const float BANDS  = ${BANDS.toFixed(1)};     // the disk's bands, to each e-fold of radius
const float LAPS   = ${(TURN_S/ROSE.FLOW_LAP_S*Math.pow(R_IN, 1.5)).toFixed(3)};   // Kepler: a band at radius r goes round LAPS/r^1.5 times in the gas clock's one turn

/* a hash without a lattice in it (after Dave Hoskins' hash12) */
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
/* value noise wrapping every N cells in x, so a pattern around a circle has no seam */
float pnoise(vec2 p, float N){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  float x0 = mod(i.x, N), x1 = mod(i.x + 1.0, N);
  return mix(mix(h21(vec2(x0, i.y)), h21(vec2(x1, i.y)), f.x), mix(h21(vec2(x0, i.y + 1.0)), h21(vec2(x1, i.y + 1.0)), f.x), f.y);
}
/* erf, near enough: tanh(1.2x), written out since GLSL ES 1.0 has no tanh */
float erfa(float x){ return 1.0 - 2.0/(exp(2.4055*clamp(x, -8.0, 8.0)) + 1.0); }

/* fine streaks of gas: long around the disk, thin across it.
   fine = 0 leaves out the finest, for images that lensing squeezes too thin to hold them.
   q is how much of the disk (in log r) one pixel of the trace covers there: a streak
   thinner than a pixel is left out, gently, instead of being drawn as a row of dots.
   That is what keeps a small trace soft and not speckled. */
float streaks(float a, float lr, float seed, float fine, float q){
  float f1 = 1.0 - smoothstep(0.7, 1.4, q*20.0);
  float f2 = fine*(1.0 - smoothstep(0.7, 1.4, q*46.0));
  float f3 = fine*fine*(1.0 - smoothstep(0.7, 1.4, q*92.0));
  float n = mix(0.5, pnoise(vec2(a*6.0 + seed, lr*20.0 + seed), 6.0), f1)*0.5;
  n += (f2 > 0.0 ? mix(0.5, pnoise(vec2(a*12.0 + seed, lr*46.0), 12.0), f2) : 0.5)*0.32;
  n += (f3 > 0.0 ? mix(0.5, pnoise(vec2(a*24.0, lr*92.0 + seed), 24.0), f3) : 0.5)*0.18;
  return n;
}

/* hottest inner edge to cool outer rim: champagne white, gold, rose, soft mauve.
   A chorus and the ending's flare carry the gold further out; the three outer
   colours arrive already turned toward the Colour mood. */
vec3 palette(float u){
  float v = max(0.0, u - 0.10*uWarm - 0.14*uFlare);
  vec3 c = mix(vec3(1.0, .82, .80), vec3(1.0, .62, .40), smoothstep(0.0, 0.07, v));
  c = mix(c, uC2, smoothstep(0.05 + ${ROSE.CORE.toFixed(3)}*uCore, 0.2 + ${ROSE.CORE_WIDE.toFixed(3)}*uCore, v));   // a warm cover: the orange holds further out before the rose comes in (the inside only; the bands beyond are not moved)
  c = mix(c, uC3, smoothstep(0.30, 0.72, v));
  c = mix(c, uC4, smoothstep(0.70, 1.0, v));
  return mix(c, vec3(1.0, .72, .34)*max(c.r, max(c.g, c.b)), 0.45*uFlare);
}

/* The disk where a ray crosses its plane: colour and cover.
   s is how far the ray has come from the eye, to quiet the disk right underfoot;
   fine is how much fine detail the image can hold; pix is the angle one pixel covers. */
vec4 disk(vec3 p, vec3 dir, float s, float fine, float pix){
  float r = length(p.xz);
  if (r < R_IN - 0.3 || r > R_OUT) return vec4(0.0);
  // how far across the disk one pixel reaches here: its own width, stretched along the ray's lean
  float vy = max(abs(dir.y), 0.03);
  float c = dot(p.xz/r, dir.xz/max(length(dir.xz), 1e-4));
  float q = pix*s*sqrt(c*c/(vy*vy) + 1.0 - c*c)/r;
  float edge = smoothstep(R_IN - 0.3, R_IN + 0.3, r) * (1.0 - smoothstep(R_OUT - 5.0, R_OUT, r));
  float phi = atan(p.z, p.x);
  float lr = log(r);
  // The disk is bands, as Saturn's rings are, and each band orbits at the speed Kepler gives its own radius:
  // the inner ones lap the outer. Within a band the gas turns as one, so its streaks never wind up or smear;
  // where two bands meet the streaks fade out (no tearing), and some meet across a darker gap.
  // Each band goes round a whole number of times in the clock's one turn, so the clock starts again unseen.
  float soft = clamp(q*BANDS, 0.05, 0.5);                       // one pixel, in bands: nothing is drawn sharper than this
  float xb = (lr - ${BAND_LR0.toFixed(2)})*BANDS, bi = floor(xb), bf = xb - bi;
  float rc = exp(${BAND_LR0.toFixed(2)} + (bi + 0.5)/BANDS);
  float turn = fract(floor(LAPS/(rc*sqrt(rc)) + 0.5)*uTurn);
  float n = streaks(phi/(2.0*PI) - turn + h21(vec2(bi, 5.7)), lr, 0.0, fine, q);
  n = mix(0.5, n, smoothstep(0.0, 0.14 + soft, bf)*smoothstep(0.0, 0.14 + soft, 1.0 - bf));
  n = mix(0.5, smoothstep(0.18, 0.86, n), 0.25 + 0.75*fine);
  // how bright each band is, and the gaps: read about the nearest meeting of two bands
  float xs = xb + 0.5, bj = floor(xs), bg = xs - bj - 0.5;
  float gain = mix(0.70 + 0.60*h21(vec2(bj - 1.0, 7.3)), 0.70 + 0.60*h21(vec2(bj, 7.3)), smoothstep(-soft, soft, bg));
  float gw = 0.05 + 0.17*h21(vec2(bj, 11.7));
  float gap = 0.85*smoothstep(0.42, 0.92, h21(vec2(bj, 3.1)))*(1.0 - smoothstep(gw, gw + 2.0*soft, abs(bg)))*gw/(gw + 0.6*soft);
  float seen = 1.0 - smoothstep(0.5, 1.2, q*BANDS);            // bands thinner than a pixel melt into their average
  float band = mix(0.94, gain*(1.0 - gap), seen);
  // some bands are purple, a little deeper than the rose beside them: each route can be told from its neighbour, and seen to flow
  float pur = mix(smoothstep(${ROSE.PURPLE_FROM.toFixed(2)}, ${(ROSE.PURPLE_FROM + 0.22).toFixed(2)}, h21(vec2(bj - 1.0, 19.3))), smoothstep(${ROSE.PURPLE_FROM.toFixed(2)}, ${(ROSE.PURPLE_FROM + 0.22).toFixed(2)}, h21(vec2(bj, 19.3))), smoothstep(-soft, soft, bg))*seen;
  float u = clamp((r - R_IN)/(R_OUT - R_IN), 0.0, 1.0);
  // Doppler: gas coming towards us is brighter and hotter, gas going away dimmer and deeper
  vec3 t = vec3(-p.z, 0.0, p.x)/r;
  float beta = sqrt(0.5/max(r - 1.0, 0.6));
  float dop = sqrt(1.0 - beta*beta)/(1.0 - beta*dot(t, -dir));
  float boost = mix(1.0, dop*dop*dop, 0.45);
  vec3 col = palette(clamp(u - 0.1*(dop - 1.0), 0.0, 1.0));
  pur *= smoothstep(0.015, 0.10, u)*(1.0 - ${(1 - ROSE.PURPLE_RIM).toFixed(2)}*smoothstep(0.30, 0.70, u));   // (the gold inner edge stays gold; further out, where the disk is mauve already, the rose keeps the upper hand)
  col = mix(col, mix(vec3(${ROSE.PURPLE.map(v => v.toFixed(3)).join(', ')}), uC4, 0.3), ${ROSE.PURPLE_MIX.toFixed(2)}*pur);
  // two soft arms of light sweep round the disk together, a slow rose spiral
  float arm = 0.5 + 0.5*cos(2.0*(phi - uArm) - 3.2*lr);
  float sweep = 0.8 + 0.55*arm*arm;
  float bright = 2.4*pow(R_IN/r, 2.2) * (0.22 + 1.25*n) * boost * edge * sweep * band;
  bright *= 1.0 - ${ROSE.PURPLE_DEEP.toFixed(2)}*pur;
  bright *= 1.0 + ${ROSE.GLOW_DISK.toFixed(3)}*uGlow + 0.3*uFlare;   // the disk breathes a little with the bass, and lifts for the ending
  // close underfoot the near disk would fill the view: dim it and let it thin
  float near = smoothstep(0.8, 6.0, s);
  bright *= mix(0.07, 1.0, near);
  col = mix(vec3(.8, .3, .5), col, near);    // and keep what is left of it rose, not brown
  float alpha = edge * (0.95 - 0.45*u) * (0.55 + 0.45*n) * mix(0.55, 1.0, near) * (1.0 - 0.75*gap*seen);   // (a gap lets the sky and the dark through)
  return vec4(col*bright, clamp(alpha, 0.0, 1.0));
}

/* The ring's living colour: the same sum as the page's hueAt(), so the thin line
   (drawn by the page) and the light inside it are one pattern. warp is the swirl. */
float iriHue(float ang, float warp){
  float w = 0.55*sin(ang + uIriA.x) + 0.30*sin(2.0*ang - uIriA.y) + 0.15*sin(3.0*ang + uIriA.z);
  return uIri.x + uIri.y*(0.5 + 0.5*sin(2.0*ang + uIriA.w)) + uIri.z*(w + warp);
}
vec3 iriCol(float h, float sat){
  vec3 k = clamp(abs(mod(h*6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  k = mix(vec3(1.0), k, sat);
  return k*k;                               // to linear light, near enough
}

/* Linear light to screen. Dim and mid tones keep their hue (so rose stays rose);
   only the brightest light burns through to white, as film does. */
vec3 tone(vec3 c){
  float L = dot(c, vec3(.2126, .7152, .0722));
  vec3 hue = c*((1.0 - exp(-1.4*L))/max(L, 1e-4));
  hue /= max(1.0, max(hue.r, max(hue.g, hue.b)));
  vec3 burn = (1.0 - exp(-1.4*c))*vec3(1.0, .95, .94);   // white, with a blush in it
  return mix(hue, burn, smoothstep(0.8, 3.2, L));
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes - uShift)/(0.5*min(uRes.x, uRes.y))*uTanHalf;
  vec3 d = normalize(uFwd + uv.x*uRight + uv.y*uUp);
  vec3 p = uCam;
  vec3 col = vec3(0.0), glow = vec3(0.0);
  float T = 1.0;                             // how much of what lies behind still shows
  float s = 0.0;                             // distance travelled from the eye
  float b = length(cross(p, d));             // impact parameter, kept for the whole ray
  float ingoing = -dot(p, d);
  bool escaped = false;
  float pix = uTanHalf/(0.5*min(uRes.x, uRes.y));   // the angle one pixel of this trace covers
  float camDist = length(uCam);
  float pixB = pix*camDist;                         // ...and how much of b, at the hole
  vec2 camSide = normalize(uCam.xz);                // the side of the disk the eye is on
  vec3 hazeCol = mix(vec3(1.0, .42, .55), vec3(1.0, .60, .36), clamp(0.45*uWarm + uFlare, 0.0, 1.0));
  float hazeGain = 0.07*(1.0 + ${ROSE.GLOW_HAZE.toFixed(3)}*uGlow + 0.9*uFlare);

  if (b > R_FAR){
    escaped = true;                          // passes far from the hole: nothing of the disk is on its way
  } else {
    float r0 = length(p);
    if (r0 > R_FAR){                         // skip the empty space out to the far sphere
      float pd = dot(p, d);
      s = -pd - sqrt(max(pd*pd - (r0*r0 - R_FAR*R_FAR), 0.0));
      p += d*s;
    }
    float h2 = b*b;
    vec3 v = d;
    vec3 acc = -1.5*h2*p/pow(dot(p, p), 2.5);
    for (int i = 0; i < STEPS; i++){
      float r = length(p);
      float dt = clamp(0.13*(r - 1.0), 0.02, 0.9);  // small steps where space is steep, long ones where it is flat
      vec3 pp = p;
      p += v*dt + 0.5*acc*dt*dt;
      vec3 acc2 = -1.5*h2*p/pow(dot(p, p), 2.5);
      v += 0.5*(acc + acc2)*dt;
      acc = acc2;
      s += dt;
      // a soft rose haze either side of the disk plane; it is what makes the disk glow.
      // Its gaussian profile is integrated exactly across each step, so the steps never show as bands.
      float rz = length(0.5*(pp.xz + p.xz));
      float hh = 0.35 + 0.1*rz;
      float y0 = pp.y/hh, y1 = p.y/hh, dy = y1 - y0;
      float hz = abs(dy) > 1e-3 ? 0.8862*(erfa(y1) - erfa(y0))/dy : exp(-y0*y0);
      hz *= smoothstep(R_IN - 1.0, R_IN + 1.2, rz)*(1.0 - smoothstep(R_OUT - 4.0, R_OUT + 1.0, rz));
      glow += T*hazeCol*hz*hazeGain*dt/(rz*rz + 0.5)*smoothstep(0.5, 5.0, s);
      // crossing the disk plane
      if (pp.y*p.y < 0.0){
        float f = pp.y/(pp.y - p.y);
        vec3 hp = mix(pp, p, f);
        // the far side, arched over the hole, is squeezed by the bending: a pixel covers more of it
        float squeeze = 1.0 + (1.0 - smoothstep(-2.0, 0.0, dot(hp.xz, camSide)))*(1.1*(1.0 - smoothstep(3.0, 8.0, b)) + 2.5*(1.0 - smoothstep(3.0, 3.8, b)));   // most of all its underside, bent round below the hole
        float sc = s - dt*(1.0 - f);                   // how far the ray had come when it crossed
        vec4 dk = disk(hp, normalize(v), sc, smoothstep(0.04, 0.5, abs(b - B_CRIT)), pix*squeeze);
        // the images of light that wound round many times crowd into the ring's own
        // width, too fine for any pixel; the ring (drawn over this picture) stands in for them.
        // Not the near side of the disk, met before the hole: that passes in front of the ring, whole.
        if (sc > camDist) dk *= smoothstep(max(0.008, 0.6*pixB), max(0.045, 2.5*pixB), abs(b - B_CRIT));
        col += T*dk.rgb*dk.a;
        T *= 1.0 - dk.a;
      }
      r = length(p);
      if (r < 1.0) break;                              // fallen in
      if (r > R_FAR && dot(p, v) > 0.0){ escaped = true; break; }
      if (T < 0.02) break;
    }
  }

  // The haze only counts on rays that come back out or meet the disk:
  // a ray that falls in with nothing in front of it stays perfectly black.
  if (escaped || T < 0.97) col += glow;

  // the photon ring's soft halo, outside the shadow's edge (its crisp line is drawn over this picture)
  if (ingoing > 0.0){
    float db = b - B_CRIT;
    float halo = db > 0.0 ? exp(-db*7.0)*0.07*smoothstep(0.0, 2.0*pixB, db) : 0.0;   // it rises from nothing at the edge, over a pixel or two
    float ang = atan(uv.y, uv.x);
    vec3 lead = iriCol(iriHue(ang, 0.0), uIri.w);
    lead = mix(vec3(1.0, .55, .62), lead*(0.55/max(dot(lead, vec3(.2126, .7152, .0722)), 0.12)), 0.7);   // the halo takes the ring's colour there, at the light it always had
    col += T*T*halo*(0.45 + 1.1*uRing)*mix(lead, vec3(1.0, .70, .42), uFlare);
    // the black just inside the ring: colour like oil on metal, in slow swirls that drift round it,
    // brightest at the ring and gone a little way in. The hole's heart stays black.
    float rad = -db/(B_CRIT*${ROSE.IRI_IN.toFixed(3)});
    if (rad > 0.0 && rad < 1.0 && uIriGain > 0.0){
      float a = ang/(2.0*PI);
      float n1 = pnoise(vec2((a + 0.16*rad)*10.0 + uIriFlow*0.060, rad*2.6 - uIriFlow*0.080), 10.0);
      float n2 = pnoise(vec2((a - 0.22*rad + 0.04*n1)*16.0 - uIriFlow*0.100, rad*3.4 + uIriFlow*0.060 + 1.6*n1), 16.0);
      float n = 0.55*n1 + 0.45*n2;
      float vein = 1.0 - abs(2.0*n2 - 1.0); vein *= vein*vein;      // thin threads of light inside it
      float fall = 1.0 - rad; fall = fall*fall*(0.3 + 0.7*fall);
      vec3 c = iriCol(iriHue(ang + 0.9*rad, 3.0*(n - 0.5)*smoothstep(0.0, 0.25, rad)), 0.86*uIri.w);
      c = mix(c, vec3(1.0, .72, .34)*max(c.r, max(c.g, c.b)), 0.8*uFlare);
      float body = smoothstep(0.25, 0.8, n);                        // pools and gaps, like oil: not an even band
      col += T*T*c*uIriGain*fall*(0.16 + 1.25*body + 1.3*vein*fall)*smoothstep(0.0, 1.5*pixB, -db);
    }
  }

  col = tone(col*1.05);
  vec2 q = gl_FragCoord.xy/uRes - 0.5;
  col *= 1.0 - 0.35*dot(q, q);               // a little vignette
  // grade: richer colour and a toe, so faint haze sinks to black and the disk glows instead of looking chalky
  col = max(mix(vec3(dot(col, vec3(.2126, .7152, .0722))), col, 1.3), 0.0);
  col = col*col/(col + 0.03);
  col = pow(col, vec3(0.4545));
  // a grain of dither against banding, but not on true black
  if (col.r + col.g + col.b > 0.01) col += (h21(gl_FragCoord.xy + uSeed) - 0.5)/255.0;
  col = clamp(col, 0.0, 1.0);
  // solid: light on black, to be laid over the stars as light (no see-through pixels)
  gl_FragColor = vec4(col, 1.0);
}
`;

// ---- the flat pictures ----------------------------------------------------
// The stars: a still sky, baked once as a square tile whose edges meet, so it
// can be laid side by side and the eye can turn any way under it: the sky
// leans with the eye's lean and slides as the eye goes round and over the
// hole. Solid on black (no see-through pixels: Safari keeps those poorly),
// most of them faint.
function starSide(w, h){ return clamp(Math.round(Math.max(w, h)*0.8), 500, 1300); }
function bakeStars(doc, S, dpr){
  const c = doc.createElement('canvas');
  c.width = c.height = Math.round(S*dpr);
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.scale(c.width/S, c.width/S);
  const rnd = mulberry32(20261211), list = [];
  const n = Math.round(S*S/ROSE.STAR_AREA);
  g.globalCompositeOperation = 'lighter';
  for(let i = 0; i < n; i++){
    const x = rnd()*S, y = rnd()*S;
    let m = rnd(); m = m*m*m*m;                                // most stars faint, a few bright
    const warm = rnd();
    const lum = 0.10 + 0.75*m;
    const r = Math.round(255*lum*(0.72 + 0.28*warm)), gg = Math.round(255*lum*(0.78 + 0.04*warm)), bb = Math.round(255*lum*(1.0 - 0.30*warm));
    const rad = 0.45 + 0.75*m;
    if(lum >= ROSE.LENS_LUM) list.push({ x: x, y: y, rad: rad, skirt: 'rgb(' + Math.round(r*0.22) + ',' + Math.round(gg*0.22) + ',' + Math.round(bb*0.22) + ')', core: 'rgb(' + r + ',' + gg + ',' + bb + ')' });
    for(let ax = -1; ax <= 1; ax++) for(let ay = -1; ay <= 1; ay++){   // a star by an edge is drawn on the far edge too: the tile has no seam
      const X = x + ax*S, Y = y + ay*S;
      if(X < -4 || Y < -4 || X > S + 4 || Y > S + 4) continue;
      g.fillStyle = 'rgb(' + Math.round(r*0.22) + ',' + Math.round(gg*0.22) + ',' + Math.round(bb*0.22) + ')';
      g.beginPath(); g.arc(X, Y, rad*2.1, 0, TAU); g.fill();  // a soft skirt
      g.fillStyle = 'rgb(' + r + ',' + gg + ',' + bb + ')';
      g.beginPath(); g.arc(X, Y, rad, 0, TAU); g.fill();
    }
  }
  c.list = list;                                               // the brighter stars: where each is in the tile, and its two colours (see lensAt)
  return c;
}
// Where the hole's gravity shows a star: one that would be seen `b` from the hole's middle is seen at lensAt(b, E, reach)
// (a point lens, whose ring is E across: (b + sqrt(b*b + 4*E*E))/2), eased to nothing by `reach` so that a star
// sliding in from the open sky is taken up without a step. All in the same unit.
function lensAt(b, E, reach){
  const win = 1 - sstep(0.5*reach, reach, b);
  return b + 0.5*(Math.sqrt(b*b + 4*E*E) - b)*win*win;
}
// Where the sky is for an eye at (yaw, pitch) leaning by roll: how far the tile has slid (points) and its lean (radians).
// `sc` is the screen's points per unit of tangent. (A star straight ahead moves the way a real one would.)
// How long the band of the disk that holds radius r takes to go once round, seconds (the shader's own sum, for the checks).
function bandLapS(r){
  const rc = Math.exp(BAND_LR0 + (Math.floor((Math.log(r) - BAND_LR0)*BANDS) + 0.5)/BANDS);
  return TURN_S/Math.floor(TURN_S/ROSE.FLOW_LAP_S*Math.pow(R_IN, 1.5)/(rc*Math.sqrt(rc)) + 0.5);
}
function skyAt(yaw, pitchDeg, rollDeg, sc){
  return { x: -(yaw - ROSE.YAW)*sc*ROSE.STAR_SLIDE, y: -(pitchDeg - ROSE.PITCH)*DEG*sc*ROSE.STAR_SLIDE, lean: rollDeg*DEG };
}
// A petal: a small leaf of soft light, solid on black, laid on with 'lighter'.
function bakePetal(doc, rgb){
  const S = 48, c = doc.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter';
  const leaf = (k, a) => {
    g.save(); g.translate(S/2, S/2); g.scale(k, k);
    g.beginPath(); g.moveTo(0, -19); g.bezierCurveTo(13, -9, 11, 10, 0, 19); g.bezierCurveTo(-11, 10, -13, -9, 0, -19); g.closePath();
    g.fillStyle = 'rgb(' + rgb.map(v => Math.round(v*a)).join(',') + ')'; g.fill(); g.restore();
  };
  leaf(1.0, 0.10); leaf(0.86, 0.14); leaf(0.72, 0.18); leaf(0.56, 0.24); leaf(0.38, 0.30);
  g.fillStyle = 'rgb(70,58,56)'; g.beginPath(); g.arc(S/2, S/2 - 2, 2.2, 0, TAU); g.fill();   // a small pale heart
  return c;
}

// A glint: a small soft spark of warm white, solid on black, laid on with 'lighter'.
function bakeGlint(doc){
  const S = 32, c = doc.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const gr = g.createRadialGradient(S/2, S/2, 0, S/2, S/2, S/2);
  gr.addColorStop(0, 'rgb(255,250,244)'); gr.addColorStop(0.18, 'rgb(190,176,170)'); gr.addColorStop(0.5, 'rgb(48,42,44)'); gr.addColorStop(1, 'rgb(0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return c;
}

// ---- the ride: Fall in ----------------------------------------------------
// About eleven seconds, every part of it eased (nothing starts or stops at
// once): the eye goes slowly to the ring (dive), the black opens into a tunnel
// of pink cords (tunnel), one soft gold swell (flash), and the way home. While
// the tunnel covers everything the eye is quietly set part of the way back, so
// the way home is a glide out and not the dive played backwards.
// stop() lets go early: it all eases home. With Reduce Motion there is no dive:
// a slow crossfade to the curtains and back.
// give() is the governor asking during a ride: the cords give first.
function smoother(x){ x = clamp01(x); return x*x*x*(x*(x*6 - 15) + 10); }
function rideTotal(){ return ROSE.RIDE_HOME_AT_S + ROSE.RIDE_OUT_S; }
function createRide(){
  const s = { on: false, t: 0, quit: 1, quitting: false, dive: 0, tunnel: 0, flash: 0, level: 0, askedAt: -1e9, asks: 0, rides: 0 };
  const off = () => { s.on = false; s.quitting = false; s.t = 0; s.quit = 1; s.dive = s.tunnel = s.flash = 0; s.level = 0; s.asks = 0; };
  return {
    state: s,
    start(){ if(s.on) return false; off(); s.on = true; s.rides++; return true; },
    stop(){ if(s.on) s.quitting = true; },
    end: off,
    step(dt, reduce){
      if(!s.on) return s;
      s.t += dt;
      if(s.quitting) s.quit *= Math.exp(-dt/ROSE.RIDE_QUIT_S);
      const t = s.t, total = rideTotal();
      if(t >= total || s.quit < 0.004){ off(); return s; }
      const flash = smoother((t - ROSE.RIDE_FLASH_AT_S)/ROSE.RIDE_FLASH_UP_S)*(1 - smoother((t - ROSE.RIDE_FLASH_AT_S - ROSE.RIDE_FLASH_UP_S)/ROSE.RIDE_FLASH_DOWN_S));
      let dive = 0, tunnel;
      if(reduce){
        const F = ROSE.RIDE_REDUCE_S;
        tunnel = smoother(t/F)*(1 - smoother((t - (total - F))/F));
      } else {
        dive = t < ROSE.RIDE_HOME_AT_S ? smoother(t/ROSE.RIDE_DIVE_S) : ROSE.RIDE_BACK*(1 - smoother((t - ROSE.RIDE_HOME_AT_S)/ROSE.RIDE_OUT_S));
        tunnel = smoother((t - ROSE.RIDE_OPEN_AT_S)/ROSE.RIDE_OPEN_S)*(1 - smoother((t - ROSE.RIDE_HOME_AT_S)/ROSE.RIDE_CLOSE_S));
      }
      s.dive = dive*s.quit; s.tunnel = tunnel*s.quit;
      s.flash = flash*s.quit*ROSE.RIDE_FLASH*(reduce ? ROSE.RIDE_REDUCE_FLASH : 1);
      return s;
    },
    cords(){ return ROSE.DIAL_CORDS[Math.min(s.level, ROSE.DIAL_CORDS.length - 1)]; },
    give(now){
      if(!s.on || s.tunnel < 0.05 || s.level >= ROSE.DIAL_CORDS.length - 1) return false;
      s.asks = now - s.askedAt < ROSE.DIAL_RUN_MS ? s.asks + 1 : 1;
      s.askedAt = now;
      if(s.asks >= 2) s.level++;                                 // one slow check is a moment; two running is a pace
      return true;
    },
  };
}

// The tunnel's cords: the Curtains' own recipe (a swaying line stroked twice,
// a wide halo of pure colour and a thin bright core, a small light at its tip),
// in pink, hung in rings down a tunnel. u is how far down the tunnel a cord's
// near end is: 0 in the far dark, 1 at the screen's edge.
function createCords(n, random){
  const rnd = random || Math.random, list = [], curtains = Math.max(1, Math.round(n/CORD_FOLD)), n255 = v => Math.round(255*v);
  for(let q = 0; q < curtains; q++){
    // one curtain: a few cords side by side that wave nearly together, and a thin veil of light between them
    const th = q*2.39996 + 0.3*(rnd() - 0.5), u0 = q/curtains*(1 + ROSE.CORD_LEN), sp = 0.5 + 0.35*rnd(), ph1 = rnd()*TAU, ph2 = rnd()*TAU;
    const hue0 = ROSE.CORD_HUE[0] + (ROSE.CORD_HUE[1] - ROSE.CORD_HUE[0])*rnd();
    for(let d = 0; d < CORD_FOLD; d++){
      const side = d - (CORD_FOLD - 1)/2;
      const hue = clamp(hue0 + 9*side, ROSE.CORD_HUE[0], ROSE.CORD_HUE[1]);
      const c = hslToRgb(hue, 1, 0.62), core = hslToRgb(hue, 1, 0.84);
      list.push({
        curtain: q, u0: u0, th: th, off: side*(0.15 + 0.04*rnd()),   // off: how far to the side of its curtain's middle it hangs (radians, at the curtain's widest)
        hue: hue, rgb: n255(c[0]) + ',' + n255(c[1]) + ',' + n255(c[2]), core: n255(core[0]) + ',' + n255(core[1]) + ',' + n255(core[2]),
        width: 0.8 + 0.55*rnd(), sp: sp, ph1: ph1 + 0.55*side, ph2: ph2 + 0.8*side,
        tw: rnd()*TAU, tv: TAU/(1.3 + 1.4*rnd()), at: 0.3 + 0.5*rnd(),                // its sparkle: comes and goes over a second or two, somewhere along it
      });
    }
  }
  return list;
}
// where a cord's near end is (0 .. 1 + CORD_LEN, so its tail clears the edge before it is born again), and its light there
function cordU(c, tz){ const span = 1 + ROSE.CORD_LEN, u = (c.u0 + tz) % span; return u < 0 ? u + span : u; }
function cordFade(u){ return sstep(0, 0.15, u)*(1 - sstep(0.9, 1 + ROSE.CORD_LEN, u)); }

// A soft round light, solid on black, laid on with 'lighter'.
function bakeGlow(doc, rgb){
  const S = 48, c = doc.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const gr = g.createRadialGradient(S/2, S/2, 0, S/2, S/2, S/2), at = k => 'rgb(' + Math.round(rgb[0]*k) + ',' + Math.round(rgb[1]*k) + ',' + Math.round(rgb[2]*k) + ')';
  gr.addColorStop(0, at(1)); gr.addColorStop(0.22, at(0.55)); gr.addColorStop(0.55, at(0.14)); gr.addColorStop(1, 'rgb(0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return c;
}

// The song's biggest drop, for the ride that goes by itself: where the sound
// steps up the most (the four seconds after against the four before), not in
// the song's first 20 s (or its first sixth) nor its last 32 s. Seconds from
// the song's start, or -1 when it has no clear one (a song that is level all
// the way). samples: one channel of the song, at any rate.
function dropAt(samples, rate){
  const hop = Math.max(1, Math.round(rate*0.25)), n = Math.floor(samples.length/hop), W = 16;
  if(!(n > W*4)) return -1;
  const sum = new Float64Array(n + 1);
  let top = 0;
  for(let i = 0; i < n; i++){
    let q = 0;
    for(let j = i*hop, end = j + hop; j < end; j++) q += samples[j]*samples[j];
    const v = Math.sqrt(q/hop);
    if(v > top) top = v;
    sum[i + 1] = sum[i] + v;
  }
  if(!(top > 1e-5)) return -1;
  const len = n*0.25, from = Math.max(W, Math.ceil(Math.max(20, len/6)/0.25)), to = Math.min(n - W, Math.floor((len - 32)/0.25));
  let best = -1, bestAt = -1;
  for(let i = from; i <= to; i++){
    const after = (sum[i + W] - sum[i])/W, before = (sum[i] - sum[i - W])/W, step = (after - before)/top;
    if(after < 0.3*top) continue;                                // it lands in a full passage
    if(step > best){ best = step; bestAt = i; }
  }
  return best >= 0.1 ? bestAt*0.25 : -1;
}

// ---- the song's moments: the stage -----------------------------------------
// Three small scenes the song can set off, and the one rule that keeps them
// gentle: ONE AT A TIME. Each has the stage to itself, is eased from its first
// frame to its last (nothing starts or stops at once), and none shares it with
// the ride (Fall in), the ending's gold flare or the postcard.
//   jets   a big section lands: two soft pink beams swell from the poles, hold, and fade (8 s)
//   fall   the small star that has been waiting on its orbit stretches along its path and falls in (3.6 s);
//          a landing takes the star when one is waiting, the jets when not, so they take turns
//   twin   a chorus that holds: a small second black hole glides in, the two go once round each other, it drifts away
// step() is given the frame's step and what is known (o):
//   playing, reduce   as everywhere
//   surgeAt           the page's own mark of a big section landing (it changes when one lands)
//   warm              the ears' chorus, 0..1 (eased over seconds)
//   beatMs            the tempo, for the twin's turn
//   song              { at, len }: none begins that would not be over before the ending's flare
//   hold              the stage must be empty: a ride, the postcard, the game. One that is on eases out (STAGE_QUIT_S)
//   rideIn            seconds until a ride that goes by itself (0: any moment now; under 0 or missing: none is coming)
//   eye               the eye is in a moment of its own (the twin waits for a held picture)
//   may               { jets, star, twin }: the page's switches (missing: on)
//   mode              'full', 'lean' (the cost dial is well down: drawn more simply) or 'none' (at its floor: none begins)
// With Reduce Motion: no jets, no fall, no twin. The star may still wait on
// its orbit, slowly; it is never drawn out.
function jetsLen(){ return ROSE.JET_UP_S + ROSE.JET_HOLD_S + ROSE.JET_DOWN_S; }
function twinTurnS(beatMs){ return clamp(beatMs > 250 && beatMs < 1600 ? ROSE.TWIN_BEATS*beatMs/1000 : ROSE.TWIN_MIN_S, ROSE.TWIN_MIN_S, ROSE.TWIN_MAX_S); }
function createStage(){
  const s = { name: '', t: 0, len: 0, quitT: -1, k: 1, rest: 1e9, restNeed: 0, last: '', surge: undefined, count: 0,
              jets: 0, jetLen: 0, jetAge: 0,
              star: { u: 0, a: 0, r: ROSE.STAR_R, th: 2.2, fall: 0, stretch: 1, since: ROSE.STAR_AGAIN_S - ROSE.STAR_FIRST_S },
              gulp: 0, gulpT: -1,
              twin: { k: 0, ang: 0, far: ROSE.TWIN_FAR_OUT, w: 0 }, turnS: ROSE.TWIN_MIN_S, armed: true, twinRest: 1e9, chorusFor: 0,
              ox: 0, oy: 0 };
  const st = s.star, tw = s.twin;
  const begin = (name, len) => { s.name = name; s.t = 0; s.len = len; s.quitT = -1; s.k = 1; s.count++; };
  const end = () => {
    if(s.name === 'fall'){ st.u = 0; st.a = 0; st.r = ROSE.STAR_R; st.th += 2.4; st.fall = 0; st.stretch = 1; st.since = 0; if(s.k > 0.5) s.gulpT = 0; }   // taken: the ring's one soft swell (not when it was let go)
    if(s.name === 'twin') s.twinRest = 0;
    s.last = s.name; s.restNeed = ROSE.STAGE_REST_S[s.name] || 0; s.rest = 0; s.name = ''; s.t = 0; s.quitT = -1; s.k = 1;
  };
  return {
    state: s,
    busy(){ return !!s.name; },
    quit(){ if(s.name && s.quitT < 0) s.quitT = 0; },
    // for a script or a check: start one now, whatever the song says (false: the stage is taken, or there is no such moment)
    start(name, beatMs){
      if(s.name) return false;
      if(name === 'jets') begin('jets', jetsLen());
      else if(name === 'fall'){ st.u = 1; begin('fall', ROSE.STAR_FALL_S); }
      else if(name === 'twin'){ s.turnS = twinTurnS(beatMs); tw.ang = -0.6; begin('twin', ROSE.TWIN_IN_S + s.turnS + ROSE.TWIN_OUT_S); }
      else return false;
      return true;
    },
    step(dt, o){
      const playing = !!o.playing, reduce = !!o.reduce, may = o.may || {}, mode = o.mode || 'full';
      const song = o.song && o.song.len >= ROSE.FLARE_MIN_SONG_S ? o.song : null, left = song ? song.len - song.at : Infinity;
      const room = len => left > ROSE.FLARE_FROM_S + len + ROSE.STAGE_END_S && !(o.rideIn >= 0 && o.rideIn < len + ROSE.STAGE_END_S);
      const can = playing && !reduce && !o.hold && mode !== 'none';
      // one that is on gives way: to a ride, the postcard, the ending, Reduce Motion, its own switch
      if(s.name && s.quitT < 0 && (o.hold || reduce || left < ROSE.FLARE_FROM_S + 0.5 || may[s.name === 'fall' ? 'star' : s.name] === false)) s.quitT = 0;
      // a big section lands
      const surge = o.surgeAt || 0;
      if(s.surge === undefined) s.surge = surge;
      const landed = surge !== s.surge; s.surge = surge;
      if(!s.name) s.rest += dt;
      s.twinRest += dt;
      const free = can && !s.name && s.rest >= s.restNeed;
      if(landed && free){
        if(may.star !== false && st.u >= 1 && room(ROSE.STAR_FALL_S)) begin('fall', ROSE.STAR_FALL_S);
        else if(may.jets !== false && room(jetsLen())) begin('jets', jetsLen());
      }
      // a chorus that holds
      const warm = clamp01(o.warm || 0);
      if(warm < 0.25) s.armed = true;                            // once a chorus: it must have been and gone before another brings one
      s.chorusFor = can && warm >= ROSE.TWIN_WARM ? s.chorusFor + dt : 0;
      if(free && !s.name && may.twin !== false && s.armed && s.twinRest >= ROSE.TWIN_REST_S && s.chorusFor >= ROSE.TWIN_CHORUS_S && !o.eye){
        const turnS = twinTurnS(o.beatMs), len = ROSE.TWIN_IN_S + turnS + ROSE.TWIN_OUT_S;
        if(room(len)){ s.turnS = turnS; tw.ang = -0.6; s.armed = false; begin('twin', len); }   // (it comes from the right, in front of the disk)
      }
      // the clock of the one that is on
      if(s.name){
        s.t += dt;
        if(s.quitT >= 0){ s.quitT += dt; s.k = 1 - smoother(s.quitT/ROSE.STAGE_QUIT_S); }
        if(s.t >= s.len || s.k <= 0) end();
      }
      const t = s.t, k = s.k;
      // the jets
      if(s.name === 'jets'){
        const up = smoother(t/ROSE.JET_UP_S);
        s.jets = up*(1 - smoother((t - ROSE.JET_UP_S - ROSE.JET_HOLD_S)/ROSE.JET_DOWN_S))*k;
        s.jetLen = 0.3 + 0.7*up; s.jetAge = t;
      } else { s.jets = 0; s.jetLen = 0; s.jetAge = 0; }
      // the star: there when a song is playing and nothing else needs the stage clear; it goes before the ending
      const falling = s.name === 'fall';
      if(!falling){
        st.since += playing ? dt : 0;
        const want = playing && may.star !== false && !o.hold && mode !== 'none' && left > ROSE.FLARE_FROM_S + 4 && st.since >= ROSE.STAR_AGAIN_S;
        st.u = clamp01(st.u + (want ? dt : -dt)/ROSE.STAR_IN_S/(reduce ? 2 : 1));
        st.a = smoother(st.u); st.fall = 0; st.stretch = 1; st.r = ROSE.STAR_R;
      } else {
        const u = clamp01(t/s.len);
        st.fall = u; st.a = k*(1 - sstep(0.8, 1, u));                              // (its light is out as it reaches the shadow)
        st.r = ROSE.STAR_R - (ROSE.STAR_R - ROSE.STAR_END)*Math.pow(u, 2.2);       // slowly at first, as a thing falls
        st.stretch = 1 + (ROSE.STAR_STRETCH - 1)*sstep(0.12, 0.9, u);
      }
      st.th += ROSE.STAR_PACE*2.2/(st.r*Math.sqrt(st.r))*(reduce ? 0.25 : 1)*(1 + ROSE.STAR_SWIRL*smoother(st.fall))*dt;
      if(st.th > TAU) st.th -= TAU;
      // the ring's one soft swell as the star is taken
      if(s.gulpT >= 0){
        s.gulpT += dt;
        s.gulp = smoother(s.gulpT/ROSE.GULP_UP_S)*(1 - smoother((s.gulpT - ROSE.GULP_UP_S)/ROSE.GULP_DOWN_S));
        if(s.gulpT >= ROSE.GULP_UP_S + ROSE.GULP_DOWN_S){ s.gulpT = -1; s.gulp = 0; }
      }
      // the twin: in from afar, once round, and away. The hole leans the other way: they go round each other.
      if(s.name === 'twin'){
        const tin = ROSE.TWIN_IN_S, tout = ROSE.TWIN_OUT_S, home = s.len - tout;
        const w = smoother(t/tin)*(1 - smoother((t - home)/tout));                 // how much of a dance it is: 0 arriving and leaving, 1 between
        tw.w = w;
        tw.k = smoother(t/(0.6*tin))*(1 - smoother((t - (s.len - 0.6*tout))/(0.6*tout)))*k;
        tw.far = ROSE.TWIN_FAR_OUT + (ROSE.TWIN_FAR - ROSE.TWIN_FAR_OUT)*w;
        tw.ang += TAU/s.turnS*(0.55 + 0.45*w)*dt;
        if(tw.ang > Math.PI) tw.ang -= TAU;
        s.ox = -ROSE.TWIN_LEAN*Math.cos(tw.ang)*w*tw.k; s.oy = ROSE.TWIN_LEAN*ROSE.TWIN_FLAT*Math.sin(tw.ang)*w*tw.k;
      } else { tw.k = 0; tw.w = 0; s.ox = 0; s.oy = 0; }
      return s;
    },
  };
}

// The sparks at the shadow's edge: each is born on the ring, drifts a little way out and round, and is gone: one slow
// rise and fade (never a twinkle). `breath` (0..1, the sway's own slow breath) is how strong one born now is, so
// more of them show on each out-breath: the hole seems to breathe. step() moves them on; each has u (0..1 of its
// life), th (where on the ring it was born), k (its strength), out and curl (how far it goes).
function createSparks(n, random){
  const rnd = random || Math.random, list = [];
  const born = (p, breath) => {
    p.th = rnd()*TAU; p.life = ROSE.SPARK_S[0] + (ROSE.SPARK_S[1] - ROSE.SPARK_S[0])*rnd();
    p.out = ROSE.SPARK_OUT[0] + (ROSE.SPARK_OUT[1] - ROSE.SPARK_OUT[0])*rnd(); p.curl = ROSE.SPARK_CURL*(0.5 + rnd());
    p.k = (1 - ROSE.SPARK_BREATH*(1 - clamp01(breath)))*(0.6 + 0.4*rnd()); p.size = 0.7 + 0.6*rnd();
    return p;
  };
  for(let i = 0; i < n; i++){ const p = born({ u: 0 }, 0.5); p.u = (i + rnd())/n; list.push(p); }   // (they begin spread over their lives: not all at once)
  return {
    list: list,
    step(dt, breath, reduce){
      const slow = reduce ? ROSE.SPARK_REDUCE_SLOW : 1;
      for(const p of list){ p.u += dt/(p.life*slow); if(p.u >= 1){ born(p, breath); p.u -= Math.floor(p.u); } }
    },
  };
}
// A spark's light for how far through its life it is: up over the first third, down over the rest. Nothing at either end.
function sparkLight(u){ return sstep(0, 0.32, u)*(1 - sstep(0.38, 1, u)); }

// A petal a touch let go: where it is, `u` of the way through its life (0..1), having begun `rho0` shadow radii from
// the hole's middle at the angle `phi0`. It goes in slowly at first and slowly at the last (never a snap), round the
// hole the one way, quicker as it nears (createDrops keeps its angle); it appears over its first moments and is gone before the shadow.
function tapPath(u, rho0){
  const fall = u*u*(3 - 2*u);
  return { rho: ROSE.TAP_END + (rho0 - ROSE.TAP_END)*(1 - fall),
           a: sstep(0, 0.12, u)*(1 - sstep(0.76, 0.98, u)), size: 1 - 0.5*sstep(0.3, 1, u), bloom: sstep(0, 0.05, u)*(1 - sstep(0.05, 0.22, u)) };
}
function createDrops(random){
  const rnd = random || Math.random, list = [];
  return {
    list: list,
    // rho, phi: where the touch was, from the hole's middle (shadow radii; radians, counter-clockwise from the right)
    add(rho, phi, max){
      if(list.length >= (max === undefined ? ROSE.TAP_MAX : max)) return false;
      const r0 = Math.max(ROSE.TAP_FROM, rho);
      list.push({ u: 0, rho0: r0, phi: phi, life: clamp(ROSE.TAP_S + ROSE.TAP_FAR_S*(r0 - 2), ROSE.TAP_S, ROSE.TAP_MAX_S),
                  rot: rnd()*TAU, rotV: (rnd() - 0.5)*1.2, flip: rnd()*TAU, flipV: 0.6 + rnd()*0.6, size: 0.9 + 0.3*rnd() });
      return true;
    },
    step(dt, reduce){
      const slow = reduce ? ROSE.TAP_REDUCE_SLOW : 1;
      for(let i = list.length - 1; i >= 0; i--){
        const p = list[i], rho = tapPath(p.u, p.rho0).rho;
        p.u += dt/(p.life*slow); p.phi += ROSE.TAP_SWIRL/(rho*Math.sqrt(rho))*dt/slow;      // round the hole: quicker close in
        p.rot += p.rotV*dt/slow; p.flip += p.flipV*dt/slow;
        if(p.u >= 1) list.splice(i, 1);
      }
    },
    clear(){ list.length = 0; },
  };
}
// The words' bend: for a word `t` of the way from its line's middle to the line's end (-1..1), how much lower it sits
// (of the letters' height) and how far it is turned (degrees). `k`: +1 the line arches over the hole, -1 under it, 0 straight.
function wordBend(t, k){
  const x = clamp(t, -1, 1);
  return { sag: ROSE.BEND_SAG_EM*x*x*k, tilt: ROSE.BEND_TILT*x*k };
}

// A jet: a soft beam of light, narrow at its foot and wider toward its tip,
// where it fades into nothing. Its foot is at the picture's bottom middle.
// Solid on black, laid on with 'lighter'.
function bakeJet(doc, rgb){
  const W = 64, H = 256, c = doc.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H), px = img.data;
  for(let y = 0; y < H; y++){
    const v = 1 - (y + 0.5)/H;                                   // 0 at the foot, 1 at the tip
    const along = sstep(0, 0.06, v)*Math.pow(1 - v, 1.15);       // it rises out of the hole's edge, and thins to nothing: no end to see
    const wide = (0.30 + 0.70*Math.pow(v, 0.6))*W*0.30;
    for(let x = 0; x < W; x++){
      const d = (x + 0.5 - W/2)/wide, side = 1 - sstep(0.72, 1, Math.abs(x + 0.5 - W/2)/(W/2));   // (nothing at the picture's own edges)
      const a = along*Math.exp(-d*d*1.6)*side, i = (y*W + x)*4;
      px[i] = Math.round(rgb[0]*a); px[i + 1] = Math.round(rgb[1]*a); px[i + 2] = Math.round(rgb[2]*a); px[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

// ---- the scene ------------------------------------------------------------
const CORD_SEGS = 12, CORD_FOLD = 3;   // points along a cord; cords to a curtain
function create(doc){
  const cv = doc.createElement('canvas');
  const opts = { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' };   // a solid picture: Safari keeps see-through canvas pixels poorly
  let gl = cv.getContext('webgl', opts) || cv.getContext('experimental-webgl', opts);
  if(!gl) throw new Error('Rose Black Hole: no WebGL');
  let lost = false;
  const onLost = e => { e.preventDefault(); lost = true; };
  cv.addEventListener('webglcontextlost', onLost);
  const U = {};
  try {
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Rose Black Hole: ' + gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Rose Black Hole: ' + gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  for(const n of ['uRes','uCam','uRight','uUp','uFwd','uTanHalf','uTurn','uArm','uSeed','uGlow','uRing','uWarm','uFlare','uCore','uC2','uC3','uC4','uIriA','uIri','uIriFlow','uIriGain','uShift']) U[n] = gl.getUniformLocation(prog, n);
  } catch(e){                                                  // it could not be made (a lost context, a shader this GPU will not take): what was begun is given back
    cv.removeEventListener('webglcontextlost', onLost);
    try{ const ext = gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e2){}
    cv.width = cv.height = 1;
    throw e;
  }

  const ears = createEars(), sway = createSway(), dial = createDial(), camera = createCamera(), iris = createIris(mulberry32(11)), ride = createRide(), stage = createStage(), lens = createLens(), drops = createDrops();
  const jetHalo = bakeJet(doc, [255, 112, 186]), jetCore = bakeJet(doc, [255, 206, 228]), starGlow = bakeGlow(doc, [255, 204, 158]);
  const trail = new Float32Array(2*ROSE.STAR_TRAIL); let trailN = 0, trailAt = 0, starX = 0, starY = 0, starAng = 0, starSeen = false;
  let twinPic = null, twinCtx = null, twinSized = false;        // the twin's picture: a small copy of the trace
  let sparks = null, sparkN = 0, lensK = 1, lensShare = -1, sparkOn = -1, stretchK = -1;   // the bent stars, the sparks, the petals' time: each eased in and out
  let lensAt_ = null, lensN = 0, sparksOn = 0;
  const seenAt = { cx: 0, cy: 0, R: 0, ok: false };          // where the hole was last drawn, for a touch
  let ridePending = false;                                     // a ride was asked for while a moment had the stage: it goes as soon as that has eased out
  const cordGlow = bakeGlow(doc, [255, 120, 190]), pts = new Float32Array(2*(CORD_SEGS + 1)), edge = new Float32Array(2*(CORD_SEGS + 1));
  let cords = null, cordN = 0, cordShare = -1, sparkShare = 1, tz = 0;
  const glintPic = bakeGlint(doc), ringHue = new Float32Array(ROSE.IRI_STOPS + 1), ringDim = new Float32Array(ROSE.IRI_STOPS + 1);
  const petalsRose = bakePetal(doc, [255, 132, 172]), petalsGold = bakePetal(doc, [255, 204, 128]);
  let petals = null, petalN = 0, petalShare = -1;
  let stars = null, starsKey = '';
  let mid = null, midCtx = null;                               // the trace at twice its size: the first of two steps up to the screen
  let veil = null, veilCtx = null;                             // how much of the sky shows through the disk: white where there is none of it, dark where it is bright
  let last = 0, tGas = 30, arm = 0, open = 0, tint = null, core = 0;
  let seen = null;                                             // the last frame's size, for the dial's question
  const stats = { k: 0, tw: 0, th: 0, level: 0, max: dial.state.max, petals: 0 };

  function frame(ctx, now, o){
    if(lost || gl.isContextLost()) throw new Error('Rose Black Hole: its 3D picture was lost');
    const w = o.w, h = o.h, dpr = Math.max(1, o.dpr || 1);
    if(!(w > 0 && h > 0)) return;                               // a window of no size: nothing to draw into
    const away = last ? now - last : Infinity;
    const fresh = away > 1000;                                  // just come on screen, or back after a pause
    const dt = fresh ? 0.016 : Math.min(0.1, away/1000);
    last = now;
    if(fresh){ dial.open(now); ride.end(); ridePending = false; drops.clear(); }                    // a ride does not wait for a picture that was away
    if(away > ROSE.OPEN_AFTER_S*1000) open = 0;                 // a real arrival comes out of the dark; a stalled moment does not go dark again
    open = Math.min(1, open + dt/ROSE.OPEN_S);
    const reduce = !!o.reduce;
    const e = ears.step(dt, o);
    const sw = sway.step(dt, o.beatMs || 0, !!o.playing, reduce);
    dial.step(now, o.gapMs || 16, o.budgetMs || 16.7, o.mayClimb !== false);
    // the ride (Fall in): let go if the song's ending is near, so the flare is the song's own
    if(ride.state.on && o.song && o.song.len > 0 && o.song.len - o.song.at < ROSE.RIDE_END_S) ride.stop();
    if(ridePending && !stage.busy()){ ridePending = false; ride.start(); }   // the moment has let go: the ride has the stage to itself
    const rd = ride.step(dt, reduce);
    const deep = rd.tunnel >= 0.999;                             // the tunnel covers everything: the hole is neither traced nor drawn

    // the gas's clock and the arms' sweep (kept small, so a long evening loses no precision)
    tGas += dt*e.spin; if(tGas > TURN_S) tGas -= TURN_S;
    arm += 0.21*dt*e.spin; if(arm > Math.PI) arm -= Math.PI;

    // the Colour mood, eased
    const want = tintStops(o.tint, ROSE.TINT);
    if(!tint) tint = want;
    else { const k = 1 - Math.exp(-dt/ROSE.TINT_S); for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) tint[i][j] += (want[i][j] - tint[i][j])*k; }

    core += (clamp01(o.core || 0) - core)*(1 - Math.exp(-dt/ROSE.TINT_S));   // a warm album cover, eased the same way

    // the ring's living colour
    iris.step(dt, e.glow, e.warm, o.tint, reduce, dial.glints());
    const ir = iris.state;

    // the eye: where its dance has it (or, for a script, where it is told to be)
    const zone = o.zone && o.zone.bottom > o.zone.top ? o.zone : null;
    const tanHome = tanHalfFor(w, h), tanHalf = tanHome*(1 - (1 - ROSE.RIDE_ZOOM)*rd.dive*rd.dive), short = Math.min(w, h), hx = w/2, hy = h/2;   // the ride: looking closer
    const eye = camera.step(dt, { playing: o.playing, reduce: reduce, beatMs: o.beatMs, bass: o.bass, voice: o.voice, treble: o.treble,
                                  chorus: o.chorus, warm: o.warm, song: o.song, surgeAt: o.surgeAt, words: !!zone, dance: o.dance, twin: stage.state.name === 'twin' }, e, sw);
    // the song's moments: the jets, the star, the twin (one at a time; never with a ride, the ending's flare or the postcard)
    const sg = stage.step(dt, { playing: o.playing, reduce: reduce, surgeAt: o.surgeAt, warm: e.warm, beatMs: o.beatMs, song: o.song,
                                hold: !!o.hold || ride.state.on || ridePending, rideIn: o.rideIn, eye: !!eye.moment, may: o.fx, mode: dial.moments() });
    const cx = hx + sg.ox*short, cy = hy + sg.oy*short;          // where the hole is: the middle, but for the twin's dance (it leans a very little)
    const at = o.cam || eye;
    let dist = eyeDist(w, h, at.closer);
    // with lyrics on, the ring's top never goes up behind the words: the eye comes no nearer than that
    if(zone && !o.cam){
      const room = Math.max(shadowRadius(eyeDist(w, h, ROSE.CLOSER), tanHome, short), hy - zone.bottom - 8);
      dist = Math.max(dist, distForRadius(room, tanHome, short));
    }
    dist += (Math.min(dist, ROSE.RIDE_NEAR) - dist)*rd.dive;         // the ride: nearer (after the words' say: in the ride the hole goes behind them, and past)
    const pitch = at.pitch, roll = at.roll, yaw = at.yaw === undefined ? ROSE.YAW : at.yaw;
    const B = basis(yaw, pitch*DEG, roll*DEG, dist);

    // the trace
    const tr = traceSize(w, h, dpr, !!o.phone, dial.trace(), o.trace || 0);
    seen = { w: w, h: h, dpr: dpr, phone: !!o.phone, forced: o.trace || 0 };
    if(cv.width !== tr.w || cv.height !== tr.h){ cv.width = tr.w; cv.height = tr.h; }
    // diving, fewer of the trace's pixels are used (its lower left corner), so the nearer view costs no more; the canvas keeps its size
    const part = rd.dive > 0 ? Math.sqrt(1 - (1 - ROSE.RIDE_TRACE)*rd.dive) : 1;
    const vw = part < 1 ? Math.max(2, Math.round(tr.w*part)) : tr.w, vh = part < 1 ? Math.max(2, Math.round(tr.h*part)) : tr.h;
    const srcX = part < 1 ? 0.5 : 0, srcY = part < 1 ? tr.h - vh + 0.5 : 0, srcW = part < 1 ? vw - 1 : tr.w, srcH = part < 1 ? vh - 1 : tr.h;   // where the trace's picture is in its canvas
    if(!deep){
    gl.viewport(0, 0, vw, vh);
    gl.uniform2f(U.uRes, vw, vh);
    gl.uniform3f(U.uCam, B.P[0], B.P[1], B.P[2]);
    gl.uniform3f(U.uRight, B.R[0], B.R[1], B.R[2]);
    gl.uniform3f(U.uUp, B.U[0], B.U[1], B.U[2]);
    gl.uniform3f(U.uFwd, B.F[0], B.F[1], B.F[2]);
    gl.uniform1f(U.uTanHalf, tanHalf);
    gl.uniform1f(U.uTurn, tGas/TURN_S);
    gl.uniform1f(U.uArm, arm);
    gl.uniform1f(U.uSeed, reduce ? 0.37 : (now*0.001) % 1);
    gl.uniform1f(U.uGlow, e.glow);
    gl.uniform1f(U.uRing, e.ring);
    gl.uniform1f(U.uWarm, e.warm*ROSE.WARM);
    gl.uniform1f(U.uFlare, e.flare);
    gl.uniform1f(U.uCore, core);
    gl.uniform3f(U.uC2, tint[0][0], tint[0][1], tint[0][2]);
    gl.uniform3f(U.uC3, tint[1][0], tint[1][1], tint[1][2]);
    gl.uniform3f(U.uC4, tint[2][0], tint[2][1], tint[2][2]);
    gl.uniform4f(U.uIriA, ir.a[0], ir.a[1], ir.a[2], ir.a[3]);
    gl.uniform4f(U.uIri, ir.hue/360, ir.lean/360, ir.spread/360, ir.sat);
    gl.uniform1f(U.uIriFlow, ir.flow);
    gl.uniform1f(U.uIriGain, ROSE.IRI_GAIN*(0.45 + 0.75*e.ring)*(1 + 0.25*e.warm));
    gl.uniform2f(U.uShift, (cx - hx)*vw/w, -(cy - hy)*vh/h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // the flat pictures, and the trace laid over them
    const key = w + 'x' + h + '@' + dpr.toFixed(3);
    const S = starSide(w, h);
    if(key !== starsKey){ if(stars) stars.width = stars.height = 0; stars = bakeStars(doc, S, Math.min(dpr, 2700/S)); starsKey = key; }
    const R = shadowRadius(dist, tanHalf, short), sc = short/2/tanHalf, scHome = short/2/tanHome;   // scHome: the sky does not zoom with the ride
    // one soft light from the middle, no edge: rose (far down the tunnel), turning gold as the ride's swell comes
    const goldLight = (f, rose, reach) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach), m = Math.min(1, f/0.12);
      g.addColorStop(0, 'rgba(255,' + Math.round(120 + 96*m) + ',' + Math.round(170 - 14*m) + ',' + Math.min(1, rose*(1 - m) + 1.7*f).toFixed(4) + ')');
      g.addColorStop(0.22, 'rgba(255,196,118,' + (0.7*f).toFixed(4) + ')');
      g.addColorStop(0.6, 'rgba(255,176,110,' + (0.16*f).toFixed(4) + ')');
      g.addColorStop(1, 'rgba(255,160,120,' + (0.03*f).toFixed(4) + ')');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
    };
    ctx.save();
    try {
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    let glintsOn = 0, drawn = 0, shareN = 0;
    if(!deep){
    // the sky: it leans with the eye and slides as the eye goes round and over the hole
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    {
      const sky = skyAt(yaw, pitch, roll, scHome), half = Math.hypot(w, h)/2 + 2;
      const ox = ((sky.x % S) + S) % S, oy = ((sky.y % S) + S) % S;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
      ctx.translate(hx, hy); ctx.rotate(sky.lean);
      for(let ty = oy - S*Math.ceil((half + oy)/S); ty < half; ty += S)
        for(let tx = ox - S*Math.ceil((half + ox)/S); tx < half; tx += S) ctx.drawImage(stars, tx, ty, S, S);
      // lensing: the brighter stars near the hole are shown where its gravity bends their light to (lensAt). Each
      // one's own place in the tile is put out, and it is drawn again further out round the hole, drawn out along
      // the ring the nearer it passes. The bending breathes with the bass (the glow, eased once more): a slow swim.
      // The disk and the shadow, laid on after this, hide them as they hide the sky.
      const lensTo = (o.fx && o.fx.lens === false ? 0 : 1)*dial.extras()*(1 - sstep(0.05, 0.5, rd.dive));   // (not in a ride: the sky is left behind)
      if(lensShare < 0 || fresh) lensShare = lensTo; else lensShare += (lensTo - lensShare)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));
      lensK = lens.step(e.glow, dt, reduce);
      lensN = 0;
      if(lensShare > 0.002 && stars.list){
        const E = ROSE.LENS_E*R*lensK, reach = Math.min(ROSE.LENS_REACH*R, 0.48*S);   // (never wider than the tile: a star has one nearest copy, and is let go before it changes)
        const cl = Math.cos(sky.lean), sl = Math.sin(sky.lean), gx = (cx - hx)*cl + (cy - hy)*sl, gy = -(cx - hx)*sl + (cy - hy)*cl;   // the hole, in the sky's own leaning frame
        const L = stars.list;
        if(!lensAt_ || lensAt_.length < L.length*3) lensAt_ = new Float32Array(L.length*3);
        ctx.fillStyle = '#000';
        for(let i = 0; i < L.length; i++){
          const q = L[i];
          let dx = ox + q.x - gx, dy = oy + q.y - gy;
          dx -= S*Math.round(dx/S); dy -= S*Math.round(dy/S);        // (the copy of the tile nearest the hole)
          const b = Math.hypot(dx, dy);
          if(b >= reach || b < 0.5){ lensAt_[i*3 + 2] = 0; continue; }
          lensAt_[i*3] = dx; lensAt_[i*3 + 1] = dy; lensAt_[i*3 + 2] = 1 + (lensAt(b, E, reach)/b - 1)*lensShare;
          ctx.beginPath(); ctx.arc(gx + dx, gy + dy, q.rad*2.1 + 0.9, 0, TAU); ctx.fill();
        }
        for(let i = 0; i < L.length; i++){
          const k = lensAt_[i*3 + 2];
          if(!k) continue;
          const q = L[i], x = gx + lensAt_[i*3]*k, y = gy + lensAt_[i*3 + 1]*k, arc = Math.min(ROSE.LENS_ARC, k);
          if(arc > 1.05){ ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(lensAt_[i*3 + 1], lensAt_[i*3]) + Math.PI/2); ctx.scale(arc, 1/Math.sqrt(arc)); ctx.translate(-x, -y); }   // (longer along the ring, thinner across it, as bent light is)
          ctx.fillStyle = q.skirt; ctx.beginPath(); ctx.arc(x, y, q.rad*2.1, 0, TAU); ctx.fill();
          ctx.fillStyle = q.core; ctx.beginPath(); ctx.arc(x, y, q.rad, 0, TAU); ctx.fill();
          if(arc > 1.05) ctx.restore();
          lensN++;
        }
      }
      ctx.restore();
    }
    // the twin (createStage): a small second black hole. It is the hole's own picture, small and turned the other
    // way (a mirror of the trace, so it is alive as the hole is), with a true black shadow and a thin ring of its
    // own. It goes round in the disk's plane: on its far half-turn it is drawn here, with the sky, and the disk hides it as it
    // hides the stars behind it; on its near one, over that light (see below), with a little shade under it so the
    // disk behind is dimmer. Between the two it changes over slowly, so nothing pops.
    const moments = dial.moments();
    let twin = null;
    if(sg.twin.k > 0.003){
      const T = sg.twin, sn = Math.sin(T.ang), size = ROSE.TWIN_SIZE*(1 - 0.12*sn), rT = size*R;
      const dance = Math.min(ROSE.TWIN_FAR*R, ROSE.TWIN_FAR_SCREEN*w), out = Math.max(ROSE.TWIN_FAR_OUT*R, w/2 + 6*rT);
      const far = out + (dance - out)*T.w, x = hx + far*Math.cos(T.ang), y = hy - ROSE.TWIN_FLAT*far*sn;
      let light = T.k*ROSE.TWIN_BRIGHT;
      if(zone) light *= 1 - 0.6*sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y));   // dimmer behind the words
      // its picture: the part of the trace that holds the hole and its disk, its edges faded to nothing
      const HW = 5.0, HH = 2.7, kx = vw/w, ky = vh/h;             // half its width and height, in the hole's shadow radii; trace pixels a point
      const pw = clamp(Math.round(2*HW*ROSE.TWIN_SIZE*1.12*R*Math.min(dpr, 2)), 48, 720), ph = Math.max(24, Math.round(pw*HH/HW));
      if(!twinPic){ twinPic = doc.createElement('canvas'); twinCtx = twinPic.getContext('2d', { alpha: false }); }
      if(Math.abs(twinPic.width - pw) > pw*0.15 || !twinSized){ twinPic.width = pw; twinPic.height = ph; twinSized = true; }   // (made again only when the hole's size on screen has changed a good deal)
      const tw = twinPic.width, th = twinPic.height, g2 = twinCtx;
      g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1; g2.fillStyle = '#000'; g2.fillRect(0, 0, tw, th);
      // (the part of it that is on the trace: a wide disk runs off a phone's screen, and the fade below hides where)
      const x0 = Math.max(0, cx - HW*R), x1 = Math.min(w, cx + HW*R), y0 = Math.max(0, cy - HH*R), y1 = Math.min(h, cy + HH*R);
      if(x1 > x0 + 1 && y1 > y0 + 1){
        g2.imageSmoothingEnabled = true;
        g2.drawImage(cv, srcX + x0*kx, srcY + y0*ky, (x1 - x0)*kx, (y1 - y0)*ky,
                     (x0 - (cx - HW*R))/(2*HW*R)*tw, (y0 - (cy - HH*R))/(2*HH*R)*th, (x1 - x0)/(2*HW*R)*tw, (y1 - y0)/(2*HH*R)*th);
      }
      const reachX = Math.min(1, Math.min(cx, w - cx)/(HW*R));    // how much of its width the screen holds
      g2.save();
      g2.globalCompositeOperation = 'multiply';
      g2.translate(tw/2, th/2); g2.scale(tw/2*reachX, th/2);
      const fade = g2.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0, '#fff'); fade.addColorStop(0.62, '#fff'); fade.addColorStop(0.98, '#000'); fade.addColorStop(1, '#000');
      g2.fillStyle = fade; g2.fillRect(-1/reachX - 1, -2, 2/reachX + 2, 4);
      g2.restore();
      twin = { x: x, y: y, r: rT, hw: HW*size*R, hh: HH*size*R, k: T.k, light: light, front: sstep(-0.15, 0.15, -sn), lean: -roll*DEG - 0.10 };
    }
    const drawTwin = (over) => {
      const t = twin, f = over ? t.front : 1 - t.front, L = t.light*f, r = t.r;
      if(f < 0.004) return;
      ctx.save();
      ctx.translate(t.x, t.y); ctx.rotate(t.lean);
      ctx.globalCompositeOperation = 'source-over';
      if(over){                                                  // in front: the hole's disk behind it is a little shaded
        ctx.save(); ctx.scale(t.hw*0.78, t.hh*0.8);
        const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), d = 0.5*t.k*f;
        sh.addColorStop(0, 'rgba(0,0,0,' + d.toFixed(4) + ')'); sh.addColorStop(0.5, 'rgba(0,0,0,' + (0.7*d).toFixed(4) + ')'); sh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
      }
      // its shadow: true black
      ctx.globalAlpha = t.k*f; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(0, 0, Math.max(0, r - 0.3), 0, TAU); ctx.fill();
      if(L > 0.004){
        ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
        ctx.globalAlpha = Math.min(1, L);
        ctx.save(); ctx.scale(-1, 1); ctx.drawImage(twinPic, -t.hw, -t.hh, 2*t.hw, 2*t.hh); ctx.restore();   // (turned the other way: its gas goes round against the hole's)
        // its ring: a thin line of rose light, a softer one round it
        ctx.globalAlpha = 1;
        ctx.lineWidth = Math.max(2, 0.22*r); ctx.strokeStyle = 'rgba(255,120,176,' + (0.14*L*ring0).toFixed(4) + ')'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.lineWidth = Math.max(0.9, 0.06*r); ctx.strokeStyle = 'rgba(255,206,222,' + (0.8*L*ring0).toFixed(4) + ')'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    };
    const ring0 = 0.45 + 0.55*e.ring;                            // the voice is its ring's light too
    if(twin) drawTwin(false);
    // The disk hides the stars behind it (they are laid on as light, and would shine through it, and slide
    // across it as the eye turns). A small grey picture of the trace does it: white where the trace is dark,
    // dark where it is bright (one less its brightness, four times over), and the sky is multiplied by it.
    {
      const mw = Math.max(2, tr.w >> 1), mh = Math.max(2, tr.h >> 1);
      if(!veil){ veil = doc.createElement('canvas'); veilCtx = veil.getContext('2d', { alpha: false }); }
      if(veil.width !== mw || veil.height !== mh){ veil.width = mw; veil.height = mh; }
      const v = veilCtx;
      v.globalAlpha = 1; v.imageSmoothingEnabled = true;
      v.globalCompositeOperation = 'source-over'; v.fillStyle = '#fff'; v.fillRect(0, 0, mw, mh);
      v.globalCompositeOperation = 'luminosity'; v.drawImage(cv, srcX, srcY, srcW, srcH, 0, 0, mw, mh);        // grey: the trace's brightness
      v.globalCompositeOperation = 'difference'; v.fillRect(0, 0, mw, mh);             // one less it
      v.globalCompositeOperation = 'multiply'; v.drawImage(veil, 0, 0); v.drawImage(veil, 0, 0);   // twice over, and twice again
      ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(veil, 0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    // the ending's flare: a soft gold light in the space round the hole, under the disk
    if(e.flare > 0.004){
      const fr = Math.min(w, h)*0.8, g = ctx.createRadialGradient(cx, cy, R*0.9, cx, cy, fr);
      g.addColorStop(0, 'rgba(255,206,138,' + (0.26*e.flare).toFixed(4) + ')');
      g.addColorStop(0.35, 'rgba(255,170,120,' + (0.10*e.flare).toFixed(4) + ')');
      g.addColorStop(1, 'rgba(255,150,120,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    if(rd.flash > 0.004) goldLight(rd.flash, 0, Math.hypot(w, h)/2);   // the ride's gold swell, where the hole shows again: under the shadow and the disk, like the flare
    // the shadow: true black, and round at any size
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(0, R - 0.4), 0, TAU); ctx.fill();
    // the disk, its far side arched over the hole, its haze: light, added to what is there. Small as
    // it is traced, it is brought up to the screen in two steps (to twice its size, then the rest):
    // one long stretch draws small stairs along every thin streak, two shorter ones draw them smooth.
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    if(w*dpr/tr.w > ROSE.TWO_STEP){
      if(!mid){ mid = doc.createElement('canvas'); midCtx = mid.getContext('2d', { alpha: false }); }
      if(mid.width !== tr.w*2 || mid.height !== tr.h*2){ mid.width = tr.w*2; mid.height = tr.h*2; }
      midCtx.imageSmoothingEnabled = true;
      midCtx.drawImage(cv, 0, 0, mid.width, mid.height);
      if(part < 1) ctx.drawImage(mid, 1, (tr.h - vh)*2 + 1, vw*2 - 2, vh*2 - 2, 0, 0, w, h);
      else ctx.drawImage(mid, 0, 0, w, h);
    } else if(part < 1) ctx.drawImage(cv, 0.5, tr.h - vh + 0.5, vw - 1, vh - 1, 0, 0, w, h);
    else ctx.drawImage(cv, 0, 0, w, h);
    // the photon ring, over it: a crisp line of living colour, a soft one round it. The voice is its
    // light. Below where the near side of the disk crosses the hole it is behind the gas, and dimmer.
    const ring = e.ring*(1 + 0.25*e.flare)*(1 + ROSE.GULP*sg.gulp);   // (the star, taken: one soft swell)
    const cross = clamp01(0.5 + 0.5*R_IN*Math.sin(pitch*DEG)/(dist - R_IN*Math.cos(pitch*DEG))/(B_CRIT/dist));   // where it crosses, from the ring's top (0) to its foot (1)
    const behind = th => 1 - (1 - ROSE.RING_BEHIND)*clamp01((0.5 + 0.5*Math.sin(th) - (cross - 0.05))/0.12);   // th: round the ring as the canvas turns (clockwise from the right)
    const N = ROSE.IRI_STOPS, conic = typeof ctx.createConicGradient === 'function';
    for(let i = 0; i <= N; i++){ const th = TAU*i/N; ringHue[i] = iris.hueAt(-th); ringDim[i] = behind(th); }
    const gold = 0.8*e.flare;                                    // the ending: the ring goes gold with the flare, as it always did
    const paint = (i, sat, lit, a) => {
      const c = hslToRgb(ringHue[i], sat, lit);
      return 'rgba(' + Math.round(255*(c[0] + (1.0 - c[0])*gold)) + ',' + Math.round(255*(c[1] + (0.86 - c[1])*gold)) + ',' + Math.round(255*(c[2] + (0.66 - c[2])*gold)) + ',' + Math.min(1, a*ringDim[i]).toFixed(4) + ')';
    };
    const line = (width, sat, lit, a) => {
      ctx.lineWidth = width;
      if(conic){
        const gr = ctx.createConicGradient(0, cx, cy);
        for(let i = 0; i <= N; i++) gr.addColorStop(i/N, paint(i, sat, lit, a));
        ctx.strokeStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      } else for(let i = 0; i < N; i++){                         // an older browser: the same colours, a short arc each (added as light, the joins do not show)
        ctx.strokeStyle = paint(i, sat, lit, a); ctx.beginPath(); ctx.arc(cx, cy, R, TAU*(i - 0.5)/N, TAU*(i + 0.5)/N); ctx.stroke();
      }
    };
    const lws = 1 + 3*rd.dive;                                   // the ride: the line is nearer, so wider
    line((5.5 + 2.5*ring)*lws, ir.sat, 0.60, 0.12*ring);
    line(2.6*lws, ir.sat, 0.66, 0.28*ring);
    line(1.2*lws, Math.min(1, ir.sat + 0.1), 0.80, 0.92*ring);
    // small glints slide along it, each coming and going over a few seconds
    if(ir.glint > 0.01){
      const gu = Math.max(0.8, Math.min(w, h)/900);
      for(const q of ir.glints){
        const a = iris.glintLight(q)*ROSE.GLINT_BRIGHT*(0.55 + 0.45*ring)*behind(-q.th)*(1 - 0.5*e.flare);
        if(a < 0.01) continue;
        ctx.save();
        ctx.translate(cx + R*Math.cos(q.th), cy - R*Math.sin(q.th)); ctx.rotate(-q.th + Math.PI/2);
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(glintPic, -11*gu, -3*gu, 22*gu, 6*gu);     // long along the ring...
        ctx.drawImage(glintPic, -3.2*gu, -3.2*gu, 6.4*gu, 6.4*gu);   // ...with a small round heart
        ctx.restore();
        glintsOn++;
      }
    }
    stats.glints = glintsOn;

    // the sparks at the shadow's edge (createSparks): faint, each one slow rise and fade; more on the sway's out-breath
    {
      const wantS = o.phone ? ROSE.SPARKS_PHONE : ROSE.SPARKS;
      const onTo = (o.fx && o.fx.sparks === false ? 0 : 1)*dial.extras()*(1 - sstep(0.08, 0.6, rd.dive));
      if(sparkOn < 0 || fresh) sparkOn = onTo; else sparkOn += (onTo - sparkOn)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // eased: they leave and come back over seconds
      sparksOn = 0;
      if(sparkOn > 0.01){
        if(!sparks || sparkN !== wantS){ sparks = createSparks(wantS, mulberry32(31)); sparkN = wantS; }
        sparks.step(dt, 0.5 + 0.5*Math.sin(sw.phase), reduce);
        const shownS = reduce ? Math.ceil(wantS*ROSE.SPARK_REDUCE_N) : wantS, su = Math.max(0.8, short/900);
        const lit = ROSE.SPARK_LIGHT*sparkOn*(0.6 + 0.4*ring)*(1 - 0.5*e.flare);
        ctx.globalCompositeOperation = 'lighter';
        for(let i = 0; i < shownS; i++){
          const p = sparks.list[i], u = p.u, th = p.th + p.curl*u, rr = R*(1.01 + p.out*(1 - (1 - u)*(1 - u)));   // out quickly at first, then slower: it settles and is gone
          const x = cx + rr*Math.cos(th), y = cy - rr*Math.sin(th);
          let a = sparkLight(u)*p.k*lit*behind(-th);
          if(zone) a *= 1 - (1 - ROSE.PETAL_WORDS)*sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y));
          if(a < 0.012) continue;
          const sz = (7 + 6*p.size)*su*(1 - 0.3*u);
          ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glintPic, x - sz/2, y - sz/2, sz, sz);
          sparksOn++;
        }
        ctx.globalAlpha = 1;
      }
    }

    // the jets (createStage): two soft beams of pink light along the hole's own axis, as the eye sees it. Light, added.
    if(sg.jets > 0.003){
      const ax = B.R[1], ay = -B.U[1], al = Math.hypot(ax, ay) || 1, ux = ax/al, uy = ay/al;   // the axis on the screen (up), and how much of its length shows
      const L = ROSE.JET_LEN*short*(h > w ? Math.min(ROSE.JET_TALL, h/w) : 1)*al*sg.jetLen, Wd = ROSE.JET_WIDE*short, lit = ROSE.JET_BRIGHT*sg.jets;
      ctx.globalCompositeOperation = 'lighter';
      for(let side = 1; side >= -1; side -= 2){
        const dx = ux*side, dy = uy*side, k = lit*(side > 0 ? 1 : ROSE.JET_FOOT);
        ctx.save();
        ctx.translate(cx + dx*R*0.98, cy + dy*R*0.98); ctx.rotate(Math.atan2(dx, -dy));
        ctx.globalAlpha = Math.min(1, 0.85*k); ctx.drawImage(jetHalo, -Wd/2, -L, Wd, L);
        ctx.globalAlpha = Math.min(1, 0.5*k); ctx.drawImage(jetCore, -Wd*0.24, -L*0.86, Wd*0.48, L*0.86);
        if(moments === 'full') for(let i = 0; i < ROSE.JET_KNOTS; i++){   // knots of light travelling out: each rises and fades once on its way
          const f = (sg.jetAge/ROSE.JET_KNOT_S + i/ROSE.JET_KNOTS) % 1, kn = Math.sin(Math.PI*f), ks = Wd*(0.45 + 0.55*Math.sqrt(f));
          ctx.globalAlpha = Math.min(1, 0.26*k*kn*kn);
          ctx.drawImage(cordGlow, -ks/2, -L*0.78*f - ks/2, ks, ks);
        }
        ctx.restore();
      }
      // the words stay easy to read: where the upper jet passes behind them, one soft patch of shade (no edge to it)
      if(zone && uy < -0.2){
        const zc = (zone.top + zone.bottom)/2, along = (zc - cy)/uy;
        if(along > R*0.6 && along < R + L){
          ctx.save();
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
          ctx.translate(cx + ux*along, zc); ctx.scale(Wd*0.95, (zone.bottom - zone.top)/2 + 44);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), d = ROSE.JET_WORDS*sg.jets;
          g.addColorStop(0, 'rgba(0,0,0,' + d.toFixed(4) + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + (0.7*d).toFixed(4) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    // the twin on its near half-turn: over the disk's light
    if(twin) drawTwin(true);

    // the petals, over it all
    const wantN = o.phone ? ROSE.PETALS_PHONE : ROSE.PETALS;
    if(!petals || petalN !== wantN){ petals = createPetals(wantN, mulberry32(7)); petalN = wantN; }
    // time stretch: in a quiet part of the song the petals near the ring slow (eased in and out; its switch eased too)
    const stretchTo = (o.fx && o.fx.stretch === false ? 0 : 1)*(reduce ? ROSE.STRETCH_REDUCE : 1);
    if(stretchK < 0 || fresh) stretchK = stretchTo; else stretchK += (stretchTo - stretchK)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));
    petals.step(dt, e.petals, reduce, e.hush*stretchK);
    if(petalShare < 0 || fresh) petalShare = dial.petals();
    petalShare += (dial.petals() - petalShare)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // the dial's step is eased: petals leave and come back over seconds
    shareN = petalShare*wantN;
    const petalRide = 1 - sstep(0.08, 0.6, rd.dive);                // the ride: the petals are left behind, and found again on the way home
    const shown = petalRide < 0.01 ? 0 : Math.min(wantN, Math.ceil(shareN + 5));
    const unit = Math.min(w, h)/900;                             // a petal's size goes with the screen
    ctx.globalCompositeOperation = 'lighter';
    // A petal's place, turn and flutter as one transform set outright (over the one the frame came with): no save()/restore() per petal.
    const M = ctx.getTransform();
    const laid = (x, y, rot, wide) => {
      const co = Math.cos(rot), si = Math.sin(rot);
      ctx.setTransform((M.a*co + M.c*si)*wide, (M.b*co + M.d*si)*wide, M.c*co - M.a*si, M.d*co - M.b*si, M.a*x + M.c*y + M.e, M.b*x + M.d*y + M.f);
    };
    for(let i = 0; i < shown; i++){
      const p = petals.list[i];
      let a = sstep(p.thr, p.thr + 0.14, e.petals)*petalFade(p.r)*sstep(i - 5, i + 1, shareN);   // the last few of the share are fainter, so one leaving is a fade
      if(a < 0.01) continue;
      const X = p.r*Math.cos(p.th), Z = p.r*Math.sin(p.th);
      const vx = X - B.P[0], vy = p.y - B.P[1], vz = Z - B.P[2];
      const z = vx*B.F[0] + vy*B.F[1] + vz*B.F[2];
      if(z < 2.5) continue;
      const x = cx + (vx*B.R[0] + vy*B.R[1] + vz*B.R[2])*sc/z, y = cy - (vx*B.U[0] + vy*B.U[1] + vz*B.U[2])*sc/z;
      if(x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      a *= sstep(R*1.15, R*1.9, Math.hypot(x - cx, y - cy));      // gone before the shadow: it falls in
      a *= sstep(2.5, 6, z);                                      // and one the eye comes right up to fades, it never sweeps across the view
      if(zone){ const inside = sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y)); a *= 1 - (1 - ROSE.PETAL_WORDS)*inside; }
      a *= ROSE.PETAL_BRIGHT*(0.78 + 0.22*Math.sin(p.tw))*petalRide;
      if(a < 0.01) continue;
      const size = (7 + 6*p.size)*unit*Math.min(2.6, eyeDist(w, h, 0)/z)*(0.75 + 0.25*e.petals);
      laid(x, y, p.rot, 0.45 + 0.55*Math.abs(Math.cos(p.flip)));
      if(e.flare < 0.98){ ctx.globalAlpha = Math.min(1, a*(1 - e.flare)); ctx.drawImage(petalsRose, -size/2, -size/2, size, size); }
      if(e.flare > 0.02){ ctx.globalAlpha = Math.min(1, a*e.flare); ctx.drawImage(petalsGold, -size/2, -size/2, size, size); }
      drawn++;
    }
    ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);
    // the petals a touch let go (createDrops): each from where the touch was, slowly round the hole and in
    drops.step(dt, reduce);
    for(const p of drops.list){
      const q = tapPath(p.u, p.rho0), x = cx + q.rho*R*Math.cos(p.phi), y = cy - q.rho*R*Math.sin(p.phi);
      let a = q.a*ROSE.TAP_BRIGHT*petalRide, glow = (q.bloom*ROSE.TAP_BLOOM + q.a*ROSE.TAP_GLOW)*petalRide;
      if(zone){ const dim = 1 - (1 - ROSE.PETAL_WORDS)*sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y)); a *= dim; glow *= dim; }
      const size = ROSE.TAP_SIZE*Math.max(0.7, unit)*p.size*q.size;
      if(glow > 0.01){ ctx.globalAlpha = Math.min(1, glow); ctx.drawImage(starGlow, x - size*1.5, y - size*1.5, size*3, size*3); }
      if(a < 0.01) continue;
      laid(x, y, p.rot, 0.5 + 0.5*Math.abs(Math.cos(p.flip)));
      if(e.flare < 0.98){ ctx.globalAlpha = Math.min(1, a*(1 - e.flare)); ctx.drawImage(petalsRose, -size/2, -size/2, size, size); }
      if(e.flare > 0.02){ ctx.globalAlpha = Math.min(1, a*e.flare); ctx.drawImage(petalsGold, -size/2, -size/2, size, size); }
      ctx.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);         // (the next one's glow is laid straight)
    }
    ctx.globalAlpha = 1;
    // the star (createStage): a small warm light on a slow orbit over the disk; falling, it is drawn out along its path
    // and turns rose, a few faint lights after it, and it is gone before the shadow.
    {
      const s = sg.star;
      let a = s.a*petalRide, x = 0, y = 0, z = 0;
      if(a > 0.003){
        const X = s.r*Math.cos(s.th), Z = s.r*Math.sin(s.th), vx = X - B.P[0], vy = ROSE.STAR_Y - B.P[1], vz = Z - B.P[2];
        z = vx*B.F[0] + vy*B.F[1] + vz*B.F[2];
        if(z > 2.5){ x = cx + (vx*B.R[0] + vy*B.R[1] + vz*B.R[2])*sc/z; y = cy - (vx*B.U[0] + vy*B.U[1] + vz*B.U[2])*sc/z; } else a = 0;
      }
      if(a > 0.003){
        const near = pd => z > dist ? sstep(R*1.0, R*1.4, pd) : 1;   // behind the hole, the shadow hides it; in front of it, it is seen all the way down (its own light goes out as it is taken)
        if(starSeen){ const mx = x - starX, my = y - starY; if(mx*mx + my*my > 0.0004) starAng = Math.atan2(my, mx); }
        starX = x; starY = y; starSeen = true;
        let lit = a*ROSE.STAR_BRIGHT*sstep(2.5, 6, z);
        if(zone) lit *= 1 - (1 - ROSE.PETAL_WORDS)*sstep(zone.top - 30, zone.top, y)*(1 - sstep(zone.bottom, zone.bottom + 30, y));
        const size = 9*unit*Math.min(2.2, eyeDist(w, h, 0)/z), rose = sstep(0.15, 0.8, s.fall);
        ctx.globalCompositeOperation = 'lighter';
        // the lights that follow it down (not when the dial is well down)
        if(s.fall > 0 && moments === 'full'){
          trailAt += dt;
          if(trailAt >= 0.07 || !trailN){ trailAt = 0; for(let i = Math.min(trailN, ROSE.STAR_TRAIL - 1); i > 0; i--){ trail[i*2] = trail[i*2 - 2]; trail[i*2 + 1] = trail[i*2 - 1]; } trail[0] = x; trail[1] = y; trailN = Math.min(ROSE.STAR_TRAIL, trailN + 1); }
          for(let i = 1; i < trailN; i++){
            const tx = trail[i*2], ty = trail[i*2 + 1], ta = lit*0.34*(1 - i/trailN)*near(Math.hypot(tx - cx, ty - cy)), ts = size*(2.4 - 1.2*i/trailN);
            if(ta < 0.01) continue;
            ctx.globalAlpha = Math.min(1, ta); ctx.drawImage(cordGlow, tx - ts/2, ty - ts/2, ts, ts);
          }
        } else { trailN = 0; trailAt = 0; }
        lit *= near(Math.hypot(x - cx, y - cy));
        if(lit > 0.01){
          ctx.save();
          ctx.translate(x, y); ctx.rotate(starAng); ctx.scale(s.stretch, 1/Math.sqrt(s.stretch));
          ctx.globalAlpha = Math.min(1, 0.55*lit*(1 - 0.6*rose)); ctx.drawImage(starGlow, -size*2.4, -size*2.4, size*4.8, size*4.8);
          if(rose > 0.01){ ctx.globalAlpha = Math.min(1, 0.6*lit*rose); ctx.drawImage(cordGlow, -size*2.2, -size*2.2, size*4.4, size*4.4); }
          ctx.globalAlpha = Math.min(1, lit); ctx.drawImage(glintPic, -size*1.1, -size*1.1, size*2.2, size*2.2);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      } else { starSeen = false; trailN = 0; }
    }
    }
    // the ride's tunnel, over it all: the black opens, and the pink cords hang in it
    let cordsOn = 0;
    if(rd.tunnel > 0.002){
      const k = rd.tunnel, short = Math.min(w, h), reach = Math.hypot(w, h)/2;
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      const wantC = o.phone ? ROSE.CORDS_PHONE : ROSE.CORDS;
      if(!cords || cordN !== wantC){ cords = createCords(wantC, mulberry32(23)); cordN = wantC; }
      const wantShare = ride.cords(), wantSpark = ride.state.level > 0 ? 0 : 1;
      if(cordShare < 0) cordShare = wantShare;
      cordShare += (wantShare - cordShare)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));   // the dial's step is eased: cords fade out, they are not cut
      sparkShare += (wantSpark - sparkShare)*(1 - Math.exp(-dt/ROSE.DIAL_PETAL_S));
      const pace = reduce ? ROSE.RIDE_REDUCE_PACE : 1;
      tz += dt*ROSE.CORD_PACE*(1 + ROSE.CORD_BASS*e.glow)*pace; if(tz > 1000) tz -= 1000;   // the bass: a little faster (the glow's own slow swell, never a kick)
      const voice = reduce ? 0.5 : clamp01((e.ring - ROSE.RING_LOW)/(ROSE.RING_HIGH - ROSE.RING_LOW));
      const light = k*ROSE.CORD_BRIGHT*(0.5 + 0.5*voice);       // the voice: brighter curtains
      const r0 = short*0.13, grow = Math.log(reach*1.12/r0), tw = now*0.001*pace, roll = 0.22*tz*TAU;
      const cN = cordShare*wantC, unit = short/900;
      const curtainsN = cN/CORD_FOLD;
      let edgeN = 0;
      for(let i = 0; i < cords.length; i++){
        const c = cords[i], u = cordU(c, tz), fold = i % CORD_FOLD;
        const a = cordFade(u)*sstep(c.curtain - 1, c.curtain + 0.5, curtainsN)*light;   // the dial's last curtain is fainter, so one leaving is a fade
        c.tw += c.tv*dt*pace; if(c.tw > TAU) c.tw -= TAU;
        if(fold === 0) edgeN = 0;
        if(a < 0.01) continue;
        let n = 0, sx = 0, sy = 0;
        for(let j = 0; j <= CORD_SEGS; j++){
          const f = j/CORD_SEGS, uj = u - ROSE.CORD_LEN*f;
          if(uj < 0) break;
          const r = r0*Math.exp(grow*uj);
          const th = c.th + c.off*(0.6 + 0.4*Math.sin(Math.PI*f)) + roll + ROSE.CORD_SWAY*(Math.sin(tw*c.sp + uj*5.2 + c.ph1) + 0.5*Math.sin(tw*c.sp*0.63 - uj*8.7 + c.ph2));
          pts[n*2] = cx + r*Math.cos(th); pts[n*2 + 1] = cy + r*Math.sin(th);
          if(f <= c.at){ sx = pts[n*2]; sy = pts[n*2 + 1]; }
          n++;
        }
        if(n < 3) continue;
        const hx = pts[0], hy = pts[1], tx = pts[n*2 - 2], ty = pts[n*2 - 1];
        // light along a cord: none at either end, so nothing has a cut edge (one gradient, head to tail)
        const along = (rgb, al) => { const g = ctx.createLinearGradient(hx, hy, tx, ty), full = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
          g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.14, full); g.addColorStop(0.55, 'rgba(' + rgb + ',' + (al*0.8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); return g; };
        const wd = c.width*unit*(1 + 4*u*u);                     // nearer: wider
        if(fold === 0){ edge.set(pts); edgeN = n; }
        else if(fold === CORD_FOLD - 1 && edgeN === n){            // the veil: a thin sheet of light from the curtain's first cord to its last
          ctx.beginPath(); ctx.moveTo(edge[0], edge[1]);
          for(let j = 1; j < n; j++) ctx.lineTo(edge[j*2], edge[j*2 + 1]);
          for(let j = n - 1; j >= 0; j--) ctx.lineTo(pts[j*2], pts[j*2 + 1]);
          ctx.closePath(); ctx.fillStyle = along(c.rgb, Math.min(0.5, a*0.17)); ctx.fill();
        }
        ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for(let j = 1; j < n; j++) ctx.lineTo(pts[j*2], pts[j*2 + 1]);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'butt'; ctx.lineWidth = wd*8; ctx.strokeStyle = along(c.rgb, Math.min(0.9, a*0.30)); ctx.stroke();      // the halo
        ctx.lineCap = 'round'; ctx.lineWidth = wd*1.25; ctx.strokeStyle = along(c.core, Math.min(0.95, a*0.9)); ctx.stroke();   // the core
        const gs = wd*13;                                        // the light at its tip
        ctx.globalAlpha = Math.min(1, a*0.8); ctx.drawImage(cordGlow, pts[4] - gs/2, pts[5] - gs/2, gs, gs);
        const sp = Math.max(0, Math.sin(c.tw)), sa = sp*sp*e.petals*sparkShare*a*ROSE.SPARK_BRIGHT;   // the treble: a sparkle on the cord, coming and going
        if(sa > 0.02){ const ss = (5 + 9*u)*unit*2; ctx.globalAlpha = Math.min(1, sa); ctx.drawImage(glintPic, sx - ss/2, sy - ss/2, ss, ss); }
        ctx.globalAlpha = 1;
        cordsOn++;
      }
      // the words stay easy to read: the tunnel is dimmer behind them
      const zone = o.zone && o.zone.bottom > o.zone.top ? o.zone : null;
      if(zone){
        const top = Math.max(0, zone.top - 40), bot = Math.min(h, zone.bottom + 40), g = ctx.createLinearGradient(0, top, 0, bot), d = (ROSE.CORD_WORDS*k).toFixed(4), e1 = Math.min(0.45, 40/Math.max(1, bot - top));
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(e1, 'rgba(0,0,0,' + d + ')'); g.addColorStop(1 - e1, 'rgba(0,0,0,' + d + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, top, w, bot - top);
      }
      goldLight(rd.flash*k, 0.10*k, reach);                       // a faint rose light far down the tunnel, and the gold swell near the ride's end
    } else { cordShare = -1; sparkShare = 1; }
    stats.ride = rd.on ? ride.state.t : -1; stats.dive = rd.dive; stats.tunnel = rd.tunnel; stats.flash = rd.flash; stats.cords = cordsOn; stats.cordLevel = ride.state.level; stats.part = part; stats.deep = deep;
    // it comes out of the dark
    if(open < 1){ const k = 1 - open; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k*k*(3 - 2*k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); }
    stats.k = tr.k; stats.tw = tr.w; stats.th = tr.h; stats.level = dial.state.level; stats.petals = drawn; stats.shown = Math.round(shareN);
    stats.cx = cx; stats.cy = cy; stats.R = R; stats.drops = drops.list.length;
    seenAt.cx = cx; seenAt.cy = cy; seenAt.R = R; seenAt.ok = !deep && rd.dive < 0.08;
    stats.lens = lensN; stats.sparks = sparksOn; stats.hush = e.hush*Math.max(0, stretchK);
    stats.stage = sg.name; stats.stageT = sg.t; stats.jets = sg.jets; stats.star = sg.star.a; stats.starFall = sg.star.fall; stats.twin = sg.twin.k; stats.moments = dial.moments();
    stats.R = R; stats.dist = dist; stats.pitch = pitch; stats.roll = roll; stats.yaw = yaw; stats.moment = eye.moment; stats.lively = eye.lively;
    stats.wordsY = hy - shadowRadius(eyeDist(w, h, ROSE.CLOSER), tanHome, short)*ROSE.WORDS_CLEAR;   // the line the words keep above: the ring's top at its nearest, so it does not move with the dance
    } finally { ctx.restore(); }
  }

  function dispose(){
    cv.removeEventListener('webglcontextlost', onLost);
    try{ const ext = gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e){}
    cv.width = cv.height = 1;
    if(stars){ stars.width = stars.height = 0; stars = null; }
    if(mid){ mid.width = mid.height = 0; mid = midCtx = null; }
    if(veil){ veil.width = veil.height = 0; veil = veilCtx = null; }
    if(twinPic){ twinPic.width = twinPic.height = 0; twinPic = twinCtx = null; }
    lost = true; gl = { isContextLost: () => true };
  }
  // do two levels of the dial trace the same size here? (they do once the trace is as small as it goes)
  const alike = (a, b) => {
    if(!seen) return false;
    const G = dial.state.pre, T = ROSE.DIAL_TRACE.length - 1, at = l => traceSize(seen.w, seen.h, seen.dpr, seen.phone, ROSE.DIAL_TRACE[clamp(l - G, 0, T)], seen.forced);
    const x = at(a), y = at(b);
    return x.w === y.w && x.h === y.h;
  };
  return { frame: frame, dispose: dispose, give: now => ride.give(now) || dial.give(now, alike), ok: () => !lost, stats: stats,
           // a ride asked for while a moment has the stage: the moment lets go (STAGE_QUIT_S), and the ride goes the moment it has
           rideStart: () => { if(lost || ride.state.on || ridePending) return false; if(stage.busy()){ stage.quit(); ridePending = true; return true; } return ride.start(); },
           rideStop: () => { ridePending = false; ride.stop(); },
           // a touch at (x, y), in the picture's own points: a petal is let go there. Not in a ride, and not past TAP_MAX at once.
           tap: (x, y) => { if(lost || !seenAt.ok || !(seenAt.R > 0) || ride.state.on || ridePending) return false;
                            const dx = x - seenAt.cx, dy = seenAt.cy - y;
                            return drops.add(Math.hypot(dx, dy)/seenAt.R, Math.atan2(dy, dx), Math.max(1, Math.round(ROSE.TAP_MAX*dial.petals()))); },
           drops: drops.list,
           stage: stage.state, stageStart: (name, beatMs) => !lost && !ride.state.on && !ridePending && stage.start(name, beatMs), stageQuit: () => stage.quit(), ride: ride.state, ears: ears.state, dial: dial.state, iris: iris.state, eye: camera.out, canvas: cv };
}

const api = { ROSE: ROSE, B_CRIT: B_CRIT, create: create, createGate: createGate, createSway: createSway, swayPeriod: swayPeriod, createEars: createEars, createCamera: createCamera, bandLapS: bandLapS, TURN_S: TURN_S,
              distForRadius: distForRadius, eyeDist: eyeDist, skyAt: skyAt, starSide: starSide,
              createDial: createDial, createRide: createRide, rideTotal: rideTotal, createStage: createStage, jetsLen: jetsLen, twinTurnS: twinTurnS, lensAt: lensAt, createLens: createLens, petalNear: petalNear, createSparks: createSparks, sparkLight: sparkLight, createDrops: createDrops, tapPath: tapPath, wordBend: wordBend, createCords: createCords, cordU: cordU, cordFade: cordFade, dropAt: dropAt, createIris: createIris, cycleHue: cycleHue, hslToRgb: hslToRgb, mulberry32: mulberry32, createPetals: createPetals, petalFade: petalFade, flareAt: flareAt, traceSize: traceSize, tanHalfFor: tanHalfFor,
              distFor: distFor, shadowRadius: shadowRadius, basis: basis, tintStops: tintStops, DISK_OUTER: DISK_OUTER, VS: VS, FS: FS };
if(typeof module === 'object' && module.exports) module.exports = api; else root.RoseHole = api;
})(typeof window !== 'undefined' ? window : this);
