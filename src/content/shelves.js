// Assign each published post to one place before laying the books on the wood.
export const lowShelves = { left: ["camera", "cube"], right: ["knight", "plant"] };

export function shelve(posts, writing) {
  const editions = posts.map(post => {
    const slug = post.href.split("/p/")[1].split("/")[0];
    return {
      ...post, slug, shelf: "ideas", cloth: "blue", emblem: "letter",
      ...writing.books[slug],
      // The archive prints "Jun 29, 2020". Keep its local month and year.
      month: post.date.replace(/ \d{1,2},/, ""),
    };
  });
  const [latest, ...others] = editions;
  const favourite = others.find(book => book.slug === writing.startHere) || others[0];
  const remaining = others.filter(book => book !== favourite);
  const shelves = {
    start: favourite ? [favourite] : [],
    recent: remaining.slice(0, 2),
    life: [], ideas: [], math: [],
  };
  for (const book of remaining.slice(2)) shelves[book.shelf].push(book);
  const quotes = writing.quotes.map(({ text, source }) => ({
    text, source: editions.find(book => book.slug === source),
  })).filter(q => q.source);

  const rows = Object.entries(shelves).map(([id, books]) => {
    const layout = positions(id, books.length);
    return { id, books: books.slice(0, layout.length), layout };
  });
  // Each object has its own space. A flat book fits without moving its neighbor.
  for (const [side, objects] of Object.entries(lowShelves)) {
    const books = objects.flatMap((object, i) => {
      const book = writing.readingList[object];
      return book ? [{ ...book, object, i }] : [];
    });
    if (books.length) rows.push({
      id: "low-" + side, books, layout: books.map(b => [4 + b.i * 48, 0, 40, 16]),
    });
  }
  return { latest, rows, quotes };
}

// [left, height above shelf, width, height, lean]. The last group lies flat.
// The two little bays at the top left are each 48 pixels wide.
function positions(id, count) {
  if (id === "start") return [[3, 0, 42, 52]];
  if (id === "recent") return [[1, 0, 20, 48], [21, 0, 23, 41, 5]];
  if (id === "life" && count === 4) {
    return [[3, 0, 19, 42], [22, 0, 24, 49], [46, 0, 16, 39], [63, 0, 27, 47, 8]];
  }
  if (count < 4) return [[12, 0, 24, 43], [36, 0, 19, 49], [55, 0, 26, 38, 7]];
  if (count === 4) return [[3, 0, 17, 37], [20, 0, 24, 48], [48, 0, 46, 16], [52, 16, 40, 14]];
  // Leave the rest of a growing archive in the card catalog.
  return [[1, 0, 19, 49], [20, 0, 14, 40], [34, 0, 18, 45],
    [53, 0, 42, 15], [55, 15, 38, 14], [54, 29, 40, 15]];
}
