import type { BookRecord } from '../../data/booksData'
import { cn } from '../../utils/cn'

interface HardcoverBookProps {
  book: BookRecord
  variant: 'featured' | 'thumbnail'
  eager?: boolean
  showInteriorPage?: boolean
  className?: string
}

export function HardcoverBook({
  book,
  variant,
  eager = true,
  showInteriorPage = false,
  className,
}: HardcoverBookProps) {
  return (
    <div
      className={cn(
        'hc-book',
        variant === 'featured' ? 'hc-book--featured' : 'hc-book--thumbnail',
        className,
      )}
    >
      {/* Multi-layer realistic contact + soft directional cast shadow */}
      <span className="hc-book__shadow" aria-hidden="true" />

      {/* Off-white interior page revealed during Books -> Contact ("The Last Page") */}
      {showInteriorPage && (
        <div className="hc-book__interior-page" data-book-interior-page aria-hidden="true" />
      )}

      {/* Physical right page-block thickness */}
      <span className="hc-book__page-edge" aria-hidden="true" />

      {/* Front hardcover board (rotates around left spine during Paper-to-Hardcover & The Last Page) */}
      <div
        className="hc-book__cover-board"
        data-book-cover-board={variant === 'featured' ? 'featured' : undefined}
      >
        <img
          src={book.coverImage}
          width={680}
          height={960}
          alt={`${book.title}${book.subtitle ? `: ${book.subtitle}` : ''} hardcover`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="hc-book__artwork"
        />

        {/* Physical left spine shadow, recessed binding groove, and subtle upper-left lighting */}
        <span className="hc-book__spine-groove" aria-hidden="true" />
        <span className="hc-book__lighting" aria-hidden="true" />
      </div>
    </div>
  )
}
