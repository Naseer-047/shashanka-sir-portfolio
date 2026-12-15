import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { gsap } from '../../animations/gsap'
import { ArrowIcon } from '../../components/common/ArrowIcon'
import { ARCHIVE_PHOTOS } from '../../data/archive'
import { RESEARCH_TOPICS } from '../../data/researchData'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../utils/cn'
import './Research.css'

const HEADING_TEXT = 'RESEARCH'
const HEADING_CHARS = Array.from(HEADING_TEXT)
const TOTAL_STR = String(RESEARCH_TOPICS.length).padStart(2, '0')
const LAB_PHOTO = ARCHIVE_PHOTOS[0]

interface ResearchProps {
  settledRef: RefObject<boolean>
  onOpenRelatedPublications?: (slug: string) => void
}

interface ViewerState {
  isOpen: boolean
  originRect: { left: number; top: number; width: number; height: number } | null
}

function formatNum(index: number) {
  return String(index + 1).padStart(2, '0')
}

export function Research({ settledRef, onOpenRelatedPublications }: ResearchProps) {
  const [committedIndex, setCommittedIndex] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [incomingIndex, setIncomingIndex] = useState<number | null>(null)
  const [displayIndex, setDisplayIndex] = useState(0)
  const [viewer, setViewer] = useState<ViewerState>({ isOpen: false, originRect: null })

  const headingMeasureRef = useRef<HTMLSpanElement | null>(null)
  const headingMaskRef = useRef<HTMLDivElement | null>(null)
  const headingContainerRef = useRef<HTMLDivElement | null>(null)

  const mediaAnchorRef = useRef<HTMLDivElement | null>(null)
  const outgoingSlideRef = useRef<HTMLDivElement | null>(null)
  const incomingSlideRef = useRef<HTMLDivElement | null>(null)

  const detailsContainerRef = useRef<HTMLDivElement | null>(null)
  const captionTextRef = useRef<HTMLSpanElement | null>(null)
  const counterNumRef = useRef<HTMLSpanElement | null>(null)

  const viewerBackdropRef = useRef<HTMLDivElement | null>(null)
  const viewerMediaRef = useRef<HTMLDivElement | null>(null)
  const viewerCloseBtnRef = useRef<HTMLButtonElement | null>(null)
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)

  const hoverTimerRef = useRef<number | null>(null)
  const requestIdRef = useRef(0)
  const activeIndexRef = useRef(0)
  const slideDirRef = useRef<1 | -1>(1)
  const activeSlideTlRef = useRef<gsap.core.Timeline | null>(null)
  const activeTextTlRef = useRef<gsap.core.Timeline | null>(null)

  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  // Fit RESEARCH condensed display heading to ~18.5vw on desktop
  useEffect(() => {
    let cancelled = false
    let rafId = 0

    const fitHeading = () => {
      const measure = headingMeasureRef.current
      const mask = headingMaskRef.current
      if (!measure || !mask) return
      const measuredWidth = measure.getBoundingClientRect().width
      if (measuredWidth <= 0) return

      const vw = window.innerWidth
      const targetRatio = vw < 768 ? 0.56 : vw < 960 ? 0.34 : 0.185
      const fontSize = ((vw * targetRatio) / measuredWidth) * 100
      if (!cancelled) {
        mask.style.fontSize = `${fontSize}px`
      }
    }

    const scheduleFit = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(fitHeading)
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve()

    fontsReady.then(() => {
      if (!cancelled) fitHeading()
    })

    const observer = new ResizeObserver(scheduleFit)
    if (headingContainerRef.current) {
      observer.observe(headingContainerRef.current)
    }

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  // Preload all 8 research micrographs on mount so topic switches are instant with zero blank frame
  useEffect(() => {
    RESEARCH_TOPICS.forEach((topic) => {
      const img = new Image()
      img.src = topic.image
    })
  }, [])

  const transitionToTopic = useCallback((targetIndex: number) => {
    if (targetIndex === activeIndexRef.current) {
      activeSlideTlRef.current?.kill()
      activeTextTlRef.current?.kill()
      setIncomingIndex(null)
      setDisplayIndex(targetIndex)
      return
    }

    const reqId = ++requestIdRef.current
    const targetTopic = RESEARCH_TOPICS[targetIndex]

    const img = new Image()
    img.src = targetTopic.image
    const readyPromise =
      typeof img.decode === 'function'
        ? img.decode().catch(() => {})
        : Promise.resolve()

    readyPromise.then(() => {
      if (reqId !== requestIdRef.current) return

      const prevIdx = activeIndexRef.current
      if (targetIndex === prevIdx) return

      slideDirRef.current = targetIndex > prevIdx ? 1 : -1

      // Cancel any in-flight transitions cleanly
      activeSlideTlRef.current?.kill()
      activeTextTlRef.current?.kill()

      setIncomingIndex(targetIndex)
    })
  }, [])

  // Run vertical directional image clip + right-column masked text + rolling counter
  useEffect(() => {
    if (incomingIndex === null) return

    const outgoing = outgoingSlideRef.current
    const incoming = incomingSlideRef.current
    const dir = slideDirRef.current
    const targetIdx = incomingIndex

    if (!outgoing || !incoming) {
      activeIndexRef.current = targetIdx
      setActiveIndex(targetIdx)
      setDisplayIndex(targetIdx)
      setIncomingIndex(null)
      return
    }

    const incomingImg = incoming.querySelector<HTMLImageElement>('img')
    // Later topic (dir === 1): reveal bottom-to-top; earlier topic (dir === -1): top-to-bottom
    const startClip = dir === 1 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)'

    const slideTl = gsap.timeline({
      onComplete: () => {
        gsap.set(outgoing, { clearProps: 'transform' })
        activeIndexRef.current = targetIdx
        setActiveIndex(targetIdx)
        setIncomingIndex(null)
      },
    })
    activeSlideTlRef.current = slideTl

    slideTl.fromTo(
      incoming,
      { clipPath: startClip },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, ease: 'power3.inOut' },
      0,
    )

    if (incomingImg) {
      slideTl.fromTo(
        incomingImg,
        { scale: 1.06 },
        { scale: 1, duration: 0.74, ease: 'power3.out' },
        0,
      )
    }

    slideTl.to(
      outgoing,
      { yPercent: dir === 1 ? -3 : 3, duration: 0.72, ease: 'power3.inOut' },
      0,
    )

    // Right column masked text + caption + vertical rolling counter
    const detailsEl = detailsContainerRef.current
    const textTargets = detailsEl
      ? Array.from(detailsEl.querySelectorAll<HTMLElement>('[data-detail-mask-inner]'))
      : []
    const captionEl = captionTextRef.current
    const counterEl = counterNumRef.current
    const allSwapTargets = [...textTargets, captionEl, counterEl].filter(Boolean) as HTMLElement[]

    if (allSwapTargets.length > 0) {
      const textTl = gsap.timeline()
      activeTextTlRef.current = textTl

      textTl.to(
        allSwapTargets,
        {
          yPercent: dir === 1 ? -105 : 105,
          opacity: 0,
          duration: 0.2,
          stagger: 0.015,
          ease: 'power2.in',
          onComplete: () => {
            setDisplayIndex(targetIdx)
            gsap.set(allSwapTargets, { yPercent: dir === 1 ? 105 : -105, opacity: 0 })
          },
        },
        0,
      )

      textTl.to(
        allSwapTargets,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.025,
          ease: 'power3.out',
        },
        0.22,
      )
    } else {
      setDisplayIndex(targetIdx)
    }

    return () => {
      slideTl.kill()
      activeTextTlRef.current?.kill()
    }
  }, [incomingIndex])

  // Hover preview (120ms debounce) & commit handlers
  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
  }

  const handleTopicHover = (index: number) => {
    if (!hasFinePointer || !settledRef.current) return
    clearHoverTimer()
    hoverTimerRef.current = window.setTimeout(() => {
      transitionToTopic(index)
    }, 120)
  }

  const handleIndexLeave = () => {
    clearHoverTimer()
    if (!hasFinePointer) return
    if (activeIndexRef.current !== committedIndex) {
      transitionToTopic(committedIndex)
    }
  }

  const handleTopicCommit = (index: number) => {
    clearHoverTimer()
    setCommittedIndex(index)
    transitionToTopic(index)
  }

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearHoverTimer()
      activeSlideTlRef.current?.kill()
      activeTextTlRef.current?.kill()
    }
  }, [])

  // Shared-element Fullscreen Scientific Viewer
  const openViewer = (triggerBtn: HTMLButtonElement) => {
    if (!settledRef.current && window.innerWidth >= 960) return
    const rect = mediaAnchorRef.current?.getBoundingClientRect()
    lastTriggerRef.current = triggerBtn
    setViewer({
      isOpen: true,
      originRect: rect
        ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
        : null,
    })
  }

  const closeViewer = useCallback(() => {
    const backdrop = viewerBackdropRef.current
    const media = viewerMediaRef.current
    const origin = mediaAnchorRef.current?.getBoundingClientRect()

    if (!backdrop || !media || !origin) {
      setViewer({ isOpen: false, originRect: null })
      lastTriggerRef.current?.focus()
      return
    }

    const currentRect = media.getBoundingClientRect()
    const dx = origin.left + origin.width / 2 - (currentRect.left + currentRect.width / 2)
    const dy = origin.top + origin.height / 2 - (currentRect.top + currentRect.height / 2)
    const sx = origin.width / Math.max(1, currentRect.width)
    const sy = origin.height / Math.max(1, currentRect.height)

    gsap
      .timeline({
        onComplete: () => {
          setViewer({ isOpen: false, originRect: null })
          lastTriggerRef.current?.focus()
        },
      })
      .to(media, { x: dx, y: dy, scaleX: sx, scaleY: sy, duration: 0.42, ease: 'power3.inOut' }, 0)
      .to(backdrop, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.06)
  }, [])

  useEffect(() => {
    if (!viewer.isOpen) return

    const backdrop = viewerBackdropRef.current
    const media = viewerMediaRef.current
    const origin = viewer.originRect

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeViewer()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    viewerCloseBtnRef.current?.focus()

    if (backdrop && media && origin) {
      const targetRect = media.getBoundingClientRect()
      const dx = origin.left + origin.width / 2 - (targetRect.left + targetRect.width / 2)
      const dy = origin.top + origin.height / 2 - (targetRect.top + targetRect.height / 2)
      const sx = origin.width / Math.max(1, targetRect.width)
      const sy = origin.height / Math.max(1, targetRect.height)

      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' })
      gsap.fromTo(
        media,
        { x: dx, y: dy, scaleX: sx, scaleY: sy },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.52, ease: 'power3.out' },
      )
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [closeViewer, viewer])

  const currentTopic = RESEARCH_TOPICS[activeIndex]
  const incomingTopic = incomingIndex !== null ? RESEARCH_TOPICS[incomingIndex] : null
  const displayTopic = RESEARCH_TOPICS[displayIndex]
  const highlightedIndex = incomingIndex ?? activeIndex

  return (
    <section
      id="research"
      className="atlas-section"
      data-research-section
      aria-labelledby="research-atlas-heading"
    >
      {/* Off-white Atlas canvas revealed in Phase 6 as micrograph contracts to center */}
      <div className="atlas-bg" data-atlas-bg aria-hidden="true" />

      {/* Continuous Laboratory Portal Bridge (Phases 2–5: Fullscreen + Microscope Zoom) */}
      <div className="atlas-lab-portal" data-lab-portal aria-hidden="true">
        <div className="atlas-lab-portal__clip" data-lab-portal-clip>
          <div className="atlas-lab-portal__zoom" data-lab-portal-zoom>
            <img
              src={LAB_PHOTO.src}
              width={LAB_PHOTO.width}
              height={LAB_PHOTO.height}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
              style={{ objectPosition: LAB_PHOTO.objectPosition }}
              className="atlas-lab-portal__image"
            />
          </div>
          <div className="atlas-lab-portal__luminance" data-lab-portal-luminance />
        </div>
      </div>

      {/* SINGLE CONTINUOUS SCIENTIFIC MICROGRAPH LAYER:
          Phase 5: circular aperture opens fullscreen
          Phase 6: contracts seamlessly into the measured center column rectangle */}
      <div className="atlas-aperture" data-research-aperture>
        <div className="atlas-media-clip" data-atlas-media-clip>
          <div className="atlas-media-scale" data-research-bg-scale>
            <div ref={outgoingSlideRef} className="atlas-slide atlas-slide--active">
              <img
                src={currentTopic.image}
                alt={currentTopic.imageAlt}
                loading="eager"
                decoding="async"
                draggable={false}
                style={{ objectPosition: currentTopic.objectPosition }}
                className="atlas-slide__image"
              />
            </div>

            {incomingTopic && (
              <div ref={incomingSlideRef} className="atlas-slide atlas-slide--incoming">
                <img
                  src={incomingTopic.image}
                  alt={incomingTopic.imageAlt}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  style={{ objectPosition: incomingTopic.objectPosition }}
                  className="atlas-slide__image"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3-Column Asymmetric Research Atlas Grid */}
      <div className="atlas-grid">
        {/* COLUMN 1: Interactive Research Index */}
        <div className="atlas-col-index">
          <div ref={headingContainerRef} className="atlas-heading-wrap">
            <span ref={headingMeasureRef} className="atlas-heading__ruler" aria-hidden="true">
              {HEADING_TEXT}
            </span>

            <div ref={headingMaskRef} className="atlas-heading__mask">
              <h2 id="research-atlas-heading" className="atlas-heading" data-atlas-heading>
                <span className="sr-only">{HEADING_TEXT}</span>
                <span className="atlas-heading__visual" aria-hidden="true">
                  {HEADING_CHARS.map((char, idx) => (
                    <span key={`${char}-${idx}`} className="atlas-heading__char" data-atlas-char>
                      {char}
                    </span>
                  ))}
                </span>
              </h2>
            </div>
          </div>

          <nav
            className="atlas-index-nav"
            aria-label="Research domains"
            onPointerLeave={handleIndexLeave}
          >
            <ul className="atlas-index-list">
              {RESEARCH_TOPICS.map((topic, idx) => {
                const isActive = idx === highlightedIndex
                return (
                  <li key={topic.id} className="atlas-index-item" data-atlas-topic-row>
                    <button
                      type="button"
                      className={cn('atlas-topic-btn', isActive && 'atlas-topic-btn--active')}
                      aria-current={idx === committedIndex ? 'true' : undefined}
                      onMouseEnter={() => handleTopicHover(idx)}
                      onFocus={() => handleTopicHover(idx)}
                      onClick={() => handleTopicCommit(idx)}
                    >
                      <span className="atlas-topic-btn__label" data-text={topic.title}>
                        {topic.title}
                      </span>
                      <span
                        className={cn(
                          'atlas-topic-btn__arrow',
                          isActive && 'atlas-topic-btn__arrow--visible',
                        )}
                        data-atlas-active-arrow={isActive ? 'true' : undefined}
                      >
                        <ArrowIcon className="atlas-arrow-svg" />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        {/* COLUMN 2: Center Scientific Image Anchor + Caption + Counter */}
        <div className="atlas-col-media">
          <div
            ref={mediaAnchorRef}
            className="atlas-media-anchor"
            data-atlas-media-anchor
          >
            {/* Mobile renders inline image directly inside anchor; desktop uses the shared continuous micrograph layer */}
            <img
              src={displayTopic.image}
              alt={displayTopic.imageAlt}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: displayTopic.objectPosition }}
              className="atlas-mobile-image"
            />
            <button
              type="button"
              className="atlas-media-expand-btn"
              aria-label={`Inspect ${displayTopic.title} photograph fullscreen`}
              onClick={(event) => openViewer(event.currentTarget)}
            />
          </div>

          <div className="atlas-media-meta" data-atlas-media-meta>
            <div className="atlas-caption-mask">
              <span ref={captionTextRef} className="atlas-caption-text">
                {displayTopic.imageCaption}
              </span>
            </div>

            <div
              className="atlas-counter"
              aria-label={`Topic ${formatNum(displayIndex)} of ${TOTAL_STR}`}
            >
              <span className="atlas-counter__mask">
                <span ref={counterNumRef} className="atlas-counter__num">
                  {formatNum(displayIndex)}
                </span>
              </span>
              <span className="atlas-counter__sep" aria-hidden="true">
                /
              </span>
              <span className="atlas-counter__total">{TOTAL_STR}</span>
            </div>
          </div>
        </div>

        {/* COLUMN 3: Research Details */}
        <div ref={detailsContainerRef} className="atlas-col-details" data-atlas-details>
          <div className="atlas-detail-block atlas-detail-block--title" data-atlas-detail-block>
            <div className="atlas-mask">
              <h3 className="atlas-detail-title" data-detail-mask-inner>
                {displayTopic.title}
              </h3>
            </div>
          </div>

          <div className="atlas-detail-block atlas-detail-block--question" data-atlas-detail-block>
            <div className="atlas-mask">
              <p className="atlas-detail-question" data-detail-mask-inner>
                {displayTopic.question}
              </p>
            </div>
          </div>

          <div className="atlas-detail-block atlas-detail-block--section" data-atlas-detail-block>
            <h4 className="atlas-detail-heading">Method</h4>
            <div className="atlas-mask">
              <p className="atlas-detail-body" data-detail-mask-inner>
                {displayTopic.method}
              </p>
            </div>
          </div>

          <div className="atlas-detail-block atlas-detail-block--section" data-atlas-detail-block>
            <h4 className="atlas-detail-heading">Application</h4>
            <div className="atlas-mask">
              <p className="atlas-detail-body" data-detail-mask-inner>
                {displayTopic.application}
              </p>
            </div>
          </div>

          <div className="atlas-detail-block atlas-detail-block--link" data-atlas-detail-block>
            <a
              href={`#publications?domain=${displayTopic.slug}`}
              data-research-slug={displayTopic.slug}
              className="editorial-link editorial-link--arrow atlas-pub-link"
              onClick={(event) => {
                event.preventDefault()
                onOpenRelatedPublications?.(displayTopic.slug)
              }}
            >
              <span className="editorial-link__label">Related publications</span>
              <ArrowIcon className="editorial-link__arrow" />
            </a>
          </div>
        </div>
      </div>

      {/* Expanded Fullscreen Scientific Viewer */}
      {viewer.isOpen && (
        <div
          ref={viewerBackdropRef}
          className="atlas-viewer"
          role="dialog"
          aria-modal="true"
          aria-label={displayTopic.imageCaption}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeViewer()
          }}
        >
          <button
            ref={viewerCloseBtnRef}
            type="button"
            className="atlas-viewer__close"
            onClick={closeViewer}
            aria-label="Close fullscreen photograph viewer"
          >
            Close
          </button>

          <figure className="atlas-viewer__figure">
            <div ref={viewerMediaRef} className="atlas-viewer__media">
              <img
                src={displayTopic.image}
                alt={displayTopic.imageAlt}
                style={{ objectPosition: displayTopic.objectPosition }}
                className="atlas-viewer__image"
              />
            </div>
            <figcaption className="atlas-viewer__caption">
              <span>{displayTopic.imageCaption}</span>
              <span className="atlas-viewer__topic">{displayTopic.title}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}
