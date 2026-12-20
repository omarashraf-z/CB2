import { arch, ellipse, line, poly, rect, rng } from '../../../lib/sketch'
import { Mark } from '../../../brand/Mark'
import { monogram } from '../../../brand/marks'
import { Billboard } from './Billboard'
// Scene 03 puts the boys in these windows (see src/content/characters.json).
import { CHARACTERS, parseWindow } from '../../../content/characters'
import { Room } from '../../03-boys/rooms/Room'
import type { Character } from '../../../content/characters'
import { BURNT, DUST, GOLD, GROUND, INK, MAIN_FILL, MAIN_SHADE, ORANGE, VIEWBOX, WINDOW_DARK } from './colors'

/*
  The main building, in world units.
  Facade: three columns. Left and right columns are windows (the characters live there).
  Middle column: a hanging banner (the "who we are" panel) above the special window (the portal).
*/
export const MAIN = {
  x: 600, w: 400, top: 390,
  cols: [668, 800, 932],
  floors: [425, 515, 605, 695],
  winW: 66, winH: 70,
  banner: { x: 752, y: 420, w: 96, h: 168 },
  portal: { x: 756, y: 606, w: 88, h: 160 },
}

function Window({ cx, y, lit, seed, who }: { cx: number; y: number; lit: boolean; seed: number; who?: Character }) {
  const { winW: w, winH: h } = MAIN
  const x = cx - w / 2
  const r = rng(seed)
  const open = who ? true : r() > 0.4
  return (
    <g>
      {/* stone surround */}
      <path d={rect(x - 7, y - 7, w + 14, h + 14, { seed, amp: 0.8, step: 14 })} fill="#c4b08d" stroke={INK} strokeWidth="3.5" />
      <path d={rect(x, y, w, h, { seed: seed + 1, amp: 0.8, step: 12 })} fill={lit ? GOLD : WINDOW_DARK} stroke={INK} strokeWidth="4" />
      {who && (
        // one of the boys lives here: their room sits behind the glass
        <>
          <Room c={who} x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} />
          <path d={rect(x, y, w, h, { seed: seed + 1, amp: 0.8, step: 12 })} fill="none" stroke={INK} strokeWidth="4" />
        </>
      )}
      {/* An ordinary window. Over a character's room it is a cover: from the street you only see
          windows. The camera lifts the cover (data-cover) once it flies into the building. */}
      <g data-cover={who ? '' : undefined}>
        {who && <path d={rect(x, y, w, h, { seed: seed + 1, amp: 0.8, step: 12 })} fill={GOLD} stroke={INK} strokeWidth="4" />}
        {lit && <path d={rect(x + 3, y + h * 0.62, w - 6, h * 0.38 - 3, { seed: seed + 2, amp: 0.5, step: 12 })} fill={ORANGE} opacity=".45" />}
        {/* close-up detail: a bare bulb on a cord in lit rooms, a TV glow in some dark ones */}
        {lit ? (
          <g>
            <path d={line([[cx + w * 0.22, y + 2], [cx + w * 0.22, y + 16]], { seed: seed + 9, amp: 0.3, step: 6 })} stroke={INK} strokeWidth="1.6" fill="none" />
            <circle cx={cx + w * 0.22} cy={y + 19} r="3.4" fill={DUST} stroke={INK} strokeWidth="1.4" />
          </g>
        ) : (
          r() > 0.5 && <path d={rect(x + w * 0.55, y + h * 0.55, w * 0.3, h * 0.25, { seed: seed + 10, amp: 0.4, step: 8 })} fill="#4a6fa0" opacity=".55" />
        )}
        {/* window cross */}
        <path d={line([[cx, y + 2], [cx, y + h - 2]], { seed: seed + 3, amp: 0.4, step: 14 }) + line([[x + 2, y + h * 0.38], [x + w - 2, y + h * 0.38]], { seed: seed + 4, amp: 0.4, step: 14 })} stroke={INK} strokeWidth="3" fill="none" />
      </g>
      {/* wooden shutters, swung open or half closed */}
      {open ? (
        <>
          <path d={poly([[x - 2, y], [x - 20, y + 6], [x - 20, y + h - 6], [x - 2, y + h]], { seed: seed + 5, amp: 0.6, step: 12 })} fill={BURNT} stroke={INK} strokeWidth="3" />
          <path d={poly([[x + w + 2, y], [x + w + 20, y + 6], [x + w + 20, y + h - 6], [x + w + 2, y + h]], { seed: seed + 6, amp: 0.6, step: 12 })} fill={BURNT} stroke={INK} strokeWidth="3" />
        </>
      ) : (
        <path d={rect(x + 2, y + 2, w * 0.42, h - 4, { seed: seed + 7, amp: 0.6, step: 12 })} fill={BURNT} stroke={INK} strokeWidth="3" />
      )}
      {/* sill */}
      <path d={rect(x - 12, y + h + 6, w + 24, 8, { seed: seed + 8, amp: 0.5, step: 14 })} fill="#b9a482" stroke={INK} strokeWidth="3" />
    </g>
  )
}

function Balcony({ cx, y, seed }: { cx: number; y: number; seed: number }) {
  const x1 = cx - 50, x2 = cx + 50
  const bars: string[] = []
  for (let bx = x1 + 8; bx < x2 - 4; bx += 11) bars.push(line([[bx, y - 22], [bx, y]], { seed: seed + bx, amp: 0.4, step: 8 }))
  return (
    <g>
      <path d={rect(x1 - 4, y, x2 - x1 + 8, 9, { seed, amp: 0.6, step: 14 })} fill="#a89373" stroke={INK} strokeWidth="3.5" />
      <path d={bars.join('') + line([[x1, y - 22], [x2, y - 22]], { seed: seed + 1, amp: 0.6, step: 14 })} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* a plant pot on the ledge */}
      <path d={poly([[cx + 26, y - 1], [cx + 40, y - 1], [cx + 42, y - 14], [cx + 24, y - 14]], { seed: seed + 2, amp: 0.4, step: 6 })} fill={ORANGE} stroke={INK} strokeWidth="2.5" />
      <path d={line([[cx + 33, y - 14], [cx + 27, y - 32]], { seed: seed + 3, amp: 0.6, step: 6 }) + line([[cx + 33, y - 14], [cx + 40, y - 30]], { seed: seed + 4, amp: 0.6, step: 6 })} stroke="#2f5a2a" strokeWidth="4" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The building everything zooms into. Its parts carry data-cam names the scenes can target. */
export function MainBuilding() {
  const { x, w, top, cols, floors, banner: bn, portal: pt } = MAIN
  const lit = [[1, 0, 1, 1], [1, 1, 0, 1]] // left column, right column, by floor
  const at = (col: number, floor: number) => CHARACTERS.find((c) => { const p = parseWindow(c.window); return p.col === col && p.floor === floor })
  return (
    <svg className="layer" viewBox={VIEWBOX} aria-hidden="true">
      <Billboard />

      {/* rooftop clutter beside the billboard legs */}
      <path d={rect(x + 6, top - 34, 40, 34, { seed: 700, amp: 0.8, step: 10 })} fill="#7d6d5f" stroke={INK} strokeWidth="3.5" />
      <path d={ellipse(x + 26, top - 34, 20, 5, { seed: 701 })} fill="#968575" stroke={INK} strokeWidth="3" />

      {/* walls, with the right side in shade */}
      <path d={rect(x, top, w, GROUND - top + 6, { seed: 702, amp: 1.6, step: 40 })} fill={MAIN_FILL} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
      <path d={poly([[x + w - 44, top + 4], [x + w - 3, top + 4], [x + w - 3, GROUND], [x + w - 40, GROUND]], { seed: 703, amp: 0.8, step: 40 })} fill={MAIN_SHADE} opacity=".7" />
      {/* cornice and floor bands */}
      <path d={rect(x - 12, top - 4, w + 24, 20, { seed: 704, amp: 1, step: 30 })} fill="#c9b591" stroke={INK} strokeWidth="5" />
      <path d={rect(x - 6, top + 16, w + 12, 8, { seed: 705, amp: 0.8, step: 30 })} fill="#b9a482" stroke={INK} strokeWidth="3.5" />
      {floors.slice(1).map((fy, i) => (
        <path key={fy} d={line([[x + 3, fy - 13], [x + w - 3, fy - 13]], { seed: 710 + i, amp: 0.8, step: 30 })} stroke={INK} strokeWidth="2.5" opacity=".55" fill="none" />
      ))}

      {/* left and right window columns */}
      {floors.map((fy, f) => (
        <g key={fy}>
          <g data-win={`L${f}`}><Window cx={cols[0]} y={fy} lit={!!lit[0][f] || !!at(0, f)} seed={720 + f * 10} who={at(0, f)} /></g>
          <g data-win={`R${f}`}><Window cx={cols[2]} y={fy} lit={!!lit[1][f] || !!at(2, f)} seed={760 + f * 10} who={at(2, f)} /></g>
        </g>
      ))}
      <Balcony cx={cols[0]} y={floors[1] + 92} seed={800} />
      <Balcony cx={cols[2]} y={floors[3] + 92} seed={810} />

      {/* the hanging banner: the "who we are" panel */}
      <g data-cam="banner">
        <path d={line([[bn.x + 14, bn.y - 6], [bn.x + 14, bn.y]], { seed: 820, amp: 0.3, step: 6 }) + line([[bn.x + bn.w - 14, bn.y - 6], [bn.x + bn.w - 14, bn.y]], { seed: 821, amp: 0.3, step: 6 })} stroke={INK} strokeWidth="3" />
        <path d={rect(bn.x, bn.y, bn.w, bn.h, { seed: 822, amp: 1, step: 20 })} fill={INK} stroke={ORANGE} strokeWidth="5" strokeLinejoin="round" />
        <Mark mark={monogram} x={bn.x + 22} y={bn.y + 18} width={bn.w - 44} height={bn.w - 44} color={ORANGE} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={line([[bn.x + 16, bn.y + 92 + i * 16], [bn.x + bn.w - 16 - (i % 2) * 18, bn.y + 92 + i * 16]], { seed: 830 + i, amp: 0.6, step: 12 })} stroke={DUST} strokeWidth="3.5" strokeLinecap="round" opacity=".8" fill="none" />
        ))}
      </g>

      {/* the special window in the middle: the portal to the projects */}
      <g data-cam="portal">
        <path className="portal-glow" d={arch(pt.x - 18, pt.y - 18, pt.w + 36, pt.h + 26, { seed: 840, amp: 0.4 })} fill={ORANGE} opacity=".35" />
        <path d={arch(pt.x - 9, pt.y - 9, pt.w + 18, pt.h + 14, { seed: 841, amp: 0.8 })} fill="#c4b08d" stroke={INK} strokeWidth="4" />
        <path className="portal-pane" d={arch(pt.x, pt.y, pt.w, pt.h, { seed: 842, amp: 0.8 })} fill={ORANGE} stroke={INK} strokeWidth="5" />
        <path d={arch(pt.x + 12, pt.y + 12, pt.w - 24, pt.h - 30, { seed: 843, amp: 0.6 })} fill={GOLD} opacity=".55" />
        {/* a little star in the glow: something's in there */}
        <path className="portal-spark" d={`M${pt.x + pt.w / 2} ${pt.y + 52}l5 13 13 5-13 5-5 13-5-13-13-5 13-5z`} fill={DUST} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d={line([[pt.x + pt.w / 2, pt.y + 2], [pt.x + pt.w / 2, pt.y + pt.h - 2]], { seed: 844, amp: 0.4, step: 16 })} stroke={INK} strokeWidth="3" opacity=".6" fill="none" />
      </g>

      {/* ground floor: shop with the shutter half up, round CB blade sign */}
      <path d={rect(x + 14, 790, w - 28, 12, { seed: 850, amp: 0.6, step: 30 })} fill={ORANGE} stroke={INK} strokeWidth="3.5" />
      <path d={rect(x + 28, 808, 120, GROUND - 808, { seed: 851, amp: 0.8, step: 20 })} fill={GOLD} stroke={INK} strokeWidth="4" />
      <path d={rect(x + 28, 808, 120, 34, { seed: 852, amp: 0.6, step: 20 })} fill="#8d8378" stroke={INK} strokeWidth="3.5" />
      {[0, 1, 2].map((i) => <path key={i} d={line([[x + 32, 816 + i * 9], [x + 144, 816 + i * 9]], { seed: 853 + i, amp: 0.4, step: 20 })} stroke={INK} strokeWidth="1.8" fill="none" />)}
      <path d={rect(x + w - 150, 808, 122, GROUND - 808, { seed: 856, amp: 0.8, step: 20 })} fill="#8d8378" stroke={INK} strokeWidth="4" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={line([[x + w - 146, 816 + i * 9], [x + w - 32, 816 + i * 9]], { seed: 860 + i, amp: 0.4, step: 20 })} stroke={INK} strokeWidth="1.8" fill="none" />)}
      <path d={rect(x + 172, 812, 56, GROUND - 812, { seed: 870, amp: 0.6, step: 16 })} fill={WINDOW_DARK} stroke={INK} strokeWidth="4" />
      <g className="blade-sign">
        <path d={line([[x + 166, 786], [x + 166, 760], [x + 128, 760]], { seed: 871, amp: 0.3, step: 10 })} stroke={INK} strokeWidth="3" fill="none" />
        <circle cx={x + 128} cy={779} r="17" fill={DUST} stroke={INK} strokeWidth="3.5" />
        <Mark mark={monogram} x={x + 117} y={768} width="22" height="22" color={INK} />
      </g>
    </svg>
  )
}
