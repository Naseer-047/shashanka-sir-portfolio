import { GOOGLE_SCHOLAR_URL } from './publicationsData'
import { PROFESSOR } from './professor'

export interface AcademicProfileLink {
  id: 'google-scholar' | 'orcid' | 'researchgate' | 'linkedin'
  label: string
  url: string | null
}

export const CONTACT_DATA = {
  heading: 'CONTACT',
  emailLabel: 'Email Dr. Shashanka',
  emailHref: `mailto:${PROFESSOR.email}`,
  department: 'Department of Chemistry',
  institution: 'Global Academy of Technology, Bengaluru',
  copyrightName: PROFESSOR.fullName,
  developerPrefix: 'Designed & Developed by',
  developerName: 'Naseer Pasha',
  developerUrl: 'https://naseerpasha.me',
  academicLinks: [
    {
      id: 'google-scholar',
      label: 'Google Scholar',
      url: GOOGLE_SCHOLAR_URL,
    },
    {
      id: 'orcid',
      label: 'ORCID',
      url: 'https://orcid.org/0000-0002-6705-763X',
    },
    {
      id: 'researchgate',
      label: 'ResearchGate',
      /** Supply verified professor ResearchGate profile URL when available */
      url: null,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      /** Supply verified professor LinkedIn profile URL when available */
      url: null,
    },
  ] as readonly AcademicProfileLink[],
} as const
