import rawData from './publications.json'

export interface PublicationRecord {
  id: string
  title: string
  shortTitle: string
  authors: string[]
  year: number
  journal: string
  volume: string | null
  issue: string | null
  pages: string | null
  doi: string | null
  publisherUrl: string | null
  scholarUrl: string
  citations: number | null
  citationUpdatedAt: string
  abstract: string | null
  researchDomains: string[]
  publicationType: string
}

export const GOOGLE_SCHOLAR_URL: string = rawData.scholarUrl
export const PUBLICATIONS_UPDATED_AT: string = rawData.updatedAt
export const PUBLICATIONS: readonly PublicationRecord[] =
  rawData.publications as PublicationRecord[]

export function getAvailableYears(records: readonly PublicationRecord[]): number[] {
  const set = new Set<number>()
  for (const r of records) {
    if (r.year > 0) set.add(r.year)
  }
  return Array.from(set).sort((a, b) => b - a)
}

export function getLatestYear(records: readonly PublicationRecord[]): number {
  const years = getAvailableYears(records)
  return years[0] ?? 2026
}

export function formatAuthorsSummary(authors: string[]): string {
  if (authors.length === 0) return 'S. Rajendrachari'
  if (authors.length <= 4) return authors.join(', ')
  return `${authors.slice(0, 4).join(', ')} et al.`
}

export function formatApaCitation(pub: PublicationRecord): string {
  const authorStr = pub.authors.length > 0 ? pub.authors.join(', ') : 'Rajendrachari, S.'
  const volPart = pub.volume ? `, ${pub.volume}${pub.issue ? `(${pub.issue})` : ''}` : ''
  const pagesPart = pub.pages ? `, ${pub.pages}` : ''
  const doiPart = pub.doi ? ` https://doi.org/${pub.doi}` : ''
  return `${authorStr} (${pub.year}). ${pub.title}. ${pub.journal}${volPart}${pagesPart}.${doiPart}`
}

export function formatBibtexCitation(pub: PublicationRecord): string {
  const firstAuthor = (pub.authors[0] || 'Rajendrachari').split(' ').pop() || 'rajendrachari'
  const key = `${firstAuthor.toLowerCase().replace(/[^a-z]/g, '')}${pub.year}${pub.id
    .replace(/[^a-z0-9]/gi, '')
    .slice(-5)}`
  const lines = [
    `@article{${key},`,
    `  author  = {${pub.authors.join(' and ')}},`,
    `  title   = {${pub.title}},`,
    `  journal = {${pub.journal}},`,
    `  year    = {${pub.year}},`,
  ]
  if (pub.volume) lines.push(`  volume  = {${pub.volume}},`)
  if (pub.issue) lines.push(`  number  = {${pub.issue}},`)
  if (pub.pages) lines.push(`  pages   = {${pub.pages}},`)
  if (pub.doi) lines.push(`  doi     = {${pub.doi}},`)
  lines.push('}')
  return lines.join('\n')
}
