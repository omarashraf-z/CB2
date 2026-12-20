// Character images load only once the camera is on its way to them.
import { useSyncExternalStore } from 'react'

let wanted = false
const listeners = new Set<() => void>()

export function wantCharacters() {
  if (wanted) return
  wanted = true
  listeners.forEach((l) => l())
}

export function useCharactersWanted() {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => wanted,
    () => false,
  )
}
