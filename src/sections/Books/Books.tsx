import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { Flip } from 'gsap/Flip'
import { gsap } from '../../animations/gsap'
import { ArrowIcon } from '../../components/common/ArrowIcon'
import { BOOKS, type BookRecord } from '../../data/booksData'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { HardcoverBook } from './HardcoverBook'
import './Books.css'

gsap.registerPlugin(Flip)

const TOTAL_STR = String(BOOKS.length).padStart(2, '0')
const HEADING_CHARS = Array.from('BOOKS')

function pad2(n: number) {
  return String(n + 1).padStart(2, '0')
}

interface BooksProps {
  settledRef: RefObject<boolean>
}

export function Books({ settledRef }: BooksProps) {
  // Ordered shelf indices: order[0] = featured, order[1..3] = 3 visible thumbnails
  const [order, setOrder] = useState<number[]>(() => BOOKS.map((_, i) => i))
  const [displayBookIndex, setDisplayBookIndex] = useState<number>(0)

  const shelfRef = useRef<HTMLDivElement | null>(null)
  const featuredTiltRef = useRef<HTMLDivElement | null>(null)
  const featuredWrapRef = useRef<HTMLDivElement | null>(null)

  const titleRef = useRef<HTMLHeadingElement | null>(null)
  const descRef = useRef<HTMLParagraphElement | null>(null)
  const metaWrapRef = useRef<HTMLDivElement | null>(null)
  const counterNumRef = useRef<HTMLSpanElement | null>(null)

  const pendingFlipStateRef = useRef<Flip.FlipState | null>(null)
  const incomingBookIdRef = useRef<string | null>(null)
  const isAnimatingRef = useRef(false)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)

  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  const featuredIdx = order[0]
  const thumbIndices = order.slice(1, 4)
  const featuredBook = BOOKS[featuredIdx]
  const displayBook: BookRecord = BOOKS[displayBookIndex] ?? featuredBook

  // Preload featured + 3 visible thumbnails + next upcoming cover
  useEffect(() => {
    const preloadIndices = order.slice(0, 5)
    preloadIndices.forEach((idx) => {
      const img = new Image()
      img.src = BOOKS[idx].coverImage
    })
  }, [order])

  // Subtle 2.5deg 3D tilt on featured hardcover hover (fine pointer desktop only)
  useEffect(() => {
    const wrap = featuredWrapRef.current
    const tilt = featuredTiltRef.current
    if (!wrap || !tilt || !hasFinePointer) return

    const rx = gsap.quickTo(tilt, 'rotateX', { duration: 0.45, ease: 'power3.out' })
    const ry = gsap.quickTo(tilt, 'rotateY', { duration: 0.45, ease: 'power3.out' })

    const onMove = (event: PointerEvent) => {
      if (!settledRef.current || isAnimatingRef.current || event.pointerType === 'touch') return
      const rect = wrap.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      ry(Math.max(-1, Math.min(1, nx)) * 2.5)
      rx(Math.max(-1, Math.min(1, -ny)) * 2.5)
    }

    const onLeave = () => {
      rx(0)
      ry(0)
    }

    wrap.addEventListener('pointermove', onMove, { passive: true })
    wrap.addEventListener('pointerleave', onLeave)
    return () => {
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(tilt)
    }
  }, [hasFinePointer, settledRef])

  // Execute GSAP Flip book exchange right after React updates book slot placement
  useLayoutEffect(() => {
    const state = pendingFlipStateRef.current
    if (!state || !shelfRef.current) return
    pendingFlipStateRef.current = null

    const incomingId = incomingBookIdRef.current

    Flip.from(state, {
      duration: 0.86,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      scale: true,
      onStart: () => {
        if (incomingId && shelfRef.current) {
          const incomingEl = shelfRef.current.querySelector<HTMLElement>(
            `[data-flip-id="${incomingId}"]`,
          )
          if (incomingEl) incomingEl.style.zIndex = '40'
        }
      },
      onComplete: () => {
        if (incomingId && shelfRef.current) {
          const incomingEl = shelfRef.current.querySelector<HTMLElement>(
            `[data-flip-id="${incomingId}"]`,
          )
          if (incomingEl) incomingEl.style.zIndex = ''
        }
        isAnimatingRef.current = false
      },
    })
  }, [order])

  const animateTextSwap = useCallback((nextBookIdx: number, direction: 1 | -1) => {
    const targets = [
      titleRef.current,
      descRef.current,
      metaWrapRef.current,
      counterNumRef.current,
    ].filter(Boolean) as HTMLElement[]

    if (targets.length === 0) {
      setDisplayBookIndex(nextBookIdx)
      return
    }

    gsap.killTweensOf(targets)
    gsap
      .timeline()
      .to(targets, {
        yPercent: direction === 1 ? -105 : 105,
        opacity: 0,
        duration: 0.22,
        stagger: 0.02,
        ease: 'power2.in',
        onComplete: () => {
          setDisplayBookIndex(nextBookIdx)
          gsap.set(targets, { yPercent: direction === 1 ? 105 : -105, opacity: 0 })
        },
      })
      .to(
        targets,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.03,
          ease: 'power3.out',
        },
        0.26,
      )
  }, [])

  // Exchange clicked thumbnail with featured book via GSAP Flip
  const handleThumbnailClick = useCallback(
    (thumbSlotPos: number) => {
      if (!settledRef.current || isAnimatingRef.current || !shelfRef.current) return
      isAnimatingRef.current = true

      const flipTargets = shelfRef.current.querySelectorAll('[data-flip-id]')
      pendingFlipStateRef.current = Flip.getState(flipTargets)

      const nextFeaturedIdx = order[thumbSlotPos]
      incomingBookIdRef.current = BOOKS[nextFeaturedIdx].id

      const nextOrder = [...order]
      nextOrder[0] = order[thumbSlotPos]
      nextOrder[thumbSlotPos] = order[0]

      animateTextSwap(nextFeaturedIdx, 1)
      setOrder(nextOrder)
    },
    [animateTextSwap, order, settledRef],
  )

  // Cycle forward / backward through all verified books
  const handleStep = useCallback(
    (direction: 1 | -1) => {
      if (!settledRef.current || isAnimatingRef.current || !shelfRef.current) return
      isAnimatingRef.current = true

      const flipTargets = shelfRef.current.querySelectorAll('[data-flip-id]')
      pendingFlipStateRef.current = Flip.getState(flipTargets)

      const nextOrder =
        direction === 1
          ? [...order.slice(1), order[0]]
          : [order[order.length - 1], ...order.slice(0, -1)]

      const nextFeaturedIdx = nextOrder[0]
      incomingBookIdRef.current = BOOKS[nextFeaturedIdx].id

      animateTextSwap(nextFeaturedIdx, direction)
      setOrder(nextOrder)
    },
    [animateTextSwap, order, settledRef],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      handleStep(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      handleStep(-1)
    }
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    dragStartRef.current = { x: event.clientX, y: event.clientY }
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = dragStartRef.current
    dragStartRef.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      handleStep(dx < 0 ? 1 : -1)
    }
  }

  const peopleLabel = displayBook.role === 'Edited' ? 'Editors' : 'Authors'
  const peopleList = (displayBook.role === 'Edited' ? displayBook.editors : displayBook.authors).join(
    ', ',
  )

  return (
    <section
      id="books"
      className="books-section"
      data-books-section
      aria-labelledby="books-section-heading"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Expanding Off-White Page Overlay for Books -> Contact ("The Last Page") */}
      <div className="books-last-page-overlay" data-books-last-page aria-hidden="true" />

      {/* Swiss Editorial Academic Bookshelf Layout */}
      <div ref={shelfRef} className="books-shelf-inner">
        {/* Top-left BOOKS condensed display heading */}
        <div className="books-heading-wrap">
          <div className="books-heading-mask">
            <h2 id="books-section-heading" className="books-heading" data-books-heading>
              <span className="sr-only">BOOKS</span>
              <span className="books-heading__visual" aria-hidden="true">
                {HEADING_CHARS.map((ch, idx) => (
                  <span key={`${ch}-${idx}`} className="books-heading__char" data-books-char>
                    {ch}
                  </span>
                ))}
              </span>
            </h2>
          </div>
        </div>

        {/* 3-Column Asymmetric Bookshelf Grid sharing one bottom baseline */}
        <div className="books-grid">
          {/* COLUMN 1: Featured Physical Hardcover Book (X: 3%, W: 26%) */}
          <div ref={featuredWrapRef} className="books-col-featured" data-book-featured-slot>
            <div ref={featuredTiltRef} className="books-featured-tilt">
              <div
                className="books-flip-wrapper books-flip-wrapper--featured"
                data-flip-id={featuredBook.id}
                data-book-featured
              >
                <a
                  href={featuredBook.publisherUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="books-featured-link"
                  aria-label={`View ${featuredBook.title} on ${featuredBook.publisher}`}
                >
                  <HardcoverBook book={featuredBook} variant="featured" eager showInteriorPage />
                </a>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Featured Book Info (top) + 3 Smaller Books (bottom baseline) */}
          <div className="books-col-centre">
            <div className="books-info-block" data-books-info>
              <div className="books-mask">
                <div className="books-editorial-reveal" data-books-editorial>
                  <h3 ref={titleRef} className="books-title">
                    {displayBook.title}
                  </h3>
                </div>
              </div>

              <div className="books-mask">
                <div className="books-editorial-reveal" data-books-editorial>
                  <p ref={descRef} className="books-desc">
                    {displayBook.description}
                  </p>
                </div>
              </div>

              <div className="books-mask">
                <div className="books-link-wrap" data-books-editorial>
                  <a
                    href={displayBook.publisherUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link editorial-link--underline editorial-link--arrow books-pub-link"
                  >
                    <span className="editorial-link__label">View publication</span>
                    <ArrowIcon className="editorial-link__arrow" />
                  </a>
                </div>
              </div>
            </div>

            {/* 3 Smaller Selectable Physical Hardcover Books */}
            <div className="books-thumbnails-row" role="list" aria-label="Additional books">
              {thumbIndices.map((bookIdx, slotIdx) => {
                const book = BOOKS[bookIdx]
                return (
                  <div key={slotIdx} role="listitem" className="books-thumb-mask">
                    <div className="books-thumb-slot" data-book-thumb={slotIdx}>
                      <div
                        className="books-flip-wrapper books-flip-wrapper--thumb"
                        data-flip-id={book.id}
                      >
                        <button
                          type="button"
                          className="books-thumb-btn"
                          onClick={() => handleThumbnailClick(slotIdx + 1)}
                          aria-label={`Feature book: ${book.title}`}
                        >
                          <HardcoverBook book={book} variant="thumbnail" eager />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* COLUMN 3: Right Metadata + Custom Long SVG Arrows + Rolling Counter */}
          <aside className="books-col-meta" aria-label="Selected book details">
            <div className="books-meta-stack" data-books-meta-col>
              <div ref={metaWrapRef} className="books-meta-fields">
                <div className="books-mask">
                  <div className="books-meta-field" data-books-meta-field>
                    <span className="books-meta-label">Published by</span>
                    <span className="books-meta-value">{displayBook.publisher}</span>
                  </div>
                </div>

                <div className="books-mask">
                  <div className="books-meta-field" data-books-meta-field>
                    <span className="books-meta-label">Publication year</span>
                    <span className="books-meta-value">{displayBook.year}</span>
                  </div>
                </div>

                <div className="books-mask">
                  <div className="books-meta-field" data-books-meta-field>
                    <span className="books-meta-label">{peopleLabel}</span>
                    <span className="books-meta-value">{peopleList}</span>
                  </div>
                </div>
              </div>

              {/* Custom Long Horizontal SVG Navigation Arrows (105–115px) */}
              <div className="books-long-arrows" data-books-arrows>
                <button
                  type="button"
                  className="books-long-arrow-btn books-long-arrow-btn--prev"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous book"
                >
                  <svg
                    className="books-long-arrow-svg"
                    viewBox="0 0 116 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <g data-books-arrow-shaft="left">
                      <line
                        className="books-long-arrow-shaft"
                        x1="112"
                        y1="10"
                        x2="14"
                        y2="10"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                    <g data-books-arrow-head="left">
                      <polyline
                        className="books-long-arrow-head"
                        points="23,2 14,10 23,18"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  </svg>
                </button>

                <button
                  type="button"
                  className="books-long-arrow-btn books-long-arrow-btn--next"
                  onClick={() => handleStep(1)}
                  aria-label="Next book"
                >
                  <svg
                    className="books-long-arrow-svg"
                    viewBox="0 0 116 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <g data-books-arrow-shaft="right">
                      <line
                        className="books-long-arrow-shaft"
                        x1="4"
                        y1="10"
                        x2="102"
                        y2="10"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                    <g data-books-arrow-head="right">
                      <polyline
                        className="books-long-arrow-head"
                        points="93,2 102,10 93,18"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  </svg>
                </button>
              </div>

              {/* Dynamic Counter Below Arrows */}
              <div className="books-mask">
                <div
                  className="books-counter"
                  data-books-counter
                  aria-label={`Book ${pad2(displayBookIndex)} of ${TOTAL_STR}`}
                >
                  <span className="books-counter__mask">
                    <span ref={counterNumRef} className="books-counter__num">
                      {pad2(displayBookIndex)}
                    </span>
                  </span>
                  <span className="books-counter__sep" aria-hidden="true">
                    /
                  </span>
                  <span className="books-counter__total">{TOTAL_STR}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
