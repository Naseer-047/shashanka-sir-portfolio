import type { RefObject } from 'react'
import { PROFESSOR } from '../../data/professor'

interface HeroPortraitProps {
  parallaxRef: RefObject<HTMLDivElement | null>
  entranceRef: RefObject<HTMLDivElement | null>
}

export function HeroPortrait({ parallaxRef, entranceRef }: HeroPortraitProps) {
  const { portrait } = PROFESSOR

  return (
    <div className="hero-portrait-layer" data-hero-portrait>
      <div className="hero-portrait__scroll-wrapper" data-scroll-layer="portrait">
        <div ref={parallaxRef} className="hero-portrait__parallax-wrapper">
          <div ref={entranceRef} className="hero-portrait__entrance-wrapper">
            <img
              src={portrait.src}
              srcSet={portrait.srcSet}
              sizes={portrait.sizes}
              width={portrait.width}
              height={portrait.height}
              alt={portrait.alt}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className="hero-portrait__image"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
