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
            <span className="hero-line-mask">
              <p className="hero-info__designation" data-hero-info-line>
                {PROFESSOR.designation}
              </p>
            </span>
            <span className="hero-line-mask">
              <p className="hero-info__institution" data-hero-info-line>
                {PROFESSOR.institution}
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
                      label={item.label}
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

            <button
              type="button"
              className="hero-mobile-down-btn"
              data-hero-down-arrow
              aria-label="Scroll to About section"
              onClick={() => onNavigate?.('#about')}
            >
              <svg
                className="hero-mobile-down-svg"
                viewBox="0 0 22 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <line
                  x1="11"
                  y1="2"
                  x2="11"
                  y2="26"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                />
                <polyline
                  points="4,19 11,26 18,19"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
