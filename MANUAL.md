# The harbor manual

How the site is put together and how to change it. The short version is in [README.md](README.md).

A pixel-art harbor on a single page. Meet Eric at the ice cream stand, browse the mall or visit Kernel works, the Library, the photo booth and the mailbox. Built with [Astro](https://astro.build), shipped as plain static files.

```sh
nvm use            # Node 24 (Astro 7 needs 22.12+)
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
```

The town follows the system color scheme until you use the Day/Night button. The browser remembers that choice across visits and tabs in local storage under `echen-mode`. Preview the harbor [in daylight](http://localhost:4321/?mode=day) or [at night](http://localhost:4321/?mode=night) without changing the saved setting. Using the button during a preview removes the mode parameter and saves your choice. On narrow screens, swipe sideways to explore and tap a place twice to enter.

## Seasons

The Christmas outfits and decorations stay up into the new year. When you're ready to take them down, set `keepChristmas` to `false` in `src/scripts/season.js`. That restores the usual December schedule and keeps the daytime mallard pair through February. Preview [Christmas](http://localhost:4321/?season=christmas) or the [base scene with ducklings](http://localhost:4321/?season=base&mode=day) any time. The override lasts only for that URL. Combine it with `mode` and `panel`, for example [Kernel works on a winter night](http://localhost:4321/?season=christmas&mode=night&panel=work).

While the decorations are up, the ice cream cart serves hot chocolate. The office Advent calendar and the countdown on the Library lectern update at local midnight. On December 25 the sign wishes visitors a merry Christmas, then counts down to New Year's Day. In January the sign says “Happy New Year!” and the office shows the current date with all 25 doors open. The GPU can still be unwrapped.

Set the month numbers in `src/scripts/season.js`. Keep new drawings in their own folder beside `src/scripts/christmas/` and call them from the scene where they belong in the paint order. The two `winter` palettes live in `palette.js`. Seasonal labels and accessible descriptions live in `december` in `src/content/site.js`. The normal content and PNG overrides work year-round.

## The hidden lighthouse scene

Click the rowboat beside the cruiser in [daylight](http://localhost:4321/?mode=day) or [at night](http://localhost:4321/?mode=night). The tower gives a hint. The boat takes one tap year-round. At the island the gull flies up to the gallery rail. The optional `flutter` sound plays at takeoff. The lookout is always a snowy night. A one-second pause gives the gull time to land before the dialogue box appears. The first line's `delayMs` gives the portrait another 100 ms before the typing and voice start. [Preview the gallery](http://localhost:4321/?panel=lighthouse) to skip the crossing and start in silence.

The conversation plays on its own. My lines type out in the box, and the cat answers in a small bubble above his head while my last line stays up. Click, tap, press Space or Enter, or use the right or down arrow to skip the ride, finish a line or move on sooner. When the mouse squeaks, the cat looks round with a `!` and both run off. `chaseMs` in `lighthouse/cast.js` controls the chase. I look out at the water for four seconds, then shiver and say “Brr.” in its own box. The last line waits, and one more press returns to the harbor. Harbor and Escape work throughout. Reduced motion goes straight to the gallery, shows full lines, waits for a press on each one and holds a single pose for each action.

From 6 pm on December 31 through January 1, fireworks take the place of that four-second pause. The visitor's local clock is checked when the cat runs off. [Preview the fireworks](http://localhost:4321/?panel=fireworks) in silence. Tap to skip to “Brr.” Reduced motion holds the pink heart and gold cat for four seconds. Edit the dates in `season.js`, the bursts, shapes and timing in `lighthouse/fireworks.js` and the colors in `palette.js`. The optional `firework` sound plays once per burst, a little after the light.

The view back to town is drawn in `src/scripts/lighthouse/shore.js`. The `street` array uses the same front corners, widths, depths and roof heights as `harbor/buildings.js`. If you move a building, update both. Use `ground(x, y)` to place a prop from the harbor map. The camera sits farther out to sea so the workshop leaves the Library in view.

Edit `lighthouse` in `src/content/site.js`. Each `script` entry holds one speaker's line or a stage direction. Set `typing` in letters per second. `linger` is how long a finished line stays, in milliseconds: a base, plus an amount per letter. The cat's lines appear a word at a time and use `catLinger`. A `pause` is in seconds. Use `scratch: true` on a hiss, `{ chase: true }` for the mouse, and `turn: true` to look toward the cat. On “Brr.”, `shiver: true` lifts the shoulders and `breath: true` adds the mist and plays the breath sound.

My lines type with a soft blip that is made in code, so it needs no file. Tune it with `voice` in `lighthouse`: `pitch`, how far it may `wander`, the shortest `gap` between blips and its `volume`. Remove `voice` to type in silence.

For audio, put recordings under `public/sounds/` and fill in paths such as `purr: "sounds/purr.m4a"` in `lighthouse.sounds`. No leading slash. Empty slots stay silent. Audio starts with the boat gesture and stops when you leave. Mute lasts until the page reloads.

The sounds are cut from longer recordings by `scripts/sounds.mjs`. The recordings stay out of the repo, in `~/Downloads/sounds` unless you pass another folder. Each entry in `cuts` at the top of that file says where a cut starts and ends and how loud it comes out. Change `rms` on a loop or `loud` on a one-off sound to make it louder or quieter, then run `npm run sounds` on a Mac and reload the page. Name the sounds to redo only those, as in `npm run sounds -- purr mouse`.

The script saves the water and snow as `water.loop.m4a` and `snow.loop.m4a`, with a spare second at each end so the repeat has no gap in any browser. A loop you add by hand without `.loop` in its name still plays, from its first sample to its last.

| Cue | Slots |
| --- | --- |
| Loops from departure | `music`, `water`, `snow`, `lamp` |
| Day hop or night wake, crossing and arrival | `hop`, `wake`, `drift`, `land` |
| A recording to replace the blip under Eric's lines | `type` |
| Cat replies, chosen with each line's `sound` key | `meow`, `meowThree`, `meowFlat`, `meowQuestion`, `purr`, `purrLong`, `hiss` |
| Actions | `scratch`, `mouse`, `paws`, `breath` |

## Where things live

| To change… | Edit |
| --- | --- |
| Any text: name, welcome sign, panel copy, jobs, links, email | `src/content/site.js` |
| Page title, description, Open Graph tags | `src/content/site.js` (`site`) and `src/pages/index.astro` |
| Colors of the UI (cards, buttons) | `src/styles/town.css` |
| Art | `public/art/{day,night}/<name>.png` (see below) |
| Photo booth prints | `public/photos/` + the `photos` list in `src/content/site.js` (see below) |

The scene code in `src/scripts/`:

| File | What it does |
| --- | --- |
| `main.js` | Boot: loads art, wires everything up |
| `scene.js` | Shared viewport, theme transitions and frame loop |
| `sprites.js` | Shared sprite sizes and positions in `harbor`, diagonal storefront hit areas in `mallSpot` |
| `harbor/buildings.js`, `harbor/neighbors.js` | Buildings, cart, booth, mailbox and characters |
| `harbor/index.js`, `harbor/street.js`, `harbor/bay.js` | Scene drawing order, promenade, pier, boats and lighthouse |
| `harbor/pixels.js`, `harbor/weather.js` | Pixel geometry, pools of light, bloom, reflections, smoke and rain |
| `lighthouse/index.js`, `lighthouse/ride.js`, `lighthouse/sound.js` | Dialogue, return to the harbor, crossing and optional recordings |
| `lighthouse/view.js`, `lighthouse/shore.js`, `lighthouse/gallery.js`, `lighthouse/cast.js` | Night sky, lamp sweep, distant quay, gallery and characters |
| `harbor/morning.js` | Daytime birds, fluttering flag, sun glints and drifting petals |
| `christmas/snow.js`, `christmas/lights.js` | Snow on the ground and in the air, garlands and lighting |
| `christmas/street.js`, `christmas/windows.js`, `christmas/calendar.js` | Cocoa, steam and smoke, frosted panes, Advent doors and the lectern countdown |
| `christmas/visitor.js` | Eric's hat, scarf and blink, drawn from the two Christmas PNGs |
| `christmas/tree.js`, `christmas/finery.js`, `christmas/rooms.js`, `christmas/signs.js` | Firs, winter clothes, room decorations and seasonal copy |
| `art.js` | PNG loading with fallback to code sprites; alpha masks |
| `effects.js` | Hearts and the day/night fade |
| `hotspots.js` | Clickable shapes (from alpha), hover outlines and labels, touch tap-twice |
| `panels.js` | Opening/closing cards and rooms, focus handling, copy email |
| `office/index.js`, `office/room.js`, `office/furniture.js` | Kernel works layout, lighting, window, bookcase and furniture |
| `office/prints.js`, `office/desk.js`, `office/computer.js` | Framed landscapes, desk, monitor and PC |
| `office/props.js`, `office/snapshot.js` | The cube, shelf camera, cat photos and Christmas present |
| `kiosks/index.js`, `kiosks/fittings.js` | Shared layout, cat animation, enamel, peppermint poles and snow on the smaller cutaways |
| `kiosks/mailbox.js`, `kiosks/booth.js` | Postbox, letter and postage, curtains, marquee and print counter |
| `kiosks/stand.js`, `kiosks/menu.js` | Ice cream and cocoa counter, chalkboard art and flavor previews |
| `kiosks/mall.js`, `kiosks/shops.js` | Glass roof, joinery and shop displays |
| `kiosks/concourse.js`, `kiosks/tiles.js` | Bench, plants, claw machine, sunlight and shop reflections on the tiles |
| `kiosks/claw.js`, `kiosks/crane-art.js` | Claw controls, timing and the 220 × 248 close-up of the machine |
| `photobooth.js` | Camera, strip timing, enlarged prints, navigation and keyboard controls |
| `library/index.js`, `library/room.js`, `library/furniture.js` | Library layout, window, shelves, clock, reading stand and nook |
| `library/bindings.js`, `library/objects.js` | Cloth covers, spine stamps, the cat’s copy and the low shelves |
| `picker.js` | Preview books on the Library chalkboard and shops on the mall caption board |
| `theme.js` | Day/night toggle |
| `palette.js`, `pixel.js` | Day and night palettes and shared pixel helpers |

## Art pipeline

Each object loads `public/art/day/<name>.png` and `public/art/night/<name>.png` if they exist. If one is missing, the code-drawn sprite is used, so you can replace art one piece (and one mode) at a time.

Both modes use the same 544 × 306 grid. The renderer extends the edges or crops the margins to fit the viewport. Positions are measured from the top left of the map before those adjustments. To start drawing your own sprites, use the same transparent canvas size for both versions of a place.

| name | size (px) | top-left |
| --- | --- | --- |
| `lighthouse` | 25 × 82 | 450, 20 |
| `rowboat` | 50 × 33 | 396, 166 |
| `library` | 158 × 153 | 108, 25 |
| `booth` | 46 × 73 | 136, 154 |
| `shop` | 134 × 128 | 240, 6 |
| `cart` | 62 × 73 | 238, 114 |
| `mailbox` | 32 × 42 | 188, 170 |
| `tree` (Christmas scene only) | 55 × 85 | 281, 154 |
| `visitor` | 30 × 36 | 324, 221 |
| `cat` | 15 × 16 | 364, 234 |
| `mall` | 154 × 146 | −12, 94 |
| `keeper` | 31 × 39 | gallery seat |
| `keepercat` | 25 × 22 | gallery seat |
| `gull` | 20 × 15 | gallery rail |

The three gallery poses face away from the camera and use the night PNGs. The drawing is anchored at the center of its bottom edge. The harbor boat and lighthouse use the normal map coordinates. The code-drawn rowboat carries a sleeping gull at night. Its hull turns along the curve in `lighthouse/ride.js`. A custom rowboat PNG keeps its painted angle on the same route. The dialogue portraits use the head of the pier visitor and the full pier cat. Adjust the crops in `lighthouse/index.js` if the faces move.

`visitor` is the figure on the pier bench. Its box leaves room for a hat above the head and a scarf to the left. The figure's own outline starts 11 pixels in from the left, and the feet touch the bottom row. `drawings/visitor/` has the code-drawn figure at this size to start from.

A December version of any sprite goes in `public/art/christmas/{day,night}/<name>.png`. It replaces both the code-drawn sprite and the year-round PNG while the Christmas scene is showing. The Santa figure there is Eric's drawing. Its day file is the night drawing with each Christmas color swapped for the daytime value in `palette.js`.

The winter bench faces out over the end of the pier. The code-drawn cocoa cart extends 9 pixels above its usual box for the raised canopy. The bottom anchor and the PNG sizes stay the same.

Exporting from Pixquare:
- Export at **1×** (no upscaling) as PNG with a **transparent background**. The page scales it up with crisp pixels.
- Transparent pixels don't count: hotspots, hover outlines, and label positions all come from the PNG's alpha.
- A PNG of a different size still works. It's anchored to the object's bottom-left so it stays on the sidewalk, and the browser console warns you.
- The mall's three storefronts (GitHub, X, LinkedIn) run diagonally up and right from (46, 238). Each spans 30 horizontal pixels and the bottom 32 pixels of wall. Adjust `mallSpot` in `sprites.js` if you move them.
- Which PNGs exist is checked at build time, so missing files never cause 404s. In `npm run dev`, just refresh after adding one.

Supplying a PNG normally disables animations attached to that sprite, including the shop smoke and the cat's tail and blink. The December visitor has a custom animation. `christmas/visitor.js` shades the hat and moves the fabric in memory, leaving the original PNGs intact. If you move or recolor the eyes or scarf, update the checks in `prepareVisitor` and the blink coordinates in `animateVisitor`. Other drawings fall back to a still pose.

Bright pixels in the artwork catch a soft glow. Daytime shadows and nighttime pools of light on the street are drawn separately in `harbor/street.js`. Reposition those if you move a doorway or lamp.

To add a building, register it in `harbor` in `sprites.js`. Draw it in `harbor/index.js` in the same order as the table so hover outlines respect overlaps. Add the matching spot to `SPOTS` in `hotspots.js` and its text to `places` in `src/content/site.js`.

### Third-party art

During the transition it's fine to use downloaded art and sound. Prefer CC0 or clearly licensed packs, never AI-generated images, and list anything you use in the [credits table in the README](README.md#credits), where visitors to the repo will see it.

## Ice cream stand

Try the [ice cream menu](http://localhost:4321/?season=base&mode=day&panel=about) or [December cocoa](http://localhost:4321/?season=christmas&mode=night&panel=about). Hover or focus a flavor to read its line. Click or tap to pin it, then press it again or use Escape to clear it. The board keeps room for every line.

Edit `panels.about.intro` and `panels.about.flavors` in `src/content/site.js`. Each entry has a `name`, a `line`, a `color` from `scoops` in `palette.js` and an `icon` from `src/content/chalk.js`. December uses the same list and swaps the cones for mugs. Edit the seasonal signs in `december`. The counter is 400 art pixels wide, or 224 with a single column on phones.

## Mall

Choose the roof or upper floor in the harbor to see the mall [in daylight](http://localhost:4321/?mode=day&panel=mall&season=base) or [on a December night](http://localhost:4321/?mode=night&panel=mall&season=christmas). The three street signs still go straight to their profiles. Inside, brass arrows mark the four linked shop signs. Hover, focus or tap a display to light it up and read its caption. Follow the link in the caption or tap the display again. The GitHub sign opens the profile and each drawer opens the project above it. The Blog door goes straight to the blog. The Directory button keeps its quick list.

Pick four repositories in `panels.mall.projects` in `src/content/site.js`, in shelf order. Set each `name` to the GitHub repository name, pick a `model` (`gpu`, `computer`, `camp` or `lighthouse`) and give it a `title` and a short `desc` for the caption. Leave `desc` out to show the GitHub description instead. Edit the other captions in `panels.mall` and profile addresses in `links`.

Set the three Arcade destinations and captions in `panels.mall.cabinets`. Each cabinet's `model` (`chess`, `tetris` or `cube`) follows its link if you reorder them.

Look for the little Play sign on the red claw machine. Drag across the glass or use the arrows to aim, then press Drop or Space. The claw swings a little after a move. A centered grip wins and a near miss slips. With reduced motion, the claw settles and the result appears immediately. Escape returns to the mall. After a win, the llama moves from the machine to the bench beside the pier cat for the rest of your visit. Choose Again to restock the machine for another round.

Edit the instructions and messages in `panels.mall.claw`. The bench uses the pier's `cat` sprite, including the December hat and any PNG override.

`npm run repos` refreshes the descriptions in `src/content/repos.json` from the public repos under `links.github.handle`. Commit that file with shelf changes. Every build, including the weekly deploy, refreshes the snapshot. If a request fails, the saved description for that project stays in place. Visitors make no GitHub API requests.

The 544-pixel room folds into two rows at 284 art pixels on phones. In December a tree replaces the palm by the bench, and `christmas/windows.js` draws the snow outside the dome. To fill the shuttered unit, edit `Mall.astro`, `mall.css` and `kiosks/shops.js` together. Keep the controls and captions in the same order. Set each shop's reflected color in `shopLight` in `palette.js`.

## Mailbox

Open the [mailbox](http://localhost:4321/?panel=contact) or [Letters to Santa](http://localhost:4321/?season=christmas&mode=night&panel=contact). The address always opens a plain email. In December the button starts a Santa draft with the same recipient. Both open the visitor's mail app. Edit `links.email`, `panels.contact` and `december` in `src/content/site.js`.

`Mailbox.astro` lays out the letter. The 264-pixel postbox grows with its text. The cream letter changes to blue stationery with gold details under the lanterns at night. It shares `src/styles/kiosks.css` with the photo booth. One `--u` in the stylesheet equals one art pixel on the canvas.

## Photo booth

Open the [photo booth](http://localhost:4321/?panel=photos) or its [December version](http://localhost:4321/?season=christmas&mode=night&panel=photos). Choose a print, then use the arrows or the left and right keys. Escape returns to the prints, then to the harbor.

`PhotoBooth.astro` lays out three prints per line on the 400-pixel booth and two on the 236-pixel narrow version. The wires follow the rows automatically. At night the velvet turns indigo and two lights travel around the marquee. The viewer uses the original image and note.

The first strip shows my tuxedo cat. Click the camera above the sign to flash the lens, release the strip and print the ginger cat from the pier. He puts a paw on the lens in the second shot. Each click switches cats. Reduced motion swaps the finished strips without the flash. Edit the portraits in `kiosks/booth.js` and their descriptions in `panels.photos`.

Each print needs two files in `public/photos/`, a 900px photo and a 480px thumbnail, plus an entry in `panels.photos.photos` in `src/content/site.js` (caption, longer note, alt text). Convert with `cwebp`, which also strips GPS and camera metadata:

```sh
cwebp -q 78 photo.jpg -o public/photos/name.webp
cwebp -q 75 -resize 480 0 photo.jpg -o public/photos/name-thumb.webp
```

Landscape 4:3 photos fit the frames best; other shapes are center-cropped in the thumbnail and shown whole when opened.

## Kernel works

Open the shop or follow a preview link for [day](http://localhost:4321/?mode=day&panel=work) or [night](http://localhost:4321/?mode=night&panel=work). Choose **Projects** to zoom in on the monitor. Each window opens its project in a new tab. Escape returns to the desk, then to town.

Edit `panels.work` in `src/content/site.js`. Each job has a framed landmark and a plaque with the company logo and `name`. Dates (`when`) appear under the name when space permits and always in the job note. Hover or focus a frame for details. Click or tap to pin the note and again to dismiss it. The company name in the note links to its website. Escape dismisses an open note first.

Add a window to `panels.work.projects` with `title`, `icon`, `text` and `link` (label and href). The desktop lays them out in order. Give a large window a `screenshot` with `file` and `alt`, or leave it out for a terminal. The [Cosmodex](https://stars.echen.io) and [Life Connections](https://lifesim.echen.io/) captures live in `public/projects/` as 1040 × 408 WebPs. Use `screenshot.focus` to keep the subject in view when the image is cropped on short phones.

Redraw a title bar icon by editing its grid in `src/content/logos.js`. The monitor on the desk is a miniature drawing in `office/desk.js`. The close-up uses `Projects.astro` and `projects.css`, with the zoom, clock and bay wallpaper in `office/desktop.js`.

`src/components/Office.astro` and `src/styles/office.css` position the text and controls. Each print has an 80 × 49 landscape in `src/scripts/office/prints.js` and a pixel logo in `src/content/logos.js`, both keyed by the job’s `logo`. Set the landmark description in `print` and the job title in `role`. If you abbreviate the role, add the full `title` for screen readers.

The storefront and office sign share the `kernel` cube face in the same logo file. Click the cube inside to solve it in a random color. The shelf camera takes an instant photo of my cat stealing popcorn, or a cookie in December. Tap the photo or press Escape to put it away. Edit the two prints in `office/snapshot.js` and their captions in `panels.work` and `december`.

In December the GPU under the tree unwraps on the first click from December 25 onward, using the same local day as the Advent calendar. Click it again to hide or reread Santa’s note. Leaving the office resets the gift and the cube. Reduced motion skips the turns, flash and bow animation.

My ginger boy is a little bigger than my tuxedo girl. The booth prints their seated portraits at 16 and 15 pixels tall respectively. His portrait uses the pier drawing in `harbor/cat.js`. Her room sprite stays 24 pixels tall in `office/cat.js` because the rooms have a closer view. Keep her slim gold eyes, white bib and little socks in each pose. Her day and night colors are under `tuxedo` in `palette.js`.

Click the GPU beside the duck display to spin up both fans. They whirr briefly and slow back down. The lighthouse mute also silences the fans. Reduced motion shows the blades in a new resting position. Edit the PC, the duck and the fan timing in `office/computer.js`.

The room is 480 art pixels wide. On phones it shows the middle 300px of the desk, moves the llama plush and camera onto the PC and seats the cat beside the drawers. If you move the monitor, camera or GPU, update both layouts in `office.css`.

## Library

Open the Library in [daylight](http://localhost:4321/?mode=day&panel=writing) or [at night](http://localhost:4321/?mode=night&panel=writing). Hover or focus a book to see its title, publication month and description on the chalkboard. Tap once to preview and again to read. The open book links to the newest post. The spiral notebook beside the cat holds the [short pieces](https://old.echen.io/shorts). The card catalog opens the full archive.

`npm run books` saves the published posts from [the archive](https://blog.echen.io/archives/) in `src/content/books.json`. Every build runs the sync, including the weekly deploy. If the archive is unreachable the existing file stays in place. If the newest opening is unavailable, the stand uses the saved opening or the book description.

The newest post lives on the lectern. Its cloth and emblem also appear on the cat’s copy. The face-out favourite and the two most recent remaining posts share the top left shelf. Other posts go on their themed shelves, up to six per shelf. The card catalog always links to the entire archive.

Edit `panels.writing` in `src/content/site.js`.

- Set `startHere` to the part of an older post’s URL after `/p/`, without the final slash.
- Use that same slug in `books` to set the shelf (`life`, `ideas` or `math`), emblem, cloth and preview. Edit an emblem’s 11 × 11 grid in `src/content/emblems.js`. The cloth colors live under `reading.cloth` in `palette.js`.
- Change `notebook.href` when the shorts move. The cover, date range and chalkboard text are in the same entry.
- Each entry in `quotes` links a line to its source slug. The chalkboard changes every 12 seconds, pausing for previews and while a visitor hovers over or focuses the board. With reduced motion, it changes only on entry.
- Add a book to `readingList` under `camera`, `cube`, `knight` or `plant` with `title`, `href`, `desc`, `emblem` and `cloth`. It replaces just that object. Leave the list empty to keep all four.

`src/content/shelves.js` sets each binding’s size, position and lean. `Library.astro` and `library.css` position the links over a 480-pixel room. At 800 CSS pixels and below the room is redrawn 240 pixels wide, with the chalkboard directly below the shelves and the open book below it.

## Icons and link preview

- `npm run build && npm run og && npm run build` captures both `public/og.png` and `public/og-christmas.png` using local Chrome. They show the harbor at night without the sign and buttons. The text under the link is `description` in `src/content/site.js`. The build date selects the static share image. The weekly deploy picks up month changes on its next run.
- `node scripts/make-icons.mjs` regenerates the favicon from the pixel grids in that file, including the Santa hat version the tab shows in December. Or export your own `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` (180×180) into `public/`.

## Accessibility

- Every place is a real `<button>` or `<a>` in tab order; focusing one shows its label.
- Panels trap focus (the page behind is `inert`) and Escape closes them.
- With reduced motion on, the lights stay on and the water, weather and characters hold still. Theme changes are instant.
- Without JavaScript, a plain list of links is shown.

Deploying: see [DEPLOY.md](DEPLOY.md).
