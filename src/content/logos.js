// Pixel-art logos for the framed landscape prints in Kernel works.
// Each logo is a grid of characters: "." is empty, any other character is looked up
// in `colors`. Every row must be the same length. `px` is the size of one cell on screen.
// To add one: draw the grid here, then use its key as `logo` in a `jobs` entry in site.js.

export const logos = {
  // One scrambled 3 × 3 face shared by the shop sign and office nameplate.
  kernel: {
    colors: { k: "#211d36", r: "#f96754", y: "#ffcc59", w: "#fff4d7", b: "#609ce3", g: "#64c5a3", o: "#ff9454" },
    rows: [
      ".kkkkkkkkkkk.",
      "krrrkwwwkbbbk",
      "krrrkwwwkbbbk",
      "krrrkwwwkbbbk",
      "kkkkkkkkkkkkk",
      "kgggkyyykrrrk",
      "kgggkyyykrrrk",
      "kgggkyyykrrrk",
      "kkkkkkkkkkkkk",
      "kwwwkbbbkoook",
      "kwwwkbbbkoook",
      "kwwwkbbbkoook",
      ".kkkkkkkkkkk.",
    ],
  },
  // Together AI's three circles. The white clock hands are left as gaps so the
  // background shows through.
  together: {
    px: 2.5,
    colors: { l: "#c9b0f5", m: "#ef2cc1", o: "#fc4c02" },
    rows: [
      "...lllll......mmmmm...",
      "..lllllll....mmmmmmm..",
      ".lllllllll..mmmmmmmmm.",
      "lllllllllllmmmmmmmmmmm",
      "lllllllllllmmmmmmmmmmm",
      "lllll.lllll......mmmmm",
      "llllll.llllmmmmmmmmmmm",
      "llllll.llllmmmmmmmmmmm",
      ".llllll.ll..mmmmmmmmm.",
      "..lllll.looooommmmmm..",
      "...lllllooooo.ommmm...",
      ".......ooooo.ooo......",
      "......oooooo.oooo.....",
      "......ooooo.ooooo.....",
      "......ooooo.ooooo.....",
      "......ooooooooooo.....",
      "......ooooooooooo.....",
      ".......ooooooooo......",
      "........ooooooo.......",
      ".........ooooo........",
    ],
  },
  meta: {
    px: 3,
    colors: { a: "#0064e1", b: "#0073ee", c: "#0082fb" },
    rows: [
      "....aaaa....cccc....",
      "..aaaaaaa..ccccccc..",
      ".aaa...aaaccc...ccc.",
      ".aa.....aabc.....cc.",
      "aaa.....aaac.....ccc",
      "aa......baaa......cc",
      "bb.....ccaaa......cc",
      "bb.....cc.aaa.....cc",
      "cc....ccc..aab....cc",
      "cc....cc....abb...cc",
      "ccc..ccc....bbb..ccc",
      ".cccccc......bbbbcc.",
      "..cccc........bbbb..",
    ],
  },
  viam: {
    px: 3,
    colors: { k: "#000000", w: "#ffffff" },
    rows: [
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkwwwkkkkwwwkk",
      "kkkwwwkkwwwkkk",
      "kkkkwwkkwwkkkk",
      "kkkkwwwwwwkkkk",
      "kkkkkwwwwkkkkk",
      "kkkkkkwwkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
    ],
  },
};
