import type { MouseEvent } from 'react'
import { cn } from '../../utils/cn'
import { ArrowIcon } from './ArrowIcon'

interface TextLinkProps {
  id?: string
  label: string
  href: string
  available?: boolean
  showArrow?: boolean
  arrowDirection?: 'up-right' | 'down'
  showUnderline?: boolean
  ariaLabel?: string
  className?: string
  dataNavItem?: string
  onNavigate?: (href: string) => void
}

export function TextLink({
  id,
  label,
  href,
  available = true,
  showArrow = false,
  arrowDirection = 'up-right',
  showUnderline = false,
  ariaLabel,
  className,
  dataNavItem,
  onNavigate,
}: TextLinkProps) {
  const isInternalHash = href.startsWith('#')

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isInternalHash) {
      event.preventDefault()
      if (available) {
        onNavigate?.(href)
      }
      return
    }
    onNavigate?.(href)
  }

  return (
    <a
      id={id}
      href={href}
      aria-label={ariaLabel}
      data-nav-item={dataNavItem}
      onClick={handleClick}
      className={cn(
        'editorial-link',
        showUnderline && 'editorial-link--underline',
        showArrow &&
          (arrowDirection === 'down' ? 'editorial-link--arrow-down' : 'editorial-link--arrow'),
        className,
      )}
    >
      <span className="editorial-link__label">{label}</span>
      {showArrow && <ArrowIcon direction={arrowDirection} className="editorial-link__arrow" />}
    </a>
  )
}
