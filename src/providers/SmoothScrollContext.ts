import { createContext, useContext, type RefObject } from 'react'
import type Lenis from 'lenis'

interface SmoothScrollContextValue {
  lenisRef: RefObject<Lenis | null>
}

export const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenisRef: { current: null },
})

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}
