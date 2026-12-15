import { cn } from '../../utils/cn'

interface ArrowIconProps {
  direction?: 'up-right' | 'down' | 'up'
  className?: string
}

export function ArrowIcon({ direction = 'up-right', className }: ArrowIconProps) {
  return (
    <svg
      className={cn('arrow-icon', className)}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {direction === 'down' ? (
        <path
          d="M8 2.5V13.25M8 13.25L3.25 8.5M8 13.25L12.75 8.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      ) : direction === 'up' ? (
        <path
          d="M8 13.5V2.75M8 2.75L3.25 7.5M8 2.75L12.75 7.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      ) : (
        <path
          d="M3.25 12.75L12.5 3.5M12.5 3.5H5.25M12.5 3.5V10.75"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}
    </svg>
  )
}
