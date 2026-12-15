import { useEffect, useRef } from 'react'
import { gsap } from '../../animations/gsap'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

interface RollingYearProps {
  year: number
  className?: string
  showIndicator?: boolean
}

export function RollingYear({ year, className, showIndicator = true }: RollingYearProps) {
  const prevYearRef = useRef(year)
  const reelRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null, null])
  const yearStr = String(year).padStart(4, '0').slice(0, 4)

  // Position reels on initial mount without animation
  useEffect(() => {
    const initialDigits = String(year).padStart(4, '0').slice(0, 4).split('').map(Number)
    initialDigits.forEach((d, i) => {
      const el = reelRefs.current[i]
      if (el) {
        gsap.set(el, { yPercent: -d * 10 })
      }
    })
    prevYearRef.current = year
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Animate ONLY digits that actually change
  useEffect(() => {
    const prev = prevYearRef.current
    if (prev === year) return

    const prevDigits = String(prev).padStart(4, '0').slice(0, 4).split('').map(Number)
    const nextDigits = String(year).padStart(4, '0').slice(0, 4).split('').map(Number)

    nextDigits.forEach((nextD, idx) => {
      if (prevDigits[idx] === nextD) return
      const el = reelRefs.current[idx]
      if (!el) return

      gsap.to(el, {
        yPercent: -nextD * 10,
        duration: 0.56,
        delay: idx * 0.035,
        ease: 'power3.inOut',
        overwrite: 'auto',
      })
    })

    prevYearRef.current = year
  }, [year])

  return (
    <div className={className ? `pub-year-display ${className}` : 'pub-year-display'}>
      {showIndicator && (
        <span className="pub-year-indicator" data-pub-year-indicator aria-hidden="true" />
      )}
      <span className="sr-only">{yearStr}</span>
      <span className="pub-year-digits" aria-hidden="true">
        {[0, 1, 2, 3].map((slot) => (
          <span key={slot} className="pub-digit-mask">
            <span className="pub-digit-exit" data-pub-year-digit={slot}>
              <span
                ref={(el) => {
                  reelRefs.current[slot] = el
                }}
                className="pub-digit-reel"
              >
                {DIGITS.map((d) => (
                  <span key={d} className="pub-digit-cell">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          </span>
        ))}
      </span>
    </div>
  )
}
