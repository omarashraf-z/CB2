import { line, poly, rect } from '../../../lib/sketch'
import { Mark } from '../../../brand/Mark'
import { wordmark } from '../../../brand/marks'
import { GOLD, INK, ORANGE } from './colors'

// Billboard box in world units. The main building's roof is at y = 390.
export const BB = { x: 585, y: 140, w: 430, h: 195 }
const ROOF = 390

/**
 * The rooftop billboard. The logo is the official primary lockup, black on orange, untouched.
 * The glow comes from the bulbs, the neon tube and the spotlights around it.
 */
export function Billboard() {
  const { x, y, w, h } = BB
  const bulbs: { cx: number; cy: number }[] = []
  const gap = 24
  for (let bx = x + 14; bx <= x + w - 12; bx += gap) bulbs.push({ cx: bx, cy: y + 9 }, { cx: bx, cy: y + h - 9 })
  for (let by = y + 14 + gap; by <= y + h - 14 - gap / 2; by += gap) bulbs.push({ cx: x + 9, cy: by }, { cx: x + w - 9, cy: by })

  const logoW = 330
  const logoH = (logoW * 630) / 1510
  return (
    <g className="billboard">
      <defs>
        <radialGradient id="bb-halo">
          <stop offset="0" stopColor={ORANGE} stopOpacity=".55" />
          <stop offset=".55" stopColor={ORANGE} stopOpacity=".16" />
          <stop offset="1" stopColor={ORANGE} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={GOLD} stopOpacity=".55" />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse className="bb-halo" cx={x + w / 2} cy={y + h / 2} rx={w * 0.95} ry={h * 1.25} fill="url(#bb-halo)" />

      {/* scaffold legs and bracing down to the roof */}
      <g stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none">
        {[x + 50, x + w / 2, x + w - 50].map((lx, i) => (
          <path key={i} d={line([[lx, y + h], [lx + (i - 1) * 4, ROOF]], { seed: 600 + i, amp: 0.6, step: 14 })} />
        ))}
        <path strokeWidth="3.5" d={line([[x + 50, y + h + 6], [x + w / 2, ROOF - 4]], { seed: 610, amp: 0.6 }) + line([[x + w / 2, y + h + 6], [x + 50, ROOF - 4]], { seed: 611, amp: 0.6 }) + line([[x + w / 2, y + h + 6], [x + w - 50, ROOF - 4]], { seed: 612, amp: 0.6 }) + line([[x + w - 50, y + h + 6], [x + w / 2, ROOF - 4]], { seed: 613, amp: 0.6 })} />
      </g>
      {/* catwalk */}
      <path d={rect(x - 8, y + h + 2, w + 16, 9, { seed: 620, amp: 0.6, step: 18 })} fill="#2a211d" stroke={INK} strokeWidth="4" />

      {/* spotlights shining up on the board */}
      <g className="beams" style={{ mixBlendMode: 'screen' }}>
        {[x + 95, x + w / 2, x + w - 95].map((sx, i) => (
          <path key={i} d={`M${sx - 8} ${y + h + 2} L${sx - 85} ${y - 40} L${sx + 85} ${y - 40} L${sx + 8} ${y + h + 2}Z`} fill="url(#beam)" style={{ animationDelay: `${i * 0.6}s` }} />
        ))}
      </g>

      {/* the board */}
      <path d={rect(x, y, w, h, { seed: 630, amp: 1.2, step: 30 })} fill={INK} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d={rect(x + 18, y + 18, w - 36, h - 36, { seed: 631, amp: 1, step: 30 })} fill={ORANGE} />
      <Mark mark={wordmark} x={x + (w - logoW) / 2} y={y + (h - logoH) / 2 + 2} width={logoW} height={logoH} color={INK} />

      {/* neon tube around the inside of the frame */}
      <path className="neon" d={rect(x + 24, y + 24, w - 48, h - 48, { seed: 640, amp: 0.8, step: 24 })} fill="none" stroke={GOLD} strokeWidth="3.5" strokeLinejoin="round" />

      {/* bulbs, three groups chase each other */}
      <g stroke={INK} strokeWidth="2">
        {bulbs.map((b, i) => <circle key={i} className={`bulb b${i % 3}`} cx={b.cx} cy={b.cy} r="5.5" fill={GOLD} />)}
      </g>

      {/* spotlight heads on the catwalk */}
      {[x + 95, x + w / 2, x + w - 95].map((sx, i) => (
        <path key={i} d={poly([[sx - 12, y + h + 4], [sx + 12, y + h + 4], [sx + 8, y + h - 12], [sx - 8, y + h - 12]], { seed: 650 + i, amp: 0.5, step: 8 })} fill="#3a302a" stroke={INK} strokeWidth="3" />
      ))}
    </g>
  )
}
