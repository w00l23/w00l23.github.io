# vendor

Other people's code the studio carries with it, so nothing is fetched from
the internet.

- `three-r128.min.js`: three.js r128 (the classic, non-module build, so it
  also loads when the studio is opened straight from the folder).
  Copyright 2010-2021 Three.js Authors, MIT licence (the notice is at the top
  of the file). Used by Lumina Astronaut (`lumina-astronaut.js`), read when
  her switch is turned on, and by Now Light (`now-light.js`), read when that
  style is first chosen. Until one of them is asked for, it is not loaded.
