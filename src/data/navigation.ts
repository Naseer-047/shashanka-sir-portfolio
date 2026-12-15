import { PROFESSOR } from './professor'

export interface NavItem {
  id: 'about' | 'research' | 'publications' | 'books'
  label: string
  href: string
  available: boolean
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', label: 'About', href: '#about', available: true },
  { id: 'research', label: 'Research', href: '#research', available: true },
  { id: 'publications', label: 'Publications', href: '#publications', available: true },
  { id: 'books', label: 'Books', href: '#books', available: true },
] as const

export const CONTACT_NAV_ITEM = {
  label: 'Contact',
  href: '#contact',
  ariaLabel: `Jump to Contact section for ${PROFESSOR.fullName}`,
} as const

export const HERO_QUICK_LINKS = [
  {
    id: 'explore-research',
    label: 'Explore research',
    href: '#research',
    available: true,
  },
  {
    id: 'publications',
    label: 'Publications',
    href: '#publications',
    available: true,
  },
] as const
