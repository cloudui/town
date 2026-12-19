# echen.io · Eric’s pixel harbor

Eric Chen’s homepage is a small harbor you can explore. Buildings lead to his work, writing, photos and links. The **isometric harbor is the visual reference** for the whole site. Use a front-facing 2D cutaway when going inside a building makes its contents easier to explore. Kernel Works and the Library are the two rooms so far. A simple action like opening an email link can stay simple.

Read `TASTE.md` for what Eric likes and what feels like him before adding a place, filling a room or writing copy. Eric’s latest direction takes precedence. Feel free to rework the implementation when it helps the design. Keep the work easy for Eric to draw on, edit and make his own.

## What the harbor is going for

Two scenes by another artist set the mood for this site. They aren’t in the repo and shouldn’t be added to it. Take their ideas about light and composition. Leave their characters, buildings and layouts alone.

- **The little street at dusk.** Warm shop windows light the pavement. Roofs overlap, awnings cast shadows, and a bench, a patch of grass and a cat give the street a human scale. The eye can follow a clear path between buildings. Give each place one recognizable silhouette or sign.
- **The pier in the rain.** Two lanterns make a small patch of wood feel inviting against a large dark bay. A seated figure, moored boats, broken reflections and a few bright ripples tell the story. Preserve stretches of quiet water and shadow. The brightest pixels matter because they’re scarce.

Use those ideas to draw original scenes. The code-drawn figure on the pier is a placeholder until Eric draws his everyday one. His Santa version already replaces it in December. For exact color, pixel density and light intensity, open the current harbor in the matching mode. Compare the new work beside it at normal browser size. An isolated close-up can make a tiny prop seem like it needs far more detail than the scene can support.

## Outside in the harbor

- Keep the elevated isometric view. The two ground axes step two pixels across for one up or down. Verticals stay vertical. Follow those axes through rooflines, paving, windows, signs, shadows and dock boards. Give objects a visible top, a lit side and a shaded side where the camera can see them.
- Let overlap, contact shadows and the waterline establish depth. Leave space around doors and landmarks so visitors can tell what they can enter. Background buildings should recede behind the clickable ones.
- Keep the same camera, landmarks and paths through both modes. In daylight use warm plaster, clay and jade roofs, clear teal water and directional shadows. At night use indigo water, cool violet shadows and warm cream or amber lights. Preserve the material colors in shadow.
- Draw a crisp source first, then the light it casts on nearby surfaces. A lantern picks out a few planks and breaks into reflections on the water. A desk lamp catches the mug, book and desk edge. Use soft falloff for light and atmosphere. Keep the underlying pixel edges sharp. Reserve the strongest glow for actual light sources.
- Use small motions that belong to the place, such as rain rings, a moving reflection, steam or a tail flick. Leave most of the scene still. The composition should also work as a single frame.

## Inside a building

A room is a dollhouse with the front wall removed. Keep the front view readable. Carry the harbor’s materials, palette, outline weight, light and personality through the door. **Change the projection and keep the same level of detail.**

1. **Block out the room first.** Start with the wall, floor, window and largest piece of furniture. Leave enough quiet wall for the things visitors came to see. Show depth with a tabletop lip, a frame casting a short shadow, feet touching the floor and a foreground object overlapping the desk.
2. **Set scale using neighbors.** Compare the pet with the seat and stuffed toy, the PC with the monitor, and the mug with the keyboard. Check the whole room before adding texture. If something dominates, try a smaller silhouette or lower contrast first.
3. **Draw at the room’s native pixel size.** Scale the finished canvas as a unit. Redraw an object that changes size between views. Enlarging one sprite with `ctx.scale(2, 2)` doubles its outline and makes it look pasted in. Adding every feature from a photo makes it look like a different illustrator drew it.
4. **Keep the few marks that identify the subject.** The 16-pixel pier cat and 24-pixel office cat share a seated shape, simple eyes, red collar and curling tail. Eric’s photo supplied the office cat’s black mask, white bib and socks. She’s a little taller than the 20-pixel llama plush. Use those proportions as a starting point and judge each new pose against its surroundings.
5. **Let real objects carry the content.** At Kernel Works, the framed prints are jobs and the monitor opens Projects. Keep the company name on a small plaque, add dates where they fit, and reveal the role and description on hover, focus or tap. Opening a note should leave the room and other controls in place.
6. **Make the small details personal.** The scrambled cube face doubles as a tensor, popcorn hints at kernels, and the llama points to Eric’s inference engine. The little PC reads through its twin-fan GPU and softly lit duck screen. Skip model numbers, RGB strips and generic tech badges. Pick details specific to each new place.

### Signs, text and art

- Draw simple pixel symbols and use matte signs with stepped edges, a narrow rim and a small cast shadow. Avoid glossy gradients, glass effects and halos around every label. Use `var(--pixel)` (Tiny5, which has one weight, so bold is synthesized) for signs, controls, notes and body copy. Keep readable text in HTML and make room for it before shrinking the type.
- Respect the facts in `src/content/site.js`. Together AI’s print is San Francisco’s Golden Gate Bridge, Meta’s is the 1 Hacker Way sign in Menlo Park, and Viam’s is Columbus Circle in NYC. Use first person, short plain sentences and no em dashes in site copy.
- Draw original pixel art in code or use Eric’s own art. Keep reference photos as guides for distinctive shapes and markings. No AI-generated images in `public/art` or `public/photos`. License and credit any third-party art or sound in the credits table in `README.md`.

## Implementation

Astro 7, plain JS modules, static files on GitHub Pages. No new dependencies without asking. Open each module with a brief comment about what it owns. Explain unusual choices near the code. Keep `MANUAL.md` current for owner-facing changes and `DEPLOY.md` current for domain and deployment changes. `README.md` is the short front page of the public repo. Eric writes it, so only touch its credits table.

### Scene and art

- Paths here are relative to `src/scripts/`. `scene.js` handles the viewport, scrolling, theme transitions and frame loop. `pixel.js` defines the **544 × 306** reference grid. The canvas can extend or crop it. Use `state.ox` and `state.oy` when moving between map and canvas coordinates.
- `harbor/index.js` assembles the static scene. `harbor/weather.js` and `harbor/morning.js` animate it. `effects.js` owns hearts and the mode fade. Use `R`, `spriteGrid`, `line`, `poly`, `oval`, `block` and `wall` from `pixel.js` and `harbor/pixels.js`. Keep geometry on integer art pixels. Use seeded `rng()` for static texture and isolate new random sequences so existing details stay put.
- Put new sprite colors in `P.day` and `P.night` in `palette.js`. Reuse material ramps and the harbor’s `light` and `glowHighlights` helpers. For UI colors use CSS variables and `[data-mode="night"]`. `theme.js` follows the system until overridden and sets the effective `data-mode`.
- Adding or moving a place affects the `harbor` bounds in `sprites.js`, paint order in `harbor/index.js`, `SPOTS` in `hotspots.js`, `places` and any panel in `src/content/site.js`, and the size table in `MANUAL.md`. A sprite id and its place key can differ: the mailbox sprite and PNG are `mailbox`, while its spot and place are `mail`. The `SPOTS` entry links the two. Match registry order to draw order so the frontmost sprite wins a click. Check `mallSpot` for the three diagonal storefronts. Move attached shadows, light pools, reflections and animation anchors with the art.
- `art.js` loads bottom-left-anchored PNG overrides from `public/art/{day,night}/<id>.png`, and December versions from `public/art/christmas/{day,night}/<id>.png`. The pier figure is the `visitor` sprite, drawn apart from its bench so Eric’s own drawing can replace it. Keep the alpha mask intact. Skip effects tied to code art when `sprite(id, mode).custom` is true. Use `import.meta.env.BASE_URL` for site assets so subpath builds work.

### Rooms and interaction

- `src/pages/index.astro` supplies real links and buttons for the harbor. `src/components/Panels.astro` renders templates and `panels.js` opens them. Keep visitor-facing content in `src/content/site.js` and pixel logos in `src/content/logos.js`.
- `Office.astro`, `office.css` and `office/index.js` align real controls with the room. The office measures the heading and frames, anchors the desk to the floor and lets the wall stretch. At 800 CSS pixels and below it shows the center 300 of 480 art pixels. Keep the drawing, monitor target and CSS breakpoints in sync. Move key props into view on phones. Clean up observers, events and animation frames on close.
- Keep the harbor swipeable on phones. Touch previews a place on the first tap and enters on the second. In the office a tap pins a note and another dismisses it. Keep keyboard focus visible, the background inert while a panel is open, and Escape closing the innermost view first. Restore focus on return. Respect `reduceMQ.matches` and CSS reduced motion with a deliberate still frame.
- `Library.astro`, `library.css` and `library/index.js` do the same for the Library. Its shelves, open book and card catalog are real links over a 480-pixel room, redrawn 240 pixels wide at 800 CSS pixels and below. It reuses the furniture helpers in `office/furniture.js`, the shell in `office/room.js` and the office cat. `picker.js` shows a spine’s title and description on the chalkboard, which keeps its height so the room stays put. Keep full titles accessible when a spine is shortened.
- `scripts/sync-books.mjs` saves the five newest posts and the newest post’s opening in `src/content/books.json`. Preserve the committed file as the fallback when the blog is unreachable. The other shelves and the chalkboard quotes are set by hand in `panels.writing`. The current books are placeholders, so expect the shelves to change.

## Check the result

```sh
nvm use             # Node 24 from .nvmrc
npm run dev         # http://localhost:4321
npm run build       # runs npm run books first, then builds dist/
npm run og          # refresh public/og.png from dist/ with local Chrome
```

For visual changes, build and inspect the affected views at desktop and phone sizes in both modes. There is no test or lint script. `scripts/og-image.mjs` shows how to capture the page with local Chrome. Refresh the link preview when the exterior changes and rebuild to include it.

| Compare | Day | Night |
| --- | --- | --- |
| Harbor | [Sunlight](http://localhost:4321/?mode=day) | [Lanterns](http://localhost:4321/?mode=night) |
| Kernel Works | [Day office](http://localhost:4321/?mode=day&panel=work) | [Night office](http://localhost:4321/?mode=night&panel=work) |
| Library | [Day library](http://localhost:4321/?mode=day&panel=writing) | [Night library](http://localhost:4321/?mode=night&panel=writing) |

Look at the full scene first. Can you find the entrance or the main interaction? Does any prop pull more attention than the content? Then zoom in to check pixel size, outlines, shadows and contact with surfaces. Return to normal size to judge the result.

For a new interior, compare it with the harbor, Kernel Works and the Library side by side. If it looks flat, check overlap and cast shadows before adding texture. If it looks busy, quiet the brightest prop and remove details that disappear at viewing size. If a sprite feels out of place, compare the width of its outline with the furniture beside it. Make another pass on the mismatches you see.

Keyboard, touch, Escape and reduced-motion behavior already work. Leave them as they are and test them only when a change touches interaction or animation. A change to art, layout or copy doesn’t need that pass. Check that switching modes and opening notes leave the layout steady.

Only commit or push when Eric asks. Pushing to `main` publishes via `.github/workflows/deploy.yml`, which also runs weekly.
