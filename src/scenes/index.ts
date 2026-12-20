import type { SceneDef } from '../camera/types'
import { CityScene } from './01-city/CityScene'
import { AboutScene } from './02-about/AboutScene'
import { BoysScene, boysLength, boysRests } from './03-boys/BoysScene'
import { WorkScene, workFree, workLength, workRests } from './04-work/WorkScene'
import { ContactScene, contactLength, contactRests } from './05-contact/ContactScene'

/**
 * The scroll journey, in order. Each scene lives in its own folder.
 * length: how much scrolling it takes (in screens). rests: where the camera settles.
 */
export const SCENES: SceneDef[] = [
  { id: 'city', title: 'the city', length: 1, rests: [0], Component: CityScene },
  { id: 'about', title: 'who we are', length: 1.6, rests: [1, 1.6], Component: AboutScene },
  { id: 'boys', title: 'the boys', length: boysLength, rests: boysRests, Component: BoysScene },
  { id: 'work', title: 'the work', length: workLength, rests: workRests, free: workFree, Component: WorkScene },
  { id: 'contact', title: 'work with us', length: contactLength, rests: contactRests, Component: ContactScene },
]
