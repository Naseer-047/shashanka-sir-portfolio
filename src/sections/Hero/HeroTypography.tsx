import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react'
import { PROFESSOR } from '../../data/professor'

interface HeroTypographyProps {
  parallaxRef: RefObject<HTMLDivElement | null>
  charsRef: MutableRefObject<HTMLSpanElement[]>
  onReady: () => void
}

const CHARACTERS = Array.from(PROFESSOR.firstNameDisplay)
const SURNAME_CHARACTERS = Array.from(PROFESSOR.surnameDisplay)

export function HeroTypography({ parallaxRef, charsRef, onReady }: HeroTypographyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLSpanElement | null>(null)
  const surnameMeasureRef = useRef<HTMLSpanElement | null>(null)
  const [fontSizePx, setFontSizePx] = useState<number | null>(null)
  const [mobileSurnameFontSizePx, setMobileSurnameFontSizePx] = useState<number | null>(null)
  const readyNotifiedRef = useRef(false)

  useEffect(() => {
    let isCancelled = false
    let rafId = 0

    const computeSize = () => {
      const container = containerRef.current
      const measure = measureRef.current
      if (!container || !measure) return

      const containerWidth = container.clientWidth
      if (containerWidth <= 0) return

      // Measure natural width at 100px reference size without layout thrashing
      const measuredWidth = measure.getBoundingClientRect().width
      if (measuredWidth <= 0) return

      const viewportWidth = window.innerWidth
      const targetRatio = viewportWidth < 768 ? 0.935 : viewportWidth <= 1024 ? 0.928 : 0.935
      const targetWidth = containerWidth * targetRatio
      const computed = (targetWidth / measuredWidth) * 100

      let computedMobileSurname: number | null = null
      if (viewportWidth < 768 && surnameMeasureRef.current) {
        const surnameMeasuredWidth = surnameMeasureRef.current.getBoundingClientRect().width
        if (surnameMeasuredWidth > 0) {
          computedMobileSurname = (targetWidth / surnameMeasuredWidth) * 100
        }
      }

      if (!isCancelled) {
        setFontSizePx(computed)
        setMobileSurnameFontSizePx(computedMobileSurname)
        if (!readyNotifiedRef.current) {
          readyNotifiedRef.current = true
          onReady()
        }
      }
    }

    const scheduleCompute = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(computeSize)
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve()

    fontsReady.then(() => {
      if (!isCancelled) {
        computeSize()
      }
    })

    const observer = new ResizeObserver(scheduleCompute)
    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => {
      isCancelled = true
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [onReady])

  const setCharRef = (index: number) => (el: HTMLSpanElement | null) => {
    if (el) {
      charsRef.current[index] = el
    }
  }

  return (
    <div ref={containerRef} className="hero-heading-layer" data-hero-heading aria-hidden="true">
      {/* Off-flow rulers at 100px for accurate glyph-width fitting */}
      <span ref={measureRef} className="hero-heading__ruler">
        {PROFESSOR.firstNameDisplay}
      </span>
      <span ref={surnameMeasureRef} className="hero-heading__ruler">
        {PROFESSOR.surnameDisplay}
      </span>

      <div className="hero-heading__scroll-wrapper" data-scroll-layer="heading">
        <div ref={parallaxRef} className="hero-heading__parallax-wrapper">
          <div className="hero-heading__stack">
            <div
              className="hero-heading__mask"
              style={
                fontSizePx !== null
                  ? { fontSize: `${fontSizePx}px`, visibility: 'visible' }
                  : { visibility: 'hidden' }
              }
            >
              <div className="hero-heading__text" data-hero-first-line>
                {CHARACTERS.map((char, index) => (
                  <span
                    key={`${char}-${index}`}
                    ref={setCharRef(index)}
                    className="hero-heading__char"
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>

            {/* Mobile-only horizontal condensed RAJENDRACHARI matching SHASHANKA width */}
            <div
              className="hero-mobile-surname__mask"
              data-hero-mobile-surname-wrap
              style={
                mobileSurnameFontSizePx !== null
                  ? { fontSize: `${mobileSurnameFontSizePx}px`, visibility: 'visible' }
                  : { visibility: 'hidden' }
              }
            >
              <div className="hero-mobile-surname__text">
                {SURNAME_CHARACTERS.map((char, index) => (
                  <span
                    key={`m-${char}-${index}`}
                    className="hero-mobile-surname__char"
                    data-mobile-surname-char
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
