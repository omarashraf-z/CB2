import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import type { SceneBuilder, SceneDef } from './types'
import type { MotionMode } from './motion'
import { emit } from './progress'

gsap.registerPlugin(ScrollTrigger)
// Phones show and hide the address bar while scrolling; don't re-measure for that.
ScrollTrigger.config({ ignoreMobileResize: true })

type CameraApi = {
  mode: MotionMode
  /** A scene hands the camera its moves. Call once, from the scene component. */
  register: (id: string, build: SceneBuilder) => void
  /** Glide to a scene's first resting point (or its section, in reduced motion). */
  goTo: (id: string) => void
}

const CameraContext = createContext<CameraApi | null>(null)

export function useCamera() {
  const api = useContext(CameraContext)
  if (!api) throw new Error('useCamera must be used inside <Camera>')
  return api
}

/** Register this scene's camera moves. `build` receives a timeline measured in screens. */
export function useSceneTimeline(id: string, build: SceneBuilder) {
  const { register } = useCamera()
  const ref = useRef(build)
  ref.current = build
  // Child layout effects run before the parent's, so the camera sees every scene.
  useLayoutEffect(() => register(id, (tl) => ref.current(tl)), [id, register])
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function Camera({ scenes, mode, overlay, children }: { scenes: SceneDef[]; mode: MotionMode; overlay?: ReactNode; children: ReactNode }) {
  const trackRef = useRef<HTMLElement>(null)
  const builders = useRef(new Map<string, SceneBuilder>())
  const lenisRef = useRef<Lenis | null>(null)
  const restsRef = useRef<number[]>([])
  const triggerRef = useRef<ScrollTrigger | null>(null)
  // true while the camera glides on its own (settling, or a button's jump): the settle stands aside
  const glidingRef = useRef(false)

  const total = scenes.reduce((s, sc) => s + sc.length, 0)

  const register = useCallback((id: string, build: SceneBuilder) => {
    builders.current.set(id, build)
  }, [])

  const goTo = useCallback(
    (id: string) => {
      const idx = scenes.findIndex((s) => s.id === id)
      if (idx < 0) return
      const st = triggerRef.current
      if (mode === 'full' && st && lenisRef.current) {
        const startAt = scenes.slice(0, idx).reduce((s, sc) => s + sc.length, 0)
        const unit = (st.end - st.start) / total
        const target = st.start + (startAt + (scenes[idx].rests[0] ?? 0)) * unit
        glidingRef.current = true
        lenisRef.current.scrollTo(target, { duration: 2.4, easing: easeInOut, onComplete: () => { glidingRef.current = false } })
      } else {
        document.getElementById(`scene-${id}`)?.scrollIntoView({ behavior: 'auto' })
      }
    },
    [mode, scenes, total],
  )

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = mode

    if (mode === 'reduced') {
      // No camera: scenes are stacked. Still report progress for the viewfinder.
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight
        const p = max > 0 ? scrollY / max : 0
        const sections = scenes.map((s) => document.getElementById(`scene-${s.id}`))
        let scene = 0
        sections.forEach((el, i) => { if (el && el.getBoundingClientRect().top < innerHeight / 2) scene = i })
        emit({ progress: p, scene })
      }
      onScroll()
      addEventListener('scroll', onScroll, { passive: true })
      return () => removeEventListener('scroll', onScroll)
    }

    // --- smooth wheel scrolling. Touch keeps the phone's own scrolling. ---
    const lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // --- one master timeline for the whole journey ---
    const ctx = gsap.context(() => {
      const master = gsap.timeline({ defaults: { ease: 'none' } })
      const rests: number[] = []
      let t = 0
      scenes.forEach((sc) => {
        master.addLabel(sc.id, t)
        const sub = gsap.timeline({ defaults: { ease: 'none' } })
        builders.current.get(sc.id)?.(sub)
        // pad so every scene takes exactly its length, whatever its tweens add up to
        if (sub.duration() < sc.length) sub.set({}, {}, sc.length)
        master.add(sub, t)
        sc.rests.forEach((r) => rests.push(t + r))
        t += sc.length
      })
      if (master.duration() > total) console.warn('A scene runs past its length; check the scene timelines.')
      restsRef.current = rests

      const sceneStarts = scenes.map((_, i) => scenes.slice(0, i).reduce((s, sc) => s + sc.length, 0))
      triggerRef.current = ScrollTrigger.create({
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        animation: master,
        scrub: 0.5,
        // scenes may size their moves from the screen: recompute them on resize
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const at = self.progress * total
          let scene = 0
          // a scene's last resting point still belongs to it, not to the next scene
          sceneStarts.forEach((s, i) => { if (i === 0 || at > s + 0.001) scene = i })
          emit({ progress: self.progress, scene })
        },
      })
    }, trackRef)

    let lastY = scrollY
    let dir = 1
    // While the camera moves, layers get their own GPU layer (smooth); at rest they redraw sharp.
    const root = document.documentElement
    let restTimer = 0
    const onScroll = () => {
      if (scrollY !== lastY) dir = scrollY > lastY ? 1 : -1
      lastY = scrollY
      root.classList.add('cam-moving')
      clearTimeout(restTimer)
      // a smooth wheel scroll is "done" once it is a few pixels from its target;
      // native touch momentum has no target, so wait for the scroll events to stop
      const almostThere = lenis.isScrolling === 'smooth' && Math.abs(lenis.targetScroll - lenis.animatedScroll) < 6
      restTimer = window.setTimeout(() => {
        root.classList.remove('cam-moving')
        settle()
      }, almostThere ? 60 : 180)
    }
    addEventListener('scroll', onScroll, { passive: true })

    // --- soft settle: when scrolling stops between two resting points, glide to one ---
    const settle = () => {
      const st = triggerRef.current
      if (!st || glidingRef.current) return
      const y = scrollY
      if (y < st.start - 2 || y > st.end + 2) return
      const unit = (st.end - st.start) / total
      const pts = restsRef.current.map((r) => st.start + r * unit)
      const lo = Math.max(...pts.filter((p) => p <= y + 1), -Infinity)
      const hi = Math.min(...pts.filter((p) => p >= y - 1), Infinity)
      if (Math.abs(lo - y) <= 2 || Math.abs(hi - y) <= 2) return
      let target: number
      if (!isFinite(lo)) target = hi
      else if (!isFinite(hi)) target = lo
      else {
        // lean towards the direction of travel: one wheel notch or a short swipe is enough to
        // move on; only tiny accidental nudges slide back
        const nudge = Math.min((hi - lo) * 0.1, 60)
        target = dir > 0 ? (y - lo > nudge ? hi : lo) : hi - y > nudge ? lo : hi
      }
      const distance = Math.abs(target - y) / unit
      glidingRef.current = true
      lenis.scrollTo(target, {
        duration: Math.min(1.8, Math.max(0.7, distance * 1.6)),
        easing: easeInOut,
        onComplete: () => { glidingRef.current = false },
      })
    }
    // a new wheel or touch cancels the glide, so the user is never fighting the camera
    const cancelGlide = () => { glidingRef.current = false }
    addEventListener('wheel', cancelGlide, { passive: true })
    addEventListener('touchstart', cancelGlide, { passive: true })

    return () => {
      removeEventListener('wheel', cancelGlide)
      removeEventListener('touchstart', cancelGlide)
      removeEventListener('scroll', onScroll)
      clearTimeout(restTimer)
      root.classList.remove('cam-moving')
      ctx.revert()
      triggerRef.current = null
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [mode, scenes, total])

  const api = useMemo(() => ({ mode, register, goTo }), [mode, register, goTo])

  return (
    <CameraContext.Provider value={api}>
      {overlay}
      {mode === 'full' ? (
        <main className="journey" ref={trackRef} style={{ ['--screens' as string]: total }}>
          <div className="stage">{children}</div>
        </main>
      ) : (
        <main className="stack">{children}</main>
      )}
    </CameraContext.Provider>
  )
}
