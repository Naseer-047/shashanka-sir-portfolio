import { useEffect, useRef } from 'react'
import { SVG, type Path, type Svg } from '@svgdotjs/svg.js'
import { PROFESSOR } from '../../data/professor'
import { cn } from '../../utils/cn'

const S_PATH =
  'M32.2 2H17.5C7.9 2 2 7.8 2 16.4C2 24.4 7.3 29.1 17.8 30.8L23.5 31.7C28.8 32.5 31.3 34.4 31.3 37.6C31.3 40.9 28.4 42.9 22.8 42.9C16.7 42.9 13.2 40.4 11.9 35.8H1.8C3.2 45.7 10.6 50.8 22.7 50.8C34.9 50.8 41.8 45.2 41.8 36.4C41.8 28.5 36.7 24.1 26.2 22.4L20.3 21.5C15.1 20.7 12.6 18.8 12.6 15.8C12.6 12.6 15.2 10.2 20.2 10.2H32.2V2Z'

const R_PATH =
  'M35.8 2H56.6C67.7 2 74.2 8.2 74.2 17.9C74.2 25.1 70.4 30.2 63.6 32.3L74.4 50.2H62.7L53.1 33.4H44.4C43.9 29.9 42.3 27.1 39.8 24.9H55.5C60.7 24.9 63.7 22.3 63.7 17.8C63.7 13.2 60.7 10.5 55.5 10.5H40.8V16.4H35.8V2Z'

interface LogoProps {
  className?: string
  onClick?: () => void
}

export function Logo({ className, onClick }: LogoProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null)
  const rPathRef = useRef<Path | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    host.innerHTML = ''
    const draw: Svg = SVG().addTo(host).viewbox(0, 0, 76, 52)
    draw.attr({
      width: '100%',
      height: '100%',
      'aria-hidden': 'true',
      focusable: 'false',
    })

    draw.path(S_PATH).fill('currentColor')
    const rPath = draw.path(R_PATH).fill('currentColor')
    rPathRef.current = rPath

    return () => {
      rPathRef.current = null
      draw.remove()
    }
  }, [])

  const handlePointerEnter = () => {
    if (!rPathRef.current) return
    rPathRef.current.animate(200).ease('>').transform({ translateX: 1.5 })
  }

  const handlePointerLeave = () => {
    if (!rPathRef.current) return
    rPathRef.current.animate(220).ease('>').transform({ translateX: 0 })
  }

  return (
    <a
      href="#top"
      aria-label={`${PROFESSOR.fullName} — Home`}
      className={cn('sr-logo-link', className)}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={(event) => {
        if (onClick) {
          event.preventDefault()
          onClick()
        } else {
          event.preventDefault()
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }}
    >
      <span ref={hostRef} className="sr-logo-svg-host" />
    </a>
  )
}
