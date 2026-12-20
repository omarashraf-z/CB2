import { useSceneTimeline } from '../../camera/Camera'
import './next.css'

/** Temporary end card, until Scene 04 (the work) is built. Delete this folder then. */
export function NextScene() {
  useSceneTimeline('next', (tl) => {
    tl.to('.boy-card', { autoAlpha: 0, duration: 0.2 }, 0.05)
      .to('.next-card', { autoAlpha: 1, translate: '0px 0px', duration: 0.5, ease: 'power2.out' }, 0.45)
  })
  return (
    <section className="scene scene-next" id="scene-next">
      <div className="next-card">
        <p className="label">scene 04 · the work</p>
        <h2>coming next.</h2>
        <p className="hand">through the middle window, next →</p>
      </div>
    </section>
  )
}
