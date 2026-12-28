import { blob, drop } from "./lib/cast";
import { C, ellipse, poly, rect, rotate, spline, type P } from "./lib/hand";
import { bubble, burst, cloud, glyph, ground, moon, plant, sheet, star, thought, whoosh, zzz } from "./lib/props";
import { INK, TAG, type Scene } from "./scenes";

const RAD = Math.PI / 180;

export const setB: Scene[] = [
  {
    slug: "my-greatest-invention",
    name: "My greatest invention",
    w: 1200,
    h: 900,
    tags: ["invention", "bad idea", "proud", "solution", "machine", "work"],
    boxes: [
      [684, 456, 300, 156, INK],
      [40, 36, 560, 150, INK],
    ],
    draw(a) {
      a.patch(620, 838, 540, 44, C.paper);
      ground(a, 836);
      blob(a, "twill", { x: 250, y: 836, h: 480, turn: 0.3, face: { eyes: "happy", mouth: "grin", brows: "up" }, left: { to: [96, 640], bend: -40 }, right: { to: [500, 520], bend: 34 } });
      // Umbrella for no reason.
      a.line([800, 420], [772, 210], { w: 9 });
      const um = (p: P[]) => rotate(p, -8, [772, 210]);
      a.shape(um([...ellipse(772, 210, 150, 104, 180, 360), ...spline([[922, 210], [884, 190], [846, 212], [809, 190], [772, 212], [735, 190], [698, 212], [660, 190], [622, 210]])]), { fill: C.red });
      a.curve(um([[772, 106], [740, 150], [735, 200]]), { w: 6 });
      a.curve(um([[772, 106], [806, 150], [809, 200]]), { w: 6 });
      // Chimney with steam.
      a.shape(rect(918, 330, 54, 100, 6), { fill: C.grey });
      cloud(a, 958, 270, 46, 30);
      cloud(a, 1010, 206, 60, 36);
      // Boot on a spring.
      const sp: P[] = [];
      for (let i = 0; i <= 60; i++) sp.push([1002 + i * 1.5, 560 + Math.sin((i / 60) * Math.PI * 9) * 24]);
      a.ink(sp, { w: 7 });
      a.shape(poly([[1090, 480], [1136, 484], [1134, 560], [1176, 584], [1172, 624], [1086, 620]], 12), { fill: C.kraft });
      a.line([1088, 604], [1172, 610], { w: 6 });
      // Machine body and three wheels that do not match.
      a.shape(poly([[652, 426], [1012, 418], [1004, 662], [660, 668]], 14), { fill: C.sky, w: 10 });
      a.shape(rect(676, 448, 316, 172, 8), { fill: C.white, w: 7 });
      for (const [x, c] of [[700, C.red], [738, C.butter], [776, C.sage]] as const) a.shape(ellipse(x, 644, 13), { fill: c, w: 6, grain: false });
      a.line([850, 644], [970, 642], { w: 6 });
      const wheel = (x: number, r: number) => {
        a.shape(ellipse(x, 836 - r, r), { fill: C.kraft, w: 10 });
        a.shape(ellipse(x, 836 - r, r * 0.22), { fill: C.white, w: 6, grain: false });
        for (let i = 0; i < 5; i++) {
          const g = i * 72 * RAD + x;
          a.line([x + Math.cos(g) * r * 0.3, 836 - r + Math.sin(g) * r * 0.3], [x + Math.cos(g) * r * 0.85, 836 - r + Math.sin(g) * r * 0.85], { w: 5 });
        }
      };
      a.line([716, 664], [712, 750], { w: 9 });
      a.line([860, 664], [862, 790], { w: 9 });
      a.line([958, 664], [960, 740], { w: 9 });
      wheel(712, 84);
      wheel(862, 44);
      wheel(964, 96);
      // Spoon hand and a loose bolt.
      a.curve([[654, 520], [596, 560], [606, 640]], { w: 9 });
      a.shape(ellipse(608, 670, 20, 32), { fill: C.grey, w: 7 });
      burst(a, 640, 420, 20, 52, 4, 180, 270, 7, C.red);
      a.shape(star(1110, 806, 18, 0.7, 6), { fill: C.grey, w: 5, grain: false });
    },
  },
  {
    slug: "long-queue",
    name: "The long queue",
    w: 1200,
    h: 640,
    tags: ["queue", "waiting", "everyone", "line", "me too", "patience"],
    boxes: [
      [918, 78, 236, 104, INK],
      [50, 60, 390, 160, INK],
    ],
    draw(a) {
      a.patch(600, 584, 570, 30, C.paper);
      ground(a, 582);
      // Booth.
      a.shape(rect(914, 200, 244, 382, 6), { fill: C.butter, w: 10 });
      a.shape(rect(944, 286, 184, 140, 8), { fill: C.white });
      blob(a, "lump", { x: 1036, y: 440, h: 100, squash: 0.76, legs: "none", face: { eyes: "sleep", mouth: "flat" } });
      a.shape(rect(930, 424, 212, 22, 5), { fill: C.kraft, w: 7, grain: false });
      a.shape(rect(898, 60, 276, 140, 10), { fill: C.white, w: 10 });
      // Awning stripes.
      for (let i = 0; i < 6; i++) {
        const x = 904 + i * 44;
        a.shape(poly([[x, 200], [x + 44, 200], [x + 42, 236], [x + 22, 250], [x + 2, 236]], 8), { fill: i % 2 ? C.white : C.red, w: 6, grain: false });
      }
      blob(a, "twill", { x: 820, y: 582, h: 250, turn: 0.4, face: { eyes: "half", mouth: "flat", look: [0.6, 0] } });
      blob(a, "dollop", { x: 672, y: 582, h: 190, turn: 0.4, face: { eyes: "open", mouth: "frown", brows: "worried", look: [0.6, -0.4] } });
      blob(a, "nib", { x: 510, y: 582, h: 200, turn: 0.2, face: { eyes: "squint", mouth: "grit", brows: "angry" } });
      blob(a, "lump", { x: 326, y: 582, h: 150, squash: 0.9, legs: "none", face: { eyes: "sleep", mouth: "oh" } });
      zzz(a, 338, 414, 22);
      blob(a, "crumb", { x: 112, y: 582, h: 140, turn: 0.4, face: { eyes: "wide", mouth: "oh", brows: "up", look: [0.8, -0.3] } });
      bubble(a, 28, 36, 434, 206, [134, 376], { tail: 54 });
    },
  },
  {
    slug: "just-popping-to-the-shop",
    name: "Just popping to the shop",
    w: 1100,
    h: 1100,
    tags: ["shopping", "basket", "ingredients", "essentials", "starter pack", "things"],
    boxes: [
      [212, 300, 156, 200, TAG, -8],
      [466, 262, 170, 170, TAG],
      [730, 330, 150, 190, TAG, 9],
      [300, 742, 500, 150, INK],
    ],
    draw(a) {
      a.patch(550, 1010, 480, 50, C.paper);
      // Handle behind everything.
      const handle = spline([[196, 640], [230, 250], [550, 70], [880, 250], [910, 640]]);
      a.ink(handle, { w: 28 });
      a.ink(handle, { w: 12, color: C.red });
      // Cereal box, tall carton, jar: blank fronts.
      a.shape(rotate(rect(186, 240, 208, 420, 8), -8, [290, 450]), { fill: C.butter });
      a.shape(rotate(rect(204, 292, 172, 216, 6), -8, [290, 400]), { fill: C.white, w: 6 });
      a.shape(poly([[446, 210], [500, 130], [606, 130], [656, 210], [656, 660], [446, 660]], 6), { fill: C.sky });
      a.line([446, 212], [656, 210], { w: 7 });
      a.shape(rect(506, 104, 96, 32, 6), { fill: C.white, w: 7 });
      a.shape(rect(458, 252, 186, 190, 6), { fill: C.white, w: 6 });
      const jr = (p: P[]) => rotate(p, 9, [806, 430]);
      a.shape(jr(rect(702, 270, 206, 400, 40)), { fill: C.clay });
      a.shape(jr(rect(716, 236, 178, 48, 10)), { fill: C.red });
      a.shape(jr(rect(714, 322, 182, 206, 10)), { fill: C.white, w: 6 });
      // A baguette and some leaves filling the gaps.
      a.shape(rotate(rect(392, 330, 54, 330, 26), -3, [420, 500]), { fill: C.kraft });
      for (const y of [380, 440, 500]) a.line([402, y + 14], [434, y - 6], { w: 6 });
      a.shape(spline([[664, 650], [660, 520], [644, 480], [656, 440], [686, 430], [704, 460], [700, 520], [700, 650]], true), { fill: C.sage });
      // Basket.
      const bas = poly([[150, 610], [950, 604], [884, 1010], [216, 1014]], 22);
      a.shape(bas, { fill: C.kraft, w: 11 });
      for (let i = 1; i < 10; i++) a.line([150 + i * 80, 660], [216 + i * 66.8, 1004], { w: 5, opacity: 0.55 });
      for (const y of [716, 920, 965]) a.line([164 + (y - 610) * 0.16, y], [936 - (y - 610) * 0.16, y - 2], { w: 5, opacity: 0.55 });
      a.shape(poly([[132, 592], [968, 586], [962, 654], [140, 660]], 14), { fill: C.kraft, w: 10 });
      a.shape(rect(274, 724, 552, 186, 10), { fill: C.white, w: 9 });
      // The smallest helper.
      blob(a, "crumb", { x: 1002, y: 1040, h: 120, flip: true, turn: 0.5, face: { eyes: "squint", mouth: "grit", sweat: 1 }, left: { to: [900, 960], bend: 6 } });
      whoosh(a, 60, 900, 60, 3, 30, 0);
    },
  },
  {
    slug: "the-scenic-route",
    name: "The scenic route",
    w: 1200,
    h: 900,
    tags: ["map", "detour", "simple", "complicated", "journey", "directions"],
    boxes: [
      [70, 720, 300, 110, INK],
      [512, 720, 300, 110, INK],
      [410, 292, 360, 170, INK],
    ],
    draw(a) {
      a.shape(rect(30, 30, 1140, 840, 14), { fill: "#fbf1dc", w: 10, grain: false });
      for (const x of [410, 790]) a.line([x, 40], [x - 2, 862], { w: 4, opacity: 0.22 });
      // Lake, hills and trees.
      a.shape(spline([[880, 560], [960, 520], [1060, 540], [1110, 610], [1070, 690], [960, 700], [880, 650]], true), { fill: C.sky });
      for (const [x, y] of [[950, 590], [1020, 630], [960, 660]]) a.curve([[x - 22, y], [x - 8, y - 9], [x + 6, y], [x + 22, y - 8]], { w: 5 });
      for (const [x, y, s, f] of [[850, 220, 150, C.clay], [980, 236, 190, C.sage], [1080, 226, 120, C.clay]] as const) {
        a.shape(poly([[x - s * 0.62, y], [x, y - s], [x + s * 0.62, y]], 10), { fill: f });
        a.ink([[x - s * 0.2, y - s * 0.66], [x - s * 0.06, y - s * 0.54], [x + s * 0.06, y - s * 0.66], [x + s * 0.2, y - s * 0.56]], { w: 6 });
      }
      for (const [x, y] of [[90, 330], [140, 370], [84, 420], [170, 440]]) {
        a.line([x, y + 40], [x, y + 10], { w: 8 });
        a.shape(spline([[x, y - 46], [x + 30, y - 6], [x + 24, y + 18], [x - 24, y + 18], [x - 30, y - 6]], true), { fill: C.sage, w: 7 });
      }
      // The route, dash by dash.
      const route = spline([[250, 560], [330, 520], [330, 420], [240, 330], [250, 200], [150, 130], [260, 80], [420, 110], [460, 210], [560, 230], [600, 130], [700, 100], [740, 200], [790, 290], [900, 290], [1010, 300], [1110, 350], [1090, 460], [960, 490], [860, 450], [800, 530], [850, 640], [830, 700], [760, 640], [700, 540], [600, 520], [520, 580], [580, 640], [640, 650]], false, 30);
      let run: P[] = [];
      let len = 0;
      for (let i = 1; i < route.length; i++) {
        const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
        if (len % 44 < 26) run.push(route[i]);
        else {
          if (run.length > 1) a.ink(run, { w: 11, color: C.red, wob: 0.5, taper: 0.15 });
          run = [];
        }
        len += d;
      }
      // Start and finish are neighbours.
      a.shape(rect(170, 600, 110, 90, 6), { fill: C.white });
      a.shape(poly([[152, 604], [224, 536], [298, 604]], 5), { fill: C.red });
      a.shape(rect(210, 640, 34, 50, 4), { fill: C.kraft, w: 6, grain: false });
      a.line([662, 692], [660, 552], { w: 10 });
      a.shape(poly([[664, 552], [768, 576], [664, 618]], 5), { fill: C.butter });
      a.line([310, 672], [620, 670], { w: 5, color: C.mid });
      glyph(a, "x", 436, 644, 46, 52, { w: 10 });
      blob(a, "nib", { x: 960, y: 424, h: 132, turn: 0.3, legs: "walk", face: { eyes: "happy", mouth: "smile" } });
    },
  },
  {
    slug: "snack-decision",
    name: "The snack decision",
    w: 960,
    h: 1200,
    tags: ["vending machine", "options", "pick one", "choices", "none of these", "shop"],
    boxes: [
      [96, 76, 470, 104, INK],
      ...[0, 1, 2, 3, 4, 5].map((i) => [98 + (i % 2) * 232, 374 + Math.floor(i / 2) * 224, 218, 62, { ...TAG, maxSize: 24 }] as Scene["boxes"][number]),
    ],
    draw(a) {
      a.patch(490, 1130, 440, 42, C.paper);
      a.shape(rect(50, 40, 610, 1080, 26), { fill: C.red, w: 11 });
      a.shape(rect(80, 64, 502, 130, 12), { fill: C.white, w: 8 });
      a.shape(rect(84, 222, 478, 672, 10), { fill: C.white, w: 9 });
      const item = (i: number, x: number, y: number) => {
        if (i === 0) {
          a.shape(poly([[x - 44, y - 96], [x + 44, y - 94], [x + 50, y], [x - 50, y]], 10), { fill: C.butter });
          a.line([x - 42, y - 78], [x + 42, y - 76], { w: 5 });
          a.shape(ellipse(x, y - 38, 20, 16), { fill: C.white, w: 5, grain: false });
        } else if (i === 1) {
          a.shape(rect(x - 34, y - 98, 68, 98, 12), { fill: C.sky });
          a.line([x - 34, y - 70], [x + 34, y - 70], { w: 5 });
          a.line([x - 34, y - 24], [x + 34, y - 25], { w: 5 });
        } else if (i === 2) {
          a.shape(ellipse(x, y - 44, 58, 42), { fill: C.clay });
          a.shape(ellipse(x, y - 46, 17, 11), { fill: C.white, w: 6, grain: false });
          for (const [dx, dy] of [[-34, -62], [28, -68], [-30, -30], [36, -34], [2, -76]]) a.line([x + dx, y + dy], [x + dx + 9, y + dy + 5], { w: 5, color: C.red });
        } else if (i === 3) {
          a.shape(poly([[x - 20, y - 104], [x + 20, y - 104], [x + 22, y - 72], [x + 36, y - 50], [x + 34, y], [x - 34, y], [x - 36, y - 50], [x - 22, y - 72]], 8), { fill: C.sage });
          a.shape(rect(x - 22, y - 116, 44, 18, 4), { fill: C.red, w: 6, grain: false });
        } else if (i === 4) {
          a.shape(rotate(rect(x - 60, y - 58, 120, 46, 8), -8, [x, y - 34]), { fill: C.kraft });
          a.ink(rotate([[x - 48, y - 58], [x - 40, y - 34], [x - 50, y - 14]], -8, [x, y - 34]), { w: 5 });
          a.ink(rotate([[x + 48, y - 58], [x + 40, y - 34], [x + 50, y - 14]], -8, [x, y - 34]), { w: 5 });
        } else {
          // Empty slot: just a cobweb.
          a.curve([[x - 88, y - 108], [x - 40, y - 96], [x - 30, y - 60]], { w: 4, color: C.mid });
          a.curve([[x - 88, y - 74], [x - 62, y - 84], [x - 56, y - 110]], { w: 4, color: C.mid });
          a.line([x - 92, y - 116], [x - 34, y - 62], { w: 4, color: C.mid });
        }
      };
      for (let i = 0; i < 6; i++) {
        const y = 356 + Math.floor(i / 2) * 224;
        item(i, 208 + (i % 2) * 232, y);
        if (i % 2 === 1) a.shape(rect(90, y, 466, 14, 4), { fill: C.grey, w: 5, grain: false });
      }
      a.line([324, 228], [323, 888], { w: 5 });
      // Buttons, slot and hatch.
      for (let i = 0; i < 6; i++) a.shape(ellipse(596 + (i % 2) * 34, 300 + Math.floor(i / 2) * 44, 13), { fill: C.white, w: 5, grain: false });
      a.shape(rect(588, 470, 46, 70, 6), { fill: C.ink, w: 5 });
      a.line([600, 505], [624, 504], { w: 7, color: C.white });
      a.shape(rect(120, 940, 400, 120, 12), { fill: C.ink });
      a.line([150, 968], [490, 966], { w: 6, color: C.white, opacity: 0.6 });
      blob(a, "twill", { x: 800, y: 1130, h: 500, turn: -0.3, face: { eyes: "wide", mouth: "wobble", brows: "worried", look: [-0.8, -0.2], sweat: 1 }, left: { to: [636, 440], bend: -64, hand: "point", at: 0.5 }, right: { to: [922, 860], bend: -30 } });
    },
  },
  {
    slug: "typing-bubbles",
    name: "Typing bubbles",
    w: 800,
    h: 1200,
    tags: ["chat", "text message", "conversation", "phone", "reply", "typing"],
    boxes: [
      [228, 96, 400, 84, { ...INK, align: "left" }],
      [116, 252, 400, 130, INK],
      [290, 440, 390, 130, INK],
      [116, 628, 400, 130, INK],
      [290, 816, 390, 130, INK],
    ],
    draw(a) {
      a.crayon(rect(54, 34, 710, 1150, 70), C.grey, { slip: 0 });
      a.shape(rect(40, 22, 710, 1150, 70), { fill: C.ink, w: 9 });
      a.shape(rect(68, 58, 654, 1076, 40), { fill: C.white, w: 7 });
      a.paint(poly([[72, 98], [104, 62], [688, 62], [718, 98], [718, 206], [72, 206]], 8), C.paper);
      a.line([72, 208], [718, 206], { w: 7 });
      a.shape(ellipse(158, 136, 52), { fill: C.sky, w: 7 });
      blob(a, "crumb", { x: 158, y: 178, h: 76, legs: "none", face: { eyes: "open", mouth: "smirk" } });
      for (const y of [112, 136, 160]) a.paint(ellipse(680, y, 6), C.ink);
      const say = (x: number, y: number, w: number, h: number, side: -1 | 1, f: string) => {
        const tip: P = side < 0 ? [x - 18, y + h + 18] : [x + w + 18, y + h + 18];
        bubble(a, x, y, w, h, tip, { fill: f, tail: 54 });
      };
      say(98, 236, 436, 162, -1, C.white);
      say(272, 424, 426, 162, 1, "#dcebf3");
      say(98, 612, 436, 162, -1, C.white);
      say(272, 800, 426, 162, 1, "#dcebf3");
      bubble(a, 98, 990, 190, 88, [84, 1096], { tail: 44, fill: C.white });
      [142, 192, 242].forEach((x, i) => a.paint(ellipse(x, 1034 - (i === 1 ? 7 : 0), 12), C.mid));
      a.line([330, 1102], [460, 1101], { w: 9 });
      // Someone waiting for the answer.
      blob(a, "dollop", { x: 600, y: 1122, h: 128, legs: "none", turn: -0.4, face: { eyes: "wide", mouth: "wobble", look: [-0.8, 0.1] } });
    },
  },
  {
    slug: "under-the-rug",
    name: "Under the rug",
    w: 1200,
    h: 900,
    tags: ["hiding", "problems", "avoid", "clean", "nothing to see", "later"],
    boxes: [
      [560, 430, 460, 200],
      [40, 36, 1120, 130, INK],
    ],
    draw(a) {
      a.paint(rect(-10, 640, 1220, 280, 0), "#fbf1dc");
      a.line([0, 640], [1200, 637], { w: 8, taper: 0 });
      for (const [x, y, l] of [[60, 700, 180], [900, 690, 220], [40, 850, 260], [840, 868, 280], [420, 880, 160]]) a.line([x, y], [x + l, y], { w: 4, opacity: 0.35 });
      // Picture on the wall.
      a.shape(rotate(rect(400, 236, 150, 120, 5), -6, [475, 296]), { fill: C.white });
      a.curve([[424, 334], [460, 290], [488, 318], [526, 276]], { w: 6, color: C.red });
      // Rug with a mountain in it.
      const rug = spline([[372, 770], [420, 716], [478, 640], [530, 480], [620, 392], [740, 372], [880, 384], [1000, 424], [1056, 540], [1090, 660], [1130, 724], [1166, 776], [1080, 812], [760, 826], [470, 814]], true);
      for (let i = 0; i < 10; i++) {
        const x = 400 + i * 82;
        a.line([x, 806 - (i === 0 || i === 9 ? 18 : 0)], [x - 5 + i, 850 - (i === 0 || i === 9 ? 18 : 0)], { w: 6 });
      }
      a.shape(rug, { fill: C.red, w: 11 });
      a.curve([[430, 768], [520, 712], [590, 668], [780, 652], [980, 664], [1070, 716], [1110, 770]], { w: 8, color: C.butter });
      a.curve([[452, 792], [560, 744], [780, 728], [980, 740], [1084, 786]], { w: 8, color: C.butter });
      // Bits poking out.
      sheet(a, 1050, 800, 80, 50, { rot: 18, fold: 0, lines: 2 });
      a.shape(ellipse(980, 840, 24, 17), { fill: C.sage, w: 6 });
      for (const [x, y, g] of [[1080, 440, -35], [790, 332, 270]]) burst(a, x, y, 6, 42, 3, g - 30, g + 30, 7);
      // The cleaner.
      a.shape(poly([[362, 760], [418, 772], [436, 846], [330, 850]], 8), { fill: C.butter });
      for (const x of [356, 378, 402]) a.line([x, 800], [x - 4, 846], { w: 5 });
      a.line([346, 440], [390, 768], { w: 12, taper: 0.1 });
      const sweeper = blob(a, "twill", { x: 196, y: 838, h: 400, turn: -0.35, face: { eyes: "open", mouth: "oh", brows: "up", look: [-0.9, -0.7] }, right: { to: [356, 566], bend: 26 } });
      a.curve([sweeper.at(-0.2, -0.34), [230, 716], [376, 660]], { w: 9, taper: 0.1 });
      a.shape(ellipse(374, 660, 19), { fill: C.sky, w: 7, grain: false });
      for (const [x, y] of [[50, 404], [30, 494]]) {
        a.ink([[x, y], [x + 3, y - 46], [x + 26, y - 40]], { w: 6 });
        a.paint(ellipse(x - 7, y, 10, 8), C.ink);
      }
    },
  },
  {
    slug: "watering-the-weed",
    name: "Watering the weed",
    w: 1200,
    h: 900,
    tags: ["priorities", "neglect", "ignored", "attention", "wrong one", "garden"],
    boxes: [
      [62, 662, 262, 130, INK],
      [846, 662, 290, 130, INK],
      [380, 40, 400, 130, INK],
    ],
    draw(a) {
      a.crayon(spline([[-20, 600], [240, 580], [620, 596], [960, 578], [1220, 600], [1230, 920], [-20, 920]], true), C.sage, { slip: 0 });
      a.curve([[-10, 600], [240, 580], [620, 596], [960, 578], [1210, 600]], { w: 9, taper: 0 });
      a.shape(ellipse(110, 110, 50), { fill: C.butter });
      burst(a, 110, 110, 68, 94, 10, 0, 360, 7);
      // The good flower, forgotten.
      a.shape(ellipse(190, 612, 100, 26), { fill: C.kraft });
      plant(a, 172, 612, 330, { wilt: true, flower: C.red });
      a.shape(drop(330, 540, 13), { fill: C.sky, w: 5, grain: false });
      // The weed, thriving.
      a.shape(ellipse(990, 612, 130, 28), { fill: "#c9a878" });
      const leaf = (l: number, g: number, w: number) => {
        const o: P = [990, 606];
        const p: P[] = [];
        for (let i = 0; i <= 8; i++) p.push([(i / 8) * l, -w * Math.sin((i / 8) * Math.PI) - (i % 2 ? 13 : 0)]);
        for (let i = 7; i > 0; i--) p.push([(i / 8) * l, w * Math.sin((i / 8) * Math.PI) + (i % 2 ? 13 : 0)]);
        a.shape(rotate(p.map(([u, v]) => [o[0] + u, o[1] + v] as P), g, o), { fill: "#8fb980", w: 8 });
        a.ink(rotate([[o[0] + 10, o[1]], [o[0] + l * 0.8, o[1]]], g, o), { w: 5 });
      };
      leaf(230, -152, 24);
      leaf(200, -26, 24);
      leaf(330, -116, 26);
      leaf(310, -58, 26);
      leaf(400, -88, 28);
      // Doting gardener.
      blob(a, "dollop", { x: 560, y: 800, h: 380, turn: 0.5, face: { eyes: "hearts", mouth: "smile" }, left: { to: [380, 700], bend: -24 } });
      const can = (p: P[]) => rotate(p, 20, [760, 420]);
      a.ink(can(ellipse(700, 412, 58, 54, 90, 270)), { w: 11 });
      a.shape(can(poly([[700, 350], [810, 350], [822, 470], [690, 470]], 10)), { fill: C.sky });
      a.shape(can(poly([[816, 440], [900, 356], [916, 374], [820, 466]], 4)), { fill: C.sky, w: 7 });
      a.shape(can(rotate(rect(888, 336, 26, 54, 5), 44, [901, 363])), { fill: C.grey, w: 7 });
      for (const [x, y] of [[928, 462], [960, 482], [916, 506], [948, 530], [984, 520]]) a.shape(drop(x, y, 10, -12), { fill: C.sky, w: 5, grain: false });
      a.curve([[716, 640], [724, 520], [668, 440]], { w: 9, taper: 0.1 });
      a.shape(ellipse(662, 432, 19), { fill: C.butter, w: 7, grain: false });
      // Garden labels.
      const stake = (x: number, y: number, w: number) => {
        a.shape(rect(x + w / 2 - 12, y + 140, 24, 84, 4), { fill: C.kraft, w: 7, grain: false });
        a.shape(rect(x, y, w, 152, 10), { fill: C.white, w: 9 });
      };
      stake(48, 650, 290);
      stake(832, 650, 318);
    },
  },
  {
    slug: "uneven-seesaw",
    name: "Uneven seesaw",
    w: 1200,
    h: 800,
    tags: ["balance", "outweighs", "comparison", "heavy", "versus", "importance"],
    boxes: [
      [50, 36, 460, 200, INK],
      [760, 560, 400, 160, INK],
    ],
    draw(a) {
      a.patch(600, 742, 560, 36, C.sage);
      ground(a, 742, 40, 1160, { tufts: true });
      a.shape(poly([[600, 520], [690, 742], [510, 742]], 14), { fill: C.red, w: 10 });
      const tilt = -17;
      const T = (p: P[]) => rotate(p, tilt, [600, 512]);
      blob(a, "lump", { x: 256, y: 606, h: 282, rot: tilt, legs: "none", turn: 0.15, face: { eyes: "half", mouth: "smirk" } });
      a.shape(T(rect(90, 498, 1020, 34, 8)), { fill: C.kraft });
      a.shape(ellipse(600, 514, 17), { fill: C.white });
      // The light side has left the plank.
      blob(a, "crumb", { x: 880, y: 330, h: 116, rot: -20, legs: "run", face: { eyes: "wide", mouth: "yell" }, left: { to: [796, 180], bend: 10 }, right: { to: [958, 216], bend: -10 } });
      blob(a, "crumb", { x: 1050, y: 246, h: 130, rot: 16, legs: "run", face: { eyes: "wide", mouth: "yell" }, left: { to: [956, 96], bend: 10 }, right: { to: [1150, 110], bend: -10 } });
      blob(a, "crumb", { x: 706, y: 306, h: 96, rot: -8, legs: "run", face: { eyes: "squint", mouth: "yell" }, left: { to: [634, 190], bend: 10 }, right: { to: [776, 196], bend: -10 } });
      whoosh(a, 1070, 280, 50, 3, 24, 90);
      whoosh(a, 900, 366, 40, 3, 22, 90);
      whoosh(a, 716, 346, 46, 2, 24, 90);
      burst(a, 90, 716, 20, 54, 4, 120, 230, 7);
    },
  },
  {
    slug: "too-many-balls",
    name: "Too many balls",
    w: 1000,
    h: 1200,
    tags: ["juggling", "multitasking", "busy", "work life", "dropping", "stress"],
    boxes: [
      [68, 372, 176, 130, TAG],
      [196, 150, 176, 130, TAG],
      [412, 66, 176, 130, TAG],
      [628, 150, 176, 130, TAG],
      [756, 372, 176, 130, TAG],
      [732, 1020, 172, 84, TAG],
    ],
    draw(a) {
      a.patch(500, 1130, 460, 40, C.paper);
      ground(a, 1128, 40, 960);
      const ball = (x: number, y: number, r: number, f: string) => a.shape(ellipse(x, y, r), { fill: f, w: 10 });
      ball(156, 437, 112, C.sky);
      ball(284, 215, 112, C.butter);
      ball(500, 131, 112, C.clay);
      ball(716, 215, 112, C.sage);
      ball(844, 437, 112, C.sky);
      blob(a, "nib", { x: 440, y: 1128, h: 470, turn: 0.2, face: { eyes: "wide", mouth: "grit", brows: "worried", look: [0.9, 0.7], sweat: 2 }, left: { to: [160, 690], bend: 46 }, right: { to: [750, 690], bend: -46 } });
      whoosh(a, 182, 580, 50, 3, 26, 90);
      whoosh(a, 870, 580, 50, 3, 26, 90);
      // The one that got away.
      a.shape(ellipse(818, 1058, 122, 84), { fill: C.red, w: 10 });
      a.shape(ellipse(818, 1062, 104, 60), { fill: C.white, w: 6 });
      burst(a, 818, 1060, 142, 178, 6, 200, 340, 8);
      for (const [x, y, l] of [[788, 800, 60], [818, 770, 90], [848, 800, 60]]) a.line([x, y], [x, y + l], { w: 6, color: C.mid });
    },
  },
  {
    slug: "patience-meter",
    name: "Patience meter",
    w: 1200,
    h: 900,
    tags: ["meter", "gauge", "stress level", "annoyed", "limit", "scale"],
    boxes: [
      [139, 324, 210, 92, TAG, -67],
      [342, 144, 220, 92, TAG, -22],
      [638, 144, 220, 92, TAG, 22],
      [851, 324, 210, 92, { ...TAG, color: "#ffffff" }, 67],
      [40, 690, 320, 180, INK],
    ],
    draw(a) {
      const c: P = [600, 560];
      const [R, r] = [480, 290];
      const cols = [C.sage, C.butter, C.clay, C.red];
      for (let i = 0; i < 4; i++) {
        const [f, t] = [180 + i * 45, 225 + i * 45];
        a.shape([...ellipse(c[0], c[1], R, R, f, t), ...ellipse(c[0], c[1], r, r, t, f)], { fill: cols[i], w: 9 });
      }
      for (let i = 0; i <= 16; i++) {
        const g = (180 + i * 11.25) * RAD;
        const k = i % 4 ? 20 : 34;
        a.line([c[0] + Math.cos(g) * (r - 10), c[1] + Math.sin(g) * (r - 10)], [c[0] + Math.cos(g) * (r - 10 - k), c[1] + Math.sin(g) * (r - 10 - k)], { w: 6 });
      }
      blob(a, "lump", { x: 600, y: 852, h: 290, squash: 0.95, face: { eyes: "wide", mouth: "grit", brows: "angry", look: [0.9, 0.1] } });
      cloud(a, 440, 470, 58, 36);
      cloud(a, 420, 400, 34, 22);
      // Needle bent past the end of the scale.
      a.curve([[600, 512], [760, 492], [900, 556], [1010, 640]], { w: 17, taper: 0.2 });
      a.ink([[960, 652], [1016, 648], [1010, 590]], { w: 13 });
      a.shape(ellipse(600, 512, 28), { fill: C.white, w: 9 });
      burst(a, 1040, 670, 20, 62, 5, -30, 110, 8, C.red);
      ground(a, 854, 390, 1160);
    },
  },
  {
    slug: "so-many-signs",
    name: "So many signs",
    w: 900,
    h: 1200,
    tags: ["directions", "confused", "decision", "options", "lost", "signpost"],
    boxes: [
      [232, 112, 430, 100, INK, -3],
      [242, 292, 430, 100, INK, 4],
      [206, 472, 430, 100, INK, -2],
      [252, 652, 410, 100, INK, 5],
    ],
    draw(a) {
      a.crayon(spline([[-20, 960], [200, 900], [460, 946], [700, 890], [930, 940], [930, 1220], [-20, 1220]], true), C.sage, { slip: 0 });
      a.curve([[-10, 960], [200, 900], [460, 946], [700, 890], [910, 940]], { w: 9, taper: 0 });
      cloud(a, 100, 60, 72, 32);
      cloud(a, 806, 270, 66, 30);
      a.shape(poly([[424, 40], [474, 36], [480, 1090], [418, 1092]], 8), { fill: C.kraft, w: 10 });
      const sign = (x: number, y: number, w: number, dir: -1 | 1, rot: number, f: string) => {
        const h = 132;
        const p: P[] = dir > 0
          ? [[x, y], [x + w, y], [x + w + 70, y + h / 2], [x + w, y + h], [x, y + h]]
          : [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x - 70, y + h / 2]];
        a.shape(rotate(poly(p, 8), rot, [x + w / 2, y + h / 2]), { fill: f, w: 10 });
      };
      sign(212, 96, 460, 1, -3, C.white);
      sign(232, 276, 460, -1, 4, C.butter);
      sign(186, 456, 460, 1, -2, C.white);
      sign(242, 636, 440, -1, 5, C.butter);
      blob(a, "dollop", { x: 660, y: 1140, h: 268, turn: -0.4, face: { eyes: "wide", mouth: "slant", brows: "raised", look: [-0.5, -0.9] }, right: { to: [752, 882], bend: -50, at: 0.45 }, left: { to: [496, 1080], bend: -20 } });
      glyph(a, "?", 800, 730, 50, 74, { w: 12, color: C.red });
      glyph(a, "?", 846, 830, 32, 48, { w: 9, color: C.red });
      a.shape(rect(212, 1040, 130, 100, 12), { fill: C.clay });
      a.ink([[246, 1040], [250, 1012], [304, 1012], [308, 1040]], { w: 9 });
      a.line([214, 1084], [340, 1082], { w: 6 });
    },
  },
  {
    slug: "wheel-of-excuses",
    name: "Wheel of excuses",
    w: 1200,
    h: 1200,
    tags: ["wheel", "spin", "random", "excuses", "pick one", "decide"],
    boxes: [0, 1, 2, 3, 4, 5].map((i) => {
      const g = (-90 + i * 60) * RAD;
      const d = 335;
      const tilt = [0, -30, 30, 0, -30, 30][i];
      const [x, y] = [600 + Math.cos(g) * d, 640 + Math.sin(g) * d];
      return [Math.round(x - 150), Math.round(y - 70), 300, 140, INK, tilt] as Scene["boxes"][number];
    }),
    draw(a) {
      const c: P = [600, 640];
      const R = 510;
      const cols = [C.butter, C.white, C.sky, C.butter, C.white, C.sky];
      a.shape(poly([[430, 1120], [770, 1120], [820, 1186], [380, 1186]], 10), { fill: C.kraft, w: 10 });
      a.shape(ellipse(c[0], c[1], R + 26), { fill: C.red, w: 11 });
      for (let i = 0; i < 6; i++) a.shape([c, ...ellipse(c[0], c[1], R, R, -120 + i * 60, -60 + i * 60)], { fill: cols[i], w: 8 });
      for (let i = 0; i < 24; i++) {
        const g = i * 15 * RAD;
        a.paint(ellipse(c[0] + Math.cos(g) * (R + 13), c[1] + Math.sin(g) * (R + 13), 7), C.white, { wob: 0.2 });
      }
      // Pointer.
      a.shape(poly([[552, 28], [648, 28], [602, 158]], 12), { fill: C.white, w: 10 });
      whoosh(a, 60, 190, 110, 3, 30, -44);
      whoosh(a, 1060, 100, 110, 3, 30, 44);
      a.shape(ellipse(c[0], c[1], 150), { fill: C.white, w: 9 });
      blob(a, "dollop", { x: 602, y: 738, h: 196, legs: "none", rot: -14, face: { eyes: "dizzy", mouth: "wobble", brows: "worried" } });
    },
  },
  {
    slug: "couch-confession",
    name: "Couch confession",
    w: 1200,
    h: 900,
    tags: ["therapy", "confession", "listening", "couch", "problems", "advice"],
    boxes: [
      [90, 78, 560, 230, INK],
      [806, 104, 300, 140, INK],
    ],
    draw(a) {
      a.patch(600, 826, 560, 44, C.paper);
      ground(a, 822);
      bubble(a, 50, 50, 640, 290, [250, 440], { tail: 64 });
      thought(a, 760, 58, 392, 232, [980, 372]);
      // Couch.
      a.shape(rect(80, 700, 36, 122, 8), { fill: C.kraft });
      a.shape(rect(620, 700, 34, 122, 8), { fill: C.kraft });
      a.shape(spline([[56, 540], [90, 470], [150, 490], [180, 610], [400, 632], [660, 630], [694, 660], [690, 730], [400, 746], [90, 740], [54, 660]], true), { fill: C.red, w: 10 });
      // Lying down, telling everything.
      const d = blob(a, "dollop", { x: 330, y: 716, h: 250, rot: -58, legs: "none", face: { eyes: "open", mouth: "yell", brows: "worried", look: [0.6, -0.3] } });
      const [h1, h2] = [d.at(-0.2, 0), d.at(0.18, 0)];
      a.curve([h2, [510, 560], [574, 612]], { w: 9, taper: 0.1 });
      a.line([574, 614], [600, 574], { w: 11, taper: 0.1 });
      a.curve([h1, [540, 606], [622, 626]], { w: 9, taper: 0.1 });
      a.line([620, 628], [648, 590], { w: 11, taper: 0.1 });
      // One arm flung over the forehead.
      a.curve([d.at(0.44, -0.34), d.at(0.66, -0.62), d.at(0.3, -0.84)], { w: 9, taper: 0.1 });
      a.shape(ellipse(...d.at(0.27, -0.86), 15), { fill: C.butter, w: 7, grain: false });
      // Chair and listener.
      a.shape(poly([[1050, 470], [1122, 470], [1112, 690], [1040, 690]], 14), { fill: C.sage });
      a.shape(rect(872, 666, 246, 54, 14), { fill: C.sage });
      a.line([894, 720], [886, 820], { w: 11 });
      a.line([1094, 720], [1104, 820], { w: 11 });
      blob(a, "twill", { x: 984, y: 676, h: 310, legs: "none", flip: true, turn: 0.4, face: { eyes: "half", mouth: "flat", brows: "raised", look: [-0.5, 0.3] } });
      a.curve([[940, 668], [856, 676], [846, 790]], { w: 9, taper: 0.1 });
      a.line([850, 790], [816, 792], { w: 11, taper: 0.1 });
      a.curve([[1010, 664], [924, 700], [926, 806]], { w: 9, taper: 0.1 });
      a.line([930, 806], [894, 810], { w: 11, taper: 0.1 });
      sheet(a, 810, 540, 100, 116, { rot: -10, lines: 0, fold: 0 });
      a.ink([[836, 580], [856, 568], [862, 596], [882, 570], [874, 612], [846, 620], [870, 632]], { w: 5 });
      a.curve([[912, 574], [944, 620], [914, 612]], { w: 9, taper: 0.1 });
      a.line([884, 630], [918, 576], { w: 8, color: C.red });
      a.shape(ellipse(912, 604, 15), { fill: C.sky, w: 7, grain: false });
    },
  },
  {
    slug: "one-long-day",
    name: "One long day",
    w: 800,
    h: 1200,
    tags: ["morning noon night", "three stages", "day", "tired", "timeline", "strip"],
    boxes: [
      [400, 56, 340, 316, INK],
      [400, 442, 340, 316, INK],
      [400, 828, 340, 316, INK],
    ],
    draw(a) {
      const row = (i: number, f: string) => {
        const y = 34 + i * 386;
        a.crayon(rect(34, y, 340, 360, 8), f, { slip: 0 });
        return y;
      };
      const frame = (y: number) => {
        a.ink(rect(34, y, 732, 360, 8), { closed: true, w: 10 });
        a.line([376, y + 6], [375, y + 354], { w: 8 });
      };
      let y = row(0, C.butter);
      a.shape(ellipse(88, y + 66, 32), { fill: C.white });
      burst(a, 88, y + 66, 42, 62, 9, 0, 360, 6);
      blob(a, "twill", { x: 210, y: y + 338, h: 254, face: { eyes: "happy", mouth: "laugh" }, left: { to: [86, y + 168], bend: 16 }, right: { to: [334, y + 160], bend: -16 } });
      frame(y);
      y = row(1, C.sage);
      blob(a, "twill", { x: 200, y: y + 338, h: 246, rot: 7, face: { eyes: "wide", mouth: "grit", brows: "worried", sweat: 1 }, left: { to: [74, y + 262], bend: -10 }, right: { to: [322, y + 240], bend: 10 } });
      sheet(a, 56, y + 48, 56, 64, { rot: -18, lines: 3, fold: 0 });
      sheet(a, 300, y + 40, 54, 62, { rot: 20, lines: 3, fold: 0 });
      sheet(a, 300, y + 268, 50, 56, { rot: -12, lines: 2, fold: 0 });
      frame(y);
      y = row(2, C.night);
      a.shape(moon(312, y + 74, 40), { fill: C.butter, w: 6, grain: false });
      for (const [x, d] of [[80, 60], [150, 40], [230, 74], [96, 128]]) a.paint(star(x, y + d, 9, 0.4, 4), C.butter, { wob: 0.1 });
      // Flat on the floor, like a dropped towel.
      blob(a, "twill", { x: 204, y: y + 372, h: 268, rot: 84, legs: "none", face: { eyes: "tired", mouth: "wobble", blush: false } });
      a.curve([[196, y + 252], [172, y + 300], [184, y + 330]], { w: 8 });
      frame(y);
    },
  },
  {
    slug: "recipe-for-trouble",
    name: "Recipe for trouble",
    w: 1200,
    h: 700,
    tags: ["recipe", "plus", "equals", "combination", "result", "mix"],
    boxes: [
      [72, 306, 206, 150, TAG],
      [402, 306, 206, 150, TAG],
      [40, 24, 640, 116, INK],
    ],
    draw(a) {
      a.shape(poly([[20, 560], [1180, 556], [1180, 606], [20, 610]], 8), { fill: C.kraft, w: 10 });
      a.line([80, 606], [84, 690], { w: 14 });
      a.line([1118, 604], [1114, 690], { w: 14 });
      const jar = (x: number, f: string, lid: string) => {
        a.shape(spline([[x + 26, 220], [x + 206, 218], [x + 236, 270], [x + 238, 520], [x + 214, 560], [x + 20, 560], [x - 4, 520], [x - 2, 270]], true), { fill: f, w: 10 });
        a.shape(rect(x + 14, 168, 206, 54, 12), { fill: lid, w: 9 });
        for (let i = 1; i < 6; i++) a.line([x + 14 + i * 34, 178], [x + 14 + i * 34, 212], { w: 5 });
        a.shape(rect(x + 4, 292, 226, 176, 10), { fill: C.white, w: 7 });
      };
      jar(58, C.sky, C.red);
      jar(388, C.sage, C.butter);
      glyph(a, "+", 306, 330, 72, 88, { w: 16 });
      glyph(a, "=", 656, 330, 76, 88, { w: 16 });
      // The result climbs out of the bowl.
      blob(a, "nib", { x: 962, y: 414, h: 270, legs: "none", face: { eyes: "wide", mouth: "yell", brows: "angry", look: [0, 0.2] }, left: { to: [796, 216], bend: 16 }, right: { to: [1130, 206], bend: -16 }, color: C.clay });
      a.shape(poly([[776, 392], [1150, 388], [1118, 540], [1072, 560], [850, 560], [804, 540]], 16), { fill: C.white, w: 10 });
      a.shape(spline([[764, 384], [860, 372], [960, 380], [1060, 370], [1160, 382], [1150, 440], [1128, 408], [1110, 424], [1098, 496], [1080, 430], [960, 420], [840, 430], [822, 478], [802, 424], [776, 430]], true), { fill: C.red, w: 9 });
      burst(a, 960, 290, 184, 236, 6, 208, 332, 8);
      a.line([870, 500], [900, 530], { w: 7, color: C.sky });
      a.line([1000, 492], [1030, 524], { w: 7, color: C.sky });
    },
  },
];
