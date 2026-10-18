import { findNode, useGraph } from '../store/graph'
import { Icon } from './Icon'

function Section({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <section className="border-t border-rule px-4 py-2.5">
      <h4 className="mb-1.5 font-mono text-[9px] tracking-[0.22em] text-hand">{label}</h4>
      {children ?? <p className="font-serif text-[12px] italic text-hand">— nothing recorded.</p>}
    </section>
  )
}

export function NodeInspector() {
  const { state, dispatch } = useGraph()
  const node = state.selectedNodeId ? findNode(state.tree, state.selectedNodeId) : undefined

  return (
    <aside className="max-h-[38%] min-h-[88px] shrink-0 overflow-y-auto border-t border-rule2 bg-paper2">
      {!node ? (
        <p className="px-4 py-3 font-mono text-[10px] tracking-[0.14em] text-hand">
          INSPECTOR — SELECT A NODE TO OPEN ITS REASONING
        </p>
      ) : (
        <div>
          <header className="flex items-center justify-between bg-ink px-4 py-1.5 text-paper">
            <span className="font-mono text-[10px] tracking-[0.18em]">
              NODE {node.id} · {KIND(node.kind)}
            </span>
            <button
              onClick={() => dispatch({ t: 'select-node', id: null })}
              aria-label="Close inspector"
              className="text-paper/70 hover:text-paper"
            >
              <Icon name="close" />
            </button>
          </header>

          <Section label="LABEL">
            <p className="font-serif text-[13px] leading-snug">{node.label}</p>
          </Section>

          <Section label="WHY">{node.detail ? <p className="font-serif text-[12px] leading-relaxed">{node.detail}</p> : undefined}</Section>

          <Section label="DISCARDED">
            {node.discarded?.length ? (
              <ul className="space-y-1">
                {node.discarded.map((d, i) => (
                  <li key={i} className="font-serif text-[12px] italic line-through decoration-rule2">
                    {d}
                  </li>
                ))}
              </ul>
            ) : undefined}
          </Section>

          <Section label="CONFIDENCE MATH">
            {node.math?.length ? (
              <pre className="whitespace-pre-wrap font-mono text-[10.5px] leading-[1.7]">{node.math.join('\n')}</pre>
            ) : undefined}
          </Section>

          <Section label="SOURCES TOUCHED">
            {node.sourceRefs?.length ? (
              <div className="flex flex-wrap gap-1.5">
                {node.sourceRefs.map((sid) => (
                  <button
                    key={sid}
                    onClick={() => dispatch({ t: 'select-source', id: sid })}
                    className="border border-rule2 px-1.5 py-0.5 font-mono text-[9.5px] hover:bg-ink hover:text-paper"
                  >
                    {sid}
                  </button>
                ))}
              </div>
            ) : undefined}
          </Section>
        </div>
      )}
    </aside>
  )
}

function KIND(kind: string): string {
  const map: Record<string, string> = {
    D: 'DECOMPOSE',
    Q: 'QUERY',
    R: 'READ',
    V: 'VERIFY',
    P: 'PRUNE',
    C: 'CONFLICT',
    B: 'BRANCH',
    F: 'FORK',
  }
  return map[kind] ?? kind
}
