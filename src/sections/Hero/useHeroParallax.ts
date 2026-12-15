import { useEffect, type RefObject } from 'react'
import { EASING } from '../../animations/easing'
import { gsap } from '../../animations/gsap'
import { HERO_MOTION } from '../../animations/motionConfig'
import { useMediaQuery } from '../../hooks/useMediaQuery'

export interface HeroParallaxRefs {
  rootRef: RefObject<HTMLElement | null>
  headingParallaxRef: RefObject<HTMLDivElement | null>
  portraitParallaxRef: RefObject<HTMLDivElement | null>
  surnameParallaxRef: RefObject<HTMLDivElement | null>
  enabledRef?: RefObject<boolean>
}

export function useHeroParallax(refs: HeroParallaxRefs) {
  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  useEffect(() => {
    const root = refs.rootRef.current
    const headingEl = refs.headingParallaxRef.current
    const portraitEl = refs.portraitParallaxRef.current
    const surnameEl = refs.surnameParallaxRef.current

    if (!root || !headingEl || !portraitEl || !surnameEl) return

    if (!hasFinePointer) {
      gsap.set([headingEl, portraitEl, surnameEl], { x: 0, y: 0 })
      return
    }

    const { parallax } = HERO_MOTION

    const headingX = gsap.quickTo(headingEl, 'x', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })
    const headingY = gsap.quickTo(headingEl, 'y', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })

    const portraitX = gsap.quickTo(portraitEl, 'x', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })
    const portraitY = gsap.quickTo(portraitEl, 'y', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })

    const surnameX = gsap.quickTo(surnameEl, 'x', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })
    const surnameY = gsap.quickTo(surnameEl, 'y', {
      duration: parallax.moveDuration,
      ease: EASING.parallaxReturn,
    })

    const resetAll = () => {
      headingX(0)
      headingY(0)
      portraitX(0)
      portraitY(0)
      surnameX(0)
      surnameY(0)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (refs.enabledRef && !refs.enabledRef.current) {
        resetAll()
        return
      }

      const rect = root.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1
      const clampedX = Math.max(-1, Math.min(1, normX))
      const clampedY = Math.max(-1, Math.min(1, normY))

      headingX(clampedX * parallax.heading.x)
      headingY(clampedY * parallax.heading.y)

      // Clamp portrait downward motion to >= 0 so it never detaches from the bottom edge
      portraitX(clampedX * parallax.portrait.x)
      portraitY(Math.max(0, clampedY * parallax.portrait.y + Math.abs(parallax.portrait.y) * 0.5))

      surnameX(clampedX * parallax.surname.x)
      surnameY(clampedY * parallax.surname.y)
    }

    const handleScrollReset = () => {
      if (refs.enabledRef && !refs.enabledRef.current) {
        resetAll()
      }
    }

    root.addEventListener('pointermove', handlePointerMove, { passive: true })
    root.addEventListener('pointerleave', resetAll)
    window.addEventListener('scroll', handleScrollReset, { passive: true })

    return () => {
      root.removeEventListener('pointermove', handlePointerMove)
      root.removeEventListener('pointerleave', resetAll)
      window.removeEventListener('scroll', handleScrollReset)
      gsap.killTweensOf([headingEl, portraitEl, surnameEl])
    }
  }, [hasFinePointer, refs])
}
