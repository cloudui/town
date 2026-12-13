// Library. The spines and their stacked captions are in the same order.
// Leave the preview up while the pointer crosses the room to its link.
export function initPickers(panel) {
  let touch = false, tapped, restore;
  const spine = (e) => e.target.closest("[data-pick]");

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
    const item = spine(e);
    if (e.pointerType === "mouse" && item) show(item.closest("[data-picker]"), item);
  });
  // Give the reader time to reach the caption, then return to the essay.
  panel.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || !e.target.closest("[data-pick], .blurbs")) return;
    const library = e.target.closest("[data-picker]");
    clearTimeout(restore);
    restore = setTimeout(() => {
      if (!library.isConnected || touch || library.querySelector(":is([data-pick], .blurbs):hover")) return;
      show(library, library.querySelector("[data-pick]:focus"));
    }, 650);
  });
  function preview(e) {
    if (e.target.closest(".blurbs")) return;
    show(e.target.closest("[data-picker]"), spine(e));
  }
  panel.addEventListener("focusin", preview);
  panel.addEventListener("pointerdown", (e) => {
    // Focus can change before click, so track the last tap independently.
    touch = e.pointerType === "touch";
    if (!touch || tapped !== spine(e)) tapped = null;
    if (!spine(e)) preview(e);
  });
  panel.addEventListener("click", (e) => {
    const item = spine(e);
    if (!item) return;
    if (touch && e.detail && tapped !== item) {
      e.preventDefault();
      tapped = item;
    }
    show(item.closest("[data-picker]"), item);
  });
}
