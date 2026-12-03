import { RiskConsole } from '@/components/risk/risk-console'

export default function Page() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Reactive Omni Buildathon · Reactive Meets AI
            </p>
            <h1 className="text-2xl font-semibold text-balance">Risk governor</h1>
            <p className="max-w-xl text-sm text-muted-foreground text-pretty">
              The advisor proposes. Your hard limits decide what applies. A reactive contract enforces the stop.
            </p>
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Market feed</dt>
              <dd>Simulated tape</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Reactive contract</dt>
              <dd>Source ready, not deployed</dd>
            </div>
          </dl>
        </div>
      </header>
      <div className="mx-auto max-w-7xl p-6">
        <RiskConsole />
      </div>
    </main>
  )
}
