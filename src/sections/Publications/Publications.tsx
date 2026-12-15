import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '../../animations/gsap'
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
import { RollingYear } from './RollingYear'
import './Publications.css'

const PAGE_SIZE = 3

type SortMode = 'newest' | 'oldest' | 'cited'

interface PublicationsProps {
  activeDomainFilter: string | null
  onChangeDomainFilter: (slug: string | null) => void
  onOpenArchiveRoute: () => void
}

const DOMAIN_LABELS: Record<string, string> = Object.fromEntries(
  RESEARCH_TOPICS.map((t) => [t.slug, t.title]),
)

const PUB_HEADING_CHARS = Array.from('Publications')

function pad2(n: number) {
  return String(Math.max(1, n)).padStart(2, '0')
}

export function Publications({
  activeDomainFilter,
  onChangeDomainFilter,
  onOpenArchiveRoute,
}: PublicationsProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [allYearsOpen, setAllYearsOpen] = useState(false)

  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [selectedJournal, setSelectedJournal] = useState<string | null>(null)
  const [sortMode, setSortMode] = useState<SortMode>('newest')

  const [selectedYear, setSelectedYear] = useState<number>(() => getAvailableYears(PUBLICATIONS)[0] ?? 2026)
  const [pageIndex, setPageIndex] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [openCiteId, setOpenCiteId] = useState<string | null>(null)
  const [citeFormat, setCiteFormat] = useState<'apa' | 'bibtex'>('apa')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const listWrapRef = useRef<HTMLDivElement | null>(null)
  const pageDirRef = useRef<1 | -1>(1)

  const allTypes = useMemo(
    () => Array.from(new Set(PUBLICATIONS.map((p) => p.publicationType))).sort(),
    [],
  )
  const topJournals = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of PUBLICATIONS) {
      counts.set(p.journal, (counts.get(p.journal) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([j]) => j)
  }, [])

  // Filter across domain / search / type / journal first
  const matchingAcrossYears = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = PUBLICATIONS.filter((pub) => {
      if (activeDomainFilter && !pub.researchDomains.includes(activeDomainFilter)) return false
      if (selectedType && pub.publicationType !== selectedType) return false
      if (selectedJournal && pub.journal !== selectedJournal) return false
      if (q) {
        const hay = `${pub.title} ${pub.shortTitle} ${pub.authors.join(' ')} ${pub.journal} ${pub.doi ?? ''} ${pub.researchDomains.join(' ')}`.toLowerCase()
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
  }, [activeDomainFilter, searchQuery, selectedJournal, selectedType, sortMode])

  const availableYears = useMemo(
    () => getAvailableYears(matchingAcrossYears.length > 0 ? matchingAcrossYears : PUBLICATIONS),
    [matchingAcrossYears],
  )

  const activeYear = availableYears.includes(selectedYear)
    ? selectedYear
    : (availableYears[0] ?? 2026)

  const isGlobalSearchOrFilter = Boolean(
    searchQuery.trim() || activeDomainFilter || selectedType || selectedJournal,
  )

  // Curated explorer shows publications for activeYear (or all matching when searching/filtering)
  const activePool = useMemo(() => {
    if (isGlobalSearchOrFilter) return matchingAcrossYears
    return matchingAcrossYears.filter((p) => p.year === activeYear)
  }, [activeYear, isGlobalSearchOrFilter, matchingAcrossYears])

  const totalPages = Math.max(1, Math.ceil(activePool.length / PAGE_SIZE))
  const safePageIndex = Math.min(pageIndex, totalPages - 1)
  const pageItems = useMemo(
    () => activePool.slice(safePageIndex * PAGE_SIZE, safePageIndex * PAGE_SIZE + PAGE_SIZE),
    [activePool, safePageIndex],
  )

  // Effective expanded entry: defaults to first item on current page
  const effectiveExpandedId =
    expandedId && pageItems.some((p) => p.id === expandedId)
      ? expandedId
      : (pageItems[0]?.id ?? null)

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  // Animate vertical masked entry on page or year change (480ms, 40ms stagger)
  useEffect(() => {
    const wrap = listWrapRef.current
    if (!wrap) return
    const items = Array.from(wrap.querySelectorAll<HTMLElement>('.pub-entry'))
    if (items.length === 0) return

    const dir = pageDirRef.current
    const tween = gsap.fromTo(
      items,
      { y: dir * 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, stagger: 0.04, ease: 'power3.out', overwrite: 'auto' },
    )
    return () => {
      tween.kill()
    }
  }, [activeYear, safePageIndex, activeDomainFilter, searchQuery, selectedType, selectedJournal])

  const handleSelectYear = (year: number) => {
    pageDirRef.current = year < activeYear ? 1 : -1
    setSelectedYear(year)
    setPageIndex(0)
    setExpandedId(null)
    setOpenCiteId(null)
    setAllYearsOpen(false)
    if (isGlobalSearchOrFilter) {
      onChangeDomainFilter(null)
      setSearchQuery('')
      setSelectedType(null)
      setSelectedJournal(null)
    }
  }

  const handlePageChange = (delta: 1 | -1) => {
    const next = (safePageIndex + delta + totalPages) % totalPages
    if (next === safePageIndex) return
    pageDirRef.current = delta
    setPageIndex(next)
    setExpandedId(null)
    setOpenCiteId(null)
  }

  const handleCopyCitation = async (pub: PublicationRecord) => {
    const text = citeFormat === 'apa' ? formatApaCitation(pub) : formatBibtexCitation(pub)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(pub.id)
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === pub.id ? null : cur))
      }, 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  const resetAllFilters = () => {
    onChangeDomainFilter(null)
    setSelectedType(null)
    setSelectedJournal(null)
    setSearchQuery('')
    setSortMode('newest')
    setPageIndex(0)
    setExpandedId(null)
  }

  const neighbourYears = useMemo(
    () => availableYears.filter((y) => y !== activeYear).slice(0, 4),
    [availableYears, activeYear],
  )

  return (
    <section
      id="publications"
      className="pub-section"
      data-publications-section
      aria-labelledby="publications-section-heading"
    >
      <div className="pub-inner">
        {/* HEADER ROW */}
        <div className="pub-header">
          <div className="pub-heading-mask" data-pub-heading-wrap>
            <h2 id="publications-section-heading" className="pub-heading">
              <span className="sr-only">Publications</span>
              <span className="pub-heading__visual" aria-hidden="true">
                {PUB_HEADING_CHARS.map((ch, idx) => (
                  <span key={idx} className="pub-heading__char" data-pub-heading-char>
                    {ch}
                  </span>
                ))}
              </span>
            </h2>
          </div>

          <div className="pub-header-controls">
            <div className="pub-secondary-mask">
              <div
                className={cn('pub-search-wrap', searchOpen && 'pub-search-wrap--open')}
                data-pub-secondary
              >
              <button
                type="button"
                className="pub-control-btn"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-expanded={searchOpen}
                aria-label="Search publications"
              >
                <svg className="pub-search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M13 13L17.25 17.25"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                  />
                </svg>
                {!searchOpen && <span>Search</span>}
              </button>

              {searchOpen && (
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPageIndex(0)
                    setExpandedId(null)
                  }}
                  placeholder="Title, author, journal, DOI…"
                  aria-label="Filter publications"
                  className="pub-search-input"
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchQuery('')
                      setSearchOpen(false)
                    }
                  }}
                />
              )}
              </div>
            </div>

            <div className="pub-secondary-mask">
              <button
                type="button"
                className={cn('pub-control-btn', filterOpen && 'pub-control-btn--active')}
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                data-pub-secondary
              >
                <span>Filter {filterOpen ? '−' : '+'}</span>
              </button>
            </div>

            <div className="pub-secondary-mask">
              <a
                href={GOOGLE_SCHOLAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link editorial-link--arrow pub-control-btn pub-control-btn--scholar"
                data-pub-secondary
              >
                <span className="editorial-link__label">Google Scholar</span>
                <ArrowIcon className="editorial-link__arrow" />
              </a>
            </div>
          </div>
        </div>

        {/* Active Research Context / Filter Bar */}
        {isGlobalSearchOrFilter && (
          <div className="pub-active-filter-bar" role="status" aria-live="polite">
            <span className="pub-active-filter-text">
              {matchingAcrossYears.length} matching publications
              {activeDomainFilter && ` · ${DOMAIN_LABELS[activeDomainFilter] ?? activeDomainFilter}`}
              {selectedType && ` · ${selectedType}`}
              {selectedJournal && ` · ${selectedJournal}`}
            </span>
            <button type="button" className="pub-clear-filter-btn" onClick={resetAllFilters}>
              Clear filters
            </button>
          </div>
        )}

        {/* Minimal Typographic Filter Menu */}
        {filterOpen && (
          <div className="pub-filter-panel" role="region" aria-label="Publication filters">
            <div className="pub-filter-group">
              <span className="pub-filter-label">Research domain</span>
              <div className="pub-filter-options">
                <button
                  type="button"
                  className={cn('pub-filter-opt', !activeDomainFilter && 'pub-filter-opt--active')}
                  onClick={() => {
                    onChangeDomainFilter(null)
                    setPageIndex(0)
                  }}
                >
                  All
                </button>
                {RESEARCH_TOPICS.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    className={cn(
                      'pub-filter-opt',
                      activeDomainFilter === t.slug && 'pub-filter-opt--active',
                    )}
                    onClick={() => {
                      onChangeDomainFilter(activeDomainFilter === t.slug ? null : t.slug)
                      setPageIndex(0)
                    }}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="pub-filter-row-split">
              <div className="pub-filter-group">
                <span className="pub-filter-label">Type</span>
                <div className="pub-filter-options">
                  <button
                    type="button"
                    className={cn('pub-filter-opt', !selectedType && 'pub-filter-opt--active')}
                    onClick={() => {
                      setSelectedType(null)
                      setPageIndex(0)
                    }}
                  >
                    All
                  </button>
                  {allTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={cn(
                        'pub-filter-opt',
                        selectedType === type && 'pub-filter-opt--active',
                      )}
                      onClick={() => {
                        setSelectedType(selectedType === type ? null : type)
                        setPageIndex(0)
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pub-filter-group">
                <span className="pub-filter-label">Sort</span>
                <div className="pub-filter-options">
                  {(
                    [
                      ['newest', 'Newest'],
                      ['oldest', 'Oldest'],
                      ['cited', 'Most cited'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={cn('pub-filter-opt', sortMode === key && 'pub-filter-opt--active')}
                      onClick={() => {
                        setSortMode(key)
                        setPageIndex(0)
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pub-filter-group">
              <span className="pub-filter-label">Journal</span>
              <div className="pub-filter-options">
                <button
                  type="button"
                  className={cn('pub-filter-opt', !selectedJournal && 'pub-filter-opt--active')}
                  onClick={() => {
                    setSelectedJournal(null)
                    setPageIndex(0)
                  }}
                >
                  All journals
                </button>
                {topJournals.map((j) => (
                  <button
                    key={j}
                    type="button"
                    className={cn(
                      'pub-filter-opt',
                      selectedJournal === j && 'pub-filter-opt--active',
                    )}
                    onClick={() => {
                      setSelectedJournal(selectedJournal === j ? null : j)
                      setPageIndex(0)
                    }}
                  >
                    {j}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CURATED 1-VIEWPORT 2-COLUMN EXPLORER */}
        <div className="pub-grid">
          {/* LEFT COLUMN (33%): Active Rolling Year + Neighbouring Years + All years + View all */}
          <aside className="pub-col-left" aria-label="Publication year selector">
            <div className="pub-left-stable">
              <RollingYear year={activeYear} />

              <div className="pub-secondary-mask">
                <div className="pub-left-meta" data-pub-secondary>
                <div className="pub-neighbour-years">
                  {neighbourYears.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      className="pub-year-chip"
                      onClick={() => handleSelectYear(yr)}
                    >
                      {yr}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pub-all-years-btn"
                  onClick={() => setAllYearsOpen((prev) => !prev)}
                  aria-expanded={allYearsOpen}
                >
                  <span>All years</span>
                  <ArrowIcon direction="down" className="pub-small-arrow" />
                </button>

                {allYearsOpen && (
                  <div className="pub-all-years-menu" role="region" aria-label="All publication years">
                    {getAvailableYears(PUBLICATIONS).map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        className={cn(
                          'pub-year-chip',
                          yr === activeYear && 'pub-year-chip--active',
                        )}
                        onClick={() => handleSelectYear(yr)}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                )}
                </div>
              </div>

              <div className="pub-secondary-mask">
                <div className="pub-view-all-wrap" data-pub-secondary>
                <a
                  href="/publications"
                  className="editorial-link editorial-link--arrow pub-view-all-link"
                  onClick={(event) => {
                    event.preventDefault()
                    onOpenArchiveRoute()
                  }}
                >
                  <span className="editorial-link__label">View all publications</span>
                  <ArrowIcon className="editorial-link__arrow" />
                </a>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN (62%): Exactly 3 Curated Publications + Minimal Pagination */}
          <div className="pub-col-right">
            {pageItems.length === 0 ? (
              <div className="pub-empty-state" role="status">
                <p className="pub-empty-title">No matching publications found.</p>
                <p className="pub-empty-desc">
                  Reset the search query or filters to view verified publications.
                </p>
                <button type="button" className="pub-clear-filter-btn" onClick={resetAllFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div ref={listWrapRef} className="pub-curated-list">
                  {pageItems.map((pub, rowIdx) => {
                    const isExpanded = pub.id === effectiveExpandedId
                    const isCiteOpen = openCiteId === pub.id
                    const targetUrl = pub.publisherUrl || pub.scholarUrl

                    return (
                      <div key={rowIdx} className="pub-row-mask" data-pub-row={rowIdx}>
                        <div className="pub-row-exit" data-pub-row-exit>
                          <article
                            key={pub.id}
                            className={cn(
                              'pub-entry',
                              isExpanded ? 'pub-entry--expanded' : 'pub-entry--compact',
                            )}
                          >
                        {isExpanded ? (
                          <p className="pub-journal">{pub.journal}</p>
                        ) : (
                          <p className="pub-meta-line">
                            <span>{pub.year}</span>
                            <span className="pub-meta-sep">/</span>
                            <span>{pub.journal}</span>
                          </p>
                        )}

                        <div className="pub-title-row">
                          <button
                            type="button"
                            className="pub-title-trigger"
                            aria-expanded={isExpanded}
                            title={pub.title}
                            onClick={() => {
                              setExpandedId(pub.id)
                              if (openCiteId && openCiteId !== pub.id) setOpenCiteId(null)
                            }}
                          >
                            <h3
                              className={cn(
                                'pub-title',
                                isExpanded ? 'pub-title--selected' : 'pub-title--secondary',
                              )}
                            >
                              {pub.shortTitle}
                            </h3>
                          </button>

                          <a
                            href={targetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open verified publication: ${pub.title}`}
                            className="pub-external-arrow-link"
                          >
                            <ArrowIcon className="pub-entry-arrow" />
                          </a>
                        </div>

                        {/* Smooth accordion details — visible ONLY on the single selected publication */}
                        <div
                          className={cn(
                            'pub-expandable',
                            isExpanded && 'pub-expandable--open',
                          )}
                          aria-hidden={!isExpanded}
                        >
                          <div className="pub-expandable__inner">
                            <p className="pub-authors">{formatAuthorsSummary(pub.authors)}</p>

                            <div className="pub-actions">
                              {pub.doi && (
                                <a
                                  href={`https://doi.org/${pub.doi}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="editorial-link editorial-link--arrow pub-action-link"
                                  tabIndex={isExpanded ? 0 : -1}
                                >
                                  <span className="editorial-link__label">DOI</span>
                                  <ArrowIcon className="pub-action-arrow" />
                                </a>
                              )}

                              <button
                                type="button"
                                className="pub-action-btn"
                                aria-expanded={isCiteOpen}
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={() => setOpenCiteId(isCiteOpen ? null : pub.id)}
                              >
                                Cite {isCiteOpen ? '−' : '+'}
                              </button>
                            </div>

                            {isCiteOpen && (
                              <div className="pub-cite-panel" role="region" aria-label="Citation formats">
                                <div className="pub-cite-tabs">
                                  <button
                                    type="button"
                                    className={cn(
                                      'pub-cite-tab',
                                      citeFormat === 'apa' && 'pub-cite-tab--active',
                                    )}
                                    onClick={() => setCiteFormat('apa')}
                                  >
                                    APA
                                  </button>
                                  <button
                                    type="button"
                                    className={cn(
                                      'pub-cite-tab',
                                      citeFormat === 'bibtex' && 'pub-cite-tab--active',
                                    )}
                                    onClick={() => setCiteFormat('bibtex')}
                                  >
                                    BibTeX
                                  </button>
                                  <button
                                    type="button"
                                    className="pub-cite-copy"
                                    onClick={() => handleCopyCitation(pub)}
                                  >
                                    {copiedId === pub.id ? 'Copied' : 'Copy citation'}
                                  </button>
                                </div>
                                <pre className="pub-cite-code">
                                  {citeFormat === 'apa'
                                    ? formatApaCitation(pub)
                                    : formatBibtexCitation(pub)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                          </article>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Minimal Previous / Next Pagination */}
                <div className="pub-secondary-mask">
                  <div className="pub-pagination" data-pub-secondary aria-label="Publications pagination">
                  <span className="pub-page-counter">
                    {pad2(safePageIndex + 1)} / {pad2(totalPages)}
                  </span>

                  <div className="pub-page-arrows">
                    <button
                      type="button"
                      className="pub-page-btn pub-page-btn--prev"
                      disabled={totalPages <= 1}
                      onClick={() => handlePageChange(-1)}
                      aria-label="Previous publications page"
                    >
                      <svg viewBox="0 0 24 24" fill="none" className="pub-page-svg" aria-hidden="true">
                        <path
                          d="M19 12H5M5 12L11.5 5.5M5 12L11.5 18.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="square"
                        />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="pub-page-btn pub-page-btn--next"
                      disabled={totalPages <= 1}
                      onClick={() => handlePageChange(1)}
                      aria-label="Next publications page"
                    >
                      <svg viewBox="0 0 24 24" fill="none" className="pub-page-svg" aria-hidden="true">
                        <path
                          d="M5 12H19M19 12L12.5 5.5M19 12L12.5 18.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="square"
                        />
                      </svg>
                    </button>
                  </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
