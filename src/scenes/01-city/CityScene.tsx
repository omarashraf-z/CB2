import { useSceneTimeline } from '../../camera/Camera'
import { Sky } from './world/Sky'
import { Far } from './world/Far'
import { Mid } from './world/Mid'
import { MainBuilding } from './world/MainBuilding'
import { Street } from './world/Street'
import './city.css'

/**
 * SCENE 01 · THE CITY
 * The whole Cairo skyline at night. The main building's billboard carries the logo.
 * The world drawn here is shared: later scenes zoom into it through the data-layer / data-cam names.
 */
export function CityScene() {
  useSceneTimeline('city', (tl) => {
    // Resting point: the full city (time 0). Scrolling starts the push towards the main building.
    tl.to('[data-cam="note"], [data-cam="cue"]', { autoAlpha: 0, duration: 0.25 }, 0)
      .to('[data-layer="sky"]', { scale: 1.04, duration: 1 }, 0)
      .to('[data-layer="far"]', { scale: 1.1, duration: 1 }, 0)
      .to('[data-layer="mid"]', { scale: 1.22, duration: 1 }, 0)
      .to('[data-layer="main"]', { scale: 1.36, duration: 1 }, 0)
      .to('[data-layer="street"]', { scale: 1.6, yPercent: 8, duration: 1 }, 0)
      // the city's idle animations rest once we are past it
      .set('.scene-city', { className: 'scene scene-city is-past' }, 0.98)
  })

  return (
    <section className="scene scene-city" id="scene-city" aria-labelledby="city-title">
      <h1 id="city-title" className="sr-only">Cityboys: creative production out of Cairo.</h1>
      <div className="world">
        <div className="world-layer" data-layer="sky"><Sky /></div>
        <div className="world-layer" data-layer="far"><Far /></div>
        <div className="world-layer" data-layer="mid"><Mid /></div>
        <div className="world-layer" data-layer="main">
          <MainBuilding />
          <p className="city-note hand" data-cam="note" aria-hidden="true">
            that's us.
            <svg viewBox="0 0 120 80" className="city-note-arrow">
              <path d="M110 6C86 14 58 30 40 56" />
              <path d="M28 40L38 60L58 52" />
            </svg>
          </p>
        </div>
        <div className="world-layer" data-layer="street"><Street /></div>
      </div>
      <div className="scroll-cue label" data-cam="cue" aria-hidden="true">
        <span>scroll to zoom in</span>
        <svg viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" /></svg>
      </div>
    </section>
  )
}
