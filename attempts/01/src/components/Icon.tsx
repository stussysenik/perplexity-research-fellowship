const paths: Record<string, string> = {
  regen: 'M4 10a6 6 0 0 1 10.5-4M16 10a6 6 0 0 1-10.5 4M14 2v4h-4M6 18v-4h4',
  fork:
    'M6 3v6a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3V3M14 9l3 3-3 3M6 9l3 3-3 3',
  flag: 'M5 3v18M5 4h11l-2.5 4L16 12H5',
  close: 'M5 5l10 10M15 5L5 15',
}

export function Icon({ name, size = 12 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
