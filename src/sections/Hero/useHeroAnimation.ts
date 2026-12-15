import { useLayoutEffect, useRef, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from '../../animations/gsap'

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
  if (window.location.hash && window.location.hash !== '#top') return true
  if (/\/publications\/?$/.test(window.location.pathname)) return true
  if ((window.scrollY || 0) > 10) return true
  const navEntries = performance.getEntriesByType?.('navigation') as
    | PerformanceNavigationTiming[]
    | undefined
  if (navEntries?.[0]?.type === 'back_forward') return true
  return false
}

function waitForPortraitBounded(portraitEl: HTMLElement | null, timeoutMs = 450): Promise<void> {
  const img = portraitEl?.querySelector<HTMLImageElement>('img')
  if (!img) return Promise.resolve()

  const decodePromise =
    img.complete && img.naturalWidth > 0
      ? typeof img.decode === 'function'
        ? img.decode().catch(() => undefined)
        : Promise.resolve()
      : new Promise<void>((resolve) => {
          const done = () => {
            img.removeEventListener('load', done)
            img.removeEventListener('error', done)
            if (typeof img.decode === 'function') {
              img.decode().catch(() => undefined).finally(resolve)
            } else {
              resolve()
            }
          }
          img.addEventListener('load', done, { once: true })
          img.addEventListener('error', done, { once: true })
        })

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs)
  })

  return Promise.race([decodePromise, timeoutPromise])
}

export function useHeroAnimation(refs: HeroAnimationRefs, isTypographyReady: boolean) {
  const completedRef = useRef(false)

  useLayoutEffect(() => {
    if (!isTypographyReady) return
    if (completedRef.current) {
      document.documentElement.classList.remove('intro-pending')
      return
    }

    const root = refs.rootRef.current
    if (!root) return

    if (shouldSkipIdentityReveal()) {
      completedRef.current = true
      document.documentElement.classList.remove('intro-pending')
      return
    }

    const navEl = refs.navRef.current
    const prefixEl = root.querySelector<HTMLElement>('[data-hero-prefix]')
    const firstChars = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-first-char]'))
    const secondChars = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-second-char]'))
    const surnameChars = Array.from(root.querySelectorAll<HTMLElement>('[data-surname-char]'))
    const portraitEl = refs.portraitRef.current
    const infoEl = refs.infoRef.current
    const linksEl = refs.linksRef.current

    const navItems = navEl
      ? Array.from(navEl.querySelectorAll<HTMLElement>('[data-nav-reveal]'))
      : []
    const navContactArrow = navEl
      ? navEl.querySelector<HTMLElement>('.site-navbar__contact .editorial-link__arrow')
      : null
    const infoLines = infoEl
      ? Array.from(infoEl.querySelectorAll<HTMLElement>('[data-hero-info-line]'))
      : []
    const linkItems = linksEl
      ? Array.from(linksEl.querySelectorAll<HTMLElement>('[data-hero-link-item]'))
      : []
    const linkArrows = linksEl
      ? Array.from(linksEl.querySelectorAll<HTMLElement>('.editorial-link__arrow'))
      : []

    const computePortraitFromY = () => {
      if (!portraitEl) return Math.round(window.innerHeight * 0.9)
      const rect = portraitEl.getBoundingClientRect()
      const dist = Math.ceil(window.innerHeight - rect.top + 32)
      return Math.max(dist, 360)
    }

    const allAnimatedTargets = [
      prefixEl,
      ...firstChars,
      ...secondChars,
      ...surnameChars,
      portraitEl,
      ...navItems,
      navContactArrow,
      ...infoLines,
      ...linkItems,
      ...linkArrows,
    ].filter(Boolean) as HTMLElement[]

    let activeTl: gsap.core.Timeline | null = null
    let cancelled = false
    let rafId = 0

    const finishReveal = () => {
      completedRef.current = true
      document.documentElement.classList.remove('intro-pending')
      gsap.set(allAnimatedTargets, { clearProps: 'transform,opacity,visibility,willChange' })
      ScrollTrigger.refresh()
    }

    const onUserSkip = (event: Event) => {
      if (event.type === 'keydown') {
        const key = (event as KeyboardEvent).key
        if (![' ', 'ArrowDown', 'PageDown', 'Escape', 'Enter'].includes(key)) return
      }
      if (activeTl) {
        document.documentElement.classList.remove('intro-pending')
        activeTl.progress(1)
      }
    }

    window.addEventListener('wheel', onUserSkip, { passive: true })
    window.addEventListener('touchstart', onUserSkip, { passive: true })
    window.addEventListener('keydown', onUserSkip)

    const mm = gsap.matchMedia()

    // DESKTOP (>= 1024px): Restored 2.40s Identity Reveal (Prof. Dr. -> SHASHANKA -> hold -> portrait -> nav -> white RAJENDRACHARI -> info/links)
    mm.add('(min-width: 1024px)', () => {
      if (completedRef.current) {
        document.documentElement.classList.remove('intro-pending')
        return
      }

      const portraitFromY = computePortraitFromY()

      if (prefixEl) {
        gsap.set(prefixEl, { yPercent: 110, opacity: 0 })
      }
      if (firstChars.length > 0) {
        gsap.set(firstChars, { yPercent: 110, opacity: 1, rotation: 0, scale: 1 })
      }
      if (portraitEl) {
        gsap.set(portraitEl, {
          y: portraitFromY,
          scale: 1.035,
          opacity: 1,
          transformOrigin: '50% 100%',
        })
      }
      if (surnameChars.length > 0) {
        gsap.set(surnameChars, { yPercent: 100, opacity: 0 })
      }
      if (navItems.length > 0) {
        gsap.set(navItems, { yPercent: -110, opacity: 0 })
      }
      if (navContactArrow) {
        gsap.set(navContactArrow, { x: -5, y: 5, opacity: 0 })
      }
      if (infoLines.length > 0) {
        gsap.set(infoLines, { yPercent: 110, opacity: 0 })
      }
      if (linkItems.length > 0) {
        gsap.set(linkItems, { yPercent: 110, opacity: 0 })
      }
      if (linkArrows.length > 0) {
        gsap.set(linkArrows, { x: -5, y: 5, opacity: 0 })
      }

      const tl = gsap.timeline({
        paused: true,
        defaults: { overwrite: 'auto' },
        onComplete: finishReveal,
      })

      // 0.10s: Prof. Dr. reveals through an upward mask
      if (prefixEl) {
        tl.to(prefixEl, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.1)
      }

      // 0.20s: SHASHANKA letters rise sequentially (0.55s, stagger 0.055s, power4.out -> settles ~1.15s)
      if (firstChars.length > 0) {
        tl.to(
          firstChars,
          { yPercent: 0, duration: 0.55, stagger: 0.055, ease: 'power4.out' },
          0.2,
        )
      }

      // 1.15s–1.30s: Brief identity hold
      // 1.30s: Professor portrait rises from below
      if (portraitEl) {
        tl.to(
          portraitEl,
          { y: 0, scale: 1, duration: 0.8, ease: 'power3.out' },
          1.3,
        )
      }

      // 1.65s: Navigation reveals
      if (navItems.length > 0) {
        tl.to(
          navItems,
          { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.04, ease: 'power3.out' },
          1.65,
        )
      }

      // 1.75s: White RAJENDRACHARI reveals over blazer
      if (surnameChars.length > 0) {
        tl.to(
          surnameChars,
          { yPercent: 0, opacity: 1, duration: 0.35, stagger: 0.015, ease: 'power3.out' },
          1.75,
        )
      }

      // 1.90s: Bottom information, links & cobalt arrows -> settles at ~2.40s
      if (infoLines.length > 0) {
        tl.to(
          infoLines,
          { yPercent: 0, opacity: 1, duration: 0.4, stagger: 0.055, ease: 'power3.out' },
          1.9,
        )
      }
      if (linkItems.length > 0) {
        tl.to(
          linkItems,
          { yPercent: 0, opacity: 1, duration: 0.38, stagger: 0.055, ease: 'power3.out' },
          1.94,
        )
      }
      const allArrows = [navContactArrow, ...linkArrows].filter(Boolean) as HTMLElement[]
      if (allArrows.length > 0) {
        tl.to(
          allArrows,
          { x: 0, y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power3.out' },
          2.08,
        )
      }

      activeTl = tl

      waitForPortraitBounded(portraitEl, 450).then(() => {
        if (cancelled) return
        rafId = requestAnimationFrame(() => {
          if (cancelled) return
          document.documentElement.classList.remove('intro-pending')
          tl.play(0)
        })
      })
    })

    // MOBILE & TABLET (< 1024px): Preserve exact existing 2.20s Identity Reveal untouched
    mm.add('(max-width: 1023px)', () => {
      if (completedRef.current) {
        document.documentElement.classList.remove('intro-pending')
        return
      }

      const portraitFromY = computePortraitFromY()

      if (prefixEl) {
        gsap.set(prefixEl, { yPercent: 110, opacity: 0 })
      }
      if (firstChars.length > 0) {
        gsap.set(firstChars, { yPercent: 110, opacity: 1, rotation: 0, scale: 1 })
      }
      if (secondChars.length > 0) {
        gsap.set(secondChars, { yPercent: 110, opacity: 1, rotation: 0, scale: 1 })
      }
      if (portraitEl) {
        gsap.set(portraitEl, {
          y: portraitFromY,
          scale: 1.035,
          opacity: 1,
          transformOrigin: '50% 100%',
        })
      }
      if (navItems.length > 0) {
        gsap.set(navItems, { yPercent: -110, opacity: 0 })
      }
      if (navContactArrow) {
        gsap.set(navContactArrow, { x: -5, y: 5, opacity: 0 })
      }
      if (infoLines.length > 0) {
        gsap.set(infoLines, { yPercent: 110, opacity: 0 })
      }
      if (linkItems.length > 0) {
        gsap.set(linkItems, { yPercent: 110, opacity: 0 })
      }
      if (linkArrows.length > 0) {
        gsap.set(linkArrows, { x: -5, y: 5, opacity: 0 })
      }

      const tl = gsap.timeline({
        paused: true,
        defaults: { overwrite: 'auto' },
        onComplete: finishReveal,
      })

      if (prefixEl) {
        tl.to(prefixEl, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.1)
      }
      if (firstChars.length > 0) {
        tl.to(
          firstChars,
          { yPercent: 0, duration: 0.48, stagger: 0.035, ease: 'power4.out' },
          0.25,
        )
      }
      if (secondChars.length > 0) {
        tl.to(
          secondChars,
          { yPercent: 0, duration: 0.45, stagger: 0.025, ease: 'power4.out' },
          0.5,
        )
      }
      if (portraitEl) {
        tl.to(
          portraitEl,
          { y: 0, scale: 1, duration: 0.78, ease: 'power3.out' },
          1.15,
        )
      }
      if (navItems.length > 0) {
        tl.to(
          navItems,
          { yPercent: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out' },
          1.6,
        )
      }
      if (infoLines.length > 0) {
        tl.to(
          infoLines,
          { yPercent: 0, opacity: 1, duration: 0.38, stagger: 0.055, ease: 'power3.out' },
          1.68,
        )
      }
      if (linkItems.length > 0) {
        tl.to(
          linkItems,
          { yPercent: 0, opacity: 1, duration: 0.36, stagger: 0.055, ease: 'power3.out' },
          1.74,
        )
      }
      const allArrows = [navContactArrow, ...linkArrows].filter(Boolean) as HTMLElement[]
      if (allArrows.length > 0) {
        tl.to(
          allArrows,
          { x: 0, y: 0, opacity: 1, duration: 0.28, stagger: 0.04, ease: 'power3.out' },
          1.88,
        )
      }

      activeTl = tl

      waitForPortraitBounded(portraitEl, 450).then(() => {
        if (cancelled) return
        rafId = requestAnimationFrame(() => {
          if (cancelled) return
          document.documentElement.classList.remove('intro-pending')
          tl.play(0)
        })
      })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', onUserSkip)
      window.removeEventListener('touchstart', onUserSkip)
      window.removeEventListener('keydown', onUserSkip)
      activeTl = null
      mm.revert()
    }
  }, [isTypographyReady, refs])
}
