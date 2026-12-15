import { useEffect, useRef } from 'react'
import { gsap } from '../../animations/gsap'
import { CONTACT_NAV_ITEM, PRIMARY_NAV_ITEMS } from '../../data/navigation'
import { TextLink } from '../common/TextLink'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
  onNavigate?: (href: string) => void
}

export function MobileMenu({ isOpen, onClose, onNavigate }: MobileMenuProps) {
  const drawerRef = useRef<HTMLDivElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer) return

    const items = Array.from(drawer.querySelectorAll<HTMLElement>('[data-mobile-menu-item]'))
    const header = drawer.querySelector<HTMLElement>('[data-mobile-menu-header]')

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      gsap.set(drawer, {
        clipPath: 'inset(0% 0% 100% 0%)',
        autoAlpha: 0,
        pointerEvents: 'none',
      })
      gsap.set(items, { yPercent: 110, opacity: 0 })
      if (header) gsap.set(header, { opacity: 0, y: -10 })
      return
    }

    gsap.killTweensOf([drawer, header, ...items])

    if (isOpen) {
      const tl = gsap.timeline()
      tl.set(drawer, { pointerEvents: 'auto', autoAlpha: 1 })
        .fromTo(
          drawer,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.48, ease: 'power4.inOut' },
          0,
        )
      if (header) {
        tl.to(header, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.16)
      }
      tl.fromTo(
        items,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.048,
          ease: 'power3.out',
        },
        0.18,
      )
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(drawer, { autoAlpha: 0, pointerEvents: 'none' })
        },
      })
      tl.to(
        items,
        {
          yPercent: -90,
          opacity: 0,
          duration: 0.24,
          stagger: 0.02,
          ease: 'power2.in',
        },
        0,
      )
      if (header) {
        tl.to(header, { opacity: 0, y: -8, duration: 0.2, ease: 'power2.in' }, 0)
      }
      tl.to(
        drawer,
        { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.36, ease: 'power3.inOut' },
        0.08,
      )
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 220)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, onClose])

  return (
    <div
      ref={drawerRef}
      id="mobile-navigation-drawer"
      className="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      inert={!isOpen}
      aria-label="Mobile navigation"
    >
      <div className="mobile-menu__header" data-mobile-menu-header>
        <span className="mobile-menu__title">Navigation</span>
        <button
          ref={closeButtonRef}
          type="button"
          className="mobile-menu__close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          Close
        </button>
      </div>

      <nav className="mobile-menu__nav" aria-label="Primary mobile">
        <ul className="mobile-menu__list">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <li key={item.id} className="mobile-menu__item-mask">
              <div className="mobile-menu__item-inner" data-mobile-menu-item>
                <TextLink
                  label={item.label}
                  href={item.href}
                  available={item.available}
                  dataNavItem={item.id}
                  showUnderline
                  className="mobile-menu__link"
                  onNavigate={(href) => {
                    onClose()
                    onNavigate?.(href)
                  }}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="mobile-menu__contact">
          <div className="mobile-menu__item-mask">
            <div className="mobile-menu__item-inner" data-mobile-menu-item>
              <TextLink
                label={CONTACT_NAV_ITEM.label}
                href={CONTACT_NAV_ITEM.href}
                ariaLabel={CONTACT_NAV_ITEM.ariaLabel}
                dataNavItem="contact"
                showArrow
                className="mobile-menu__contact-link"
                onNavigate={(href) => {
                  onClose()
                  onNavigate?.(href)
                }}
              />
            </div>
          </div>
        </div>
      </nav>
    </div>
  )
}
