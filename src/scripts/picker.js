// The Library and mall put objects and their captions in the same order.
// Leave the preview up while the pointer crosses the room to its link.
export function initPickers(panel) {
  let touch = false, tapped, restore;
  const pick = (e) => e.target.closest("[data-pick]");

  function show(group, item) {
    if (!group) return;
    const blurbs = group.querySelectorAll("[data-blurb]");
    group.querySelector("[data-quote]").classList.toggle("on", !item);
    group.querySelectorAll("[data-pick]").forEach((el, i) => {
      el.classList.toggle("on", el === item);
      blurbs[i].classList.toggle("on", el === item);
    });
  }

  panel.addEventListener("pointerover", (e) => {
    const item = pick(e);
    if (e.pointerType === "mouse" && item) show(item.closest("[data-picker]"), item);
  });
  // Give the reader time to reach the caption before restoring the board.
  panel.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || !e.target.closest("[data-pick], .blurbs")) return;
    const group = e.target.closest("[data-picker]");
    clearTimeout(restore);
    restore = setTimeout(() => {
      if (!group.isConnected || touch || group.querySelector(":is([data-pick], .blurbs):hover")) return;
      show(group, group.querySelector("[data-pick]:focus"));
    }, 650);
  });
  function preview(e) {
    if (e.target.closest(".blurbs")) return;
    show(e.target.closest("[data-picker]"), pick(e));
  }
  panel.addEventListener("focusin", preview);
  panel.addEventListener("pointerdown", (e) => {
    // Focus can change before click, so track the last tap independently.
    touch = e.pointerType === "touch";
    if (!touch || tapped !== pick(e)) tapped = null;
    if (!pick(e)) preview(e);
  });
  panel.addEventListener("click", (e) => {
    const item = pick(e);
    if (!item) return;
    if (touch && e.detail && tapped !== item) {
      e.preventDefault();
      tapped = item;
    }
    show(item.closest("[data-picker]"), item);
  });
}
