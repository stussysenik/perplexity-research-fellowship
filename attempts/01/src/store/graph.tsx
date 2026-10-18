import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { AgentNode, Claim, Probe } from '../lib/types'
import { MOCK_QUERY, initialClaims, initialParagraphs, initialTree, probes, sources } from '../mock/graph'

export interface GraphState {
  query: string
  sources: typeof sources
  claims: Claim[]
  paragraphs: typeof initialParagraphs
  tree: AgentNode[]
  probes: Probe[]
  appliedProbes: string[]
  selectedClaimId: string | null
  selectedNodeId: string | null
  selectedSourceId: string | null
  collapsed: Record<string, boolean>
  activeVariant: Record<string, number>
  streaming: { claimId: string; variantIdx: number; shown: number } | null
  forks: string[]
}

export type Action =
  | { t: 'select-claim'; id: string | null }
  | { t: 'select-node'; id: string | null }
  | { t: 'select-source'; id: string | null }
  | { t: 'toggle-node'; id: string }
  | { t: 'regen'; claimId: string }
  | { t: 'stream-tick' }
  | { t: 'probe'; id: string }
  | { t: 'unprobe'; id: string }
  | { t: 'fork'; query: string }
  | { t: 'fork-claim'; claimId: string }
  | { t: 'challenge'; claimId: string }

const clamp = (v: number) => Math.max(0.02, Math.min(0.97, Math.round(v * 100) / 100))

export function findClaim(claims: Claim[], id: string): Claim | undefined {
  return claims.find((c) => c.id === id)
}

function updateClaim(claims: Claim[], id: string, fn: (c: Claim) => Claim): Claim[] {
  return claims.map((c) => (c.id === id ? fn(c) : c))
}

function updateNodeDeep(nodes: AgentNode[], id: string, fn: (n: AgentNode) => AgentNode): AgentNode[] {
  return nodes.map((n) => (n.id === id ? fn(n) : { ...n, children: updateNodeDeep(n.children, id, fn) }))
}

function appendNodeDeep(nodes: AgentNode[], parentId: string, node: AgentNode): AgentNode[] {
  return updateNodeDeep(nodes, parentId, (n) => ({ ...n, children: [...n.children, node] }))
}

function pruneNodeDeep(nodes: AgentNode[], id: string): AgentNode[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, children: pruneNodeDeep(n.children, id) }))
}

export function findNode(nodes: AgentNode[], id: string): AgentNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n
    const hit = findNode(n.children, id)
    if (hit) return hit
  }
  return undefined
}

export function countNodes(nodes: AgentNode[]): number {
  return nodes.reduce((acc, n) => acc + 1 + countNodes(n.children), 0)
}

export const initialState: GraphState = {
  query: MOCK_QUERY,
  sources,
  claims: initialClaims,
  paragraphs: initialParagraphs,
  tree: initialTree,
  probes,
  appliedProbes: [],
  selectedClaimId: null,
  selectedNodeId: null,
  selectedSourceId: null,
  collapsed: {},
  activeVariant: {},
  streaming: null,
  forks: [],
}

function reducer(state: GraphState, action: Action): GraphState {
  switch (action.t) {
    case 'select-claim':
      return {
        ...state,
        selectedClaimId: action.id,
        selectedSourceId: null,
      }
    case 'select-node':
      return { ...state, selectedNodeId: action.id }
    case 'select-source':
      return { ...state, selectedSourceId: action.id === state.selectedSourceId ? null : action.id }
    case 'toggle-node':
      return { ...state, collapsed: { ...state.collapsed, [action.id]: !state.collapsed[action.id] } }
    case 'regen': {
      const claim = findClaim(state.claims, action.claimId)
      if (!claim || !claim.variants?.length || state.streaming) return state
      const idx = ((state.activeVariant[claim.id] ?? -1) + 1) % claim.variants.length
      return {
        ...state,
        streaming: { claimId: claim.id, variantIdx: idx, shown: 0 },
      }
    }
    case 'stream-tick': {
      if (!state.streaming) return state
      const claim = findClaim(state.claims, state.streaming.claimId)
      const variant = claim?.variants?.[state.streaming.variantIdx]
      if (!claim || !variant) return { ...state, streaming: null }
      const shown = Math.min(variant.text.length, state.streaming.shown + 4)
      if (shown >= variant.text.length) {
        return {
          ...state,
          streaming: null,
          activeVariant: { ...state.activeVariant, [claim.id]: state.streaming.variantIdx },
          claims: updateClaim(state.claims, claim.id, (c) => ({
            ...c,
            text: variant.text,
            confidence: variant.confidence,
            status: variant.status,
            provenance: variant.provenance,
            hand: variant.hand,
          })),
        }
      }
      return { ...state, streaming: { ...state.streaming, shown } }
    }
    case 'probe': {
      if (state.appliedProbes.includes(action.id)) return state
      const probe = state.probes.find((p) => p.id === action.id)
      if (!probe) return state
      let claims = state.claims
      for (const d of probe.deltas) {
        claims = updateClaim(claims, d.claimId, (c) => ({ ...c, confidence: clamp(c.confidence + d.delta) }))
      }
      for (const v of probe.variants) {
        claims = updateClaim(claims, v.claimId, (c) => ({ ...c, variants: [...(c.variants ?? []), v.variant] }))
      }
      let tree = state.tree
      for (const b of probe.branches) {
        tree = appendNodeDeep(tree, b.parentId, b.node)
      }
      return { ...state, claims, tree, appliedProbes: [...state.appliedProbes, action.id] }
    }
    case 'unprobe': {
      if (!state.appliedProbes.includes(action.id)) return state
      const probe = state.probes.find((p) => p.id === action.id)
      if (!probe) return state
      let claims = state.claims
      for (const d of probe.deltas) {
        claims = updateClaim(claims, d.claimId, (c) => ({ ...c, confidence: clamp(c.confidence - d.delta) }))
      }
      for (const v of probe.variants) {
        claims = updateClaim(claims, v.claimId, (c) => ({
          ...c,
          variants: (c.variants ?? []).filter((x) => x.addedBy !== probe.id),
        }))
      }
      let tree = state.tree
      for (const b of probe.branches) {
        tree = pruneNodeDeep(tree, b.node.id)
      }
      return {
        ...state,
        claims,
        tree,
        appliedProbes: state.appliedProbes.filter((id) => id !== action.id),
      }
    }
    case 'fork': {
      const label = action.query.trim()
      if (!label) return state
      const id = `F${state.forks.length + 1}`
      return {
        ...state,
        forks: [...state.forks, id],
        tree: [
          ...state.tree,
          {
            id,
            kind: 'F',
            label: `Forked inquiry: “${label}”`,
            detail: 'Sibling plate queued — the reasoning engine re-runs on the forked scope. In this prototype the fork registers as a first-class node in the execution tree.',
            status: 'accepted',
            children: [],
          },
        ],
      }
    }
    case 'fork-claim': {
      const claim = findClaim(state.claims, action.claimId)
      if (!claim) return state
      const id = `F${state.forks.length + 1}`
      return {
        ...state,
        forks: [...state.forks, id],
        tree: [
          ...state.tree,
          {
            id,
            kind: 'F',
            label: `Fork of claim ${claim.id}: “${claim.text.slice(0, 52)}…”`,
            detail: 'Claim isolated for counter-inquiry. Surrounding context preserved; fork re-queries only this segment.',
            status: 'accepted',
            children: [],
          },
        ],
      }
    }
    case 'challenge': {
      return {
        ...state,
        claims: updateClaim(state.claims, action.claimId, (c) => ({
          ...c,
          confidence: clamp(c.confidence * 0.72),
          hand: `${c.hand ? c.hand + ' · ' : ''}challenged by reader — docked without counter-evidence.`,
        })),
      }
    }
  }
}

interface GraphContextValue {
  state: GraphState
  dispatch: React.Dispatch<Action>
}

const GraphContext = createContext<GraphContextValue | null>(null)

export function GraphProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!state.streaming) return
    const timer = window.setTimeout(() => dispatch({ t: 'stream-tick' }), 22)
    return () => window.clearTimeout(timer)
  }, [state.streaming])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dispatch({ t: 'select-claim', id: null })
        dispatch({ t: 'select-node', id: null })
        dispatch({ t: 'select-source', id: null })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <GraphContext.Provider value={value}>{children}</GraphContext.Provider>
}

export function useGraph(): GraphContextValue {
  const ctx = useContext(GraphContext)
  if (!ctx) throw new Error('useGraph outside GraphProvider')
  return ctx
}
