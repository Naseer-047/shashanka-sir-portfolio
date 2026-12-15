import { assetUrl } from '../utils/assetUrl'

export const PROFESSOR = {
  fullName: 'Dr. Shashanka Rajendrachari',
  formalTitle: 'Prof. Dr. Shashanka Rajendrachari',
  firstNameDisplay: 'SHASHANKA',
  surnameDisplay: 'RAJENDRACHARI',
  designation: 'Professor of Chemistry',
  institution: 'Global Academy of Technology, Bengaluru.',
  email: 'r.shashanka@gat.ac.in',
  portrait: {
    src: assetUrl('/images/portraits/shashanka-hero.webp'),
    srcSet: `${assetUrl('/images/portraits/shashanka-hero-380.webp')} 380w, ${assetUrl('/images/portraits/shashanka-hero-536.webp')} 536w, ${assetUrl('/images/portraits/shashanka-hero.webp')} 1072w`,
    sizes: '(max-width: 767px) 84vw, (max-width: 1024px) 62vw, 52vw',
    width: 1072,
    height: 908,
    alt: 'Black-and-white portrait of Prof. Dr. Shashanka Rajendrachari, Professor of Chemistry at Global Academy of Technology, Bengaluru',
  },
} as const
