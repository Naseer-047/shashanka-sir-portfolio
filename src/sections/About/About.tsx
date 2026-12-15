import type { RefObject } from 'react'
import { AboutContent } from './AboutContent'
import { PortraitArchive } from './PortraitArchive'
import './About.css'

interface AboutProps {
  settleFlagRef: RefObject<boolean>
}

export function About({ settleFlagRef }: AboutProps) {
  return (
    <section
      id="about"
      className="about-section"
      data-about-section
      aria-labelledby="about-section-heading"
    >
      <PortraitArchive settleFlagRef={settleFlagRef} />
      <AboutContent />
    </section>
  )
}
