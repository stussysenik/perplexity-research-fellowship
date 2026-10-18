import type { AgentNode } from '../lib/types'
import { useGraph } from '../store/graph'

const KIND_TITLE: Record<string, string> = {
  D: 'decompose',
  Q: 'query issued',
  R: 'read',
  V: 'verify',
  P: 'pruned',
  C: 'conflict',
  B: 'branch',
  F: 'fork',
}

function NodeRow({ node, depth }: { node: AgentNode; depth: number }) {
  const { state, dispatch } = useGraph()
  const selected = state.selectedNodeId === node.id
  const collapsed = state.collapsed[node.id]
  const hasChildren = node.children.length > 0

  return (
    <div>
      <div style={{ paddingLeft: depth * 18 }} className="flex items-center gap-1.5 py-[2px]">
        {hasChildren ? (
          <button
            onClick={() => dispatch({ t: 'toggle-node', id: node.id })}
            aria-label={collapsed ? `Expand ${node.id}` : `Collapse ${node.id}`}
            className="w-3.5 shrink-0 font-mono text-[9px] leading-none text-ink/60 hover:text-ink"
          >
            {collapsed ? '▸' : '▾'}
          </button>
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <button
          onClick={() => dispatch({ t: 'select-node', id: node.id })}
          title={KIND_TITLE[node.kind]}
          className={`flex min-w-0 flex-1 items-center gap-2 text-left transition-colors ${
            selected ? 'bg-ink/[0.05]' : 'hover:bg-ink/[0.03]'
          }`}
        >
          <span
            className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center border font-mono text-[9.5px] ${
              selected ? 'border-ink bg-ink text-paper' : 'border-rule2'
            }`}
          >
            {node.kind}
          </span>
          <span
            className={`min-w-0 flex-1 truncate font-serif text-[12.5px] leading-snug ${
              node.status === 'pruned' ? 'text-ink/45 line-through' : ''
            }`}
          >
            {node.label}
          </span>
          <span className="shrink-0 font-mono text-[9.5px] tracking-[0.08em] text-ink/55">
            {node.status === 'pruned' ? 'PRUNED' : node.status === 'contested' ? '◆' : node.confidence?.toFixed(2) ?? ''}
          </span>
        </button>
      </div>
      {!collapsed && hasChildren && (
        <div className="ml-[8px] border-l border-rule">
          {node.children.map((child) => (
            <NodeRow key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function AgentTree() {
  const { state } = useGraph()
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
      {state.tree.map((node) => (
        <NodeRow key={node.id} node={node} depth={0} />
      ))}
    </div>
  )
}
