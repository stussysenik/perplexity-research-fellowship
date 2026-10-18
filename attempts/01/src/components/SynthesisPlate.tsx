import { findClaim, useGraph } from '../store/graph'
import type { Claim, ProvenanceRef } from '../lib/types'
import { Icon } from './Icon'
import { ConfidenceMeter } from './ConfidenceMeter'

const STANCE_GLYPH: Record<string, string> = { supports: '▲', partial: '±', contradicts: '✕' }

function ProvChip({ ref: pref }: { ref: ProvenanceRef }) {
  const { state, dispatch } = useGraph()
  const source = state.sources.find((s) => s.id === pref.sourceId)
  const selected = state.selectedSourceId === pref.sourceId
  const contradicts = pref.stance === 'contradicts'
  return (
    <button
      onClick={() => dispatch({ t: 'select-source', id: pref.sourceId })}
      title={`${source?.publisher ?? pref.sourceId} — ${pref.stance}${pref.note ? ` · ${pref.note}` : ''}`}
      className={`flex items-center gap-1 border px-1.5 py-[2px] font-mono text-[9.5px] transition-colors ${
        contradicts ? 'hatch border-rule2' : 'border-rule'
      } ${selected ? 'bg-ink text-paper' : 'hover:bg-ink hover:text-paper'}`}
    >
      <span>{pref.sourceId}</span>
      <span aria-label={pref.stance}>{STANCE_GLYPH[pref.stance]}</span>
    </button>
  )
}

function ClaimBlock({ claim }: { claim: Claim }) {
  const { state, dispatch } = useGraph()
  const selected = state.selectedClaimId === claim.id
  const streaming = state.streaming?.claimId === claim.id
  const streamingVariant = streaming ? claim.variants?.[state.streaming!.variantIdx] : undefined
  const shownText = streaming && streamingVariant ? streamingVariant.text.slice(0, state.streaming!.shown) : claim.text
  const citedByFocus = state.selectedSourceId && claim.provenance.some((p) => p.sourceId === state.selectedSourceId)

  return (
    <article
      onClick={() => dispatch({ t: 'select-claim', id: selected ? null : claim.id })}
      className={`group relative cursor-pointer border-l-2 py-3 pl-4 pr-2 transition-colors ${
        selected ? 'border-ink bg-ink/[0.04]' : 'border-rule2 hover:bg-ink/[0.02]'
      } ${citedByFocus ? 'ring-1 ring-ink' : ''}`}
    >
      <div className="flex items-start gap-3">
        <p
          className={`min-w-0 flex-1 font-serif text-[15px] leading-[1.65] ${
            claim.status === 'unsupported' ? 'underline decoration-dashed decoration-rule2 underline-offset-4' : ''
          }`}
        >
          {shownText}
          {streaming && <span className="cursor ml-0.5 inline-block h-[14px] w-[7px] translate-y-[2px] bg-ink" />}
        </p>

        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-[2px]">
          {streaming && streamingVariant ? (
            <span className="font-mono text-[9.5px] tracking-[0.1em] text-hand">REGEN PENDING</span>
          ) : (
            <>
              <div className="flex flex-wrap justify-end gap-1">
                {claim.provenance.map((p) => (
                  <ProvChip key={p.sourceId} ref={p} />
                ))}
              </div>
              {claim.provenance.length === 0 && (
                <span className="font-mono text-[9.5px] tracking-[0.1em] text-ink/50" title="No citation attached">
                  ∅ NO SOURCE
                </span>
              )}
              <ConfidenceMeter confidence={claim.confidence} />
            </>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex items-center gap-3">
        <span
          className={`font-mono text-[9px] tracking-[0.18em] ${
            claim.status === 'contested' ? 'text-ink/75' : claim.status === 'unsupported' ? 'text-ink/60' : 'text-hand'
          }`}
        >
          {claim.status === 'contested' ? '◆ CONTESTED' : claim.status === 'unsupported' ? '∅ UNSUPPORTED' : '· VERIFIED'}
        </span>
        <div className="flex items-center gap-3 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation()
              dispatch({ t: 'regen', claimId: claim.id })
            }}
            disabled={!claim.variants?.length}
            className="flex items-center gap-1 font-mono text-[9.5px] tracking-[0.12em] text-ink/70 hover:text-ink disabled:opacity-25"
            title={claim.variants?.length ? 'Regenerate this sentence only' : 'No variants available — apply a probe'}
          >
            <Icon name="regen" /> REGENERATE
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              dispatch({ t: 'fork-claim', claimId: claim.id })
            }}
            className="flex items-center gap-1 font-mono text-[9.5px] tracking-[0.12em] text-ink/70 hover:text-ink"
            title="Fork this claim into its own counter-inquiry"
          >
            <Icon name="fork" /> FORK
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              dispatch({ t: 'challenge', claimId: claim.id })
            }}
            className="flex items-center gap-1 font-mono text-[9.5px] tracking-[0.12em] text-ink/70 hover:text-ink"
            title="Dock confidence without counter-evidence"
          >
            <Icon name="flag" /> CHALLENGE
          </button>
        </div>
      </div>

      {claim.hand && (
        <aside className="mt-1.5 border-l border-rule2 pl-3 font-serif text-[12px] italic leading-snug text-hand">
          {claim.hand}
        </aside>
      )}
    </article>
  )
}

export function SynthesisPlate() {
  const { state } = useGraph()
  return (
    <section className="plate-grid min-w-0 border-r border-rule lg:overflow-y-auto">
      <div className="mx-auto max-w-[760px] px-8 py-6">
        <header className="mb-6 flex items-baseline justify-between">
          <h2 className="font-mono text-[11px] font-bold tracking-[0.26em]">SYNTHESIS — REGENERABLE</h2>
          <span className="font-mono text-[10px] text-hand">
            {state.streaming ? 'STREAMING REGENERATION…' : 'HOVER A SENTENCE · CLICK TO TRACE'}
          </span>
        </header>

        <div className="space-y-8">
          {state.paragraphs.map((para) => (
            <section key={para.id} aria-label={para.heading}>
              <div className="mb-2 flex items-center gap-3">
                <h3 className="font-mono text-[10px] tracking-[0.24em] text-hand">
                  {para.numeral}. {para.heading}
                </h3>
                <div className="h-px flex-1 bg-rule" />
              </div>
              <div className="space-y-1">
                {para.claimIds.map((cid) => {
                  const claim = findClaim(state.claims, cid)
                  return claim ? <ClaimBlock key={claim.id} claim={claim} /> : null
                })}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-10 border-t border-rule pt-3 font-serif text-[12px] italic text-hand">
          Epistemic edit — hover any sentence to regenerate, fork, or challenge it. Absence of a provenance chip is a
          finding, not an oversight.
        </footer>
      </div>
    </section>
  )
}
