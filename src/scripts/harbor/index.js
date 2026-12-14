// Assemble the static harbor once per layout, then animate its surface.
import { bloom, atmosphere } from "./weather.js";
export { animateHarbor } from "./weather.js";
import { bay } from "./bay.js";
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

export function buildHarbor() {
  const { W, H, ox, oy, mode } = state;
  const p = P[mode];
  const canvas = mk(W, H),
    c = canvas.getContext("2d");
  c.translate(ox, oy);
  const draw = (id) => {
    const s = sprite(id, mode);
    c.drawImage(s.canvas, s.x, s.y);
  };
  bay(c, p, -ox, -oy, W, H, sprite("lighthouse", mode), state.trip ? null : sprite("rowboat", mode));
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
  if (!state.trip) {
    if (!christmas || !prepareVisitor(sprite("visitor", mode), p)) draw("visitor");
    draw("cat");
  }
  rail(c, p);
  if (christmas) harborLights(c, p, id => sprite(id, mode).custom);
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
  atmosphere();
  return canvas;
}
