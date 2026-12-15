import { useMemo, useState } from 'react'
import { ArrowIcon } from '../../components/common/ArrowIcon'
import {
  formatApaCitation,
  formatAuthorsSummary,
  formatBibtexCitation,
  getAvailableYears,
  GOOGLE_SCHOLAR_URL,
  PUBLICATIONS,
  type PublicationRecord,
} from '../../data/publicationsData'
import { RESEARCH_TOPICS } from '../../data/researchData'
import { cn } from '../../utils/cn'

const ARCHIVE_PAGE_SIZE = 10

type SortMode = 'newest' | 'oldest' | 'cited'

interface PublicationsArchivePageProps {
  activeDomainFilter: string | null
  onChangeDomainFilter: (slug: string | null) => void
  onBackToPortfolio: () => void
}

export function PublicationsArchivePage({
  activeDomainFilter,
  onChangeDomainFilter,
  onBackToPortfolio,
}: PublicationsArchivePageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [sortMode, setSortMode] = useState<SortMode>('newest')
  const [page, setPage] = useState(1)
  const [openCiteId, setOpenCiteId] = useState<string | null>(null)
  const [citeFormat, setCiteFormat] = useState<'apa' | 'bibtex'>('apa')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const years = useMemo(() => getAvailableYears(PUBLICATIONS), [])
  const types = useMemo(
    () => Array.from(new Set(PUBLICATIONS.map((p) => p.publicationType))).sort(),
    [],
  )

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = PUBLICATIONS.filter((pub) => {
      if (activeDomainFilter && !pub.researchDomains.includes(activeDomainFilter)) return false
      if (selectedYear && pub.year !== selectedYear) return false
      if (selectedType && pub.publicationType !== selectedType) return false
      if (q) {
        const hay = `${pub.title} ${pub.authors.join(' ')} ${pub.journal} ${pub.doi ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortMode === 'oldest') return a.year - b.year
      if (sortMode === 'cited') return (b.citations ?? -1) - (a.citations ?? -1)
      if (b.year !== a.year) return b.year - a.year
      return (b.citations ?? 0) - (a.citations ?? 0)
    })
  }, [activeDomainFilter, searchQuery, selectedType, selectedYear, sortMode])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ARCHIVE_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const items = filtered.slice((safePage - 1) * ARCHIVE_PAGE_SIZE, safePage * ARCHIVE_PAGE_SIZE)

  const handleCopy = async (pub: PublicationRecord) => {
    const text = citeFormat === 'apa' ? formatApaCitation(pub) : formatBibtexCitation(pub)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(pub.id)
      window.setTimeout(() => setCopiedId((cur) => (cur === pub.id ? null : cur)), 1800)
    } catch {
      // ignore
    }
  }

  const handleExportBibtex = () => {
    const content = filtered.map((p) => formatBibtexCitation(p)).join('\n\n')
    const blob = new Blob([content], { type: 'application/x-bibtex;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'shashanka-rajendrachari-publications.bib'
    a.click()
    URL.revokeObjectURL(url)
  }

  const resetFilters = () => {
    onChangeDomainFilter(null)
    setSelectedYear(null)
    setSelectedType(null)
    setSearchQuery('')
    setSortMode('newest')
    setPage(1)
  }

  return (
    <main className="pub-archive-page" id="publications-archive-main">
      <div className="pub-archive-inner">
        <div className="pub-archive-topbar">
          <button
            type="button"
            className="pub-archive-back"
            onClick={onBackToPortfolio}
          >
            ← Back to portfolio
          </button>

          <div className="pub-archive-top-actions">
            <button type="button" className="pub-archive-export" onClick={handleExportBibtex}>
              Export BibTeX ({filtered.length})
            </button>
            <a
              href={GOOGLE_SCHOLAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link editorial-link--arrow pub-archive-scholar"
            >
              <span className="editorial-link__label">Google Scholar</span>
              <ArrowIcon className="editorial-link__arrow" />
            </a>
          </div>
        </div>

        <header className="pub-archive-header">
          <h1 className="pub-archive-title">Publication Archive</h1>
          <p className="pub-archive-subtitle">
            {filtered.length} verified records · Prof. Dr. Shashanka Rajendrachari
          </p>
        </header>

        {/* Controls Bar */}
        <div className="pub-archive-controls">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search full titles, authors, journals, DOI…"
            aria-label="Search publication archive"
            className="pub-archive-search"
          />

          <select
            aria-label="Filter by year"
            value={selectedYear ?? ''}
            onChange={(e) => {
              setSelectedYear(e.target.value ? Number(e.target.value) : null)
              setPage(1)
            }}
            className="pub-archive-select"
          >
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by research domain"
            value={activeDomainFilter ?? ''}
            onChange={(e) => {
              onChangeDomainFilter(e.target.value || null)
              setPage(1)
            }}
            className="pub-archive-select"
          >
            <option value="">All domains</option>
            {RESEARCH_TOPICS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by publication type"
            value={selectedType ?? ''}
            onChange={(e) => {
              setSelectedType(e.target.value || null)
              setPage(1)
            }}
            className="pub-archive-select"
          >
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort publications"
            value={sortMode}
            onChange={(e) => {
              setSortMode(e.target.value as SortMode)
              setPage(1)
            }}
            className="pub-archive-select"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="cited">Most cited</option>
          </select>

          {(activeDomainFilter || selectedYear || selectedType || searchQuery) && (
            <button type="button" className="pub-clear-filter-btn" onClick={resetFilters}>
              Reset
            </button>
          )}
        </div>

        {/* Full Verified Publication List (10 per page) */}
        <div className="pub-archive-list">
          {items.length === 0 ? (
            <div className="pub-empty-state">
              <p className="pub-empty-title">No matching publications.</p>
              <button type="button" className="pub-clear-filter-btn" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          ) : (
            items.map((pub) => {
              const isCiteOpen = openCiteId === pub.id
              const href = pub.publisherUrl || pub.scholarUrl
              return (
                <article key={pub.id} className="pub-archive-item">
                  <p className="pub-meta-line">
                    <span>{pub.year}</span>
                    <span className="pub-meta-sep">/</span>
                    <span>{pub.journal}</span>
                  </p>

                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pub-title-row pub-archive-title-row"
                  >
                    <h2 className="pub-archive-item-title">{pub.title}</h2>
                    <ArrowIcon className="pub-entry-arrow" />
                  </a>

                  <p className="pub-authors">{formatAuthorsSummary(pub.authors)}</p>

                  <div className="pub-actions">
                    {pub.doi && (
                      <a
                        href={`https://doi.org/${pub.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link editorial-link--arrow pub-action-link"
                      >
                        <span className="editorial-link__label">DOI</span>
                        <ArrowIcon className="pub-action-arrow" />
                      </a>
                    )}
                    <button
                      type="button"
                      className="pub-action-btn"
                      aria-expanded={isCiteOpen}
                      onClick={() => setOpenCiteId(isCiteOpen ? null : pub.id)}
                    >
                      Cite {isCiteOpen ? '−' : '+'}
                    </button>
                  </div>

                  {isCiteOpen && (
                    <div className="pub-cite-panel">
                      <div className="pub-cite-tabs">
                        <button
                          type="button"
                          className={cn('pub-cite-tab', citeFormat === 'apa' && 'pub-cite-tab--active')}
                          onClick={() => setCiteFormat('apa')}
                        >
                          APA
                        </button>
                        <button
                          type="button"
                          className={cn('pub-cite-tab', citeFormat === 'bibtex' && 'pub-cite-tab--active')}
                          onClick={() => setCiteFormat('bibtex')}
                        >
                          BibTeX
                        </button>
                        <button
                          type="button"
                          className="pub-cite-copy"
                          onClick={() => handleCopy(pub)}
                        >
                          {copiedId === pub.id ? 'Copied' : 'Copy citation'}
                        </button>
                      </div>
                      <pre className="pub-cite-code">
                        {citeFormat === 'apa' ? formatApaCitation(pub) : formatBibtexCitation(pub)}
                      </pre>
                    </div>
                  )}
                </article>
              )
            })
          )}
        </div>

        {/* Numbered Pagination */}
        {totalPages > 1 && (
          <nav className="pub-archive-pagination" aria-label="Archive pages">
            <button
              type="button"
              className="pub-archive-page-btn"
              disabled={safePage <= 1}
              onClick={() => {
                setPage(safePage - 1)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              ← Prev
            </button>

            <div className="pub-archive-page-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  className={cn(
                    'pub-archive-page-num',
                    num === safePage && 'pub-archive-page-num--active',
                  )}
                  aria-current={num === safePage ? 'page' : undefined}
                  onClick={() => {
                    setPage(num)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="pub-archive-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage(safePage + 1)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              Next →
            </button>
          </nav>
        )}
      </div>
    </main>
  )
}
