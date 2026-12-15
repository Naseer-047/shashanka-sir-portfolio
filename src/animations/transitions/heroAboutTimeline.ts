import SplitType from 'split-type'
import { ARCHIVE_PHOTOS } from '../../data/archive'
import { gsap } from '../gsap'

export interface HeroAboutTimelineHandle {
  timeline: gsap.core.Timeline
  cleanupSplit: () => void
}

interface PhotoGeometry {
  startX: number
  startY: number
  midX: number
  midY: number
}

function computePhotoGeometry(stage: HTMLElement, itemEl: HTMLElement, curveOffset: { x: number; y: number }): PhotoGeometry {
  const stageRect = stage.getBoundingClientRect()
  const itemRect = itemEl.getBoundingClientRect()

  const originX = stageRect.left + stageRect.width * 0.5
  const originY = stageRect.top + stageRect.height * 0.52

  const itemCenterX = itemRect.left + itemRect.width * 0.5
  const itemCenterY = itemRect.top + itemRect.height * 0.5

  const startX = originX - itemCenterX
  const startY = originY - itemCenterY

  return {
    startX,
    startY,
    midX: startX * 0.45 + curveOffset.x,
    midY: startY * 0.45 + curveOffset.y,
  }
}

function computePortraitCenterDeltaY(stage: HTMLElement, portraitEl: HTMLElement | null): number {
  if (!portraitEl) return -80
  const stageRect = stage.getBoundingClientRect()
  const portraitRect = portraitEl.getBoundingClientRect()
  const portraitCenterY = portraitRect.top + portraitRect.height * 0.46
  const targetCenterY = stageRect.top + stageRect.height * 0.5
  return targetCenterY - portraitCenterY
}

export function buildHeroAboutTimeline(stage: HTMLElement): HeroAboutTimelineHandle {
  const headingScroll = stage.querySelector<HTMLElement>('[data-scroll-layer="heading"]')
  const portraitScroll = stage.querySelector<HTMLElement>('[data-scroll-layer="portrait"]')
  const surnameScroll = stage.querySelector<HTMLElement>('[data-scroll-layer="surname"]')
  const surnameText = stage.querySelector<HTMLElement>('.hero-surname__text')
  const infoScroll = stage.querySelector<HTMLElement>('[data-scroll-layer="information"]')
  const linksScroll = stage.querySelector<HTMLElement>('[data-scroll-layer="links"]')

  const aboutChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-about-char]'))
  const bioEl = stage.querySelector<HTMLElement>('[data-about-bio]')
  const cvWrap = stage.querySelector<HTMLElement>('[data-about-cv]')
  const cvArrow = stage.querySelector<HTMLElement>('[data-about-cv-arrow]')

  // Split biography into visual lines with overflow-hidden masks without hardcoding <br>
  let splitInstance: SplitType | null = null
  let bioLineInners: HTMLElement[] = []

  if (bioEl) {
    splitInstance = new SplitType(bioEl, { types: 'lines', lineClass: 'bio-line-inner' })
    const lines = splitInstance.lines ?? []
    bioLineInners = lines.map((line) => {
      const mask = document.createElement('span')
      mask.className = 'bio-line-mask'
      line.parentNode?.insertBefore(mask, line)
      mask.appendChild(line)
      return line
    })
  }

  const cleanupSplit = () => {
    if (splitInstance) {
      splitInstance.revert()
      splitInstance = null
    }
  }

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
  })

  // Anchor timeline total duration at 1.00 (0% → 100%)
  tl.set(stage, {}, 0)
  tl.set(stage, {}, 1)

  /* =========================================================================
     PHASE 01 — 0% TO 15%: HERO RELEASE
     ========================================================================= */
  const bottomScrollEls = [infoScroll, linksScroll].filter(Boolean) as HTMLElement[]
  if (bottomScrollEls.length > 0) {
    tl.to(
      bottomScrollEls,
      {
        y: -18,
        opacity: 0,
        duration: 0.14,
        ease: 'power2.in',
      },
      0.0,
    )
  }

  if (surnameScroll) {
    tl.to(
      surnameScroll,
      {
        y: -10,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.in',
      },
      0.0,
    )
  }

  if (surnameText) {
    tl.to(
      surnameText,
      {
        letterSpacing: '0.32em',
        duration: 0.15,
        ease: 'power1.inOut',
      },
      0.0,
    )
  }

  /* =========================================================================
     PHASE 02 — 10% TO 32%: TYPOGRAPHY EXIT & CAMERA PULLBACK
     ========================================================================= */
  if (headingScroll) {
    tl.to(
      headingScroll,
      {
        yPercent: -120,
        scale: 0.97,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.inOut',
      },
      0.08,
    )
  }

  if (portraitScroll) {
    gsap.set(portraitScroll, { transformOrigin: '50% 52%' })
    tl.to(
      portraitScroll,
      {
        scale: 0.56,
        y: () => computePortraitCenterDeltaY(stage, portraitScroll),
        duration: 0.3,
        ease: 'power2.inOut',
      },
      0.12,
    )
  }

  /* =========================================================================
     PHASE 03 (22%–45%) & PHASE 04 (35%–72%): ARCHIVE EMERGENCE & DISTRIBUTION
     ========================================================================= */
  const orderedPhotos = [...ARCHIVE_PHOTOS].sort((a, b) => a.travelOrder - b.travelOrder)

  orderedPhotos.forEach((photo, orderIdx) => {
    const itemEl = stage.querySelector<HTMLElement>(`[data-archive-item="${photo.id}"]`)
    const motionEl = stage.querySelector<HTMLElement>(`[data-archive-motion="${photo.id}"]`)
    const maskEl = stage.querySelector<HTMLElement>(`[data-archive-mask="${photo.id}"]`)
    const captionEl = stage.querySelector<HTMLElement>(`[data-archive-caption="${photo.id}"]`)

    if (!itemEl || !motionEl || !maskEl) return

    const getGeom = () => computePhotoGeometry(stage, itemEl, photo.curveOffset)

    // Initial state: hidden behind professor's upper torso
    gsap.set(motionEl, {
      x: () => getGeom().startX,
      y: () => getGeom().startY,
      scale: 0.34,
      opacity: 0,
      transformOrigin: '50% 50%',
    })

    gsap.set(maskEl, {
      clipPath: 'inset(18% 18% 18% 18%)',
    })

    if (captionEl) {
      gsap.set(captionEl, {
        y: 8,
        opacity: 0,
      })
    }

    // Phase 03: Emerge behind the shrinking portrait
    const emergeStart = 0.22 + orderIdx * 0.018
    tl.to(
      motionEl,
      {
        opacity: 1,
        duration: 0.12,
        ease: 'power1.out',
      },
      emergeStart,
    )

    // Phase 04: Curved travel outward to exact measured DOM position (strictly upright)
    const travelStart = 0.35 + orderIdx * 0.028
    const travelDuration = 0.34

    tl.to(
      motionEl,
      {
        keyframes: [
          {
            x: () => getGeom().midX,
            y: () => getGeom().midY,
            scale: 0.7,
            duration: travelDuration * 0.48,
            ease: 'power1.in',
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: travelDuration * 0.52,
            ease: 'power3.out',
          },
        ],
      },
      travelStart,
    )

    tl.to(
      maskEl,
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: travelDuration * 0.85,
        ease: 'power2.out',
      },
      travelStart + 0.02,
    )

    // Phase 06: Captions reveal once photographs approach final positions
    if (captionEl) {
      tl.to(
        captionEl,
        {
          y: 0,
          opacity: 1,
          duration: 0.14,
          ease: 'power2.out',
        },
        0.74 + orderIdx * 0.018,
      )
    }
  })

  // Portrait continues shrinking and disappears cleanly before ABOUT rises
  if (portraitScroll) {
    tl.to(
      portraitScroll,
      {
        scale: 0.24,
        opacity: 0,
        duration: 0.17,
        ease: 'power2.in',
      },
      0.41,
    )
  }

  /* =========================================================================
     PHASE 05 — 55% TO 80%: ABOUT TYPOGRAPHY REVEAL
     ========================================================================= */
  if (aboutChars.length > 0) {
    gsap.set(aboutChars, { yPercent: 105, opacity: 0 })
    tl.to(
      aboutChars,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.2,
        stagger: 0.016,
        ease: 'power3.out',
      },
      0.59,
    )
  }

  /* =========================================================================
     PHASE 06 — 70% TO 92%: BIOGRAPHY LINE-BY-LINE REVEAL
     ========================================================================= */
  const bioTargets = bioLineInners.length > 0 ? bioLineInners : bioEl ? [bioEl] : []
  if (bioTargets.length > 0) {
    gsap.set(bioTargets, { y: 20, opacity: 0 })
    tl.to(
      bioTargets,
      {
        y: 0,
        opacity: 1,
        duration: 0.16,
        stagger: 0.026,
        ease: 'power2.out',
      },
      0.7,
    )
  }

  /* =========================================================================
     PHASE 07 — 85% TO 100%: DOWNLOAD CV & FINAL SETTLEMENT
     ========================================================================= */
  if (cvWrap) {
    gsap.set(cvWrap, { y: 12, opacity: 0 })
    tl.to(
      cvWrap,
      {
        y: 0,
        opacity: 1,
        duration: 0.14,
        ease: 'power2.out',
      },
      0.84,
    )
  }

  if (cvArrow) {
    gsap.set(cvArrow, { y: -5 })
    tl.to(
      cvArrow,
      {
        y: 0,
        duration: 0.12,
        ease: 'power2.out',
      },
      0.88,
    )
  }

  return { timeline: tl, cleanupSplit }
}
