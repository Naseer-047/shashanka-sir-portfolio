import { gsap } from '../gsap'

function readCurrentCounterDigits(stage: HTMLElement): [number, number, number, number] {
  const curText = stage.querySelector<HTMLElement>('.atlas-counter__num')?.textContent?.trim() || '01'
  const totText = stage.querySelector<HTMLElement>('.atlas-counter__total')?.textContent?.trim() || '08'
  const combined = `${curText.padStart(2, '0').slice(-2)}${totText.padStart(2, '0').slice(-2)}`
  const nums = combined.split('').map((ch) => {
    const n = Number(ch)
    return Number.isFinite(n) ? n : 0
  })
  return [nums[0] ?? 0, nums[1] ?? 1, nums[2] ?? 0, nums[3] ?? 8]
}

function readYearDigits(year: number): [number, number, number, number] {
  const s = String(year).padStart(4, '0').slice(0, 4)
  return [Number(s[0]) || 2, Number(s[1]) || 0, Number(s[2]) || 2, Number(s[3]) || 6]
}

function measureCounterToYear(stage: HTMLElement) {
  const stageRect = stage.getBoundingClientRect()
  const counterEl = stage.querySelector<HTMLElement>('.atlas-counter')
  const targetBox = stage.querySelector<HTMLElement>('.pub-year-placeholder-box')

  if (!counterEl || !targetBox || stageRect.width === 0 || stageRect.height === 0) {
    return {
      startX: stageRect.width * 0.62,
      startY: stageRect.height * 0.92,
      startScale: 0.12,
      endX: stageRect.width * 0.05,
      endY: stageRect.height * 0.28,
    }
  }

  const cRect = counterEl.getBoundingClientRect()
  const tRect = targetBox.getBoundingClientRect()

  const startScale = Math.max(0.06, Math.min(0.35, cRect.height / Math.max(1, tRect.height)))
  const startX = cRect.left - stageRect.left
  const startY = cRect.top - stageRect.top
  const endX = tRect.left - stageRect.left
  const endY = tRect.top - stageRect.top

  return { startX, startY, startScale, endX, endY }
}

/**
 * Builds the normalized 0.0 -> 1.0 "Counter to Calendar" (Research -> Publications)
 * scroll transition (Phases 1–6).
 */
export function buildResearchPublicationsTimeline(
  stage: HTMLElement,
  targetYear: number,
): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: 'none' } })

  tl.set(stage, {}, 0)
  tl.set(stage, {}, 1)

  const atlasChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-char]'))
  const topicRows = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-topic-row]'))
  const detailBlocks = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-detail-block]'))
  const atlasCaption = stage.querySelector<HTMLElement>('.atlas-caption-mask')
  const atlasCounter = stage.querySelector<HTMLElement>('.atlas-counter')
  const atlasMediaClip = stage.querySelector<HTMLElement>('[data-atlas-media-clip]')
  const researchBgScale = stage.querySelector<HTMLElement>('[data-research-bg-scale]')

  const pubStage = stage.querySelector<HTMLElement>('[data-pub-stage]')
  const pubStageBg = stage.querySelector<HTMLElement>('[data-pub-stage-bg]')
  const flyingCounter = stage.querySelector<HTMLElement>('[data-counter-calendar]')
  const slashEl = stage.querySelector<HTMLElement>('[data-cal-slash]')
  const reels = [0, 1, 2, 3].map((i) =>
    stage.querySelector<HTMLElement>(`[data-cal-reel="${i}"]`),
  )
  const indicator = stage.querySelector<HTMLElement>('[data-pub-stage-indicator]')
  const pubHeading = stage.querySelector<HTMLElement>('[data-pub-stage-heading]')
  const pubControls = stage.querySelector<HTMLElement>('[data-pub-stage-controls]')
  const pubEntries = Array.from(stage.querySelectorAll<HTMLElement>('[data-pub-stage-entry]'))
  const leftMeta = stage.querySelector<HTMLElement>('[data-pub-stage-left-meta]')
  const viewAll = stage.querySelector<HTMLElement>('[data-pub-stage-view-all]')

  const targetDigits = readYearDigits(targetYear)

  // Initial hidden states for Publications stage elements while Research is active
  if (pubStage) gsap.set(pubStage, { autoAlpha: 0 })
  if (pubStageBg) gsap.set(pubStageBg, { opacity: 0 })
  if (flyingCounter) gsap.set(flyingCounter, { autoAlpha: 0 })
  if (indicator) gsap.set(indicator, { scaleY: 0 })
  if (pubHeading) gsap.set(pubHeading, { yPercent: 105, opacity: 0 })
  if (pubControls) gsap.set(pubControls, { y: 14, opacity: 0 })
  if (pubEntries.length > 0) gsap.set(pubEntries, { y: 26, opacity: 0 })
  if (leftMeta) gsap.set(leftMeta, { y: 14, opacity: 0 })
  if (viewAll) gsap.set(viewAll, { y: 12, opacity: 0 })

  /* =========================================================================
     PHASE 1 — 0% TO 15%: RESEARCH DETAILS & INDEX EXIT
     ========================================================================= */
  if (detailBlocks.length > 0) {
    tl.to(
      detailBlocks,
      { y: -22, opacity: 0, duration: 0.14, stagger: 0.014, ease: 'power2.in' },
      0.0,
    )
  }

  if (topicRows.length > 0) {
    tl.to(
      topicRows,
      { y: -16, opacity: 0, duration: 0.13, stagger: 0.01, ease: 'power2.in' },
      0.01,
    )
  }

  /* =========================================================================
     PHASE 2 — 12% TO 32%: RESEARCH HEADING EXITS, PHOTO CONTRACTS, CAPTION FADES
     ========================================================================= */
  if (atlasChars.length > 0) {
    tl.to(
      atlasChars,
      { yPercent: -115, opacity: 0, duration: 0.16, stagger: 0.008, ease: 'power2.in' },
      0.12,
    )
  }

  if (researchBgScale) {
    tl.to(researchBgScale, { scale: 0.94, duration: 0.18, ease: 'power2.inOut' }, 0.14)
  }

  if (atlasCaption) {
    tl.to(atlasCaption, { y: -8, opacity: 0, duration: 0.14, ease: 'power2.in' }, 0.16)
  }

  /* =========================================================================
     PHASE 3 — 25% TO 50%: COUNTER DETACHES, ENLARGES & ROLLS INTO YEAR
     ========================================================================= */
  if (pubStage) {
    tl.to(pubStage, { autoAlpha: 1, duration: 0.02, ease: 'none' }, 0.25)
  }

  if (flyingCounter) {
    tl.fromTo(
      flyingCounter,
      {
        autoAlpha: 0,
        x: () => measureCounterToYear(stage).startX,
        y: () => measureCounterToYear(stage).startY,
        scale: () => measureCounterToYear(stage).startScale,
      },
      {
        autoAlpha: 1,
        duration: 0.03,
        ease: 'none',
      },
      0.25,
    )

    tl.to(
      flyingCounter,
      {
        x: () => measureCounterToYear(stage).endX,
        y: () => measureCounterToYear(stage).endY,
        scale: 1,
        duration: 0.26,
        ease: 'power3.inOut',
      },
      0.27,
    )
  }

  if (atlasCounter) {
    tl.to(atlasCounter, { opacity: 0, duration: 0.03, ease: 'none' }, 0.26)
  }

  if (slashEl) {
    tl.fromTo(
      slashEl,
      { width: '0.42em', opacity: 1 },
      { width: 0, opacity: 0, duration: 0.12, ease: 'power2.inOut' },
      0.29,
    )
  }

  // Roll the 4 independent vertical digit reels from dynamic Research counter -> targetYear
  reels.forEach((reel, idx) => {
    if (!reel) return
    tl.fromTo(
      reel,
      { yPercent: () => -readCurrentCounterDigits(stage)[idx] * 10 },
      {
        yPercent: -targetDigits[idx] * 10,
        duration: 0.2,
        ease: 'power3.inOut',
      },
      0.3 + idx * 0.028,
    )
  })

  // Collapse the remaining scientific photograph with a clean rectangular clip-path
  if (atlasMediaClip) {
    tl.to(
      atlasMediaClip,
      {
        clipPath: 'inset(56% 32.8% 44% 26.7%)',
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
      },
      0.28,
    )
  }

  if (pubStageBg) {
    tl.to(pubStageBg, { opacity: 1, duration: 0.12, ease: 'none' }, 0.36)
  }

  /* =========================================================================
     PHASE 4 — 45% TO 70%: INDICATOR, PUBLICATIONS HEADING & HEADER CONTROLS
     ========================================================================= */
  if (indicator) {
    tl.to(indicator, { scaleY: 1, duration: 0.16, ease: 'power3.out' }, 0.48)
  }

  if (pubHeading) {
    tl.to(pubHeading, { yPercent: 0, opacity: 1, duration: 0.18, ease: 'power3.out' }, 0.5)
  }

  if (pubControls) {
    tl.to(pubControls, { y: 0, opacity: 1, duration: 0.15, ease: 'power2.out' }, 0.54)
  }

  /* =========================================================================
     PHASE 5 — 60% TO 90%: RIGHT-SIDE PUBLICATION ENTRIES REVEAL
     ========================================================================= */
  if (pubEntries.length > 0) {
    tl.to(
      pubEntries,
      { y: 0, opacity: 1, duration: 0.2, stagger: 0.055, ease: 'power3.out' },
      0.62,
    )
  }

  /* =========================================================================
     PHASE 6 — 85% TO 100%: NEIGHBOURING YEARS, ALL YEARS & VIEW ALL
     ========================================================================= */
  if (leftMeta) {
    tl.to(leftMeta, { y: 0, opacity: 1, duration: 0.13, ease: 'power2.out' }, 0.84)
  }

  if (viewAll) {
    tl.to(viewAll, { y: 0, opacity: 1, duration: 0.12, ease: 'power2.out' }, 0.88)
  }

  return tl
}
