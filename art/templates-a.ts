import { blob, drop, heart } from "./lib/cast";
import { C, ellipse, poly, rect, rotate, spline, type P } from "./lib/hand";
import { arrow, bubble, burst, cloud, flame, glyph, ground, moon, parcel, sheet, star, whoosh, zzz } from "./lib/props";
import { INK, TAG, type Scene } from "./scenes";

export const setA: Scene[] = [
  {
    slug: "this-parcel-please",
    name: "This Parcel, Please",
    w: 1200,
    h: 850,
    tags: ["choice", "favourite", "two options", "prefer", "reject", "parcel"],
    boxes: [
      [66, 490, 226, 186, INK, -12],
      [800, 436, 306, 250, INK],
    ],
    draw(a) {
      a.patch(600, 770, 560, 62, C.paper);
      ground(a, 775);
      parcel(a, 50, 470, 256, 224, { rot: -12, fill: C.paper });
      whoosh(a, 60, 742, 90, 2, 18, 0);
      for (const p of [[34, 560], [28, 600], [40, 640]] as P[]) a.line(p, [p[0] - 26, p[1] + 2], { w: 6 });
      const k = blob(a, "dollop", { x: 618, y: 775, h: 452, turn: 0.55, face: { eyes: "happy", mouth: "laugh" }, left: { to: [352, 540], bend: -34, at: 0.4 } });
      parcel(a, 784, 410, 336, 300, { fill: C.butter, depth: 56 });
      glyph(a, "x", 140, 330, 66, 70, { w: 13, color: C.red });
      // Bow on the good one.
      a.shape(spline([[960, 372], [900, 318], [862, 336], [880, 384]], true), { fill: C.red });
      a.shape(spline([[960, 372], [1024, 312], [1066, 336], [1040, 386]], true), { fill: C.red });
      a.shape(ellipse(962, 372, 20, 18), { fill: C.red, grain: false });
      // Arm draped over the parcel.
      a.curve([k.at(0.34, -0.5), [806, 498], [846, 398]], { w: 9, taper: 0.1 });
      a.shape(ellipse(850, 390, 20, 18), { fill: C.butter, grain: false });
      for (const [x, y, s] of [[790, 250, 22], [860, 190, 30], [730, 170, 18]]) a.shape(heart(x, y, s), { fill: C.red, w: 6, grain: false });
    },
  },
  {
    slug: "kite-day",
    name: "Kite Day: Plan and Result",
    w: 1200,
    h: 860,
    tags: ["plan", "reality", "expectation", "fail", "before after", "kite"],
    boxes: [
      [40, 24, 540, 130, INK],
      [620, 24, 540, 130, INK],
    ],
    draw(a) {
      const L = rect(36, 170, 548, 656, 10);
      const R = rect(616, 170, 548, 656, 10);
      a.crayon(L, C.sky);
      a.paint(poly([[36, 700], [584, 690], [584, 826], [36, 826]], 6), C.white);
      a.crayon(poly([[36, 700], [584, 690], [584, 826], [36, 826]], 6), C.sage);
      a.crayon(R, C.paper);
      a.crayon(poly([[616, 712], [1164, 700], [1164, 826], [616, 826]], 6), C.kraft);
      // Left: everything works.
      a.shape(ellipse(120, 262, 42), { fill: C.butter });
      burst(a, 120, 262, 58, 82, 9, 0, 360, 6);
      cloud(a, 300, 300, 62, 30, C.white, 6);
      const kite: P[] = [[470, 214], [530, 292], [462, 398], [406, 288]];
      a.curve([[212, 580], [300, 520], [380, 470], [462, 398]], { w: 5 });
      a.shape(poly(kite, 4), { fill: C.red });
      a.line(kite[0], kite[2], { w: 5 });
      a.line(kite[1], kite[3], { w: 5 });
      a.curve([[462, 398], [500, 440], [462, 478], [508, 520]], { w: 6 });
      for (const [x, y] of [[492, 436], [474, 484]]) a.shape(poly([[x - 18, y - 10], [x + 18, y + 10], [x + 16, y - 12], [x - 16, y + 12]], 2), { fill: C.butter, w: 5, grain: false });
      blob(a, "nib", { x: 170, y: 765, h: 260, turn: 0.4, face: { eyes: "happy", mouth: "laugh" }, right: { to: [286, 526], bend: 18 }, left: { to: [58, 600], bend: -20 } });
      // Right: string everywhere.
      cloud(a, 780, 258, 110, 46, C.mid);
      for (const [x, y] of [[708, 340], [760, 362], [812, 338], [858, 366]]) a.line([x, y], [x - 12, y + 44], { w: 6 });
      a.line([1004, 720], [1010, 590], { w: 10 });
      const n = blob(a, "nib", { x: 880, y: 780, h: 300, face: { eyes: "tired", mouth: "wobble", brows: "worried", blush: false }, legs: "stand" });
      const kb = rotate(poly([[0, -110], [82, 0], [0, 140], [-82, 0]], 4), 118, [0, 0]).map(([x, y]) => [x + 936, y + 432] as P);
      a.shape(kb, { fill: C.red });
      a.line([846, 452], [1004, 408], { w: 5 });
      a.ink([[911, 400], [941, 432], [921, 456], [960, 478]], { w: 5 });
      const wrap: P[] = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const g = t * Math.PI * 2 * 4.5;
        const v = -0.05 - t * 0.2;
        wrap.push([n.at(0, v)[0] + Math.cos(g) * (150 - t * 14), n.at(0, v)[1] + Math.sin(g) * 14]);
      }
      a.ink(wrap, { w: 5 });
      a.curve([[1020, 735], [1070, 770], [1040, 800], [1110, 806]], { w: 5 });
      a.shape(poly([[1050, 762], [1092, 782], [1090, 758], [1054, 786]], 2), { fill: C.butter, w: 5, grain: false });
      a.ink(L, { closed: true, w: 9 });
      a.ink(R, { closed: true, w: 9 });
    },
  },
  {
    slug: "down-the-stairs",
    name: "Down the Stairs",
    w: 1200,
    h: 1200,
    tags: ["steps", "getting worse", "four stages", "decline", "mood", "stairs"],
    boxes: [
      [48, 392, 262, 260, INK],
      [334, 602, 262, 260, INK],
      [620, 812, 262, 260, INK],
      [902, 1012, 260, 150, INK],
    ],
    draw(a) {
      const tops = [350, 560, 770, 980];
      const xs = [36, 322, 608, 890, 1172];
      const fills = [C.sage, C.butter, C.clay, C.red];
      const out: P[] = [];
      tops.forEach((y, i) => out.push([xs[i], y], [xs[i + 1], y]));
      out.push([1172, 1172], [36, 1172]);
      a.paint(poly(out, 5), C.white);
      tops.forEach((y, i) => a.crayon(rect(xs[i] + 3, y + 4, xs[i + 1] - xs[i] - 4, 22, 4), fills[i], { grain: false, slip: 0 }));
      a.ink(poly(out, 5), { closed: true, w: 9 });
      tops.forEach((y, i) => {
        a.line([xs[i] + 4, y + 26], [xs[i + 1] - 4, y + 27], { w: 5 });
        if (i) a.line([xs[i], y - 210], [xs[i] + 1, 1168], { w: 7 });
      });
      blob(a, "dollop", { x: 178, y: 350, h: 220, face: { eyes: "happy", mouth: "laugh" }, left: { to: [40, 190], bend: 20 }, right: { to: [312, 180], bend: -20 } });
      blob(a, "dollop", { x: 464, y: 560, h: 205, face: { eyes: "open", mouth: "flat", brows: "worried", look: [0.3, 0.6], sweat: 1 } });
      blob(a, "dollop", { x: 748, y: 770, h: 185, squash: 1.16, legs: "none", face: { eyes: "tired", mouth: "frown", brows: "worried" } });
      // The last one is mostly puddle.
      const pud = spline([[900, 978], [912, 948], [962, 930], [986, 880], [1036, 858], [1082, 884], [1100, 926], [1150, 944], [1164, 976], [1030, 986]], true);
      a.shape(pud, { fill: C.butter });
      for (const [x, d] of [[1024, -8], [1036, 0], [1050, 9]]) a.curve([[x, 860], [x + d, 846], [x + d * 2.4, 836]], { w: 6 });
      a.curve([[1000, 908], [1012, 916], [1024, 908]], { w: 7 });
      a.curve([[1048, 906], [1060, 914], [1072, 905]], { w: 7 });
      a.curve([[1012, 948], [1026, 938], [1038, 948], [1052, 938], [1064, 947]], { w: 7 });
      arrow(a, [[640, 90], [830, 130], [960, 270], [1030, 470]], { w: 10, color: C.red, head: 42 });
    },
  },
  {
    slug: "one-big-slice",
    name: "One Big Slice",
    w: 1200,
    h: 900,
    tags: ["pie chart", "chart", "percent", "mostly", "statistics", "honest"],
    boxes: [
      [180, 510, 520, 220, INK],
      [850, 50, 320, 190, INK],
    ],
    draw(a) {
      const c: P = [440, 480];
      const r = 370;
      const wedge = (cx: number, cy: number, from: number, to: number) => [[cx, cy] as P, ...ellipse(cx, cy, r, r, from, to)];
      a.shape(wedge(c[0], c[1], -46, 288), { fill: C.clay, w: 10 });
      a.shape(wedge(c[0] + 34, c[1] - 60, -72, -46), { fill: C.sky, w: 9 });
      arrow(a, [[840, 150], [800, 176], [744, 156]], { w: 8 });
      blob(a, "crumb", { x: 1000, y: 850, h: 230, turn: -0.4, face: { eyes: "wide", mouth: "oh", look: [-0.7, -0.8] }, left: { to: [850, 560], bend: 26, hand: "point" }, right: { to: [1140, 740], bend: -16 } });
      ground(a, 852, 850, 1165);
    },
  },
  {
    slug: "off-the-page",
    name: "Off the Page",
    w: 1200,
    h: 900,
    tags: ["line chart", "graph", "growth", "increase", "prices", "stress"],
    boxes: [
      [170, 170, 520, 170, INK],
      [170, 800, 720, 84, { ...TAG, maxSize: 36 }],
    ],
    draw(a) {
      a.shape(rect(60, 120, 920, 660, 8), { fill: C.white });
      for (let i = 1; i < 5; i++) a.line([152, 130 + i * 122], [960, 128 + i * 122], { w: 4, color: "#c9c9c9" });
      a.ink([[140, 160], [142, 736], [950, 738]], { w: 10, taper: 0.1 });
      a.ink([[118, 190], [140, 158], [164, 190]], { w: 9 });
      a.ink([[920, 714], [952, 738], [922, 762]], { w: 9 });
      const line: P[] = [[150, 700], [280, 676], [380, 690], [500, 640], [590, 650], [690, 560], [748, 578], [812, 400], [860, 300], [905, 150], [946, -40]];
      a.ink(line, { w: 22, color: C.red, wob: 0.8 });
      for (const [x, y] of [[280, 676], [500, 640], [690, 560]]) a.shape(ellipse(x, y, 13), { fill: C.white, w: 7 });
      // Paper tears where the line leaves.
      a.ink([[868, 122], [884, 96], [896, 118], [908, 84], [930, 116], [944, 92], [958, 122]], { w: 8 });
      burst(a, 925, 118, 66, 104, 4, 10, 80, 7);
      const n = blob(a, "nib", { x: 1010, y: 520, h: 240, legs: "dangle", rot: 14, face: { eyes: "wide", mouth: "yell", brows: "worried", look: [0, 0.8], sweat: 1 }, right: { to: [1140, 330], bend: 20 } });
      a.curve([n.at(-0.4, -0.4), [880, 340], [866, 286]], { w: 9, taper: 0.1 });
      a.shape(ellipse(866, 282, 16), { fill: C.sage, w: 7, grain: false });
      whoosh(a, 1030, 640, 90, 3, 26, 80);
    },
  },
  {
    slug: "squeezed-in-the-middle",
    name: "Squeezed in the Middle",
    w: 1200,
    h: 800,
    tags: ["overlap", "circles", "venn", "in common", "both", "comparison"],
    boxes: [
      [104, 270, 320, 250, INK],
      [776, 270, 320, 250, INK],
      [520, 212, 160, 156, { ...TAG, maxSize: 34 }],
    ],
    draw(a) {
      const r = 345;
      const [x1, x2, y] = [410, 790, 400];
      const c1 = ellipse(x1, y, r);
      const c2 = ellipse(x2, y, r);
      a.crayon(c1, C.sky);
      a.crayon(c2, C.clay);
      const half = Math.sqrt(r * r - 190 * 190);
      const g = (Math.asin(half / r) * 180) / Math.PI;
      const lens = [...ellipse(x1, y, r, r, -g, g), ...ellipse(x2, y, r, r, 180 - g, 180 + g)];
      a.paint(lens, C.white, { wob: 0 });
      a.crayon(lens, C.butter);
      a.ink(c1, { closed: true, w: 10 });
      a.ink(c2, { closed: true, w: 10 });
      blob(a, "crumb", { x: 600, y: 640, h: 170, squash: 0.92, face: { eyes: "wide", mouth: "grit", brows: "worried", sweat: 1 }, left: { to: [470, 500], bend: 12 }, right: { to: [730, 500], bend: -12 } });
      burst(a, 452, 500, 22, 48, 3, 150, 210, 6);
      burst(a, 748, 500, 22, 48, 3, -30, 30, 6);
    },
  },
  {
    slug: "nine-moods",
    name: "Nine Moods",
    w: 1200,
    h: 1200,
    tags: ["grid", "mood", "which one are you", "today", "feelings", "3x3"],
    boxes: Array.from({ length: 9 }, (_, i) => [40 + (i % 3) * 380 + 14, 40 + Math.floor(i / 3) * 380 + 268, 332, 78, { ...TAG, maxSize: 28 }] as Scene["boxes"][number]),
    draw(a) {
      const tint = [C.paper, C.white, C.paper, C.white, C.paper, C.white, C.paper, C.white, C.paper];
      for (let i = 0; i < 9; i++) {
        const x = 40 + (i % 3) * 380;
        const y = 40 + Math.floor(i / 3) * 380;
        a.shape(rect(x, y, 360, 360, 14), { fill: tint[i] });
      }
      const at = (i: number): P => [220 + (i % 3) * 380, 40 + Math.floor(i / 3) * 380 + 258];
      const p = (i: number) => ({ x: at(i)[0], y: at(i)[1] });
      blob(a, "dollop", { ...p(0), h: 180, legs: "stand", face: { eyes: "happy", mouth: "laugh" }, left: { to: [98, 150], bend: 18 }, right: { to: [342, 150], bend: -18 } });
      blob(a, "lump", { ...p(1), h: 168, face: { eyes: "half", mouth: "flat", brows: "flat" } });
      blob(a, "nib", { ...p(2), h: 188, face: { eyes: "dizzy", mouth: "wobble" } });
      a.shape(star(886, 110, 20), { fill: C.butter, w: 6, grain: false });
      a.shape(star(1080, 140, 15), { fill: C.butter, w: 6, grain: false });
      blob(a, "twill", { ...p(3), h: 206, face: { eyes: "wide", mouth: "grin", brows: "angry" }, left: { to: [112, 590], bend: 14 }, right: { to: [326, 590], bend: -14 } });
      blob(a, "crumb", { ...p(4), h: 170, face: { eyes: "open", mouth: "frown", brows: "worried", tears: true } });
      blob(a, "dollop", { ...p(5), h: 182, legs: "none", face: { eyes: "sleep", mouth: "oh", brows: "none" } });
      zzz(a, 1062, 540, 28);
      blob(a, "lump", { ...p(6), h: 160, face: { eyes: "squint", mouth: "yell", brows: "angry", blush: false }, color: C.red });
      cloud(a, 116, 868, 38, 24, C.white, 6);
      cloud(a, 330, 868, 38, 24, C.white, 6);
      blob(a, "nib", { ...p(7), h: 188, turn: 0.3, face: { eyes: "wink", mouth: "tongue", brows: "raised" } });
      blob(a, "twill", { ...p(8), h: 206, face: { eyes: "hearts", mouth: "smile" } });
      for (const [x, y, s] of [[886, 900, 17], [1078, 870, 22], [1092, 970, 14]]) a.shape(heart(x, y, s), { fill: C.red, w: 5, grain: false });
    },
  },
  {
    slug: "sleepy-list",
    name: "The Sleepy List",
    w: 900,
    h: 1200,
    tags: ["to-do", "list", "tasks", "procrastination", "tired", "plans"],
    boxes: [
      [170, 130, 580, 96, INK],
      ...[0, 1, 2, 3].map((i) => [250, 268 + i * 132, 520, 96, { ...INK, align: "left", maxSize: 40 }] as Scene["boxes"][number]),
    ],
    draw(a) {
      a.crayon(rect(96, 84, 736, 1010, 10), C.grey, { slip: 0 });
      a.shape(rect(76, 64, 736, 1010, 10), { fill: C.white, w: 9 });
      // Spiral binding.
      for (let i = 0; i < 9; i++) {
        const x = 128 + i * 79;
        a.paint(ellipse(x, 98, 10), C.ink);
        a.curve([[x, 96], [x - 18, 60], [x - 4, 28], [x + 14, 50], [x + 4, 74]], { w: 7 });
      }
      a.line([150, 236], [750, 233], { w: 7, color: C.red });
      a.line([160, 246], [690, 246], { w: 5, color: C.red });
      for (let i = 0; i < 4; i++) {
        const y = 284 + i * 132;
        a.ink(rect(140, y, 68, 64, 5), { closed: true, w: 8 });
        a.line([250, y + 88], [770, y + 86], { w: 4, color: "#c9c9c9" });
      }
      glyph(a, "v", 142, 254, 92, 84, { w: 13, color: C.red });
      // Someone gave up after the first tick.
      a.patch(470, 1112, 400, 48, C.paper);
      blob(a, "lump", { x: 500, y: 1120, h: 262, squash: 1.1, legs: "none", nod: 0.06, face: { eyes: "sleep", mouth: "oh" }, left: { to: [196, 1098], bend: -24, at: 0.2 } });
      a.shape(spline([[596, 1026], [606, 1006], [622, 1026], [610, 1046]], true), { fill: C.sky, w: 5, grain: false });
      zzz(a, 700, 860, 46);
      const pen = rotate(poly([[60, 1120], [210, 1120], [240, 1134], [210, 1148], [60, 1148]], 3), -8, [150, 1134]);
      a.shape(pen, { fill: C.red });
      a.line([88, 1130], [84, 1158], { w: 6 });
    },
  },
  {
    slug: "laundry-lecture",
    name: "The Laundry Lecture",
    w: 1200,
    h: 820,
    tags: ["talk", "lesson", "explain", "presentation", "opinion", "board"],
    boxes: [[484, 150, 600, 340, INK]],
    draw(a) {
      a.patch(600, 745, 570, 56, C.sage);
      ground(a, 742, 40, 1160, { tufts: true });
      // Posts and the sagging line.
      a.line([360, 742], [366, 60], { w: 16, taper: 0.1 });
      a.line([1156, 742], [1150, 56], { w: 16, taper: 0.1 });
      a.curve([[320, 74], [366, 78], [760, 112], [1150, 74], [1190, 70]], { w: 7 });
      const cloth = spline([[412, 92], [600, 112], [780, 118], [960, 110], [1108, 88], [1116, 260], [1106, 430], [1122, 540], [1000, 526], [880, 546], [740, 528], [600, 550], [500, 530], [404, 546], [416, 380], [406, 230]], true);
      a.shape(cloth, { fill: C.white, w: 9 });
      a.curve([[1080, 470], [1084, 500], [1078, 526]], { w: 5, color: C.mid });
      a.curve([[446, 474], [440, 500], [446, 528]], { w: 5, color: C.mid });
      for (const [x, y] of [[440, 92], [660, 112], [880, 112], [1082, 88]]) a.shape(rect(x - 9, y - 26, 18, 56, 5), { fill: C.kraft, w: 6, grain: false });
      // The speaker, on a pile of books.
      const books: [number, number, number, string][] = [[52, 700, 250, C.red], [74, 660, 214, C.sky], [60, 620, 226, C.butter]];
      for (const [x, y, w, f] of books) {
        a.shape(rect(x, y, w, 40, 7), { fill: f });
        a.line([x + 26, y + 5], [x + 26, y + 36], { w: 5 });
      }
      blob(a, "twill", { x: 178, y: 620, h: 420, turn: 0.4, face: { eyes: "open", mouth: "laugh", brows: "raised", look: [0.5, 0] }, left: { to: [44, 470], bend: 34 }, right: { to: [330, 372], bend: 20 } });
      a.line([318, 380], [476, 300], { w: 8, taper: 0.5 });
      // Listeners.
      blob(a, "crumb", { x: 760, y: 748, h: 118, flip: true, turn: 0.4, face: { eyes: "open", mouth: "oh", look: [-0.7, -0.8] } });
      blob(a, "crumb", { x: 930, y: 752, h: 104, flip: true, turn: 0.4, face: { eyes: "half", mouth: "flat", look: [-0.7, -0.4] } });
    },
  },
  {
    slug: "loud-and-calm",
    name: "Loud and Calm",
    w: 1200,
    h: 900,
    tags: ["argument", "shouting", "reply", "unbothered", "debate", "two sides"],
    boxes: [
      [104, 78, 436, 196, INK],
      [745, 120, 370, 150, INK],
    ],
    draw(a) {
      a.patch(600, 832, 560, 48, C.paper);
      ground(a, 830);
      // Spiky shout.
      const spikes: P[] = [];
      const n = 17;
      for (let i = 0; i < n * 2; i++) {
        const g = (i / (n * 2)) * Math.PI * 2;
        const k = i % 2 ? 0.86 : 1.06 + a.rand(-0.03, 0.06);
        spikes.push([322 + Math.sign(Math.cos(g)) * Math.pow(Math.abs(Math.cos(g)), 0.72) * 296 * k, 176 + Math.sign(Math.sin(g)) * Math.pow(Math.abs(Math.sin(g)), 0.72) * 158 * k]);
      }
      a.shape(poly(spikes, 5), { fill: C.white, w: 9 });
      blob(a, "lump", { x: 252, y: 830, h: 290, squash: 0.92, turn: 0.4, face: { eyes: "squint", mouth: "yell", brows: "angry" } });
      // Megaphone.
      const horn = poly([[404, 610], [560, 520], [580, 760], [408, 684]], 8);
      a.shape(horn, { fill: C.red });
      a.shape(ellipse(570, 640, 26, 122), { fill: C.paper });
      a.shape(rect(372, 612, 40, 72, 8), { fill: C.white });
      a.curve([[330, 740], [400, 760], [444, 706]], { w: 9, taper: 0.1 });
      a.shape(ellipse(448, 700, 17), { fill: C.clay, w: 7, grain: false });
      for (const [x, s] of [[616, 0.6], [644, 0.8], [670, 1]] as const) a.ink(ellipse(x - 70 * s, 640, 76 * s, 116 * s, -36, 36), { w: 8, color: C.red });
      // Umbrella held like a shield.
      const tw = blob(a, "twill", { x: 1030, y: 830, h: 390, turn: 0.1, face: { eyes: "sleep", mouth: "smirk" }, right: { to: [1152, 690], bend: -16 } });
      const u = (p: P[]) => rotate(p, -78, [812, 650]);
      a.ink([[806, 648], [990, 690], [1004, 668]], { w: 10, taper: 0.1 });
      const canopy = [...ellipse(812, 650, 158, 112, 180, 360), ...spline([[970, 650], [944, 628], [917, 650], [891, 628], [865, 650], [838, 628], [812, 650], [786, 628], [759, 650], [733, 628], [707, 650], [680, 628], [654, 650]])];
      a.shape(u(canopy), { fill: C.butter });
      a.curve(u([[812, 538], [776, 582], [759, 648]]), { w: 6 });
      a.curve(u([[812, 538], [848, 582], [865, 648]]), { w: 6 });
      a.ink(u([[812, 538], [812, 510]]), { w: 9 });
      a.curve([tw.at(-0.24, -0.36), [928, 730], [948, 684]], { w: 9, taper: 0.1 });
      a.shape(ellipse(950, 680, 18), { fill: C.sky, w: 7, grain: false });
      bubble(a, 722, 96, 416, 200, [1040, 382], { tail: 60 });
    },
  },
  {
    slug: "paperwork-picnic",
    name: "Paperwork Picnic",
    w: 1200,
    h: 900,
    tags: ["fire", "deadline", "ignore", "calm", "burnout", "work"],
    boxes: [
      [60, 36, 1080, 150],
      [60, 772, 1080, 110],
    ],
    draw(a) {
      a.bg(C.night);
      a.hatch(rect(0, 0, 1200, 900, 0), { angle: -20, gap: 34, w: 7, color: C.white, opacity: 0.05 });
      for (let i = 0; i < 22; i++) {
        const [x, y] = [a.rand(30, 1170), a.rand(24, 420)];
        a.paint(star(x, y, a.rand(5, 10), 0.4, 4), C.butter, { wob: 0.1, opacity: 0.85 });
      }
      a.crayon(spline([[0, 742], [300, 716], [700, 730], [1200, 706], [1230, 930], [-30, 930]], true), "#3d4257", { slip: 0, dark: true });
      a.patch(770, 736, 330, 54, C.butter);
      // Burning paperwork.
      const papers: [number, number, number][] = [[610, 600, -16], [760, 628, 12], [850, 604, -7], [680, 640, 6], [905, 640, 22]];
      for (const [x, y, r] of papers) sheet(a, x, y, 130, 104, { rot: r, lines: 3, fold: 0 });
      flame(a, 680, 632, 230);
      flame(a, 890, 640, 250);
      flame(a, 785, 650, 330);
      for (const [x, y, r] of [[700, 652, -9], [820, 662, 8]] as const) sheet(a, x, y, 130, 90, { rot: r, lines: 3, fold: 0 });
      for (const [x, y, r] of [[1010, 330, 24], [600, 300, -30]] as const) {
        sheet(a, x, y, 60, 70, { rot: r, lines: 2, fold: 0 });
      }
      for (const [x, y] of [[960, 280], [700, 250], [850, 236], [640, 400], [1040, 470]]) a.paint(ellipse(x, y, 6), C.red);
      // Marshmallow time.
      a.shape(rect(196, 670, 220, 84, 18), { fill: C.kraft });
      a.shape(ellipse(414, 712, 22, 42), { fill: C.paper });
      a.ink(ellipse(414, 712, 9, 20), { closed: true, w: 5 });
      blob(a, "dollop", { x: 300, y: 678, h: 330, legs: "sit", turn: 0.4, face: { eyes: "happy", mouth: "smile" }, right: { to: [500, 560], bend: 20 }, left: { to: [150, 600], bend: -26 } });
      a.line([478, 580], [700, 448], { w: 8, color: C.kraft });
      a.shape(rotate(rect(684, 410, 56, 48, 14), -30, [712, 434]), { fill: C.white, w: 7 });
    },
  },
  {
    slug: "dish-tower",
    name: "The Dish Tower",
    w: 900,
    h: 1200,
    tags: ["huge task", "overwhelmed", "chores", "too much", "tiny", "monday"],
    boxes: [
      [352, 806, 400, 200, INK],
      [30, 610, 250, 190, TAG],
    ],
    draw(a) {
      a.patch(480, 1118, 410, 46, C.paper);
      ground(a, 1112, 30, 870);
      const plate = (x: number, y: number, w: number, f: string = C.white) => {
        a.shape(spline([[x - w / 2, y - 14], [x, y - 20], [x + w / 2, y - 14], [x + w * 0.34, y + 14], [x, y + 18], [x - w * 0.34, y + 14]], true), { fill: f, w: 7 });
      };
      // Pot at the bottom holds the label.
      plate(550, 1092, 470);
      plate(556, 1060, 430, C.sky);
      a.curve([[318, 860], [262, 850], [262, 930], [322, 936]], { w: 14 });
      a.curve([[782, 852], [840, 850], [838, 930], [780, 934]], { w: 14 });
      a.shape(poly([[312, 770], [790, 764], [774, 1040], [330, 1044]], 26), { fill: C.white, w: 10 });
      a.shape(rect(296, 744, 510, 40, 14), { fill: C.grey });
      // Everything else.
      plate(540, 726, 400, C.butter);
      plate(562, 698, 380);
      plate(536, 670, 350);
      a.shape(spline([[404, 566], [560, 552], [690, 560], [650, 634], [590, 654], [500, 654], [440, 632]], true), { fill: C.clay });
      a.line([420, 590], [676, 584], { w: 6 });
      plate(566, 540, 320);
      plate(540, 514, 300, C.sage);
      a.shape(poly([[470, 380], [610, 372], [600, 490], [486, 496]], 16), { fill: C.red });
      a.curve([[608, 398], [668, 396], [660, 468], [602, 466]], { w: 11 });
      plate(530, 364, 260);
      plate(552, 340, 240, C.sky);
      a.shape(poly([[476, 236], [560, 226], [584, 318], [500, 326]], 12), { fill: C.white });
      plate(520, 212, 200, C.kraft);
      a.shape(rotate(poly([[500, 84], [580, 84], [568, 184], [512, 184]], 10), 13, [540, 140]), { fill: C.butter });
      // Leaning cutlery, drips and flies.
      a.line([610, 340], [716, 236], { w: 8 });
      a.shape(rotate(ellipse(732, 218, 17, 28), 45, [732, 218]), { fill: C.grey, w: 7 });
      a.shape(drop(700, 616, 12), { fill: C.sage, w: 5, grain: false });
      a.shape(drop(392, 760, 13), { fill: C.sage, w: 5, grain: false });
      for (const [x, y] of [[400, 160], [660, 130], [420, 440]]) {
        a.paint(ellipse(x, y, 6), C.ink);
        a.curve([[x - 5, y - 5], [x - 18, y - 18], [x - 3, y - 14]], { w: 4 });
        a.curve([[x + 5, y - 5], [x + 18, y - 18], [x + 4, y - 14]], { w: 4 });
      }
      whoosh(a, 700, 420, 60, 3, 30, 14);
      whoosh(a, 330, 330, 60, 3, 30, -14);
      // Very small, one sponge.
      blob(a, "crumb", { x: 140, y: 1112, h: 128, turn: 0.4, face: { eyes: "wide", mouth: "wobble", look: [0.6, -1], sweat: 1 }, right: { to: [244, 1000], bend: 10 } });
      a.shape(rect(226, 958, 58, 38, 8), { fill: C.butter, w: 6 });
      a.line([228, 984], [282, 983], { w: 5 });
    },
  },
  {
    slug: "do-not-open",
    name: "Do Not Open",
    w: 900,
    h: 1200,
    tags: ["door", "hide", "secret", "avoid", "problems", "behind"],
    boxes: [
      [262, 250, 376, 240, INK],
      [40, 1066, 820, 110, INK],
    ],
    draw(a) {
      const wall = rect(-20, -20, 940, 1040, 0);
      a.crayon(wall, C.sky, { slip: 0 });
      a.paint(rect(-20, 1010, 940, 220, 0), C.white);
      a.line([0, 1010], [900, 1008], { w: 9, taper: 0 });
      a.shape(poly([[150, 1010], [146, 60], [752, 56], [752, 1010]], 6), { fill: C.kraft, w: 10 });
      a.paint(poly([[200, 1008], [196, 112], [704, 110], [704, 1008]], 4), C.ink);
      // Watchers in the gap.
      for (const [x, y, r] of [[262, 146, 13], [306, 150, 11], [420, 140, 10], [456, 144, 12], [566, 150, 14], [612, 146, 11]]) {
        a.paint(ellipse(x, y, r, r * 1.15), C.white);
        a.paint(ellipse(x + 3, y + 5, r * 0.42), C.ink);
      }
      // Bulging door.
      const door = spline([[214, 196], [330, 176], [450, 172], [580, 178], [688, 200], [706, 420], [716, 620], [704, 840], [692, 1004], [450, 1012], [212, 1004], [196, 820], [186, 600], [198, 400]], true);
      a.shape(door, { fill: C.white, w: 10 });
      a.ink(spline([[252, 240], [450, 226], [646, 242], [656, 370], [650, 506], [450, 516], [252, 508], [242, 370]], true), { closed: true, w: 6 });
      a.ink(spline([[252, 560], [450, 566], [652, 560], [656, 760], [642, 960], [450, 966], [256, 960], [244, 760]], true), { closed: true, w: 6 });
      a.shape(ellipse(664, 548, 17), { fill: C.mid });
      // Things leaking out.
      a.shape(spline([[190, 1010], [120, 1000], [66, 1024], [100, 1044], [230, 1040], [262, 1012]], true), { fill: C.sage });
      a.shape(spline([[700, 1008], [776, 1000], [826, 1022], [780, 1042], [690, 1036]], true), { fill: C.sage });
      for (const [x, y, d] of [[120, 330, 180], [120, 520, 180], [780, 330, 0], [780, 520, 0]]) burst(a, x, y, 6, 52, 3, d - 34, d + 34, 7, C.red);
      blob(a, "dollop", { x: 450, y: 1040, h: 390, face: { eyes: "wide", mouth: "grit", brows: "worried", sweat: 2, look: [0.8, 0] }, left: { to: [196, 760], bend: 14, at: 0.5 }, right: { to: [706, 764], bend: -14, at: 0.5 } });
    },
  },
  {
    slug: "tiny-champion",
    name: "Tiny Champion",
    w: 1200,
    h: 900,
    tags: ["podium", "ranking", "winner", "top three", "first place", "competition"],
    boxes: [
      [452, 534, 296, 306, INK],
      [126, 646, 292, 196, INK],
      [782, 696, 290, 146, INK],
    ],
    draw(a) {
      a.patch(600, 862, 560, 30, C.paper);
      const bits = [C.red, C.sky, C.butter, C.sage];
      for (let i = 0; i < 60; i++) {
        const [x, y] = [a.rand(50, 1150), a.rand(30, 250)];
        if (y > 90 && x > 90 && x < 1100) continue;
        a.shape(rotate(rect(x, y, 22, 13, 3), a.rand(0, 180), [x, y]), { fill: bits[i % 4], w: 4, grain: false });
      }
      const block = (x: number, y: number, w: number, f: string, n: string) => {
        a.shape(rect(x, y, w, 860 - y, 6), { fill: C.white, w: 10 });
        a.crayon(rect(x + 5, y + 5, w - 10, 62, 3), f, { slip: 0 });
        a.line([x + 4, y + 70], [x + w - 4, y + 69], { w: 6 });
        glyph(a, n, x + w / 2 - 17, y + 12, 34, 46, { w: 9 });
      };
      blob(a, "lump", { x: 262, y: 562, h: 240, squash: 0.9, turn: 0.4, face: { eyes: "half", mouth: "frown", brows: "angry", look: [0.9, -0.5] } });
      blob(a, "twill", { x: 940, y: 612, h: 380, turn: -0.4, face: { eyes: "wide", mouth: "oh", brows: "raised", look: [-0.9, -0.3] }, right: { to: [1090, 500], bend: -20 } });
      block(108, 562, 330, C.sky, "2");
      block(762, 612, 330, C.clay, "3");
      block(432, 450, 336, C.butter, "1");
      // The cup is bigger than the champion.
      a.shape(rect(632, 412, 96, 36, 6), { fill: C.kraft });
      a.shape(poly([[668, 340], [692, 340], [700, 414], [660, 414]], 3), { fill: C.butter });
      a.curve([[604, 190], [546, 196], [566, 290], [634, 306]], { w: 12 });
      a.curve([[756, 188], [816, 196], [792, 290], [726, 306]], { w: 12 });
      a.shape(spline([[596, 160], [680, 168], [766, 158], [752, 268], [716, 330], [680, 346], [642, 330], [610, 270]], true), { fill: C.butter, w: 9 });
      a.shape(star(680, 238, 36), { fill: C.white, w: 6, grain: false });
      blob(a, "crumb", { x: 520, y: 450, h: 124, turn: 0.2, face: { eyes: "happy", mouth: "laugh" }, left: { to: [446, 290], bend: 12 }, right: { to: [622, 380], bend: 10 } });
    },
  },
  {
    slug: "three-am-fridge",
    name: "3 A.M. Fridge",
    w: 1200,
    h: 900,
    tags: ["night", "3 am", "tired", "snack", "cannot sleep", "thinking"],
    boxes: [
      [36, 40, 640, 190],
      [36, 786, 900, 100],
    ],
    draw(a) {
      a.bg(C.night);
      a.hatch(rect(0, 0, 1200, 900, 0), { angle: -30, gap: 34, w: 7, color: C.white, opacity: 0.05 });
      a.crayon(poly([[0, 720], [1200, 720], [1200, 900], [0, 900]], 0), "#3d4257", { slip: 0, dark: true });
      a.line([0, 720], [1200, 718], { w: 8, taper: 0 });
      // Light spills out of the fridge.
      a.paint(poly([[720, 210], [720, 760], [980, 770], [470, 812], [130, 760], [330, 500]], 30), C.butter, { opacity: 0.3 });
      a.paint(poly([[720, 270], [720, 760], [560, 790], [270, 748], [450, 520]], 30), C.butter, { opacity: 0.45 });
      // Fridge, door swung open to the right.
      a.shape(rect(700, 54, 300, 716, 30), { fill: C.white, w: 10 });
      a.line([704, 214], [996, 212], { w: 8, taper: 0.1 });
      a.line([736, 96], [735, 172], { w: 12 });
      a.shape(rect(726, 238, 248, 506, 12), { fill: "#fdf3cf", w: 7, grain: false });
      for (const y of [396, 540]) a.shape(rect(728, y, 244, 13, 4), { fill: C.white, w: 5, grain: false });
      a.shape(rect(740, 634, 220, 96, 10), { fill: C.sky, w: 6 });
      a.line([820, 654], [880, 654], { w: 7 });
      const door = poly([[998, 222], [1168, 170], [1172, 842], [998, 762]], 14);
      a.shape(door, { fill: C.white, w: 10 });
      a.line([1144, 420], [1145, 540], { w: 12 });
      for (const y of [400, 560, 700]) {
        const k = (y - 490) * 0.1;
        a.shape(poly([[1012, y], [1118, y + k], [1118, y + 40 + k], [1012, y + 40]], 5), { fill: C.grey, w: 6, grain: false });
      }
      a.shape(poly([[1030, 340], [1062, 338], [1062, 400], [1030, 398]], 6), { fill: C.red, w: 6, grain: false });
      a.shape(poly([[1078, 510], [1104, 510], [1104, 562], [1078, 560]], 6), { fill: C.sage, w: 6, grain: false });
      // One lonely jar and a very old lettuce.
      a.shape(rect(772, 466, 58, 72, 12), { fill: C.clay, w: 7 });
      a.shape(rect(768, 450, 66, 18, 5), { fill: C.red, w: 6, grain: false });
      a.shape(spline([[872, 394], [860, 352], [888, 322], [922, 330], [944, 358], [932, 396]], true), { fill: C.sage, w: 7 });
      a.curve([[900, 394], [896, 366], [904, 340]], { w: 5 });
      // Window with moon.
      a.shape(rect(60, 262, 170, 190, 8), { fill: "#5d6480", w: 9 });
      a.shape(moon(142, 340, 44), { fill: C.butter, w: 6, grain: false });
      a.line([145, 266], [144, 448], { w: 5, opacity: 0.35 });
      // Wall clock at three.
      a.shape(ellipse(610, 330, 58), { fill: C.white, w: 9 });
      a.line([610, 330], [609, 288], { w: 8 });
      a.line([610, 330], [642, 331], { w: 8 });
      a.paint(ellipse(610, 330, 7), C.red);
      // Blanket blob.
      const x = 440;
      const d = blob(a, "dollop", { x, y: 770, h: 330, turn: 0.55, face: { eyes: "tired", mouth: "slant", look: [0.8, 0], blush: false } });
      const wrap = spline([d.at(-0.2, -0.98), d.at(-0.42, -0.72), d.at(-0.56, -0.35), d.at(-0.62, -0.02), d.at(-0.3, 0.05), d.at(0.1, 0.03), d.at(0.56, 0.05), d.at(0.6, -0.12), d.at(0.4, -0.26), d.at(0.05, -0.3), d.at(-0.2, -0.42), d.at(-0.3, -0.64), d.at(-0.18, -0.86)], true);
      a.shape(wrap, { fill: C.red });
      for (const [u, v] of [[-0.44, -0.4], [-0.42, -0.14], [-0.14, -0.14], [0.16, -0.1], [0.42, -0.08]]) a.shape(ellipse(...d.at(u, v), 13), { fill: C.white, w: 5, grain: false });
      a.shape(ellipse(...d.at(0.12, -0.27), 18), { fill: C.butter, w: 7, grain: false });
    },
  },
  {
    slug: "who-is-behind-the-curtain",
    name: "Suspicious Curtain",
    w: 1200,
    h: 900,
    tags: ["suspicious", "peeking", "hiding", "watching", "curtain", "nosy"],
    boxes: [
      [600, 250, 500, 330],
      [36, 40, 340, 190, INK],
    ],
    draw(a) {
      a.patch(600, 838, 560, 42, C.paper);
      ground(a, 836);
      a.line([420, 74], [1176, 66], { w: 16, taper: 0 });
      a.shape(ellipse(412, 74, 22), { fill: C.butter });
      blob(a, "nib", { x: 470, y: 836, h: 480, flip: true, turn: 0.75, face: { eyes: "half", mouth: "slant", brows: "raised", look: [-0.8, 0.2] } });
      const top: P[] = [];
      for (let i = 0; i <= 10; i++) top.push([478 + i * 66, 96 + (i % 2 ? 14 : 0)]);
      const hem: P[] = [];
      for (let i = 10; i >= 0; i--) hem.push([466 + i * 69, 786 + (i % 2 ? 20 : 0)]);
      const left: P[] = [[478, 780], [492, 600], [500, 470], [486, 300], [474, 160]];
      const cur = [...spline(top), ...spline(hem), ...spline(left)];
      a.shape(cur, { fill: C.red, w: 10 });
      for (let i = 1; i < 10; i++) {
        const x = 478 + i * 67;
        a.curve([[x, 118], [x + a.rand(-8, 8), 210]], { w: 6 });
        a.curve([[x + 2, a.rand(610, 660)], [x + a.rand(-8, 8), 720], [x, 778]], { w: 6 });
      }
      for (let i = 0; i <= 10; i++) a.ink(ellipse(478 + i * 66, 82, 11, 19), { closed: true, w: 6 });
      // Fingers over the edge.
      for (const y of [640, 672, 704]) a.shape(rotate(ellipse(504, y, 30, 15), -6, [504, y]), { fill: C.sage, w: 7, grain: false });
      whoosh(a, 250, 520, 60, 3, 34, 0);
    },
  },
];
