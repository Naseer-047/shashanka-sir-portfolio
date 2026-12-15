import { ArrowIcon } from '../../components/common/ArrowIcon'
import { formatAuthorsSummary, type PublicationRecord } from '../../data/publicationsData'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

interface PublicationsStageFrameProps {
  featured: readonly PublicationRecord[]
  targetYear: number
  availableYears: readonly number[]
}

/**
 * In-stage entrance mirror for the Counter-to-Calendar scroll transition.
 * Matches the curated 3-item homepage explorer pixel-for-pixel so handoff at
 * progress 100% into live <Publications /> is seamless.
 */
export function PublicationsStageFrame({
  featured,
  targetYear,
  availableYears,
}: PublicationsStageFrameProps) {
  const yearPool = featured.filter((p) => p.year === targetYear)
  const pool = yearPool.length > 0 ? yearPool : featured
  const activePub = pool[0]
  const secondaryPubs = pool.slice(1, 3)
  const totalPages = Math.max(1, Math.ceil(pool.length / 3))
  const neighbourYears = availableYears.filter((y) => y !== targetYear).slice(0, 4)

  return (
    <div className="pub-stage-layer" data-pub-stage aria-hidden="true">
      <div className="pub-stage-bg" data-pub-stage-bg />

      {/* Flying 4-Digit Counter-to-Calendar Reel (Phase 3 -> Phase 4) */}
      <div className="pub-flying-counter" data-counter-calendar>
        <span className="pub-flying-digit-mask">
          <span className="pub-flying-reel" data-cal-reel="0">
            {DIGITS.map((d) => (
              <span key={d} className="pub-flying-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
        <span className="pub-flying-digit-mask">
          <span className="pub-flying-reel" data-cal-reel="1">
            {DIGITS.map((d) => (
              <span key={d} className="pub-flying-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
        <span className="pub-flying-slash-mask" data-cal-slash>
          /
        </span>
        <span className="pub-flying-digit-mask">
          <span className="pub-flying-reel" data-cal-reel="2">
            {DIGITS.map((d) => (
              <span key={d} className="pub-flying-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
        <span className="pub-flying-digit-mask">
          <span className="pub-flying-reel" data-cal-reel="3">
            {DIGITS.map((d) => (
              <span key={d} className="pub-flying-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
      </div>

      <div className="pub-inner pub-inner--stage">
        <div className="pub-header">
          <div className="pub-heading-mask">
            <span className="pub-heading" data-pub-stage-heading>
              Publications
            </span>
          </div>

          <div className="pub-header-controls" data-pub-stage-controls>
            <span className="pub-control-btn">
              <svg className="pub-search-icon" viewBox="0 0 20 20" fill="none">
                <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.6" />
                <path
                  d="M13 13L17.25 17.25"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                />
              </svg>
              <span>Search</span>
            </span>
            <span className="pub-control-btn">Filter +</span>
            <span className="pub-control-btn pub-control-btn--scholar">
              <span>Google Scholar</span>
              <ArrowIcon className="editorial-link__arrow" />
            </span>
          </div>
        </div>

        <div className="pub-grid">
          <div className="pub-col-left">
            <div className="pub-left-stable">
              <div className="pub-year-anchor" data-pub-year-anchor>
                <span className="pub-year-indicator" data-pub-stage-indicator />
                <span className="pub-year-placeholder-box">{targetYear}</span>
              </div>

              <div className="pub-left-meta" data-pub-stage-left-meta>
                <div className="pub-neighbour-years">
                  {neighbourYears.map((yr) => (
                    <span key={yr} className="pub-year-chip">
                      {yr}
                    </span>
                  ))}
                </div>
                <span className="pub-all-years-btn">
                  <span>All years</span>
                  <ArrowIcon direction="down" className="pub-small-arrow" />
                </span>
              </div>

              <div className="pub-view-all-wrap" data-pub-stage-view-all>
                <span className="pub-view-all-link">
                  <span>View all publications</span>
                  <ArrowIcon className="editorial-link__arrow" />
                </span>
              </div>
            </div>
          </div>

          <div className="pub-col-right">
            <div className="pub-curated-list">
              {activePub && (
                <div className="pub-entry pub-entry--expanded" data-pub-stage-entry>
                  <p className="pub-journal">{activePub.journal}</p>
                  <div className="pub-title-row">
                    <h3 className="pub-title pub-title--selected">{activePub.shortTitle}</h3>
                    <ArrowIcon className="pub-entry-arrow" />
                  </div>
                  <p className="pub-authors">{formatAuthorsSummary(activePub.authors)}</p>
                  <div className="pub-actions">
                    <span className="pub-action-link">
                      <span>DOI</span>
                      <ArrowIcon className="pub-action-arrow" />
                    </span>
                    <span className="pub-action-btn">Cite +</span>
                  </div>
                </div>
              )}

              {secondaryPubs.map((pub) => (
                <div key={pub.id} className="pub-entry pub-entry--compact" data-pub-stage-entry>
                  <p className="pub-meta-line">
                    <span>{pub.year}</span>
                    <span className="pub-meta-sep">/</span>
                    <span>{pub.journal}</span>
                  </p>
                  <div className="pub-title-row">
                    <h3 className="pub-title pub-title--secondary">{pub.shortTitle}</h3>
                    <ArrowIcon className="pub-entry-arrow" />
                  </div>
                </div>
              ))}
            </div>

            <div className="pub-pagination" data-pub-stage-entry>
              <span className="pub-page-counter">
                01 / {String(totalPages).padStart(2, '0')}
              </span>
              <div className="pub-page-arrows">
                <span className="pub-page-btn">←</span>
                <span className="pub-page-btn">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
