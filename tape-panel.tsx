import { Button } from '@/components/ui/button'
import { DECISION_TICK } from '@/lib/market/simulate'
import type { ProposeResponse } from '@/lib/risk/types'

const VIEW_WIDTH = 640
const VIEW_HEIGHT = 240
const PADDING = 16

type TapePanelProps = {
  result: ProposeResponse | null
  playhead: number
  isPlaying: boolean
  stopPrice: number | null
  triggerTick: number | null
  totalTicks: number
  onTogglePlayback: () => void
}

export function TapePanel({
  result,
  playhead,
  isPlaying,
  stopPrice,
  triggerTick,
  totalTicks,
  onTogglePlayback,
}: TapePanelProps) {
  const isTriggered = triggerTick !== null && playhead >= triggerTick
  const playLabel = isPlaying ? 'Pause' : playhead >= totalTicks - 1 && result ? 'Replay' : 'Play'

  return (
    <section aria-labelledby="tape-heading" className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="tape-heading" className="text-base font-semibold">
            Reactive tape
          </h2>
          <p className="text-sm text-muted-foreground text-pretty">
            Full simulated price path. The stop arms at tick {DECISION_TICK}, when the advisor decides.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onTogglePlayback} disabled={!result}>
          {playLabel}
        </Button>
      </div>

      {result && stopPrice !== null ? (
        <TapeChart
          prices={result.prices}
          playhead={playhead}
          decisionTick={result.decisionTick}
          stopPrice={stopPrice}
          triggerTick={triggerTick}
          totalTicks={totalTicks}
        />
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground text-pretty">
          Ask the advisor for a proposal to load the price path and arm the stop.
        </p>
      )}

      {result && stopPrice !== null && (
        <p className="font-mono text-xs text-muted-foreground tabular-nums">
          Tick {playhead} of {totalTicks - 1} · stop at {stopPrice.toFixed(2)}
        </p>
      )}

      {isTriggered && (
        <p role="status" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-pretty">
          Price crossed the stop at tick {triggerTick}. The reactive contract requests exposure reduction on the
          destination chain. This playback simulates that step.
        </p>
      )}
    </section>
  )
}

type TapeChartProps = {
  prices: number[]
  playhead: number
  decisionTick: number
  stopPrice: number
  triggerTick: number | null
  totalTicks: number
}

function TapeChart({ prices, playhead, decisionTick, stopPrice, triggerTick, totalTicks }: TapeChartProps) {
  const values = [...prices, stopPrice]
  const low = Math.min(...values)
  const high = Math.max(...values)
  const span = high - low || 1

  const toX = (tick: number) => PADDING + (tick / (totalTicks - 1)) * (VIEW_WIDTH - PADDING * 2)
  const toY = (price: number) => PADDING + (1 - (price - low) / span) * (VIEW_HEIGHT - PADDING * 2)

  const visiblePoints = prices
    .slice(0, playhead + 1)
    .map((price, tick) => `${toX(tick).toFixed(1)},${toY(price).toFixed(1)}`)
    .join(' ')

  const showTrigger = triggerTick !== null && playhead >= triggerTick

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className="w-full overflow-visible"
      role="img"
      aria-label={`Simulated price path with the stop armed at ${stopPrice.toFixed(2)}. ${showTrigger ? 'The stop has been crossed.' : 'The stop has not been crossed yet.'}`}
    >
      <line
        x1={toX(decisionTick)}
        x2={toX(decisionTick)}
        y1={PADDING}
        y2={VIEW_HEIGHT - PADDING}
        className="stroke-border"
        strokeWidth={1}
      />
      <line
        x1={PADDING}
        x2={VIEW_WIDTH - PADDING}
        y1={toY(stopPrice)}
        y2={toY(stopPrice)}
        className="stroke-primary"
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <polyline
        points={visiblePoints}
        className="fill-none stroke-foreground"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {showTrigger && triggerTick !== null && (
        <circle cx={toX(triggerTick)} cy={toY(prices[triggerTick])} r={5} className="fill-destructive" />
      )}
    </svg>
  )
}
