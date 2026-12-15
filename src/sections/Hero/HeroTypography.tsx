import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react'
import { PROFESSOR } from '../../data/professor'

interface HeroTypographyProps {
  parallaxRef: RefObject<HTMLDivElement | null>
  charsRef: MutableRefObject<HTMLSpanElement[]>
  onReady: () => void
}

const FIRST_NAME_CHARS = Array.from(PROFESSOR.firstNameDisplay)
const SURNAME_CHARS = Array.from(PROFESSOR.surnameDisplay)

export function HeroTypography({ parallaxRef, charsRef, onReady }: HeroTypographyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const firstNameMeasureRef = useRef<HTMLSpanElement | null>(null)
  const surnameMeasureRef = useRef<HTMLSpanElement | null>(null)
  const [sharedFontSizePx, setSharedFontSizePx] = useState<number | null>(null)
  const readyNotifiedRef = useRef(false)

  useEffect(() => {
    let isCancelled = false
    let rafId = 0

    const computeSize = () => {
      const container = containerRef.current
      const firstMeasure = firstNameMeasureRef.current
      const surnameMeasure = surnameMeasureRef.current
      if (!container || !firstMeasure || !surnameMeasure) return

      const containerWidth = container.clientWidth
      if (containerWidth <= 0) return

      const vw = window.innerWidth
      const vh = window.innerHeight

      let computed: number
      if (vw >= 1024) {
        // Desktop (>= 1024px): fit single-line SHASHANKA to ~94% viewport width
        const firstMeasuredWidth = firstMeasure.getBoundingClientRect().width
        if (firstMeasuredWidth <= 0) return
        const targetWidth = containerWidth * 0.94
        const widthBased = (targetWidth / firstMeasuredWidth) * 100
        computed = Math.min(widthBased, vh * 0.56)
      } else {
        // Mobile & Tablet (< 1024px): preserve exact approved equal-size SHASHANKA + RAJENDRACHARI
        const measuredWidth = surnameMeasure.getBoundingClientRect().width
        if (measuredWidth <= 0) return
        const targetRatio = vw < 768 ? 0.925 : 0.915
        const targetWidth = containerWidth * targetRatio
        const widthBased = (targetWidth / measuredWidth) * 100
        computed = vw >= 768 ? Math.min(widthBased, vh * 0.255) : Math.min(widthBased, vh * 0.145)
      }

      if (!isCancelled) {
        setSharedFontSizePx(computed)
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

  const lineStyle =
    sharedFontSizePx !== null
      ? { fontSize: `${sharedFontSizePx}px`, visibility: 'visible' as const }
      : { visibility: 'hidden' as const }

  return (
    <div ref={containerRef} className="hero-heading-layer" data-hero-heading aria-hidden="true">
      {/* Off-flow rulers at 100px for accurate glyph-width fitting */}
      <span ref={firstNameMeasureRef} className="hero-heading__ruler">
        {PROFESSOR.firstNameDisplay}
      </span>
      <span ref={surnameMeasureRef} className="hero-heading__ruler">
        {PROFESSOR.surnameDisplay}
      </span>

      <div className="hero-heading__scroll-wrapper" data-scroll-layer="heading">
        <div ref={parallaxRef} className="hero-heading__parallax-wrapper">
          <div className="hero-heading__stack">
            {/* Professional Prefix: Prof. Dr. */}
            <div className="hero-prefix__mask">
              <span className="hero-prefix__text" data-hero-prefix>
                Prof. Dr.
              </span>
            </div>

            {/* Line 1: SHASHANKA (exact same computed font-size as RAJENDRACHARI) */}
            <div className="hero-heading__mask hero-heading__mask--first" style={lineStyle}>
              <div className="hero-heading__text" data-hero-first-line>
                {FIRST_NAME_CHARS.map((char, index) => (
                  <span
                    key={`f-${char}-${index}`}
                    ref={setCharRef(index)}
                    className="hero-heading__char"
                    data-hero-first-char
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>

            {/* Line 2: RAJENDRACHARI (exact same computed font-size as SHASHANKA) */}
            <div className="hero-heading__mask hero-heading__mask--second" style={lineStyle}>
              <div className="hero-heading__text" data-hero-second-line>
                {SURNAME_CHARS.map((char, index) => (
                  <span
                    key={`s-${char}-${index}`}
                    className="hero-heading__char"
                    data-hero-second-char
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
