const PATHS = {
  list: 'M4 6h16M4 12h16M4 18h10',
  save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  export: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7',
  undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 015 5v1',
  redo: 'M15 7l5 5-5 5M20 12H10a5 5 0 00-5 5v1',
  minus: 'M6 12h12',
  plus: 'M12 6v12M6 12h12',
  close: 'M6 6l12 12M18 6L6 18',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
} as const

interface IconProps {
  name: keyof typeof PATHS
  className?: string
}

export function Icon({ name, className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'more' ? 2.8 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
