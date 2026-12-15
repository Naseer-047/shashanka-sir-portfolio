import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useHeroAboutTransition } from './animations/transitions/useHeroAboutTransition'
import { useBooksContactTransition } from './animations/transitions/usePublicationsBooksTransition'
import { Navbar } from './components/layout/Navbar'
import { getAvailableYears, getLatestYear, PUBLICATIONS } from './data/publicationsData'
import { SmoothScrollProvider } from './providers/SmoothScrollProvider'
import { About } from './sections/About/About'
import { Books } from './sections/Books/Books'
import { Contact } from './sections/Contact/Contact'
import { Hero } from './sections/Hero/Hero'
import { Publications } from './sections/Publications/Publications'
import { PublicationsArchivePage } from './sections/Publications/PublicationsArchivePage'
import { PublicationsStageFrame } from './sections/Publications/PublicationsStageFrame'
import { Research } from './sections/Research/Research'

function PortfolioHome({
  activeDomainFilter,
  setActiveDomainFilter,
  onOpenArchiveRoute,
  restoreScrollYRef,
}: {
  activeDomainFilter: string | null
  setActiveDomainFilter: (slug: string | null) => void
  onOpenArchiveRoute: () => void
  restoreScrollYRef: React.RefObject<number | null>
}) {
  const navRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const booksContactStageRef = useRef<HTMLDivElement | null>(null)
  const heroParallaxEnabledRef = useRef(true)
  const archiveSettledRef = useRef(false)
  const researchSettledRef = useRef(false)
  const booksSettledRef = useRef(false)

  const stageFeatured = useMemo(() => {
    const list = activeDomainFilter
      ? PUBLICATIONS.filter((p) => p.researchDomains.includes(activeDomainFilter))
      : PUBLICATIONS
    return list.length > 0 ? list : PUBLICATIONS
  }, [activeDomainFilter])

  const stageTargetYear = useMemo(() => getLatestYear(stageFeatured), [stageFeatured])
  const stageAvailableYears = useMemo(() => getAvailableYears(stageFeatured), [stageFeatured])

  const { scrollToSection } = useHeroAboutTransition({
    stageRef,
    heroParallaxEnabledRef,
    archiveSettledRef,
    researchSettledRef,
    publicationsTargetYear: stageTargetYear,
  })

  useBooksContactTransition({
    stageRef: booksContactStageRef,
    booksSettledRef,
  })

  // Restore scroll position when returning from /publications archive route
  useEffect(() => {
    const savedY = restoreScrollYRef.current
    if (savedY !== null) {
      restoreScrollYRef.current = null
      const timer = window.setTimeout(() => {
        window.scrollTo({ top: savedY, behavior: 'auto' })
      }, 120)
      return () => window.clearTimeout(timer)
    }
  }, [restoreScrollYRef])

  const handleOpenRelatedPublications = useCallback(
    (slug: string) => {
      setActiveDomainFilter(slug)
      requestAnimationFrame(() => {
        scrollToSection('#publications')
      })
    },
    [scrollToSection, setActiveDomainFilter],
  )

  return (
    <div id="top" className="hero-shell">
      <a href="#hero-main" className="skip-link">
        Skip to main content
      </a>

      <Navbar ref={navRef} onNavigate={scrollToSection} />

      <main id="hero-main">
        <div ref={stageRef} className="hero-about-stage" data-hero-about-stage>
          <Hero
            navRef={navRef}
            parallaxEnabledRef={heroParallaxEnabledRef}
            onNavigate={scrollToSection}
          />
          <About settleFlagRef={archiveSettledRef} />
          <Research
            settledRef={researchSettledRef}
            onOpenRelatedPublications={handleOpenRelatedPublications}
          />
          <PublicationsStageFrame
            featured={stageFeatured}
            targetYear={stageTargetYear}
            availableYears={stageAvailableYears}
          />
        </div>

        <div ref={booksContactStageRef} className="books-contact-stage" data-books-contact-stage>
          <Publications
            activeDomainFilter={activeDomainFilter}
            onChangeDomainFilter={setActiveDomainFilter}
            onOpenArchiveRoute={onOpenArchiveRoute}
          />
          <Books settledRef={booksSettledRef} />
          <Contact onBackToTop={() => scrollToSection('#top')} />
        </div>
      </main>
    </div>
  )
}

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')

function isPublicationsPathname() {
  if (typeof window === 'undefined') return false
  const p = window.location.pathname.replace(/\/$/, '')
  return p === `${BASE_PATH}/publications` || p === '/publications'
}

export function App() {
  const [route, setRoute] = useState<'home' | 'publications'>(() =>
    isPublicationsPathname() ? 'publications' : 'home',
  )
  const [activeDomainFilter, setActiveDomainFilter] = useState<string | null>(null)
  const restoreScrollYRef = useRef<number | null>(null)
  const archiveNavRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onPopState = () => {
      setRoute(isPublicationsPathname() ? 'publications' : 'home')
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Solid off-white navbar with Publications active on /publications route
  useEffect(() => {
    if (route !== 'publications') return
    const nav = archiveNavRef.current
    if (nav) {
      nav.dataset.theme = 'light'
      nav.dataset.surface = 'solid'
      const pubLink = nav.querySelector<HTMLElement>('[data-nav-item="publications"]')
      if (pubLink) pubLink.dataset.active = 'true'
    }
  }, [route])

  const openArchiveRoute = useCallback(() => {
    restoreScrollYRef.current = window.scrollY
    window.history.pushState({}, '', `${BASE_PATH}/publications`)
    setRoute('publications')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const backToPortfolio = useCallback(() => {
    window.history.pushState({}, '', `${BASE_PATH}/`)
    setRoute('home')
  }, [])

  return (
    <SmoothScrollProvider enabled={route === 'home'}>
      {route === 'publications' ? (
        <div className="hero-shell">
          <Navbar
            ref={archiveNavRef}
            onNavigate={(href) => {
              if (href === '#publications') return
              restoreScrollYRef.current = 0
              backToPortfolio()
            }}
          />
          <PublicationsArchivePage
            activeDomainFilter={activeDomainFilter}
            onChangeDomainFilter={setActiveDomainFilter}
            onBackToPortfolio={backToPortfolio}
          />
        </div>
      ) : (
        <PortfolioHome
          activeDomainFilter={activeDomainFilter}
          setActiveDomainFilter={setActiveDomainFilter}
          onOpenArchiveRoute={openArchiveRoute}
          restoreScrollYRef={restoreScrollYRef}
        />
      )}
    </SmoothScrollProvider>
  )
}

export default App
