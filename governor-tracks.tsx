import { PARAM_LABELS, REASON_LABELS, formatParam } from '@/lib/risk/format'
import { PARAM_KEYS, hardRange } from '@/lib/risk/guardrail'
import type { Decision, HardLimits, ParamKey, RiskParams } from '@/lib/risk/types'

const DOMAIN_HEADROOM = 1.15

type GovernorTracksProps = {
  limits: HardLimits
  position: RiskParams
  decisions: Decision[] | null
}

export function GovernorTracks({ limits, position, decisions }: GovernorTracksProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="text-base font-semibold">Governor</h2>
          <p className="text-sm text-muted-foreground text-pretty">
            The shaded band is what your hard limits allow this cycle.
          </p>
        </div>
        <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Marker key">
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-px bg-foreground" aria-hidden="true" />
            Current
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full border-2 border-muted-foreground" aria-hidden="true" />
            Advisor
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
            Applied
          </li>
        </ul>
      </div>

      {PARAM_KEYS.map((field) => (
        <GovernorTrack
          key={field}
          field={field}
          limits={limits}
          current={position[field]}
          decision={decisions?.find((item) => item.field === field) ?? null}
        />
      ))}
    </div>
  )
}

type GovernorTrackProps = {
  field: ParamKey
  limits: HardLimits
  current: number
  decision: Decision | null
}

function GovernorTrack({ field, limits, current, decision }: GovernorTrackProps) {
  const hard = hardRange(field, limits)
  const domainMax = hard.hi * DOMAIN_HEADROOM
  const toPercent = (value: number) => Math.min(Math.max((value / domainMax) * 100, 0), 100)
  const bandStart = toPercent(hard.lo)
  const bandWidth = toPercent(hard.hi) - bandStart
  const shownValue = decision ? decision.applied : current

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">{PARAM_LABELS[field]}</h3>
        <p className="font-mono text-sm tabular-nums">
          {formatParam(field, shownValue)}
          {decision ? '' : ' current'}
        </p>
      </div>

      <div className="relative h-8" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-primary/20"
          style={{ left: `${bandStart}%`, width: `${bandWidth}%` }}
        />
        <div className="absolute top-1 bottom-1 w-px bg-foreground" style={{ left: `${toPercent(current)}%` }} />
        {decision && (
          <div
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-muted-foreground bg-card"
            style={{ left: `${toPercent(decision.proposed)}%` }}
          />
        )}
        {decision && (
          <div
            className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
            style={{ left: `${toPercent(decision.applied)}%` }}
          />
        )}
      </div>

      <div className="flex justify-between font-mono text-xs text-muted-foreground">
        <span>{formatParam(field, hard.lo)}</span>
        <span>{formatParam(field, hard.hi)}</span>
      </div>

      {decision && (
        <p className="text-sm text-pretty">
          <span className="text-muted-foreground">
            Advisor proposed {formatParam(field, decision.proposed)}.{' '}
          </span>
          {decision.status === 'accepted' ? (
            <span>Applied as proposed.</span>
          ) : (
            <span className="text-destructive">
              Applied {formatParam(field, decision.applied)}, limited by{' '}
              {decision.reason ? REASON_LABELS[decision.reason] : 'the governor'}.
            </span>
          )}
        </p>
      )}
    </div>
  )
}
