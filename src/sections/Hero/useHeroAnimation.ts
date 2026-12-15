import { useEffect, useRef, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from '../../animations/gsap'

const SESSION_KEY = 'sr_identity_reveal_seen'

export interface HeroAnimationRefs {
  rootRef: RefObject<HTMLElement | null>
  navRef: RefObject<HTMLElement | null>
  headingCharsRef: RefObject<HTMLSpanElement[] | null>
  portraitRef: RefObject<HTMLDivElement | null>
  surnameRef: RefObject<HTMLDivElement | null>
  infoRef: RefObject<HTMLDivElement | null>
  linksRef: RefObject<HTMLDivElement | null>
}

function shouldSkipIdentityReveal(): boolean {
  if (typeof window === 'undefined') return true
  try {
    if (sessionStorage.getItem(SESSION_KEY) === '1') return true
  } catch {
    // sessionStorage unavailable
  }
  if (window.location.hash && window.location.hash !== '#top') return true
  if (/\/publications\/?$/.test(window.location.pathname)) return true
  if ((window.scrollY || 0) > 10) return true
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true
  }
  const navEntries = performance.getEntriesByType?.('navigation') as
    | PerformanceNavigationTiming[]
    | undefined
  if (navEntries?.[0]?.type === 'back_forward') return true
  return false
}

export function useHeroAnimation(refs: HeroAnimationRefs, isTypographyReady: boolean) {
  const completedRef = useRef(false)

  useEffect(() => {
    if (!isTypographyReady) return
    if (completedRef.current) return

    const root = refs.rootRef.current
    if (!root) return

    // Skip immediately on repeat session visits, hash deep links, restored scroll, back/forward, or reduced motion
    if (shouldSkipIdentityReveal()) {
      completedRef.current = true
      delete document.documentElement.dataset.identityReveal
      return
    }

    const navEl = refs.navRef.current
    const headingChars = (refs.headingCharsRef.current ?? []).filter(Boolean)
    const portraitEl = refs.portraitRef.current
    const surnameEl = refs.surnameRef.current
    const infoEl = refs.infoRef.current
    const linksEl = refs.linksRef.current

    const navItems = navEl
      ? Array.from(navEl.querySelectorAll<HTMLElement>('[data-nav-reveal]'))
      : []
    const navContactArrow = navEl
      ? navEl.querySelector<HTMLElement>('.site-navbar__contact .editorial-link__arrow')
      : null
    const surnameChars = surnameEl
      ? Array.from(surnameEl.querySelectorAll<HTMLElement>('[data-surname-char]'))
      : []
    const infoLines = infoEl
      ? Array.from(infoEl.querySelectorAll<HTMLElement>('[data-hero-info-line]'))
      : []
    const linkItems = linksEl
      ? Array.from(linksEl.querySelectorAll<HTMLElement>('[data-hero-link-item]'))
      : []
    const linkArrows = linksEl
      ? Array.from(linksEl.querySelectorAll<HTMLElement>('.editorial-link__arrow'))
      : []

    const isMobile = window.innerWidth < 768
    const portraitFromY = (() => {
      if (!portraitEl) return Math.round(window.innerHeight * 0.9)
      const rect = portraitEl.getBoundingClientRect()
      const dist = Math.ceil(window.innerHeight - rect.top + 32)
      return isMobile ? Math.min(dist, Math.round(window.innerHeight * 0.65)) : Math.max(dist, 360)
    })()

    const allAnimatedTargets = [
      ...headingChars,
      portraitEl,
      surnameEl,
      ...surnameChars,
      ...navItems,
      navContactArrow,
      ...infoLines,
      ...linkItems,
      ...linkArrows,
    ].filter(Boolean) as HTMLElement[]

    let activeTl: gsap.core.Timeline | null = null

    const finishReveal = () => {
      completedRef.current = true
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // ignore
      }
      delete document.documentElement.dataset.identityReveal
      gsap.set(allAnimatedTargets, { clearProps: 'transform,opacity,visibility,willChange' })
      ScrollTrigger.refresh()
    }

    const onUserSkip = (event: Event) => {
      if (event.type === 'keydown') {
        const key = (event as KeyboardEvent).key
        if (![' ', 'ArrowDown', 'PageDown', 'Escape', 'Enter'].includes(key)) return
      }
      if (activeTl && activeTl.isActive()) {
        activeTl.progress(1)
      }
    }

    window.addEventListener('wheel', onUserSkip, { passive: true })
    window.addEventListener('touchstart', onUserSkip, { passive: true })
    window.addEventListener('keydown', onUserSkip)

    const ctx = gsap.context(() => {
      // Transition from CSS pre-paint hold to GSAP-owned initial states
      document.documentElement.dataset.identityReveal = 'playing'

      // 0.00s: Empty off-white canvas — every element positioned in its exact masked starting state
      if (headingChars.length > 0) {
        gsap.set(headingChars, { yPercent: 110, opacity: 1, rotation: 0, scale: 1 })
      }
      if (portraitEl) {
        gsap.set(portraitEl, {
          y: portraitFromY,
          scale: 1.04,
          opacity: 1,
          visibility: 'visible',
          transformOrigin: '50% 100%',
        })
      }
      if (surnameEl) {
        gsap.set(surnameEl, { opacity: 1, visibility: 'visible' })
      }
      if (surnameChars.length > 0) {
        gsap.set(surnameChars, { yPercent: 100, opacity: 0 })
      }
      if (navItems.length > 0) {
        gsap.set(navItems, { yPercent: -110, opacity: 0, visibility: 'visible' })
      }
      if (navContactArrow) {
        gsap.set(navContactArrow, { x: -5, y: 5, opacity: 0 })
      }
      if (infoLines.length > 0) {
        gsap.set(infoLines, { yPercent: 110, opacity: 0, visibility: 'visible' })
      }
      if (linkItems.length > 0) {
        gsap.set(linkItems, { yPercent: 110, opacity: 0, visibility: 'visible' })
      }
      if (linkArrows.length > 0) {
        gsap.set(linkArrows, { x: -5, y: 5, opacity: 0 })
      }

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: finishReveal,
      })

      // 0.15s – 1.10s: SHASHANKA sequential vertical character reveal (pure vertical, no opacity fade)
      if (headingChars.length > 0) {
        tl.to(
          headingChars,
          {
            yPercent: 0,
            duration: 0.55,
            stagger: 0.055,
            ease: 'power4.out',
          },
          0.15,
        )
      }

      // 1.10s – 1.30s: THE IDENTITY HOLD (only SHASHANKA on off-white canvas)

      // 1.30s – 2.10s: Portrait rises from below viewport in front of SHASHANKA
      if (portraitEl) {
        tl.to(
          portraitEl,
          {
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
          },
          1.3,
        )
      }

      // 1.65s – 2.25s: Navigation reveals from above (SR logo -> About -> Research -> Publications -> Books -> Contact)
      if (navItems.length > 0) {
        tl.to(
          navItems,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.04,
            ease: 'power3.out',
          },
          1.65,
        )
      }

      // 1.70s – 2.25s: RAJENDRACHARI surname character reveal
      if (surnameChars.length > 0) {
        tl.to(
          surnameChars,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.015,
            ease: 'power3.out',
          },
          1.7,
        )
      }

      // 1.90s – 2.36s: Bottom-left designation & institution
      if (infoLines.length > 0) {
        tl.to(
          infoLines,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.06,
            ease: 'power3.out',
          },
          1.9,
        )
      }

      // 1.95s – 2.40s: Bottom-right Explore research & Publications links
      if (linkItems.length > 0) {
        tl.to(
          linkItems,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.06,
            ease: 'power3.out',
          },
          1.95,
        )
      }

      // 2.10s – 2.40s: Blue diagonal SVG arrows (bottom-left -> top-right)
      const allArrows = [navContactArrow, ...linkArrows].filter(Boolean) as HTMLElement[]
      if (allArrows.length > 0) {
        tl.to(
          allArrows,
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.3,
            stagger: 0.05,
            ease: 'power3.out',
          },
          2.1,
        )
      }

      // Mobile: tighten total duration to ~1.9s while preserving exact wave & hold proportions
      if (isMobile) {
        tl.timeScale(1.25)
      }

      activeTl = tl
    }, root)

    return () => {
      window.removeEventListener('wheel', onUserSkip)
      window.removeEventListener('touchstart', onUserSkip)
      window.removeEventListener('keydown', onUserSkip)
      activeTl = null
      ctx.revert()
      // Under React StrictMode double-mount, ensure pre-paint flag doesn't stay stuck
      if (completedRef.current) {
        delete document.documentElement.dataset.identityReveal
      }
    }
  }, [isTypographyReady, refs])
}
