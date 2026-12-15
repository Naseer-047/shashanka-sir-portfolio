import { useEffect, useRef, type RefObject } from 'react'
import { EASING } from '../../animations/easing'
import { gsap } from '../../animations/gsap'
import { HERO_MOTION } from '../../animations/motionConfig'

export interface HeroAnimationRefs {
  rootRef: RefObject<HTMLElement | null>
  navRef: RefObject<HTMLElement | null>
  headingCharsRef: RefObject<HTMLSpanElement[] | null>
  portraitRef: RefObject<HTMLDivElement | null>
  surnameRef: RefObject<HTMLDivElement | null>
  infoRef: RefObject<HTMLDivElement | null>
  linksRef: RefObject<HTMLDivElement | null>
}

export function useHeroAnimation(refs: HeroAnimationRefs, isTypographyReady: boolean) {
  const hasPlayedRef = useRef(false)

  useEffect(() => {
    if (!isTypographyReady) return
    if (hasPlayedRef.current) return

    const root = refs.rootRef.current
    if (!root) return

    const navEl = refs.navRef.current
    const headingChars = refs.headingCharsRef.current ?? []
    const portraitEl = refs.portraitRef.current
    const surnameEl = refs.surnameRef.current
    const infoEl = refs.infoRef.current
    const linksEl = refs.linksRef.current

    const allTargets = [navEl, ...headingChars, portraitEl, surnameEl, infoEl, linksEl].filter(
      Boolean,
    )

    const { entrance } = HERO_MOTION

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          hasPlayedRef.current = true
          gsap.set(allTargets, { clearProps: 'willChange' })
        },
      })

      if (navEl) {
        gsap.set(navEl, { willChange: 'transform, opacity' })
        tl.fromTo(
          navEl,
          { opacity: 0, y: entrance.nav.fromY },
          {
            opacity: 1,
            y: 0,
            duration: entrance.nav.duration,
            ease: EASING.subtleOut,
          },
          entrance.nav.at,
        )
      }

      if (headingChars.length > 0) {
        gsap.set(headingChars, { willChange: 'transform' })
        tl.fromTo(
          headingChars,
          { yPercent: entrance.heading.fromYPercent },
          {
            yPercent: 0,
            duration: entrance.heading.duration,
            stagger: entrance.heading.charStagger,
            ease: EASING.editorialOut,
          },
          entrance.heading.at,
        )
      }

      if (portraitEl) {
        gsap.set(portraitEl, { willChange: 'transform, opacity' })
        tl.fromTo(
          portraitEl,
          {
            opacity: 0,
            y: entrance.portrait.fromY,
            scale: entrance.portrait.fromScale,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: entrance.portrait.duration,
            ease: EASING.portraitOut,
          },
          entrance.portrait.at,
        )
      }

      if (surnameEl) {
        gsap.set(surnameEl, { willChange: 'transform, opacity' })
        tl.fromTo(
          surnameEl,
          { opacity: 0, y: entrance.surname.fromY },
          {
            opacity: 1,
            y: 0,
            duration: entrance.surname.duration,
            ease: EASING.portraitOut,
          },
          entrance.surname.at,
        )
      }

      const bottomEls = [infoEl, linksEl].filter(Boolean)
      if (bottomEls.length > 0) {
        gsap.set(bottomEls, { willChange: 'transform, opacity' })
        tl.fromTo(
          bottomEls,
          { opacity: 0, y: entrance.info.fromY },
          {
            opacity: 1,
            y: 0,
            duration: entrance.info.duration,
            ease: EASING.subtleOut,
          },
          entrance.info.at,
        )
      }
    }, root)

    return () => {
      ctx.revert()
    }
  }, [isTypographyReady, refs])
}
