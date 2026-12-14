# echen.io: the harbor

A pixel-art harbor on a single page. Meet Eric at the ice cream stand, browse the mall or visit Kernel works, the Library, the photo booth and the mailbox. Built with [Astro](https://astro.build), shipped as plain static files.

```sh
nvm use            # Node 24 (Astro 7 needs 22.12+)
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
```

The town follows the system color scheme until you use the Day/Night button. The browser remembers that choice across visits and tabs in local storage under `echen-mode`. Preview the harbor [in daylight](http://localhost:4321/?mode=day) or [at night](http://localhost:4321/?mode=night) without changing the saved setting. Using the button during a preview removes the mode parameter and saves your choice. On narrow screens, swipe sideways to explore and tap a place twice to enter.

## Seasons

The harbor, rooms, mailbox and photo booth dress up for December using the visitor's local date at page load. The decorations come down in January. The daytime mallard pair stays through February, and the two yellow ducklings return in March. Preview [Christmas](http://localhost:4321/?season=christmas) or the [base scene with ducklings](http://localhost:4321/?season=base&mode=day) any time. The override lasts only for that URL. Combine it with `mode` and `panel`, for example [Kernel works on a winter night](http://localhost:4321/?season=christmas&mode=night&panel=work).

In December, the ice cream cart serves hot chocolate. The office Advent calendar and the countdown on the Library lectern update at local midnight. On December 25 the sign wishes visitors a merry Christmas, then counts down to New Year's Day.

Set the month numbers in `src/scripts/season.js`. Keep new drawings in their own folder beside `src/scripts/christmas/` and call them from the scene where they belong in the paint order. The two `winter` palettes live in `palette.js`. Seasonal labels and accessible descriptions live in `december` in `src/content/site.js`. The normal content and PNG overrides work year-round.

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
| `kiosks/index.js`, `kiosks/fittings.js` | Shared layout, cat animation, enamel, peppermint poles and snow on the smaller cutaways |
| `kiosks/mailbox.js`, `kiosks/booth.js` | Postbox, letter and postage, curtains, marquee and print counter |
| `kiosks/stand.js`, `kiosks/menu.js` | Ice cream and cocoa counter, chalkboard art and flavor previews |
| `kiosks/mall.js`, `kiosks/shops.js` | Glass roof, joinery and shop displays |
| `kiosks/concourse.js`, `kiosks/tiles.js` | Bench, plants, claw machine, sunlight and shop reflections on the tiles |
| `kiosks/claw.js`, `kiosks/crane-art.js` | Claw controls, timing and the 220 × 248 close-up of the machine |
| `lighthouse/index.js`, `lighthouse/lookout.js`, `lighthouse/cast.js` | The hidden December trip: rowboat ride and timeline, the view from the gallery with the harbor across the water, the three who sit there |
| `lighthouse/beam.js`, `lighthouse/talk.js`, `lighthouse/sound.js` | The lamp’s beam from overhead, the dialogue box, synthesized sound |
| `photobooth.js` | Enlarged prints, navigation and keyboard controls |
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
| `library` | 158 × 153 | 108, 25 |
| `booth` | 46 × 73 | 136, 154 |
| `shop` | 134 × 128 | 240, 6 |
| `cart` | 62 × 73 | 238, 114 |
| `mailbox` | 32 × 42 | 188, 170 |
| `tree` (December only) | 55 × 85 | 281, 154 |
| `visitor` | 30 × 36 | 324, 221 |
| `cat` | 15 × 16 | 364, 234 |
| `mall` | 154 × 146 | −12, 94 |
| `lighthouse` | 25 × 82 | 450, 20 |
| `rowboat` | 50 × 33 | 396, 166 |
| `keeper` (lighthouse scene, night only) | 27 × 40 | placed by the scene |
| `keepercat` (lighthouse scene, night only) | 24 × 23 | placed by the scene |
| `gull` (lighthouse scene, night only) | 13 × 12 | placed by the scene |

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

During the transition it's fine to use downloaded art. Prefer CC0 or clearly licensed packs, never AI-generated images, and list anything you use here:

| File | Source | License |
| --- | --- | --- |
| _none yet_ | | |

## Ice cream stand

Try the [ice cream menu](http://localhost:4321/?season=base&mode=day&panel=about) or [December cocoa](http://localhost:4321/?season=christmas&mode=night&panel=about). Hover or focus a flavor to read its line. Click or tap to pin it, then press it again or use Escape to clear it. The board keeps room for every line.

Edit `panels.about.intro` and `panels.about.flavors` in `src/content/site.js`. Each entry has a `name`, a `line`, a `color` from `scoops` in `palette.js` and an `icon` from `src/content/chalk.js`. December uses the same list and swaps the cones for mugs. Edit the seasonal signs in `december`. The counter is 400 art pixels wide, or 224 with a single column on phones.

## Mall

Choose the roof or upper floor in the harbor to see the mall [in daylight](http://localhost:4321/?mode=day&panel=mall&season=base) or [on a December night](http://localhost:4321/?mode=night&panel=mall&season=christmas). The three street signs still go straight to their profiles. Inside, hover, focus or tap a display to read its caption. Follow the link in the caption or tap the display again. The GitHub sign opens the profile and the Blog door goes straight to the blog. Each Arcade cabinet links out separately. The Directory button keeps its quick list.

Pick four repositories in `panels.mall.projects` in `src/content/site.js`, in shelf order. Set each `name` to the GitHub repository name, pick a `model` (`gpu`, `computer`, `camp` or `lighthouse`) and give it a `title` and a short `desc` for the caption. Leave `desc` out to show the GitHub description instead. Edit the other captions in `panels.mall` and profile addresses in `links`.

Set the three Arcade destinations and captions in `panels.mall.cabinets`. Each cabinet's `model` (`chess`, `tetris` or `cube`) follows its link if you reorder them.

Look for the little Play sign on the red claw machine. Drag across the glass or use the arrows to aim, then press Drop or Space. The claw swings a little after a move. A centered grip wins and a near miss slips. With reduced motion, the claw settles and the result appears immediately. Escape returns to the mall. After a win, the llama moves from the machine to the bench beside the pier cat for the rest of your visit. Choose Again to restock the machine for another round.

Edit the instructions and messages in `panels.mall.claw`. The bench uses the pier's `cat` sprite, including the December hat and any PNG override.

`npm run repos` refreshes the descriptions in `src/content/repos.json` from the public repos under `links.github.handle`. Commit that file with shelf changes. Every build, including the weekly deploy, refreshes the snapshot. If a request fails, the saved description for that project stays in place. Visitors make no GitHub API requests.

The 544-pixel room folds into two rows at 284 art pixels on phones. In December a tree replaces the palm by the bench, and `christmas/windows.js` draws the snow outside the dome. To fill the shuttered unit, edit `Mall.astro`, `mall.css` and `kiosks/shops.js` together. Keep the controls and captions in the same order. Set each shop's reflected color in `shopLight` in `palette.js`.

## Lighthouse

In December, click the rowboat. It drifts out to the lighthouse, then the view cuts to the gallery. The cat and I sit with our backs to you and look across the water at the town while a gull listens from the rail. Start from the [night harbor](http://localhost:4321/?season=christmas&mode=night) or the [day harbor](http://localhost:4321/?season=christmas&mode=day), or skip the ride with [this preview](http://localhost:4321/?season=christmas&mode=night&panel=lighthouse). The scene is always at night. Leaving restores the harbor’s mode and scroll position. Hovering the lighthouse only gives a hint, and outside December the boat does nothing.

A click, tap, Space, Enter, Right or Down finishes the line, then moves on. Left alone, the scene plays by itself. Escape or the Harbor button leaves at any time. With reduced motion the ride is skipped, lines appear whole and the beam holds still.

Edit `lighthouse` in `src/content/site.js`. `script` runs top to bottom. A `me` line types out, a `cat` line plays a sound, `pause` waits with the box put away and `action: "mouse"` sends the cat running. Add `beam` to a line to rest the lamp on `mall`, `library`, `shop`, `cart` or `pier`. Those spots are harbor map positions in `lighthouse/beam.js`. `typing` is letters per second.

Every sound is made in the browser by `lighthouse/sound.js`. To use a recording, put the file under `public/` and write its path in `lighthouse.sounds`. `music` stays silent until it has a file. The mute button saves its setting in local storage under `echen-sound`.

The ride plays on the harbor’s own canvas with the bench empty. The view from the gallery has a canvas of its own, painted by `lighthouse/lookout.js`. Its town is the real night harbor, drawn wide by `buildHarbor` without the breakwater and shrunk to a third as one picture, so anything that changes in the harbor changes there too. The deck, rail, sky and water are drawn in code. The lamp is overhead and out of frame, so its beam comes in over the top edge.

`keeper` (me), `keepercat` and `gull` are placeholders drawn from behind in `lighthouse/cast.js`. Replace any of them with a PNG in `public/art/night/` or `public/art/christmas/night/`, bottom edge on the boards or the rail. A PNG holds still, without the tail flick or the head turn. The cat running off, the mouse and the little gull on the boat are always drawn in code. My face in the dialogue box is cropped from the `visitor` sprite. The cat’s comes from the pier cat.

## Mailbox

Open the [mailbox](http://localhost:4321/?panel=contact) or [Letters to Santa](http://localhost:4321/?season=christmas&mode=night&panel=contact). The address always opens a plain email. In December the button starts a Santa draft with the same recipient. Both open the visitor's mail app. Edit `links.email`, `panels.contact` and `december` in `src/content/site.js`.

`Mailbox.astro` lays out the letter. The 264-pixel postbox grows with its text. The cream letter changes to blue stationery with gold details under the lanterns at night. It shares `src/styles/kiosks.css` with the photo booth. One `--u` in the stylesheet equals one art pixel on the canvas.

## Photo booth

Open the [photo booth](http://localhost:4321/?panel=photos) or its [December version](http://localhost:4321/?season=christmas&mode=night&panel=photos). Choose a print, then use the arrows or the left and right keys. Escape returns to the prints, then to the harbor.

`PhotoBooth.astro` lays out three prints per line on the 400-pixel booth and two on the 236-pixel narrow version. The wires follow the rows automatically. At night the velvet turns indigo and two lights travel around the marquee. The strip prints two portraits of the cat. Reduced motion shows the finished strip and still lights. The viewer uses the original image and note.

Each print needs two files in `public/photos/`, a 900px photo and a 480px thumbnail, plus an entry in `panels.photos.photos` in `src/content/site.js` (caption, longer note, alt text). Convert with `cwebp`, which also strips GPS and camera metadata:

```sh
cwebp -q 78 photo.jpg -o public/photos/name.webp
cwebp -q 75 -resize 480 0 photo.jpg -o public/photos/name-thumb.webp
```

Landscape 4:3 photos fit the frames best; other shapes are center-cropped in the thumbnail and shown whole when opened.

## Kernel works

Open the shop or follow a preview link for [day](http://localhost:4321/?mode=day&panel=work) or [night](http://localhost:4321/?mode=night&panel=work). Choose **Projects** to zoom in on the monitor. Each window opens its project in a new tab. Escape returns to the desk, then to town.

Edit `panels.work` in `src/content/site.js`. Each job has a framed landmark and a plaque with the company logo and `name`. Dates (`when`) appear under the name when space permits and always in the job note. Hover or focus a frame for details. Click or tap to pin the note and again to dismiss it. The company name in the note links to its website. Escape dismisses an open note first.

Add a window to `panels.work.projects` with `title`, `icon`, `text` and `link` (label and href). The desktop lays them out in order. Give a large window a `screenshot` with `file` and `alt`, or leave it out for a terminal. The [Cosmodex](https://stars.echen.io) and [Life Connections](https://cloudui.github.io/lifesim/) captures live in `public/projects/` as 1040 × 408 WebPs. Use `screenshot.focus` to keep the subject in view when the image is cropped on short phones.

Redraw a title bar icon by editing its grid in `src/content/logos.js`. The monitor on the desk is a miniature drawing in `office/desk.js`. The close-up uses `Projects.astro` and `projects.css`, with the zoom, clock and bay wallpaper in `office/desktop.js`.

`src/components/Office.astro` and `src/styles/office.css` position the text and controls. Each print has an 80 × 49 landscape in `src/scripts/office/prints.js` and a pixel logo in `src/content/logos.js`, both keyed by the job’s `logo`. Set the landmark description in `print` and the job title in `role`. If you abbreviate the role, add the full `title` for screen readers.

The storefront and office sign share the `kernel` cube face in the same logo file. The pier cat in `harbor/cat.js` is 16 pixels tall. The 24-pixel tuxedo in `office/cat.js` uses the same pose on the room’s pixel grid. Edit its day and night colors under `tuxedo` in `palette.js`. The PC and its animated duck display live in `office/computer.js`.

The room is 480 art pixels wide. On phones it shows the middle 300px of the desk, moves the llama plush onto the PC and seats the cat beside the drawers. If you move the monitor in `desk.js`, update both widths in `office.css`.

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

- `npm run build && npm run og && npm run build` captures both `public/og.png` and `public/og-christmas.png` using local Chrome. The build date selects the static share image. The weekly deploy picks up month changes on its next run.
- `node scripts/make-icons.mjs` regenerates the favicon from the pixel grids in that file, including the Santa hat version the tab shows in December. Or export your own `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` (180×180) into `public/`.

## Accessibility

- Every place is a real `<button>` or `<a>` in tab order; focusing one shows its label.
- Panels trap focus (the page behind is `inert`) and Escape closes them.
- With reduced motion on, the lights stay on and the water, weather and characters hold still. Theme changes are instant.
- Without JavaScript, a plain list of links is shown.

Deploying: see [DEPLOY.md](DEPLOY.md).
