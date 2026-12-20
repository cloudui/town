// Shared, mutable scene state. Everything is in art pixels unless noted.

import { BW, BH } from "./pixel.js";

export const state = {
  W: BW,          // canvas width, including the sides on wide screens
  H: BH,          // canvas height
  S: 4,           // CSS pixels per art pixel
  ox: 0,          // where the current map starts inside the canvas
  oy: 0,
  scrollMode: false, // phone/portrait: town is taller than the screen is wide, swipe sideways
  mode: "day",    // "day" | "night"
  hover: null,    // id of the hotspot being hovered or focused
  pets: 0,
  muted: false,   // The lighthouse mute also quiets the office fans.
  trip: null,      // The boat and both friends have left the pier.
};

export const reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
export const touchMQ = matchMedia("(hover: none)");
