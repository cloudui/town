// Assemble the static harbor once per layout, then animate its surface.
import { bloom, atmosphere } from "./weather.js";
export { animateHarbor } from "./weather.js";
import { bay, berth, lighthouse, mooring, rowboat } from "./bay.js";
import { light, oval } from "./pixels.js";
import { christmas } from "../season.js";
import { harborLights } from "../christmas/lights.js";
import { snowman, snowCat } from "../christmas/finery.js";
import { pierFir } from "../christmas/tree.js";
import { prepareVisitor } from "../christmas/visitor.js";
import { P } from "../palette.js";
import { mk } from "../pixel.js";
import { sprite } from "../art.js";
import { state } from "../state.js";
import { town, garden, pier, rail } from "./street.js";
import { bench } from "./neighbors.js";

/**
 * The static map for the current layout. The lighthouse scene passes its own
 * `view` ({ W, H, ox, oy }) to get the night harbor as it looks from the lamp:
 * no breakwater, the boat gone and the bench empty.
 */
export function buildHarbor(view) {
  const { W, H, ox, oy } = view ?? state;
  const mode = view ? "night" : state.mode;
  const p = P[mode];
  const canvas = mk(W, H),
    c = canvas.getContext("2d");
  c.translate(ox, oy);
  const draw = (id) => {
    const s = sprite(id, mode);
    c.drawImage(s.canvas, s.x, s.y);
  };
  // Code-drawn art goes straight onto the map here, as it did before these two
  // were sprites. A PNG is copied in. While the boat is out, the lighthouse
  // scene draws it.
  const trip = view ? { boat: true, out: true } : state.trip;
  const paint = (id, direct) => (sprite(id, mode).custom ? draw(id) : direct(c, p));
  bay(c, p, -ox, -oy, W, H, {
    tower: view ? null : () => paint("lighthouse", lighthouse),
    boat: trip?.boat ? null : () => paint("rowboat", rowboat),
    afloat: view ? null : trip?.out ? berth : mooring,
  });
  town(c, p, -ox, -oy);
  draw("shop");
  draw("library");
  draw("mall");
  garden(c, p);
  draw("booth");
  draw("cart");
  draw("mailbox");
  if (christmas) {
    snowman(c, p, 364, 133);
    snowCat(c, p, 343, 142);
  }
  pier(c, p);
  if (christmas) {
    oval(c, pierFir.x - (p.day ? 10 : 0), pierFir.y, 25, 9, p.reading.shadow);
    draw("tree");
  }
  bench(c, p);
  // Both friends are up on the lighthouse while its scene plays.
  if (!trip?.out) {
    if (!christmas || !prepareVisitor(sprite("visitor", mode), p)) draw("visitor");
    draw("cat");
  }
  rail(c, p);
  if (christmas) harborLights(c, p, id => sprite(id, mode).custom, !view);
  if (!p.day) {
    // Windows illuminate the cold plaster around them. Keep these casts
    // separate from the bright cores used to calculate bloom.
    for (const [id, x, y, w, h, color] of [
      ["library", 213, 117, 71, 58, "#e66945"],
      ["library", 146, 98, 42, 43, "#fb8241"],
      ["mall", 93, 188, 70, 41, "#fe854c"],
      ["shop", 331, 99, 60, 46, "#df7445"],
      ["shop", 305, 94, 29, 30, "#439dcd"],
      ["booth", 155, 174, 26, 28, "#fb7254"],
    ])
      if (!sprite(id, mode).custom) light(c, x, y, w, h, color, 0.16, -0.32);
  }
  bloom(c, p.day);
  if (!view) atmosphere();
  return canvas;
}
