import { useCamera } from '../camera/Camera'
import { Mark } from '../brand/Mark'
import { monogram, wordmark } from '../brand/marks'
import { SCENES } from '../scenes'
import './header.css'

/** Fixed header: the logo (lockup on big screens, CB monogram on phones) and the call to action. */
export function Header() {
  const { goTo } = useCamera()
  const contact = SCENES.find((s) => s.id === 'contact') ?? SCENES[SCENES.length - 1]
  return (
    <header className="site-header">
      <a className="brand" href="#scene-city" aria-label="Cityboys, back to the city"
        onClick={(e) => { e.preventDefault(); goTo(SCENES[0].id) }}>
        <Mark mark={wordmark} className="brand-wm" />
        <Mark mark={monogram} className="brand-cb" />
      </a>
      <a className="cta" href={`#scene-${contact.id}`} onClick={(e) => { e.preventDefault(); goTo(contact.id) }}>
        hit up the boys <span aria-hidden="true">→</span>
      </a>
    </header>
  )
}
