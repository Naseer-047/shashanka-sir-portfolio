import type { RefObject } from 'react'
import { HERO_QUICK_LINKS } from '../../data/navigation'
import { PROFESSOR } from '../../data/professor'
import { TextLink } from '../../components/common/TextLink'

interface HeroInformationProps {
  infoRef: RefObject<HTMLDivElement | null>
  linksRef: RefObject<HTMLDivElement | null>
  onNavigate?: (href: string) => void
}

export function HeroInformation({ infoRef, linksRef, onNavigate }: HeroInformationProps) {
  return (
    <div className="hero-meta-layer">
      <div className="hero-info-block" data-hero-information>
        <div className="hero-info__scroll-wrapper" data-scroll-layer="information">
          <div ref={infoRef} className="hero-info__entrance-wrapper">
            <p className="hero-info__designation">{PROFESSOR.designation}</p>
            <p className="hero-info__institution">{PROFESSOR.institution}</p>
          </div>
        </div>
      </div>

      <div className="hero-links-block" data-hero-links>
        <div className="hero-links__scroll-wrapper" data-scroll-layer="links">
          <div ref={linksRef} className="hero-links__entrance-wrapper">
            <nav aria-label="Featured academic sections" className="hero-links__nav">
              {HERO_QUICK_LINKS.map((item) => (
                <TextLink
                  key={item.id}
                  label={item.label}
                  href={item.href}
                  available={item.available}
                  showArrow
                  className="hero-links__item"
                  onNavigate={onNavigate}
                />
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}
