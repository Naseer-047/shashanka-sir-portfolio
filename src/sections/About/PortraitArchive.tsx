import type { RefObject } from 'react'
import { ARCHIVE_PHOTOS } from '../../data/archive'
import { ArchiveImage } from './ArchiveImage'

interface PortraitArchiveProps {
  settleFlagRef: RefObject<boolean>
}

export function PortraitArchive({ settleFlagRef }: PortraitArchiveProps) {
  return (
    <div className="portrait-archive" data-archive-layer>
      {ARCHIVE_PHOTOS.map((photo) => (
        <ArchiveImage key={photo.id} photo={photo} settleFlagRef={settleFlagRef} />
      ))}
    </div>
  )
}
