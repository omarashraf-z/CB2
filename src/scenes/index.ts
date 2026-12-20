import type { SceneDef } from '../camera/types'
import { CityScene } from './01-city/CityScene'
import { NextScene } from './next/NextScene'

/**
 * The scroll journey, in order. Each scene lives in its own folder.
 * length: how much scrolling it takes (in screens). rests: where the camera settles.
 */
export const SCENES: SceneDef[] = [
  { id: 'city', title: 'the city', length: 1, rests: [0], Component: CityScene },
  { id: 'next', title: 'coming next', length: 1, rests: [1], Component: NextScene },
]
