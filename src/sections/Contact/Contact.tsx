import { useEffect, useRef } from 'react'
import { ArrowIcon } from '../../components/common/ArrowIcon'
import { CONTACT_DATA } from '../../data/contactData'
import './Contact.css'
import './ContactMobile.css'

const HEADING_CHARS = Array.from(CONTACT_DATA.heading)
const CURRENT_YEAR = new Date().getFullYear()

interface ContactProps {
  onBackToTop: () => void
}

export function Contact({ onBackToTop }: ContactProps) {
  const headingContainerRef = useRef<HTMLDivElement | null>(null)
  const headingMeasureRef = useRef<HTMLSpanElement | null>(null)
  const headingMaskRef = useRef<HTMLDivElement | null>(null)

  // Fit CONTACT condensed display heading to ~92.5vw on desktop & ~92vw on mobile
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
      let targetWidth: number
      if (vw < 768) {
        const horizPad = vw <= 360 ? 36 : 44
        targetWidth = Math.min(vw - horizPad, vw * 0.89)
      } else {
        targetWidth = vw * 0.928
      }
      const fontSize = (targetWidth / measuredWidth) * 100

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
    <section
      id="contact"
      className="contact-section"
      data-contact-section
      aria-labelledby="contact-section-heading"
    >
      <div className="contact-inner">
        {/* OVERSIZED CONTACT DISPLAY HEADING (Matches SHASHANKA & BOOKS) */}
        <div ref={headingContainerRef} className="contact-heading-layer">
          <span ref={headingMeasureRef} className="contact-heading__ruler" aria-hidden="true">
            {CONTACT_DATA.heading}
          </span>

          <div ref={headingMaskRef} className="contact-heading__mask">
            <h2 id="contact-section-heading" className="contact-heading" data-contact-heading>
              <span className="sr-only">{CONTACT_DATA.heading}</span>
              <span className="contact-heading__visual" aria-hidden="true">
                {HEADING_CHARS.map((char, idx) => (
                  <span key={`${char}-${idx}`} className="contact-heading__char" data-contact-char>
                    {char}
                  </span>
                ))}
              </span>
            </h2>
          </div>
        </div>

        {/* CONTACT INFORMATION ROW */}
        <div className="contact-info-row">
          {/* Left: Email Dr. Shashanka + Department & Institution */}
          <div className="contact-left">
            <div className="contact-mask">
              <a
                href={CONTACT_DATA.emailHref}
                className="contact-email-link"
                data-contact-email
              >
                <span className="contact-email-text">
                  <span>{CONTACT_DATA.emailLabel}</span>
                  <span className="contact-email-underline" data-contact-email-underline />
                </span>
                <span className="contact-arrow-wrap" data-contact-arrow>
                  <ArrowIcon className="contact-email-arrow" />
                </span>
              </a>
            </div>

            <address className="contact-address">
              <div className="contact-mask">
                <span className="contact-address-line" data-contact-address-line>
                  {CONTACT_DATA.department}
                </span>
              </div>
              <div className="contact-mask">
                <span className="contact-address-line" data-contact-address-line>
                  {CONTACT_DATA.institution}
                </span>
              </div>
            </address>
          </div>

          {/* Right: 2×2 Academic Profile Links */}
          <nav className="contact-links-grid" aria-label="Academic profiles">
            {CONTACT_DATA.academicLinks.map((profile) =>
              profile.url ? (
                <div key={profile.id} className="contact-mask" data-contact-profile-item>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-profile-link"
                  >
                    <span className="contact-profile-label">{profile.label}</span>
                    <span className="contact-arrow-wrap" data-contact-arrow>
                      <ArrowIcon className="contact-profile-arrow" />
                    </span>
                  </a>
                </div>
              ) : (
                <div key={profile.id} className="contact-mask" data-contact-profile-item>
                  <span
                    className="contact-profile-link contact-profile-link--unlinked"
                    aria-label={`${profile.label} profile URL pending verification`}
                  >
                    <span className="contact-profile-label">{profile.label}</span>
                    <span className="contact-arrow-wrap" data-contact-arrow>
                      <ArrowIcon className="contact-profile-arrow" />
                    </span>
                  </span>
                </div>
              ),
            )}
          </nav>
        </div>

        {/* FOOTER */}
        <footer className="contact-footer" data-contact-footer>
          <div className="contact-footer-divider" data-contact-divider aria-hidden="true" />

          <div className="contact-footer-row">
            <p className="contact-copyright" data-contact-footer-item>
              © {CURRENT_YEAR} {CONTACT_DATA.copyrightName}
            </p>

            <p className="contact-credit" data-contact-footer-item>
              <span>{CONTACT_DATA.developerPrefix} </span>
              <a
                href={CONTACT_DATA.developerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-credit-link"
              >
                <span className="contact-credit-name">{CONTACT_DATA.developerName}</span>
                <ArrowIcon className="contact-credit-arrow" />
              </a>
            </p>

            <div className="contact-top-wrap" data-contact-footer-item>
              <button
                type="button"
                className="contact-top-btn"
                onClick={onBackToTop}
                aria-label="Back to top"
              >
                <span>Back to top</span>
                <ArrowIcon direction="up" className="contact-top-arrow" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}
