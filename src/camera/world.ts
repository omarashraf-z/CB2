// Geometry of the shared city world (drawn in scenes/01-city).
// The world is 1600 × 1000 units; every world layer scales around world point ORIGIN.

export const ORIGIN = { x: 800, y: 500 }

export type Shot = { scale: number; x: number; y: number }

/** Measures the world box and the stage. Call it inside function-based tween values. */
export function measure() {
  const world = document.querySelector<HTMLElement>('.world')
  const stage = document.querySelector<HTMLElement>('.stage') ?? document.documentElement
  const sr = stage.getBoundingClientRect()
  const wr = world?.getBoundingClientRect() ?? sr
  const u = wr.width / 1600
  return {
    /** size of one world unit in px */
    u,
    vw: sr.width,
    vh: sr.height,
    /** where ORIGIN sits on the stage before any zoom */
    ox: wr.left - sr.left + ORIGIN.x * u,
    oy: wr.top - sr.top + ORIGIN.y * u,
    /** true on landscape screens, false on phones held upright */
    landscape: sr.width >= 760 && sr.width / sr.height > 0.9,
  }
}

/**
 * The transform that puts world point (wx, wy) at stage point (sx, sy) at the given zoom.
 * `depth` < 1 for layers further back: they move and grow less (parallax).
 */
export function focus(wx: number, wy: number, scale: number, opts: { depth?: number; sx?: number; sy?: number } = {}): Shot {
  const m = measure()
  const depth = opts.depth ?? 1
  const s = 1 + (scale - 1) * depth
  const sx = opts.sx ?? m.vw / 2
  const sy = opts.sy ?? m.vh / 2
  // after scaling by s around ORIGIN, the point sits at origin + offset * s
  const px = m.ox + (wx - ORIGIN.x) * m.u * s
  const py = m.oy + (wy - ORIGIN.y) * m.u * s
  return { scale: s, x: (sx - px) * depth, y: (sy - py) * depth }
}
