import { useEffect, type RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from '../gsap'

gsap.registerPlugin(ScrollTrigger)

interface UseBooksContactTransitionOptions {
  stageRef: RefObject<HTMLDivElement | null>
  booksSettledRef: RefObject<boolean>
}

// Unified Publications -> Books -> Contact stage timeline (single pin, refreshPriority: 5):
// 0.00 -> 0.20 : Publications settled reading dwell (live & interactive)
// 0.20 -> 1.35 : Publications -> Books ("Typographic Match Cut", ~115vh)
// 1.35 -> 1.55 : Books settled dwell ("books-settled" at 1.45)
// 1.55 -> 2.80 : Books -> Contact ("The Last Page", ~125vh)
const PUB_DWELL = 0.2
const MATCH_CUT_START = PUB_DWELL
const MATCH_CUT_DURATION = 1.15
const BOOKS_SETTLED_TIME = 1.45
const CONTACT_START_TIME = 1.55
const CONTACT_DURATION = 1.25
const TOTAL_TIME = CONTACT_START_TIME + CONTACT_DURATION

function getLayoutBoxRelativeTo(el: HTMLElement, ancestor: HTMLElement) {
  let left = 0
  let top = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight }
}

function computeHeadingAnchorDelta(stage: HTMLElement) {
  const pubWrap = stage.querySelector<HTMLElement>('[data-pub-heading-wrap]')
  const booksHeading = stage.querySelector<HTMLElement>('[data-books-heading]')
  if (!pubWrap || !booksHeading) return { dx: 0, dy: 0 }
  const pr = getLayoutBoxRelativeTo(pubWrap, stage)
  const br = getLayoutBoxRelativeTo(booksHeading, stage)
  return {
    dx: br.left - pr.left,
    dy: br.top - pr.top,
  }
}

function computeFeaturedCenterDelta(stage: HTMLElement) {
  const stageW = stage.offsetWidth
  const stageH = stage.offsetHeight
  const slot = stage.querySelector<HTMLElement>('[data-book-featured-slot]')
  if (!slot || stageW === 0 || stageH === 0) {
    return { dx: 0, dy: 0, centeredInset: 'inset(18% 36% 18% 36%)' }
  }
  const r = getLayoutBoxRelativeTo(slot, stage)
  const slotCx = r.left + r.width * 0.5
  const slotCy = r.top + r.height * 0.5
  const stageCx = stageW * 0.5
  const stageCy = stageH * 0.5

  const halfW = (r.width / stageW) * 50
  const halfH = (r.height / stageH) * 50
  const tb = Math.max(0, 50 - halfH).toFixed(2)
  const lr = Math.max(0, 50 - halfW).toFixed(2)

  return {
    dx: stageCx - slotCx,
    dy: stageCy - slotCy,
    centeredInset: `inset(${tb}% ${lr}% ${tb}% ${lr}%)`,
  }
}

function computeThumbToFeaturedDelta(stage: HTMLElement, thumb: HTMLElement) {
  const featured = stage.querySelector<HTMLElement>('[data-book-featured-slot]')
  if (!featured) return { dx: -240, dy: 0 }
  const fr = getLayoutBoxRelativeTo(featured, stage)
  const tr = getLayoutBoxRelativeTo(thumb, stage)
  return {
    dx: fr.left + fr.width * 0.5 - (tr.left + tr.width * 0.5),
    dy: fr.top + fr.height * 0.55 - (tr.top + tr.height * 0.5),
  }
}

export function useBooksContactTransition({
  stageRef,
  booksSettledRef,
}: UseBooksContactTransitionOptions) {
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const navbarEl = document.querySelector<HTMLElement>('[data-navbar]')
    const pubNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="publications"]'),
    )
    const booksNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="books"]'),
    )
    const contactNavLinks = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-item="contact"]'),
    )

    const pubSection = stage.querySelector<HTMLElement>('[data-publications-section]')
    const booksSection = stage.querySelector<HTMLElement>('[data-books-section]')
    const contactSection = stage.querySelector<HTMLElement>('[data-contact-section]')

    const setBottomNavState = (active: 'publications' | 'books' | 'contact') => {
      for (const l of pubNavLinks) l.dataset.active = active === 'publications' ? 'true' : 'false'
      for (const l of booksNavLinks) l.dataset.active = active === 'books' ? 'true' : 'false'
      for (const l of contactNavLinks) l.dataset.active = active === 'contact' ? 'true' : 'false'

      if (navbarEl) {
        navbarEl.dataset.theme = 'light'
        navbarEl.dataset.surface = active === 'publications' ? 'solid' : 'transparent'
      }
    }

    const mm = gsap.matchMedia()

    // Desktop & Laptop (>= 960px): Unified pinned stage for Publications -> Books -> Contact
    mm.add('(min-width: 960px)', () => {
      let masterTl: gsap.core.Timeline | null = null
      let st: ScrollTrigger | null = null
      let cancelled = false

      const init = () => {
        if (cancelled) return

        // Publications elements (outgoing)
        const pubHeadingWrap = stage.querySelector<HTMLElement>('[data-pub-heading-wrap]')
        const pubHeadingChars = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-pub-heading-char]'),
        )
        const pubSecondaries = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-pub-secondary]'),
        )
        const pubRowExits = Array.from(stage.querySelectorAll<HTMLElement>('[data-pub-row-exit]'))
        const pubYearDigits = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-pub-year-digit]'),
        )
        const pubYearIndicator = stage.querySelector<HTMLElement>('[data-pub-year-indicator]')

        // Books elements (incoming & outgoing to Contact)
        const featuredSlot = stage.querySelector<HTMLElement>('[data-book-featured-slot]')
        const featuredBoard = stage.querySelector<HTMLElement>('[data-book-cover-board="featured"]')
        const thumbSlots = Array.from(stage.querySelectorAll<HTMLElement>('[data-book-thumb]'))
        const booksChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-books-char]'))
        const editorialItems = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-books-editorial]'),
        )
        const metaFields = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-books-meta-field]'),
        )
        const booksArrows = stage.querySelector<HTMLElement>('[data-books-arrows]')
        const leftArrowShaft = stage.querySelector<SVGGElement>('[data-books-arrow-shaft="left"]')
        const leftArrowHead = stage.querySelector<SVGGElement>('[data-books-arrow-head="left"]')
        const rightArrowShaft = stage.querySelector<SVGGElement>('[data-books-arrow-shaft="right"]')
        const rightArrowHead = stage.querySelector<SVGGElement>('[data-books-arrow-head="right"]')
        const booksCounter = stage.querySelector<HTMLElement>('[data-books-counter]')
        const lastPageOverlay = stage.querySelector<HTMLElement>('[data-books-last-page]')

        // Contact elements (incoming)
        const contactChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-contact-char]'))
        const contactEmail = stage.querySelector<HTMLElement>('[data-contact-email]')
        const contactEmailUnderline = stage.querySelector<HTMLElement>(
          '[data-contact-email-underline]',
        )
        const addressLines = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-contact-address-line]'),
        )
        const profileItems = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-contact-profile-item]'),
        )
        const contactArrows = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-contact-arrow]'),
        )
        const contactDivider = stage.querySelector<HTMLElement>('[data-contact-divider]')
        const footerItems = Array.from(
          stage.querySelectorAll<HTMLElement>('[data-contact-footer-item]'),
        )

        // Initial states at 0% (Publications resting cleanly; Books & Contact hidden off-stage)
        if (booksSection) gsap.set(booksSection, { autoAlpha: 0 })
        if (pubHeadingWrap) gsap.set(pubHeadingWrap, { x: 0, y: 0 })
        if (pubHeadingChars.length > 0) gsap.set(pubHeadingChars, { yPercent: 0, opacity: 1 })
        if (pubSecondaries.length > 0) gsap.set(pubSecondaries, { yPercent: 0, opacity: 1 })
        if (pubRowExits.length > 0) gsap.set(pubRowExits, { yPercent: 0, opacity: 1 })
        if (pubYearDigits.length > 0) gsap.set(pubYearDigits, { yPercent: 0, rotation: 0, scale: 1 })
        if (pubYearIndicator) {
          gsap.set(pubYearIndicator, { scaleY: 1, transformOrigin: 'bottom center' })
        }

        if (booksChars.length > 0) gsap.set(booksChars, { yPercent: 115, opacity: 0 })
        if (featuredSlot) {
          gsap.set(featuredSlot, {
            x: 0,
            y: () => Math.round(window.innerHeight * 0.86),
            rotation: -3,
            scale: 0.96,
            opacity: 0,
          })
        }
        if (featuredBoard) {
          gsap.set(featuredBoard, { rotateY: 0, opacity: 1, transformOrigin: 'left center' })
        }
        thumbSlots.forEach((thumb) => {
          gsap.set(thumb, {
            x: 0,
            y: 44,
            scale: 0.97,
            rotation: 1.5,
            opacity: 0,
            clipPath: 'inset(0% 0% 100% 0%)',
          })
        })
        if (editorialItems.length > 0) gsap.set(editorialItems, { yPercent: 105, opacity: 0 })
        if (metaFields.length > 0) gsap.set(metaFields, { yPercent: 105, opacity: 0 })
        if (leftArrowShaft) {
          gsap.set(leftArrowShaft, { scaleX: 0, svgOrigin: '112 10' })
        }
        if (leftArrowHead) {
          gsap.set(leftArrowHead, { x: 12, opacity: 0 })
        }
        if (rightArrowShaft) {
          gsap.set(rightArrowShaft, { scaleX: 0, svgOrigin: '4 10' })
        }
        if (rightArrowHead) {
          gsap.set(rightArrowHead, { x: -12, opacity: 0 })
        }
        if (booksCounter) gsap.set(booksCounter, { yPercent: 105, opacity: 0 })
        if (lastPageOverlay) gsap.set(lastPageOverlay, { autoAlpha: 0 })

        // Contact initial hidden states
        if (contactChars.length > 0) gsap.set(contactChars, { yPercent: 108, opacity: 0 })
        if (contactEmail) gsap.set(contactEmail, { yPercent: 105, opacity: 0 })
        if (contactEmailUnderline) gsap.set(contactEmailUnderline, { scaleX: 0 })
        if (addressLines.length > 0) gsap.set(addressLines, { yPercent: 105, opacity: 0 })
        if (profileItems.length > 0) gsap.set(profileItems, { y: 18, opacity: 0 })
        if (contactArrows.length > 0) gsap.set(contactArrows, { x: -6, y: 6, opacity: 0 })
        if (contactDivider) gsap.set(contactDivider, { scaleX: 0 })
        if (footerItems.length > 0) gsap.set(footerItems, { y: 14, opacity: 0 })

        /* -------------------------------------------------------------------
           SUB-TIMELINE A: TYPOGRAPHIC MATCH CUT (0.0 -> 1.0, scaled 1.15)
           ------------------------------------------------------------------- */
        const matchCutTl = gsap.timeline({ defaults: { ease: 'none' } })
        matchCutTl.set(stage, {}, 0)
        matchCutTl.set(stage, {}, 1)

        // Phase 01 (0–15%): Secondary controls exit upward through overflow-hidden masks
        if (pubSecondaries.length > 0) {
          matchCutTl.to(
            pubSecondaries,
            {
              yPercent: -110,
              opacity: 0,
              duration: 0.13,
              stagger: 0.012,
              ease: 'power2.in',
            },
            0.0,
          )
        }

        // Phase 02 (10–35%): Visible publication rows exit upward with top-to-bottom stagger
        if (pubRowExits.length > 0) {
          matchCutTl.to(
            pubRowExits,
            {
              yPercent: -108,
              opacity: 0,
              duration: 0.2,
              stagger: 0.032,
              ease: 'power2.in',
            },
            0.1,
          )
        }

        // Phase 03 (20–45%): Active year digits exit DOWNWARD (opposing upward rows)
        if (pubYearDigits.length > 0) {
          matchCutTl.to(
            pubYearDigits,
            {
              yPercent: 115,
              rotation: 0,
              scale: 1,
              duration: 0.21,
              stagger: 0.025,
              ease: 'power2.in',
            },
            0.2,
          )
        }
        if (pubYearIndicator) {
          matchCutTl.to(
            pubYearIndicator,
            { scaleY: 0, duration: 0.16, ease: 'power2.in' },
            0.22,
          )
        }

        // Phase 04 (30–60%): TYPOGRAPHIC MATCH CUT (Publications rolls up -> BOOKS rolls in)
        if (booksSection) {
          matchCutTl.to(booksSection, { autoAlpha: 1, duration: 0.02 }, 0.35)
        }
        if (pubHeadingWrap) {
          matchCutTl.to(
            pubHeadingWrap,
            {
              x: () => computeHeadingAnchorDelta(stage).dx * 0.45,
              y: () => computeHeadingAnchorDelta(stage).dy * 0.45,
              duration: 0.24,
              ease: 'power2.inOut',
            },
            0.3,
          )
        }
        if (pubHeadingChars.length > 0) {
          const totalOutSpan = 0.11
          const perCharStagger =
            pubHeadingChars.length > 1 ? totalOutSpan / (pubHeadingChars.length - 1) : 0
          matchCutTl.to(
            pubHeadingChars,
            {
              yPercent: -115,
              opacity: 0,
              duration: 0.16,
              stagger: perCharStagger,
              ease: 'power3.inOut',
            },
            0.3,
          )
        }
        if (booksChars.length > 0) {
          const totalInSpan = 0.09
          const perCharStagger =
            booksChars.length > 1 ? totalInSpan / (booksChars.length - 1) : 0
          matchCutTl.to(
            booksChars,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.17,
              stagger: perCharStagger,
              ease: 'power3.out',
            },
            0.39,
          )
        }

        // Phase 05 (45–75%): Featured hardcover book rises from below viewport
        if (featuredSlot) {
          matchCutTl.to(
            featuredSlot,
            {
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              duration: 0.3,
              ease: 'power3.out',
            },
            0.45,
          )
        }

        // Phase 06 (60–85%): 3 smaller thumbnail books rise sequentially (left -> centre -> right)
        if (thumbSlots.length > 0) {
          matchCutTl.to(
            thumbSlots,
            {
              y: 0,
              scale: 1,
              rotation: 0,
              opacity: 1,
              clipPath: 'inset(-24px -24px -40px -24px)',
              duration: 0.2,
              stagger: 0.055,
              ease: 'power3.out',
            },
            0.6,
          )
        }

        // Phase 07 (70–95%): Book info & right metadata reveal line-by-line via overflow-hidden masks
        if (editorialItems.length > 0) {
          matchCutTl.to(
            editorialItems,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.18,
              stagger: 0.04,
              ease: 'power3.out',
            },
            0.7,
          )
        }
        if (metaFields.length > 0) {
          matchCutTl.to(
            metaFields,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.16,
              stagger: 0.035,
              ease: 'power3.out',
            },
            0.77,
          )
        }

        // Phase 08 (90–100%): Long SVG arrows draw outward + rolling counter reveals
        if (leftArrowShaft) {
          matchCutTl.to(leftArrowShaft, { scaleX: 1, duration: 0.09, ease: 'power2.out' }, 0.89)
        }
        if (leftArrowHead) {
          matchCutTl.to(
            leftArrowHead,
            { x: 0, opacity: 1, duration: 0.08, ease: 'power2.out' },
            0.91,
          )
        }
        if (rightArrowShaft) {
          matchCutTl.to(rightArrowShaft, { scaleX: 1, duration: 0.09, ease: 'power2.out' }, 0.89)
        }
        if (rightArrowHead) {
          matchCutTl.to(
            rightArrowHead,
            { x: 0, opacity: 1, duration: 0.08, ease: 'power2.out' },
            0.91,
          )
        }
        if (booksCounter) {
          matchCutTl.to(
            booksCounter,
            { yPercent: 0, opacity: 1, duration: 0.09, ease: 'power2.out' },
            0.91,
          )
        }
        matchCutTl.duration(MATCH_CUT_DURATION)

        /* -------------------------------------------------------------------
           SUB-TIMELINE B: THE LAST PAGE — BOOKS -> CONTACT (0.0 -> 1.0, scaled 1.25)
           ------------------------------------------------------------------- */
        const contactTl = gsap.timeline({ defaults: { ease: 'none', immediateRender: false } })
        contactTl.set(stage, {}, 0)
        contactTl.set(stage, {}, 1)

        // Phase 01 (0–20%): Metadata, arrows, counter, title/desc/link, BOOKS heading exit
        const exitRight = [booksCounter, booksArrows, ...metaFields].filter(
          Boolean,
        ) as HTMLElement[]
        if (exitRight.length > 0) {
          contactTl.to(
            exitRight,
            { y: -16, opacity: 0, duration: 0.15, stagger: 0.015, ease: 'power2.in' },
            0.0,
          )
        }
        if (editorialItems.length > 0) {
          contactTl.to(
            editorialItems,
            { yPercent: -105, opacity: 0, duration: 0.16, stagger: 0.015, ease: 'power2.in' },
            0.02,
          )
        }
        if (booksChars.length > 0) {
          contactTl.to(
            booksChars,
            { yPercent: -115, opacity: 0, duration: 0.17, stagger: 0.012, ease: 'power2.in' },
            0.04,
          )
        }

        // Phase 02 (20–45%): Thumbnails tuck behind featured book; featured moves to centre
        thumbSlots.forEach((thumb, idx) => {
          contactTl.to(
            thumb,
            {
              x: () => computeThumbToFeaturedDelta(stage, thumb).dx,
              y: () => computeThumbToFeaturedDelta(stage, thumb).dy,
              scale: 0.78,
              opacity: 0,
              duration: 0.2,
              ease: 'power2.inOut',
            },
            0.18 + idx * 0.02,
          )
        })

        if (featuredSlot) {
          contactTl.to(
            featuredSlot,
            {
              x: () => computeFeaturedCenterDelta(stage).dx,
              y: () => computeFeaturedCenterDelta(stage).dy,
              duration: 0.24,
              ease: 'power2.inOut',
            },
            0.22,
          )
        }

        // Phase 03 (45–65%): Featured hardcover opens around left spine revealing off-white interior page
        if (featuredBoard) {
          contactTl.to(
            featuredBoard,
            { rotateY: -115, opacity: 0, duration: 0.2, ease: 'power2.inOut' },
            0.45,
          )
        }

        // Phase 04 (60–80%): Interior off-white page expands smoothly to fill entire viewport
        if (lastPageOverlay) {
          contactTl.fromTo(
            lastPageOverlay,
            {
              autoAlpha: 0,
              clipPath: () => computeFeaturedCenterDelta(stage).centeredInset,
            },
            { autoAlpha: 1, duration: 0.04, ease: 'none' },
            0.58,
          )
          contactTl.to(
            lastPageOverlay,
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.2, ease: 'power3.inOut' },
            0.6,
          )
        }
        if (featuredSlot) {
          contactTl.to(featuredSlot, { opacity: 0, duration: 0.05 }, 0.66)
        }

        // Phase 05 (75–95%): Oversized CONTACT + email + address + 2x2 links + arrows reveal
        if (contactChars.length > 0) {
          contactTl.to(
            contactChars,
            { yPercent: 0, opacity: 1, duration: 0.2, stagger: 0.012, ease: 'power3.out' },
            0.73,
          )
        }
        if (contactEmail) {
          contactTl.to(contactEmail, { yPercent: 0, opacity: 1, duration: 0.14, ease: 'power3.out' }, 0.78)
        }
        if (contactEmailUnderline) {
          contactTl.to(
            contactEmailUnderline,
            { scaleX: 1, duration: 0.14, ease: 'power2.out' },
            0.81,
          )
        }
        if (addressLines.length > 0) {
          contactTl.to(
            addressLines,
            { yPercent: 0, opacity: 1, duration: 0.13, stagger: 0.025, ease: 'power2.out' },
            0.81,
          )
        }
        if (profileItems.length > 0) {
          contactTl.to(
            profileItems,
            { y: 0, opacity: 1, duration: 0.13, stagger: 0.02, ease: 'power2.out' },
            0.81,
          )
        }
        if (contactArrows.length > 0) {
          contactTl.to(
            contactArrows,
            { x: 0, y: 0, opacity: 1, duration: 0.12, stagger: 0.012, ease: 'power2.out' },
            0.83,
          )
        }

        // Phase 06 (90–100%): Footer divider + credits + Back to top
        if (contactDivider) {
          contactTl.to(contactDivider, { scaleX: 1, duration: 0.1, ease: 'power2.out' }, 0.89)
        }
        if (footerItems.length > 0) {
          contactTl.to(
            footerItems,
            { y: 0, opacity: 1, duration: 0.09, stagger: 0.02, ease: 'power2.out' },
            0.91,
          )
        }
        contactTl.duration(CONTACT_DURATION)

        masterTl = gsap.timeline({ defaults: { ease: 'none' } })
        masterTl.set(stage, {}, 0)
        masterTl.addLabel('publications-settled', 0)
        masterTl.add(matchCutTl, MATCH_CUT_START)
        masterTl.addLabel('books-settled', BOOKS_SETTLED_TIME)
        masterTl.add(contactTl, CONTACT_START_TIME)
        masterTl.addLabel('contact-settled', TOTAL_TIME)
        masterTl.set(stage, {}, TOTAL_TIME)

        st = ScrollTrigger.create({
          id: 'books-contact-stage',
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * TOTAL_TIME)}`,
          pin: true,
          scrub: 0.72,
          anticipatePin: 1,
          refreshPriority: 5,
          invalidateOnRefresh: true,
          animation: masterTl,
          onUpdate: (self) => {
            const t = self.progress * TOTAL_TIME
            const matchProgress = Math.max(
              0,
              Math.min(1, (t - MATCH_CUT_START) / MATCH_CUT_DURATION),
            )
            const cProgress = Math.max(0, Math.min(1, (t - CONTACT_START_TIME) / CONTACT_DURATION))

            const isPubInteractive = t <= MATCH_CUT_START + 0.08
            const isContactActive = cProgress >= 0.68
            const isContactSettled = cProgress >= 0.88
            const isBooksActive = matchProgress >= 0.5 && !isContactActive

            booksSettledRef.current = t >= MATCH_CUT_START + MATCH_CUT_DURATION - 0.05 && t <= CONTACT_START_TIME + 0.05

            if (isContactActive) {
              setBottomNavState('contact')
            } else if (isBooksActive) {
              setBottomNavState('books')
            } else {
              setBottomNavState('publications')
            }

            if (pubSection) {
              pubSection.dataset.transitionExited = isPubInteractive ? 'false' : 'true'
              pubSection.inert = !isPubInteractive
            }
            if (booksSection) {
              booksSection.inert = isPubInteractive || isContactActive
            }
            if (contactSection) {
              contactSection.dataset.settled = isContactSettled ? 'true' : 'false'
              contactSection.inert = !isContactSettled
            }
          },
          onLeaveBack: () => {
            booksSettledRef.current = false
            setBottomNavState('publications')
            if (pubSection) {
              pubSection.dataset.transitionExited = 'false'
              pubSection.inert = false
            }
            if (booksSection) booksSection.inert = true
            if (contactSection) {
              contactSection.dataset.settled = 'false'
              contactSection.inert = true
            }
          },
        })

        ScrollTrigger.sort()
        ScrollTrigger.refresh()
      }

      const fontsReady =
        typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve()

      fontsReady.then(() => {
        if (!cancelled) init()
      })

      return () => {
        cancelled = true
        st?.kill()
        masterTl?.kill()
        booksSettledRef.current = false
        if (pubSection) {
          delete pubSection.dataset.transitionExited
          pubSection.inert = false
        }
        if (contactSection) {
          delete contactSection.dataset.settled
          contactSection.inert = false
        }
        if (booksSection) {
          gsap.set(booksSection, { clearProps: 'opacity,visibility' })
          booksSection.inert = false
        }
      }
    })

    // Mobile & Tablet (< 960px): Non-pinned normal flow with subtle reversible match-cut reveal
    mm.add('(max-width: 959px)', () => {
      booksSettledRef.current = true
      if (pubSection) {
        pubSection.dataset.live = 'true'
        pubSection.inert = false
      }
      if (contactSection) {
        contactSection.dataset.settled = 'true'
        contactSection.inert = false
      }
      if (booksSection) booksSection.inert = false

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const triggers: ScrollTrigger[] = []

      if (booksSection) {
        triggers.push(
          ScrollTrigger.create({
            id: 'books-nav-mobile',
            trigger: booksSection,
            start: 'top 45%',
            end: 'bottom 45%',
            onToggle: (self) => {
              if (self.isActive) setBottomNavState('books')
            },
          }),
        )

        if (!reduced) {
          const bChars = booksSection.querySelectorAll<HTMLElement>('[data-books-char]')
          const fSlot = booksSection.querySelector<HTMLElement>('[data-book-featured-slot]')
          if (bChars.length > 0) {
            const t1 = gsap.fromTo(
              bChars,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.03,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: booksSection,
                  start: 'top 78%',
                  end: 'top 25%',
                  scrub: 0.5,
                },
              },
            )
            if (t1.scrollTrigger) triggers.push(t1.scrollTrigger)
          }
          if (fSlot) {
            const t2 = gsap.fromTo(
              fSlot,
              { y: 36, rotation: -1.5, opacity: 0 },
              {
                y: 0,
                rotation: 0,
                opacity: 1,
                duration: 0.7,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: booksSection,
                  start: 'top 72%',
                  end: 'top 22%',
                  scrub: 0.5,
                },
              },
            )
            if (t2.scrollTrigger) triggers.push(t2.scrollTrigger)
          }
        }
      }

      if (contactSection) {
        triggers.push(
          ScrollTrigger.create({
            id: 'contact-nav-mobile',
            trigger: contactSection,
            start: 'top 50%',
            end: 'bottom top',
            onToggle: (self) => {
              if (self.isActive) setBottomNavState('contact')
            },
          }),
        )

        // Mobile-only (< 768px) Books -> Contact entrance choreography
        if (window.innerWidth < 768 && !reduced) {
          const cChars = contactSection.querySelectorAll<HTMLElement>('[data-contact-char]')
          const cEmail = contactSection.querySelector<HTMLElement>('[data-contact-email]')
          const cAddr = contactSection.querySelectorAll<HTMLElement>('[data-contact-address-line]')
          const cProfiles = contactSection.querySelectorAll<HTMLElement>('[data-contact-profile-item]')
          const cFooter = contactSection.querySelectorAll<HTMLElement>('[data-contact-footer-item]')

          const contactMobileTl = gsap.timeline({
            scrollTrigger: {
              id: 'contact-reveal-mobile',
              trigger: contactSection,
              start: 'top 82%',
              once: true,
            },
          })

          if (cChars.length > 0) {
            contactMobileTl.fromTo(
              cChars,
              { yPercent: 105, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.035, ease: 'power3.out' },
              0,
            )
          }
          if (cEmail) {
            contactMobileTl.fromTo(
              cEmail,
              { yPercent: 95, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
              0.18,
            )
          }
          if (cAddr.length > 0) {
            contactMobileTl.fromTo(
              cAddr,
              { yPercent: 95, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.05, ease: 'power3.out' },
              0.24,
            )
          }
          if (cProfiles.length > 0) {
            contactMobileTl.fromTo(
              cProfiles,
              { y: 18, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: 'power3.out' },
              0.32,
            )
          }
          if (cFooter.length > 0) {
            contactMobileTl.fromTo(
              cFooter,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.38, stagger: 0.06, ease: 'power2.out' },
              0.46,
            )
          }
          if (contactMobileTl.scrollTrigger) triggers.push(contactMobileTl.scrollTrigger)
        }
      }

      return () => {
        triggers.forEach((t) => t.kill())
      }
    })

    return () => {
      mm.revert()
    }
  }, [booksSettledRef, stageRef])
}
