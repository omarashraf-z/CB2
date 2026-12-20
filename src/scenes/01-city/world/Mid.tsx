import { useMemo } from 'react'
import { rng } from '../../../lib/sketch'
import { Building, type BuildingSpec } from './Building'
import { MID_FILLS, VIEWBOX } from './colors'

/** Downtown blocks either side of the main building. They step down towards the edges. */
export function Mid() {
  const blocks = useMemo(() => {
    const r = rng(500)
    const out: BuildingSpec[] = []
    const side = (from: number, to: number, dirSeed: number) => {
      let x = from
      while (x < to) {
        const w = Math.min(90 + r() * 80, to - x + 30)
        const centre = x + w / 2
        const nearMain = 1 - Math.min(1, Math.abs(centre - 800) / 900)
        const top = Math.min(760, 700 - nearMain * 230 - r() * 90)
        out.push({
          x, w, top,
          fill: MID_FILLS[Math.floor(r() * MID_FILLS.length)],
          seed: dirSeed + out.length * 23,
          detail: 'mid',
          roof: r() > 0.6 ? 'mansard' : r() > 0.5 ? 'stepped' : 'flat',
        })
        x += w - 4
      }
    }
    side(-560, 575, 500)
    side(1025, 2160, 900)
    return out
  }, [])
  return (
    <svg className="layer" viewBox={VIEWBOX} aria-hidden="true">
      {blocks.map((b) => <Building key={b.seed} b={b} />)}
    </svg>
  )
}
