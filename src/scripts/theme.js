// Day / night. index.astro applies the saved choice or URL preview before
// first paint. With neither, the town follows the system color scheme.

const root = document.documentElement;
const darkMQ = matchMedia("(prefers-color-scheme: dark)");
const btn = document.getElementById("mode");

const modeKey = "echen-mode";

export function currentMode() {
  const t = root.getAttribute("data-theme");
  if (t === "dark") return "night";
  if (t === "light") return "day";
  return darkMQ.matches ? "night" : "day";
}

// 8x8 pixel icons: sun (shown at night, "switch to day") and moon.
const SUN = [[3,0],[3,7],[0,3],[7,3],[1,1],[6,1],[1,6],[6,6],[2,2],[3,2],[4,2],[5,2],[2,3],[3,3],[4,3],[5,3],[2,4],[3,4],[4,4],[5,4],[2,5],[3,5],[4,5],[5,5]];
const MOON = [[2,0],[3,0],[4,0],[1,1],[2,1],[0,2],[1,2],[0,3],[1,3],[0,4],[1,4],[0,5],[1,5],[2,5],[1,6],[2,6],[3,6],[4,6],[5,6],[2,7],[3,7],[4,7],[6,5]];

export function paintToggle(mode) {
  const night = mode === "night";
  root.dataset.mode = mode; // lets CSS restyle things by the mode actually showing
  // Both system settings should use the color of the room actually showing.
  const pageColor = getComputedStyle(root).getPropertyValue("--page").trim();
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.content = pageColor;
  document.getElementById("mode-label").textContent = night ? "Day" : "Night";
  btn.setAttribute("aria-pressed", String(night));
  btn.setAttribute("aria-label", night ? "Switch to day" : "Switch to night");
  document.getElementById("mode-icon").innerHTML = (night ? SUN : MOON)
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`)
    .join("");
}

/** onChange(animate) runs whenever the effective mode might have changed. */
export function initTheme(getMode, onChange) {
  btn.addEventListener("click", () => {
    const mode = getMode() === "night" ? "day" : "night";
    root.dataset.theme = mode === "day" ? "light" : "dark";
    try {
      localStorage.setItem(modeKey, mode);
    } catch {
      // The button still works for this visit in a storage-restricted browser.
    }
    // A deliberate switch ends the preview, including on the next refresh.
    const url = new URL(location.href);
    if (url.searchParams.has("mode")) {
      url.searchParams.delete("mode");
      history.replaceState(history.state, "", url);
    }
  });
  addEventListener("storage", (event) => {
    if (event.key !== modeKey && event.key !== null) return;
    const preview = new URLSearchParams(location.search).get("mode");
    if (preview === "day" || preview === "night") return;
    if (event.newValue === "day") root.dataset.theme = "light";
    else if (event.newValue === "night") root.dataset.theme = "dark";
    else delete root.dataset.theme;
  });
  new MutationObserver(() => onChange(true)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  darkMQ.addEventListener("change", () => onChange(true));
}
