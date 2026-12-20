// What's in each room, drawn around the character. Room space: 330 × 350.
// The character stands in the middle (about x 100–230, y 85–340): props stay at the sides and up high.
import type { ReactNode } from 'react'
import { Box, Ln, Oval, Scribble, Shape, INK } from './sketchy'
import { Mark } from '../../../brand/Mark'
import { camera, clapper, spray } from '../../../brand/marks'

const ORANGE = '#FF5411'
const GOLD = '#FFBD10'
const DUST = '#F2EEE6'
const BURNT = '#72220C'

/** Garment on a hanger, hanging from a rail at y. */
function Garment({ x, y, color, seed, long = false }: { x: number; y: number; color: string; seed: number; long?: boolean }) {
  const h = long ? 92 : 62
  return (
    <g>
      <Ln pts={[[x, y], [x, y + 8]]} seed={seed} w={1.8} />
      <Ln pts={[[x - 12, y + 16], [x, y + 8], [x + 12, y + 16]]} seed={seed + 1} w={1.8} />
      <Shape pts={[[x - 13, y + 16], [x + 13, y + 16], [x + 16, y + h], [x - 16, y + h]]} seed={seed + 2} fill={color} w={2.2} />
    </g>
  )
}

function Rack({ x1, x2, top, seed, colors }: { x1: number; x2: number; top: number; seed: number; colors: string[] }) {
  const step = (x2 - x1 - 16) / Math.max(1, colors.length - 1)
  return (
    <g>
      <Ln pts={[[x1, 262], [x1 + 2, top]]} seed={seed} w={3} />
      <Ln pts={[[x2, 262], [x2 - 2, top]]} seed={seed + 1} w={3} />
      <Ln pts={[[x1 - 6, top], [x2 + 6, top]]} seed={seed + 2} w={3} />
      {colors.map((c, i) => <Garment key={i} x={x1 + 8 + i * step} y={top} color={c} seed={seed + 10 + i * 5} long={i % 2 === 0} />)}
    </g>
  )
}

/** Model: dressing room. Bulb mirror, clothes rail, polaroids, a hoop for the ball. */
function ModelRoom() {
  return (
    <g>
      {/* polaroids taped up */}
      {[[118, 44, -6], [150, 38, 4], [182, 46, -3]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + 13} ${y + 15})`}>
          <Box x={x} y={y} w={26} h={30} seed={100 + i * 4} fill={DUST} sw={1.8} />
          <Box x={x + 3} y={y + 3} w={20} h={18} seed={110 + i * 4} fill={i === 1 ? ORANGE : BURNT} sw={1.2} />
          <rect x={x + 8} y={y - 3} width="10" height="6" fill={GOLD} opacity=".85" />
        </g>
      ))}
      {/* the hoop on the left wall */}
      <Shape pts={[[8, 34], [34, 40], [34, 72], [8, 70]]} seed={120} fill={DUST} w={2.2} />
      <Oval cx={24} cy={78} rx={12} ry={4} seed={122} />
      <Ln pts={[[14, 80], [18, 96]]} seed={124} w={1.2} />
      <Ln pts={[[24, 82], [24, 98]]} seed={125} w={1.2} />
      <Ln pts={[[33, 80], [29, 96]]} seed={126} w={1.2} />
      {/* clothes rail */}
      <Rack x1={46} x2={104} top={110} seed={130} colors={[ORANGE, DUST, '#4a6fa0', BURNT]} />
      {/* bulb mirror */}
      <Box x={234} y={74} w={50} h={78} seed={150} fill={DUST} />
      <Box x={242} y={82} w={34} h={62} seed={152} fill="#cfe0e6" hatch="room-hatch-light" sw={1.6} />
      {[0, 1, 2, 3, 4].map((i) => <Oval key={`l${i}`} cx={234} cy={80 + i * 17} rx={4} seed={160 + i} fill={GOLD} w={1.6} />)}
      {[0, 1, 2, 3, 4].map((i) => <Oval key={`r${i}`} cx={284} cy={80 + i * 17} rx={4} seed={170 + i} fill={GOLD} w={1.6} />)}
      {/* dressing table */}
      <Box x={226} y={156} w={64} h={10} seed={180} fill={BURNT} />
      <Ln pts={[[232, 166], [232, 262]]} seed={182} w={2.6} />
      <Ln pts={[[284, 166], [284, 262]]} seed={183} w={2.6} />
      <Box x={244} y={140} w={8} h={16} seed={184} fill={ORANGE} sw={1.4} />
      <Box x={258} y={146} w={14} h={10} seed={186} fill={GOLD} sw={1.4} />
    </g>
  )
}

/** Director: storyboard, director's chair, monitor on a stand, clapperboard. */
function DirectorRoom() {
  return (
    <g>
      {/* storyboard */}
      <Box x={112} y={34} w={108} h={56} seed={200} fill={DUST} />
      {[0, 1, 2].map((c) => [0, 1].map((r) => (
        <g key={`${c}${r}`}>
          <Box x={118 + c * 34} y={39 + r * 25} w={28} h={20} seed={210 + c * 3 + r} fill="#fff8ea" sw={1.3} />
          <Scribble x={121 + c * 34} y={42 + r * 25} w={22} h={14} seed={220 + c * 7 + r * 3} />
        </g>
      )))}
      <rect x="160" y="30" width="12" height="7" fill={GOLD} opacity=".85" />
      {/* director's chair */}
      <Ln pts={[[52, 262], [100, 196]]} seed={230} w={3.2} />
      <Ln pts={[[100, 262], [52, 196]]} seed={231} w={3.2} />
      <Box x={46} y={190} w={60} h={10} seed={232} fill={ORANGE} />
      <Ln pts={[[50, 190], [50, 140]]} seed={234} w={3} />
      <Ln pts={[[102, 190], [102, 140]]} seed={235} w={3} />
      <Box x={46} y={144} w={60} h={22} seed={236} fill={INK} />
      <text x="76" y="159" textAnchor="middle" fontFamily="Space Mono, monospace" fontWeight="700" fontSize="8.5" letterSpacing="1" fill={DUST}>DIRECTOR</text>
      {/* monitor on a stand */}
      <Box x={232} y={104} w={56} h={40} seed={240} fill={INK} />
      <Box x={237} y={109} w={46} h={30} seed={242} fill="#3a5a7a" sw={1.4} />
      <Shape pts={[[244, 132], [256, 116], [266, 126], [276, 112], [281, 134]]} seed={244} fill={ORANGE} w={1.2} />
      <Ln pts={[[260, 144], [260, 236]]} seed={246} w={3} />
      <Ln pts={[[260, 236], [240, 262]]} seed={247} w={2.6} />
      <Ln pts={[[260, 236], [282, 262]]} seed={248} w={2.6} />
      <Ln pts={[[260, 236], [262, 262]]} seed={249} w={2.6} />
      {/* clapperboard on the floor */}
      <Mark mark={clapper} x={226} y={262} width="44" height="48" color={INK} />
    </g>
  )
}

/** Designer: moodboard, desk with screen and lamp, a speaker, a spray can. */
function DesignerRoom() {
  return (
    <g>
      {/* moodboard */}
      <Box x={46} y={36} w={72} h={64} seed={300} fill="#c9a46b" hatch="room-hatch-light" />
      {[[52, 42, ORANGE], [76, 44, GOLD], [98, 42, INK], [54, 68, DUST], [78, 70, BURNT], [100, 70, ORANGE]].map(([x, y, c], i) => (
        <g key={i}>
          <Box x={x as number} y={y as number} w={15} h={20} seed={310 + i * 3} fill={c as string} sw={1.4} />
          <circle cx={(x as number) + 7} cy={(y as number) + 1} r="2" fill="#d33" />
        </g>
      ))}
      {/* speaker */}
      <Box x={48} y={196} w={34} h={66} seed={330} fill={INK} />
      <Oval cx={65} cy={216} rx={9} seed={332} fill="#3a302a" w={1.8} />
      <Oval cx={65} cy={244} rx={12} seed={334} fill="#3a302a" w={1.8} />
      {/* desk with screen */}
      <Box x={208} y={196} w={86} h={10} seed={340} fill={BURNT} />
      <Ln pts={[[214, 206], [214, 262]]} seed={342} w={2.8} />
      <Ln pts={[[288, 206], [288, 262]]} seed={343} w={2.8} />
      <Box x={226} y={140} w={58} h={44} seed={344} fill={INK} />
      <Box x={231} y={145} w={48} h={34} seed={346} fill={ORANGE} sw={1.4} />
      <Shape pts={[[238, 172], [250, 152], [262, 170]]} seed={348} fill={DUST} w={1.2} />
      <Oval cx={268} cy={158} rx={6} seed={349} fill={GOLD} w={1.2} />
      <Ln pts={[[255, 184], [255, 196]]} seed={350} w={3} />
      {/* desk lamp */}
      <Ln pts={[[292, 196], [300, 160], [282, 140]]} seed={352} w={2.6} />
      <Shape pts={[[272, 134], [290, 132], [286, 146], [276, 146]]} seed={354} fill={GOLD} w={2} />
      {/* spray can */}
      <Mark mark={spray} x={214} y={168} width="16" height="28" color={INK} />
    </g>
  )
}

/** Photographer: darkroom. Prints drying on a line, a softbox, a camera on a tripod. */
function PhotographerRoom() {
  return (
    <g>
      {/* drying line with prints */}
      <Ln pts={[[40, 52], [165, 60], [290, 52]]} seed={400} w={1.6} />
      {[[52, 54, -4], [90, 57, 3], [196, 57, -2], [236, 55, 4], [266, 54, -5]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + 12} ${y})`}>
          <Box x={x} y={y + 2} w={24} h={30} seed={410 + i * 4} fill={DUST} sw={1.6} />
          <Box x={x + 3} y={y + 5} w={18} h={18} seed={412 + i * 4} fill={i % 2 ? '#3a302a' : BURNT} sw={1} />
          <rect x={x + 9} y={y - 3} width="6" height="9" fill={INK} />
        </g>
      ))}
      {/* softbox */}
      <Shape pts={[[44, 100], [104, 92], [96, 152], [50, 156]]} seed={430} fill="#fff4dc" w={2.6} />
      <Ln pts={[[74, 154], [74, 236]]} seed={432} w={2.6} />
      <Ln pts={[[74, 236], [54, 262]]} seed={433} w={2.4} />
      <Ln pts={[[74, 236], [94, 262]]} seed={434} w={2.4} />
      {/* camera on a tripod */}
      <Mark mark={camera} x={232} y={120} width="50" height="37" color={INK} />
      <Ln pts={[[257, 156], [257, 206]]} seed={440} w={3} />
      <Ln pts={[[257, 206], [234, 262]]} seed={441} w={2.6} />
      <Ln pts={[[257, 206], [282, 262]]} seed={442} w={2.6} />
      <Ln pts={[[257, 206], [259, 262]]} seed={443} w={2.6} />
      {/* film rolls */}
      <Box x={108} y={262} w={12} h={16} seed={450} fill={GOLD} sw={1.6} />
      <Box x={122} y={266} w={12} h={14} seed={452} fill={INK} sw={1.6} />
    </g>
  )
}

/** Stylist: mannequin with a measuring tape, a full rail, shoe boxes, a tall mirror. */
function StylistRoom() {
  return (
    <g>
      {/* tall mirror on the back wall */}
      <Oval cx={166} cy={66} rx={26} ry={34} seed={500} fill="#cfe0e6" />
      {/* mannequin */}
      <Shape pts={[[56, 102], [92, 102], [98, 124], [90, 176], [58, 176], [50, 124]]} seed={510} fill={DUST} hatch="room-hatch" />
      <Oval cx={74} cy={96} rx={8} ry={6} seed={512} fill={DUST} w={2} />
      <Ln pts={[[74, 176], [74, 246]]} seed={514} w={3} />
      <Ln pts={[[56, 262], [74, 246], [92, 262]]} seed={515} w={2.6} />
      <Ln pts={[[58, 112], [70, 124], [82, 118], [92, 132], [86, 160]]} seed={516} w={3.2} color={GOLD} />
      {/* full rail */}
      <Rack x1={222} x2={290} top={96} seed={520} colors={[GOLD, INK, ORANGE, DUST, BURNT]} />
      {/* shoe boxes */}
      <Box x={234} y={238} w={44} h={24} seed={540} fill={ORANGE} />
      <Box x={238} y={218} w={38} h={20} seed={542} fill={INK} />
      <Box x={242} y={202} w={30} h={16} seed={544} fill={DUST} />
    </g>
  )
}

export const ROOM_PROPS: Record<string, () => ReactNode> = {
  model: ModelRoom,
  director: DirectorRoom,
  designer: DesignerRoom,
  photographer: PhotographerRoom,
  stylist: StylistRoom,
}

/** Back-wall colour per room. */
export const ROOM_WALL: Record<string, string> = {
  model: '#FFD98A',
  director: '#F2EEE6',
  designer: '#E6DFCF',
  photographer: '#E8743A',
  stylist: '#FFE3B0',
}
