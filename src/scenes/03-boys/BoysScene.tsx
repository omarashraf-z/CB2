import { useEffect, useRef } from 'react'
import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { onCamera } from '../../camera/progress'
import { focus, measure } from '../../camera/world'
import { MAIN } from '../01-city/world/MainBuilding'
import { CHARACTERS, parseWindow, type Character } from '../../content/characters'
import { Room } from './rooms/Room'
import { wantCharacters } from './load'
import './boys.css'

/** Time (in screens) the camera takes to fly from the "who we are" panel to the first window. */
export const ENTER = 0.9
/** Time for each move from one of the boys to the next. */
export const STEP = 0.7

/** Centre of a character's window, in world units. */
function windowCentre(c: Character) {
  const { col, floor } = parseWindow(c.window)
  return { x: MAIN.cols[col], y: MAIN.floors[floor] + MAIN.winH / 2, left: col === 0 }
}

/** 'side': the window on one side, the card beside it. 'stacked': window on top, card below. */
function layout(m = measure()) {
  return m.vw * 0.64 - 0.46 * m.vh > 320 ? 'side' : 'stacked'
}

/** The shot for one of the boys: the window big on one side, their card on the other (or below, on phones). */
function shot(c: Character) {
  const m = measure()
  const w = windowCentre(c)
  if (layout(m) === 'side') {
    const scale = (0.6 * m.vh) / (MAIN.winH * m.u)
    return focus(w.x, w.y, scale, { sx: m.vw * (w.left ? 0.36 : 0.64), sy: m.vh * 0.5 })
  }
  const scale = Math.min((0.72 * m.vw) / (MAIN.winW * m.u), (0.46 * m.vh) / (MAIN.winH * m.u))
  return focus(w.x, w.y, scale, { sy: m.vh * 0.36 })
}

const at = (c: Character) => ({
  scale: () => shot(c).scale,
  x: () => shot(c).x,
  y: () => shot(c).y,
})

/** Scene length and resting points, from the number of characters. */
export const boysLength = ENTER + (CHARACTERS.length - 1) * STEP
export const boysRests = CHARACTERS.map((_, i) => ENTER + i * STEP)

function Card({ c, i }: { c: Character; i: number }) {
  const { floor, col } = parseWindow(c.window)
  return (
    <article className={`boy-card ${col === 0 ? 'card-right' : 'card-left'}`} data-boy={i}>
      <p className="tape">one of the boys</p>
      <h3 className="boy-job">the {c.job}.</h3>
      {c.name && <p className="boy-name">{c.name}</p>}
      <p className="boy-line hand">{c.line}</p>
      <p className="boy-slate label">
        <span>CB-03{i + 1}</span><span>floor {floor + 1} · window {col === 0 ? 'L' : 'R'}</span>
      </p>
    </article>
  )
}

/**
 * SCENE 03 · THE BOYS
 * The panel rolls back up and the camera flies window to window. Each of the boys is a resting point:
 * their room, drawn by hand, and a card with their job.
 */
export function BoysScene() {
  const { mode } = useCamera()
  const sectionRef = useRef<HTMLElement>(null)

  // load the character images once the camera heads into the building (or, without the camera,
  // once this section is close)
  useEffect(() => {
    if (mode === 'full') return onCamera(({ scene }) => { if (scene >= 1) wantCharacters() })
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) wantCharacters() }, { rootMargin: '800px' })
    io.observe(el)
    return () => io.disconnect()
  }, [mode])

  // tell the CSS which layout the camera is using
  useEffect(() => {
    const set = () => { if (sectionRef.current) sectionRef.current.dataset.layout = layout() }
    set()
    addEventListener('resize', set)
    return () => removeEventListener('resize', set)
  }, [])

  useSceneTimeline('boys', (tl) => {
    // the panel rolls back up into the banner
    tl.to('.about-b > *', { autoAlpha: 0, duration: 0.1 }, 0)
      .to('.about-panel', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.2, ease: 'power2.in' }, 0.02)
      .to('.about-panel', { autoAlpha: 0, duration: 0.08 }, 0.14)
      .to('.about-shade', { autoAlpha: 0, duration: 0.3 }, 0.05)
      .to('[data-cam="banner"]', { autoAlpha: 1, duration: 0.1 }, 0.05)
    // fly to the first of the boys; the neighbours join the facade's plane
    const first = CHARACTERS[0]
    tl.to('[data-layer="main"]', { ...at(first), duration: ENTER, ease: 'power2.inOut' }, 0)
      .to('[data-layer="mid"]', { ...at(first), duration: ENTER, ease: 'power2.inOut' }, 0)
      .to('[data-boy="0"]', { autoAlpha: 1, translate: '0px 0px', duration: 0.18, ease: 'power2.out' }, ENTER - 0.2)
    // then window to window
    CHARACTERS.slice(1).forEach((c, k) => {
      const t = ENTER + k * STEP
      tl.to(`[data-boy="${k}"]`, { autoAlpha: 0, translate: '0px -20px', duration: 0.14, ease: 'power2.in' }, t)
        .to('[data-layer="main"]', { ...at(c), duration: STEP, ease: 'power2.inOut' }, t)
        .to('[data-layer="mid"]', { ...at(c), duration: STEP, ease: 'power2.inOut' }, t)
        .to(`[data-boy="${k + 1}"]`, { autoAlpha: 1, translate: '0px 0px', duration: 0.16, ease: 'power2.out' }, t + STEP - 0.18)
    })
  })

  return (
    <section className="scene scene-boys" id="scene-boys" ref={sectionRef} aria-labelledby="boys-title">
      <h2 id="boys-title" className="sr-only">The boys</h2>
      {mode === 'full' ? (
        CHARACTERS.map((c, i) => <Card key={c.id} c={c} i={i} />)
      ) : (
        <ul className="boys-list">
          {CHARACTERS.map((c, i) => (
            <li key={c.id}>
              <Room c={c} className="boys-room" />
              <Card c={c} i={i} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
