// Pick a scene on page load. A preview link never changes a visitor's next visit.
const calendar = { 12: "christmas" };
// Leave the holiday art up into the new year until Eric takes it down.
const keepChristmas = true;

export function seasonFor(date, preview) {
  if (preview === "base" || Object.values(calendar).includes(preview)) return preview;
  if (keepChristmas) return "christmas";
  return calendar[date.getMonth() + 1] ?? "base";
}

// Check the local clock at the end of the conversation, even on a tab left open overnight.
export function isNewYear(date = new Date()) {
  const month = date.getMonth(), day = date.getDate();
  return (month === 11 && day === 31 && date.getHours() >= 18) || (month === 0 && day === 1);
}

const preview = new URLSearchParams(globalThis.location?.search).get("season");
const today = new Date();
export const christmas = seasonFor(today, preview) === "christmas";
// Even when the decorations come down, the ducklings wait until March.
// Keep the base preview (including its share image) independent of the date.
export const winterBirds = christmas || (preview !== "base" && today.getMonth() < 2);
