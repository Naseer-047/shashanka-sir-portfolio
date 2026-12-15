/**
 * Reusable Publication Import & Verification Script
 * Queries Crossref (by verified seed DOIs + author search) and OpenAlex
 * to build a deduplicated, verified local JSON dataset for
 * Prof. Dr. Shashanka Rajendrachari.
 *
 * Usage: node scripts/import-publications.mjs
 */

import fs from 'node:fs'
import path from 'node:path'

const SCHOLAR_PROFILE_URL =
  'https://scholar.google.co.in/citations?user=aSeukK0AAAAJ&hl=en'

const SEED_DOIS = [
  '10.5599/jese.3677',
  '10.3390/alloys1020008',
  '10.1016/j.arabjc.2021.103180',
  '10.1016/j.jsamd.2020.04.005',
  '10.1016/j.powtec.2015.03.007',
  '10.1016/j.powtec.2014.03.061',
  '10.1016/j.matchar.2014.11.030',
]

const DOMAIN_RULES = [
  {
    slug: 'powder-metallurgy',
    keywords: ['powder', 'sinter', 'stainless steel', 'duplex', 'ferritic', 'compaction', 'consolidation'],
  },
  {
    slug: 'nanomaterials',
    keywords: ['nano', 'zno', 'nanoparticle', 'graphene', 'quantum', 'oxide', 'photocatal', 'dye degradation'],
  },
  {
    slug: 'high-entropy-alloys',
    keywords: ['high-entropy', 'high entropy', 'hea', 'multi-principal', 'equiatomic'],
  },
  {
    slug: 'electrochemical-sensors',
    keywords: ['sensor', 'voltammetr', 'electrode', 'dopamine', 'uric acid', 'ascorbic', 'paracetamol', 'detection', 'sensing'],
  },
  {
    slug: 'corrosion-science',
    keywords: ['corrosion', 'passiv', 'polarization', 'impedance', 'tafel', 'inhibitor'],
  },
  {
    slug: 'mechanical-alloying',
    keywords: ['mechanical alloy', 'ball mill', 'planetary mill', 'milling', 'crystallite'],
  },
  {
    slug: 'energy-storage',
    keywords: ['supercapacitor', 'battery', 'capacitance', 'energy storage', 'porous carbon', 'arecanut', 'charge'],
  },
  {
    slug: 'smart-materials',
    keywords: ['smart', 'shape memory', 'composite', 'piezo', 'magnetic', 'coatings'],
  },
]

function classifyDomains(title, journal) {
  const hay = `${title} ${journal}`.toLowerCase()
  const matched = []
  for (const rule of DOMAIN_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw))) {
      matched.push(rule.slug)
    }
  }
  return matched.length > 0 ? matched : ['nanomaterials']
}

function normalizeTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function cleanText(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasVerifiedAuthor(authorsList) {
  return authorsList.some((a) => {
    const lower = a.toLowerCase()
    return lower.includes('shashank') || lower.includes('rajendrachari')
  })
}

function formatCrossrefAuthors(authors) {
  if (!Array.isArray(authors)) return []
  return authors
    .map((a) => {
      const given = (a.given || '').trim()
      const family = (a.family || '').trim()
      if (!given && !family) return ''
      const initials = given
        .split(/[\s.-]+/)
        .filter(Boolean)
        .map((p) => `${p[0].toUpperCase()}.`)
        .join(' ')
      return `${initials} ${family}`.trim()
    })
    .filter(Boolean)
}

function formatShortTitle(title) {
  const clean = cleanText(title)
  if (clean.length <= 72) return clean
  return `${clean.slice(0, 69).trimEnd()}…`
}

function mapType(crType) {
  const t = String(crType || '').toLowerCase()
  if (t.includes('book-chapter')) return 'Book Chapter'
  if (t.includes('proceedings') || t.includes('conference')) return 'Conference Paper'
  if (t.includes('review')) return 'Review Article'
  return 'Journal Article'
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'AcademicPortfolioImporter/1.0 (mailto:r.shashanka@gat.ac.in)',
      Accept: 'application/json',
    },
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`)
  }
  return res.json()
}

function parseCrossrefWork(w) {
  const doi = (w.DOI || '').toLowerCase().trim()
  const title = cleanText(Array.isArray(w.title) ? w.title[0] : w.title)
  const authors = formatCrossrefAuthors(w.author)
  const journal = cleanText(
    Array.isArray(w['container-title']) ? w['container-title'][0] : w['container-title'],
  )
  const dateParts =
    w.published?.['date-parts']?.[0] ||
    w['published-print']?.['date-parts']?.[0] ||
    w['published-online']?.['date-parts']?.[0] ||
    w.issued?.['date-parts']?.[0] ||
    w.created?.['date-parts']?.[0]
  const year = Number(dateParts?.[0]) || 0

  if (!title || !year || !hasVerifiedAuthor(authors)) return null

  return {
    id: doi || normalizeTitle(title).replace(/\s+/g, '-').slice(0, 48),
    title,
    shortTitle: formatShortTitle(title),
    authors,
    year,
    journal: journal || 'Peer-Reviewed Journal',
    volume: w.volume ? String(w.volume) : null,
    issue: w.issue ? String(w.issue) : null,
    pages: w.page ? String(w.page) : null,
    doi: doi || null,
    publisherUrl: doi ? `https://doi.org/${doi}` : w.URL || null,
    scholarUrl: SCHOLAR_PROFILE_URL,
    citations: typeof w['is-referenced-by-count'] === 'number' ? w['is-referenced-by-count'] : null,
    citationUpdatedAt: new Date().toISOString().slice(0, 10),
    abstract: w.abstract ? cleanText(w.abstract) : null,
    researchDomains: classifyDomains(title, journal),
    publicationType: mapType(w.type),
  }
}

async function main() {
  const byDoi = new Map()
  const byTitle = new Set()
  const stats = {
    seedVerified: 0,
    seedFailed: [],
    crossrefAdded: 0,
    duplicatesSkipped: 0,
    totalVerified: 0,
  }

  // 1. Fetch and verify all 7 seed DOIs from Crossref
  for (const doi of SEED_DOIS) {
    try {
      const data = await fetchJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`)
      const rec = parseCrossrefWork(data.message)
      if (rec) {
        byDoi.set(rec.doi, rec)
        byTitle.add(normalizeTitle(rec.title))
        stats.seedVerified++
      } else {
        stats.seedFailed.push({ doi, reason: 'Author verification or metadata incomplete' })
      }
    } catch (err) {
      stats.seedFailed.push({ doi, reason: String(err.message || err) })
    }
  }

  // 2. Query Crossref author search + OpenAlex author works for comprehensive coverage
  const queries = [
    'https://api.crossref.org/works?query.author=Shashanka+Rajendrachari&rows=100&sort=published&order=desc',
    'https://api.crossref.org/works?query.author=R.+Shashanka&rows=100&sort=published&order=desc',
  ]

  for (const url of queries) {
    try {
      const data = await fetchJson(url)
      const items = data.message?.items || []
      for (const item of items) {
        const rec = parseCrossrefWork(item)
        if (!rec) continue
        const norm = normalizeTitle(rec.title)
        if ((rec.doi && byDoi.has(rec.doi)) || byTitle.has(norm)) {
          stats.duplicatesSkipped++
          continue
        }
        byDoi.set(rec.doi || rec.id, rec)
        byTitle.add(norm)
        stats.crossrefAdded++
      }
    } catch (err) {
      console.warn(`Author query warning: ${err.message}`)
    }
  }

  // 3. Query OpenAlex by verified author name to capture complete journal archive (up to 150 works)
  try {
    const oaAuthors = await fetchJson(
      'https://api.openalex.org/authors?search=Shashanka+Rajendrachari&per-page=5',
    )
    const targetAuthor = (oaAuthors.results || []).find((a) => {
      const name = String(a.display_name || '').toLowerCase()
      return name.includes('shashanka') || name.includes('rajendrachari')
    })

    if (targetAuthor?.id) {
      const authorId = targetAuthor.id.split('/').pop()
      const oaWorks = await fetchJson(
        `https://api.openalex.org/works?filter=author.id:${authorId}&per-page=150&sort=publication_year:desc`,
      )
      for (const w of oaWorks.results || []) {
        const title = cleanText(w.title)
        const year = Number(w.publication_year) || 0
        const doi = w.doi ? String(w.doi).replace(/^https?:\/\/doi\.org\//i, '').toLowerCase().trim() : null
        const authors = (w.authorships || [])
          .map((au) => cleanText(au.author?.display_name))
          .filter(Boolean)
        const journal = cleanText(
          w.primary_location?.source?.display_name || w.host_venue?.display_name || '',
        )
        if (!title || !year || !hasVerifiedAuthor(authors)) continue
        const norm = normalizeTitle(title)
        if ((doi && byDoi.has(doi)) || byTitle.has(norm)) {
          stats.duplicatesSkipped++
          continue
        }
        const rec = {
          id: doi || norm.replace(/\s+/g, '-').slice(0, 48),
          title,
          shortTitle: formatShortTitle(title),
          authors,
          year,
          journal: journal || 'Peer-Reviewed Journal',
          volume: w.biblio?.volume ? String(w.biblio.volume) : null,
          issue: w.biblio?.issue ? String(w.biblio.issue) : null,
          pages:
            w.biblio?.first_page && w.biblio?.last_page
              ? `${w.biblio.first_page}-${w.biblio.last_page}`
              : w.biblio?.first_page || null,
          doi,
          publisherUrl: doi ? `https://doi.org/${doi}` : w.primary_location?.landing_page_url || null,
          scholarUrl: SCHOLAR_PROFILE_URL,
          citations: typeof w.cited_by_count === 'number' ? w.cited_by_count : null,
          citationUpdatedAt: new Date().toISOString().slice(0, 10),
          abstract: null,
          researchDomains: classifyDomains(title, journal),
          publicationType: mapType(w.type),
        }
        byDoi.set(doi || rec.id, rec)
        byTitle.add(norm)
        stats.crossrefAdded++
      }
    }
  } catch (err) {
    console.warn(`OpenAlex query warning: ${err.message}`)
  }

  // Sort newest first, then highest citations
  const records = Array.from(byDoi.values()).sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year
    return (b.citations || 0) - (a.citations || 0)
  })

  stats.totalVerified = records.length

  const outPath = path.join(process.cwd(), 'src', 'data', 'publications.json')
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString().slice(0, 10),
        scholarUrl: SCHOLAR_PROFILE_URL,
        importStats: stats,
        publications: records,
      },
      null,
      2,
    ),
  )

  console.log(JSON.stringify(stats, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
