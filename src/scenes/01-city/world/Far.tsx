import { useMemo } from 'react'
import { ellipse, line, poly, rect, rng } from '../../../lib/sketch'
import { Building, type BuildingSpec } from './Building'
import { FAR_FILL, GOLD, GROUND, INK, ORANGE, VIEWBOX } from './colors'

/** Cairo Tower: the lattice tower with the round deck on top. */
function CairoTower({ x }: { x: number }) {
  const top = 250
  const deck = 290
  const shaft = poly([[x - 16, deck + 20], [x + 16, deck + 20], [x + 26, GROUND], [x - 26, GROUND]], { seed: 71, amp: 1 })
  const lattice: string[] = []
  for (let y = deck + 40; y < GROUND - 20; y += 34) {
    const t = (y - deck) / (GROUND - deck)
    const half = 16 + 10 * t
    lattice.push(line([[x - half + 3, y], [x + half - 3, y + 30]], { seed: y, amp: 0.5, step: 12 }))
    lattice.push(line([[x + half - 3, y], [x - half + 3, y + 30]], { seed: y + 1, amp: 0.5, step: 12 }))
  }
  return (
    <g>
      <path d={shaft} fill={FAR_FILL} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={lattice.join('')} stroke="#4a2a18" strokeWidth="2" fill="none" />
      <path d={poly([[x - 30, deck], [x + 30, deck], [x + 22, deck + 26], [x - 22, deck + 26]], { seed: 72, amp: 0.8, step: 10 })} fill="#3a2416" stroke={INK} strokeWidth="3.5" />
      <path d={rect(x - 26, deck - 20, 52, 20, { seed: 73, amp: 0.8, step: 10 })} fill={FAR_FILL} stroke={INK} strokeWidth="3.5" />
      {[-18, -6, 6].map((dx) => <rect key={dx} x={x + dx} y={deck - 15} width="9" height="10" rx="2" fill={GOLD} opacity=".9" />)}
      <path d={line([[x, deck - 20], [x + 1, top]], { seed: 74, amp: 0.5, step: 10 })} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle className="beacon" cx={x + 1} cy={top - 4} r="5" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
    </g>
  )
}

/** The Citadel's mosque: big dome, half domes, two pencil minarets. */
function Citadel({ x }: { x: number }) {
  const base = 690
  const minaret = (mx: number, s: number) => (
    <g>
      <path d={poly([[mx - 7, base], [mx - 6, 440], [mx + 6, 440], [mx + 7, base]], { seed: s, amp: 0.6, step: 20 })} fill={FAR_FILL} stroke={INK} strokeWidth="3" />
      <path d={rect(mx - 10, 500, 20, 7, { seed: s + 1, amp: 0.4, step: 8 })} fill={FAR_FILL} stroke={INK} strokeWidth="2.5" />
      <path d={poly([[mx - 6, 440], [mx, 392], [mx + 6, 440]], { seed: s + 2, amp: 0.5, step: 10 })} fill={FAR_FILL} stroke={INK} strokeWidth="3" />
    </g>
  )
  return (
    <g>
      {/* the hill */}
      <path d={poly([[x - 150, GROUND], [x - 110, 720], [x - 40, base], [x + 170, base - 4], [x + 230, 730], [x + 280, GROUND]], { seed: 80, amp: 2.4 })} fill="#1a110c" stroke={INK} strokeWidth="3" />
      {minaret(x + 2, 81)}
      {minaret(x + 136, 85)}
      <path d={rect(x + 12, 610, 114, base - 610, { seed: 82, amp: 1 })} fill={FAR_FILL} stroke={INK} strokeWidth="3" />
      <path d={ellipse(x + 34, 612, 22, 18, { seed: 83 })} fill={FAR_FILL} stroke={INK} strokeWidth="3" />
      <path d={ellipse(x + 104, 612, 22, 18, { seed: 84 })} fill={FAR_FILL} stroke={INK} strokeWidth="3" />
      <path d={poly([[x + 28, 612], [x + 34, 560], [x + 52, 532], [x + 69, 524], [x + 86, 532], [x + 104, 560], [x + 110, 612]], { seed: 86, amp: 0.8, step: 14 })} fill="#26190f" stroke={INK} strokeWidth="3.5" />
      <path d={line([[x + 69, 524], [x + 69, 500]], { seed: 87, amp: 0.3, step: 8 })} stroke={INK} strokeWidth="3" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 22 + i * 21} y={648} width="8" height="12" rx="4" fill={GOLD} opacity=".75" />)}
    </g>
  )
}

/** Far skyline: low-detail blocks, Cairo Tower on the left, the Citadel on the right. */
export function Far() {
  const blocks = useMemo(() => {
    const r = rng(300)
    const out: BuildingSpec[] = []
    let x = -560
    while (x < 2160) {
      const w = 60 + r() * 80
      // keep the middle lower so the main building stands out
      const mid = Math.abs(x + w / 2 - 800) < 320
      const top = mid ? 600 + r() * 90 : 540 + r() * 150
      out.push({ x, w, top, fill: FAR_FILL, seed: 300 + out.length * 17, detail: 'far', roof: r() > 0.7 ? 'stepped' : 'flat' })
      x += w - 6 + r() * 10
    }
    return out
  }, [])
  return (
    <svg className="layer" viewBox={VIEWBOX} aria-hidden="true">
      <CairoTower x={235} />
      <Citadel x={1300} />
      {blocks.map((b) => <Building key={b.seed} b={b} />)}
    </svg>
  )
}
