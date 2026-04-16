const canvas = document.getElementById("site");
const ctx = canvas.getContext("2d");
const scrollSpace = document.getElementById("scroll-space");

let w = 0;
let h = 0;
let cw = 9;
let ch = 16;
let cols = 0;
let rows = 0;
let mx = 0.5;
let my = 0.5;
let t = 0;
let zones = [];
let forcedIndex = null;
let forcedUntil = 0;
let homeScrollRows = 0;
let hoveredWorkUrl = null;
let pointerActive = false;
const sourceCanvas = document.createElement("canvas");
const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
const imageCache = new Map();
const glyphPanelCache = new Map();

const ink = {
  dim: "rgba(126,153,116,0.58)",
  low: "rgba(164,201,146,0.76)",
  text: "rgba(235,249,213,0.96)",
  hot: "rgba(255,218,109,0.98)",
  pink: "rgba(255,118,170,0.92)",
  cyan: "rgba(135,220,255,0.92)",
  red: "rgba(255,81,81,0.9)",
  dark: "rgba(2,3,2,1)"
};

const fieldChars = " .,'`:-~+=xX#%&MNW0@$";
const imageRamps = {
  noise: " .`',:;!i<>~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  software: " .:-=+*#%@0123456789ABCDEF",
  portrait: " .,:;irsXA253hMHGS#9B&@",
  blunt: "  ..,,--==++XX##MM@@"
};
const marks = ["\u0300", "\u0301", "\u0302", "\u0303", "\u0307", "\u0308", "\u030a", "\u030c", "\u0323", "\u0324", "\u0330", "\u0331", "\u0334", "\u0335"];

const sections = [
  {
    id: "home",
    nav: "HOME",
    title: "YANIV SCHONFELD / WILLBEAR / GLITCHES",
    subtitle: "ARTIST / MUSICIAN / TEACHER / BUILDER",
    body: [
      "I make instruments, performances, tools, and learning environments where sound, bodies, machines, and code become playable material.",
      "The technical work is not the center. It is one material inside a longer practice: sound, theater, bodies, broken instruments, underground venues, teaching, and creative destruction."
    ],
    call: "SCROLL / CLICK THE WORDS / MOVE THROUGH THE FIELD"
  },
  {
    id: "sound",
    nav: "SOUND",
    title: "SOUND / PERFORMANCE / BUILT INSTRUMENTS",
    subtitle: "",
    body: [
      "CADAVRE / CADAVRE 2.0: a restored piano harp rebuilt into a playable object. Part installation, part instrument, part performance, part dead organism.",
      "PARVE: guitar and electronics in sludge, noise, stoner, drone, improv, fake French, love, death, religion, and fear of technology.",
      "KILL ALL UNICORNS: guitar, electronics, and trumpet in improvisation drone metal.",
      "KLOOM RADIO / LAND DEVOURS INHABITANTS: radio, archive, AI voice, audio diary, broadcasts, Nothing Is Holy.",
      "NDT / ENSUING, Happy-Dural, Wrong Wave, Kilkool Olam, YORMUNGANDR, Synesthesia Festival, theater, dance, soundtracks, and underground venue work all belong here."
    ],
    links: [
      ["CADAVRE", "https://yanschon.weebly.com/cadavre.html"],
      ["PARVE", "https://parve.bandcamp.com/"],
      ["KILL ALL UNICORNS", "https://killallunicorns.bandcamp.com/album/kill-all-unicorns"],
      ["KLOOM", "https://willbearfruits.github.io/kloom-radio/"],
      ["OLD CV / NDT", "https://yanschon.weebly.com/cv.html"]
    ]
  },
  {
    id: "teaching",
    nav: "TEACHING",
    title: "ART + TECHNOLOGY TEACHING",
    subtitle: "",
    body: [
      "MUSRARA: teaching the tension between technology and art, including AI as a contemporary pressure point for artists.",
      "PLAYING THE BUILDING: a 12-meeting workshop turning a building into a musical instrument through resonance, electronics, sensors, Arduino, motors, composition, and collaborative construction.",
      "SERIOUS S.H.I.T.: creative destruction, synthesizers, glitch, circuit bending, and open knowledge for artists and noisy learners.",
      "HAIFA LAB: ESP32 Digital Synth + AI, DIY Guitar Pedal / Fuzz, components included, 4h/week open lab access, soldering stations, 3D printers, CNC, and component library."
    ],
    links: [
      ["MUSRARA SYLLABUS", "https://musrara.co.il/new-media/newmedia_second_year_syllabus/"],
      ["PLAY THE BUILDING", "https://www.kamaflourmill.com/events/lngn-t-hbnyyn-2024-07-07-18-00"],
      ["SERIOUS S.H.I.T.", "https://willbearfruits.github.io/serious-shit/"]
    ]
  },
  {
    id: "works",
    nav: "WORKS",
    title: "SELECTED WORKS / SYSTEMS",
    subtitle: "",
    body: [
      "CADAVRE, BACTERIOPHAGE, ETUDE FOR BODY AND CONTROL, CAVE STUDY, and NDT / ENSUING: earlier body, installation, performance, dance, and media works.",
      "SERIOUS S.H.I.T.: current umbrella for workshops, gear, creative destruction, open-source tools, and Nothing Is Holy.",
      "RABBIT HOLE: a workbench and archive for new media, electronics, glitch, artists, and students.",
      "CHARACTER GLITCH: browser-native character-only experiments where pixels become Unicode, Zalgo, ASCII, field behavior, and interaction.",
      "DATAMOSH GUI, KLOOM RADIO, Radioart106, OLD PORTFOLIO, and the older named works stay visible as one continuous practice."
    ],
    links: [
      ["CADAVRE", "https://yanschon.weebly.com/cadavre.html"],
      ["BACTERIOPHAGE", "https://yanschon.weebly.com/bacteriophage.html"],
      ["CAVE STUDY", "https://yanschon.weebly.com/cave-study-w-daniel-landau.html"],
      ["RABBIT HOLE", "https://willbearfruits.github.io/rabbit-hole/"],
      ["CHARACTER GLITCH", "https://willbearfruits.github.io/characterglitch/"],
      ["DATAMOSH GUI", "https://willbearfruits.github.io/datamosh-gui/"],
      ["OLD PORTFOLIO", "https://yanschon.weebly.com/"]
    ]
  },
  {
    id: "tools",
    nav: "TOOLS",
    title: "TOOLS FROM PRACTICE",
    subtitle: "",
    body: [
      "SERIOUS S.H.I.T.: workshops, hardware, creative destruction, Fuzilator PukeMachine, ESP32 synth + AI, DIY pedal/fuzz, circuit bending.",
      "RABBIT HOLE: open-source workbench, library, and workshop tools for media artists.",
      "CHARACTER GLITCH: browser-native Unicode, Zalgo, ASCII, image-to-character, and real-time canvas experiments.",
      "DATAMOSH GUI: PySide6 desktop editor for timeline-based video compression damage.",
      "KLOOM RADIO: experimental broadcast/archive system and Nothing Is Holy transmissions.",
      "ALPHAFORGE: AI-assisted 3D-printable knob designer for synths, pedals, and audio equipment.",
      "HEXGLITCHER: raw byte image databending with header protection, hex preview, find/replace, and random corruption.",
      "RSVP READER: focused speed reading utility with ORP highlighting, PWA/offline path, and Android build path.",
      "VIBECODING LIBRARY: archive of experimental HTML/JavaScript projects from creative coding sessions.",
      "MUSICAL BEINGS / TEMBO: version 2 engineer on the first commercial version. Small CV signal, not the center."
    ],
    links: [
      ["SERIOUS S.H.I.T.", "https://willbearfruits.github.io/serious-shit/"],
      ["RABBIT HOLE", "https://willbearfruits.github.io/rabbit-hole/"],
      ["CHARACTER GLITCH", "https://willbearfruits.github.io/characterglitch/"],
      ["DATAMOSH GUI", "https://willbearfruits.github.io/datamosh-gui/"],
      ["KLOOM RADIO", "https://willbearfruits.github.io/kloom-radio/"],
      ["GITHUB", "https://github.com/willbearfruits"],
      ["HEXGLITCHER", "https://github.com/willbearfruits/hexglitcher"],
      ["ALPHAFORGE", "https://github.com/willbearfruits/alphaforge-knob-modeler"],
      ["RSVP READER", "https://willbearfruits.github.io/rsvp-reader/"],
      ["VIBECODING", "https://willbearfruits.github.io/vibecoding-experiments/library/"],
      ["TEMBO", "https://www.musicalbeings.com/"]
    ]
  },
  {
    id: "cv",
    nav: "CV",
    title: "CV / CONTACT SIGNALS",
    subtitle: "ARTIST / MUSICIAN / EDUCATOR / ENGINEER",
    body: [
      "Current shape: teaching, workshops, built instruments, sound work, soundtracks, music and stage technologies, makerspaces, artist tools, open-source systems, and commercial product engineering when useful.",
      "Long practice across performance, theater, dance, concerts, installations, music releases, radio, workshop environments, fabrication labs, electronics, sensors, motors, Arduino, 3D printers, CNC, and collaborative construction.",
      "SERIOUS S.H.I.T. contact: Haifa, IL / WhatsApp +972-53-926-3808 / Dogme84@gmail.com / Instagram @shitisizers / Patreon Seriousshit.",
      "Current offers: ESP32 Digital Synth + AI workshop, DIY Guitar Pedal / Fuzz workshop, Fuzilator PukeMachine limited hardware, gear modification, circuit bending, creative electronics.",
      "For workshops, commissions, collaborations, startup creative-tool work, and strange instrument questions, use the public channels below."
    ],
    links: [
      ["EMAIL", "mailto:Dogme84@gmail.com"],
      ["WHATSAPP", "https://wa.me/972539263808"],
      ["S.H.I.T. INSTAGRAM", "https://www.instagram.com/shitisizers/"],
      ["GITHUB", "https://github.com/willbearfruits"],
      ["YOUTUBE", "https://www.youtube.com/dogme666"],
      ["PATREON", "https://www.patreon.com/Seriousshit"],
      ["INSTAGRAM", "https://www.instagram.com/wilbear_fruits/"]
    ]
  }
];

const mediaBySection = {
  home: [
    {
      label: "OLD PORTFOLIO / PORTRAIT",
      src: "assets/source-images/owned/old-portfolio/02-06586da13100.png",
      mode: "portrait"
    }
  ],
  sound: [
    {
      label: "CADAVRE / PIANO HARP",
      src: "assets/source-images/owned/old-cadavre/01-1d2ba0811e93.jpg",
      mode: "noise"
    },
    {
      label: "PARVE / LIVE",
      src: "assets/source-images/owned/parve/14-c5dc3cb89986.jpg",
      mode: "noise"
    },
    {
      label: "KILL ALL UNICORNS / ARTWORK",
      src: "assets/source-images/owned/kill-all-unicorns/10-d4f4b9e9b618.jpg",
      mode: "blunt"
    },
    {
      label: "NDT / ENSUING",
      src: "assets/source-images/owned/old-ndt/screenshot.png",
      mode: "portrait"
    },
    {
      label: "KLOOM / RADIO ARCHIVE",
      src: "assets/source-images/owned/kloom-radio/01-e767d89fb88a.png",
      mode: "noise"
    }
  ],
  teaching: [
    {
      label: "SERIOUS S.H.I.T. / HARDWARE",
      src: "assets/source-images/owned/serious-shit/01-e5ab8bbfbe1e.jpg",
      mode: "noise"
    },
    {
      label: "SERIOUS S.H.I.T. / HANDS",
      src: "assets/source-images/owned/serious-shit/03-66e42fac7aa7.png",
      mode: "software"
    }
  ],
  works: [
    {
      label: "CADAVRE / SOURCE",
      src: "assets/source-images/owned/old-cadavre/01-1d2ba0811e93.jpg",
      mode: "noise"
    },
    {
      label: "BACTERIOPHAGE / SOURCE",
      src: "assets/source-images/owned/old-bacteriophage/01-ac2f767e2a1d.jpg",
      mode: "noise"
    },
    {
      label: "ETUDE BODY CONTROL / SOURCE",
      src: "assets/source-images/owned/old-etude-body-control/01-b26dedecc941.jpg",
      mode: "portrait"
    },
    {
      label: "CAVE STUDY / SOURCE",
      src: "assets/source-images/owned/old-cave-study/screenshot.png",
      mode: "portrait"
    },
    {
      label: "SERIOUS S.H.I.T. / HARDWARE",
      src: "assets/source-images/owned/serious-shit/01-e5ab8bbfbe1e.jpg",
      mode: "noise"
    },
    {
      label: "CHARACTER GLITCH / SOURCE",
      src: "assets/source-images/owned/character-glitch/01-5333f3e14a26.png",
      mode: "software"
    },
    {
      label: "KLOOM / NOTHING IS HOLY",
      src: "assets/source-images/owned/kloom-radio/01-e767d89fb88a.png",
      mode: "blunt"
    }
  ],
  tools: [
    {
      label: "DATAMOSH GUI / TIMELINE",
      src: "assets/source-images/owned/datamosh-gui/01-9688cd6fc1aa.png",
      mode: "software"
    },
    {
      label: "ALPHAFORGE / KNOB TOOL",
      src: "assets/source-images/owned/alphaforge/02-324cdd6ef1ce.png",
      mode: "software"
    },
    {
      label: "RSVP READER / APP",
      src: "assets/source-images/owned/rsvp-reader/screenshot.png",
      mode: "software"
    },
    {
      label: "GITHUB / PROFILE",
      src: "assets/source-images/owned/github-profile/screenshot.png",
      mode: "software"
    }
  ],
  cv: [
    {
      label: "ARTIST / PUBLIC TRACE",
      src: "assets/source-images/owned/old-portfolio/02-06586da13100.png",
      mode: "portrait"
    },
    {
      label: "ALPHAFORGE / STARTUP SIGNAL",
      src: "assets/source-images/owned/alphaforge/03-8e66cfbe9fb3.png",
      mode: "software"
    }
  ]
};

const workThumbs = [
  {
    label: "CADAVRE",
    url: "https://yanschon.weebly.com/cadavre.html",
    image: { label: "CADAVRE", src: "assets/source-images/owned/old-cadavre/01-1d2ba0811e93.jpg", mode: "noise" }
  },
  {
    label: "BACTERIOPHAGE",
    url: "https://yanschon.weebly.com/bacteriophage.html",
    image: { label: "BACTERIOPHAGE", src: "assets/source-images/owned/old-bacteriophage/01-ac2f767e2a1d.jpg", mode: "noise" }
  },
  {
    label: "ETUDE BODY CONTROL",
    url: "https://yanschon.weebly.com/etude-for-body-and-control.html",
    image: { label: "ETUDE BODY CONTROL", src: "assets/source-images/owned/old-etude-body-control/01-b26dedecc941.jpg", mode: "portrait" }
  },
  {
    label: "CAVE STUDY",
    url: "https://yanschon.weebly.com/cave-study-w-daniel-landau.html",
    image: { label: "CAVE STUDY", src: "assets/source-images/owned/old-cave-study/screenshot.png", mode: "portrait" }
  },
  {
    label: "NDT / ENSUING",
    url: "https://yanschon.weebly.com/cv.html",
    image: { label: "NDT / ENSUING", src: "assets/source-images/owned/old-ndt/screenshot.png", mode: "portrait" }
  },
  {
    label: "SERIOUS S.H.I.T.",
    url: "https://willbearfruits.github.io/serious-shit/",
    active: true,
    image: { label: "SERIOUS S.H.I.T.", src: "assets/source-images/owned/serious-shit/01-e5ab8bbfbe1e.jpg", mode: "noise" }
  },
  {
    label: "CHARACTER GLITCH",
    url: "https://willbearfruits.github.io/characterglitch/",
    active: true,
    image: { label: "CHARACTER GLITCH", src: "assets/source-images/owned/character-glitch/01-5333f3e14a26.png", mode: "software" }
  },
  {
    label: "DATAMOSH GUI",
    url: "https://willbearfruits.github.io/datamosh-gui/",
    active: true,
    image: { label: "DATAMOSH GUI", src: "assets/source-images/owned/datamosh-gui/01-9688cd6fc1aa.png", mode: "software" }
  },
  {
    label: "ALPHAFORGE",
    url: "https://willbearfruits.github.io/alphaforge-knob-modeler/",
    image: { label: "ALPHAFORGE", src: "assets/source-images/owned/alphaforge/02-324cdd6ef1ce.png", mode: "software" }
  },
  {
    label: "KLOOM RADIO",
    url: "https://willbearfruits.github.io/kloom-radio/",
    active: true,
    image: { label: "KLOOM RADIO", src: "assets/source-images/owned/kloom-radio/01-e767d89fb88a.png", mode: "blunt" }
  },
  {
    label: "PARVE",
    url: "https://parve.bandcamp.com/",
    image: { label: "PARVE", src: "assets/source-images/owned/parve/14-c5dc3cb89986.jpg", mode: "noise" }
  },
  {
    label: "KILL ALL UNICORNS",
    url: "https://killallunicorns.bandcamp.com/album/kill-all-unicorns",
    image: { label: "KILL ALL UNICORNS", src: "assets/source-images/owned/kill-all-unicorns/10-d4f4b9e9b618.jpg", mode: "blunt" }
  },
  {
    label: "RABBIT HOLE",
    url: "https://willbearfruits.github.io/rabbit-hole/",
    image: { label: "RABBIT HOLE", src: "assets/source-images/owned/serious-shit/02-81455ed2d769.png", mode: "noise" }
  },
  {
    label: "HEXGLITCHER",
    url: "https://github.com/willbearfruits/hexglitcher",
    image: { label: "HEXGLITCHER", src: "assets/source-images/owned/character-glitch/01-5333f3e14a26.png", mode: "software" }
  },
  {
    label: "RSVP READER",
    url: "https://willbearfruits.github.io/rsvp-reader/",
    image: { label: "RSVP READER", src: "assets/source-images/owned/rsvp-reader/screenshot.png", mode: "software" }
  },
  {
    label: "TEMBO",
    url: "https://www.musicalbeings.com/",
    image: { label: "TEMBO", src: "assets/source-images/review/musical-beings/09-ddf3742ba435.avif", mode: "software" }
  },
  {
    label: "OLD PORTFOLIO",
    url: "https://yanschon.weebly.com/",
    image: { label: "OLD PORTFOLIO", src: "assets/source-images/owned/old-portfolio/02-06586da13100.png", mode: "portrait" }
  },
  {
    label: "GITHUB",
    url: "https://github.com/willbearfruits",
    active: true,
    image: { label: "GITHUB", src: "assets/source-images/owned/github-profile/screenshot.png", mode: "software" }
  }
];

function preloadImages() {
  const itemsToLoad = [
    ...Object.values(mediaBySection).flat(),
    ...workThumbs.map(work => work.image).filter(Boolean)
  ];

  for (const item of itemsToLoad) {
      if (imageCache.has(item.src)) continue;
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        imageCache.set(item.src, { image, loaded: true, failed: false });
      };
      image.onerror = () => {
        imageCache.set(item.src, { image: null, loaded: false, failed: true });
      };
      imageCache.set(item.src, { image, loaded: false, failed: false });
      image.src = item.src;
  }
}

function resize() {
  w = window.innerWidth;
  h = window.innerHeight;
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ch = w < 520 ? 16 : 18;
  ctx.font = `${ch}px "Courier New", Courier, monospace`;
  ctx.textBaseline = "top";
  cw = Math.ceil(ctx.measureText("M").width) + (w < 520 ? 1 : 0);
  cols = Math.floor((w - (w < 520 ? 18 : 0)) / cw);
  rows = Math.floor(h / ch);
  scrollSpace.style.height = `${Math.max(520, sections.length * h * 0.92)}px`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function currentIndex() {
  if (forcedIndex !== null && performance.now() < forcedUntil) {
    return forcedIndex;
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
  const scrollRatio = window.scrollY / maxScroll;
  if (window.location.hash === "#home") {
    if (scrollRatio > 0.78) {
      return clamp(Math.round(scrollRatio * (sections.length - 1)), 0, sections.length - 1);
    }
    return 0;
  }
  return clamp(Math.round(scrollRatio * (sections.length - 1)), 0, sections.length - 1);
}

function print(col, row, text, color = ink.text) {
  ctx.fillStyle = color;
  ctx.fillText(String(text), Math.round(col * cw), Math.round(row * ch));
}

function isHovering(col, row, widthChars, heightRows) {
  if (!pointerActive) return false;
  const x = mx * cols;
  const y = my * rows;
  return x >= col && x <= col + widthChars && y >= row && y <= row + heightRows;
}

function zalgofy(text, intensity = 1) {
  return String(text)
    .split("")
    .map((char, i) => {
      if (char === " ") return char;
      const count = 1 + Math.floor((Math.sin(t * 7 + i * 1.9) + 1) * intensity);
      let out = char;
      for (let j = 0; j < count; j++) {
        out += marks[(i * 5 + j * 7 + Math.floor(t * 14)) % marks.length];
      }
      return out;
    })
    .join("");
}

function drawZalgoOverlay(col, row, widthChars, heightRows, hot = false) {
  const color = hot ? ink.hot : ink.pink;
  const count = Math.max(4, Math.floor((widthChars * heightRows) / 18));
  for (let i = 0; i < count; i++) {
    const x = col + 1 + Math.floor(Math.abs(Math.sin(t * 3.1 + i * 8.13)) * Math.max(1, widthChars - 3));
    const y = row + 1 + Math.floor(Math.abs(Math.cos(t * 2.7 + i * 5.71)) * Math.max(1, heightRows - 3));
    const base = "VOID SIGNAL OPEN BODY CODE NOISE".charAt((i * 7 + Math.floor(t * 10)) % 33) || "+";
    print(x, y, zalgofy(base, 1.5), color);
  }
}

function printWrapped(col, row, text, widthChars, color = ink.text, maxRows = Infinity) {
  const lines = wrap(text, widthChars);
  let y = row;
  for (const l of lines.slice(0, maxRows)) {
    print(col, y, l, color);
    y += 1;
  }
  return y;
}

function line(col, row, length, char = "-", color = ink.dim) {
  print(col, row, char.repeat(Math.max(0, length)), color);
}

function box(col, row, widthChars, heightRows, color = ink.dim) {
  if (widthChars < 2 || heightRows < 2) return;
  print(col, row, `+${"-".repeat(widthChars - 2)}+`, color);
  for (let y = 1; y < heightRows - 1; y++) {
    print(col, row + y, "|", color);
    print(col + widthChars - 1, row + y, "|", color);
  }
  print(col, row + heightRows - 1, `+${"-".repeat(widthChars - 2)}+`, color);
}

function wrap(text, max) {
  const words = String(text).split(/\s+/);
  const out = [];
  let lineText = "";
  for (const word of words) {
    if (!lineText) {
      lineText = word;
    } else if ((lineText + " " + word).length <= max) {
      lineText += " " + word;
    } else {
      out.push(lineText);
      lineText = word;
    }
  }
  if (lineText) out.push(lineText);
  return out;
}

function imageFitRect(image, targetWidth, targetHeight, fit = "contain") {
  const sourceRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = targetWidth / targetHeight;
  let sx = 0;
  let sy = 0;
  let sw = image.naturalWidth;
  let sh = image.naturalHeight;
  let dx = 0;
  let dy = 0;
  let dw = targetWidth;
  let dh = targetHeight;

  if (fit === "cover") {
    if (sourceRatio > targetRatio) {
      sw = image.naturalHeight * targetRatio;
      sx = (image.naturalWidth - sw) / 2;
    } else {
      sh = image.naturalWidth / targetRatio;
      sy = (image.naturalHeight - sh) / 2;
    }
  } else if (sourceRatio > targetRatio) {
    dw = targetWidth;
    dh = targetWidth / sourceRatio;
    dy = (targetHeight - dh) / 2;
  } else {
    dh = targetHeight;
    dw = targetHeight * sourceRatio;
    dx = (targetWidth - dw) / 2;
  }

  return { sx, sy, sw, sh, dx, dy, dw, dh };
}

function imageColor(r, g, b, luma, mode, alpha = 0.94) {
  if (mode === "software") {
    return `rgba(${Math.floor(80 + r * 0.35)},${Math.floor(130 + g * 0.42)},${Math.floor(120 + b * 0.48)},${alpha})`;
  }
  if (mode === "portrait") {
    return `rgba(${Math.floor(140 + luma * 0.55)},${Math.floor(120 + g * 0.3)},${Math.floor(84 + b * 0.24)},${alpha})`;
  }
  if (mode === "blunt") {
    return `rgba(${Math.floor(150 + r * 0.35)},${Math.floor(52 + g * 0.15)},${Math.floor(58 + b * 0.18)},${alpha})`;
  }
  return `rgba(${Math.floor(82 + r * 0.32)},${Math.floor(126 + g * 0.44)},${Math.floor(68 + b * 0.24)},${alpha})`;
}

function liftedSourceColor(r, g, b, alpha = 0.98, boost = 1) {
  const lift = 28 + 18 * (boost - 1);
  const gain = 1.22 * boost;
  return `rgba(${Math.floor(clamp(r * gain + lift, 0, 255))},${Math.floor(clamp(g * gain + lift, 0, 255))},${Math.floor(clamp(b * gain + lift, 0, 255))},${alpha})`;
}

function drawImageGlyphs(item, col, row, widthChars, heightRows, options = {}) {
  const panelWidth = Math.max(10, Math.floor(widthChars));
  const panelHeight = Math.max(7, Math.floor(heightRows));
  const record = imageCache.get(item.src);
  const label = options.hovered ? zalgofy(item.label, 0.8) : item.label;

  box(col, row, panelWidth, panelHeight, options.border || ink.dim);
  const title = label.length > panelWidth - 4 ? label.slice(0, panelWidth - 7) + "..." : label;
  print(col + 2, row + 1, title, options.title || ink.cyan);
  if (options.hovered) {
    drawZalgoOverlay(col, row, panelWidth, panelHeight, options.active);
  }

  const innerCol = col + 2;
  const innerRow = row + (options.tight ? 2 : 3);
  const innerWidth = panelWidth - 4;
  const innerHeight = panelHeight - (options.tight ? 3 : 5);
  if (innerWidth < 6 || innerHeight < 4) return;

  if (!record || !record.loaded) {
    line(innerCol, innerRow + 1, innerWidth, ".", ink.dim);
    printWrapped(innerCol, innerRow + 3, record && record.failed ? "IMAGE FAILED" : "LOADING SOURCE", innerWidth, ink.low, 2);
    return;
  }

  const image = record.image;
  const innerX = innerCol * cw;
  const innerY = innerRow * ch;
  const innerPixelWidth = innerWidth * cw;
  const innerPixelHeight = innerHeight * ch;
  const microSize = options.microSize || (w < 520 ? 4 : 5);
  const microLine = Math.max(microSize + 1, Math.floor(microSize * 1.16));
  const microChar = Math.max(2.8, microSize * 0.62);
  const sampleWidth = Math.max(12, Math.floor(innerPixelWidth / microChar));
  const sampleHeight = Math.max(8, Math.floor(innerPixelHeight / microLine));
  sourceCanvas.width = sampleWidth;
  sourceCanvas.height = sampleHeight;
  sourceCtx.fillStyle = "rgb(2,3,2)";
  sourceCtx.fillRect(0, 0, sampleWidth, sampleHeight);
  const crop = imageFitRect(image, sampleWidth, sampleHeight, options.fit || "contain");
  sourceCtx.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, crop.dx, crop.dy, crop.dw, crop.dh);
  let pixels;
  try {
    pixels = sourceCtx.getImageData(0, 0, sampleWidth, sampleHeight).data;
  } catch (error) {
    printWrapped(innerCol, innerRow + 1, "PIXEL READ BLOCKED", innerWidth, ink.red, 2);
    printWrapped(innerCol, innerRow + 4, "USE LOCAL HTTP SERVER", innerWidth, ink.low, 2);
    return;
  }
  let minLuma = 255;
  let maxLuma = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 24) continue;
    const luma = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
    minLuma = Math.min(minLuma, luma);
    maxLuma = Math.max(maxLuma, luma);
  }
  const lumaRange = Math.max(12, maxLuma - minLuma);
  const boost = options.boost || 1;
  const cacheKey = `${item.src}|${item.mode}|${options.fit || "contain"}|${sampleWidth}x${sampleHeight}|${microSize}|${Math.round((options.alpha || 0.98) * 100)}|${Math.round(boost * 100)}`;
  let mosaic = glyphPanelCache.get(cacheKey);

  if (!mosaic) {
    const ramp = "█▓▒░@#M&%8B$0Xx+=-:.";
    mosaic = document.createElement("canvas");
    mosaic.width = Math.ceil(sampleWidth * microChar + microChar);
    mosaic.height = Math.ceil(sampleHeight * microLine + microLine);
    const mosaicCtx = mosaic.getContext("2d");
    mosaicCtx.font = `${microSize}px "Courier New", Courier, monospace`;
    mosaicCtx.textBaseline = "top";

    for (let py = 0; py < sampleHeight; py++) {
      for (let px = 0; px < sampleWidth; px++) {
        const offset = (py * sampleWidth + px) * 4;
        const r = pixels[offset];
        const g = pixels[offset + 1];
        const b = pixels[offset + 2];
        const alpha = pixels[offset + 3];
        if (alpha < 24) continue;
        const luma = r * 0.299 + g * 0.587 + b * 0.114;
        const grain = Math.sin((px + col) * 0.7 + (py + row) * 0.31) * 8;
        const normalized = (luma - minLuma + grain) / lumaRange;
        const v = clamp(Math.pow(normalized, item.mode === "portrait" ? 0.72 : 0.86), 0, 1);
        let glyph = ramp[Math.floor((1 - v) * (ramp.length - 1))];
        if (item.mode !== "software" && v > 0.48 && (px + py) % 29 === 0) {
          glyph += marks[(px * 3 + py * 5) % marks.length];
        }
        if (item.mode === "software" && (px + py) % 37 === 0) {
          glyph = "0123456789ABCDEF"[(px + py) % 16];
        }
        const localAlpha = options.alpha || (0.72 + v * 0.26);
        mosaicCtx.fillStyle = options.trueColor === false ? imageColor(r, g, b, luma, item.mode, localAlpha) : liftedSourceColor(r, g, b, localAlpha, boost);
        mosaicCtx.fillText(glyph, px * microChar, py * microLine);
      }
    }
    glyphPanelCache.set(cacheKey, mosaic);
  }

  ctx.drawImage(mosaic, innerX, innerY);
}

function currentMedia(section, idx) {
  const items = mediaBySection[section.id] || [];
  if (!items.length) return null;
  const selected = Math.floor(t * 0.12 + idx) % items.length;
  return items[selected];
}

function drawTextWorkTile(work, col, row, widthChars, heightRows, hovered = false) {
  const border = work.active || hovered ? ink.hot : ink.dim;
  const titleColor = work.active || hovered ? ink.hot : ink.cyan;
  const text = work.fallback || work.label;
  const seed = text.replace(/\s+/g, "");
  box(col, row, widthChars, heightRows, border);
  printWrapped(col + 2, row + 1, hovered ? zalgofy(work.label, 0.9) : work.label, widthChars - 4, titleColor, heightRows < 6 ? 1 : 2);
  for (let y = row + 3; y < row + heightRows - 2; y++) {
    let signal = "";
    for (let x = 0; x < widthChars - 4; x++) {
      const n = Math.sin((x + col) * 0.43 + (y + row) * 0.71 + t * (hovered ? 9 : 2));
      const index = Math.abs(Math.floor((n + 1) * 17 + x * 3 + y * 5)) % seed.length;
      const glyph = seed[index] || ".";
      signal += hovered && (x + y + Math.floor(t * 12)) % 5 === 0 ? glyph + marks[(x + y) % marks.length] : glyph;
    }
    print(col + 2, y, signal.slice(0, widthChars - 4), hovered ? ink.pink : ink.dim);
  }
  if (hovered) drawZalgoOverlay(col, row, widthChars, heightRows, work.active);
  print(col + 2, row + heightRows - 2, "> OPEN", ink.pink);
}

function drawWorkThumbGrid(startCol, startRow, widthChars, availableRows, compact) {
  const columns = compact ? 3 : 7;
  const totalRows = Math.ceil(workThumbs.length / columns);
  const visibleRows = compact ? 3 : totalRows;
  const gapX = compact ? 1 : 2;
  const gapY = 1;
  const visibleBottom = rows - 3;
  const usableRows = Math.max(1, Math.min(availableRows, visibleBottom - startRow));
  const minTileRows = compact ? 5 : 7;
  const minTileChars = compact ? 7 : 10;
  const sideRowsByHeight = Math.max(minTileRows, Math.floor((usableRows - gapY * (visibleRows - 1)) / visibleRows));
  const sideCharsByHeight = Math.max(minTileChars, Math.floor((sideRowsByHeight * ch) / cw));
  const sideCharsByWidth = Math.max(minTileChars, Math.floor((widthChars - gapX * (columns - 1)) / columns));
  const tileWidth = Math.min(sideCharsByHeight, sideCharsByWidth);
  const tileHeight = Math.max(minTileRows, Math.floor((tileWidth * cw) / ch));
  const gridStep = tileHeight + gapY;
  const gridViewportBottom = startRow + visibleRows * gridStep - gapY;
  const usedWidth = columns * tileWidth + gapX * (columns - 1);
  const gridStartCol = startCol + Math.max(0, Math.floor((widthChars - usedWidth) / 2));
  const gridRows = totalRows * gridStep - gapY;
  const maxOffset = Math.max(0, gridRows - (visibleRows * gridStep - gapY));
  const scrollStart = 0.06;
  const scrollEnd = 0.72;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
  const scrollProgress = clamp((window.scrollY / maxScroll - scrollStart) / (scrollEnd - scrollStart), 0, 1);
  const offsetRows = Math.floor(scrollProgress * maxOffset);
  homeScrollRows = maxOffset;

  for (let i = 0; i < workThumbs.length; i++) {
    const work = workThumbs[i];
    const col = gridStartCol + (i % columns) * (tileWidth + gapX);
    const row = startRow + Math.floor(i / columns) * gridStep - offsetRows;
    if (row + tileHeight < startRow || row >= gridViewportBottom || row > visibleBottom) continue;
    const hovered = isHovering(col, row, tileWidth, tileHeight);
    if (hovered) hoveredWorkUrl = work.url;
    if (work.image) {
      drawImageGlyphs(work.image, col, row, tileWidth, tileHeight, {
        alpha: work.active || hovered ? 1 : 0.97,
        boost: work.active || hovered ? 1.45 : 1,
        border: work.active || hovered ? ink.hot : ink.dim,
        title: work.active || hovered ? ink.hot : ink.cyan,
        microSize: compact ? 3 : 4.6,
        tight: true,
        hovered,
        active: work.active
      });
    } else {
      drawTextWorkTile(work, col, row, tileWidth, tileHeight, hovered);
    }
    zones.push({
      type: "link",
      url: work.url,
      x1: col * cw,
      y1: row * ch,
      x2: (col + tileWidth) * cw,
      y2: (row + tileHeight) * ch
    });
  }

  if (maxOffset > 0) {
    const marker = `HOME GRID ${String(Math.floor(scrollProgress * (totalRows - 3)) + 1).padStart(2, "0")}/${String(Math.max(1, totalRows - 2)).padStart(2, "0")}  SCROLL FOR MORE`;
    print(startCol, rows - 3, marker, ink.pink);
  }
}

function drawBackground(idx) {
  ctx.fillStyle = ink.dark;
  ctx.fillRect(0, 0, w, h);
  const scrollPhase = window.scrollY * 0.0007;
  const cx = mx * cols;
  const cy = my * rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const n =
        Math.sin(x * 0.11 + t * 0.8 + idx) *
        Math.cos(y * 0.17 - t * 0.42 + scrollPhase);
      const dx = (x - cx) / cols;
      const dy = (y - cy) / rows;
      const mouse = 0.035 / (Math.sqrt(dx * dx + dy * dy) + 0.025);
      const wave = n * 0.42 + mouse + Math.sin((x + y) * 0.05 + t) * 0.16;
      if (wave < 0.18) continue;
      const level = clamp(wave, 0, 1);
      const charIndex = Math.floor(level * (fieldChars.length - 1));
      let glyph = fieldChars[charIndex];
      if (level > 0.66 && (x + y + Math.floor(t * 10)) % 7 === 0) {
        glyph += marks[(x + y + idx) % marks.length];
      }
      const green = Math.floor(86 + level * 140);
      const red = Math.floor(20 + level * 42 + idx * 5);
      const blue = Math.floor(32 + level * 70);
      ctx.fillStyle = `rgba(${red},${green},${blue},${0.12 + level * 0.42})`;
      ctx.fillText(glyph, x * cw, y * ch);
    }
  }
}

function drawHeader(idx) {
  zones = [];
  const nav = sections.map(s => s.nav);
  const compact = cols < 72;
  let x = 2;
  print(2, 1, "YS / WB / GL", ink.hot);

  if (compact) {
    line(2, 2, Math.max(0, cols - 4), "=", ink.dim);
    const rowsForNav = [];
    for (let i = 0; i < nav.length; i += 3) {
      rowsForNav.push(nav.slice(i, i + 3).map((_, offset) => i + offset));
    }
    for (let r = 0; r < rowsForNav.length; r++) {
      const row = 3 + r;
      x = 2;
      for (const i of rowsForNav[r]) {
        const shown = `[${nav[i]}]`;
        if (x + shown.length > cols - 4) break;
        print(x, row, shown, i === idx ? ink.hot : ink.low);
        zones.push({ type: "nav", index: i, x1: x * cw, y1: row * ch, x2: (x + shown.length) * cw, y2: (row + 1.2) * ch });
        x += shown.length + 2;
      }
    }
    return;
  }

  line(2, 2, Math.min(cols - 4, 12), "=", ink.dim);
  let start = Math.max(18, cols - nav.join("   ").length - 4);
  x = start;
  for (let i = 0; i < nav.length; i++) {
    const label = nav[i];
    const hot = i === idx;
    const shown = `[${label}]`;
    if (x + shown.length > cols - 2) break;
    print(x, 1, shown, hot ? ink.hot : ink.low);
    zones.push({ type: "nav", index: i, x1: x * cw, y1: ch, x2: (x + shown.length) * cw, y2: ch * 2.2 });
    x += shown.length + 2;
  }
}

function drawSection(section, idx) {
  const compact = cols < 72;
  const left = compact ? 2 : 5;
  const top = compact ? 7 : 6;
  let contentWidth = compact ? cols - 6 : (cols >= 116 ? Math.min(44, cols - 86) : Math.min(72, cols - 10));
  if (section.id === "home" && !compact) {
    contentWidth = cols - 10;
  }
  const outerHeight = rows - top - 3;
  const media = currentMedia(section, idx);
  box(left - 1, top - 1, contentWidth + 2, outerHeight, ink.dim);

  let headingY = printWrapped(left, top, `:: ${section.title}`, contentWidth, ink.hot, compact ? 2 : 1);
  headingY += 1;
  if (section.subtitle) {
    headingY = printWrapped(left, headingY, section.subtitle, contentWidth, ink.cyan, compact ? 2 : 1);
  }
  line(left, headingY, contentWidth, "-", ink.dim);

  let y = headingY + 2;
  if (section.id === "home") {
    printWrapped(left, y, "PROJECT INDEX / CLICK A THUMBNAIL", contentWidth, ink.text, 1);
    y += 1;
    const intro = compact
      ? "Works, tools, music, workshops."
      : "Works, tools, music, workshops.";
    y = printWrapped(left, y, intro, contentWidth, ink.low, compact ? 2 : 1);
    if (y < rows - 13) {
      const contact = "CONTACT / Dogme84@gmail.com / WA +972-53-926-3808 / @shitisizers";
      printWrapped(left, y, contact, contentWidth, ink.low, 1);
      const emailCol = left + contact.indexOf("Dogme84");
      const waCol = left + contact.indexOf("WA ");
      const igCol = left + contact.indexOf("@shitisizers");
      zones.push({ type: "link", url: "mailto:Dogme84@gmail.com", x1: emailCol * cw, y1: y * ch, x2: (emailCol + 17) * cw, y2: (y + 1.2) * ch });
      zones.push({ type: "link", url: "https://wa.me/972539263808", x1: waCol * cw, y1: y * ch, x2: (waCol + 20) * cw, y2: (y + 1.2) * ch });
      zones.push({ type: "link", url: "https://www.instagram.com/shitisizers/", x1: igCol * cw, y1: y * ch, x2: (igCol + 12) * cw, y2: (y + 1.2) * ch });
    }
    if (!compact) y += 1;
    line(left, y, contentWidth, "=", ink.hot);
    y += 1;
    drawWorkThumbGrid(left, y, contentWidth, rows - y - 3, compact);
    return;
  }

  if (compact && media) {
    const panelHeight = clamp(Math.floor(rows * 0.36), 14, 20);
    if (y + panelHeight < rows - 16) {
      drawImageGlyphs(media, left, y, contentWidth, panelHeight, { alpha: 0.97, microSize: 4 });
      y += panelHeight + 2;
    }
  }

  if (idx === 0) {
    const title = compact ? "PLAYABLE MATERIAL" : "SOUND / BODIES / MACHINES / CODE";
    print(left, y, title, ink.text);
    y += 2;
    line(left, y, Math.min(contentWidth, title.length), "=", ink.hot);
    y += 2;
  }

  for (const paragraph of section.body) {
    const lines = wrap(paragraph, contentWidth - 2);
    for (const l of lines) {
      if (y >= rows - 8) break;
      print(left, y, l, ink.text);
      y += 1;
    }
    y += 1;
    if (y >= rows - 8) break;
  }

  if (section.call && y < rows - 5) {
    printWrapped(left, y + 1, `> ${section.call}`, contentWidth, ink.pink, compact ? 2 : 1);
  }

  if (section.links && y < rows - 4) {
    y += 1;
    line(left, y, contentWidth, "-", ink.dim);
    y += 2;
    for (const [label, url] of section.links) {
      if (y >= rows - 3) break;
      const text = `> ${label}`;
      print(left, y, text, ink.pink);
      zones.push({ type: "link", url, x1: left * cw, y1: y * ch, x2: (left + text.length) * cw, y2: (y + 1.2) * ch });
      y += 1;
    }
  }

  if (!compact && cols >= 116 && media) {
    const mapLeft = Math.max(92, cols - 31);
    const panelLeft = left + contentWidth + 4;
    const panelWidth = Math.max(28, Math.min(mapLeft - panelLeft - 3, cols - panelLeft - 3));
    const panelTop = top + 7;
    const panelHeight = Math.max(14, rows - panelTop - 5);
    if (panelWidth >= 28 && panelHeight >= 14) {
      drawImageGlyphs(media, panelLeft, panelTop, panelWidth, panelHeight, { alpha: 0.99, microSize: 4.2 });
    }
  }

  drawIndex(idx, compact);
}

function drawIndex(idx, compact) {
  if (compact || cols < 100) return;
  const left = Math.max(92, cols - 31);
  const top = 8;
  const widthChars = Math.min(28, cols - left - 3);
  if (widthChars < 24) return;
  box(left, top, widthChars, sections.length + 4, ink.dim);
  print(left + 2, top + 1, "FIELD MAP", ink.cyan);
  line(left + 2, top + 2, widthChars - 4, "-", ink.dim);
  for (let i = 0; i < sections.length; i++) {
    const cursor = i === idx ? ">" : " ";
    const color = i === idx ? ink.hot : ink.low;
    const label = `${cursor} ${String(i + 1).padStart(2, "0")} ${sections[i].nav}`;
    print(left + 2, top + 3 + i, label, color);
  }
}

function drawFooter(idx) {
  const progress = String(idx + 1).padStart(2, "0") + "/" + String(sections.length).padStart(2, "0");
  const text = cols < 72 ? `${progress}  SCROLL / KEYS 1-${sections.length}` : `${progress}  SCROLL TO MOVE  /  CLICK BRACKETED WORDS`;
  const x = Math.max(2, Math.floor((cols - text.length) / 2));
  print(x, rows - 2, text, ink.dim);
}

function drawCursor() {
  if (w < 800) return;
  const x = Math.floor(mx * cols);
  const y = Math.floor(my * rows);
  print(x, y, "+", ink.hot);
  print(x - 1, y, "-", ink.hot);
  print(x + 1, y, "-", ink.hot);
  print(x, y - 1, "|", ink.hot);
  print(x, y + 1, "|", ink.hot);
}

function render() {
  t += 0.02;
  const idx = currentIndex();
  hoveredWorkUrl = null;
  drawBackground(idx);
  drawHeader(idx);
  drawSection(sections[idx], idx);
  canvas.style.cursor = hoveredWorkUrl ? "pointer" : "default";
  if (sections[idx].id !== "home") {
    drawFooter(idx);
  }
  drawCursor();
  requestAnimationFrame(render);
}

function indexFromHash() {
  const id = window.location.hash.replace(/^#/, "");
  const found = sections.findIndex(section => section.id === id || section.nav.toLowerCase() === id);
  return found >= 0 ? found : null;
}

function goTo(index, smooth = true, updateHash = true) {
  forcedIndex = index;
  forcedUntil = performance.now() + (smooth ? 900 : 2400);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
  const y = maxScroll * (index / (sections.length - 1));
  window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  if (updateHash) {
    const nextHash = `#${sections[index].id}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
  }
}

document.addEventListener("mousemove", event => {
  pointerActive = true;
  mx = event.clientX / w;
  my = event.clientY / h;
});

document.addEventListener("touchmove", event => {
  const touch = event.touches[0];
  if (!touch) return;
  pointerActive = true;
  mx = touch.clientX / w;
  my = touch.clientY / h;
}, { passive: true });

document.addEventListener("click", event => {
  for (const zone of zones) {
    if (event.clientX >= zone.x1 && event.clientX <= zone.x2 && event.clientY >= zone.y1 && event.clientY <= zone.y2) {
      if (zone.type === "nav") goTo(zone.index);
      if (zone.type === "link") window.open(zone.url, "_blank", "noopener,noreferrer");
      return;
    }
  }
});

document.addEventListener("keydown", event => {
  const idx = currentIndex();
  if (event.key === "ArrowDown" || event.key === "PageDown") {
    event.preventDefault();
    goTo(clamp(idx + 1, 0, sections.length - 1));
  }
  if (event.key === "ArrowUp" || event.key === "PageUp") {
    event.preventDefault();
    goTo(clamp(idx - 1, 0, sections.length - 1));
  }
  if (/^[1-9]$/.test(event.key) && Number(event.key) <= sections.length) {
    goTo(Number(event.key) - 1);
  }
});

window.addEventListener("resize", resize);
window.addEventListener("hashchange", () => {
  const index = indexFromHash();
  if (index !== null) {
    forcedIndex = index;
    forcedUntil = performance.now() + 4000;
  }
});
preloadImages();
resize();
const initialIndex = indexFromHash();
if (initialIndex !== null) {
  forcedIndex = initialIndex;
  forcedUntil = performance.now() + 4000;
}
render();
