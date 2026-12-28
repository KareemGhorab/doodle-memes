/** Reusable bits of scenery: bubbles, paper, boxes, flames, plants. */
import { cloudPts } from "./cast";
import { Art, C, bounds, dist, ellipse, lerp, poly, rect, rotate, spline, type P } from "./hand";

/** Rounded bubble outline; the tail pokes out toward `tip`. */
export function bubblePts(x: number, y: number, w: number, h: number, tip?: P, tail = 46): P[] {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const pts: P[] = [];
  const n = 96;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pts.push([cx + (Math.sign(c) * Math.pow(Math.abs(c), 0.55) * w) / 2, cy + (Math.sign(s) * Math.pow(Math.abs(s), 0.55) * h) / 2]);
  }
  if (!tip) return pts;
  // Where the line from the centre to the tip leaves the bubble.
  let best = 0;
  let bd = Infinity;
  const dir = Math.atan2((tip[1] - cy) / h, (tip[0] - cx) / w);
  pts.forEach((p, i) => {
    const d = Math.abs(Math.atan2(Math.sin(Math.atan2((p[1] - cy) / h, (p[0] - cx) / w) - dir), Math.cos(Math.atan2((p[1] - cy) / h, (p[0] - cx) / w) - dir)));
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  const root = pts[best];
  const out: P[] = [];
  let placed = false;
  for (let k = 0; k < n; k++) {
    const p = pts[(best + n / 2 + k) % n];
    if (dist(p, root) < tail / 2) {
      if (!placed) {
        out.push(tip);
        placed = true;
      }
      continue;
    }
    out.push(p);
  }
  return out;
}

export function bubble(a: Art, x: number, y: number, w: number, h: number, tip?: P, o: { fill?: string; tail?: number; w?: number } = {}) {
  a.shape(bubblePts(x, y, w, h, tip, o.tail), { fill: o.fill ?? C.white, w: o.w });
}

export function thought(a: Art, x: number, y: number, w: number, h: number, tip: P, fill: string = C.white) {
  const c: P = [x + w / 2, y + h / 2];
  const n = 11;
  const pts: P[] = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      const g = ((i + t) / n) * Math.PI * 2;
      const puff = 1 + 0.13 * Math.sin(t * Math.PI);
      const cos = Math.cos(g);
      const sin = Math.sin(g);
      pts.push([c[0] + ((Math.sign(cos) * Math.pow(Math.abs(cos), 0.7) * w) / 2) * 0.92 * puff, c[1] + ((Math.sign(sin) * Math.pow(Math.abs(sin), 0.7) * h) / 2) * 0.9 * puff]);
    }
  }
  a.shape(pts, { fill });
  // Two puffs leading to the thinker.
  let edge = pts[0];
  for (const p of pts) if (dist(p, tip) < dist(edge, tip)) edge = p;
  a.shape(ellipse(...lerp(edge, tip, 0.34), 19, 15), { fill, w: a.pen * 0.85 });
  a.shape(ellipse(...lerp(edge, tip, 0.76), 11, 9), { fill, w: a.pen * 0.8 });
}

/** Cardboard box with tape. */
export function parcel(a: Art, x: number, y: number, w: number, h: number, o: { fill?: string; rot?: number; depth?: number } = {}) {
  const d = o.depth ?? 46;
  const c: P = [x + w / 2, y + h / 2];
  const R = (p: P[]) => rotate(p, o.rot ?? 0, c);
  const fill = o.fill ?? C.kraft;
  a.shape(R(poly([[x, y], [x + d, y - d * 0.7], [x + w + d, y - d * 0.7], [x + w, y]], 4)), { fill: C.paper });
  a.shape(R(poly([[x + w, y], [x + w + d, y - d * 0.7], [x + w + d, y + h - d * 0.7], [x + w, y + h]], 4)), { fill });
  a.hatch(R([[x + w, y], [x + w + d, y - d * 0.7], [x + w + d, y + h - d * 0.7], [x + w, y + h]]), { angle: 60, gap: 15, w: 4, opacity: 0.35 });
  a.shape(R(rect(x, y, w, h, 6)), { fill });
  a.line(R([[x + w * 0.45 + d, y - d * 0.68]])[0], R([[x + w * 0.45, y]])[0], { w: 5 });
  a.line(R([[x + w * 0.56 + d, y - d * 0.68]])[0], R([[x + w * 0.56, y]])[0], { w: 5 });
}

export function flame(a: Art, x: number, y: number, s: number, o: { w?: number } = {}) {
  const lean = a.rand(-0.1, 0.1);
  const f = (k: number, dy: number): P[] =>
    spline(
      [[x - 0.42 * s * k, y - 0.12 * s * k + dy], [x - 0.5 * s * k, y - 0.46 * s * k + dy], [x - 0.24 * s * k, y - 0.72 * s * k + dy], [x + lean * s, y - 1.18 * s * k + dy], [x + 0.14 * s * k, y - 0.78 * s * k + dy], [x + 0.32 * s * k, y - 0.88 * s * k + dy], [x + 0.5 * s * k, y - 0.42 * s * k + dy], [x + 0.36 * s * k, y - 0.08 * s * k + dy], [x, y + dy]],
      true,
    );
  a.shape(f(1, 0), { fill: C.red, w: o.w });
  a.shape(f(0.52, -2), { fill: C.butter, w: (o.w ?? a.pen) * 0.6, grain: false });
}

export function cloud(a: Art, x: number, y: number, rx: number, ry: number, fill: string = C.white, w?: number) {
  a.shape(cloudPts(x, y, rx, ry), { fill, w });
}

export function star(x: number, y: number, r: number, inner = 0.48, n = 5, rot = -90): P[] {
  const p: P[] = [];
  for (let i = 0; i < n * 2; i++) {
    const g = ((rot + (i * 180) / n) * Math.PI) / 180;
    const k = i % 2 ? r * inner : r;
    p.push([x + Math.cos(g) * k, y + Math.sin(g) * k]);
  }
  return poly(p, r * 0.12);
}

/** Crescent, open to the right. */
export function moon(x: number, y: number, r: number): P[] {
  return rotate([...ellipse(x, y, r, r, 62, 298), ...ellipse(x + r * 0.62, y, r * 0.9, r * 0.9, 258, 102)], -18, [x, y]);
}

/** Short lines bursting outward from a point. */
export function burst(a: Art, x: number, y: number, r0: number, r1: number, n = 8, from = 0, to = 360, w = 7, color: string = C.ink) {
  for (let i = 0; i < n; i++) {
    const g = ((from + ((to - from) * i) / (to - from >= 360 ? n : n - 1)) * Math.PI) / 180;
    const k = a.rand(0.88, 1.1);
    a.line([x + Math.cos(g) * r0, y + Math.sin(g) * r0], [x + Math.cos(g) * r1 * k, y + Math.sin(g) * r1 * k], { w, color });
  }
}

/** A sheet of paper with a folded corner. */
export function sheet(a: Art, x: number, y: number, w: number, h: number, o: { rot?: number; lines?: number; fold?: number; fill?: string } = {}) {
  const f = o.fold ?? Math.min(w, h) * 0.16;
  const c: P = [x + w / 2, y + h / 2];
  const R = (p: P[]) => rotate(p, o.rot ?? 0, c);
  a.shape(R(poly([[x, y], [x + w - f, y], [x + w, y + f], [x + w, y + h], [x, y + h]], 5)), { fill: o.fill ?? C.white });
  if (f > 0) a.shape(R(poly([[x + w - f, y], [x + w, y + f], [x + w - f * 0.92, y + f * 0.94]], 3)), { fill: C.grey, w: a.pen * 0.75, grain: false });
  for (let i = 0; i < (o.lines ?? 0); i++) {
    const ly = y + h * (0.3 + (i * 0.6) / (o.lines ?? 1));
    a.ink(R([[x + w * 0.16, ly], [x + w * a.rand(0.62, 0.86), ly]]), { w: a.pen * 0.55, color: C.mid });
  }
}

/** Ground: one long line with a few scratches under it. */
export function ground(a: Art, y: number, x0 = 40, x1 = a.w - 40, o: { tufts?: boolean } = {}) {
  a.curve([[x0, y + 3], [lerp([x0, y], [x1, y], 0.35)[0], y - 3], [lerp([x0, y], [x1, y], 0.7)[0], y + 4], [x1, y]], { w: a.pen });
  const n = Math.round((x1 - x0) / 210);
  for (let i = 0; i < n; i++) {
    const x = a.rand(x0 + 20, x1 - 60);
    if (o.tufts) {
      for (const d of [-9, 0, 10]) a.curve([[x + d * 0.4, y + 2], [x + d * 1.1, y - 16 - (d === 0 ? 8 : 0)]], { w: 5 });
    } else a.line([x, y + 18], [x + a.rand(28, 60), y + 17], { w: 5 });
  }
}

/** Speed or shake marks: a few parallel arcs. */
export function whoosh(a: Art, x: number, y: number, len: number, n = 3, gap = 24, ang = 0, w = 6) {
  for (let i = 0; i < n; i++) {
    const l = len * a.rand(0.65, 1.05);
    const p = rotate([[x, y + i * gap], [x + l / 2, y + i * gap - 3], [x + l, y + i * gap]], ang, [x, y]);
    a.curve(p, { w });
  }
}

export function plant(a: Art, x: number, y: number, h: number, o: { wilt?: boolean; flower?: string } = {}) {
  const top: P = o.wilt ? [x + h * 0.42, y - h * 0.5] : [x + h * 0.04, y - h];
  const stem = o.wilt
    ? spline([[x, y], [x + 2, y - h * 0.55], [x + h * 0.16, y - h * 0.8], [x + h * 0.36, y - h * 0.72], top])
    : spline([[x, y], [x - h * 0.05, y - h * 0.4], [x + h * 0.03, y - h * 0.75], top]);
  a.ink(stem, { w: a.pen });
  const leaf = (px: number, py: number, l: number, g: number) => {
    const p = rotate(spline([[px, py], [px + l * 0.45, py - l * 0.26], [px + l, py], [px + l * 0.45, py + l * 0.22]], true), g, [px, py]);
    a.shape(p, { fill: o.wilt ? C.kraft : C.sage, w: a.pen * 0.8 });
  };
  leaf(x, y - h * 0.32, h * 0.3, o.wilt ? 58 : -24);
  leaf(x - 2, y - h * 0.45, h * 0.28, o.wilt ? 128 : 206);
  if (o.flower) {
    for (let i = 0; i < 6; i++) {
      const g = (i / 6) * 360 + (o.wilt ? 20 : 0);
      const r = h * 0.12;
      const c: P = [top[0] + Math.cos((g * Math.PI) / 180) * r, top[1] + Math.sin((g * Math.PI) / 180) * r];
      a.shape(rotate(ellipse(c[0], c[1], r * 0.86, r * 0.6), g, c), { fill: o.flower, w: a.pen * 0.75, grain: false });
    }
    a.shape(ellipse(top[0], top[1], h * 0.075), { fill: C.butter, w: a.pen * 0.75, grain: false });
  }
}

export function zzz(a: Art, x: number, y: number, s: number, color: string = C.ink) {
  [[0, 0, 0.55], [0.75, -0.8, 0.78], [1.7, -1.85, 1.08]].forEach(([dx, dy, k]) => {
    const [px, py, w] = [x + dx * s, y + dy * s, s * k * 0.75];
    a.ink([[px, py], [px + w, py - 2], [px + 3, py + w], [px + w * 1.04, py + w - 2]], { w: Math.max(5, s * 0.15 * k), color, taper: 0.15 });
  });
}

/** Hand-lettered digits and marks, as strokes in a unit box 0..1. */
const GLYPHS: Record<string, { p: P[]; line?: boolean }[]> = {
  "0": [{ p: [[0.5, 0], [0.12, 0.3], [0.14, 0.75], [0.5, 1], [0.86, 0.72], [0.86, 0.28], [0.48, 0]] }],
  "1": [{ p: [[0.25, 0.24], [0.56, 0], [0.55, 1]], line: true }],
  "2": [{ p: [[0.14, 0.26], [0.4, 0], [0.8, 0.16], [0.7, 0.5], [0.15, 1]] }, { p: [[0.15, 1], [0.9, 0.97]], line: true }],
  "3": [{ p: [[0.18, 0.1], [0.62, 0.02], [0.76, 0.26], [0.42, 0.46]] }, { p: [[0.42, 0.46], [0.84, 0.62], [0.72, 0.94], [0.3, 1], [0.1, 0.84]] }],
  "4": [{ p: [[0.62, 1], [0.66, 0], [0.1, 0.66], [0.92, 0.64]], line: true }],
  "5": [{ p: [[0.82, 0.02], [0.26, 0.04], [0.2, 0.44]], line: true }, { p: [[0.2, 0.44], [0.6, 0.38], [0.84, 0.64], [0.6, 0.96], [0.14, 0.92]] }],
  "?": [{ p: [[0.14, 0.24], [0.42, 0], [0.82, 0.18], [0.72, 0.42], [0.48, 0.54], [0.46, 0.72]] }, { p: [[0.45, 0.93], [0.49, 0.99]], line: true }],
  "!": [{ p: [[0.5, 0], [0.48, 0.68]], line: true }, { p: [[0.47, 0.92], [0.5, 0.99]], line: true }],
  "+": [{ p: [[0.5, 0.12], [0.49, 0.9]], line: true }, { p: [[0.1, 0.52], [0.9, 0.49]], line: true }],
  "=": [{ p: [[0.1, 0.34], [0.9, 0.32]], line: true }, { p: [[0.1, 0.68], [0.9, 0.66]], line: true }],
  ":": [{ p: [[0.48, 0.28], [0.52, 0.33]], line: true }, { p: [[0.48, 0.74], [0.52, 0.79]], line: true }],
  x: [{ p: [[0.08, 0.08], [0.92, 0.94]], line: true }, { p: [[0.9, 0.06], [0.1, 0.92]], line: true }],
  v: [{ p: [[0.04, 0.55], [0.36, 0.95], [0.98, 0.02]], line: true }],
};

export function glyph(a: Art, ch: string, x: number, y: number, w: number, h: number, o: { w?: number; color?: string; rot?: number } = {}) {
  for (const s of GLYPHS[ch] ?? []) {
    const pts = rotate(s.p.map(([u, v]) => [x + u * w, y + v * h] as P), o.rot ?? 0, [x + w / 2, y + h / 2]);
    a.ink(s.line ? pts : spline(pts), { w: o.w ?? 10, color: o.color, taper: 0.15 });
  }
}

/** Arrow with a curved shaft. */
export function arrow(a: Art, p: P[], o: { w?: number; color?: string; head?: number } = {}) {
  const c = spline(p);
  a.ink(c, { w: o.w, color: o.color, taper: 0.1 });
  const end = c[c.length - 1];
  const back = c[Math.max(0, c.length - 5)];
  const g = (Math.atan2(end[1] - back[1], end[0] - back[0]) * 180) / Math.PI;
  const s = o.head ?? 34;
  a.ink(rotate([[end[0] - s, end[1] - s * 0.7], end, [end[0] - s, end[1] + s * 0.7]], g, end), { w: o.w, color: o.color, taper: 0.1 });
}

/** Wooden board with grain lines. */
export function plank(a: Art, pts: P[], fill: string = C.kraft) {
  a.shape(pts, { fill });
  const b = bounds(pts);
  for (let i = 0; i < 2; i++) {
    const y = b.y0 + b.h * (0.18 + i * 0.66);
    const x = b.x0 + b.w * a.rand(0.06, 0.6);
    a.line([x, y], [x + b.w * 0.16, y + 1], { w: 4, opacity: 0.5 });
  }
}
