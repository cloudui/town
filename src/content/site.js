// Everything a visitor reads lives in this file. Edit freely.
// Plain strings only; links go in `link` / `items[].link` fields.

export const site = {
  name: "Eric Chen",
  // The compact harbor sign shows the town and its first line. The full
  // greeting and population are read aloud by screen readers.
  sign: { welcome: "Welcome to", town: "Echen", lines: ["Home of Eric Chen", "Pop. 1 (and a cat)"] },
  title: "Eric Chen · echen.io",
  description:
    "Eric Chen's pixel town. Essays, photos, GPU kernels, and a cat, all in one little harbor.",
  url: "https://echen.io",
  twitter: "@below_ocean",
};

export const links = {
  github: { label: "GitHub", handle: "cloudui", href: "https://github.com/cloudui" },
  x: { label: "X", handle: "@below_ocean", href: "https://x.com/below_ocean" },
  linkedin: { label: "LinkedIn", handle: "ericchen03", href: "https://linkedin.com/in/ericchen03" },
  blog: { label: "Blog", handle: "blog.echen.io", href: "https://blog.echen.io" },
  email: "ericchen314@gmail.com",
};

// Places in town. The key must match a hotspot in src/scripts/hotspots.js.
// `name` and `blurb` show in the hover label. A place opens a `panel` or goes to an `href`.
export const places = {
  library: { name: "Library", blurb: "Writing & blog", panel: "writing" },
  booth: { name: "Photo booth", blurb: "Photography", panel: "photos" },
  shop: { name: "Kernel works", blurb: "GPU kernels & inference", panel: "work" },
  cart: { name: "Ice cream stand", blurb: "About me", panel: "about" },
  cat: { name: "Town cat", blurb: "Say hi", pet: true },
  mail: { name: "Mailbox", blurb: "Email me", panel: "contact" },
  mall: { name: "The mall", blurb: "Every link in one place", panel: "directory" },
  gh: { name: links.github.label, blurb: links.github.handle, href: links.github.href },
  x: { name: links.x.label, blurb: links.x.handle, href: links.x.href },
  in: { name: links.linkedin.label, blurb: links.linkedin.handle, href: links.linkedin.href },
};

// December changes the signs, but letters still go to my usual inbox.
export const december = {
  star: "Christmas tree",
  cart: "Hot chocolate stand",
  calendar: day => `Advent calendar, December ${day}. ${Math.min(day, 25)} of 25 doors open.`,
  date: day => `Dec ${day}`,
  countdown(day) {
    if (day === 25) return "Merry Christmas!";
    const sleeps = day < 25 ? 25 - day : 32 - day;
    return `${sleeps} ${sleeps === 1 ? "sleep" : "sleeps"} until ${day < 25 ? "Christmas" : "New Year’s Day"}`;
  },
  mailbox: "Holiday mailbox",
  title: "Letters to Santa",
  letter: "Dear Santa,\r\n\r\n",
  subject: "A letter to Santa",
  write: "Write a letter to Santa",
  contact: "I’m collecting Santa’s mail this month. Letters and regular email both come to me.",
  work: "My office with three framed prints, hot chocolate and a tuxedo cat in a Santa hat. There’s a gift-wrapped GPU under the tree.",
  writing: "Two bookcases flank an open book. A cat in a Santa hat reads beside a little Christmas tree and presents.",
  preview: "A snowy pixel harbor with Christmas lights, a tree and a cat in a Santa hat on the pier.",
};

// A short spine label leaves room for the full title in the caption.
const book = (slug, spine, title, desc) => ({ spine, title, desc, href: `${links.blog.href}/p/${slug}` });
const flash = "flashattention-2-in-cute-from-scratch/";
const honeymoon = book("beyond-the-honeymoon/", "Honeymoon", "Beyond the Honeymoon", "Love and commitment past its opening act.");
const bubble = book("breaking-the-bubble/", "The Bubble", "Breaking the Bubble", "How to navigate politics in a polarized world.");
const helicopter = book("the-helicopter-conundrum/", "Helicopter", "The Helicopter Conundrum", "Don't underestimate the gravity of the situation.");

// Panels that open when you click a place.
//   body:  paragraphs (the first one can be marked lede: true in `lede`)
//   items: cards with a title, a small chip, text, and a link
//   link:  one link under the text
//   email: shows the address with a Copy button
//   jobs:  framed prints on the office wall (Kernel works only)
//   jobsTitle, itemsTitle: section headings for the gallery and project list
export const panels = {
  work: {
    title: "Kernel works",
    body: [
      "I write GPU kernels and work on LLM inference, at Together AI from December. Before this I was a machine learning engineer at Meta, working on ranking for Facebook Reels.",
    ],
    scene: "A cutaway of my office with three framed prints, a tuxedo cat, popcorn and a llama plush. A duck floats on the little screen on my PC.",
    back: "Harbor",
    monitor: "Projects",
    desktop: "Back to desk",
    // Framed prints with a landmark, company plaque and pop-up details.
    //   logo:   a key in src/content/logos.js (pixel art)
    //   role:   the job title shown in the note. Use title for its full accessible name.
    //   when, where, text, link: shown in the details; leave any out to skip it
    //   points: optional bullet list, if one line of `text` isn't enough
    jobsTitle: "Where I've worked",
    jobs: [
      {
        logo: "together",
        print: "Golden Gate Bridge, San Francisco",
        name: "Together AI",
        role: "Systems research engineer",
        where: "San Francisco",
        when: "From Dec 2026",
        text: "GPU kernels and LLM inference for the AI cloud.",
        link: { label: "together.ai →", href: "https://together.ai" },
      },
      {
        logo: "meta",
        print: "1 Hacker Way sign, Menlo Park",
        name: "Meta",
        role: "ML engineer",
        title: "Machine learning engineer",
        where: "Menlo Park",
        when: "Aug 2025 to May 2026",
        text: "User engagement research for Facebook Reels (sorry for your addiction).",
        link: { label: "meta.com →", href: "https://meta.com" },
      },
      {
        logo: "viam",
        print: "Columbus Circle, New York City",
        name: "Viam",
        role: "SWE intern",
        title: "Software engineer intern",
        when: "May to Aug 2024",
        where: "Columbus Circle, NYC",
        text: "Fixing GPU drivers for Raspberry Pi robots and pinpoint GPS control.",
        link: { label: "viam.com →", href: "https://viam.com" },
      },
    ],
    itemsTitle: "Things I've built",
    items: [
      {
        title: "Llama 3.1 8B inference engine",
        chip: "97% of bandwidth floor",
        text: "Written in Triton. It runs at 97% of the memory-bandwidth floor and keeps pace with vLLM from batch 1 to 128.",
        link: { label: "Code on GitHub →", href: "https://github.com/cloudui/inference" },
      },
      {
        title: "FlashAttention-2 in CuTe",
        chip: "Walkthrough",
        text: "A step-by-step build of FlashAttention-2 using CUTLASS's CuTe layouts.",
        link: {
          label: "Read it on the blog →",
          href: "https://blog.echen.io/p/flashattention-2-in-cute-from-scratch/",
        },
      },
    ],
  },
  writing: {
    title: "Library",
    back: "Harbor",
    scene: "Two tall bookcases flank an open book. A tuxedo cat reads in an armchair by a steaming mug and a stack of books.",
    latest: "Latest post",
    read: "Read post ↗",
    archive: { label: "All posts ↗", href: `${links.blog.href}/archives/` },
    recent: "Recent posts",
    // Optional short labels for the synced shelf. New posts default to their full title.
    spines: {
      [flash]: "FlashAttn",
      "two-ways-of-counting-chess960-positions/": "Chess960",
      "what-are-we-doing/": "Hackathon",
    },
    // Abbreviations for the very shortest spines.
    compact: {
      FlashAttn: "FA-2", Honeymoon: "Love", "The Bubble": "Bubble", Hackathon: "AI",
      Helicopter: "Gravity", "Dating Apps": "Dating", Chess960: "Chess",
    },
    favourites: {
      label: "Favourites",
      books: [honeymoon, bubble, helicopter],
    },
    essays: {
      label: "Life & essays",
      books: [
        book("dating-apps/", "Dating Apps", "Dating Apps", "A new generation of relationships."),
        book("lessons-learned-in-a-semester-gone-by/", "Lessons", "Lessons Learned in a Semester Gone By", "How to confront the man in the mirror."),
        book("two-months-at-umd/", "At UMD", "Two Months at UMD!", "My first two months at the University of Maryland."),
        book("advice-to-those-applying-to-university/", "Advice", "Advice to those Applying to University", "Tidbits from an unconventional experience."),
      ],
    },
    kernels: {
      label: "GPU kernels",
      books: [
        book(flash, "FlashAttn", "FlashAttention-2 in CuTe, from Scratch", "My walkthrough of Tri Dao’s production kernel."),
        book(flash + "#cute-the-basics", "CuTe", "CuTe, the Basics", "How layouts, shapes and strides fit together in FlashAttention-2."),
        book(flash + "#online-softmax", "Softmax", "Online Softmax", "Keeping a running maximum as the kernel moves through attention tiles."),
        book(flash + "#epilogue-output-gmem", "Epilogue", "Epilogue", "How the finished attention output gets back to global memory."),
      ],
    },
    quotes: [
      { text: "In maturity you can light a candle to find new adventure.", source: honeymoon },
      { text: "I owe my intellectual awakening to something I once despised.", source: bubble },
      { text: "Believe it or not, you're spinning too.", source: helicopter },
    ],
  },
  photos: {
    title: "Photo booth",
    wide: true,
    body: ["Photos of cities, food, and whatever catches my eye. Tap a print to see it bigger."],
    // Files live in public/photos/: <file>.webp (900px) and <file>-thumb.webp (480px).
    //   caption: short, written on the print
    //   note:    the longer story, shown when the print is opened
    //   alt:     what's in the picture, for screen readers
    photos: [
      {
        file: "lands_end",
        caption: "Lands End, SF",
        note: "The first view from Lands End in San Francisco.",
        alt: "A foggy view over green hills and a winding trail down to the ocean, with rocks offshore.",
      },
      {
        file: "paintedladies",
        caption: "Painted Ladies",
        note: "The Painted Ladies on a weekend trip to San Francisco.",
        alt: "The row of Victorian houses at Alamo Square, with a lawn in front and the hazy downtown skyline behind.",
      },
      {
        file: "stanford_rainbow",
        caption: "Pink-sky rainbow",
        note: "A surprising rain-free rainbow spotted on Stanford campus.",
        alt: "A faint rainbow in a pink sunset sky over Stanford's Main Quad, with palm trees and sandstone arcades.",
      },
      {
        file: "kirby",
        caption: "Kirby over Philly",
        note: "Kirby looming in the background of Philadelphia. This was my second ever Photoshop project.",
        alt: "A photo edit of a giant pink Kirby rising behind the Philadelphia skyline at dusk, above a river.",
      },
      {
        file: "tjefferson",
        caption: "Jefferson Memorial",
        note: "The Jefferson Memorial in Washington, D.C., near sunset.",
        alt: "The domed Jefferson Memorial across the Tidal Basin at sunset, under heavy clouds, reflected in the water.",
      },
      {
        file: "gummybears",
        caption: "Black Hill",
        note: "An iconic picture I took at Black Hill Regional Park, symbolizing a friend group I had in high school.",
        alt: "Four gummy bears lined up behind a peeled clementine and two crackers on a weathered railing, with a lake at dusk behind.",
      },
    ],
  },
  about: {
    title: "Ice cream stand",
    body: [
      "Hi, I'm Eric. I live in San Francisco and studied computer engineering at the University of Maryland.",
      "I'm into photography, books, cities, good food, and cats. This town is still being built, so expect new buildings.",
    ],
  },
  contact: {
    title: "Mailbox",
    body: ["Email is the best way to reach me."],
    email: links.email,
  },
};

// The mall's directory: places first, then outside links.
export const directory = {
  title: "Town directory",
  places: [
    { panel: "work", name: "Kernel works", note: "GPU kernels & projects" },
    { panel: "writing", name: "Library", note: "Writing" },
    { panel: "photos", name: "Photo booth", note: "Photography" },
    { panel: "about", name: "Ice cream stand", note: "About me" },
    { panel: "contact", name: "Mailbox", note: "Email" },
  ],
  links: [links.github, links.x, links.linkedin, links.blog],
};
