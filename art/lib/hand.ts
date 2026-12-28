/**
 * The drawing hand: seeded wobble, pressure-sensitive ink lines and flat crayon
 * fills, written straight to SVG. No fonts, no filters, no external files.
 */
export type P = [number, number];

export const C = {
  ink: "#333333",
  white: "#ffffff",
  paper: "#f0efef",
  grey: "#e5e5e5",
  mid: "#9a9a9a",
  red: "#d64545",
  // The crayon box. Keep it to these.
  butter: "#f7d774",
  sage: "#abcb9b",
  sky: "#abd1e4",
  clay: "#eea98c",
  kraft: "#e4c799",
  night: "#4a5069",
} as const;

export type Rand = () => number;

export function rng(seed: string): Rand {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 1D noise in -1..1, one lattice point per unit. */
function noise(r: Rand): (s: number) => number {
  const v: number[] = [];
  const at = (i: number) => {
    while (v.length <= i) v.push(r() * 2 - 1);
    return v[i];
  };
  return (s) => {
    const i = Math.floor(s);
    const f = s - i;
    const t = f * f * (3 - 2 * f);
    return at(i) * (1 - t) + at(i + 1) * t;
  };
}

/* ---------- geometry ---------- */

export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function rotate(pts: P[], deg: number, c: P): P[] {
  const a = (deg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return pts.map(([x, y]) => [
    c[0] + (x - c[0]) * cos - (y - c[1]) * sin,
    c[1] + (x - c[0]) * sin + (y - c[1]) * cos,
  ]);
}

export const shift = (pts: P[], dx: number, dy: number): P[] => pts.map(([x, y]) => [x + dx, y + dy]);

/** Catmull-Rom through the points, as a dense polyline. */
export function spline(p: P[], closed = false, seg = 14): P[] {
  const n = p.length;
  const get = (i: number): P => (closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const out: P[] = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 0; k < seg; k++) {
      const t = k / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}

export function ellipse(cx: number, cy: number, rx: number, ry = rx, from = 0, to = 360): P[] {
  const out: P[] = [];
  const n = 48;
  const full = Math.abs(to - from) >= 360;
  for (let i = 0; i < (full ? n : n + 1); i++) {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
}

/** Polygon with softly rounded corners. */
export function poly(p: P[], r = 10, closed = true): P[] {
  const n = p.length;
  const out: P[] = [];
  for (let i = 0; i < n; i++) {
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(p[i]);
      continue;
    }
    const prev = p[(i - 1 + n) % n];
    const next = p[(i + 1) % n];
    const a = lerp(p[i], prev, Math.min(0.45, r / (dist(p[i], prev) || 1)));
    const b = lerp(p[i], next, Math.min(0.45, r / (dist(p[i], next) || 1)));
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      out.push(lerp(lerp(a, p[i], t), lerp(p[i], b, t), t));
    }
  }
  return out;
}

export const rect = (x: number, y: number, w: number, h: number, r = 12): P[] =>
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

function resample(p: P[], step: number, closed: boolean): P[] {
  const src = closed ? [...p, p[0]] : p;
  let total = 0;
  for (let i = 1; i < src.length; i++) total += dist(src[i - 1], src[i]);
  const n = Math.max(2, Math.round(total / step));
  const gap = total / n;
  const out: P[] = [src[0]];
  let acc = 0;
  for (let i = 1; i < src.length; i++) {
    const d = dist(src[i - 1], src[i]);
    if (d === 0) continue;
    let at = gap - acc;
    while (at <= d + 1e-6) {
      out.push(lerp(src[i - 1], src[i], Math.min(1, at / d)));
      at += gap;
    }
    acc = d - (at - gap);
  }
  if (closed) out.pop();
  return out;
}

/** Drop points that barely change the outline, to keep files small. */
function simplify(p: P[], tol: number): P[] {
  if (p.length < 3) return p;
  const keep = new Uint8Array(p.length);
  keep[0] = keep[p.length - 1] = 1;
  const stack: [number, number][] = [[0, p.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = p[a];
    const dx = p[b][0] - ax;
    const dy = p[b][1] - ay;
    const len = Math.hypot(dx, dy);
    let best = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = len < 1e-6 ? dist(p[i], p[a]) : Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / len;
      if (d > best) {
        best = d;
        idx = i;
      }
    }
    if (best > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return p.filter((_, i) => keep[i]);
}

const num = (v: number) => String(Math.round(v * 10) / 10);

function toPath(p: P[]): string {
  let px = 0;
  let py = 0;
  let s = "";
  p.forEach(([x, y], i) => {
    const rx = Math.round(x * 10) / 10;
    const ry = Math.round(y * 10) / 10;
    s += i === 0 ? `M${num(rx)} ${num(ry)}l` : `${i > 1 ? " " : ""}${num(rx - px)} ${num(ry - py)}`;
    px = rx;
    py = ry;
  });
  return s + "z";
}

export function bounds(p: P[]) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of p) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/* ---------- drawing ---------- */

export interface InkOpts {
  w?: number;
  color?: string;
  closed?: boolean;
  /** Wobble multiplier. 1 is the normal hand. */
  wob?: number;
  /** 0 keeps full pressure at the ends, 1 fades to nothing. */
  taper?: number;
  opacity?: number;
}

export interface ShapeOpts extends InkOpts {
  fill?: string;
  /** Crayon grain over the fill. */
  grain?: boolean;
  /** How far the crayon slips from the line. */
  slip?: number;
}

export interface HatchOpts {
  angle?: number;
  gap?: number;
  w?: number;
  color?: string;
  opacity?: number;
  inset?: number;
}

export class Art {
  readonly r: Rand;
  private out: string[] = [];
  /** Outlines of everything inked or painted, for the sticker edge. */
  private solid: string[] = [];
  private box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  /** Default line weight. */
  pen = 8;

  constructor(
    readonly w: number,
    readonly h: number,
    seed: string,
  ) {
    this.r = rng(seed);
  }

  /** Random number in a..b. */
  rand(a: number, b: number) {
    return a + (b - a) * this.r();
  }

  raw(s: string) {
    this.out.push(s);
  }

  bg(color: string) {
    this.raw(`<path fill="${color}" d="M0 0h${this.w}v${this.h}H0z"/>`);
  }

  private wobble(p: P[], amp: number, closed: boolean): P[] {
    const slow = noise(this.r);
    const fast = noise(this.r);
    const n = p.length;
    let s = 0;
    return p.map((q, i) => {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const b = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const d = dist(a, b) || 1;
      if (i) s += dist(p[i - 1], q);
      const off = amp * (2.4 * slow(s / 85) + 0.7 * fast(s / 24));
      return [q[0] - ((b[1] - a[1]) / d) * off, q[1] + ((b[0] - a[0]) / d) * off] as P;
    });
  }

  /** One confident pen stroke along a polyline. */
  ink(pts: P[], o: InkOpts = {}) {
    const { w = this.pen, color = C.ink, closed = false, wob = 1, taper = 0.45, opacity } = o;
    const step = Math.max(2, Math.min(6, w * 0.8));
    let p = resample(pts, step, closed);
    if (closed) {
      // Start somewhere random and overshoot, the way a pen closes a loop.
      const k = Math.floor(this.r() * p.length);
      p = [...p.slice(k), ...p.slice(0, k)];
      const extra = Math.max(2, Math.min(Math.round(p.length * 0.05), 7));
      p = [...p, ...p.slice(0, extra)];
    }
    p = this.wobble(p, wob * Math.min(1, w / 8 + 0.15), false);
    const press = noise(this.r);
    const n = p.length;
    const total = (n - 1) * step;
    const fade = Math.min(22, total / 3);
    const left: P[] = [];
    const right: P[] = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(n - 1, i + 1)];
      const d = dist(a, b) || 1;
      const s = i * step;
      const end = Math.min(1, Math.min(s, total - s) / (fade || 1));
      const half = (w / 2) * (1 + 0.24 * press(s / 70)) * (1 - taper * (1 - end) * (1 - end));
      const nx = (-(b[1] - a[1]) / d) * half;
      const ny = ((b[0] - a[0]) / d) * half;
      left.push([p[i][0] + nx, p[i][1] + ny]);
      right.push([p[i][0] - nx, p[i][1] - ny]);
      if (i === n - 1) {
        // Rounded tip.
        const [tx, ty] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
        left.push([p[i][0] + tx * half * 0.8 + nx * 0.5, p[i][1] + ty * half * 0.8 + ny * 0.5]);
        left.push([p[i][0] + tx * half * 0.8 - nx * 0.5, p[i][1] + ty * half * 0.8 - ny * 0.5]);
      }
      if (i === 0) {
        const [tx, ty] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
        right.unshift([p[i][0] - tx * half * 0.8 + nx * 0.5, p[i][1] - ty * half * 0.8 + ny * 0.5]);
        right.splice(1, 0, [p[i][0] - tx * half * 0.8 - nx * 0.5, p[i][1] - ty * half * 0.8 - ny * 0.5]);
      }
    }
    const tol = Math.min(0.3, w * 0.05);
    const ring = [...simplify(left, tol), ...simplify(right.reverse(), tol)];
    this.track(ring);
    this.raw(`<path fill="${color}"${opacity === undefined ? "" : ` opacity="${opacity}"`} d="${toPath(ring)}"/>`);
  }

  private track(p: P[]) {
    const b = bounds(p);
    this.box = {
      x0: Math.min(this.box.x0, b.x0),
      y0: Math.min(this.box.y0, b.y0),
      x1: Math.max(this.box.x1, b.x1),
      y1: Math.max(this.box.y1, b.y1),
    };
    this.solid.push(toPath(p));
  }

  /** Straight-ish line. */
  line(a: P, b: P, o: InkOpts = {}) {
    this.ink([a, b], o);
  }

  /** Smooth curve through points. */
  curve(p: P[], o: InkOpts = {}) {
    this.ink(spline(p, o.closed), o);
  }

  /** Flat fill with a slightly uneven edge. */
  paint(pts: P[], color: string, o: { wob?: number; opacity?: number } = {}) {
    const b = bounds(pts);
    const size = Math.max(b.w, b.h);
    const p = this.wobble(resample(pts, Math.min(9, size / 14), true), o.wob ?? 0.5, true);
    const ring = simplify(p, Math.min(0.4, size / 150));
    this.track(ring);
    this.raw(`<path fill="${color}"${o.opacity === undefined ? "" : ` opacity="${o.opacity}"`} d="${toPath(ring)}"/>`);
  }

  /** Diagonal scribble lines that stay inside a polygon. */
  hatch(pts: P[], o: HatchOpts = {}) {
    const { angle = -38, gap = 16, w = 5, color = C.ink, opacity, inset = 4 } = o;
    const c: P = [bounds(pts).cx, bounds(pts).cy];
    const q = rotate(pts, -angle, c);
    const b = bounds(q);
    let d = "";
    for (let y = b.y0 + gap * this.rand(0.3, 0.9); y < b.y1; y += gap * this.rand(0.75, 1.25)) {
      const xs: number[] = [];
      for (let i = 0; i < q.length; i++) {
        const [x1, y1] = q[i];
        const [x2, y2] = q[(i + 1) % q.length];
        if (y1 > y !== y2 > y) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = xs[i] + inset + this.rand(0, inset);
        const z = xs[i + 1] - inset - this.rand(0, inset);
        if (z - a < 4) continue;
        const m = this.rand(-2.5, 2.5);
        const [s, t, e] = rotate([[a, y], [(a + z) / 2, y + m * 2], [z, y + this.rand(-2, 2)]], angle, c);
        d += `M${num(s[0])} ${num(s[1])}Q${num(t[0])} ${num(t[1])} ${num(e[0])} ${num(e[1])}`;
      }
    }
    if (d) {
      this.raw(
        `<path fill="none" stroke="${color}" stroke-width="${num(w)}" stroke-linecap="round"${opacity === undefined ? "" : ` opacity="${opacity}"`} d="${d}"/>`,
      );
    }
  }

  /** Crayon: flat colour with a little waxy grain. */
  crayon(pts: P[], color: string, o: { slip?: number; grain?: boolean; dark?: boolean } = {}) {
    const { slip = 2.5, grain = true } = o;
    const p = shift(pts, this.rand(-slip, slip), this.rand(-slip, slip));
    this.paint(p, color, { wob: 0.8 });
    if (!grain) return;
    const b = bounds(p);
    const size = Math.min(b.w, b.h);
    if (size < 26) return;
    const gap = Math.max(11, Math.min(26, size / 7));
    const pale = o.dark ? 0.06 : color === C.red || color === C.night ? 0.2 : 0.3;
    this.hatch(p, { angle: -52, gap, w: gap * 0.3, color: C.white, opacity: pale, inset: 7 });
    this.hatch(p, { angle: -47, gap: gap * 2.6, w: gap * 0.24, color: C.ink, opacity: 0.07, inset: 8 });
  }

  /** Filled and outlined closed shape. */
  shape(pts: P[], o: ShapeOpts = {}) {
    if (o.fill) {
      if (o.fill !== C.white) this.paint(pts, C.white, { wob: 0 });
      if (o.fill === C.white || o.fill === C.ink) this.paint(pts, o.fill);
      else this.crayon(pts, o.fill, { slip: o.slip, grain: o.grain });
    }
    if (o.w !== 0) this.ink(pts, { ...o, closed: true });
  }

  /** A wide, soft scribble patch used as ground or backdrop. */
  patch(cx: number, cy: number, rx: number, ry: number, color: string) {
    const n = 16;
    const pts: P[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = this.rand(0.9, 1.06);
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    this.crayon(spline(pts, true), color, { slip: 0 });
  }

  /** The full page, at its own size. */
  svg(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}">${this.out.join("")}</svg>\n`;
  }

  /** Tight, transparent cut-out with a white edge around the ink. */
  cutout(edge = 6): { svg: string; width: number; height: number } {
    const pad = edge + 1;
    const width = Math.ceil(this.box.x1 - this.box.x0 + pad * 2);
    const height = Math.ceil(this.box.y1 - this.box.y0 + pad * 2);
    const move = `translate(${num(pad - this.box.x0)} ${num(pad - this.box.y0)})`;
    const halo = edge
      ? `<g fill="#fff" stroke="#fff" stroke-width="${edge * 2}" stroke-linejoin="round">${this.solid.map((d) => `<path d="${d}"/>`).join("")}</g>`
      : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><g transform="${move}">${halo}${this.out.join("")}</g></svg>\n`;
    return { svg, width, height };
  }
}
