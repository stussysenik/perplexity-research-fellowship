import { countNodes, findClaim, useGraph } from '../store/graph'

export function StatusBar() {
  const { state } = useGraph()
  const selected = state.selectedClaimId ? findClaim(state.claims, state.selectedClaimId) : undefined
  const streamingClaim = state.streaming ? findClaim(state.claims, state.streaming.claimId) : undefined
  const streamingVariant = streamingClaim?.variants?.[state.streaming!.variantIdx]
  const pct = streamingVariant ? Math.round((state.streaming!.shown / streamingVariant.text.length) * 100) : 0

  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-rule2 bg-paper2 px-5 py-1.5 font-mono text-[9.5px] tracking-[0.12em] text-hand">
      <span>
        SELECTION {selected ? selected.id : '—'}
        {selected ? ` · ${selected.status.toUpperCase()} · CONF ${selected.confidence.toFixed(2)}` : ''}
      </span>
      <span>
        {state.streaming
          ? `STREAM ● REGEN ${state.streaming.claimId} (${pct}%)`
          : 'STREAM IDLE'}{' '}
        · PROBES {state.appliedProbes.length}/{state.probes.length} ACTIVE
      </span>
      <span>
        SOURCES {state.sources.length} · CLAIMS {state.claims.length} · NODES {countNodes(state.tree)} · FORKS{' '}
        {state.forks.length}
      </span>
    </footer>
  )
}
