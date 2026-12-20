import { useRef } from 'react'
import { useSceneTimeline } from '../../camera/Camera'
import { focus, measure } from '../../camera/world'
import { Mark } from '../../brand/Mark'
import { boyFull } from '../../brand/marks'
import site from '../../content/site.json'
import { fn, nearShot, PORTAL } from '../04-work/WorkScene'
import { ContactForm } from './ContactForm'
import './contact.css'

const OUT = 0.25 // the work fades, the flash, the tunnel in reverse
const BACK = 0.75 // out of the window…
const HOME = 0.9 // …and all the way back to the city

/**
 * Where the city reappears behind the tunnel: the glowing window, but not too close. Starting the
 * pull-back from deep inside the window made the browser hold a huge copy of the city while
 * zooming out, and the screen went black for a moment.
 */
const exitShot = () => {
  const near = nearShot()
  return focus(PORTAL.x, PORTAL.y, near.scale * 0.6)
}
export const contactLength = OUT + BACK + HOME + 0.15
export const contactRests = [contactLength]

const c = site.contact

/** Where the contact links go. Empty values are left out. */
function links() {
  const out: { label: string; href: string; kind: string }[] = []
  if (c.email) out.push({ label: c.email, href: `mailto:${c.email}`, kind: 'email' })
  if (c.instagram) out.push({ label: `@${c.instagram}`, href: `https://instagram.com/${c.instagram}`, kind: 'instagram' })
  if (c.tiktok) out.push({ label: `@${c.tiktok}`, href: `https://www.tiktok.com/@${c.tiktok}`, kind: 'tiktok' })
  if (c.whatsapp) out.push({ label: 'whatsapp', href: `https://wa.me/${c.whatsapp}`, kind: 'whatsapp' })
  return out
}
/** Without an email set, the big button falls back to an Instagram message (or WhatsApp). */
function mainHref() {
  if (c.email) return `mailto:${c.email}?subject=${encodeURIComponent('A gig for the boys')}`
  if (c.instagram) return `https://ig.me/m/${c.instagram}`
  if (c.whatsapp) return `https://wa.me/${c.whatsapp}`
  return '#'
}

/** The final shot: the whole city again, moved aside to make room for the panel on wide screens. */
const homeX = () => { const m = measure(); return m.landscape ? m.vw * 0.17 : 0 }

/**
 * SCENE 05 · WORK WITH US
 * Out of the window, back through the tunnel, and all the way back to the city.
 * The work goes home; the contact panel comes in beside the building.
 */
export function ContactScene() {
  useSceneTimeline('contact', (tl) => {
    const layers = '[data-layer="sky"], [data-layer="far"], [data-layer="mid"], [data-layer="main"], [data-layer="street"]'
    // leave the screening room in a flash, back into the glowing window
    tl.to('.work-room', { autoAlpha: 0, duration: 0.08 }, 0.1)
      .to('.tunnel-flash', { autoAlpha: 1, duration: 0.08 }, 0.04)
      .set('.tunnel', { autoAlpha: 1 }, 0.12)
      // behind the flash and the tunnel: the city comes back, already at the window
      .set('[data-layer="main"], [data-layer="mid"]', { ...fn(exitShot) }, 0.12)
      .set('.scene-city', { autoAlpha: 1 }, 0.12)
      .to('.tunnel-flash', { autoAlpha: 0, duration: 0.12 }, 0.14)
      .fromTo('.tunnel .arch', { scale: 5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, stagger: { each: 0.03, from: 'end' }, duration: 0.2, ease: 'power2.out', immediateRender: false }, 0.12)
      .to('.tunnel', { autoAlpha: 0, duration: 0.22 }, OUT)
      // back out of the window, then all the way home: every layer returns to the opening shot
      // out of the window and all the way home, in one pull-back
      .to(layers, { scale: 1, x: homeX, y: 0, yPercent: 0, duration: BACK + HOME, ease: 'power2.inOut' }, OUT)
      // the sky and the skyline come back early, so the frame is never empty
      .to('[data-layer="sky"], [data-layer="far"], [data-layer="street"]', { autoAlpha: 1, duration: 0.2 }, OUT + BACK * 0.6)
      // back at the city view: just windows again
      .to('[data-cover]', { autoAlpha: 1, duration: 0.2 }, OUT + BACK + HOME * 0.45)
      .to('.contact-wrap', { autoAlpha: 1, translate: '0px 0px', duration: 0.35, ease: 'power2.out' }, OUT + BACK + HOME * 0.55)
      .to('.contact-boy', { translate: '0px 0px', duration: 0.25, ease: 'back.out(1.6)' }, OUT + BACK + HOME * 0.8)
  })

  const list = links()
  const formRef = useRef<HTMLDialogElement>(null)
  return (
    <section className="scene scene-contact" id="scene-contact" aria-labelledby="contact-title">
      <div className="contact-wrap">
      {/* The Boy only ever peeks in from an edge: here, over the top of the panel */}
      <div className="contact-boy" aria-hidden="true"><Mark mark={boyFull} /></div>
      <div className="contact-panel">
        <p className="tape">{c.label}</p>
        <h2 id="contact-title" className="contact-title">{c.title}</h2>
        <p className="contact-body">{c.body}</p>
        {c.email ? (
          // with an email set, the big button opens the form: name, phone, message → Gmail
          <button type="button" className="contact-cta" onClick={() => formRef.current?.showModal()}>
            {c.cta} <span aria-hidden="true">→</span>
          </button>
        ) : (
          <a className="contact-cta" href={mainHref()} target="_blank" rel="noreferrer">
            {c.cta} <span aria-hidden="true">→</span>
          </a>
        )}
        {list.length > 0 && (
          <ul className="contact-links" aria-label="Find the boys">
            {list.map((l) => (
              <li key={l.kind}>
                <a href={l.href} target={l.kind === 'email' ? undefined : '_blank'} rel="noreferrer">
                  <span className="label">{l.kind}</span> {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="contact-note hand" aria-hidden="true">{c.note}</p>
        <p className="contact-foot label">
          <span>{c.place} · 30.0444° N 31.2357° E</span>
          <span>© {new Date().getFullYear()} Cityboys. {c.signoff}</span>
        </p>
      </div>
      </div>
      {c.email && <ContactForm ref={formRef} />}
    </section>
  )
}
