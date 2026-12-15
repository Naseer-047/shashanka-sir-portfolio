import { ARCHIVE_PHOTOS } from '../../data/archive'
import { MICROSCOPE_LENS_CONFIG } from '../../data/researchData'
import { gsap } from '../gsap'

const LAB_PHOTO = ARCHIVE_PHOTOS[0]

interface LensScreenPoint {
  xPct: number
  yPct: number
  toCenterX: number
  toCenterY: number
}

function computeLensScreenPoint(stage: HTMLElement): LensScreenPoint {
  const rect = stage.getBoundingClientRect()
  const stageW = rect.width || window.innerWidth
  const stageH = rect.height || window.innerHeight
  const stageAR = stageW / stageH
  const imgAR = LAB_PHOTO.width / LAB_PHOTO.height

  const posX = 0.5
  const posY = 0.42
  const { lensX, lensY } = MICROSCOPE_LENS_CONFIG

  let screenX: number
  let screenY: number

  if (stageAR > imgAR) {
    const renderedH = stageW / imgAR
    const offsetY = -(renderedH - stageH) * posY
    screenX = lensX * stageW
    screenY = offsetY + lensY * renderedH
  } else {
    const renderedW = stageH * imgAR
    const offsetX = -(renderedW - stageW) * posX
    screenX = offsetX + lensX * renderedW
    screenY = lensY * stageH
  }

  const xPct = Math.max(10, Math.min(90, (screenX / stageW) * 100))
  const yPct = Math.max(10, Math.min(90, (screenY / stageH) * 100))

  return {
    xPct,
    yPct,
    toCenterX: stageW * 0.5 - screenX,
    toCenterY: stageH * 0.5 - screenY,
  }
}

function computeLabRects(stage: HTMLElement) {
  const stageRect = stage.getBoundingClientRect()
  const labItem = stage.querySelector<HTMLElement>('[data-archive-item="laboratory"]')
  if (!labItem || stageRect.width === 0 || stageRect.height === 0) {
    return {
      centerDeltaX: 0,
      centerDeltaY: 0,
      centeredInset: 'inset(35% 37% 35% 37%)',
    }
  }

  const labRect = labItem.getBoundingClientRect()
  const labCenterX = labRect.left + labRect.width * 0.5
  const labCenterY = labRect.top + labRect.height * 0.5
  const stageCenterX = stageRect.left + stageRect.width * 0.5
  const stageCenterY = stageRect.top + stageRect.height * 0.5

  const halfW = (labRect.width / stageRect.width) * 50
  const halfH = (labRect.height / stageRect.height) * 50
  const topBottom = Math.max(0, 50 - halfH).toFixed(2)
  const leftRight = Math.max(0, 50 - halfW).toFixed(2)

  return {
    centerDeltaX: stageCenterX - labCenterX,
    centerDeltaY: stageCenterY - labCenterY,
    centeredInset: `inset(${topBottom}% ${leftRight}% ${topBottom}% ${leftRight}%)`,
  }
}

/**
 * Measures the exact untransformed center image anchor in the Research Atlas
 * grid and returns its inset() clip-path relative to the full-viewport stage.
 */
function computeAtlasMediaInset(stage: HTMLElement): string {
  const stageRect = stage.getBoundingClientRect()
  const anchor = stage.querySelector<HTMLElement>('[data-atlas-media-anchor]')
  if (!anchor || stageRect.width === 0 || stageRect.height === 0) {
    return 'inset(21.5% 32.8% 8.5% 26.5%)'
  }

  const r = anchor.getBoundingClientRect()
  const top = Math.max(0, ((r.top - stageRect.top) / stageRect.height) * 100).toFixed(2)
  const right = Math.max(0, ((stageRect.right - r.right) / stageRect.width) * 100).toFixed(2)
  const bottom = Math.max(0, ((stageRect.bottom - r.bottom) / stageRect.height) * 100).toFixed(2)
  const left = Math.max(0, ((r.left - stageRect.left) / stageRect.width) * 100).toFixed(2)

  return `inset(${top}% ${right}% ${bottom}% ${left}%)`
}

/**
 * Normalized 0.0 -> 1.0 "From Microscope to Research Atlas" timeline (8 phases).
 */
export function buildAboutResearchTimeline(stage: HTMLElement): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: 'none' } })

  tl.set(stage, {}, 0)
  tl.set(stage, {}, 1)

  const aboutChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-about-char]'))
  const bioLineInners = Array.from(stage.querySelectorAll<HTMLElement>('.bio-line-inner'))
  const bioFallback = stage.querySelector<HTMLElement>('[data-about-bio]')
  const cvWrap = stage.querySelector<HTMLElement>('[data-about-cv]')
  const allCaptions = Array.from(stage.querySelectorAll<HTMLElement>('[data-archive-caption]'))

  const labItem = stage.querySelector<HTMLElement>('[data-archive-item="laboratory"]')
  const labMotion = stage.querySelector<HTMLElement>('[data-archive-motion="laboratory"]')

  const otherPhotos: Array<{ id: string; driftX: number; driftY: number }> = [
    { id: 'conference', driftX: -48, driftY: 36 },
    { id: 'teaching', driftX: 48, driftY: -36 },
    { id: 'award', driftX: 54, driftY: 16 },
    { id: 'collaboration', driftX: 28, driftY: 46 },
  ]

  const atlasBg = stage.querySelector<HTMLElement>('[data-atlas-bg]')
  const labPortal = stage.querySelector<HTMLElement>('[data-lab-portal]')
  const labPortalClip = stage.querySelector<HTMLElement>('[data-lab-portal-clip]')
  const labPortalZoom = stage.querySelector<HTMLElement>('[data-lab-portal-zoom]')
  const labPortalLuminance = stage.querySelector<HTMLElement>('[data-lab-portal-luminance]')

  const researchAperture = stage.querySelector<HTMLElement>('[data-research-aperture]')
  const atlasMediaClip = stage.querySelector<HTMLElement>('[data-atlas-media-clip]')
  const researchBgScale = stage.querySelector<HTMLElement>('[data-research-bg-scale]')

  const atlasChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-char]'))
  const topicRows = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-topic-row]'))
  const detailBlocks = Array.from(stage.querySelectorAll<HTMLElement>('[data-atlas-detail-block]'))
  const mediaMeta = stage.querySelector<HTMLElement>('[data-atlas-media-meta]')

  // Initial hidden states for Research Atlas elements while About is active
  if (atlasBg) gsap.set(atlasBg, { opacity: 0 })
  if (labPortal) gsap.set(labPortal, { autoAlpha: 0 })
  if (researchAperture) gsap.set(researchAperture, { clipPath: 'circle(0% at 50% 50%)' })
  if (atlasMediaClip) gsap.set(atlasMediaClip, { clipPath: 'inset(0% 0% 0% 0%)' })
  if (researchBgScale) gsap.set(researchBgScale, { scale: 1.06 })
  if (atlasChars.length > 0) gsap.set(atlasChars, { yPercent: 105, opacity: 0 })
  if (topicRows.length > 0) gsap.set(topicRows, { y: 18, opacity: 0 })
  if (detailBlocks.length > 0) gsap.set(detailBlocks, { y: 18, opacity: 0 })
  if (mediaMeta) gsap.set(mediaMeta, { y: 10, opacity: 0 })

  /* =========================================================================
     PHASE 1 — 0% TO 15%: ABOUT CONTENT & CAPTIONS EXIT
     ========================================================================= */
  if (allCaptions.length > 0) {
    tl.to(allCaptions, { y: -12, opacity: 0, duration: 0.13, ease: 'power2.in' }, 0.0)
  }
  if (aboutChars.length > 0) {
    tl.to(
      aboutChars,
      { yPercent: -110, opacity: 0, duration: 0.14, stagger: 0.01, ease: 'power2.in' },
      0.0,
    )
  }
  const bioTargets = bioLineInners.length > 0 ? bioLineInners : bioFallback ? [bioFallback] : []
  if (bioTargets.length > 0) {
    tl.to(
      bioTargets,
      { y: -16, opacity: 0, duration: 0.13, stagger: 0.012, ease: 'power2.in' },
      0.02,
    )
  }
  if (cvWrap) {
    tl.to(cvWrap, { y: -14, opacity: 0, duration: 0.12, ease: 'power2.in' }, 0.03)
  }

  /* =========================================================================
     PHASE 2 — 12% TO 30%: SECONDARY PHOTOS EXIT & LAB PHOTO CENTERS
     ========================================================================= */
  otherPhotos.forEach(({ id, driftX, driftY }, idx) => {
    const motionEl = stage.querySelector<HTMLElement>(`[data-archive-motion="${id}"]`)
    const maskEl = stage.querySelector<HTMLElement>(`[data-archive-mask="${id}"]`)
    if (motionEl) {
      tl.to(
        motionEl,
        { x: driftX, y: driftY, opacity: 0, duration: 0.17, ease: 'power2.in' },
        0.12 + idx * 0.012,
      )
    }
    if (maskEl) {
      tl.to(
        maskEl,
        { clipPath: 'inset(14% 14% 14% 14%)', duration: 0.17, ease: 'power2.in' },
        0.12 + idx * 0.012,
      )
    }
  })

  if (labItem) tl.set(labItem, { zIndex: 35 }, 0.12)

  if (labMotion) {
    tl.to(
      labMotion,
      {
        x: () => computeLabRects(stage).centerDeltaX,
        y: () => computeLabRects(stage).centerDeltaY,
        duration: 0.18,
        ease: 'power2.inOut',
      },
      0.12,
    )
  }

  /* =========================================================================
     PHASE 3 — 25% TO 45%: EXPAND LABORATORY PHOTOGRAPH FULLSCREEN
     ========================================================================= */
  if (labPortal && labPortalClip) {
    tl.fromTo(labPortal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03, ease: 'none' }, 0.27)
    tl.fromTo(
      labPortalClip,
      { clipPath: () => computeLabRects(stage).centeredInset },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.18, ease: 'power2.inOut' },
      0.27,
    )
  }
  if (labMotion) {
    tl.to(labMotion, { opacity: 0, duration: 0.04, ease: 'none' }, 0.29)
  }
  tl.addLabel('lab-fullscreen', 0.45)

  /* =========================================================================
     PHASE 4 — 42% TO 60%: CAMERA ENTERS THE MICROSCOPE LENS
     ========================================================================= */
  if (labPortalZoom) {
    tl.to(
      labPortalZoom,
      {
        x: () => computeLensScreenPoint(stage).toCenterX,
        y: () => computeLensScreenPoint(stage).toCenterY,
        scale: MICROSCOPE_LENS_CONFIG.zoomScale,
        transformOrigin: () => {
          const pt = computeLensScreenPoint(stage)
          return `${pt.xPct.toFixed(2)}% ${pt.yPct.toFixed(2)}%`
        },
        duration: 0.19,
        ease: 'power2.in',
      },
      0.42,
    )
  }
  if (labPortalLuminance) {
    tl.to(labPortalLuminance, { opacity: 0.56, duration: 0.16, ease: 'power1.in' }, 0.44)
  }
  tl.addLabel('microscope-entry', 0.56)

  /* =========================================================================
     PHASE 5 — 55% TO 70%: FULLSCREEN SCIENTIFIC MICROGRAPH THROUGH APERTURE
     ========================================================================= */
  if (researchAperture) {
    tl.fromTo(
      researchAperture,
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(125% at 50% 50%)', duration: 0.15, ease: 'power2.inOut' },
      0.55,
    )
  }
  // Prepare off-white Research Atlas canvas silently behind the fullscreen micrograph
  if (atlasBg) {
    tl.to(atlasBg, { opacity: 1, duration: 0.04, ease: 'none' }, 0.67)
  }
  if (labPortal) {
    tl.to(labPortal, { autoAlpha: 0, duration: 0.03, ease: 'none' }, 0.69)
  }

  /* =========================================================================
     PHASE 6 — 68% TO 86%: FULLSCREEN MICROGRAPH CONTRACTS TO CENTER COLUMN
     ========================================================================= */
  if (atlasMediaClip) {
    tl.to(
      atlasMediaClip,
      {
        clipPath: () => computeAtlasMediaInset(stage),
        duration: 0.18,
        ease: 'power3.inOut',
      },
      0.69,
    )
  }
  if (researchBgScale) {
    tl.to(
      researchBgScale,
      {
        scale: 1,
        duration: 0.18,
        ease: 'power3.out',
      },
      0.69,
    )
  }

  /* =========================================================================
     PHASE 7 — 78% TO 95%: REVEAL LEFT INDEX & RIGHT RESEARCH DETAILS
     ========================================================================= */
  if (atlasChars.length > 0) {
    tl.to(
      atlasChars,
      { yPercent: 0, opacity: 1, duration: 0.13, stagger: 0.008, ease: 'power3.out' },
      0.78,
    )
  }
  if (topicRows.length > 0) {
    tl.to(
      topicRows,
      { y: 0, opacity: 1, duration: 0.12, stagger: 0.01, ease: 'power2.out' },
      0.81,
    )
  }
  if (detailBlocks.length > 0) {
    tl.to(
      detailBlocks,
      { y: 0, opacity: 1, duration: 0.13, stagger: 0.018, ease: 'power2.out' },
      0.81,
    )
  }

  /* =========================================================================
     PHASE 8 — 92% TO 100%: CAPTION, COUNTER & FINAL SETTLEMENT
     ========================================================================= */
  if (mediaMeta) {
    tl.to(mediaMeta, { y: 0, opacity: 1, duration: 0.08, ease: 'power2.out' }, 0.92)
  }

  return tl
}
