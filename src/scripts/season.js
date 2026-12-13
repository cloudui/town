// Pick a scene on page load. A preview link never changes a visitor's next visit.
const calendar = { 12: "christmas" };

export function seasonFor(date, preview) {
  if (preview === "base" || Object.values(calendar).includes(preview)) return preview;
  return calendar[date.getMonth() + 1] ?? "base";
}

const preview = new URLSearchParams(globalThis.location?.search).get("season");
const today = new Date();
export const christmas = seasonFor(today, preview) === "christmas";
// The decorations come down in January, but the ducklings wait until March.
// Keep the base preview (including its share image) independent of the date.
export const winterBirds = christmas || (preview !== "base" && today.getMonth() < 2);
