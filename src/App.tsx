import { Camera } from './camera/Camera'
import { useMotionMode } from './camera/motion'
import { SCENES } from './scenes'
import { Header } from './components/Header'
import { Viewfinder } from './components/Viewfinder'

export function App() {
  const mode = useMotionMode()
  return (
    <>
      <Camera scenes={SCENES} mode={mode} overlay={<><Header /><Viewfinder /></>}>
        {SCENES.map(({ id, Component }) => <Component key={id} />)}
      </Camera>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
