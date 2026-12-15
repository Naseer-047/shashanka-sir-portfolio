import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import { PROFESSOR } from '../../data/professor'
import { HeroInformation } from './HeroInformation'
import { HeroPortrait } from './HeroPortrait'
import { HeroTypography } from './HeroTypography'
import { useHeroAnimation } from './useHeroAnimation'
import { useHeroParallax } from './useHeroParallax'
import './Hero.css'
import './HeroMobile.css'

interface HeroProps {
  navRef: RefObject<HTMLElement | null>
  parallaxEnabledRef: RefObject<boolean>
  onNavigate?: (href: string) => void
}

export function Hero({ navRef, parallaxEnabledRef, onNavigate }: HeroProps) {
  const rootRef = useRef<HTMLElement | null>(null)

  const headingCharsRef = useRef<HTMLSpanElement[]>([])
  const headingParallaxRef = useRef<HTMLDivElement | null>(null)

  const portraitParallaxRef = useRef<HTMLDivElement | null>(null)
  const portraitEntranceRef = useRef<HTMLDivElement | null>(null)

  const surnameParallaxRef = useRef<HTMLDivElement | null>(null)
  const surnameEntranceRef = useRef<HTMLDivElement | null>(null)

  const infoEntranceRef = useRef<HTMLDivElement | null>(null)
  const linksEntranceRef = useRef<HTMLDivElement | null>(null)

  const [isTypographyReady, setIsTypographyReady] = useState(false)

  const handleTypographyReady = useCallback(() => {
    setIsTypographyReady(true)
  }, [])

  const animationRefs = useMemo(
    () => ({
      rootRef,
      navRef,
      headingCharsRef,
      portraitRef: portraitEntranceRef,
      surnameRef: surnameEntranceRef,
      infoRef: infoEntranceRef,
      linksRef: linksEntranceRef,
    }),
    [navRef],
  )

  const parallaxRefs = useMemo(
    () => ({
      rootRef,
      headingParallaxRef,
      portraitParallaxRef,
      surnameParallaxRef,
      enabledRef: parallaxEnabledRef,
    }),
    [parallaxEnabledRef],
  )

  useHeroAnimation(animationRefs, isTypographyReady)
  useHeroParallax(parallaxRefs)

  return (
    <section
      ref={rootRef}
      className="hero-section"
      data-hero-root
      aria-labelledby="hero-primary-heading"
    >
      {/* Single semantic H1 with complete verified name for accessibility & SEO */}
      <h1 id="hero-primary-heading" className="sr-only">
        {PROFESSOR.fullName}
      </h1>

      {/* Layer 0: Uninterrupted warm off-white canvas */}
      <div className="hero-bg-layer" aria-hidden="true" />

      {/* Visual Stage: Layers 1, 2, 3 */}
      <div className="hero-stage">
        {/* Layer 1: Prof. Dr. + equal-size SHASHANKA / RAJENDRACHARI */}
        <HeroTypography
          parallaxRef={headingParallaxRef}
          charsRef={headingCharsRef}
          onReady={handleTypographyReady}
        />

        {/* Layer 2: Centered monochrome portrait */}
        <HeroPortrait parallaxRef={portraitParallaxRef} entranceRef={portraitEntranceRef} />

        {/* Layer 3 (Desktop >= 1024px only): Foreground white RAJENDRACHARI over blazer */}
        <div className="hero-surname-layer" data-hero-surname aria-hidden="true">
          <div className="hero-surname__scroll-wrapper" data-scroll-layer="surname">
            <div ref={surnameParallaxRef} className="hero-surname__parallax-wrapper">
              <div ref={surnameEntranceRef} className="hero-surname__entrance-wrapper">
                <span className="hero-surname__mask">
                  <span className="hero-surname__text">
                    {Array.from(PROFESSOR.surnameDisplay).map((ch, idx) => (
                      <span key={`${ch}-${idx}`} className="hero-surname__char" data-surname-char>
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 4: Bottom-left designation & bottom-right links */}
      <HeroInformation
        infoRef={infoEntranceRef}
        linksRef={linksEntranceRef}
        onNavigate={onNavigate}
      />
    </section>
  )
}
