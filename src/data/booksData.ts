import { assetUrl } from '../utils/assetUrl'

export interface BookRecord {
  id: string
  title: string
  subtitle: string
  description: string
  authors: string[]
  editors: string[]
  role: 'Authored' | 'Edited'
  publisher: string
  year: number
  isbn: string
  coverImage: string
  publisherUrl: string
  artworkSource: 'publisher-asset' | 'procedural-editorial'
}

export const BOOKS: readonly BookRecord[] = [
  {
    id: 'fundamentals-materials-engineering',
    title: 'Fundamentals of Materials Engineering',
    subtitle: 'A Basic Guide',
    description:
      'A guide to the structure, properties and applications of engineering materials.',
    authors: ['R. Shashanka', 'Orhan Uzun'],
    editors: [],
    role: 'Authored',
    publisher: 'Bentham Science',
    year: 2021,
    isbn: '9789811489228',
    coverImage: assetUrl('/images/books/fundamentals-materials-engineering.webp'),
    publisherUrl: 'https://doi.org/10.2174/97898114892281210101',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'handbook-high-entropy-alloys',
    title: 'Handbook of High Entropy Alloys',
    subtitle: 'Microstructure & Mechanical Behaviour',
    description:
      'Comprehensive reference on multi-principal element alloy synthesis, phase stability and engineering properties.',
    authors: ['Shashanka Rajendrachari'],
    editors: [],
    role: 'Authored',
    publisher: 'CRC Press',
    year: 2025,
    isbn: '9781003664093',
    coverImage: assetUrl('/images/books/handbook-high-entropy-alloys.webp'),
    publisherUrl: 'https://doi.org/10.1201/9781003664093',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'nanomaterial-electrochemical-sensors',
    title: 'Nanomaterial-Based Electrochemical Sensors',
    subtitle: 'Fabrication and Advanced Applications',
    description:
      'Explores nanostructured electrode modifiers for selective electrochemical detection of chemical and biological analytes.',
    authors: ['Shashanka Rajendrachari', 'Vinayak Adimule'],
    editors: [],
    role: 'Authored',
    publisher: 'CRC Press',
    year: 2025,
    isbn: '9781003512639',
    coverImage: assetUrl('/images/books/nanomaterial-electrochemical-sensors.webp'),
    publisherUrl: 'https://doi.org/10.1201/9781003512639',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'hybrid-metal-organic-frameworks',
    title: 'Hybrid Metal Organic Frameworks',
    subtitle: 'Dielectric, Supercapacitive & Photoluminescent Properties',
    description:
      'Examines hybrid metal-organic framework architectures for dielectric, energy-storage and optical applications.',
    authors: [],
    editors: ['Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036411323',
    coverImage: assetUrl('/images/books/hybrid-metal-organic-frameworks.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-0e3hbo',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'properties-technological-features-materials',
    title: 'Properties and Technological Features of Materials',
    subtitle: 'Materials Science & Processing',
    description:
      'Collected research covering structural characterization, surface engineering and functional performance of modern materials.',
    authors: [],
    editors: ['Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036413396',
    coverImage: assetUrl('/images/books/properties-technological-features-materials.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-i6lkbs',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'optical-sensor-nanocomposites',
    title: 'Optical and Sensor Characteristics of Nanocomposites',
    subtitle: 'Functional Nanocomposite Systems',
    description:
      'Investigates optical response, surface chemistry and sensing behaviour of engineered metal-oxide nanocomposites.',
    authors: [],
    editors: ['Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2022,
    isbn: '9783036410333',
    coverImage: assetUrl('/images/books/optical-sensor-nanocomposites.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-d80s6s',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'synthesis-modifications-materials',
    title: 'Synthesis and Modifications of Materials',
    subtitle: 'Structure & Property Relationships',
    description:
      'Focuses on chemical synthesis routes, surface modification strategies and microstructural characterization.',
    authors: [],
    editors: ['Vinayak Adimule', 'Shashanka Rajendrachari'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2022,
    isbn: '9783036411293',
    coverImage: assetUrl('/images/books/synthesis-modifications-materials.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-1hfrx0',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'materials-production-technologies',
    title: 'Materials and Production Technologies in Machinery',
    subtitle: 'Applied Engineering & Alloys',
    description:
      'Addresses alloy processing, mechanical performance and modern production technologies for structural components.',
    authors: [],
    editors: ['Vinayak Adimule', 'Shashanka Rajendrachari'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2022,
    isbn: '9783036411286',
    coverImage: assetUrl('/images/books/materials-production-technologies.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-sg2xm9',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'metastable-nanocrystalline-vol37',
    title: 'Metastable and Nanocrystalline Materials Vol. 37',
    subtitle: 'Journal of Metastable & Nanocrystalline Materials',
    description:
      'Peer-reviewed volume dedicated to non-equilibrium processing, mechanical alloying and nanocrystalline structures.',
    authors: [],
    editors: ['Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036413655',
    coverImage: assetUrl('/images/books/metastable-nanocrystalline-vol37.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-ltfmi8',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'nano-hybrids-composites-vol39',
    title: 'Nano Hybrids and Composites Vol. 39',
    subtitle: 'Hybrid Nanostructured Systems',
    description:
      'Studies hybrid organic-inorganic composites, functional coatings and nanoscale reinforcement mechanisms.',
    authors: [],
    editors: ['Ramesh K. Agarwal', 'Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036413334',
    coverImage: assetUrl('/images/books/nano-hybrids-composites-vol39.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-t6vxub',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'engineering-chemistry-vol3',
    title: 'Engineering Chemistry Vol. 3',
    subtitle: 'Applied Chemical & Materials Research',
    description:
      'Presents contemporary studies in electrochemistry, corrosion protection, catalysis and applied materials chemistry.',
    authors: [],
    editors: ['Steven Y. Liang', 'Zongjin Li', 'Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036413389',
    coverImage: assetUrl('/images/books/engineering-chemistry-vol3.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-wjzcn2',
    artworkSource: 'procedural-editorial',
  },
  {
    id: 'engineering-chemistry-vol2',
    title: 'Engineering Chemistry Vol. 2',
    subtitle: 'Materials Synthesis & Characterization',
    description:
      'Explores chemical synthesis, spectroscopic characterization and industrial applications of functional materials.',
    authors: [],
    editors: ['Angela Justina Kumalaputri', 'Vinayak Adimule', 'Rajendrachari Shashanka'],
    role: 'Edited',
    publisher: 'Trans Tech Publications',
    year: 2023,
    isbn: '9783036413075',
    coverImage: assetUrl('/images/books/engineering-chemistry-vol2.webp'),
    publisherUrl: 'https://doi.org/10.4028/b-mmcg3f',
    artworkSource: 'procedural-editorial',
  },
] as const
