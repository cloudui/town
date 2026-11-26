// Pixel-art logos for the job signs in the Kernel works panel.
// Each logo is a grid of characters: "." is empty, any other character is looked up
// in `colors`. Every row must be the same length. `px` is the size of one cell on screen.
// To add one: draw the grid here, then use its key as `logo` in a `jobs` entry in site.js.

export const logos = {
  // Together AI's three circles. The white clock hands are left as gaps so the
  // paper (or the dark neon panel at night) shows through.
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
