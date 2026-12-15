/**
 * Audits src/data/publications.json for strict author identity verification:
 * Accepts ONLY records authored by:
 *   - Shashanka Rajendrachari / S. Rajendrachari / Rajendrachari
 *   - R. Shashanka / Shashanka R. (within chemistry/materials/engineering domains)
 * Moves uncertain or unrelated author records (e.g. C. Shashanka) into
 * src/data/publications.unverified.json without deleting them.
 */

import fs from 'node:fs'
import path from 'node:path'

const dataPath = path.join(process.cwd(), 'src', 'data', 'publications.json')
const unverifiedPath = path.join(process.cwd(), 'src', 'data', 'publications.unverified.json')

const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
const records = raw.publications || []

// Editorial short titles for prominent verified articles (official title always preserved)
const CURATED_SHORT_TITLES = new Map([
  ['10.5599/jese.3677', 'Porous Carbon from Arecanut Leaf Sheaths for Supercapacitors'],
  ['10.5599/jese.3157', 'Electrochemical Detection of Dopamine'],
  ['10.1016/j.bioelechem.2025.109161', 'Electrochemical Biosensors for Brain Glutamate'],
  ['10.3390/alloys1020008', 'High-Entropy Alloys by Mechanical Alloying'],
  ['10.1016/j.arabjc.2021.103180', 'ZnO Nanoparticles for Dye Degradation'],
  ['10.1016/j.jsamd.2020.04.005', 'Nanostructured Ferritic & Duplex Stainless Steels'],
  ['10.1016/j.powtec.2015.03.007', 'Planetary Ball Milling of Stainless Steel Powders'],
])

const UNRELATED_CLINICAL_TERMS = [
  'vermian',
  'eye movements',
  'cerebellar',
  'neurolog',
  'ophthalm',
  'psychiatr',
  'pediatric',
  'obstetric',
  'gynecol',
  'dermatolog',
  'orthopedic',
  'dental implant',
  'surgery',
  'patient',
  'clinical clues',
]

function isVerifiedShashankaAuthor(authors) {
  if (!Array.isArray(authors)) return false
  return authors.some((author) => {
    const a = String(author || '').trim()
    const lower = a.toLowerCase()

    // Direct surname match: Rajendrachari
    if (lower.includes('rajendrachari')) return true

    // Exact initial + Shashanka: "R. Shashanka", "R Shashanka", "Shashanka R", "Shashanka R."
    if (/^r\.?\s+shashanka\b/i.test(a)) return true
    if (/\bshashanka\s+r\.?$/i.test(a)) return true
    if (/^shashanka$/i.test(a)) return true

    return false
  })
}

function isUnrelatedClinical(rec) {
  const hay = `${rec.title} ${rec.journal}`.toLowerCase()
  return UNRELATED_CLINICAL_TERMS.some((term) => hay.includes(term))
}

function makeShortTitle(rec) {
  if (rec.doi && CURATED_SHORT_TITLES.has(rec.doi.toLowerCase())) {
    return CURATED_SHORT_TITLES.get(rec.doi.toLowerCase())
  }
  const clean = String(rec.title || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= 64) return clean
  // Cut cleanly at last word boundary <= 62 chars (no awkward mid-word truncation)
  const slice = clean.slice(0, 62)
  const lastSpace = slice.lastIndexOf(' ')
  return lastSpace > 36 ? slice.slice(0, lastSpace).replace(/[,:;\-–]+$/, '') : slice
}

const verified = []
const unverified = []
const seenDoi = new Set()
const seenTitle = new Set()
let duplicatesRemoved = 0

for (const rec of records) {
  const doiKey = rec.doi ? rec.doi.toLowerCase().trim() : null
  const titleKey = String(rec.title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

  if ((doiKey && seenDoi.has(doiKey)) || seenTitle.has(titleKey)) {
    duplicatesRemoved++
    continue
  }

  const authorOk = isVerifiedShashankaAuthor(rec.authors)
  const clinicalFlag = isUnrelatedClinical(rec)

  if (authorOk && !clinicalFlag) {
    if (doiKey) seenDoi.add(doiKey)
    seenTitle.add(titleKey)
    verified.push({
      ...rec,
      shortTitle: makeShortTitle(rec),
    })
  } else {
    unverified.push({
      ...rec,
      auditReason: !authorOk
        ? 'Author name variant does not match R. Shashanka / S. Rajendrachari'
        : 'Flagged as unrelated clinical/medical topic',
    })
  }
}

verified.sort((a, b) => {
  if (b.year !== a.year) return b.year - a.year
  return (b.citations || 0) - (a.citations || 0)
})

const outVerified = {
  ...raw,
  updatedAt: new Date().toISOString().slice(0, 10),
  auditStats: {
    verifiedCount: verified.length,
    unverifiedCount: unverified.length,
    duplicatesRemoved,
  },
  publications: verified,
}

fs.writeFileSync(dataPath, JSON.stringify(outVerified, null, 2))
fs.writeFileSync(
  unverifiedPath,
  JSON.stringify(
    {
      auditedAt: new Date().toISOString().slice(0, 10),
      note: 'Records excluded from public UI pending manual verification of authorship.',
      count: unverified.length,
      publications: unverified,
    },
    null,
    2,
  ),
)

console.log(
  JSON.stringify(
    {
      verifiedCount: verified.length,
      unverifiedCount: unverified.length,
      duplicatesRemoved,
      verifiedYears: [...new Set(verified.map((p) => p.year))],
      sampleUnverified: unverified.slice(0, 5).map((u) => ({
        year: u.year,
        title: u.title.slice(0, 65),
        authors: u.authors.slice(0, 3),
        reason: u.auditReason,
      })),
    },
    null,
    2,
  ),
)
