// Pick a scene on page load. A preview link never changes a visitor's next visit.
const calendar = { 12: "christmas" };

export function seasonFor(date, preview) {
  if (preview === "base" || Object.values(calendar).includes(preview)) return preview;
  return calendar[date.getMonth() + 1] ?? "base";
}

const preview = new URLSearchParams(globalThis.location?.search).get("season");
export const christmas = seasonFor(new Date(), preview) === "christmas";
