import { assetUrl } from '../utils/assetUrl'

export interface ResearchTopic {
  id: string
  slug: string
  title: string
  question: string
  method: string
  application: string
  image: string
  imageAlt: string
  imageCaption: string
  objectPosition: string
  relatedPublicationIds: string[]
  /** Optional verified publications destination; null until Section 04 exists */
  publicationsHref: string | null
}

/**
 * Configurable normalized coordinates of the microscope lens inside the
 * laboratory photograph (0..1 on X and Y). Automatically accounts for
 * object-fit: cover cropping during the fullscreen zoom handoff.
 */
export const MICROSCOPE_LENS_CONFIG = {
  lensX: 0.52,
  lensY: 0.34,
  zoomScale: 2.8,
} as const

export const RESEARCH_TOPICS: readonly ResearchTopic[] = [
  {
    id: '01',
    slug: 'powder-metallurgy',
    title: 'Powder Metallurgy',
    question: 'How does milling change the structure of stainless steel powders?',
    method: 'High-energy planetary milling followed by consolidation.',
    application: 'Producing nanostructured duplex and ferritic stainless steels.',
    image: assetUrl('/images/research/powder-metallurgy.webp'),
    imageAlt: 'Monochrome microscopic photograph of metal powder particles',
    imageCaption: 'Metal powder particles',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '02',
    slug: 'nanomaterials',
    title: 'Nanomaterials',
    question: 'How do nanoscale particle dimensions alter chemical reactivity and surface behaviour?',
    method: 'Controlled synthesis and microstructural characterization of metal oxide and alloy nanopowders.',
    application: 'Developing functional nanomaterials for catalysis, sensing and structural coatings.',
    image: assetUrl('/images/research/nanomaterials.webp'),
    imageAlt: 'Monochrome microscopic photograph of nanostructured particles',
    imageCaption: 'Nanostructured particle morphology',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '03',
    slug: 'high-entropy-alloys',
    title: 'High-Entropy Alloys',
    question: 'How do multi-principal element compositions stabilize single-phase solid solutions?',
    method: 'Mechanical alloying and thermal consolidation of equiatomic alloy systems.',
    application: 'Designing high-strength, thermally stable alloys for demanding structural environments.',
    image: assetUrl('/images/research/high-entropy-alloys.webp'),
    imageAlt: 'Monochrome microscopic photograph of high-entropy alloy microstructure',
    imageCaption: 'Multi-principal alloy grains',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '04',
    slug: 'electrochemical-sensors',
    title: 'Electrochemical Sensors',
    question: 'How can nanostructured electrode modifiers improve trace analyte detection?',
    method: 'Cyclic voltammetry and differential pulse voltammetry on modified carbon paste electrodes.',
    application: 'Selective electrochemical sensing of pharmaceutical and environmental analytes.',
    image: assetUrl('/images/research/electrochemical-sensors.webp'),
    imageAlt: 'Monochrome microscopic photograph of modified electrochemical sensor surface',
    imageCaption: 'Modified electrode surface',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '05',
    slug: 'corrosion-science',
    title: 'Corrosion Science',
    question: 'How do grain refinement and alloying govern corrosion resistance in aggressive media?',
    method: 'Potentiodynamic polarization and electrochemical impedance spectroscopy.',
    application: 'Extending the service life of stainless steels and protective alloy surfaces.',
    image: assetUrl('/images/research/corrosion-science.webp'),
    imageAlt: 'Monochrome microscopic photograph of alloy surface passivation structure',
    imageCaption: 'Passivated alloy surface',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '06',
    slug: 'mechanical-alloying',
    title: 'Mechanical Alloying',
    question: 'How do milling duration and ball-to-powder ratio drive crystallite refinement?',
    method: 'High-energy ball milling with X-ray diffraction and electron microscopy analysis.',
    application: 'Synthesizing homogeneous nanocrystalline powders without conventional melting.',
    image: assetUrl('/images/research/mechanical-alloying.webp'),
    imageAlt: 'Monochrome microscopic photograph of mechanically alloyed metal powders',
    imageCaption: 'Ball-milled alloy powders',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '07',
    slug: 'energy-storage',
    title: 'Energy Storage',
    question: 'How does electrode microstructure influence charge-transfer kinetics and capacitance?',
    method: 'Electrochemical cycling and surface-area engineering of nanostructured electrode materials.',
    application: 'Advancing electrode materials for supercapacitors and next-generation storage cells.',
    image: assetUrl('/images/research/energy-storage.webp'),
    imageAlt: 'Monochrome microscopic photograph of porous energy storage electrode material',
    imageCaption: 'Porous electrode structure',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
  {
    id: '08',
    slug: 'smart-materials',
    title: 'Smart Materials',
    question: 'How can tailored alloy and composite microstructures respond predictably to external stimuli?',
    method: 'Composition tuning and microstructural characterization of functional alloys and composites.',
    application: 'Enabling responsive materials for sensing, actuation and adaptive engineering systems.',
    image: assetUrl('/images/research/smart-materials.webp'),
    imageAlt: 'Monochrome microscopic photograph of functional smart material microstructure',
    imageCaption: 'Functional composite structure',
    objectPosition: '50% 50%',
    relatedPublicationIds: [],
    publicationsHref: null,
  },
] as const
