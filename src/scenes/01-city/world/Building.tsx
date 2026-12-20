import { memo } from 'react'
import { ellipse, line, poly, rect, rng } from '../../../lib/sketch'
import { DUST, GOLD, GROUND, INK, LIT, ORANGE, WINDOW_DARK } from './colors'

export type BuildingSpec = {
  x: number
  w: number
  /** roof line (y of the top of the walls) */
  top: number
  fill: string
  seed: number
  /** level of detail: 'far' = silhouettes with dots, 'mid' = full drawing */
  detail: 'far' | 'mid'
  roof?: 'flat' | 'mansard' | 'stepped'
}

const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)]

/** One Cairo block: walls, windows, rooftop clutter (tanks, dishes, antennas, laundry). */
export const Building = memo(function Building({ b }: { b: BuildingSpec }) {
  const r = rng(b.seed)
  const h = GROUND - b.top + 4
  const stroke = b.detail === 'far' ? 3 : 4
  const lean = (r() - 0.5) * 6
  const parts: React.ReactNode[] = []

  // roof shapes behind the wall line
  if (b.roof === 'mansard') {
    const rh = 26 + r() * 14
    parts.push(
      <path key="mansard" d={poly([[b.x + 8, b.top], [b.x + 22, b.top - rh], [b.x + b.w - 22, b.top - rh], [b.x + b.w - 8, b.top]], { seed: b.seed + 1, amp: 1.2 })}
        fill="#2a211d" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />,
    )
    if (b.detail === 'mid') {
      for (let i = 0; i < Math.floor((b.w - 50) / 34); i++) {
        const dx = b.x + 30 + i * 34
        parts.push(<path key={`dorm${i}`} d={rect(dx, b.top - rh + 8, 14, 14, { seed: b.seed + 40 + i, amp: 0.6, step: 8 })} fill={r() > 0.5 ? GOLD : WINDOW_DARK} stroke={INK} strokeWidth="2.5" />)
      }
    }
  }
  if (b.roof === 'stepped') {
    const sw = b.w * (0.4 + r() * 0.2)
    const sx = b.x + (b.w - sw) * r()
    parts.push(<path key="step" d={rect(sx, b.top - 34, sw, 38, { seed: b.seed + 2, amp: 1 })} fill={b.fill} stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />)
  }

  // walls
  parts.push(
    <path key="body" d={rect(b.x, b.top, b.w, h, { seed: b.seed, amp: b.detail === 'far' ? 1.4 : 1.8, lean })} fill={b.fill} stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />,
  )

  if (b.detail === 'far') {
    // lit windows read as dots from far away
    const cols = Math.max(2, Math.floor(b.w / 18))
    const rows = Math.floor((GROUND - b.top - 20) / 22)
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (r() > 0.62)
          parts.push(<rect key={`d${x}-${y}`} x={b.x + 9 + x * ((b.w - 14) / cols)} y={b.top + 14 + y * 22} width="5" height="7" rx="1.5" fill={r() > 0.8 ? ORANGE : GOLD} opacity={0.55 + r() * 0.45} />)
    return <g>{parts}</g>
  }

  // windows: tall downtown shutters, some lit, some with curtains
  const cols = Math.max(1, Math.floor((b.w - 16) / 36))
  const cw = (b.w - 16) / cols
  const floorH = 54 + Math.floor(r() * 3) * 6
  const rows = Math.floor((GROUND - b.top - 60) / floorH)
  const ww = Math.min(22, cw * 0.6)
  for (let y = 0; y < rows; y++) {
    const wy = b.top + 18 + y * floorH
    for (let x = 0; x < cols; x++) {
      const wx = b.x + 8 + x * cw + (cw - ww) / 2 + lean * (1 - (wy - b.top) / h) * 0.5
      const lit = r() > 0.55
      const fill = lit ? pick(r, LIT) : WINDOW_DARK
      parts.push(
        <path key={`w${x}-${y}`} className={lit && r() > 0.82 ? 'flicker' : undefined}
          style={lit ? { animationDelay: `${(r() * 8).toFixed(2)}s` } : undefined}
          d={rect(wx, wy, ww, floorH * 0.55, { seed: b.seed + x * 31 + y * 7, amp: 0.7, step: 10 })}
          fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />,
      )
      if (lit && r() > 0.6) {
        // half-drawn curtain
        parts.push(<path key={`c${x}-${y}`} d={rect(wx + 1, wy + 1, ww * 0.4, floorH * 0.55 - 2, { seed: b.seed + x + y * 3, amp: 0.4, step: 10 })} fill={ORANGE} opacity=".55" />)
      }
      // AC unit hanging under some windows
      if (r() > 0.88) {
        parts.push(<path key={`ac${x}-${y}`} d={rect(wx - 3, wy + floorH * 0.55 + 4, ww + 6, 11, { seed: b.seed + 99 + x + y, amp: 0.5, step: 10 })} fill="#9b928a" stroke={INK} strokeWidth="2.5" />)
      }
    }
    // balcony rail across some floors
    if (y > 0 && r() > 0.7) {
      const by = wy + floorH * 0.55 + 2
      parts.push(<path key={`bal${y}`} d={line([[b.x + 4, by], [b.x + b.w - 4, by]], { seed: b.seed + y * 13, amp: 0.8 })} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />)
    }
  }

  // rooftop clutter: water tank, satellite dish, antenna, laundry line
  const roofY = b.roof === 'mansard' ? b.top - 30 : b.top
  if (r() > 0.35) {
    const tx = b.x + 12 + r() * (b.w - 50)
    parts.push(
      <g key="tank">
        <path d={line([[tx + 4, roofY], [tx + 6, roofY - 14]], { seed: b.seed + 5, amp: 0.5, step: 6 })} stroke={INK} strokeWidth="3" />
        <path d={line([[tx + 22, roofY], [tx + 20, roofY - 14]], { seed: b.seed + 6, amp: 0.5, step: 6 })} stroke={INK} strokeWidth="3" />
        <path d={rect(tx, roofY - 34, 26, 22, { seed: b.seed + 7, amp: 0.9, step: 8 })} fill="#7d6d5f" stroke={INK} strokeWidth="3" />
        <path d={ellipse(tx + 13, roofY - 34, 13, 4, { seed: b.seed + 8, amp: 0.4 })} fill="#968575" stroke={INK} strokeWidth="2.5" />
      </g>,
    )
  }
  if (r() > 0.3) {
    const dx = b.x + 14 + r() * (b.w - 30)
    parts.push(
      <g key="dish">
        <path d={line([[dx, roofY], [dx, roofY - 12]], { seed: b.seed + 9, amp: 0.3, step: 6 })} stroke={INK} strokeWidth="3" />
        <path d={ellipse(dx, roofY - 20, 11, 9, { seed: b.seed + 10, amp: 0.8 })} fill={DUST} stroke={INK} strokeWidth="3" transform={`rotate(-25 ${dx} ${roofY - 20})`} />
      </g>,
    )
  }
  if (r() > 0.45) {
    const ax = b.x + 10 + r() * (b.w - 20)
    parts.push(
      <path key="ant" d={line([[ax, roofY], [ax + 2, roofY - 46]], { seed: b.seed + 11, amp: 0.6, step: 10 }) + line([[ax - 10, roofY - 34], [ax + 12, roofY - 36]], { seed: b.seed + 12, amp: 0.4, step: 8 }) + line([[ax - 7, roofY - 24], [ax + 9, roofY - 25]], { seed: b.seed + 13, amp: 0.4, step: 8 })}
        stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />,
    )
  }
  if (b.w > 110 && r() > 0.4) {
    const x1 = b.x + 10, x2 = b.x + b.w - 10, ly = roofY - 26
    const sag = (t: number) => ly + Math.sin(t * Math.PI) * 9
    const clothes = Array.from({ length: 4 + Math.floor(r() * 3) }, (_, i) => {
      const t = (i + 0.7) / 7
      return { x: x1 + (x2 - x1) * t, y: sag(t), c: pick(r, [ORANGE, DUST, GOLD, '#4a6fa0']), h: 10 + r() * 10, w: 8 + r() * 6 }
    })
    parts.push(
      <g key="laundry">
        <path d={line([[x1, roofY], [x1, ly - 4]], { seed: b.seed + 14, amp: 0.4, step: 8 }) + line([[x2, roofY], [x2, ly - 4]], { seed: b.seed + 15, amp: 0.4, step: 8 })} stroke={INK} strokeWidth="3" />
        <path d={line(Array.from({ length: 7 }, (_, i) => [x1 + ((x2 - x1) * i) / 6, sag(i / 6)] as [number, number]), { seed: b.seed + 16, amp: 0.3, step: 30 })} stroke={INK} strokeWidth="2" fill="none" />
        {clothes.map((c, i) => (
          <path key={i} className="sway" style={{ transformOrigin: `${c.x}px ${c.y}px`, animationDelay: `${i * 0.37}s` }}
            d={rect(c.x - c.w / 2, c.y, c.w, c.h, { seed: b.seed + 50 + i, amp: 0.6, step: 6 })} fill={c.c} stroke={INK} strokeWidth="2" />
        ))}
      </g>,
    )
  }
  return <g>{parts}</g>
})
