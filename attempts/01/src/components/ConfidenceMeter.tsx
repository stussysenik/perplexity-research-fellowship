export function ConfidenceMeter({ confidence, cells = 12 }: { confidence: number; cells?: number }) {
  const filled = Math.round(confidence * cells)
  return (
    <span
      className="inline-flex items-center gap-[2px]"
      role="img"
      aria-label={`confidence ${confidence.toFixed(2)}`}
    >
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className={`h-[9px] w-[3px] ${i < filled ? 'bg-ink' : 'bg-ink/15'}`} />
      ))}
      <span className="ml-1.5 font-mono text-[10px] tabular-nums">{confidence.toFixed(2)}</span>
    </span>
  )
}
