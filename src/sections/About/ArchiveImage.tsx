import { useEffect, useRef, type CSSProperties } from 'react'
import { EASING } from '../../animations/easing'
import { gsap } from '../../animations/gsap'
import type { ArchivePhoto } from '../../data/archive'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../utils/cn'

interface ArchiveImageProps {
  photo: ArchivePhoto
  settleFlagRef: React.RefObject<boolean>
}

export function ArchiveImage({ photo, settleFlagRef }: ArchiveImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null)
  const hoverInnerRef = useRef<HTMLDivElement | null>(null)
  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')

  useEffect(() => {
    const frame = frameRef.current
    const inner = hoverInnerRef.current
    if (!frame || !inner) return

    if (!hasFinePointer) {
      gsap.set(inner, { x: 0, y: 0, scale: 1 })
      return
    }

    const moveX = gsap.quickTo(inner, 'x', { duration: 0.55, ease: EASING.portraitOut })
    const moveY = gsap.quickTo(inner, 'y', { duration: 0.55, ease: EASING.portraitOut })
    const scaleTo = gsap.quickTo(inner, 'scale', { duration: 0.55, ease: EASING.portraitOut })

    const handlePointerEnter = () => {
      if (!settleFlagRef.current) return
      scaleTo(1.055)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!settleFlagRef.current || event.pointerType === 'touch') return
      const rect = frame.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      moveX(Math.max(-1, Math.min(1, nx)) * 4)
      moveY(Math.max(-1, Math.min(1, ny)) * 4)
    }

    const handlePointerLeave = () => {
      scaleTo(1)
      moveX(0)
      moveY(0)
    }

    frame.addEventListener('pointerenter', handlePointerEnter)
    frame.addEventListener('pointermove', handlePointerMove, { passive: true })
    frame.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      frame.removeEventListener('pointerenter', handlePointerEnter)
      frame.removeEventListener('pointermove', handlePointerMove)
      frame.removeEventListener('pointerleave', handlePointerLeave)
      gsap.killTweensOf(inner)
    }
  }, [hasFinePointer, settleFlagRef])

  const desktopStyle = {
    '--photo-left': photo.desktop.left,
    '--photo-top': photo.desktop.top,
    '--photo-width': photo.desktop.width,
    '--photo-height': photo.desktop.height,
    '--photo-aspect': `${photo.width} / ${photo.height}`,
  } as CSSProperties

  return (
    <figure
      className={cn(
        'archive-item',
        `archive-item--${photo.id}`,
        `archive-item--mobile-${photo.mobileLayout}`,
      )}
      style={desktopStyle}
      data-archive-item={photo.id}
    >
      <div className="archive-item__motion" data-archive-motion={photo.id}>
        <div ref={frameRef} className="archive-item__frame" data-archive-mask={photo.id}>
          <div ref={hoverInnerRef} className="archive-item__hover-inner">
            <img
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="eager"
              decoding="async"
              draggable={false}
              style={{ objectPosition: photo.objectPosition }}
              className="archive-item__image"
            />
          </div>
        </div>

        <figcaption className="archive-item__caption" data-archive-caption={photo.id}>
          {photo.caption}
        </figcaption>
      </div>
    </figure>
  )
}
