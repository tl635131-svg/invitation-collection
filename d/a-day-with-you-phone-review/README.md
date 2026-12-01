# A Day With You — DearRevel fictional demo

A separate, phone-first interactive sample. Blender billiard revision v6. Mira, Theo, 18 October 2026, Willowmere, and every venue are fictional. No booking, guest submission, message, or real appointment is created.

## Run

Open `index.html` directly, or serve this directory locally:

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8768/`. All CSS, JavaScript, and art use relative paths. No build, npm dependencies, account, backend, credentials, storage, or network services are needed. An internet connection is unnecessary after the package is downloaded.

## Edit

- `index.html`: names, fictional itinerary, romantic notes, labels, RSVP copy.
- `styles.css`: preserved itinerary styling and effects. `opening.css`: vector paper geometry, responsive arched card, individually positioned floral and coffee layers, light and petal effects.
- `app.js`: preserved opening/close/replay, scroll choreography, in-memory RSVP and iframe messages.
- `intro-scene.css` and `intro-scene.js`: independent watercolor street/couple layers, gentle body/step motion, parallax, lamplight, petals, and a bounded local-only heart-release button.
- `music.js`: original Web Audio melody. Sound starts only from the music button. Replay, hidden page and page exit silence it; returning to the page does not restart it.
- `assets/`: nine original ImageGen watercolors in lossless WebP, all preserving exact RGBA pixels, plus authored SVG paper faces, grain and petals. `ART-PROMPTS.json` contains the exact prompts. All original PNGs remain unchanged locally; originals not needed by the runtime are excluded from its ZIP.

## Interactions

Tap the wax seal or the opening button. Three precise SVG paper faces share the same coordinate system. One aligned pocket and a two-sided hinged flap open in CSS 3D without cropping raster seams. The full invitation card translates completely above the pocket, remains fully visible for a short hold, and then the envelope moves down and is removed from the layout. The card remains on its own; only then does the scrolling day become available. Repeated early taps do not restart or skip this sequence. Close and replay cancel pending phases. Reduced motion and skip show the full card directly with no envelope remaining.

Discover the day, or skip the opening. Jump links navigate between four stops. The route draws with scroll, scenes reveal, butterflies have independent flight and wingbeat timing, coffee steam curls, a billiards ball rolls, and evening lights and petals move gently.

RSVP buttons change an in-memory label only. Replay clears that choice and resets the letter. Reload also clears it. No fetch, submission endpoint, cookies, localStorage, sessionStorage, or analytics are used. Reduced-motion preferences remove nonessential movement; content and controls remain available.

## DearRevel iframe

Use a sandbox that allows scripts. Same-origin permissions and storage are unnecessary. The child emits `{type: 'DEAR_REVEL_EXPERIENCE_READY', experience: 'a-day-with-you', version: 1}` to the parent after the cover is ready, and emits it again for a parent `DRE_REQUEST_READY` command. Parent `DRE_PREVIEW_START` opens the letter without playing music. Commands support a string or an object with `type`. No RSVP information leaves the iframe. The separately retained QA folder includes an iframe sandbox test host.

This demo is published only to its existing owner-private phone review Site. DearRevel production and other invitations remain unchanged. The separately retained QA report and screenshots document actual validation and limitations; they are excluded from this runtime ZIP to keep delivery compact.

Version 3 changes only the envelope and first invitation composition plus the slimmer toolbar. Later itinerary markup, original art, music and in-memory RSVP behavior remain intact. QA screenshots/reports stay outside the runtime ZIP.

Version 4 adds only the watercolor street/couple and heart interaction in the intro. Core app.js and music.js remain byte-identical to v3. The v3 opening and later scenes are preserved; asset references now use lossless WebP for compact delivery. Original source, PNGs and QA remain separate. Hearts are bounded at eight per accepted tap, twenty-four live nodes and a 500 ms tap interval. Offscreen/hidden scenes pause, completed particles are removed, and reduced motion uses static feedback. No data is sent or saved.

Version 5 adds source-native seam light, scroll-measured route, curling steam, an accessible coffee note, a rolling pool-to-walk bridge, progressive streetlamp glow and bounded finale hearts. No guest data leaves the experience. The separate watercolor assets remain original transparent layers. QA evidence is retained outside this runtime package.

Version 6 changes only the pool chapter and adds original pool-contact sounds gated by the existing Music control. Blender 5.2.2 LTS modeled the complete table, six pockets, cue and sixteen balls; its fixed-step baked sequence includes multiple contacts, nine rail rebounds and rolling friction. A local classic-script Three.js bundle embeds the GLB and motion data, works in opaque-origin iframes and uses no CDN or storage. Rendering runs only during the eight-second sequence while visible, with a Blender-rendered static fallback for reduced motion or unavailable WebGL. The separate editable artwork package includes the .blend, builder, GLB, baked paths and integration source. Three.js MIT license is included.
