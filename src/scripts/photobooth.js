// Keep the photos hanging in place while a visitor looks at a print.
export function enterPhotos(booth) {
  const prints = [...booth.querySelectorAll("[data-photo]")];
  const viewer = booth.querySelector(".viewer");
  const img = viewer.querySelector("img");
  const controls = new AbortController();
  const options = { signal: controls.signal };
  let current, pending, opener;

  function show(i) {
    current = (i + prints.length) % prints.length;
    const print = prints[current], thumb = print.querySelector("img");
    // Let the thumbnail stand in while the larger print develops.
    img.src = thumb.currentSrc || thumb.src;
    img.alt = thumb.alt;
    if (pending) pending.onload = null;
    pending = new Image();
    pending.onload = () => { img.src = pending.src; };
    pending.src = print.dataset.full;
    viewer.querySelector("figcaption").textContent = print.dataset.caption;
    viewer.querySelector(".note").textContent = print.dataset.note;
    viewer.querySelector(".count").textContent = `${current + 1} / ${prints.length}`;
    if (!viewer.open) {
      opener = print;
      viewer.showModal();
    }
    viewer.scrollTop = 0;
  }

  booth.addEventListener("click", e => {
    const print = e.target.closest("[data-photo]");
    const step = e.target.closest("[data-step]");
    if (print) show(Number(print.dataset.photo));
    if (step) show(current + Number(step.dataset.step));
    if (e.target.closest("[data-back]")) viewer.close();
  }, options);
  viewer.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      show(current + (e.key === "ArrowLeft" ? -1 : 1));
    }
  }, options);
  viewer.addEventListener("close", () => opener?.focus(), options);
  return () => {
    controls.abort();
    if (pending) pending.onload = null;
    viewer.close();
  };
}
