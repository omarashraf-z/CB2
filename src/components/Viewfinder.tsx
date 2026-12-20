import { useEffect, useRef } from 'react'
import { onCamera } from '../camera/progress'
import { SCENES } from '../scenes'
import './viewfinder.css'

// The timecode runs from 00:00:00:00 at the top to this many seconds at the bottom (24 fps).
const RUNTIME = 150
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')

function Corner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg className={`vf-corner vf-${pos}`} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M4 56C3.5 40 4.5 22 4 5C20 4.5 38 5.5 56 4" />
    </svg>
  )
}

/** Camera viewfinder over the whole page: corners, REC, timecode, scene slate. */
export function Viewfinder() {
  const tc = useRef<HTMLSpanElement>(null)
  const sc = useRef<HTMLSpanElement>(null)
  useEffect(
    () =>
      onCamera(({ progress, scene }) => {
        const t = progress * RUNTIME
        if (tc.current) tc.current.textContent = `TC 00:${pad(t / 60)}:${pad(t % 60)}:${pad((t * 24) % 24)}`
        const s = SCENES[scene]
        if (sc.current && s) sc.current.textContent = `SC ${pad(scene + 1)}/${pad(SCENES.length)} · ${s.title}`
      }),
    [],
  )
  return (
    <div className="viewfinder" aria-hidden="true">
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <div className="vf-bottom vf-left label">
        <span className="vf-rec">REC</span>
        <span ref={tc}>TC 00:00:00:00</span>
      </div>
      <div className="vf-bottom vf-right label">
        <span ref={sc} />
        <span className="vf-coords">30.0444° N 31.2357° E</span>
      </div>
    </div>
  )
}
