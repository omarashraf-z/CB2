import { useSceneTimeline } from '../../camera/Camera'
import './next.css'

/** Temporary end card, until Scene 02 (who we are) is built. Delete this folder then. */
export function NextScene() {
  useSceneTimeline('next', (tl) => {
    tl.fromTo('.next-card', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.45)
  })
  return (
    <section className="scene scene-next" id="scene-next">
      <div className="next-card">
        <p className="label">scene 02 · who we are</p>
        <h2>coming next.</h2>
        <p className="hand">the camera keeps going from here →</p>
      </div>
    </section>
  )
}
