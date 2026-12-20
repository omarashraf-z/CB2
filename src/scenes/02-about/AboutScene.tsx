import { useSceneTimeline } from '../../camera/Camera'
import { focus, measure } from '../../camera/world'
import { MAIN } from '../01-city/world/MainBuilding'
import site from '../../content/site.json'
import './about.css'

// The banner on the main building's facade: the camera lands on its centre.
const BANNER = { x: MAIN.banner.x + MAIN.banner.w / 2, y: MAIN.banner.y + MAIN.banner.h / 2 }

/** How close the camera gets: on wide screens the window columns sit either side of the text. */
function zoom() {
  const m = measure()
  if (!m.landscape) return 2.3
  // put the window columns about a third of the way out from the centre
  const columnOffset = MAIN.cols[2] - MAIN.cols[1]
  return Math.min(5, Math.max(3, (0.31 * m.vw) / (columnOffset * m.u)))
}

/**
 * SCENE 02 · WHO WE ARE
 * (Tweens only use .to(): the starting states are in about.css, so a resize or refresh
 * can never leave them half-applied.)
 * The camera flies into the main building. The banner on the facade unrolls into the text panel,
 * framed by the windows left and right. First "about", then "who we are".
 */
export function AboutScene() {
  useSceneTimeline('about', (tl) => {
    const shot = (depth: number) => ({
      scale: () => focus(BANNER.x, BANNER.y, zoom(), { depth }).scale,
      x: () => focus(BANNER.x, BANNER.y, zoom(), { depth }).x,
      y: () => focus(BANNER.x, BANNER.y, zoom(), { depth }).y,
    })
    // 0 → 1: the camera flies in
    tl.to('[data-layer="main"]', { ...shot(1), duration: 1, ease: 'power2.inOut' }, 0)
      .to('[data-layer="mid"]', { ...shot(0.8), duration: 1, ease: 'power2.inOut' }, 0)
      .to('[data-layer="far"]', { scale: 1.6, autoAlpha: 0, duration: 0.9, ease: 'power1.in' }, 0)
      .to('[data-layer="sky"]', { autoAlpha: 0, duration: 0.9, ease: 'power1.in' }, 0)
      .to('[data-layer="street"]', { yPercent: 40, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0)
      .to('.about-shade', { autoAlpha: 1, duration: 0.4 }, 0.55)
      // inside the building now: the window covers lift and the boys are home
      .to('[data-cover]', { autoAlpha: 0, duration: 0.25 }, 0.55)
      // the banner unrolls into the panel (starting states live in about.css)
      .to('.about-panel', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: 'power2.out' }, 0.58)
      // the painted banner hands over to the panel
      .to('[data-cam="banner"]', { autoAlpha: 0, duration: 0.15 }, 0.85)
      .to('.about-a > *', { translate: '0px 0px', autoAlpha: 1, stagger: 0.04, duration: 0.25, ease: 'power2.out' }, 0.75)
      // 1 → 1.6: "about" gives way to "who we are"
      .to('.about-a', { y: -30, autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 1.12)
      .to('.about-b > *', { translate: '0px 0px', autoAlpha: 1, stagger: 0.035, duration: 0.22, ease: 'power2.out' }, 1.25)
      .to('.about-roles li', { translate: '0px 0px', autoAlpha: 1, stagger: 0.02, duration: 0.12, ease: 'back.out(2)' }, 1.32)
  })

  const { about, who } = site
  return (
    <section className="scene scene-about" id="scene-about" aria-labelledby="about-title">
      <div className="about-shade" aria-hidden="true" />
      <div className="about-panel">
        <div className="about-page about-a">
          <p className="tape">{about.label}</p>
          <h2 id="about-title" className="about-title">{about.title}</h2>
          <p className="about-body">{about.body}</p>
          <p className="about-note hand">{about.note}</p>
        </div>
        <div className="about-page about-b">
          <p className="tape tape-gold">{who.label}</p>
          <h2 className="about-title">{who.title}</h2>
          <ul className="about-roles">
            {who.roles.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <p className="about-body">{who.body}</p>
          <p className="about-note hand">{who.note}</p>
        </div>
        <p className="about-slate label" aria-hidden="true">
          <span>CB-002</span><span className="about-rec">REC</span><span>CAIRO · 30.04° N</span>
        </p>
      </div>
    </section>
  )
}
