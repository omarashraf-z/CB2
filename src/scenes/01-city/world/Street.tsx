import { ellipse, line, rect } from '../../../lib/sketch'
import { Mark } from '../../../brand/Mark'
import { cat, cone, koshk, microbus, traffic, tuktuk } from '../../../brand/marks'
import { DUST, GOLD, GROUND, INK, ORANGE, VIEWBOX } from './colors'

function Lamp({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x + 22} cy={GROUND + 14} rx="90" ry="16" fill="url(#pool)" />
      <path d={line([[x, GROUND + 6], [x + 1, 700], [x + 6, 684], [x + 22, 678]], { seed: x, amp: 0.6, step: 18 })} stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle className="lamp-glow" cx={x + 24} cy={690} r="38" fill="url(#lampglow)" />
      <path d={ellipse(x + 24, 684, 14, 7, { seed: x + 1 })} fill="#3a302a" stroke={INK} strokeWidth="3.5" />
      <path d={ellipse(x + 24, 690, 7, 4, { seed: x + 2 })} fill={GOLD} />
    </g>
  )
}

/** Street level: road, pavement, lamps, and Cairo street life from the brand icon set. */
export function Street() {
  // icons sit on these lines
  const pave = GROUND + 4
  const road = 952
  return (
    <svg className="layer" viewBox={VIEWBOX} aria-hidden="true">
      <defs>
        <radialGradient id="lampglow">
          <stop offset="0" stopColor={GOLD} stopOpacity=".7" />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor={ORANGE} stopOpacity=".45" />
          <stop offset="1" stopColor={ORANGE} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* pavement and road */}
      <path d={rect(-700, GROUND, 3000, 30, { seed: 900, amp: 1.2, step: 60 })} fill="#3a2e27" stroke={INK} strokeWidth="5" />
      <path d={rect(-700, GROUND + 30, 3000, 300, { seed: 901, amp: 1.2, step: 60 })} fill="#1d1714" stroke={INK} strokeWidth="5" />
      {Array.from({ length: 20 }, (_, i) => (
        <path key={i} d={line([[i * 150 - 580, 958], [i * 150 - 510, 958]], { seed: 910 + i, amp: 1, step: 20 })} stroke={DUST} strokeWidth="5" strokeLinecap="round" opacity=".5" fill="none" />
      ))}

      <Lamp x={-180} />
      <Lamp x={150} />
      <Lamp x={480} />
      <Lamp x={1140} />
      <Lamp x={1470} />
      <Lamp x={1800} />

      {/* street life */}
      <Mark mark={tuktuk} x={250} y={pave - 74} width="104" height="74" color={DUST} />
      <Mark mark={traffic} x={548} y={pave - 112} width="58" height="112" color={DUST} />
      <Mark mark={koshk} x={1015} y={pave - 112} width="128" height="112" color={DUST} />
      <Mark mark={cat} x={1218} y={pave - 40} width="35" height="40" color={DUST} />
      <Mark mark={cone} x={1300} y={pave - 30} width="25" height="30" color={ORANGE} />
      <Mark mark={cone} x={1334} y={pave - 30} width="25" height="30" color={ORANGE} />

      {/* the microbus drives past, forever */}
      <g className="microbus">
        <Mark mark={microbus} x={0} y={road - 80} width="125" height="80" color={ORANGE} />
      </g>
    </svg>
  )
}
