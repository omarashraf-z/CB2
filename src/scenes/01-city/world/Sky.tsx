import { useMemo } from 'react'
import { ellipse, line, rng } from '../../../lib/sketch'
import { DUST, INK, VIEWBOX } from './colors'

/** Night sky: horizon glow, moon, a few stars and birds. */
export function Sky() {
  const stars = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 70 }, (_, i) => ({
      x: -500 + r() * 2600, y: -150 + r() * 600, s: 2 + r() * 4, d: (r() * 4).toFixed(2), i,
    }))
  }, [])
  return (
    <svg className="layer layer-sky" viewBox={VIEWBOX} aria-hidden="true">
      <defs>
        <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000">
          <stop offset="0" stopColor="#0A0A0A" />
          <stop offset=".45" stopColor="#151413" />
          <stop offset=".72" stopColor="#3a160a" />
          <stop offset=".9" stopColor="#72220C" />
          <stop offset="1" stopColor="#a0300c" />
        </linearGradient>
        <radialGradient id="moonglow">
          <stop offset="0" stopColor={DUST} stopOpacity=".22" />
          <stop offset="1" stopColor={DUST} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-800" y="-800" width="3200" height="1800" fill="url(#sky)" />
      <circle cx="470" cy="130" r="150" fill="url(#moonglow)" />
      <path d={ellipse(470, 130, 58, 58, { seed: 3, amp: 3 })} fill={DUST} stroke={INK} strokeWidth="4" />
      <path d={ellipse(452, 114, 12, 10, { seed: 4 })} fill="#d9d2c4" />
      <path d={ellipse(490, 148, 8, 7, { seed: 5 })} fill="#d9d2c4" />
      <g className="stars" fill={DUST}>
        {stars.map((s) => (
          <path
            key={s.i}
            style={{ animationDelay: `${s.d}s` }}
            d={`M${s.x} ${s.y - s.s}L${s.x + s.s * 0.3} ${s.y}L${s.x} ${s.y + s.s}L${s.x - s.s * 0.3} ${s.y}Z M${s.x - s.s} ${s.y}L${s.x} ${s.y + s.s * 0.3}L${s.x + s.s} ${s.y}L${s.x} ${s.y - s.s * 0.3}Z`}
          />
        ))}
      </g>
      <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
        {[[1290, 250], [1322, 232], [1355, 258]].map(([x, y], i) => (
          <path key={i} d={line([[x - 14, y + 4], [x, y - 3], [x + 14, y + 4]], { seed: 20 + i, amp: 0.8, step: 8 })} />
        ))}
      </g>
    </svg>
  )
}
