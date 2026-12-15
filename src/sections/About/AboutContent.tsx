import { useEffect, useRef } from 'react'
import { ArrowIcon } from '../../components/common/ArrowIcon'
import { ABOUT_CONTENT } from '../../data/archive'

const HEADING_CHARS = Array.from(ABOUT_CONTENT.heading)

export function AboutContent() {
  const headingContainerRef = useRef<HTMLDivElement | null>(null)
  const headingMeasureRef = useRef<HTMLSpanElement | null>(null)
  const headingMaskRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let cancelled = false
    let rafId = 0

    const fitHeading = () => {
      const container = headingContainerRef.current
      const measure = headingMeasureRef.current
      const mask = headingMaskRef.current
      if (!container || !measure || !mask) return

      const measureWidth = measure.getBoundingClientRect().width
      if (measureWidth <= 0) return

      const vw = window.innerWidth
      const vh = window.innerHeight
      const targetRatio = vw < 768 ? 0.64 : vw <= 1024 ? 0.44 : 0.332
      const targetWidth = vw * targetRatio
      const widthFontSize = (targetWidth / measureWidth) * 100
      const fontSize = vw >= 960 ? Math.min(widthFontSize, vh * 0.255) : widthFontSize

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

  return (
    <div className="about-content" data-about-content>
      <div ref={headingContainerRef} className="about-heading-wrap" data-about-heading-wrap>
        <span ref={headingMeasureRef} className="about-heading__ruler" aria-hidden="true">
          {ABOUT_CONTENT.heading}
        </span>

        <div ref={headingMaskRef} className="about-heading__mask">
          <h2 id="about-section-heading" className="about-heading" data-about-heading>
            <span className="sr-only">{ABOUT_CONTENT.heading}</span>
            <span className="about-heading__visual" aria-hidden="true">
              {HEADING_CHARS.map((char, index) => (
                <span key={`${char}-${index}`} className="about-heading__char" data-about-char>
                  {char}
                </span>
              ))}
            </span>
          </h2>
        </div>
      </div>

      <p className="about-bio" data-about-bio>
        {ABOUT_CONTENT.biography}
      </p>

      <div className="about-cv-wrap" data-about-cv>
        {ABOUT_CONTENT.cvHref ? (
          <a
            href={ABOUT_CONTENT.cvHref}
            download
            className="editorial-link editorial-link--arrow-down about-cv-link"
          >
            <span className="editorial-link__label">{ABOUT_CONTENT.cvLabel}</span>
            <span className="about-cv-arrow-wrap" data-about-cv-arrow>
              <ArrowIcon direction="down" className="editorial-link__arrow" />
            </span>
          </a>
        ) : (
          <a
            href="#about"
            onClick={(event) => event.preventDefault()}
            aria-label="Download CV (approved public CV document will be linked once supplied)"
            className="editorial-link editorial-link--arrow-down about-cv-link"
          >
            <span className="editorial-link__label">{ABOUT_CONTENT.cvLabel}</span>
            <span className="about-cv-arrow-wrap" data-about-cv-arrow>
              <ArrowIcon direction="down" className="editorial-link__arrow" />
            </span>
          </a>
        )}
      </div>
    </div>
  )
}
