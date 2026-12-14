// Shared sprite bounds in drawing order. Day and night art use the same anchors.
import { lighthouse, rowboat } from "./harbor/bay.js";
import { library, mall, shop } from "./harbor/buildings.js";
import { booth, cart, cat, mail, visitor } from "./harbor/neighbors.js";
import { christmas } from "./season.js";
import { pierTree } from "./christmas/tree.js";
import { canopyLift } from "./christmas/street.js";
import { gull, keeper, keepercat, sizes } from "./lighthouse/cast.js";

function place(x, y, w, h, draw, headroom = 0) {
  return {
    x,
    y,
    w,
    h,
    headroom,
    draw(c, palette) {
      c.translate(-x, headroom - y);
      draw(c, palette);
    },
  };
}

export const harbor = {
  lighthouse: place(450, 20, 25, 82, lighthouse),
  rowboat: place(396, 166, 50, 33, rowboat),
  shop: place(240, 6, 134, 128, shop),
  library: place(108, 25, 158, 153, library),
  mall: place(-12, 94, 154, 146, mall),
  booth: place(136, 154, 46, 73, booth),
  cart: place(238, 114, 62, 73, cart, christmas ? canopyLift : 0),
  mailbox: place(188, 170, 32, 42, mail),
  tree: place(281, 154, 55, 85, pierTree),
  // Roomy enough for a hat above the head and a scarf blowing to the left.
  visitor: place(324, 221, 30, 36, visitor),
  cat: place(364, 234, 15, 16, cat, christmas ? 6 : 0),
  // The view from the lighthouse only: me, the cat and the gull from behind.
  // They are placed by the scene, so each sits in a box of its own at the origin.
  keeper: place(0, 0, ...sizes.keeper, keeper),
  keepercat: place(0, 0, ...sizes.keepercat, keepercat),
  gull: place(0, 0, ...sizes.gull, gull),
};

// The diagonal shopfronts are shortcuts. The roof and upper floor enter the mall.
export function mallSpot(x, y) {
  const u = x - 46,
    h = 238 - y - (u >> 1);
  if (u < 1 || h > 32) return "mall";
  return ["gh", "x", "in"][Math.min(2, Math.floor((u - 1) / 30))];
}
