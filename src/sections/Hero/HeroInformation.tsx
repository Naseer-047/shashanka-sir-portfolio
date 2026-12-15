import type { RefObject } from 'react'
import { HERO_QUICK_LINKS } from '../../data/navigation'
import { PROFESSOR } from '../../data/professor'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { TextLink } from '../../components/common/TextLink'

interface HeroInformationProps {
  infoRef: RefObject<HTMLDivElement | null>
  linksRef: RefObject<HTMLDivElement | null>
  onNavigate?: (href: string) => void
}

export function HeroInformation({ infoRef, linksRef, onNavigate }: HeroInformationProps) {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const institutionText = isMobile
    ? PROFESSOR.institution.replace(/\.$/, '')
    : PROFESSOR.institution

  return (
    <div className="hero-meta-layer">
      {/* Mobile-only subtle dark photographic scrim over lower blazer for white text readability */}
      <div className="hero-mobile-scrim" aria-hidden="true" />

      <div className="hero-info-block" data-hero-information>
        <div className="hero-info__scroll-wrapper" data-scroll-layer="information">
          <div ref={infoRef} className="hero-info__entrance-wrapper">
            <span className="hero-line-mask">
              <p className="hero-info__designation" data-hero-info-line>
                {PROFESSOR.designation}
              </p>
            </span>
            <span className="hero-line-mask">
              <p className="hero-info__institution" data-hero-info-line>
                {institutionText}
              </p>
            </span>
          </div>
        </div>
      </div>

      <div className="hero-links-block" data-hero-links>
        <div className="hero-links__scroll-wrapper" data-scroll-layer="links">
          <div ref={linksRef} className="hero-links__entrance-wrapper">
            <nav aria-label="Featured academic sections" className="hero-links__nav">
              {HERO_QUICK_LINKS.map((item) => (
                <span key={item.id} className="hero-line-mask hero-line-mask--link">
                  <span className="hero-link-reveal" data-hero-link-item>
                    <TextLink
                      label={isMobile && item.id === 'explore-research' ? 'Research' : item.label}
                      href={item.href}
                      available={item.available}
                      showArrow
                      className="hero-links__item"
                      onNavigate={onNavigate}
                    />
                  </span>
                </span>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </div>
  )
}
