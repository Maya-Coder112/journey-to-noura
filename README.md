# A Journey to Noura

Opens on a password gate: her birth date, typed as 01122010, 1/12/2010, 2010-12-01, 2010 12 1 or
any other way of writing the same date. A wrong code shakes gently and says it is a date.

An interactive, cinematic gift site: an engineer arrives at the door, her father's quiet "موافق",
a walk through the fields with the eight photos and his words, the word "بحبك", then a night sky
with eleven stars holding his messages, and a final letter. Every scene ends on a pink-gold
button carrying the word "بحبك" that moves her to the next one.

## Publishing on GitHub Pages (about 2 minutes)

1. Create a public repository on the Maya-Coder112 account, for example `journey-to-noura`.
2. Upload everything inside this folder (not the folder itself) to the repository root.
   `index.html` must sit at the top level next to `assets/`, `data/`, `style.css`, `script.js`.
3. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`. Save.
4. After a minute the site is at `https://maya-coder112.github.io/journey-to-noura/`.
   It works from that subfolder as is; every path in the site is relative.

The `.nojekyll` file must be uploaded too, otherwise GitHub's Jekyll step can eat folders
starting with an underscore (there are none right now, but it also speeds the build).

## What is inside

- `index.html` — the page.
- `style.css` — all styling (one Arabic font: Cairo, bundled in `assets/fonts/`).
- `script.js` — the whole experience: scenes, the star field, the audio.
- `data/messages.js` — every word in the site: the eight captions, the eleven star messages,
  the final letter. Edit here and nothing else needs to change.
- `assets/img/photo-1..8.jpg` — his eight photos, resized and compressed.
- `assets/video/opening.mp4` — the opening scene, 9.6s, 1080x1920.
- `assets/video/fields.mp4` — his fields clip, re-cut to 9:16, warm graded, 15.5s, loops.
- `assets/video/father.mp4` — the father beat: the two of them at sunset in the wheat, 6s.
- `assets/voice/*.mp3` — the narration (opening line, eight captions, the letter, and `father.mp3`
  for the "موافق" beat).
- `assets/audio/music.mp3` — the background music: the "انت عمري" segment, 8:36, 96 kbps, loops.
  It does not load until she taps the heart, and it drops under the voices.

## The password

The first screen asks for her birth date (1 December 2010). The accepted digit strings live in
`LOCK_CODES` in `script.js`; everything except the digits is ignored when checking, so
`1/12/2010`, `2010-12-01`, `01122010` and Arabic-Indic digits all work. To change the code, edit
that set. Once she opens it, a browser tab remembers it for that session; closing the tab locks
it again.

## Changing things later

- **Words:** edit `data/messages.js`.
- **Music:** replace `assets/audio/music.mp3` with any track (keep the name) — it loops.
  To start from a specific point, change `music.currentTime = 0` in `script.js`.
- **Missing photo 5:** his caption 5 has no photo. Drop `photo-5.jpg` into `assets/img/`,
  then in `data/messages.js` set `src: 'assets/img/photo-5.jpg'` on entry `n: 5`.
- **Opening video:** replace `assets/video/opening.mp4` with real footage, same name, 9:16.
- **Father beat:** replace `assets/video/father.mp4` (9:16) and `assets/voice/father.mp3`.
  The word "موافق" and the timing live in `runFather()` in `script.js`.
