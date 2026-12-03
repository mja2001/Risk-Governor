import { limitsAreValid } from '@/lib/risk/guardrail'
import type { HardLimits } from '@/lib/risk/types'

type HardLimitsFormProps = {
  limits: HardLimits
  onChange: (limits: HardLimits) => void
}

const FIELDS: {
  key: keyof HardLimits
  label: string
  hint: string
  unit: string
  step: number
}[] = [
  {
    key: 'maxPositionUsd',
    label: 'Max position size',
    hint: 'Ceiling on notional exposure.',
    unit: 'USD',
    step: 500,
  },
  {
    key: 'minStopLossPct',
    label: 'Tightest stop loss',
    hint: 'Smallest drawdown allowed before exit.',
    unit: '%',
    step: 0.5,
  },
  {
    key: 'maxStopLossPct',
    label: 'Widest stop loss',
    hint: 'Largest drawdown allowed before exit.',
    unit: '%',
    step: 0.5,
  },
  {
    key: 'maxLeverage',
    label: 'Max leverage',
    hint: 'Hard cap on the multiplier.',
    unit: 'x',
    step: 0.5,
  },
  {
    key: 'maxChangePct',
    label: 'Max change per cycle',
    hint: 'How far one proposal may move a value from its current level.',
    unit: '%',
    step: 1,
  },
]

export function HardLimitsForm({ limits, onChange }: HardLimitsFormProps) {
  const valid = limitsAreValid(limits)

  return (
    <fieldset className="grid gap-5">
      <legend className="grid gap-1 pb-1">
        <span className="text-base font-semibold">Hard limits</span>
        <span className="text-sm font-normal text-muted-foreground text-pretty">
          Set by you. The advisor cannot exceed these, whatever it proposes.
        </span>
      </legend>

      {FIELDS.map((field) => {
        const inputId = `limit-${field.key}`
        const hintId = `${inputId}-hint`
        return (
          <div key={field.key} className="grid gap-1.5">
            <label htmlFor={inputId} className="text-sm font-medium">
              {field.label}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={inputId}
                type="number"
                inputMode="decimal"
                min={0}
                step={field.step}
                value={limits[field.key]}
                aria-describedby={hintId}
                onChange={(event) =>
                  onChange({ ...limits, [field.key]: event.target.valueAsNumber || 0 })
                }
                className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-3 font-mono text-sm tabular-nums text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="w-8 font-mono text-xs text-muted-foreground">{field.unit}</span>
            </div>
            <p id={hintId} className="text-xs text-muted-foreground text-pretty">
              {field.hint}
            </p>
          </div>
        )
      })}

      {!valid && (
        <p role="alert" className="text-sm text-destructive text-pretty">
          Check the limits: every value must be above zero, and the tightest stop cannot exceed the widest.
        </p>
      )}
    </fieldset>
  )
}
