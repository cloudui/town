// Hover or focus to taste a flavor. A click or tap keeps that line on the board.
export function enterMenu(stand) {
  const card = stand.closest(".card");
  let active, pinned;
  function show(button, pin = false) {
    active?.setAttribute("aria-expanded", "false");
    active = button;
    pinned = pin;
    active?.setAttribute("aria-expanded", "true");
  }
  for (const button of stand.querySelectorAll("button")) {
    button.onpointerenter = e => {
      if (!pinned && e.pointerType === "mouse") show(button);
    };
    button.onpointerleave = () => {
      if (!pinned && active === button) show(stand.querySelector("button:focus-visible"));
    };
    button.onfocus = () => show(button);
    button.onblur = () => { if (active === button) show(null); };
    button.onclick = () => {
      if (pinned && active === button) show(null);
      else show(button, true);
    };
  }
  stand.onpointerdown = e => { if (!e.target.closest("button")) show(null); };
  function escape(e) {
    if (e.key === "Escape" && active) {
      e.stopPropagation();
      show(null);
    }
  }
  card.addEventListener("keydown", escape);
  return () => card.removeEventListener("keydown", escape);
}
