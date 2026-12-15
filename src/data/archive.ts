import { assetUrl } from '../utils/assetUrl'

export interface ArchivePhoto {
  id: 'laboratory' | 'conference' | 'teaching' | 'award' | 'collaboration'
  caption: string
  src: string
  width: number
  height: number
  objectPosition: string
  alt: string
  /** Normalized travel stagger order (0 = starts first) */
  travelOrder: number
  /** Gentle perpendicular arc offset in px during mid-travel */
  curveOffset: { x: number; y: number }
  /** Desktop percentage box matching the 1672 x 941 approved reference */
  desktop: {
    left: string
    top: string
    width: string
    height: string
  }
  /** Mobile asymmetric grid span */
  mobileLayout: 'full' | 'left' | 'right'
}

export const ARCHIVE_PHOTOS: readonly ArchivePhoto[] = [
  {
    id: 'laboratory',
    caption: 'Research seminar',
    src: assetUrl('/images/archive/laboratory.webp'),
    width: 1024,
    height: 768,
    objectPosition: '48% 36%',
    alt: 'Prof. Dr. Shashanka Rajendrachari presenting electrochemical sensor and alloy research at a university seminar',
    travelOrder: 0,
    curveOffset: { x: -24, y: -32 },
    desktop: {
      left: '4.2%',
      top: '17.1%',
      width: '25.6%',
      height: '28.8%',
    },
    mobileLayout: 'full',
  },
  {
    id: 'conference',
    caption: 'ICAM 2025 invited speaker',
    src: assetUrl('/images/archive/conference.webp'),
    width: 1024,
    height: 768,
    objectPosition: '46% 24%',
    alt: 'Prof. Dr. Shashanka Rajendrachari receiving the Invited Speaker memento at ICAM 2025',
    travelOrder: 2,
    curveOffset: { x: -34, y: 24 },
    desktop: {
      left: '12.2%',
      top: '57.7%',
      width: '16.6%',
      height: '36%',
    },
    mobileLayout: 'left',
  },
  {
    id: 'teaching',
    caption: 'Invited lecture',
    src: assetUrl('/images/archive/teaching.webp'),
    width: 1024,
    height: 768,
    objectPosition: '36% 52%',
    alt: 'Prof. Dr. Shashanka Rajendrachari delivering an invited lecture on nanotechnology',
    travelOrder: 1,
    curveOffset: { x: 26, y: -30 },
    desktop: {
      left: '70.7%',
      top: '17.1%',
      width: '24.4%',
      height: '23.4%',
    },
    mobileLayout: 'right',
  },
  {
    id: 'award',
    caption: 'PRAISE 2024 honour',
    src: assetUrl('/images/archive/award.webp'),
    width: 1024,
    height: 768,
    objectPosition: '48% 26%',
    alt: 'Prof. Dr. Shashanka Rajendrachari receiving a recognition plaque at PRAISE 2024',
    travelOrder: 3,
    curveOffset: { x: 34, y: 16 },
    desktop: {
      left: '79.3%',
      top: '45.5%',
      width: '17.9%',
      height: '26.1%',
    },
    mobileLayout: 'left',
  },
  {
    id: 'collaboration',
    caption: 'ICCT 2026 felicitation',
    src: assetUrl('/images/archive/collaboration.webp'),
    width: 1024,
    height: 478,
    objectPosition: '46% 32%',
    alt: 'Prof. Dr. Shashanka Rajendrachari being felicitated at ICCT 2026, Davangere University',
    travelOrder: 4,
    curveOffset: { x: 18, y: 34 },
    desktop: {
      left: '55.9%',
      top: '76.2%',
      width: '25.7%',
      height: '19.3%',
    },
    mobileLayout: 'full',
  },
] as const

export const ABOUT_CONTENT = {
  heading: 'ABOUT',
  biography:
    'Dr. Shashanka Rajendrachari is a Professor of Chemistry in Bengaluru. His research spans powder metallurgy, nanomaterials and electrochemistry.',
  cvLabel: 'Download CV',
  /**
   * Set to '/documents/shashanka-rajendrachari-cv.pdf' once the professor-approved
   * public CV is placed in public/documents/. Null prevents serving a fake or broken PDF.
   */
  cvHref: null as string | null,
} as const
