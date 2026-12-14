// Aiming, grip and prize delivery for the mall crane. All distances are
// in cabinet pixels, so a held button and a drag use the same landing test.
import { P } from "../palette.js";
import { reduceMQ } from "../state.js";
import { craneArt } from "./crane-art.js";

const low = 82, high = 182, chute = 35, gripRange = 6;
const clamp = x => Math.max(low, Math.min(high, Math.round(x)));
const mix = (a, b, t) => Math.round(a + (b - a) * t);
const progress = (time, start, duration) => Math.max(0, Math.min(1, (time - start) / duration));
const ease = t => t * t * (3 - 2 * t);

// The carriage coasts as the cable straightens. A marginal grip slips
// during the lift, while a centered grip carries all the way to the hatch.
function grabFrame(play, t) {
  const { start, land, target, caught, near } = play;
  const down = ease(progress(t, 0, 510));
  const lift = ease(progress(t, 760, 540));
  const across = caught ? ease(progress(t, 1300, 680)) : 0;
  const release = progress(t, 1980, 180);
  const fall = progress(t, 2080, 350);
  const slip = progress(t, 990, 200);
  const grip = progress(t, 510, 250) - (caught ? release : near ? slip : lift);
  const x = mix(mix(start, land, down), chute, across);
  const hook = mix(land, chute, across) + Math.round(3 * Math.sin(across * Math.PI * 2));
  const y = 60 + Math.round(53 * (down - lift));
  let feet = 155, toyX = target;
  if (caught) {
    toyX = mix(target, hook, lift);
    feet = 155 - Math.round(53 * lift) + Math.round(130 * fall * fall);
  } else if (near) {
    feet -= Math.round(Math.min(21, 53 * lift) * (1 - slip * slip));
  }
  return { x, hook, y, grip, feet, toyX, won: caught && fall === 1 };
}

export function enterClaw(mall, award) {
  const entry = mall.querySelector(".claw-entry");
  const dialog = mall.querySelector(".crane");
  const canvas = dialog.querySelector("canvas");
  const glass = dialog.querySelector(".crane-glass");
  const message = dialog.querySelector(".crane-message");
  const guide = dialog.querySelector(".crane-guide");
  const drop = dialog.querySelector(".crane-drop");
  const buttons = dialog.querySelectorAll("[data-step]");
  const copy = JSON.parse(dialog.dataset.messages);
  const controls = new AbortController();
  const options = { signal: controls.signal };
  let paint, frame, hold, drag, play, won = false, collected = false;
  let x = 95, target = 149, moved = 0, swing = 0;

  function stopHolding() {
    clearTimeout(hold);
    for (const button of buttons) button.classList.remove("pressed");
  }

  function status(text) {
    if (message.textContent !== text) message.textContent = text;
  }

  function updateControls() {
    dialog.toggleAttribute("data-busy", !!play);
    drop.setAttribute("aria-disabled", String(!!play));
    drop.textContent = won ? copy.replay : copy.drop;
    for (const button of buttons) button.setAttribute("aria-disabled", String(!!play || won));
  }

  function sway(time) {
    if (reduceMQ.matches) return 0;
    const elapsed = time - moved;
    return Math.round(swing * Math.exp(-elapsed / 280) * Math.cos(elapsed / 93));
  }

  function draw(time) {
    cancelAnimationFrame(frame);
    if (!dialog.open) return;
    if (play) {
      const elapsed = reduceMQ.matches ? Infinity : time - play.time;
      const pose = grabFrame(play, elapsed);
      paint(pose);
      if (elapsed < (play.caught ? 2430 : 1300)) {
        if (play.caught && elapsed >= 760) status(copy.caught);
        frame = requestAnimationFrame(draw);
        return;
      }
      won = pose.won;
      x = play.land;
      status(won ? copy.won : play.near ? copy.slipped : x > target ? copy.goLeft : copy.goRight);
      play = null;
      updateControls();
      if (won) {
        mall.querySelector(".blurbs [data-play] span").textContent = copy.prize;
        award();
      }
      return;
    }
    if (won) {
      paint({ x: chute, hook: chute, y: 60, grip: 0, won, collected });
      return;
    }
    const hook = clamp(x + sway(time));
    paint({ x, hook, y: 60, grip: 0, feet: 155, toyX: target, won: false });
    const direction = Math.abs(hook - target) <= gripRange ? copy.aligned : hook < target ? copy.right : copy.left;
    if (guide.textContent !== direction) guide.textContent = direction;
    if (!reduceMQ.matches && swing && time - moved < 950) frame = requestAnimationFrame(draw);
  }

  function aim(pos) {
    if (play || won) return;
    const time = performance.now(), next = clamp(pos);
    swing = Math.max(-10, Math.min(10, sway(time) + (x - next) * .6));
    x = next;
    moved = time;
    status(copy.aim);
    draw(time);
  }

  function grab() {
    if (play) return;
    stopHolding();
    drag = null;
    const time = performance.now();
    if (won) {
      // Restock the other side of the bin on the next round.
      target = target > 132 ? 103 : 161;
      x = 132;
      won = collected = false;
      status(copy.aim);
    } else {
      const land = clamp(x + sway(time));
      const gap = Math.abs(land - target);
      play = { start: x, land, target, time, caught: gap <= gripRange, near: gap <= 12 };
      status(copy.grabbing);
      guide.textContent = "";
    }
    swing = 0;
    updateControls();
    draw(time);
  }

  function repaint() {
    if (!dialog.open) return;
    paint = craneArt(canvas, P[document.documentElement.dataset.mode]);
    draw(performance.now());
  }

  // The mall picker gets the first tap. Both the machine and its caption
  // can then open the same dialog, with focus returning to the machine.
  mall.closest("#panel").addEventListener("click", e => {
    if (e.defaultPrevented || !e.target.closest("[data-play]")) return;
    dialog.showModal();
    repaint();
  }, options);
  dialog.querySelector(".crane-exit").addEventListener("click", () => dialog.close(), options);
  drop.addEventListener("click", grab, options);
  dialog.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      aim(x + (e.key === "ArrowLeft" ? -5 : 5));
    } else if (e.code === "Space" && !e.target.closest(".crane-exit")) {
      e.preventDefault();
      if (!e.repeat) grab();
    }
  }, options);

  for (const button of buttons) {
    const step = () => aim(x + 5 * Number(button.dataset.step));
    button.addEventListener("pointerdown", e => {
      if (play || won || e.button !== 0 || !e.isPrimary) return;
      stopHolding();
      button.setPointerCapture(e.pointerId);
      button.classList.add("pressed");
      step();
      function repeat() {
        step();
        hold = setTimeout(repeat, 70);
      }
      hold = setTimeout(repeat, 260);
    }, options);
    button.addEventListener("lostpointercapture", stopHolding, options);
    button.addEventListener("click", e => { if (!e.detail) step(); }, options);
  }
  function point(e) {
    const rect = canvas.getBoundingClientRect();
    aim((e.clientX - rect.left) * canvas.width / rect.width);
  }
  glass.addEventListener("pointerdown", e => {
    if (play || won || e.button !== 0 || !e.isPrimary) return;
    // Keep the drop button ready for Enter after aiming with the pointer.
    e.preventDefault();
    drop.focus({ preventScroll: true });
    drag = e.pointerId;
    glass.setPointerCapture(drag);
    point(e);
  }, options);
  glass.addEventListener("pointermove", e => { if (e.pointerId === drag) point(e); }, options);
  glass.addEventListener("lostpointercapture", () => { drag = null; }, options);
  window.addEventListener("blur", stopHolding, options);
  reduceMQ.addEventListener("change", () => draw(performance.now()), options);
  const mode = new MutationObserver(repaint);
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

  function stop() {
    stopHolding();
    cancelAnimationFrame(frame);
    drag = play = null;
    swing = 0;
    // Leave the prize hatch empty when returning from the bench.
    collected = won;
    status(collected ? copy.prize : copy.aim);
    updateControls();
  }
  dialog.addEventListener("close", () => {
    stop();
    entry.focus({ preventScroll: true });
  }, options);
  return () => {
    controls.abort();
    mode.disconnect();
    dialog.close();
    stop();
  };
}
