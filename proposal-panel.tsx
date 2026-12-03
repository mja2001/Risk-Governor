import { Button } from '@/components/ui/button'
import type { Regime } from '@/lib/market/simulate'
import { PARAM_LABELS, REASON_LABELS } from '@/lib/risk/format'
import { formatPct } from '@/lib/risk/format'
import type { ProposeResponse, RequestState } from '@/lib/risk/types'

const SCENARIOS: { value: Regime; label: string; description: string }[] = [
  { value: 'calm', label: 'Calm', description: 'Low volatility' },
  { value: 'stress', label: 'Stress', description: 'Volatile, then a sell-off' },
]

type ProposalPanelProps = {
  result: ProposeResponse | null
  requestState: RequestState
  isStale: boolean
  isCommitted: boolean
  canRequest: boolean
  regime: Regime
  onRegimeChange: (regime: Regime) => void
  onReseed: () => void
  onRequest: () => void
  onCommit: () => void
}

export function ProposalPanel({
  result,
  requestState,
  isStale,
  isCommitted,
  canRequest,
  regime,
  onRegimeChange,
  onReseed,
  onRequest,
  onCommit,
}: ProposalPanelProps) {
  const isLoading = requestState === 'loading'
  const clampedDecisions = result?.evaluation.decisions.filter((decision) => decision.status === 'clamped') ?? []
  const canCommit = result !== null && !isStale && !isCommitted

  return (
    <section aria-labelledby="proposal-heading" className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <div className="grid gap-1">
        <h2 id="proposal-heading" className="text-base font-semibold">
          Advisor proposal
        </h2>
        <p className="text-sm text-muted-foreground text-pretty">
          The model reads observed market metrics and suggests parameters. The governor decides what applies.
        </p>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Market scenario</legend>
        <div className="grid grid-cols-2 gap-2">
          {SCENARIOS.map((scenario) => {
            const isSelected = regime === scenario.value
            return (
              <button
                key={scenario.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onRegimeChange(scenario.value)}
                className={`grid gap-0.5 rounded-md border px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted'
                }`}
              >
                <span className="text-sm font-medium">{scenario.label}</span>
                <span className="text-xs text-muted-foreground">{scenario.description}</span>
              </button>
            )
          })}
        </div>
        <Button variant="outline" size="sm" className="mt-1 justify-self-start" onClick={onReseed}>
          New price path
        </Button>
      </fieldset>

      <Button onClick={onRequest} disabled={!canRequest || isLoading}>
        {isLoading ? 'Asking the advisor...' : 'Ask the advisor'}
      </Button>

      {requestState === 'error' && (
        <p role="alert" className="text-sm text-destructive text-pretty">
          The advisor did not respond. Check the AI Gateway connection, then try again.
        </p>
      )}

      {result && (
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <h3 className="text-sm font-medium">Rationale</h3>
            <p className="text-sm text-pretty">{result.proposal.rationale}</p>
            <p className="text-xs text-muted-foreground">
              Confidence <span className="font-mono tabular-nums">{Math.round(result.proposal.confidence * 100)}%</span>
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-2 rounded-md bg-background p-3 font-mono text-xs">
            <div className="grid gap-0.5">
              <dt className="text-muted-foreground">Last price</dt>
              <dd className="tabular-nums">{result.metrics.lastPrice.toFixed(2)}</dd>
            </div>
            <div className="grid gap-0.5">
              <dt className="text-muted-foreground">Vol per tick</dt>
              <dd className="tabular-nums">{formatPct(result.metrics.realizedVolPct)}</dd>
            </div>
            <div className="grid gap-0.5">
              <dt className="text-muted-foreground">Max drawdown</dt>
              <dd className="tabular-nums">{formatPct(result.metrics.maxDrawdownPct)}</dd>
            </div>
          </dl>
          <p className="-mt-2 text-xs text-muted-foreground">
            Based on ticks 0 to {result.metrics.observedTicks - 1}. The advisor never sees later ticks.
          </p>

          {clampedDecisions.length > 0 && (
            <ul className="grid gap-1 text-sm text-pretty">
              {clampedDecisions.map((decision) => (
                <li key={decision.field}>
                  {PARAM_LABELS[decision.field]} held by {decision.reason ? REASON_LABELS[decision.reason] : 'the governor'}.
                </li>
              ))}
            </ul>
          )}

          {isStale && (
            <p role="status" className="text-sm text-muted-foreground text-pretty">
              Inputs changed since this proposal. Ask the advisor again before committing.
            </p>
          )}

          <Button onClick={onCommit} disabled={!canCommit}>
            {isCommitted ? 'Committed' : 'Commit applied values'}
          </Button>
        </div>
      )}
    </section>
  )
}
