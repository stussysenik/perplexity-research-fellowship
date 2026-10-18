export type Stance = 'supports' | 'partial' | 'contradicts'
export type Tier = 'primary' | 'secondary' | 'commercial' | 'tertiary'
export type ClaimStatus = 'verified' | 'contested' | 'unsupported'

export type NodeKind = 'D' | 'Q' | 'R' | 'V' | 'P' | 'C' | 'B' | 'F'
export type NodeStatus = 'accepted' | 'pruned' | 'contested'

export interface Source {
  id: string
  title: string
  publisher: string
  date: string
  tier: Tier
  url: string
  snippet: string
}

export interface ProvenanceRef {
  sourceId: string
  stance: Stance
  note?: string
}

export interface Claim {
  id: string
  text: string
  confidence: number
  status: ClaimStatus
  provenance: ProvenanceRef[]
  variants?: Claim[]
  hand?: string
  addedBy?: string
}

export interface Paragraph {
  id: string
  numeral: string
  heading: string
  claimIds: string[]
}

export interface AgentNode {
  id: string
  kind: NodeKind
  label: string
  detail?: string
  status: NodeStatus
  confidence?: number
  children: AgentNode[]
  sourceRefs?: string[]
  discarded?: string[]
  math?: string[]
}

export interface Probe {
  id: string
  label: string
  deltas: { claimId: string; delta: number }[]
  variants: { claimId: string; variant: Claim }[]
  branches: { parentId: string; node: AgentNode }[]
}
