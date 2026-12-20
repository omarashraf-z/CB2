import { forwardRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import site from '../../content/site.json'

const c = site.contact

/** The email the visitor's message becomes. */
function compose(name: string, phone: string, message: string) {
  const subject = `A gig for the boys: ${name}`
  const body = `hi cityboys,\n\n${message}\n\n${name}\n${phone}`
  return {
    // Gmail in the browser, a new email already filled in: the visitor only presses Send
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(c.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    // the same email in the visitor's own mail app, for people who don't use Gmail
    mailto: `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  }
}

/**
 * "Hit up the boys" form: name, phone, message. Sending opens Gmail in a new tab with the email
 * written and addressed to the Cityboys inbox (src/content/site.json → contact.email).
 * Nothing is stored or sent by the site itself.
 */
export const ContactForm = forwardRef<HTMLDialogElement>(function ContactForm(_, ref) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const links = compose(name.trim(), phone.trim(), message.trim())

  const close = () => (ref as React.RefObject<HTMLDialogElement>).current?.close()
  const send = (e: FormEvent) => {
    e.preventDefault()
    window.open(links.gmail, '_blank', 'noopener')
  }

  // rendered straight into <body>, outside the scenes: it must not inherit their hidden states
  // or their "clicks pass through" setting
  return createPortal(
    <dialog ref={ref} className="hit-form" aria-labelledby="hit-title"
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <form onSubmit={send}>
        <button type="button" className="hit-close" onClick={close} aria-label="Close">×</button>
        <p className="tape">{c.cta}</p>
        <h3 id="hit-title" className="hit-title">Tell us what you're making.</h3>

        <label className="hit-field">
          <span className="label">name</span>
          <input name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="hit-field">
          <span className="label">phone number</span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required
            pattern="[0-9+()\-\s]{6,}" title="Digits, spaces, + ( ) or -"
            value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="hit-field">
          <span className="label">message</span>
          <textarea name="message" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="the gig, the dates, the vibe…" />
        </label>

        <button type="submit" className="contact-cta hit-send">send it via gmail <span aria-hidden="true">→</span></button>
        <p className="hit-alt">
          gmail opens with your message ready. just press send.{' '}
          <a href={links.mailto} onClick={(e) => { const f = e.currentTarget.closest('form'); if (f && !f.reportValidity()) e.preventDefault() }}>
            or use your email app
          </a>
        </p>
      </form>
    </dialog>,
    document.body,
  )
})
