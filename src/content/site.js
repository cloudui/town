// Everything a visitor reads lives in this file. Edit freely.
// Plain strings only; links go in `link` / `items[].link` fields.

export const site = {
  name: "Eric Chen",
  // The compact harbor sign shows the town and its first line. The full
  // greeting and population are read aloud by screen readers.
  sign: { welcome: "Welcome to", town: "Echen", lines: ["Home of Eric Chen", "Pop. 1 (and a cat)"] },
  title: "Eric Chen · echen.io",
  description:
    "A little harbor town that only exists on the internet.",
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
  shop: { name: "Kernel works", blurb: "Work & projects", panel: "work" },
  cart: { name: "Ice cream stand", blurb: "About me", panel: "about" },
  cat: { name: "Town cat", blurb: "Say hi", pet: true },
  mail: { name: "Mailbox", blurb: "Email me", panel: "contact" },
  mall: { name: "The mall", blurb: "Links & repos", panel: "mall" },
  gh: { name: links.github.label, blurb: links.github.handle, href: links.github.href },
  x: { name: links.x.label, blurb: links.x.handle, href: links.x.href },
  in: { name: links.linkedin.label, blurb: links.linkedin.handle, href: links.linkedin.href },
};

// December changes the signs, but letters still go to my usual inbox.
export const december = {
  star: "Christmas tree",
  cart: "Hot chocolate stand",
  menu: "Pick a cocoa flavor",
  about: "Mugs of cocoa on a chalkboard menu. My cat sits on the counter in a Santa hat.",
  mall: "Snow falls outside the glass roof. The ginger cat from the pier sits on a bench by the tree. A red claw machine stands to the right.",
  calendar(now, day) {
    const date = now.toLocaleDateString("en-US", { month: "long", day: "numeric" });
    return `Advent calendar, ${date}. ${Math.min(day ?? 25, 25)} of 25 doors open.`;
  },
  date: now => now.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  countdown(day) {
    if (day == null) return "Happy New Year!";
    if (day === 25) return "Merry Christmas!";
    const sleeps = day < 25 ? 25 - day : 32 - day;
    return `${sleeps} ${sleeps === 1 ? "sleep" : "sleeps"} until ${day < 25 ? "Christmas" : "New Year’s Day"}`;
  },
  mailbox: "Holiday mailbox",
  title: "Letters to Santa",
  letter: "Dear Santa,\r\n\r\n",
  subject: "A letter to Santa",
  write: "Write a letter to Santa",
  postbox: "A snowy red postbox with two lanterns and my cat on top in a Santa hat.",
  photos: "A camera above velvet curtains, prints pegged under Christmas lights and my cat beside a little fir.",
  contact: "I’m collecting Santa’s mail this month. Letters and regular email both come to me.",
  work: "My office with three framed prints, hot chocolate and a tuxedo cat in a Santa hat. There’s a GPU under the tree.",
  gift: "Present under the tree",
  wait: "Hey! No peeking until Christmas.",
  santa: ["Ho ho ho!", "One night to deliver all the presents.", "Eleven months to find this GPU."],
  signed: "Santa",
  snapshot: "My cat in her Santa hat, looking horrified. There are cookie crumbs on her chin.",
  caption: "What cookie?",
  writing: "Two bookcases flank an open book. A cat in a Santa hat reads beside a little Christmas tree and presents.",
  preview: "A snowy pixel harbor at night, with Christmas lights, a glowing tree and a cat in a Santa hat on the pier.",
};

// A night on the lighthouse gallery, reached only by rowboat.
export const lighthouse = {
  boat: "Rowboat",
  tower: { name: "Lighthouse", blurb: "I’d need a boat to get there." },
  scene: "Night at the lighthouse. My cat and I sit on the gallery under the lamp, looking back at the town. A gull listens from the rail.",
  back: "Harbor",
  skip: "Skip",
  next: "Continue",
  scratch: "My cat scratches me.",
  mouse: "A mouse squeaks. My cat runs after it.",
  fireworks: "New Year’s fireworks form a pink heart and a gold cat over the harbor. Their colors ripple across the water.",
  mute: "Mute the sound",
  unmute: "Turn the sound on",
  names: { me: "Me", cat: "Cat" },
  typing: 26,
  // The soft blip under my lines as they type. `pitch` is in Hz. `wander` is how far a blip may stray
  // from it, in semitones. `gap` is the shortest time between blips, in ms. `volume` runs from 0 to 1.
  // A recording in `sounds.type` replaces it.
  voice: { pitch: 270, wander: 1, gap: 110, volume: 0.14 },
  // How long a finished line stays before the next one starts, in ms: a base, plus this much per letter.
  linger: [1200, 24],
  // The cat's words appear one at a time, so his lines move on a little sooner.
  catLinger: [900, 24],
  script: [
    { pause: 2 },
    { me: "I can't believe the year is over already.", delayMs: 240 },
    { cat: "Meow.", sound: "meow" },
    { me: "Things have really changed around here." },
    { me: "The mall has an arcade now. The workshop has a bunch of new stuff." },
    { me: "I haven't even found the time to check it out." },
    { cat: "Mrow.", sound: "meowFlat" },
    { me: "Ok fine. I only added one book to the library. But I'm working on more!" },
    { cat: "Mrow.", sound: "meowFlat" },
    { me: "Yes I am! I've been busy with other things." },
    { cat: "Mrrp?", sound: "meowQuestion" },
    { me: "...The tennis film is coming along." },
    { cat: "Mrow.", sound: "meowFlat" },
    { me: "And I will write about the summer of 2023. Eventually." },
    { cat: "Prrrr.", sound: "purr" },
    { me: "At least you're still the same." },
    { cat: "Hsss!", scratch: true, sound: "hiss" },
    { me: "Ow! Ok fine, you've lost some weight. You've put in the work." },
    { cat: "Prrrr.", sound: "purrLong" },
    { pause: 8 },
    { me: "Everything has kind of just flown by." },
    { me: "At work, I'd just be waiting for it to be the weekend." },
    { me: "But I can't really remember what I did on the weekends, either." },
    { cat: "Meow.", sound: "meow" },
    { me: "No, I had a lot of fun, too." },
    { me: "I hung out with so many friends and ate so much good food." },
    { me: "I know people tell you to live in the moment, and I try to." },
    { me: "I don't even know if it makes a difference." },
    { me: "I can only look back at it with longing, whether I appreciated it in the moment or not." },
    { me: "Even now, I'm thankful for everything this year." },
    { me: "But it's going to fade once we go back to the dock." },
    { me: "Don't you agree?", turn: true },
    { chase: true },
    { pause: 4, newYear: true },
    { me: "Brr.", shiver: true, breath: true },
    { me: "It's cold. Guess we should go back soon." },
  ],
  // Paths under public/, e.g. "sounds/tide.ogg". Empty slots stay silent.
  sounds: {
    music: "", water: "sounds/water.loop.m4a", snow: "sounds/snow.loop.m4a", lamp: "",
    firework: "",
    hop: "", wake: "", drift: "sounds/drift.m4a", flutter: "sounds/flutter.m4a", land: "", type: "",
    meow: "sounds/meow.m4a", meowThree: "sounds/meowThree.m4a", meowFlat: "sounds/meowFlat.m4a", meowQuestion: "sounds/meowQuestion.m4a",
    purr: "sounds/purr.m4a", purrLong: "sounds/purrLong.m4a", hiss: "sounds/hiss.m4a", scratch: "sounds/scratch.m4a", mouse: "sounds/mouse.m4a", paws: "sounds/paws.m4a", breath: "sounds/breath.m4a",
  },
};

// Archive slugs stay stable when the author edits a title or publishes a post.
const binding = (shelf, emblem, cloth, desc) => ({ shelf, emblem, cloth, desc });

// Panels that open when you click a place.
export const panels = {
  work: {
    title: "Kernel works",
    scene: "A cutaway of my office with three framed prints, a tuxedo cat, popcorn and a llama plush. A duck floats on the little screen on my PC.",
    back: "Harbor",
    monitor: "Projects",
    desktop: "Back to desk",
    cube: "Turn the cube",
    solved: "Cube face solved!",
    camera: "Take a picture",
    fans: "Spin up the GPU fans",
    snapshot: "My cat staring in panic at the camera, one paw in the popcorn.",
    caption: "What popcorn?",
    putAway: "Put the photo away",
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
    // One window per entry, in reading order. Omit the screenshot for a terminal.
    projects: [
      {
        title: "Cosmodex",
        icon: "planet",
        screenshot: { file: "cosmodex.webp", alt: "The Sun cut open in 3D, showing its layers and glowing core." },
        text: "In my field guide to the universe, you can cut a star open in 3D and follow it to a supernova.",
        link: { label: "Explore Cosmodex", href: "https://stars.echen.io" },
      },
      {
        title: "Blue Shoes",
        icon: "heart",
        screenshot: { file: "blue-shoes.webp", focus: "40%", alt: "Three pixel friends stand between two tents at a campsite. Jason says, Ah. Seems like you took my shoes." },
        text: "My short pixel film about a friendship that began when I went home in the wrong shoes. It grew out of Life Connections, my simulation of how people meet and drift apart.",
        link: { label: "Watch the film", href: "https://lifesim.echen.io/blue-shoes/" },
      },
      {
        title: "Llama 3.1 8B inference engine",
        icon: "llama",
        text: "I built it to be simple enough to actually understand.",
        link: { label: "Code on GitHub", href: "https://github.com/cloudui/inference" },
      },
      {
        title: "FlashAttention-2 in CuTe",
        icon: "bolt",
        text: "I rebuilt it line by line until I understood it.",
        link: {
          label: "Read the walkthrough",
          href: "https://blog.echen.io/p/flashattention-2-in-cute-from-scratch/",
        },
      },
    ],
  },
  writing: {
    title: "Library",
    back: "Harbor",
    scene: "Two bookcases, my camera and cube, a window over the bay and a cat reading the latest post.",
    latest: "Latest post",
    read: "Read post ↗",
    archive: { label: "All posts ↗", href: `${links.blog.href}/archives/` },
    notebook: {
      href: "https://old.echen.io/shorts",
      title: "My short pieces",
      cover: "Shorts",
      years: "2023–24",
      desc: "I wrote these 42 short pieces from January 2023 to December 2024.",
    },
    labels: { start: "Start here", recent: "Recent", life: "Life & love", ideas: "Ideas & arguments", math: "Math & machines" },
    startHere: "beyond-the-honeymoon",
    // A real book here replaces its namesake object on the low shelf.
    // Keys are camera, cube, knight and plant. See MANUAL.md for the book fields.
    readingList: {},
    // The two recent spines move to their home shelves as new posts arrive.
    books: {
      "flashattention-2-in-cute-from-scratch": binding("math", "bolt", "teal", "How I worked my way through FlashAttention-2, line by line."),
      "beyond-the-honeymoon": binding("life", "candle", "wine", "What happens to love when the novelty wears off?"),
      "two-ways-of-counting-chess960-positions": binding("math", "knight", "blue", "Two ways to count the starting positions on a chessboard."),
      "breaking-the-bubble": binding("ideas", "bubbles", "moss", "A middle school memory and a change in my politics."),
      "what-are-we-doing": binding("ideas", "tent", "rust", "Three years of Bitcamp and a question about creativity."),
      "the-helicopter-conundrum": binding("math", "rotor", "teal", "Why can’t you hover and let Earth turn beneath you?"),
      "affirmative-action-unmasked": binding("ideas", "scales", "blue", "The issue that first got me interested in politics."),
      "a-deep-dive-review-of-abyss": binding("ideas", "orb", "plum", "My first TV review, and the things that bothered me about Abyss."),
      "dating-apps": binding("life", "heart", "wine", "What swiping does to the way we look for love."),
      "lessons-learned-in-a-semester-gone-by": binding("life", "mirror", "moss", "Six lessons from a semester that went by too fast."),
      "two-months-at-umd": binding("life", "dome", "rust", "Moving in and finding my feet at Maryland."),
      "my-journey-with-amazon-web-services": binding("math", "cloud", "plum", "How a YouTube video got me building with AWS."),
      "my-favorite-android-applications": binding("math", "phone", "moss", "A few of my favorite Android apps in 2021."),
      "advice-to-those-applying-to-university": binding("life", "letter", "plum", "What I wish I’d known about applying to college."),
      "learning-web-development-with-django": binding("math", "brackets", "rust", "The resources I found while learning to build websites."),
      "my-favorite-youtube-channels": binding("ideas", "play", "wine", "What I was watching in 2020."),
      "deploying-this-website-deprecated": binding("math", "rocket", "blue", "How I got my old Django blog online."),
    },
    quotes: [
      { text: "I’ll browse the internet looking for new books to read instead of reading the books I have on my table.", source: "lessons-learned-in-a-semester-gone-by" },
      { text: "I was content thinking I had reached the top, only to see another peak emerge from the fog.", source: "beyond-the-honeymoon" },
      { text: "I owe my intellectual awakening to something I once despised.", source: "breaking-the-bubble" },
      { text: "I was looking to learn something new and somehow finished before I really got started.", source: "flashattention-2-in-cute-from-scratch" },
    ],
  },
  photos: {
    title: "Photo booth",
    back: "Harbor",
    scene: "A camera above velvet curtains. My prints hang on lines above the counter.",
    camera: "Take a picture and print a new strip",
    ginger: "The ginger cat from the pier poses, then puts a paw on the lens.",
    tuxedo: "My tuxedo cat looks at the camera, then winks beside a heart.",
    intro: "Photos of cities, food and whatever catches my eye.",
    all: "All photos",
    previous: "Previous photo",
    next: "Next photo",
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
    title: places.cart.name,
    back: "Harbor",
    scene: "A striped canopy shades a chalkboard menu. My cat sits beside a row of ice cream cones.",
    intro: "Hi, I’m Eric. I live in San Francisco. This is my menu.",
    menu: "Pick a flavor",
    // Each scoop becomes a mug of the same color in December.
    flavors: [
      { name: "Tennis", color: "lime", icon: "racket", line: "I’m always down to hit. Taste my weak forehand and loud grunts." },
      { name: "Music", color: "berry", icon: "notes", line: "I dabble in violin and piano. I jam to J-pop, K-pop and R&B." },
      { name: "Dance", color: "peach", icon: "stereo", line: "I used to breakdance. Now I dance and break my knees." },
      { name: "Photography", color: "mint", icon: "camera", line: "I take pictures of cities and food. The food gets cold." },
      { name: "Writing", color: "blue", icon: "pen", line: "I love philosophy and tech. Just not enough to publish often." },
      { name: "Chess", color: "vanilla", icon: "knight", line: "I flag and get flagged. Someday I’ll learn positional play." },
      { name: "Rubik’s cube", color: "cherry", icon: "cube", line: "A middle school addiction so bad my dad confiscated my cubes." },
      { name: "Cats", color: "cocoa", icon: "cat", line: "I built a whole town so you could pet my cat." },
    ],
  },
  mall: {
    title: places.mall.name,
    back: "Harbor",
    scene: "A glass roof over a tiled hall. The ginger cat from the pier sits on a bench by the palm. A red claw machine stands to the right.",
    hint: "Pick a shop or try the claw machine.",
    claw: {
      title: "Llama Grab",
      sign: "Play",
      play: "Play the claw machine",
      invite: "Think you can get the llama?",
      prize: "The cat has company now.",
      back: "Back to the mall",
      left: "Move left",
      right: "Move right",
      drop: "Drop",
      replay: "Again",
      aim: "Drag or use the arrows. Drop the claw over the llama.",
      keys: "Move with the left and right arrow keys. Press Space to drop the claw.",
      grabbing: "Here goes.",
      caught: "Hold on…",
      won: "You got it! Check the bench.",
      slipped: "So close. It slipped.",
      goLeft: "Missed. Try a little left.",
      goRight: "Missed. Try a little right.",
      aligned: "Over the llama.",
    },
    // Shelf order. `name` is the GitHub repository, `title` and `desc` are what the caption shows.
    projects: [
      { name: "cuda-triton", title: "GPU kernels", model: "gpu", desc: "Kernels galore, from softmax to flash attention." },
      { name: "inference", title: "Llama engine", model: "computer", desc: "An inference engine simple enough to actually understand." },
      { name: "lifesim", title: "Life Connections", model: "camp", desc: "My simulation of how people meet and drift apart. It became Blue Shoes." },
      { name: "town", title: "This town", model: "lighthouse", desc: "The code for the town you’re in." },
    ],
    x: "I post about my life, what I’m building and the weird thought I just had.",
    linkedin: "Snoop on my career. I’ll see that you did.",
    blog: "My blog. The good ones are shelved at the Library.",
    games: "Arcade",
    cabinets: [
      { name: "Chess", model: "chess", href: "https://lichess.org/@/echen314/", desc: "Challenge me on Lichess." },
      { name: "Tetris", model: "tetris", href: "https://tetr.io/", desc: "I’m still waiting for the long piece." },
      { name: "Rubik’s cube", model: "cube", href: "https://www.worldcubeassociation.org/persons/2014CHEN50", desc: "My official times from competitions." },
    ],
    soon: "Coming soon",
  },
  contact: {
    title: "Mailbox",
    back: "Harbor",
    scene: "My cat is perched on a red postbox above a letter with a lighthouse stamp.",
    to: "To Eric Chen",
    body: "Email is the best way to reach me.",
    copy: "Copy",
    copied: "Copied!",
    fallback: "Selected. Press Ctrl+C or ⌘C to copy.",
    write: "Write me an email",
    email: links.email,
  },
};

// The Directory button keeps the quick list of places and outside links.
export const directory = {
  title: "Town directory",
  places: [
    { panel: "work", name: "Kernel works", note: "Work & projects" },
    { panel: "writing", name: "Library", note: "Writing" },
    { panel: "photos", name: "Photo booth", note: "Photography" },
    { panel: "about", name: "Ice cream stand", note: "About me" },
    { panel: "contact", name: "Mailbox", note: "Email" },
  ],
  links: [links.github, links.x, links.linkedin, links.blog],
};
