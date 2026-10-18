import { useState } from 'react'
import { useGraph } from '../store/graph'

const STANCE_GLYPH: Record<string, string> = { supports: '▲', partial: '±', contradicts: '✕' }

export function TopBar() {
  const { state, dispatch } = useGraph()
  const [draft, setDraft] = useState('')

  return (
    <header className="shrink-0 border-b border-rule2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-4">
        <h1 className="font-mono text-[13px] font-bold tracking-[0.28em]">EPISTEMIC CANVAS</h1>
        <div className="font-mono text-[10px] tracking-[0.14em] text-hand">
          PLATE 01 · SODIUM-ION vs LFP · ATTEMPT 01 · TRANSPARENT REASONING WORKSPACE
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 px-5 pb-3 pt-2">
        <p className="font-serif text-[17px] italic leading-snug">“{state.query}”</p>
        <form
          className="ml-auto flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            dispatch({ t: 'fork', query: draft })
            setDraft('')
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="fork this inquiry…"
            aria-label="Fork the inquiry with a new query"
            className="w-56 border-b border-rule2 bg-transparent px-1 py-0.5 font-mono text-[11px] placeholder:text-ink/30 focus-visible:outline-none"
          />
          <button
            type="submit"
            className="border border-ink px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] transition-colors hover:bg-ink hover:text-paper"
          >
            FORK
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-rule px-5 py-2">
        <span className="mr-1 font-mono text-[10px] tracking-[0.18em] text-hand">COUNTERFACTUAL PROBES ▸</span>
        {state.probes.map((probe) => {
          const applied = state.appliedProbes.includes(probe.id)
          return applied ? (
            <button
              key={probe.id}
              onClick={() => dispatch({ t: 'unprobe', id: probe.id })}
              title="Click to revert this probe and restore base weights"
              className="flex items-center gap-1.5 bg-ink px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-paper"
            >
              <span aria-hidden="true">{probe.label}</span>
              <span className="text-paper/70">✕ REVERT</span>
            </button>
          ) : (
            <button
              key={probe.id}
              onClick={() => dispatch({ t: 'probe', id: probe.id })}
              className="border border-rule2 px-2 py-1 font-mono text-[10px] tracking-[0.08em] transition-colors hover:bg-ink hover:text-paper"
            >
              {probe.label}
            </button>
          )
        })}
      </div>
    </header>
  )
}
