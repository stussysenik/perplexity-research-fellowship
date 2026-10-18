import type { AgentNode, Claim, Paragraph, Probe, Source } from '../lib/types'

export const MOCK_QUERY = 'Will sodium-ion cells displace LFP in grid-scale storage by 2030?'

export const sources: Source[] = [
  {
    id: 'S1',
    title: 'Storage Market Outlook 2025–2035',
    publisher: 'BloombergNEF',
    date: '2025-09',
    tier: 'commercial',
    url: 'bnef.example/outlook-25',
    snippet:
      'Sodium-ion could capture 15% of new grid-scale storage deployments by 2030 as Chinese cell makers push second-chemistry lines; base case assumes cathode cost of $32/kWh at scale.',
  },
  {
    id: 'S2',
    title: 'Q3 2025 Investor Briefing — Naxtra Launch',
    publisher: 'CATL',
    date: '2025-10',
    tier: 'primary',
    url: 'catl.example/naxtra-brief',
    snippet:
      'Naxtra sodium-ion cells enter mass production Q4 2025; 175 Wh/kg cell, pack-level pricing targeted at parity with LFP by 2027. Stationary storage named first volume market.',
  },
  {
    id: 'S3',
    title: 'Batteries and Secure Energy Transitions',
    publisher: 'IEA',
    date: '2025-04',
    tier: 'secondary',
    url: 'iea.example/batteries-2025',
    snippet:
      'Sodium-ion sits 30–35% below incumbent LFP on cell energy density; deployment remains concentrated in stationary storage and entry-segment vehicles.',
  },
  {
    id: 'S4',
    title: 'Battery Value Chain Outlook',
    publisher: 'McKinsey & Co.',
    date: '2025-06',
    tier: 'commercial',
    url: 'mckinsey.example/battery-vc',
    snippet:
      'LFP cell prices are expected to hold a floor near $58/kWh through 2027; sodium-ion cathodes remain 2.4× LFP on cost-per-unit-capacity at pilot volumes.',
  },
  {
    id: 'S5',
    title: 'Cathode Degradation in Layered Sodium Oxides',
    publisher: 'Nature Energy',
    date: '2025-02',
    tier: 'primary',
    url: 'nature.example/na-cathode-fade',
    snippet:
      'Layered sodium-oxide cathodes show 22% capacity fade after 2,500 full cycles under aggressive C-rates; long-duration field data beyond 3,000 cycles is not yet published.',
  },
  {
    id: 'S6',
    title: 'Grid Storage Chemistry Tracker',
    publisher: 'SNE Research',
    date: '2025-11',
    tier: 'commercial',
    url: 'sne.example/chemistry-tracker',
    snippet:
      'We model sodium-ion at 5% of new grid storage by 2030 — the cost-parity story depends on Chinese cathode capacity that has repeatedly slipped two quarters per year.',
  },
  {
    id: 'S7',
    title: 'CATL Ships First Sodium-Ion Storage Racks',
    publisher: 'Reuters',
    date: '2025-12',
    tier: 'secondary',
    url: 'reuters.example/catl-naxtra',
    snippet:
      'Reuters confirms first commercial shipments of Naxtra racks to two provincial grid operators; shipment volumes and pricing were not disclosed.',
  },
  {
    id: 'S8',
    title: 'The Sodium Revolution Is Already Here',
    publisher: 'SodiumRevolution (Substack)',
    date: '2025-08',
    tier: 'tertiary',
    url: 'substack.example/sodium-revolution',
    snippet:
      'Sodium-ion is already cheaper than LFP on an installed basis and will dominate grid storage by 2028 — figures follow BloombergNEF and CATL deck numbers without independent analysis.',
  },
]

export const initialParagraphs: Paragraph[] = [
  { id: 'p1', numeral: 'I', heading: 'COMMERCIAL DEPLOYMENT', claimIds: ['C1.1', 'C1.2'] },
  { id: 'p2', numeral: 'II', heading: 'THE COST QUESTION', claimIds: ['C2.1', 'C2.2', 'C2.3'] },
  { id: 'p3', numeral: 'III', heading: 'PHYSICAL LIMITS', claimIds: ['C3.1', 'C3.2'] },
  { id: 'p4', numeral: 'IV', heading: 'THE FORECAST SPREAD', claimIds: ['C4.1'] },
]

export const initialClaims: Claim[] = [
  {
    id: 'C1.1',
    text: 'CATL began mass production of its Naxtra sodium-ion cells in Q4 2025, with first commercial shipments aimed at stationary storage.',
    confidence: 0.86,
    status: 'verified',
    provenance: [
      { sourceId: 'S2', stance: 'supports' },
      { sourceId: 'S7', stance: 'partial', note: 'launch confirmed; volumes undisclosed' },
    ],
    hand: 'volume figure traces to a corporate deck — treat as marketing until wire-grade confirmation.',
    variants: [
      {
        id: 'v:C1.1-a',
        text: 'CATL’s Naxtra line entered mass production in late 2025; independent shipment volumes are not yet verifiable.',
        confidence: 0.79,
        status: 'verified',
        provenance: [
          { sourceId: 'S2', stance: 'supports' },
          { sourceId: 'S7', stance: 'partial' },
        ],
        hand: 'regenerated to remove the unsourced Q4 volume framing.',
      },
    ],
  },
  {
    id: 'C1.2',
    text: 'Deployment concentrates in grid stations and entry-segment vehicles; no mainstream passenger platform has adopted the chemistry.',
    confidence: 0.74,
    status: 'verified',
    provenance: [{ sourceId: 'S3', stance: 'supports' }],
  },
  {
    id: 'C2.1',
    text: 'Sodium-ion pack costs are projected to reach $40–50/kWh by 2027, undercutting the current LFP floor.',
    confidence: 0.58,
    status: 'contested',
    provenance: [
      { sourceId: 'S1', stance: 'supports' },
      { sourceId: 'S4', stance: 'contradicts' },
      { sourceId: 'S8', stance: 'supports', note: 'tertiary — restates S1 without primary data' },
    ],
    hand: 'S8 restates S1 without primary data — laundering signal.',
    variants: [
      {
        id: 'v:C2.1-a',
        text: 'Published projections cluster between $40 and $60/kWh by 2027, but no manufacturer has disclosed verified cell-level costs.',
        confidence: 0.61,
        status: 'verified',
        provenance: [
          { sourceId: 'S1', stance: 'supports' },
          { sourceId: 'S2', stance: 'partial' },
          { sourceId: 'S4', stance: 'partial' },
        ],
        hand: 'regenerated to report the spread instead of the point estimate.',
      },
    ],
  },
  {
    id: 'C2.2',
    text: 'LFP cell prices have already fallen below $60/kWh, compressing the window in which sodium’s chemistry advantage matters.',
    confidence: 0.71,
    status: 'verified',
    provenance: [
      { sourceId: 'S4', stance: 'supports' },
      { sourceId: 'S6', stance: 'partial', note: 'SNE models LFP floor $58 — agrees within margin' },
    ],
  },
  {
    id: 'C2.3',
    text: 'On an installed-system basis, sodium-ion is already cheaper than LFP today.',
    confidence: 0.12,
    status: 'unsupported',
    provenance: [],
    hand: 'no citation attached — surfaced by the canvas, not verified. This is what laundering looks like.',
  },
  {
    id: 'C3.1',
    text: 'Best-in-class sodium-ion cells ship at 160–175 Wh/kg, roughly 65% of mainstream LFP energy density.',
    confidence: 0.82,
    status: 'verified',
    provenance: [
      { sourceId: 'S3', stance: 'supports' },
      { sourceId: 'S2', stance: 'supports' },
    ],
  },
  {
    id: 'C3.2',
    text: 'Independent cycle-life data beyond 3,000 cycles remains scarce; one peer-reviewed study reports 22% capacity fade at 2,500 cycles.',
    confidence: 0.64,
    status: 'contested',
    provenance: [{ sourceId: 'S5', stance: 'supports' }],
    hand: 'single-study basis — thin.',
  },
  {
    id: 'C4.1',
    text: 'Forecasts for sodium-ion’s share of new grid storage in 2030 range from 5% to 15%, and the dispute is unresolved in the literature.',
    confidence: 0.49,
    status: 'contested',
    provenance: [
      { sourceId: 'S1', stance: 'supports', note: 'base case 15%' },
      { sourceId: 'S6', stance: 'contradicts', note: 'models 5%' },
    ],
    variants: [
      {
        id: 'v:C4.1-a',
        text: 'No forecast provider has published a confidence interval; the 5–15% spread is assumption-driven rather than data-driven.',
        confidence: 0.44,
        status: 'contested',
        provenance: [
          { sourceId: 'S1', stance: 'partial' },
          { sourceId: 'S6', stance: 'partial' },
        ],
        hand: 'regenerated to expose the assumptions under the numbers.',
      },
    ],
  },
]

export const initialTree: AgentNode[] = [
  {
    id: 'N0',
    kind: 'D',
    label: 'Decompose into four sub-questions: deployment, cost curve, physical limits, forecast dispersion',
    detail: 'Query decomposed before retrieval. Each branch is inspectable: issued queries, pruned candidates, and discarded sources are recorded, never compressed.',
    status: 'accepted',
    children: [
      {
        id: 'N0.Q1',
        kind: 'Q',
        label: 'sodium-ion pack cost trajectory → 2027',
        detail: 'Issued with unit-price operators. First candidate query (“is sodium-ion cheaper than lithium”) returned 2.1M loose matches and was pruned for precision.',
        status: 'accepted',
        sourceRefs: ['S1', 'S4', 'S8'],
        discarded: ['“is sodium-ion cheaper than lithium” — 2.1M loose matches, low precision'],
        children: [
          {
            id: 'N0.Q1.V',
            kind: 'V',
            label: 'Down-weight S8 — restates S1 verbatim, no primary data',
            detail: 'Three sources agree on direction; S8 adds no independent data and shows the laundering signature (deck restatement). Down-weighted to tier floor.',
            status: 'accepted',
            confidence: 0.58,
            math: [
              'w(S1 commercial)  0.60 × supports',
              'w(S4 commercial)  0.60 × contradicts',
              'w(S8 tertiary)    0.25 × supports  (down-weighted)',
              'agreement 2 ▸ 1 contra, tier-weighted → 0.58 contested',
            ],
            sourceRefs: ['S1', 'S4', 'S8'],
            children: [],
          },
        ],
      },
      {
        id: 'N0.Q2',
        kind: 'Q',
        label: 'CATL Naxtra production status',
        detail: 'Corporate primary + independent wire corroboration. Volume figures unverifiable — recorded as partial, not dropped.',
        status: 'accepted',
        sourceRefs: ['S2', 'S7'],
        children: [
          {
            id: 'N0.Q2.V',
            kind: 'V',
            label: 'Corroborate launch via independent wire',
            detail: 'Reuters confirms the launch event but not the numbers. Claim keeps the corroborated core only.',
            status: 'accepted',
            confidence: 0.86,
            math: [
              'w(S2 primary)     0.90 × supports',
              'w(S7 secondary)   0.75 × partial',
              '→ 0.86 verified',
            ],
            sourceRefs: ['S2', 'S7'],
            children: [],
          },
        ],
      },
      {
        id: 'N0.Q3',
        kind: 'Q',
        label: 'sodium-ion cycle-life degradation evidence',
        detail: 'Peer-review index only; vendor whitepapers excluded by policy.',
        status: 'accepted',
        sourceRefs: ['S5', 'S3'],
        children: [
          {
            id: 'N0.Q3.V',
            kind: 'V',
            label: 'Single-study basis — flag provenance as thin',
            detail: 'No independent replication found. Claim retained but marked thin rather than silently strengthened.',
            status: 'accepted',
            confidence: 0.64,
            math: [
              'w(S5 primary)     0.90 × supports',
              'no independent replication found',
              '→ 0.64 contested (thin)',
            ],
            sourceRefs: ['S5'],
            children: [],
          },
        ],
      },
      {
        id: 'N0.Q4',
        kind: 'Q',
        label: '2030 grid-storage share forecasts',
        detail: 'Two commercial trackers with directly conflicting base cases. Conflict is kept visible instead of averaged away.',
        status: 'contested',
        sourceRefs: ['S1', 'S6'],
        children: [
          {
            id: 'N0.Q4.C',
            kind: 'C',
            label: 'BNEF 15% vs SNE 5% — irreconcilable',
            detail: 'Divergence traced to cathode-capacity assumptions, not data. The range is reported rather than averaged — averaging would manufacture false certainty.',
            status: 'contested',
            confidence: 0.49,
            math: [
              'w(S1) 0.60 × supports    15%',
              'w(S6) 0.60 × contradicts  5%',
              'irreconcilable → report range [5%, 15%]',
            ],
            sourceRefs: ['S1', 'S6'],
            children: [],
          },
        ],
      },
    ],
  },
  {
    id: 'N0.P',
    kind: 'P',
    label: 'EV-market adoption angle pruned — outside grid-storage scope',
    detail: 'Pruned to keep the plate on stationary storage. The pruned angle remains forkable as a sibling inquiry rather than deleted.',
    status: 'pruned',
    discarded: ['EV sodium-ion adoption → tracked in forkable sibling inquiry'],
    children: [],
  },
]

export const probes: Probe[] = [
  {
    id: 'probe-bull',
    label: 'BULLISH · LFP price war absorbs sodium capacity',
    deltas: [
      { claimId: 'C4.1', delta: 0.08 },
      { claimId: 'C2.1', delta: 0.05 },
    ],
    variants: [
      {
        claimId: 'C4.1',
        variant: {
          id: 'v:C4.1-bull',
          text: 'Under an LFP price-war scenario, sodium-ion consolidates into the 8–12% band as Chinese vendors absorb surplus cathode capacity.',
          confidence: 0.57,
          status: 'contested',
          provenance: [
            { sourceId: 'S1', stance: 'supports' },
            { sourceId: 'S6', stance: 'partial' },
          ],
          addedBy: 'probe-bull',
        },
      },
    ],
    branches: [
      {
        parentId: 'N0.Q4',
        node: {
          id: 'N0.Q4.B1',
          kind: 'B',
          label: 'Branch: price-war scenario — forecast band re-weighted to 8–12%',
          detail: 'Counterfactual applied. SNE’s capacity-slip assumption inverted; band moves up but the conflict is preserved as a partial, not erased.',
          status: 'accepted',
          children: [],
        },
      },
    ],
  },
  {
    id: 'probe-bear',
    label: 'BEARISH · cathode scale-up stalls at pilot lines',
    deltas: [
      { claimId: 'C2.1', delta: -0.09 },
      { claimId: 'C3.2', delta: 0.04 },
    ],
    variants: [
      {
        claimId: 'C2.1',
        variant: {
          id: 'v:C2.1-bear',
          text: 'Even under aggressive scale assumptions, sodium-ion pack costs plateau near $55/kWh by 2027 while cathode throughput remains pilot-bound.',
          confidence: 0.37,
          status: 'contested',
          provenance: [{ sourceId: 'S4', stance: 'supports' }],
          addedBy: 'probe-bear',
        },
      },
    ],
    branches: [
      {
        parentId: 'N0.Q1',
        node: {
          id: 'N0.Q1.B1',
          kind: 'B',
          label: 'Branch: pilot-bound scenario — parity slips past 2029',
          detail: 'Counterfactual applied. McKinsey’s pilot-volume constraint promoted to base assumption; cost-parity claim docked and cycle-life risk up-weighted.',
          status: 'accepted',
          children: [],
        },
      },
    ],
  },
  {
    id: 'probe-scope',
    label: 'SCOPE · EV-only adoption excluded',
    deltas: [
      { claimId: 'C4.1', delta: 0.05 },
      { claimId: 'C1.2', delta: 0.03 },
    ],
    variants: [],
    branches: [
      {
        parentId: 'N0',
        node: {
          id: 'N0.B1',
          kind: 'B',
          label: 'Scope narrowed: stationary storage only',
          detail: 'Scope counterfactual applied. EV-noise removed from the forecast mix; claims re-weighted within the narrowed frame.',
          status: 'accepted',
          children: [],
        },
      },
    ],
  },
]
