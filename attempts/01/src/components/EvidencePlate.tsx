import type { Source, Tier } from '../lib/types'
import { findClaim, useGraph } from '../store/graph'

const TIER_WEIGHT: Record<Tier, number> = { primary: 0.9, secondary: 0.75, commercial: 0.6, tertiary: 0.25 }

const STANCE_GLYPH: Record<string, string> = { supports: '▲', partial: '±', contradicts: '✕' }

function TierBadge({ tier }: { tier: Tier }) {
  const base = 'px-1 py-[2px] font-mono text-[8.5px] tracking-[0.16em]'
  if (tier === 'primary') return <span className={`${base} bg-ink text-paper`}>PRIMARY</span>
  if (tier === 'secondary') return <span className={`${base} border border-ink`}>SECONDARY</span>
  if (tier === 'commercial') return <span className={`${base} border border-dashed border-ink`}>COMMERCIAL</span>
  return <span className={`${base} hatch border border-rule2`}>TERTIARY</span>
}

function SourceCard({ source, focused, dimmed }: { source: Source; focused: boolean; dimmed: boolean }) {
  const { state, dispatch } = useGraph()
  const selected = state.selectedSourceId === source.id
  const citedBy = state.claims.filter((c) => c.provenance.some((p) => p.sourceId === source.id))
  const weight = TIER_WEIGHT[source.tier]
  const cells = Math.round(weight * 5)

  return (
    <article
      onClick={() => dispatch({ t: 'select-source', id: source.id })}
      className={`cursor-pointer border border-rule px-3 py-2.5 transition-colors ${
        selected ? 'border-ink bg-ink/[0.04]' : 'hover:border-rule2'
      } ${dimmed ? 'opacity-40' : ''} ${focused && !selected ? 'ring-1 ring-ink' : ''}`}
    >
      <header className="mb-1 flex items-baseline gap-2">
        <span className="font-mono text-[10px] font-bold">{source.id}</span>
        <h3 className="min-w-0 flex-1 truncate font-serif text-[13px]">{source.title}</h3>
        <TierBadge tier={source.tier} />
      </header>
      <p className="font-mono text-[9px] tracking-[0.1em] text-hand">
        {source.publisher} · {source.date} · {source.url}
      </p>
      <p className="mt-1.5 font-serif text-[12.5px] leading-relaxed">{source.snippet}</p>
      <footer className="mt-2 flex items-center gap-2 border-t border-rule pt-2">
        <span className="font-mono text-[9px] tracking-[0.14em] text-hand">CITED BY</span>
        <div className="flex flex-wrap gap-1">
          {citedBy.map((c) => {
            const pref = c.provenance.find((p) => p.sourceId === source.id)!
            return (
              <button
                key={c.id}
                onClick={(e) => {
                  e.stopPropagation()
                  dispatch({ t: 'select-claim', id: c.id })
                }}
                title={c.text}
                className={`flex items-center gap-0.5 border px-1 py-[1px] font-mono text-[9px] hover:bg-ink hover:text-paper ${
                  pref.stance === 'contradicts' ? 'hatch border-rule2' : 'border-rule'
                }`}
              >
                {c.id.replace('v:', '')}
                <span aria-label={pref.stance}>{STANCE_GLYPH[pref.stance]}</span>
              </button>
            )
          })}
        </div>
        <span
          className="ml-auto inline-flex items-center gap-[2px]"
          role="img"
          aria-label={`tier weight ${weight.toFixed(2)}`}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={`h-[8px] w-[3px] ${i < cells ? 'bg-ink' : 'bg-ink/15'}`} />
          ))}
        </span>
      </footer>
    </article>
  )
}

export function EvidencePlate() {
  const { state } = useGraph()
  const selectedClaim = state.selectedClaimId ? findClaim(state.claims, state.selectedClaimId) : undefined
  const focused = new Set(selectedClaim?.provenance.map((p) => p.sourceId))
  const sorted = [...state.sources].sort(
    (a, b) => Number(focused.has(b.id)) - Number(focused.has(a.id)),
  )

  return (
    <section className="min-h-0 min-w-0 flex-1 lg:overflow-y-auto">
      <header className="sticky top-0 z-10 border-b border-rule bg-paper px-4 py-2.5">
        <h2 className="font-mono text-[11px] font-bold tracking-[0.26em]">EVIDENCE — {state.sources.length} SOURCES</h2>
        <p className="mt-1 font-mono text-[9px] tracking-[0.1em] text-hand">
          TIER WEIGHT · PRIMARY .90 · SECONDARY .75 · COMMERCIAL .60 · TERTIARY .25
        </p>
      </header>
      <div className="space-y-3 px-4 py-4">
        {sorted.map((s) => (
          <SourceCard key={s.id} source={s} focused={focused.has(s.id)} dimmed={selectedClaim ? !focused.has(s.id) : false} />
        ))}
      </div>
    </section>
  )
}
