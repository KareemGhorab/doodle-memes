/**
 * Draws every sticker to public/stickers/<id>.svg and lists them in
 * src/data/stickers.json.
 *   tsx art/stickers.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cloudPts, drop, heart } from "./lib/cast";
import { Art, C, ellipse, poly, rect, spline, type P } from "./lib/hand";
import { bubble, cloud, flame, star, thought, zzz } from "./lib/props";

interface Def {
  id: string;
  name: string;
  tags: string[];
  draw: (a: Art) => void;
}

const eyeball = (a: Art, x: number, y: number, rx: number, ry: number, px: number, py: number, pr: number) => {
  a.shape(ellipse(x, y, rx, ry), { fill: C.white, w: 9 });
  a.paint(ellipse(x + px, y + py, pr, pr * 1.06), C.ink, { wob: 0.3 });
  a.paint(ellipse(x + px - pr * 0.32, y + py - pr * 0.36, pr * 0.26), C.white, { wob: 0.1 });
};

const defs: Def[] = [
  {
    id: "round-shades",
    name: "Round shades",
    tags: ["glasses", "sunglasses", "cool", "face"],
    draw(a) {
      a.curve([[24, 62], [8, 50], [2, 58]], { w: 10 });
      a.curve([[276, 60], [292, 48], [298, 56]], { w: 10 });
      a.curve([[128, 66], [150, 50], [172, 66]], { w: 11 });
      for (const x of [76, 224]) {
        a.shape(ellipse(x, 76, 56, 54), { fill: C.ink, w: 10 });
        a.ink([[x - 30, 78], [x - 6, 46]], { w: 9, color: C.white, opacity: 0.85 });
        a.ink([[x - 12, 86], [x + 4, 64]], { w: 6, color: C.white, opacity: 0.85 });
      }
    },
  },
  {
    id: "party-hat",
    name: "Party hat",
    tags: ["hat", "birthday", "celebrate", "head"],
    draw(a) {
      const cone = poly([[110, 40], [206, 262], [10, 266]], 8);
      a.shape(cone, { fill: C.butter, w: 9 });
      a.curve([[84, 112], [112, 122], [142, 108]], { w: 13, color: C.red });
      a.curve([[58, 172], [108, 188], [168, 168]], { w: 13, color: C.red });
      a.curve([[32, 230], [106, 246], [192, 226]], { w: 13, color: C.red });
      a.ink(cone, { closed: true, w: 9 });
      a.shape(cloudPts(110, 34, 34, 30), { fill: C.sky, w: 8 });
    },
  },
  {
    id: "crown",
    name: "Crown",
    tags: ["king", "queen", "winner", "hat", "head"],
    draw(a) {
      a.shape(poly([[14, 60], [78, 118], [148, 20], [220, 116], [286, 56], [262, 214], [40, 218]], 7), { fill: C.butter, w: 10 });
      a.curve([[46, 180], [150, 188], [258, 176]], { w: 7 });
      for (const [x, y] of [[14, 48], [148, 14], [288, 44]]) a.shape(ellipse(x, y, 14), { fill: C.red, w: 7, grain: false });
      a.shape(poly([[150, 116], [170, 140], [150, 164], [130, 140]], 3), { fill: C.red, w: 6, grain: false });
      for (const x of [84, 218]) a.shape(ellipse(x, 148, 10), { fill: C.sky, w: 6, grain: false });
    },
  },
  {
    id: "top-hat",
    name: "Top hat",
    tags: ["fancy", "hat", "gentleman", "head"],
    draw(a) {
      a.shape(poly([[72, 14], [232, 10], [218, 186], [86, 188]], 12), { fill: "#5a5a5a", w: 9 });
      a.shape(poly([[84, 142], [222, 140], [218, 182], [86, 184]], 3), { fill: C.red, w: 7 });
      a.shape(spline([[8, 176], [40, 190], [150, 196], [262, 188], [294, 172], [286, 204], [220, 226], [150, 230], [78, 226], [18, 208]], true), { fill: "#5a5a5a", w: 9 });
      a.ink([[104, 40], [108, 112]], { w: 9, color: C.white, opacity: 0.6 });
    },
  },
  {
    id: "beanie",
    name: "Beanie",
    tags: ["hat", "winter", "cosy", "head"],
    draw(a) {
      a.shape(spline([[30, 186], [40, 110], [90, 58], [150, 46], [212, 60], [260, 112], [270, 186], [150, 196]], true), { fill: C.sage, w: 9 });
      for (const x of [92, 150, 208]) a.curve([[x, 72 - (x === 150 ? 14 : 0)], [x + (x - 150) * 0.24, 130], [x + (x - 150) * 0.3, 178]], { w: 6 });
      a.shape(poly([[16, 172], [284, 168], [280, 230], [22, 234]], 18), { fill: C.white, w: 9 });
      for (let i = 0; i < 9; i++) a.line([40 + i * 28, 184], [41 + i * 28, 220], { w: 6 });
      a.shape(cloudPts(150, 34, 34, 28), { fill: C.red, w: 8 });
    },
  },
  {
    id: "moustache",
    name: "Moustache",
    tags: ["face", "hair", "fancy", "disguise"],
    draw(a) {
      a.shape(
        spline([[150, 44], [118, 14], [74, 22], [46, 62], [12, 50], [4, 20], [-2, 60], [30, 100], [84, 104], [130, 88], [150, 70], [172, 88], [218, 104], [272, 98], [302, 58], [296, 18], [288, 50], [254, 62], [226, 22], [182, 14]], true),
        { fill: "#5a5a5a", w: 9 },
      );
      for (const [x, d] of [[92, -1], [208, 1]]) {
        a.curve([[x - d * 26, 46], [x, 62], [x + d * 28, 78]], { w: 5 });
        a.curve([[x - d * 18, 70], [x + d * 4, 82], [x + d * 22, 90]], { w: 5 });
      }
    },
  },
  {
    id: "beard",
    name: "Beard",
    tags: ["face", "hair", "wise", "disguise"],
    draw(a) {
      const jag: P[] = [[14, 20], [44, 70], [84, 86], [120, 66], [150, 74], [182, 64], [218, 86], [256, 68], [286, 16], [292, 120], [270, 186], [250, 180], [232, 232], [206, 222], [186, 274], [150, 252], [116, 276], [98, 224], [70, 234], [52, 182], [30, 186], [8, 118]];
      a.shape(poly(jag, 14), { fill: C.kraft, w: 9 });
      a.shape(spline([[112, 112], [150, 120], [188, 110], [168, 142], [150, 148], [130, 142]], true), { fill: C.red, w: 8, grain: false });
      for (const [x, y] of [[64, 126], [98, 172], [150, 190], [204, 170], [240, 124]]) a.curve([[x, y], [x + 5, y + 18], [x - 2, y + 36]], { w: 6 });
    },
  },
  {
    id: "big-eyes",
    name: "Big eyes",
    tags: ["face", "surprised", "stare", "shock"],
    draw(a) {
      eyeball(a, 76, 84, 68, 78, 6, 10, 22);
      eyeball(a, 222, 78, 62, 70, 4, 12, 20);
    },
  },
  {
    id: "sleepy-eyes",
    name: "Sleepy eyes",
    tags: ["face", "tired", "bored", "unimpressed"],
    draw(a) {
      for (const [x, y, r] of [[76, 60, 64], [224, 58, 58]]) {
        a.shape(ellipse(x, y, r, r * 0.86), { fill: C.white, w: 9 });
        a.paint(ellipse(x + 4, y + r * 0.36, r * 0.32), C.ink, { wob: 0.3 });
        const lid = [...ellipse(x, y, r, r * 0.86, 180, 360)];
        a.shape(lid, { fill: C.clay, w: 9 });
        a.line([x - r * 1.02, y], [x + r * 1.02, y - 2], { w: 11 });
        a.ink(ellipse(x, y + 10, r * 1.02, r * 0.96, 50, 130), { w: 6 });
      }
    },
  },
  {
    id: "angry-brows",
    name: "Angry brows",
    tags: ["face", "angry", "mad", "eyebrows"],
    draw(a) {
      a.shape(spline([[8, 18], [30, 6], [80, 26], [128, 62], [130, 88], [106, 84], [60, 58], [14, 44]], true), { fill: "#5a5a5a", w: 9 });
      a.shape(spline([[292, 14], [270, 4], [222, 24], [174, 60], [170, 86], [194, 84], [242, 56], [288, 40]], true), { fill: "#5a5a5a", w: 9 });
    },
  },
  {
    id: "blush",
    name: "Blush",
    tags: ["face", "shy", "cute", "cheeks"],
    draw(a) {
      for (const x of [6, 208]) for (let i = 0; i < 4; i++) a.ink([[x + 26 + i * 22, 6 + (i % 2) * 5], [x + i * 22, 62 + (i % 2) * 5]], { w: 12, color: C.red });
    },
  },
  {
    id: "tear-drops",
    name: "Tear drops",
    tags: ["face", "crying", "sad", "tears"],
    draw(a) {
      for (const [x, y, s, r] of [[40, 60, 40, 12], [70, 176, 30, 6], [214, 56, 42, -12], [188, 172, 32, -6]] as const) {
        a.shape(drop(x, y, s, r), { fill: C.sky, w: 8 });
        a.ink([[x - s * 0.34, y + s * 0.2], [x - s * 0.16, y + s * 0.6]], { w: 6, color: C.white, taper: 0.2 });
      }
    },
  },
  {
    id: "sweat-drop",
    name: "Sweat drop",
    tags: ["face", "nervous", "awkward", "phew"],
    draw(a) {
      a.shape(drop(100, 130, 108, 10), { fill: C.sky, w: 10 });
      a.curve([[58, 150], [66, 184], [92, 204]], { w: 11, color: C.white, taper: 0.2 });
    },
  },
  {
    id: "open-mouth",
    name: "Open mouth",
    tags: ["face", "laugh", "shout", "happy"],
    draw(a) {
      const m = spline([[10, 34], [74, 22], [150, 28], [226, 18], [290, 30], [262, 120], [206, 178], [150, 192], [92, 180], [38, 124]], true);
      a.shape(m, { fill: C.ink, w: 10 });
      a.shape(poly([[46, 34], [150, 40], [252, 30], [238, 66], [150, 74], [62, 70]], 10), { fill: C.white, w: 6 });
      a.shape(spline([[84, 156], [150, 118], [214, 154], [190, 178], [150, 186], [106, 176]], true), { fill: C.red, w: 6 });
    },
  },
  {
    id: "tongue-out",
    name: "Tongue out",
    tags: ["face", "silly", "cheeky", "joke"],
    draw(a) {
      a.shape(spline([[112, 58], [160, 66], [214, 50], [224, 130], [204, 184], [166, 200], [130, 184], [110, 128]], true), { fill: C.red, w: 9 });
      a.curve([[166, 74], [168, 112], [166, 148]], { w: 7 });
      a.curve([[14, 24], [60, 54], [140, 68], [222, 50], [282, 10]], { w: 15 });
      a.curve([[2, 34], [12, 22], [26, 12]], { w: 9 });
      a.curve([[268, 2], [284, 10], [294, 24]], { w: 9 });
    },
  },
  {
    id: "speech-bubble",
    name: "Speech bubble",
    tags: ["talk", "say", "chat", "text"],
    draw(a) {
      bubble(a, 10, 10, 280, 170, [66, 236], { tail: 50, w: 10 });
    },
  },
  {
    id: "thought-bubble",
    name: "Thought bubble",
    tags: ["think", "idea", "dream", "text"],
    draw(a) {
      a.pen = 10;
      thought(a, 10, 10, 280, 170, [50, 240]);
    },
  },
  {
    id: "shout-bubble",
    name: "Shout bubble",
    tags: ["yell", "loud", "boom", "text"],
    draw(a) {
      const p: P[] = [];
      for (let i = 0; i < 28; i++) {
        const g = (i / 28) * Math.PI * 2;
        const k = i % 2 ? 0.8 : 1 + a.rand(-0.04, 0.08);
        p.push([150 + Math.cos(g) * 142 * k, 110 + Math.sin(g) * 104 * k]);
      }
      a.shape(poly(p, 4), { fill: C.white, w: 10 });
    },
  },
  {
    id: "arrow",
    name: "Arrow",
    tags: ["point", "look", "here", "direction"],
    draw(a) {
      a.shape(poly([[8, 66], [168, 58], [164, 14], [292, 98], [170, 184], [170, 138], [12, 136]], 7), { fill: C.red, w: 10 });
    },
  },
  {
    id: "curved-arrow",
    name: "Curved arrow",
    tags: ["point", "look", "here", "swoop"],
    draw(a) {
      a.curve([[10, 24], [120, 8], [212, 62], [236, 190]], { w: 18, color: C.red, taper: 0.1 });
      a.ink([[182, 142], [238, 206], [282, 134]], { w: 18, color: C.red, taper: 0.1 });
    },
  },
  {
    id: "circle-scribble",
    name: "Circle scribble",
    tags: ["highlight", "look", "ring", "mark"],
    draw(a) {
      const p: P[] = [];
      for (let i = 0; i <= 90; i++) {
        const g = -2.2 + (i / 90) * Math.PI * 4.3;
        const k = 1 - 0.07 * Math.sin(i / 17) - i * 0.0008;
        p.push([150 + Math.cos(g) * 142 * k, 105 + Math.sin(g) * 98 * k + i * 0.06]);
      }
      a.ink(p, { w: 12, color: C.red, taper: 0.3 });
    },
  },
  {
    id: "underline-scribble",
    name: "Underline scribble",
    tags: ["highlight", "line", "mark", "important"],
    draw(a) {
      a.curve([[6, 22], [150, 10], [290, 14], [180, 30], [44, 46], [160, 42], [252, 46]], { w: 12, color: C.red, taper: 0.3 });
    },
  },
  {
    id: "cross-out",
    name: "Cross out",
    tags: ["no", "wrong", "delete", "x"],
    draw(a) {
      a.curve([[14, 12], [120, 122], [232, 236]], { w: 28, color: C.red, taper: 0.25 });
      a.curve([[234, 8], [120, 116], [8, 232]], { w: 28, color: C.red, taper: 0.25 });
    },
  },
  {
    id: "heart",
    name: "Heart",
    tags: ["love", "like", "cute", "valentine"],
    draw(a) {
      a.shape(heart(140, 130, 134), { fill: C.red, w: 11 });
      a.curve([[44, 96], [52, 66], [80, 54]], { w: 12, color: C.white, opacity: 0.8 });
    },
  },
  {
    id: "star",
    name: "Star",
    tags: ["favourite", "good", "winner", "rating"],
    draw(a) {
      a.shape(star(145, 152, 144, 0.5), { fill: C.butter, w: 11 });
    },
  },
  {
    id: "sparkles",
    name: "Sparkles",
    tags: ["shiny", "clean", "magic", "new"],
    draw(a) {
      const twinkle = (x: number, y: number, r: number): P[] => {
        const p: P[] = [];
        for (let i = 0; i < 64; i++) {
          const g = (i / 64) * Math.PI * 2;
          const k = 1 / Math.pow(Math.pow(Math.abs(Math.cos(g)), 0.62) + Math.pow(Math.abs(Math.sin(g)), 0.62), 1 / 0.62);
          p.push([x + Math.cos(g) * r * k * 0.8, y + Math.sin(g) * r * k * 1.15]);
        }
        return p;
      };
      a.shape(twinkle(104, 140, 122), { fill: C.butter, w: 9 });
      a.shape(twinkle(230, 58, 62), { fill: C.white, w: 8 });
      a.shape(twinkle(222, 224, 50), { fill: C.sky, w: 7, grain: false });
    },
  },
  {
    id: "flame",
    name: "Flame",
    tags: ["fire", "hot", "lit", "burn"],
    draw(a) {
      flame(a, 125, 290, 240, { w: 10 });
    },
  },
  {
    id: "question-mark",
    name: "Question mark",
    tags: ["confused", "what", "why", "huh"],
    draw(a) {
      a.curve([[20, 84], [44, 26], [104, 10], [160, 42], [158, 102], [112, 140], [92, 172], [92, 204]], { w: 38, taper: 0 });
      a.curve([[20, 84], [44, 26], [104, 10], [160, 42], [158, 102], [112, 140], [92, 172], [92, 204]], { w: 20, color: C.red, taper: 0 });
      a.shape(ellipse(92, 262, 22), { fill: C.red, w: 10, grain: false });
    },
  },
  {
    id: "exclamation-mark",
    name: "Exclamation mark",
    tags: ["wow", "alert", "warning", "shock"],
    draw(a) {
      a.shape(poly([[14, 14], [92, 8], [74, 196], [34, 198]], 14), { fill: C.red, w: 10 });
      a.shape(ellipse(54, 254, 27, 26), { fill: C.red, w: 10, grain: false });
    },
  },
  {
    id: "sleepy-zs",
    name: "Sleepy z's",
    tags: ["sleep", "tired", "snore", "bored"],
    draw(a) {
      zzz(a, 10, 214, 100);
    },
  },
  {
    id: "rain-cloud",
    name: "Rain cloud",
    tags: ["weather", "sad", "gloomy", "bad day"],
    draw(a) {
      cloud(a, 150, 80, 138, 72, C.mid, 10);
      for (const [x, y] of [[70, 188], [126, 214], [182, 186], [236, 212]] as const) a.shape(drop(x, y, 20, 14), { fill: C.sky, w: 7, grain: false });
    },
  },
  {
    id: "tick",
    name: "Tick",
    tags: ["yes", "done", "correct", "check"],
    draw(a) {
      a.shape(poly([[8, 130], [48, 96], [98, 150], [232, 6], [282, 40], [108, 242]], 10), { fill: C.sage, w: 11 });
    },
  },
  {
    id: "bow-tie",
    name: "Bow tie",
    tags: ["fancy", "smart", "formal", "neck"],
    draw(a) {
      a.shape(spline([[140, 80], [90, 34], [24, 14], [10, 80], [22, 146], [88, 126]], true), { fill: C.red, w: 9 });
      a.shape(spline([[160, 80], [210, 32], [276, 12], [292, 78], [280, 144], [212, 126]], true), { fill: C.red, w: 9 });
      for (const [x, d] of [[118, -1], [182, 1]]) {
        a.curve([[x, 70], [x + d * 28, 58], [x + d * 50, 52]], { w: 6 });
        a.curve([[x, 92], [x + d * 28, 100], [x + d * 46, 108]], { w: 6 });
      }
      a.shape(rect(122, 50, 56, 60, 16), { fill: C.butter, w: 9 });
    },
  },
];

const root = join(import.meta.dirname, "..");
mkdirSync(join(root, "public/stickers"), { recursive: true });
const list = defs.map((d) => {
  const a = new Art(300, 300, `sticker-${d.id}`);
  d.draw(a);
  const { svg, width, height } = a.cutout();
  writeFileSync(join(root, "public/stickers", `${d.id}.svg`), svg);
  return { id: d.id, name: d.name, tags: d.tags, width, height };
});
writeFileSync(join(root, "src/data/stickers.json"), JSON.stringify(list, null, 2) + "\n");
console.log(`${list.length} stickers drawn`);
