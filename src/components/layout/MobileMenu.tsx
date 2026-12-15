import { useEffect, useRef } from 'react'
import { CONTACT_NAV_ITEM, PRIMARY_NAV_ITEMS } from '../../data/navigation'
import { TextLink } from '../common/TextLink'

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
  onNavigate?: (href: string) => void
}

export function MobileMenu({ isOpen, onClose, onNavigate }: MobileMenuProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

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
    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      id="mobile-navigation-drawer"
      className="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div className="mobile-menu__header">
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
            <li key={item.id}>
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
            </li>
          ))}
        </ul>

        <div className="mobile-menu__contact">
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
      </nav>
    </div>
  )
}
