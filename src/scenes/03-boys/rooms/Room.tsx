import { characterSrc, type Character } from '../../../content/characters'
import { useCharactersWanted } from '../load'
import { Box, Hatch, Ln, Oval, Shape, INK } from './sketchy'
import { ROOM_PROPS, ROOM_WALL } from './props'

/** Room drawing size. A window's glass is 66 × 70 world units, so 1 world unit = 5 room units. */
export const ROOM_W = 330
export const ROOM_H = 350

type Props = { c: Character; x?: number; y?: number; width?: number; height?: number; className?: string }

/**
 * One of the boys in their room: sketchy walls and floor, props for the job, the character in front.
 * Works inside the main building's SVG (x/y/width/height in world units) or on its own (reduced motion).
 */
export function Room({ c, className, ...box }: Props) {
  const wanted = useCharactersWanted()
  const Props = ROOM_PROPS[c.room] ?? (() => null)
  const wall = ROOM_WALL[c.room] ?? '#F2EEE6'
  const dark = c.room === 'photographer'
  const hatch = `room-hatch`
  return (
    <svg viewBox={`0 0 ${ROOM_W} ${ROOM_H}`} preserveAspectRatio="xMidYMid slice" className={className} {...box}
      role="img" aria-label={`${c.name ? c.name + ', ' : ''}the ${c.job}, in their room`}>
      <defs>
        <Hatch id={hatch} />
        <Hatch id="room-hatch-light" opacity={0.18} gap={5} />
        <radialGradient id={`room-light-${c.id}`} cx="34%" cy="14%" r="75%">
          <stop offset="0" stopColor="#fff6d8" stopOpacity={dark ? 0.25 : 0.55} />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* walls, ceiling, floor in one-point perspective */}
      <rect width={ROOM_W} height={ROOM_H} fill={wall} />
      <Shape pts={[[-4, -4], [334, -4], [290, 26], [40, 26]]} seed={11} fill={dark ? '#7a2a0c' : '#e8dcc0'} hatch={hatch} />
      <Shape pts={[[-4, -4], [40, 26], [40, 262], [-4, 354]]} seed={12} fill={dark ? '#a23d10' : '#00000014'} hatch={hatch} />
      <Shape pts={[[334, -4], [290, 26], [290, 262], [334, 354]]} seed={13} fill={dark ? '#a23d10' : '#00000014'} hatch={hatch} />
      <Shape pts={[[40, 262], [290, 262], [334, 354], [-4, 354]]} seed={14} fill={dark ? '#3a1408' : '#8a5a36'} />
      {[60, 110, 165, 220, 270].map((x, i) => (
        <Ln key={x} pts={[[x, 262], [x + (x - 165) * 0.5, 354]]} seed={20 + i} w={1.4} />
      ))}
      <Ln pts={[[20, 300], [310, 300]]} seed={30} w={1.2} />

      <Props />

      {/* the light: a bare bulb on its cord */}
      <rect width={ROOM_W} height={ROOM_H} fill={`url(#room-light-${c.id})`} />
      <Ln pts={[[112, 26], [112, 46]]} seed={40} w={1.8} />
      <Oval cx={112} cy={52} rx={6.5} seed={41} fill={dark ? '#ff8a4a' : '#FFF3C4'} w={2} />

      {/* the character */}
      {wanted ? (
        <image href={characterSrc(c)} x={88} y={66} width={154} height={278} preserveAspectRatio="xMidYMax meet" />
      ) : (
        <g opacity=".35">
          <Oval cx={165} cy={130} rx={30} seed={50} fill={INK} />
          <Box x={140} y={162} w={50} h={170} seed={51} fill={INK} />
        </g>
      )}
      {/* inside edge of the window frame: a soft shadow */}
      <rect x="0" y="0" width={ROOM_W} height={ROOM_H} fill="none" stroke="#0A0A0A" strokeOpacity=".35" strokeWidth="18" />
    </svg>
  )
}
