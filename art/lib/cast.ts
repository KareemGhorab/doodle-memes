/** The cast: five blobs, their faces and their stringy limbs. See art/README.md. */
import { Art, C, dist, ellipse, lerp, rotate, spline, type P } from "./hand";

export type Eyes =
  | "open" | "wide" | "half" | "tired" | "sleep" | "happy" | "squint" | "dot" | "dizzy" | "hearts" | "wink";
export type Brows = "none" | "angry" | "worried" | "raised" | "flat" | "up";
export type Mouth =
  | "smile" | "grin" | "laugh" | "frown" | "flat" | "wobble" | "yell" | "grit" | "oh" | "smirk" | "tongue" | "slant" | "none";

export interface Face {
  eyes?: Eyes;
  brows?: Brows;
  mouth?: Mouth;
  /** Where the pupils point, -1..1 each way. */
  look?: P;
  blush?: boolean;
  sweat?: number;
  tears?: boolean;
  steam?: boolean;
}

export interface Arm {
  to: P;
  /** Sideways bow of the arm in px. Positive bows clockwise from the shoulder. */
  bend?: number;
  hand?: "mitt" | "point" | "none";
  behind?: boolean;
  /** Shoulder height up the body, 0..1. */
  at?: number;
}

export type Legs = "stand" | "walk" | "run" | "sit" | "dangle" | "none";
export type Who = "dollop" | "twill" | "lump" | "nib" | "crumb";

export interface Pose {
  /** Ground point under the middle of the body. */
  x: number;
  y: number;
  /** Body height without legs. */
  h: number;
  flip?: boolean;
  rot?: number;
  /** Above 1 is squashed flat, below 1 is stretched. */
  squash?: number;
  /** Slides the face sideways, -1..1, as if the head turns. */
  turn?: number;
  /** Slides the face up (negative) or down. */
  nod?: number;
  face?: Face;
  legs?: Legs;
  left?: Arm;
  right?: Arm;
  color?: string;
}

interface Body {
  pts: P[];
  color: string;
  /** Face centre, eye size and eye gap, in body heights. */
  face: { x: number; y: number; s: number; gap: number };
  leg: number;
  stance: number;
}

export const CAST: Record<Who, Body> = {
  dollop: {
    pts: [[-0.4, 0], [-0.52, -0.2], [-0.45, -0.52], [-0.31, -0.83], [-0.06, -1], [0.2, -0.93], [0.38, -0.66], [0.47, -0.36], [0.52, -0.13], [0.4, 0.01], [0, 0.03]],
    color: C.butter,
    face: { x: 0, y: -0.58, s: 0.104, gap: 0.15 },
    leg: 0.17,
    stance: 0.19,
  },
  twill: {
    pts: [[-0.21, 0], [-0.28, -0.12], [-0.27, -0.4], [-0.245, -0.68], [-0.275, -0.9], [-0.2, -1.01], [-0.04, -0.985], [0.16, -0.91], [0.255, -0.83], [0.25, -0.6], [0.27, -0.3], [0.285, -0.1], [0.2, 0.005], [0, 0.02]],
    color: C.sky,
    face: { x: 0, y: -0.7, s: 0.077, gap: 0.108 },
    leg: 0.16,
    stance: 0.11,
  },
  lump: {
    pts: [[-0.68, 0], [-0.83, -0.28], [-0.77, -0.68], [-0.46, -0.94], [0, -0.97], [0.44, -1.01], [0.76, -0.74], [0.84, -0.32], [0.7, 0], [0.25, 0.03], [-0.25, 0.02]],
    color: C.clay,
    face: { x: 0, y: -0.62, s: 0.128, gap: 0.21 },
    leg: 0.15,
    stance: 0.36,
  },
  nib: {
    pts: [[-0.34, 0], [-0.47, -0.2], [-0.4, -0.48], [-0.22, -0.72], [-0.02, -0.92], [0.2, -1.05], [0.4, -1.02], [0.34, -0.9], [0.27, -0.76], [0.37, -0.52], [0.47, -0.24], [0.36, 0], [0, 0.03]],
    color: C.sage,
    face: { x: 0, y: -0.45, s: 0.105, gap: 0.15 },
    leg: 0.17,
    stance: 0.17,
  },
  crumb: {
    pts: [[-0.44, -0.02], [-0.56, -0.38], [-0.42, -0.8], [-0.06, -1], [0.34, -0.92], [0.56, -0.52], [0.46, -0.04], [0, 0.03]],
    color: C.white,
    face: { x: 0, y: -0.55, s: 0.15, gap: 0.21 },
    leg: 0.22,
    stance: 0.2,
  },
};

/* ---------- faces ---------- */

export function drawFace(a: Art, x: number, y: number, s: number, gap: number, f: Face, skin: string, rot = 0) {
  const at = (px: number, py: number): P => rotate([[x + px, y + py]], rot, [x, y])[0];
  const map = (p: P[]) => rotate(p.map(([u, v]) => [x + u, y + v] as P), rot, [x, y]);
  const pen = Math.max(2.4, Math.min(a.pen * 0.85, s * 0.3));
  const look = f.look ?? [0, 0];
  const eyes = f.eyes ?? "open";

  for (const side of [-1, 1] as const) {
    const ex = side * gap;
    const ey = side === 1 ? -s * 0.06 : s * 0.04;
    const k = side === -1 ? 1.1 : 0.97;
    const rx = s * 0.86 * k;
    const ry = s * 1.08 * k;
    const kind = eyes === "wink" ? (side === 1 ? "happy" : "open") : eyes;
    if (kind === "open" || kind === "wide" || kind === "half" || kind === "tired") {
      const grow = kind === "wide" ? 1.24 : 1;
      a.shape(map(ellipse(ex, ey, rx * grow, ry * grow)), { fill: C.white, w: pen });
      const pr = s * (kind === "wide" ? 0.27 : 0.42);
      const low = kind === "half" || kind === "tired" ? 0.34 : 0;
      const px = ex + look[0] * (rx * grow - pr) * 0.72;
      const py = ey + Math.max(low * ry, look[1] * (ry * grow - pr) * 0.72);
      a.paint(map(ellipse(px, py, pr, pr * 1.06)), C.ink, { wob: 0.2 });
      if (low) {
        // Heavy lid: skin over the top half, then the lid line.
        const lid = map([[ex - rx * 1.04, ey + ry * 0.02], [ex + rx * 1.04, ey + ry * 0.02 - (kind === "tired" ? side * s * 0.2 : 0)]]);
        const dome = map(ellipse(ex, ey, rx * 1.0, ry * 1.0, 180, 360));
        a.paint(dome, skin, { wob: 0 });
        a.ink(map(ellipse(ex, ey, rx, ry, 180, 360)), { w: pen });
        a.ink(lid, { w: pen * 1.15 });
        if (kind === "tired") a.ink(map(ellipse(ex, ey + s * 0.35, rx * 1.05, ry * 1.12, 40, 140)), { w: pen * 0.65 });
      }
    } else if (kind === "sleep") {
      a.ink(map(ellipse(ex, ey - s * 0.1, rx * 0.95, ry * 0.6, 15, 165)), { w: pen * 1.15 });
    } else if (kind === "happy") {
      a.ink(map(ellipse(ex, ey + s * 0.45, rx * 0.95, ry * 0.95, 200, 340)), { w: pen * 1.2 });
    } else if (kind === "squint") {
      const t = -side;
      a.ink(map([[ex - t * s * 0.7, ey - s * 0.62], [ex + t * s * 0.6, ey], [ex - t * s * 0.7, ey + s * 0.6]]), { w: pen * 1.2 });
    } else if (kind === "dot") {
      a.paint(map(ellipse(ex + look[0] * s * 0.3, ey + look[1] * s * 0.3, s * 0.36, s * 0.46)), C.ink, { wob: 0.2 });
    } else if (kind === "dizzy") {
      const p: P[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * Math.PI * 4.6;
        p.push([ex + Math.cos(t) * s * 0.055 * t, ey + Math.sin(t) * s * 0.06 * t]);
      }
      a.ink(map(p), { w: pen * 0.85 });
    } else if (kind === "hearts") {
      a.shape(map(heart(ex, ey, s * 1.1)), { fill: C.red, w: pen * 0.8, grain: false });
    }
    drawBrow(a, f.brows ?? "none", map, ex, ey - ry * (eyes === "wide" ? 1.45 : 1.2), s, side, pen);
  }

  drawMouth(a, f.mouth ?? "smile", map, s, pen);

  if (f.blush !== false) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const bx = side * (gap + s * 1.25) + (i - 1) * s * 0.34;
        a.ink(map([[bx + s * 0.13, s * 1.12], [bx - s * 0.13, s * 1.62]]), { w: pen * 0.62, color: C.red, opacity: 0.75, wob: 0.3 });
      }
    }
  }
  if (f.sweat) {
    for (let i = 0; i < f.sweat; i++) {
      const [dx, dy] = at(gap + s * (2 + i * 0.55), -s * (1.7 - i * 1.5));
      a.shape(drop(dx, dy, s * (0.62 - i * 0.08), 14), { fill: C.sky, w: pen * 0.75, grain: false });
    }
  }
  if (f.tears) {
    for (const side of [-1, 1]) {
      const tx = side * gap;
      const run = map([[tx - s * 0.36, s * 0.95], [tx + s * 0.36, s * 0.95], [tx + s * 0.46, s * 3.1], [tx - s * 0.46, s * 3.1]]);
      a.paint(run, C.sky, { wob: 0.4 });
      a.ink([run[0], run[3]], { w: pen * 0.65 });
      a.ink([run[1], run[2]], { w: pen * 0.65 });
    }
  }
  if (f.steam) {
    for (const side of [-1, 1]) {
      const bx = side * (gap + s * 3.4);
      a.shape(map(cloudPts(bx, -s * 2.6, s * 1.7, s * 1.1)), { fill: C.white, w: pen * 0.8 });
    }
  }
}

function drawBrow(a: Art, b: Brows, map: (p: P[]) => P[], x: number, y: number, s: number, side: number, pen: number) {
  if (b === "none") return;
  const w = s * 0.95;
  // dy at the inner end and the outer end; negative is up.
  let inner = 0;
  let outer = 0;
  let lift = -s * 0.42;
  if (b === "angry") [inner, outer, lift] = [s * 0.62, -s * 0.3, -s * 0.3];
  if (b === "worried") [inner, outer] = [-s * 0.45, s * 0.3];
  if (b === "up") lift = -s * 0.85;
  if (b === "raised") {
    if (side === 1) lift = -s * 1.05;
    else [inner, lift] = [s * 0.2, -s * 0.2];
  }
  const mid = b === "up" || (b === "raised" && side === 1) ? -s * 0.32 : 0;
  a.ink(spline(map([[x - side * w, y + lift + inner], [x, y + lift + (inner + outer) / 2 + mid], [x + side * w, y + lift + outer]])), { w: pen * 1.55, taper: 0.3 });
}

function drawMouth(a: Art, m: Mouth, map: (p: P[]) => P[], eye: number, pen: number) {
  const s = eye * 1.12;
  const y = s * 1.72;
  const line = (p: P[], w = 1.15) => a.ink(spline(map(p)), { w: pen * w });
  const hole = (p: P[], tongue?: P[]) => {
    const pts = map(spline(p, true));
    a.paint(pts, C.ink, { wob: 0.3 });
    if (tongue) a.paint(map(spline(tongue, true)), C.red, { wob: 0.3 });
    a.ink(pts, { w: pen, closed: true });
  };
  switch (m) {
    case "smile":
      return line([[-s * 1.0, y - s * 0.3], [-s * 0.6, y + s * 0.12], [0, y + s * 0.3], [s * 0.62, y + s * 0.08], [s * 1.0, y - s * 0.38]]);
    case "smirk":
      line([[-s * 0.7, y + s * 0.12], [s * 0.2, y + s * 0.2], [s * 1.05, y - s * 0.42]]);
      return line([[s * 0.9, y - s * 0.68], [s * 1.12, y - s * 0.4], [s * 1.24, y - s * 0.14]], 0.8);
    case "frown":
      return line([[-s * 0.95, y + s * 0.5], [-s * 0.55, y + s * 0.06], [0, y - s * 0.1], [s * 0.58, y + s * 0.08], [s * 0.95, y + s * 0.52]]);
    case "flat":
      return line([[-s * 0.85, y + s * 0.02], [s * 0.85, y - s * 0.06]]);
    case "slant":
      return line([[-s * 0.8, y + s * 0.28], [0, y + s * 0.02], [s * 0.85, y - s * 0.16]]);
    case "wobble":
      return line([[-s * 1.05, y + s * 0.16], [-s * 0.62, y - s * 0.2], [-s * 0.2, y + s * 0.2], [s * 0.2, y - s * 0.18], [s * 0.62, y + s * 0.2], [s * 1.05, y - s * 0.12]]);
    case "oh":
      return hole([[-s * 0.32, y], [0, y - s * 0.42], [s * 0.34, y], [0, y + s * 0.5]]);
    case "grin": {
      const pts = map(spline([[-s * 1.2, y - s * 0.35], [0, y - s * 0.16], [s * 1.2, y - s * 0.42], [s * 0.82, y + s * 0.42], [0, y + s * 0.72], [-s * 0.82, y + s * 0.44]], true));
      a.shape(pts, { fill: C.white, w: pen });
      a.ink(map([[-s * 1.0, y + s * 0.12], [0, y + s * 0.24], [s * 1.0, y + s * 0.08]]), { w: pen * 0.6 });
      for (const t of [-0.5, 0, 0.5]) a.ink(map([[t * s, y - s * 0.2], [t * s, y + s * 0.6]]), { w: pen * 0.6, wob: 0.3 });
      return;
    }
    case "grit": {
      const pts = map(spline([[-s * 1.1, y - s * 0.32], [0, y - s * 0.42], [s * 1.1, y - s * 0.34], [s * 1.18, y + s * 0.3], [0, y + s * 0.4], [-s * 1.16, y + s * 0.34]], true));
      a.shape(pts, { fill: C.white, w: pen });
      a.ink(map([[-s * 1.1, y], [s * 1.1, y - s * 0.04]]), { w: pen * 0.6, wob: 0.4 });
      for (const t of [-0.6, 0, 0.6]) a.ink(map([[t * s, y - s * 0.36], [t * s, y + s * 0.34]]), { w: pen * 0.6, wob: 0.3 });
      return;
    }
    case "laugh":
      return hole(
        [[-s * 1.15, y - s * 0.42], [0, y - s * 0.28], [s * 1.15, y - s * 0.48], [s * 0.72, y + s * 0.6], [0, y + s * 0.95], [-s * 0.72, y + s * 0.62]],
        [[-s * 0.5, y + s * 0.5], [0, y + s * 0.28], [s * 0.5, y + s * 0.5], [0, y + s * 0.86]],
      );
    case "yell":
      return hole(
        [[-s * 0.75, y - s * 0.32], [0, y - s * 0.62], [s * 0.78, y - s * 0.34], [s * 1.02, y + s * 0.62], [0, y + s * 1.12], [-s * 1.0, y + s * 0.66]],
        [[-s * 0.6, y + s * 0.7], [0, y + s * 0.36], [s * 0.6, y + s * 0.68], [0, y + s * 1]],
      );
    case "tongue": {
      line([[-s * 0.95, y - s * 0.2], [0, y + s * 0.16], [s * 0.95, y - s * 0.26]]);
      const t = map(spline([[s * 0.1, y + s * 0.1], [s * 0.62, y - s * 0.02], [s * 0.72, y + s * 0.62], [s * 0.4, y + s * 0.84], [s * 0.12, y + s * 0.62]], true));
      return a.shape(t, { fill: C.red, w: pen * 0.8, grain: false });
    }
  }
}

/* ---------- small shapes shared with the props ---------- */

export function heart(x: number, y: number, s: number): P[] {
  return spline(
    [[x, y + s * 0.95], [x - s * 0.62, y + s * 0.38], [x - s * 0.98, y - s * 0.22], [x - s * 0.62, y - s * 0.76], [x - s * 0.16, y - s * 0.62], [x, y - s * 0.3], [x + s * 0.18, y - s * 0.66], [x + s * 0.66, y - s * 0.74], [x + s * 0.96, y - s * 0.18], [x + s * 0.6, y + s * 0.42]],
    true,
  );
}

export function drop(x: number, y: number, s: number, rot = 0): P[] {
  return rotate(spline([[x, y - s * 1.25], [x + s * 0.46, y - s * 0.25], [x + s * 0.68, y + s * 0.4], [x, y + s * 0.95], [x - s * 0.68, y + s * 0.4], [x - s * 0.44, y - s * 0.25]], true), rot, [x, y]);
}

export function cloudPts(x: number, y: number, rx: number, ry: number): P[] {
  const out: P[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      const a = a0 + (t * Math.PI * 2) / n;
      const puff = 1 + 0.26 * Math.sin(t * Math.PI);
      out.push([x + Math.cos(a) * rx * 0.84 * puff, y + Math.sin(a) * ry * 0.84 * puff]);
    }
  }
  return out;
}

/* ---------- bodies ---------- */

/** Draws a character and returns handy anchor points in page coordinates. */
export function blob(a: Art, who: Who, o: Pose) {
  const b = CAST[who];
  const h = o.h;
  const sq = o.squash ?? 1;
  const legs = o.legs ?? "stand";
  const legLen = legs === "none" || legs === "sit" ? 0 : b.leg * h * (legs === "dangle" ? 1.15 : 1);
  const base = o.y - (legs === "dangle" ? 0 : legLen);
  const dir = o.flip ? -1 : 1;
  const mid: P = [o.x, base - h * 0.5];
  const color = o.color ?? b.color;
  const T = (u: number, v: number): P =>
    rotate([[o.x + dir * u * h * sq, base + (v * h) / sq]], o.rot ?? 0, mid)[0];
  const outline = spline(b.pts.map(([u, v]) => T(u, v)), true);
  const small = h < 130;
  const pen = small ? Math.max(4.5, a.pen * 0.75) : a.pen;

  /** Left and right edge of the body at a height, in local units. */
  const raw = spline(b.pts, true);
  const span = (v: number): [number, number] => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < raw.length; i++) {
      const p = raw[i];
      const q = raw[(i + 1) % raw.length];
      if (p[1] > v !== q[1] > v) {
        const x = p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
    }
    return [lo, hi];
  };

  const arm = (arm: Arm, side: -1 | 1) => {
    const v = -(arm.at ?? 0.36);
    const [lo, hi] = span(v);
    const u = (side * dir === -1 ? lo : hi) * (arm.behind ? 0.8 : 0.93);
    const from = T(u, v);
    const d = dist(from, arm.to) || 1;
    const m = lerp(from, arm.to, 0.5);
    const bow = arm.bend ?? 0;
    const elbow: P = [m[0] - ((arm.to[1] - from[1]) / d) * bow, m[1] + ((arm.to[0] - from[0]) / d) * bow];
    a.curve([from, elbow, arm.to], { w: pen * 1.05, taper: 0.15 });
    const hr = Math.max(small ? 6 : 11, Math.min(20, h * 0.05));
    const tip: P = [arm.to[0] - elbow[0], arm.to[1] - elbow[1]];
    const tl = Math.hypot(tip[0], tip[1]) || 1;
    if (arm.hand === "point") {
      a.ink([arm.to, [arm.to[0] + (tip[0] / tl) * hr * 2.5, arm.to[1] + (tip[1] / tl) * hr * 2.5]], { w: pen * 1.1, taper: 0.1 });
    }
    if (arm.hand !== "none") a.shape(ellipse(arm.to[0], arm.to[1], hr, hr * 0.94), { fill: color, w: pen * 0.8, grain: false, slip: 0.5 });
  };

  if (o.left?.behind) arm(o.left, -1);
  if (o.right?.behind) arm(o.right, 1);

  // Legs go behind the body, except when sitting.
  const drawLegs = () => {
    const st = b.stance;
    const foot = h * 0.1;
    for (const side of [-1, 1]) {
      const hip = T(side * st * dir, -0.03);
      if (legs === "sit") {
        // Legs stick out to the front, the near one lower than the far one.
        const near = side * dir === -1;
        const from = T(near ? 0.06 : b.stance * 1.1, 0)[0];
        const gy = o.y + (near ? h * 0.07 : -h * 0.03);
        const heel: P = [T(b.pts[b.pts.length - 2][0], 0)[0] + dir * h * (near ? 0.2 : 0.3), gy];
        a.curve([[from, gy - h * 0.035], [lerp([from, 0], heel, 0.55)[0], gy - h * 0.03], heel], { w: pen * 1.05, taper: 0.1 });
        a.line([heel[0], heel[1] + 3], [heel[0] + dir * foot * 0.4, heel[1] - foot * 1.05], { w: pen * 1.3, taper: 0.1 });
        continue;
      }
      let ground: P = [hip[0] + side * h * 0.02, o.y];
      let knee: P = lerp(hip, ground, 0.5);
      if (legs === "walk") {
        ground = [hip[0] + side * h * 0.1, o.y - (side === -dir ? h * 0.03 : 0)];
        knee = [lerp(hip, ground, 0.5)[0] + dir * h * 0.03, lerp(hip, ground, 0.5)[1]];
      }
      if (legs === "run") {
        ground = [hip[0] + side * h * 0.24, o.y - (side === -dir ? h * 0.12 : 0)];
        knee = [hip[0] + side * h * 0.12 + dir * h * 0.05, hip[1] + h * 0.05];
      }
      if (legs === "dangle") {
        ground = [hip[0] + side * h * 0.05, hip[1] + legLen];
        knee = [hip[0] - side * h * 0.02, hip[1] + legLen * 0.5];
      }
      a.curve([hip, knee, ground], { w: pen * 1.05, taper: 0.1 });
      const toe = legs === "stand" ? side : dir;
      a.line([ground[0] - toe * 2, ground[1]], [ground[0] + toe * foot, ground[1] + (legs === "dangle" ? foot * 0.4 : 0)], { w: pen * 1.3, taper: 0.1 });
    }
  };

  if (legs !== "none" && legs !== "sit") drawLegs();
  a.shape(outline, { fill: color, w: pen });
  if (legs === "sit") drawLegs();

  // Marks that tell the cast apart.
  if (who === "dollop") {
    for (const [u, len, lean] of [[-0.13, 0.12, -0.05], [-0.04, 0.17, 0.02], [0.06, 0.13, 0.09]]) {
      const v = -0.975 + Math.abs(u + 0.05) * 0.18;
      a.curve([T(u, v), T(u + lean * 0.4, v - len * 0.55), T(u + lean, v - len)], { w: pen * 0.8, taper: 0.6 });
    }
  }
  if (who === "twill") {
    for (const [u, v, l] of [[-0.17, -0.985, 0.075], [-0.1, -0.985, 0.095], [-0.02, -0.965, 0.075]]) {
      a.curve([T(u, v), T(u + 0.035, v + l * 0.5), T(u + 0.09, v + l)], { w: pen * 0.7, taper: 0.6 });
    }
    for (const v of [-0.13, -0.24, -0.35]) {
      const [lo, hi] = span(v);
      a.curve([T(lo * 0.94, v), T(0, v + 0.035), T(hi * 0.94, v - 0.005)], { w: pen * 1.5, color: C.white, taper: 0.1 });
      a.curve([T(lo * 0.94, v - 0.022), T(0, v + 0.013), T(hi * 0.94, v - 0.027)], { w: pen * 0.5 });
    }
  }
  if (who === "lump") {
    for (const [u, v] of [[-0.52, -0.2], [-0.42, -0.13], [-0.58, -0.12], [0.5, -0.22], [0.6, -0.15], [0.44, -0.13]]) {
      const [x, y] = T(u, v);
      a.paint(ellipse(x, y, h * 0.017, h * 0.014), C.ink, { wob: 0.1, opacity: 0.6 });
    }
  }
  if (who === "nib") {
    for (const [u, v, r] of [[0.02, -0.76, 0.032], [0.13, -0.86, 0.024], [0.1, -0.7, 0.02]]) {
      const [x, y] = T(u, v);
      a.ink(ellipse(x, y, r * h, r * h * 0.9), { closed: true, w: pen * 0.5, opacity: 0.8 });
    }
  }
  if (who === "crumb") {
    const [x, y] = T(0.02, -0.99);
    a.curve([[x, y], [x + h * 0.03, y - h * 0.16], [x + h * 0.17, y - h * 0.2], [x + h * 0.14, y - h * 0.06], [x + h * 0.02, y - h * 0.13]], { w: pen * 0.75, taper: 0.3 });
  }

  const f = b.face;
  const turn = o.turn ?? 0;
  const centre = T(f.x + dir * turn * f.gap * 0.95, f.y + (o.nod ?? 0));
  if (o.face) drawFace(a, centre[0], centre[1], f.s * h, f.gap * h * (1 - Math.abs(turn) * 0.12), o.face, color, o.rot ?? 0);

  if (o.left && !o.left.behind) arm(o.left, -1);
  if (o.right && !o.right.behind) arm(o.right, 1);

  return { at: T, top: T(0, -1), base: T(0, 0), face: centre, outline };
}
