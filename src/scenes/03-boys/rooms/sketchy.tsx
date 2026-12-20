// Sketchy drawing parts for the rooms: every outline is drawn twice, a little off,
// like a quick ink sketch. Shading is hand-hatched.
import type { ReactNode } from 'react'
import { ellipse, line, poly, type Pt } from '../../../lib/sketch'

export const INK = '#0A0A0A'

/** Closed shape: fill, then two loose outline passes. */
export function Shape({ pts, seed, fill = 'none', w = 2.6, hatch }: { pts: Pt[]; seed: number; fill?: string; w?: number; hatch?: string }) {
  return (
    <g>
      <path d={poly(pts, { seed, amp: 1.1, step: 18 })} fill={fill} />
      {hatch && <path d={poly(pts, { seed, amp: 1.1, step: 18 })} fill={`url(#${hatch})`} />}
      <path d={poly(pts, { seed: seed + 1, amp: 1.4, step: 16 })} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
      <path d={poly(pts, { seed: seed + 2, amp: 1.8, step: 20 })} fill="none" stroke={INK} strokeWidth={w * 0.45} strokeLinejoin="round" opacity=".7" />
    </g>
  )
}

/** Rectangle shorthand. */
export function Box({ x, y, w, h, seed, fill, sw, hatch }: { x: number; y: number; w: number; h: number; seed: number; fill?: string; sw?: number; hatch?: string }) {
  return <Shape pts={[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]} seed={seed} fill={fill} w={sw} hatch={hatch} />
}

/** Open line, sketched twice. */
export function Ln({ pts, seed, w = 2.4, color = INK }: { pts: Pt[]; seed: number; w?: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={line(pts, { seed, amp: 1, step: 16 })} strokeWidth={w} />
      <path d={line(pts, { seed: seed + 7, amp: 1.5, step: 22 })} strokeWidth={w * 0.4} opacity=".65" />
    </g>
  )
}

/** Hand-drawn circle or ellipse. */
export function Oval({ cx, cy, rx, ry = rx, seed, fill = 'none', w = 2.4 }: { cx: number; cy: number; rx: number; ry?: number; seed: number; fill?: string; w?: number }) {
  return (
    <g>
      <path d={ellipse(cx, cy, rx, ry, { seed, amp: 1.2 })} fill={fill} stroke={INK} strokeWidth={w} />
      <path d={ellipse(cx + 0.8, cy - 0.6, rx, ry, { seed: seed + 3, amp: 1.8 })} fill="none" stroke={INK} strokeWidth={w * 0.4} opacity=".6" />
    </g>
  )
}

/** Diagonal hatching pattern; reference it with hatch="<id>". */
export function Hatch({ id, color = INK, gap = 7, opacity = 0.35 }: { id: string; color?: string; gap?: number; opacity?: number }) {
  return (
    <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <line x1="0" y1="0" x2="0" y2={gap} stroke={color} strokeWidth="1.3" opacity={opacity} />
    </pattern>
  )
}

/** Free scribble (e.g. a drawing on a storyboard frame). */
export function Scribble({ x, y, w, h, seed }: { x: number; y: number; w: number; h: number; seed: number }): ReactNode {
  const pts: Pt[] = []
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 6; i++) pts.push([x + rnd() * w, y + rnd() * h])
  return <path d={line(pts, { seed, amp: 0.6, step: 8 })} fill="none" stroke={INK} strokeWidth="1.3" opacity=".75" />
}
