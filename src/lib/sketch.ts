// Hand-drawn shapes for SVG: every edge wobbles a little, like it was inked by hand.
// All shapes are seeded, so the drawing looks the same on every visit.

export type Pt = [number, number]

/** Small seeded random generator (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Wobble = { seed?: number; amp?: number; step?: number }

const f = (n: number) => Math.round(n * 10) / 10

/** Smooth path through points (Catmull-Rom turned into cubic Béziers). */
function smooth(pts: Pt[], closed: boolean): string {
  const n = pts.length
  if (n < 2) return ''
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  const last = closed ? n : n - 1
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2)
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return closed ? d + 'Z' : d
}

/** Break each edge into short pieces and nudge them sideways a little. */
function roughen(pts: Pt[], closed: boolean, { seed = 1, amp = 1.4, step = 28 }: Wobble): Pt[] {
  const r = rng(seed)
  const out: Pt[] = []
  const edges = closed ? pts.length : pts.length - 1
  for (let i = 0; i < edges; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len, ny = dx / len
    const pieces = Math.max(1, Math.round(len / step))
    for (let k = 0; k < pieces; k++) {
      const t = k / pieces
      // corners keep a little jitter too, but less than the middle of an edge
      const j = (r() - 0.5) * 2 * amp * (k === 0 ? 0.6 : 1)
      out.push([a[0] + dx * t + nx * j, a[1] + dy * t + ny * j])
    }
  }
  if (!closed) {
    const e = pts[pts.length - 1]
    out.push([e[0] + (r() - 0.5) * amp, e[1] + (r() - 0.5) * amp])
  }
  return out
}

/** Closed hand-drawn polygon. */
export function poly(pts: Pt[], w: Wobble = {}): string {
  return smooth(roughen(pts, true, w), true)
}

/** Open hand-drawn line through points. */
export function line(pts: Pt[], w: Wobble = {}): string {
  return smooth(roughen(pts, false, { step: 22, ...w }), false)
}

/** Hand-drawn rectangle. A small `lean` tilts the top edge sideways. */
export function rect(x: number, y: number, w: number, h: number, wb: Wobble & { lean?: number } = {}): string {
  const l = wb.lean ?? 0
  return poly([[x + l, y], [x + w + l, y], [x + w, y + h], [x, y + h]], wb)
}

/** Hand-drawn ellipse. */
export function ellipse(cx: number, cy: number, rx: number, ry: number, { seed = 1, amp = 1.2 }: Wobble = {}): string {
  const r = rng(seed)
  const n = Math.max(10, Math.round((rx + ry) / 5))
  const pts: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const j = 1 + ((r() - 0.5) * amp) / Math.max(rx, ry)
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j])
  }
  return smooth(pts, true)
}

/** Arched window shape: square bottom, round top. */
export function arch(x: number, y: number, w: number, h: number, wb: Wobble = {}): string {
  const r = w / 2
  const pts: Pt[] = [[x, y + h], [x, y + r]]
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI
    pts.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r])
  }
  pts.push([x + w, y + r], [x + w, y + h])
  return poly(pts, { step: 16, ...wb })
}
