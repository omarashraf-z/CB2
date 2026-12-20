import { useSceneTimeline } from '../../camera/Camera'
import './next.css'

/** Temporary end card, until Scene 03 (the boys) is built. Delete this folder then. */
export function NextScene() {
  useSceneTimeline('next', (tl) => {
    tl.to('.about-panel, .about-shade', { autoAlpha: 0, duration: 0.3 }, 0.1)
      .to('.next-card', { autoAlpha: 1, translate: '0px 0px', duration: 0.5, ease: 'power2.out' }, 0.45)
  })
  return (
    <section className="scene scene-next" id="scene-next">
      <div className="next-card">
        <p className="label">scene 03 · the boys</p>
        <h2>coming next.</h2>
        <p className="hand">the camera keeps going from here →</p>
      </div>
    </section>
  )
}
