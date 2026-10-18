import { AgentTree } from './components/AgentTree'
import { EvidencePlate } from './components/EvidencePlate'
import { NodeInspector } from './components/NodeInspector'
import { StatusBar } from './components/StatusBar'
import { SynthesisPlate } from './components/SynthesisPlate'
import { TopBar } from './components/TopBar'
import { GraphProvider } from './store/graph'

function PlateHeader({ label, hint }: { label: string; hint: string }) {
  return (
    <header className="shrink-0 border-b border-rule px-4 py-2">
      <h2 className="font-mono text-[11px] font-bold tracking-[0.26em]">{label}</h2>
      <p className="mt-0.5 font-mono text-[9px] tracking-[0.08em] text-hand">{hint}</p>
    </header>
  )
}

function Shell() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink lg:h-screen lg:overflow-hidden">
      <TopBar />
      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)_400px]">
        <section className="flex min-h-0 flex-col border-r border-rule lg:min-h-0">
          <PlateHeader label="AGENT TRACE" hint="INTERACTIVE TREE-OF-THOUGHT · CLICK A NODE TO INSPECT" />
          <AgentTree />
          <NodeInspector />
        </section>

        <SynthesisPlate />

        <section className="flex min-h-0 flex-col border-t border-rule lg:min-h-0 lg:border-t-0">
          <EvidencePlate />
        </section>
      </main>
      <StatusBar />
    </div>
  )
}

export default function App() {
  return (
    <GraphProvider>
      <Shell />
    </GraphProvider>
  )
}
