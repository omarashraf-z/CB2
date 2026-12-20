import { useCamera, useSceneTimeline } from '../../camera/Camera'
import { useReached } from '../../camera/progress'
import { focus, measure } from '../../camera/world'
import { MAIN } from '../01-city/world/MainBuilding'
import { arch } from '../../lib/sketch'
import { PROJECTS, type Project } from '../../content/projects'
import { Cover } from './Cover'
import './work.css'

// Timings, in screens of scrolling.
const APPROACH = 0.8 // from the last of the boys to the glowing window
const DIVE = 0.7 // through it
const ARRIVE = 0.35 // the flash clears, the work appears
const STEP = 0.6 // from one project to the next
const IN = APPROACH + DIVE + ARRIVE

export const workLength = IN + (PROJECTS.length - 1) * STEP
export const workRests = PROJECTS.map((_, i) => IN + i * STEP)
/** From the first frame to the last, the strip scrolls like a normal page. */
export const workFree: [number, number] = [IN, IN + (PROJECTS.length - 1) * STEP]

export const PORTAL = { x: MAIN.portal.x + MAIN.portal.w / 2, y: MAIN.portal.y + MAIN.portal.h / 2 }

/** The glowing window, big on screen. (Scene 05 starts its pull-back from a share of it.) */
export function nearShot() {
  const m = measure()
  const scale = Math.min((0.72 * m.vh) / (MAIN.portal.h * m.u), (0.8 * m.vw) / (MAIN.portal.w * m.u))
  return focus(PORTAL.x, PORTAL.y, scale)
}
/**
 * Deep into the window. The tunnel covers the screen for most of the dive, so the camera doesn't
 * need to go all the way in: a moderate zoom looks the same and is far less for the browser to
 * draw (a huge zoom left the screen black for a moment when coming back out).
 */
function throughShot() {
  return focus(PORTAL.x, PORTAL.y + 10, nearShot().scale * 1.7)
}
export const fn = (f: () => { scale: number; x: number; y: number }) => ({ scale: () => f().scale, x: () => f().x, y: () => f().y })

/** Distance between two frames of the strip, in px. */
function pitch() {
  const frames = document.querySelectorAll<HTMLElement>('.frame')
  return frames.length > 1 ? frames[1].offsetLeft - frames[0].offsetLeft : 0
}

function Info({ p, i }: { p: Project; i: number }) {
  return (
    <article className="work-info" data-info={i}>
      <p className="work-meta label">
        <span className="o">{p.code}</span><span>{p.client}</span><span>{p.year}</span>
      </p>
      <h3 className="work-title">{p.title}</h3>
      <p className="work-blurb">{p.blurb}</p>
      <ul className="work-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      {p.link && <a className="work-link" href={p.link} target="_blank" rel="noreferrer">see the work <span aria-hidden="true">↗</span></a>}
    </article>
  )
}

function Frame({ p, i, load }: { p: Project; i: number; load: boolean }) {
  const body = <div className="frame-img"><Cover p={p} i={i} load={load} /></div>
  return (
    <li className="frame" data-frame={i}>
      {p.link ? <a href={p.link} target="_blank" rel="noreferrer" aria-label={`${p.title}: see the work`}>{body}</a> : body}
      <span className="frame-no">{i + 1}A ▸</span>
      {/* grease-pencil circle around the pick */}
      <svg className="pick" viewBox="0 0 120 140" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M64 4C98 6 118 34 116 72C114 112 90 136 58 136C24 134 4 106 5 70C6 32 28 6 66 9C80 10 92 16 100 24" />
      </svg>
    </li>
  )
}

/**
 * SCENE 04 · THE WORK
 * The camera flies through the glowing middle window. Inside: a film contact sheet.
 * Inside, the strip scrolls like a normal page (free scrolling); the frame in the middle gets
 * circled in grease pencil and its details show under the strip.
 */
export function WorkScene() {
  const { mode } = useCamera()
  // covers start loading once the camera is among the boys, so they're ready on arrival
  const load = useReached(2) || mode === 'reduced'

  useSceneTimeline('work', (tl) => {
    const D = APPROACH + DIVE
    tl.to('.boy-card', { autoAlpha: 0, duration: 0.15 }, 0)
      // towards the glowing window…
      .to('[data-layer="main"], [data-layer="mid"]', { ...fn(nearShot), duration: APPROACH, ease: 'power2.inOut' }, 0)
      // …and through it, faster and faster
      .to('[data-layer="main"], [data-layer="mid"]', { ...fn(throughShot), duration: DIVE, ease: 'power3.in' }, APPROACH)
      .to('.tunnel', { autoAlpha: 1, duration: 0.14 }, APPROACH + DIVE * 0.3)
      .to('.tunnel .arch', { scale: 5, autoAlpha: 0, stagger: 0.06, duration: 0.42, ease: 'power2.in' }, APPROACH + DIVE * 0.34)
      .to('.tunnel-flash', { autoAlpha: 1, duration: 0.08, ease: 'power1.in' }, D - 0.08)
      // inside: the city is gone, the work is here
      // inside: the city is switched off (nothing to draw behind the screening room)
      .set('.scene-city, .scene-about, .scene-boys', { autoAlpha: 0 }, D)
      .set('.work-room', { autoAlpha: 1 }, D)
      .to('.tunnel', { autoAlpha: 0, duration: 0.05 }, D)
      .to('.tunnel-flash', { autoAlpha: 0, duration: 0.25, ease: 'power1.out' }, D)
      .to('.work-head > *', { autoAlpha: 1, translate: '0px 0px', stagger: 0.05, duration: 0.2 }, D + 0.05)
      .to('.strip', { autoAlpha: 1, translate: '0px 0px', duration: 0.25, ease: 'power2.out' }, D + 0.05)
      .to('[data-frame="0"]', { opacity: 1, duration: 0.15 }, D + 0.15)
      .to('[data-info="0"]', { autoAlpha: 1, translate: '0px 0px', duration: 0.2 }, D + 0.15)
      .to('[data-frame="0"] .pick path', { strokeDashoffset: 0, duration: 0.2, ease: 'power1.inOut' }, IN - 0.2)

    // frame to frame. The strip follows the scroll exactly (free scrolling), so you can stop
    // anywhere: a project's details show while its frame is near the middle and swap halfway.
    PROJECTS.slice(1).forEach((_, j) => {
      const k = j + 1
      const t = IN + j * STEP
      tl.to(`[data-frame="${k - 1}"] .pick`, { autoAlpha: 0, duration: STEP * 0.1 }, t)
        .to('.strip', { x: () => -k * pitch(), duration: STEP, ease: 'none' }, t)
        .to(`[data-frame="${k - 1}"]`, { opacity: 0.4, duration: STEP * 0.5 }, t)
        .to(`[data-info="${k - 1}"]`, { autoAlpha: 0, translate: '0px -16px', duration: STEP * 0.12, ease: 'power1.in' }, t + STEP * 0.3)
        .to(`[data-frame="${k}"]`, { opacity: 1, duration: STEP * 0.5 }, t + STEP * 0.5)
        .to(`[data-info="${k}"]`, { autoAlpha: 1, translate: '0px 0px', duration: STEP * 0.12, ease: 'power1.out' }, t + STEP * 0.58)
        .to(`[data-frame="${k}"] .pick path`, { strokeDashoffset: 0, duration: STEP * 0.25, ease: 'power1.inOut' }, t + STEP * 0.75)
    })
  })

  return (
    <section className="scene scene-work" id="scene-work" aria-labelledby="work-title">
      {mode === 'full' && (
        <div className="tunnel" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <div key={k} className="arch" style={{ ['--k' as string]: k }}>
              <svg viewBox="-30 -40 60 80"><path d={arch(-24, -34, 48, 72, { seed: 900 + k, amp: 0.5 })} /></svg>
            </div>
          ))}
          <div className="tunnel-flash" />
        </div>
      )}
      <div className="work-room">
        <header className="work-head">
          <p className="label">04 // the work</p>
          <h2 id="work-title">New work.</h2>
        </header>
        {mode === 'full' ? (
          <>
            <div className="strip-wrap">
              <ol className="strip">
                {PROJECTS.map((p, i) => <Frame key={p.id} p={p} i={i} load={load} />)}
              </ol>
            </div>
            <div className="work-infos">
              {PROJECTS.map((p, i) => <Info key={p.id} p={p} i={i} />)}
            </div>
          </>
        ) : (
          <ol className="work-list">
            {PROJECTS.map((p, i) => (
              <li key={p.id}>
                <div className="frame-img"><Cover p={p} i={i} load /></div>
                <Info p={p} i={i} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
