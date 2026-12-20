// The paintings, desk and HTML job descriptions share one responsive wall.
import { sprite } from "../art.js";
import { P } from "../palette.js";
import { glowHighlights } from "../harbor/weather.js";
import { officeCat } from "./cat.js";
import { mk } from "../pixel.js";
import { reduceMQ } from "../state.js";
import { paintPrint } from "./prints.js";
import { room, lighting, windowWeather } from "./room.js";
import { desk, animateDesk } from "./desk.js";
import { setupComputer } from "./computer.js";
import { setupDesktop } from "./desktop.js";
import { setupProps } from "./props.js";
import { christmas } from "../season.js";
import { localDay, adventCalendar } from "../christmas/calendar.js";
import { lightRoom } from "../christmas/rooms.js";
import { december } from "../../content/site.js";

// A frame previews on hover or keyboard focus. Press to keep the note
// open while following its link, or press a second time to put it away.
function gallery(office) {
  const card = office.closest(".card");
  let active,
    pinned = false,
    preview;
  function show(frame, pin = false) {
    clearTimeout(preview);
    if (active) {
      active.querySelector("button").setAttribute("aria-expanded", "false");
      active.querySelector("article").hidden = true;
    }
    active = frame;
    pinned = pin;
    if (active) {
      active.querySelector("button").setAttribute("aria-expanded", "true");
      active.querySelector("article").hidden = false;
    }
  }
  for (const frame of office.querySelectorAll(".portrait")) {
    const button = frame.querySelector("button");
    frame.onpointerenter = (e) => {
      // Leave a clear path to the monitor when crossing the gallery.
      if (e.pointerType === "mouse" && !pinned && !frame.matches(":focus-within")) preview = setTimeout(() => show(frame), 180);
    };
    frame.onpointerleave = () => {
      clearTimeout(preview);
      if (!pinned && frame === active && !frame.matches(":focus-within")) show(null);
    };
    button.onfocus = () => {
      if (button.matches(":focus-visible") && frame !== active) show(frame);
    };
    frame.addEventListener("focusout", (e) => {
      if (frame === active && !frame.contains(e.relatedTarget)) show(null);
    });
    button.onclick = () => {
      if (pinned && frame === active) show(null);
      else show(frame, true);
    };
  }
  office.onpointerdown = (e) => {
    if (active && !active.contains(e.target)) show(null);
  };
  function escape(e) {
    if (active && e.key === "Escape" && !e.target.closest("dialog")) {
      e.stopPropagation();
      if (active.contains(e.target)) active.querySelector("button").focus();
      show(null);
    }
  }
  card.addEventListener("keydown", escape);
  return () => {
    clearTimeout(preview);
    card.removeEventListener("keydown", escape);
  };
}

export function enterOffice(office) {
  const leaveGallery = gallery(office);
  const canvas = office.querySelector(".room");
  const ctx = canvas.getContext("2d");
  const desktop = setupDesktop(office);
  const props = setupProps(office, () => draw(0));
  const pc = setupComputer(office, () => draw(0));

  let scene,
    frame,
    last = 0;
  function draw(time) {
    const { image, compact, base } = scene;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
    if (!compact) windowWeather(ctx, base, scene.palette, time);
    ctx.save();
    ctx.translate(compact ? -90 : 0, base);
    pc.draw(ctx, time, scene.palette);
    animateDesk(ctx, time, scene.palette);
    props.draw(ctx, compact, scene.palette);
    // The window seat is out of frame on phones, so she sits by the drawers.
    if (!scene.cat.custom) officeCat(ctx, compact ? 339 : 33, compact ? 120 : 59, scene.palette, time);
    ctx.restore();
  }
  function tick(time) {
    // Six identical blades can look stationary at the room's usual frame rate.
    if (pc.spinning(time) || time - last > 60) {
      draw(time);
      last = time;
    }
    frame = requestAnimationFrame(tick);
  }

  // Anchor the ceiling to the title and the floor to the desk. Only the
  // wallpaper stretches when the plaques reflow or fonts finish loading.
  function layout() {
    cancelAnimationFrame(frame);
    const compact = matchMedia("(max-width: 800px)").matches;
    const w = compact ? 300 : 480;
    const bounds = office.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const scale = w / bounds.width;
    const h = Math.round(bounds.height * scale);
    canvas.width = w;
    canvas.height = h;
    const image = mk(w, h),
      c = image.getContext("2d");
    const theme = document.documentElement.dataset.mode;
    const palette = P[theme];
    const night = !palette.day;
    office.querySelectorAll("[data-painting]").forEach((print) => paintPrint(print, palette));
    const base = h - 136;
    const cat = sprite("cat", theme);
    scene = { image, night, compact, base, palette, cat, lights: [] };
    const box = (el) => {
      const b = el.getBoundingClientRect();
      return [
        Math.round((b.left + b.width / 2 - bounds.left) * scale),
        Math.round((b.top - bounds.top) * scale),
        Math.round(b.width * scale),
        Math.round(b.height * scale),
      ];
    };
    room(c, scene, box(office.querySelector("h2")), [...office.querySelectorAll(".picture")].map(box));
    c.save();
    c.translate(compact ? -90 : 0, base);
    if (christmas) adventCalendar(c, palette, today);
    desk(c, palette, compact, scene.lights);
    c.restore();
    glowHighlights(c, palette.day);
    lighting(c, scene);
    if (christmas && night) lightRoom(c, palette, scene.lights);
    draw(0);
    if (!reduceMQ.matches) frame = requestAnimationFrame(tick);
  }
  let today, stopDay;
  if (christmas) {
    const date = office.querySelector(".advent-date");
    stopDay = localDay((day, now) => {
      today = day;
      props.setDay(day ?? 25);
      date.hidden = false;
      date.dateTime = [now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
      date.textContent = december.date(now);
      date.setAttribute("aria-label", december.calendar(now, day));
      if (scene) layout();
    });
  }
  const resize = new ResizeObserver(layout);
  resize.observe(office);
  resize.observe(office.querySelector("h2"));
  const mode = new MutationObserver(() => {
    layout();
    desktop.paint();
  });
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  reduceMQ.addEventListener("change", layout);
  return () => {
    cancelAnimationFrame(frame);
    leaveGallery();
    desktop.stop();
    pc.stop();
    props.stop();
    stopDay?.();
    resize.disconnect();
    mode.disconnect();
    reduceMQ.removeEventListener("change", layout);
  };
}
