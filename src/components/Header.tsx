import { useCamera } from '../camera/Camera'
import { Mark } from '../brand/Mark'
import { monogram, wordmark } from '../brand/marks'
import { SCENES } from '../scenes'
import { InstagramIcon, TikTokIcon } from '../brand/social'
import site from '../content/site.json'
import './header.css'

/**
 * Fixed header: the logo (lockup on big screens, CB monogram on phones), the Instagram and TikTok
 * buttons, and the call to action. A social button only shows once its handle is set in
 * src/content/site.json (contact.instagram / contact.tiktok).
 */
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
      <div className="header-actions">
        {site.contact.instagram && (
          <a className="social" href={`https://instagram.com/${site.contact.instagram}`} target="_blank" rel="noreferrer"
            aria-label={`Cityboys on Instagram (@${site.contact.instagram})`} title={`@${site.contact.instagram} on Instagram`}>
            <InstagramIcon />
          </a>
        )}
        {site.contact.tiktok && (
          <a className="social" href={`https://www.tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noreferrer"
            aria-label={`Cityboys on TikTok (@${site.contact.tiktok})`} title={`@${site.contact.tiktok} on TikTok`}>
            <TikTokIcon />
          </a>
        )}
        <a className="cta" href={`#scene-${contact.id}`} onClick={(e) => { e.preventDefault(); goTo(contact.id) }}>
          hit up the boys <span aria-hidden="true">→</span>
        </a>
      </div>
    </header>
  )
}
