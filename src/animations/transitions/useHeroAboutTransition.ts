import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSmoothScroll } from '../../providers/SmoothScrollContext'
import { gsap } from '../gsap'
import { buildHeroAboutTimeline } from './heroAboutTimeline'
import { buildAboutResearchTimeline } from './useAboutResearchTransition'
import { buildResearchPublicationsTimeline } from './useResearchPublicationsTransition'

gsap.registerPlugin(ScrollTrigger)

interface UseHeroAboutTransitionOptions {
  stageRef: RefObject<HTMLDivElement | null>
  heroParallaxEnabledRef: RefObject<boolean>
  archiveSettledRef: RefObject<boolean>
  researchSettledRef: RefObject<boolean>
  publicationsTargetYear: number
}

// Unified master timeline layout (single pin, zero nested/competing pins):
// 0.00 -> 1.00 : Hero -> About ("Portrait Archive Reveal")
// 1.00 -> 1.18 : About resting dwell ("about-settled" at 1.08)
// 1.18 -> 3.18 : About -> Research Atlas ("From Microscope to Research Atlas")
// 3.18 -> 3.36 : Research Atlas resting dwell ("research-settled" at 3.27)
// 3.36 -> 4.86 : Research -> Publications ("Counter to Calendar", ~150vh)
const ABOUT_SETTLED_TIME = 1.08
const RESEARCH_START_TIME = 1.18
const RESEARCH_DURATION = 2.0
const RESEARCH_SETTLED_TIME = 3.27
const PUB_START_TIME = 3.36
const PUB_DURATION = 1.5
const TOTAL_TIMELINE_TIME = PUB_START_TIME + PUB_DURATION

export function useHeroAboutTransition({
  stageRef,
  heroParallaxEnabledRef,
  archiveSettledRef,
  researchSettledRef,
  publicationsTargetYear,
}: UseHeroAboutTransitionOptions) {
  const { lenisRef } = useSmoothScroll()
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const navbarEl = document.querySelector<HTMLElement>('[data-navbar]')
    const aboutNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="about"]'),
    )
    const researchNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="research"]'),
    )
    const pubNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="publications"]'),
    )
    const heroSection = stage.querySelector<HTMLElement>('[data-hero-root]')
    const aboutSection = stage.querySelector<HTMLElement>('[data-about-section]')
    const researchSection = stage.querySelector<HTMLElement>('[data-research-section]')
    const livePubSection = document.querySelector<HTMLElement>('[data-publications-section]')

    const setNavActive = (section: 'none' | 'about' | 'research' | 'publications') => {
      const booksEl = document.querySelector<HTMLElement>('[data-nav-item="books"]')
      const contactEl = document.querySelector<HTMLElement>('[data-nav-item="contact"]')
      if (
        section === 'publications' &&
        (booksEl?.dataset.active === 'true' || contactEl?.dataset.active === 'true')
      ) {
        return
      }
      const aboutVal = section === 'about' ? 'true' : 'false'
      const researchVal = section === 'research' ? 'true' : 'false'
      const pubVal = section === 'publications' ? 'true' : 'false'
      for (const link of aboutNavLinks) {
        if (link.dataset.active !== aboutVal) link.dataset.active = aboutVal
      }
      for (const link of researchNavLinks) {
        if (link.dataset.active !== researchVal) link.dataset.active = researchVal
      }
      for (const link of pubNavLinks) {
        if (link.dataset.active !== pubVal) link.dataset.active = pubVal
      }
      if (section !== 'publications') {
        if (booksEl) booksEl.dataset.active = 'false'
        if (contactEl) contactEl.dataset.active = 'false'
      }
    }

    const setNavbarTheme = (theme: 'light' | 'dark') => {
      if (navbarEl && navbarEl.dataset.theme !== theme) {
        navbarEl.dataset.theme = theme
      }
    }

    const setNavbarSurface = (surface: 'transparent' | 'solid') => {
      if (navbarEl && navbarEl.dataset.surface !== surface) {
        navbarEl.dataset.surface = surface
      }
    }

    const mm = gsap.matchMedia()

    // Desktop & Laptop (>= 960px): Single unified pinned stage
    mm.add('(min-width: 960px)', () => {
      let heroAboutHandle: ReturnType<typeof buildHeroAboutTimeline> | null = null
      let masterTl: gsap.core.Timeline | null = null
      let st: ScrollTrigger | null = null
      let cancelled = false

      const init = () => {
        if (cancelled) return

        heroAboutHandle = buildHeroAboutTimeline(stage)
        const aboutResearchTl = buildAboutResearchTimeline(stage)
        aboutResearchTl.duration(RESEARCH_DURATION)

        const researchPubTl = buildResearchPublicationsTimeline(stage, publicationsTargetYear)
        researchPubTl.duration(PUB_DURATION)

        // Safe to expose wrappers now that GSAP has hidden all child states
        if (aboutSection) gsap.set(aboutSection, { autoAlpha: 1 })
        if (researchSection) gsap.set(researchSection, { autoAlpha: 1 })

        masterTl = gsap.timeline({ defaults: { ease: 'none' } })
        masterTl.addLabel('hero-settled', 0)
        masterTl.add(heroAboutHandle.timeline, 0)
        masterTl.addLabel('about-settled', ABOUT_SETTLED_TIME)
        masterTl.add(aboutResearchTl, RESEARCH_START_TIME)
        masterTl.addLabel('lab-fullscreen', RESEARCH_START_TIME + 0.45 * RESEARCH_DURATION)
        masterTl.addLabel('microscope-entry', RESEARCH_START_TIME + 0.56 * RESEARCH_DURATION)
        masterTl.addLabel('research-settled', RESEARCH_SETTLED_TIME)
        masterTl.add(researchPubTl, PUB_START_TIME)
        masterTl.addLabel('publications-settled', TOTAL_TIMELINE_TIME)
        masterTl.set(stage, {}, TOTAL_TIMELINE_TIME)

        const applyProgressState = (progress: number) => {
          const t = progress * TOTAL_TIMELINE_TIME
          const arProgress = Math.max(
            0,
            Math.min(1, (t - RESEARCH_START_TIME) / RESEARCH_DURATION),
          )
          const rpProgress = Math.max(0, Math.min(1, (t - PUB_START_TIME) / PUB_DURATION))

          const isHeroInteractive = t < 0.55
          const isAboutSettled = t >= 0.85 && t <= RESEARCH_START_TIME + 0.08
          const isResearchSettled = arProgress >= 0.92 && t <= PUB_START_TIME + 0.05
          const isPubLive = progress >= 0.992

          // Navbar briefly switches to white ONLY during the fullscreen dark micrograph window
          const isDarkNavbar = arProgress >= 0.56 && arProgress <= 0.72 && t < PUB_START_TIME

          heroParallaxEnabledRef.current = t < 0.04
          archiveSettledRef.current = isAboutSettled
          researchSettledRef.current = isResearchSettled

          setNavbarTheme(isDarkNavbar ? 'dark' : 'light')
          setNavbarSurface(rpProgress >= 0.55 ? 'solid' : 'transparent')
          setNavActive(
            rpProgress >= 0.55
              ? 'publications'
              : arProgress >= 0.82
                ? 'research'
                : isAboutSettled
                  ? 'about'
                  : 'none',
          )

          if (heroSection) heroSection.inert = !isHeroInteractive
          if (aboutSection) {
            const val = isAboutSettled ? 'true' : 'false'
            if (aboutSection.dataset.settled !== val) aboutSection.dataset.settled = val
            aboutSection.inert = !isAboutSettled
          }
          if (researchSection) {
            const val = isResearchSettled ? 'true' : 'false'
            if (researchSection.dataset.settled !== val) researchSection.dataset.settled = val
            researchSection.inert = !isResearchSettled
          }

          // Pixel-seamless handoff from pinned stage to live scrollable Publications archive
          if (livePubSection) {
            const liveVal = isPubLive ? 'true' : 'false'
            if (livePubSection.dataset.live !== liveVal) {
              livePubSection.dataset.live = liveVal
            }
          }
          stage.style.visibility = isPubLive ? 'hidden' : 'visible'
        }

        st = ScrollTrigger.create({
          id: 'portfolio-master-stage',
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 5.25)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          refreshPriority: 10,
          invalidateOnRefresh: true,
          animation: masterTl,
          onUpdate: (self) => applyProgressState(self.progress),
          onRefresh: (self) => applyProgressState(self.progress),
        })

        scrollTriggerRef.current = st
        ScrollTrigger.sort()
        applyProgressState(st.progress)
      }

      const fontsReady =
        typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve()

      fontsReady.then(() => {
        if (!cancelled) {
          init()
          ScrollTrigger.refresh()
        }
      })

      return () => {
        cancelled = true
        scrollTriggerRef.current = null
        st?.kill()
        masterTl?.kill()
        heroAboutHandle?.timeline.kill()
        heroAboutHandle?.cleanupSplit()
        stage.style.visibility = 'visible'
        setNavActive('none')
        setNavbarTheme('light')
        setNavbarSurface('transparent')
        if (heroSection) heroSection.inert = false
        if (aboutSection) {
          aboutSection.inert = false
          delete aboutSection.dataset.settled
        }
        if (researchSection) {
          researchSection.inert = false
          delete researchSection.dataset.settled
        }
        if (livePubSection) delete livePubSection.dataset.live
        heroParallaxEnabledRef.current = true
        archiveSettledRef.current = false
        researchSettledRef.current = false
      }
    })

    // Tablet Portrait & Mobile (< 960px): Normal document flow
    mm.add('(max-width: 959px)', () => {
      heroParallaxEnabledRef.current = false
      archiveSettledRef.current = true
      researchSettledRef.current = true

      if (aboutSection) {
        aboutSection.dataset.settled = 'true'
        aboutSection.inert = false
      }
      if (researchSection) {
        researchSection.dataset.settled = 'true'
        researchSection.inert = false
      }
      if (heroSection) heroSection.inert = false
      if (livePubSection) livePubSection.dataset.live = 'true'

      const ctx = gsap.context(() => {
        const aboutChars = stage.querySelectorAll<HTMLElement>('[data-about-char]')
        const bioEl = stage.querySelector<HTMLElement>('[data-about-bio]')
        const cvWrap = stage.querySelector<HTMLElement>('[data-about-cv]')
        const archiveItems = stage.querySelectorAll<HTMLElement>('[data-archive-motion]')
        const atlasChars = stage.querySelectorAll<HTMLElement>('[data-atlas-char]')
        const atlasDetails = stage.querySelectorAll<HTMLElement>('[data-atlas-detail-block]')

        if (aboutSection) {
          ScrollTrigger.create({
            id: 'about-nav-mobile',
            trigger: aboutSection,
            start: 'top 55%',
            end: 'bottom 45%',
            onToggle: (self) => {
              if (self.isActive) {
                setNavbarTheme('light')
                setNavActive('about')
              }
            },
          })
        }

        // Mobile-only (< 768px) reversible Hero -> About outgoing scroll choreography
        if (heroSection && window.innerWidth < 768) {
          const heroInfoScroll = heroSection.querySelector<HTMLElement>('[data-scroll-layer="information"]')
          const heroLinksScroll = heroSection.querySelector<HTMLElement>('[data-scroll-layer="links"]')
          const heroPrefix = heroSection.querySelector<HTMLElement>('[data-hero-prefix]')
          const heroFirstLine = heroSection.querySelector<HTMLElement>('[data-hero-first-line]')
          const heroSecondLine = heroSection.querySelector<HTMLElement>('[data-hero-second-line]')
          const heroPortraitScroll = heroSection.querySelector<HTMLElement>('[data-scroll-layer="portrait"]')

          const heroOutTl = gsap.timeline({
            scrollTrigger: {
              id: 'hero-about-mobile-out',
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          })

          // 0–20%: Bottom information and links retract
          const metaOut = [heroInfoScroll, heroLinksScroll].filter(Boolean) as HTMLElement[]
          if (metaOut.length > 0) {
            heroOutTl.to(metaOut, { y: -22, opacity: 0, duration: 0.2, ease: 'none' }, 0)
          }
          // 12–40%: Prof. Dr. and SHASHANKA move upward through their clipping masks
          if (heroPrefix) {
            heroOutTl.to(heroPrefix, { yPercent: -110, opacity: 0, duration: 0.22, ease: 'none' }, 0.12)
          }
          if (heroFirstLine) {
            heroOutTl.to(heroFirstLine, { yPercent: -105, duration: 0.3, ease: 'none' }, 0.15)
          }
          // 25–55%: RAJENDRACHARI follows with delayed upward motion
          if (heroSecondLine) {
            heroOutTl.to(heroSecondLine, { yPercent: -105, duration: 0.3, ease: 'none' }, 0.25)
          }
          // 35–80%: Portrait smoothly scales down into About entrance
          if (heroPortraitScroll) {
            heroOutTl.to(
              heroPortraitScroll,
              { scale: 0.9, y: -36, opacity: 0.12, duration: 0.45, ease: 'none' },
              0.35,
            )
          }
        }

        if (researchSection) {
          ScrollTrigger.create({
            id: 'research-nav-mobile',
            trigger: researchSection,
            start: 'top 45%',
            end: 'bottom 45%',
            onToggle: (self) => {
              setNavbarTheme('light')
              if (self.isActive) setNavActive('research')
            },
          })
        }

        if (livePubSection) {
          ScrollTrigger.create({
            id: 'publications-nav-mobile',
            trigger: livePubSection,
            start: 'top 45%',
            end: 'bottom top',
            onToggle: (self) => {
              setNavbarTheme('light')
              setNavbarSurface(self.isActive ? 'solid' : 'transparent')
              if (self.isActive) setNavActive('publications')
            },
          })
        }

        if (aboutChars.length > 0) {
          gsap.fromTo(
            aboutChars,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.03,
              ease: 'power3.out',
              scrollTrigger: { trigger: aboutSection, start: 'top 78%', once: true },
            },
          )
        }

        const textBlocks = [bioEl, cvWrap].filter(Boolean) as HTMLElement[]
        if (textBlocks.length > 0) {
          gsap.fromTo(
            textBlocks,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power2.out',
              scrollTrigger: { trigger: aboutSection, start: 'top 70%', once: true },
            },
          )
        }

        archiveItems.forEach((item) => {
          gsap.fromTo(
            item,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: 'power2.out',
              scrollTrigger: { trigger: item, start: 'top 86%', once: true },
            },
          )
        })

        if (atlasChars.length > 0) {
          gsap.fromTo(
            atlasChars,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.022,
              ease: 'power3.out',
              scrollTrigger: { trigger: researchSection, start: 'top 78%', once: true },
            },
          )
        }

        if (atlasDetails.length > 0) {
          gsap.fromTo(
            atlasDetails,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.07,
              ease: 'power2.out',
              scrollTrigger: { trigger: researchSection, start: 'top 60%', once: true },
            },
          )
        }
      }, stage)

      return () => {
        ctx.revert()
        setNavActive('none')
        setNavbarTheme('light')
        setNavbarSurface('transparent')
      }
    })

    return () => {
      mm.revert()
    }
  }, [
    archiveSettledRef,
    heroParallaxEnabledRef,
    publicationsTargetYear,
    researchSettledRef,
    stageRef,
  ])

  const scrollToSection = useCallback(
    (href: string) => {
      const st = scrollTriggerRef.current
      const lenis = lenisRef.current

      let targetY = 0
      if (href === '#top') {
        targetY = st ? st.start : 0
      } else if (href === '#about') {
        if (st) {
          targetY = st.labelToScroll('about-settled')
        } else {
          const el = document.getElementById('about')
          targetY = el ? el.getBoundingClientRect().top + window.scrollY : 0
        }
      } else if (href === '#research') {
        if (st) {
          targetY = st.labelToScroll('research-settled')
        } else {
          const el = document.getElementById('research')
          targetY = el ? el.getBoundingClientRect().top + window.scrollY : 0
        }
      } else if (href === '#publications') {
        if (st) {
          targetY = st.end + 4
        } else {
          const el = document.getElementById('publications')
          targetY = el ? el.getBoundingClientRect().top + window.scrollY : 0
        }
      } else if (href === '#books') {
        const booksSt = ScrollTrigger.getById('books-contact-stage')
        if (booksSt) {
          targetY = booksSt.labelToScroll('books-settled')
        } else {
          const el = document.getElementById('books')
          targetY = el ? el.getBoundingClientRect().top + window.scrollY : 0
        }
      } else if (href === '#contact') {
        const booksSt = ScrollTrigger.getById('books-contact-stage')
        if (booksSt) {
          targetY = booksSt.end
        } else {
          const el = document.getElementById('contact')
          targetY = el ? el.getBoundingClientRect().top + window.scrollY : 0
        }
      } else {
        return
      }

      if (lenis) {
        lenis.scrollTo(targetY, { duration: href === '#top' ? 0.9 : 1.2 })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
    },
    [lenisRef],
  )

  return { scrollToSection }
}
