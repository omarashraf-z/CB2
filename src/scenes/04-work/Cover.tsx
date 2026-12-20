import { Mark } from '../../brand/Mark'
import { camera, chair, clapper, filmcam, microbus, spray } from '../../brand/marks'
import { coverSrc, type Project } from '../../content/projects'

const ICONS = [filmcam, camera, clapper, microbus, spray, chair]

/** A project's cover: the image from public/projects/, or a drawn placeholder in the brand colours. */
export function Cover({ p, i, load }: { p: Project; i: number; load: boolean }) {
  const src = coverSrc(p)
  if (src) {
    return load ? <img src={src} alt={`${p.title} for ${p.client}`} loading="lazy" decoding="async" /> : null
  }
  return (
    <div className={`ph ph-${i % 4}`} role="img" aria-label={`${p.title} for ${p.client} (placeholder cover)`}>
      <Mark mark={ICONS[i % ICONS.length]} className="ph-icon" />
      <span className="ph-title">{p.title}</span>
      <span className="ph-code">{p.code}</span>
    </div>
  )
}
