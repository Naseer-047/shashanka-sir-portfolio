import { forwardRef, useState } from 'react'
import { CONTACT_NAV_ITEM, PRIMARY_NAV_ITEMS } from '../../data/navigation'
import { Logo } from '../common/Logo'
import { TextLink } from '../common/TextLink'
import { MobileMenu } from './MobileMenu'

interface NavbarProps {
  onNavigate?: (href: string) => void
}

export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar({ onNavigate }, ref) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <header ref={ref} className="site-navbar" data-navbar>
        <div className="site-navbar__inner">
          <div className="site-navbar__left">
            <span className="nav-reveal-mask">
              <span className="nav-reveal-item" data-nav-reveal>
                <Logo onClick={() => onNavigate?.('#top')} />
              </span>
            </span>
          </div>

          <nav className="site-navbar__center" aria-label="Primary">
            <ul className="site-navbar__list">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.id} className="site-navbar__item">
                  <span className="nav-reveal-mask">
                    <span className="nav-reveal-item" data-nav-reveal>
                      <TextLink
                        label={item.label}
                        href={item.href}
                        available={item.available}
                        dataNavItem={item.id}
                        showUnderline
                        className="site-navbar__link"
                        onNavigate={onNavigate}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-navbar__right">
            <span className="nav-reveal-mask">
              <span className="nav-reveal-item" data-nav-reveal>
                <TextLink
                  label={CONTACT_NAV_ITEM.label}
                  href={CONTACT_NAV_ITEM.href}
                  ariaLabel={CONTACT_NAV_ITEM.ariaLabel}
                  dataNavItem="contact"
                  showUnderline
                  showArrow
                  className="site-navbar__contact"
                  onNavigate={onNavigate}
                />
              </span>
            </span>

            <span className="nav-reveal-mask nav-reveal-mask--hamburger">
              <span className="nav-reveal-item" data-nav-reveal>
                <button
                  type="button"
                  className="site-navbar__menu-toggle"
                  data-open={mobileMenuOpen ? 'true' : 'false'}
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-navigation-drawer"
                  aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                >
                  <span className="site-navbar__menu-line site-navbar__menu-line--top" />
                  <span className="site-navbar__menu-line site-navbar__menu-line--bottom" />
                </button>
              </span>
            </span>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={onNavigate}
      />
    </>
  )
})
