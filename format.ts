import type { ClampReason, ParamKey } from './types'

export const PARAM_LABELS: Record<ParamKey, string> = {
  positionUsd: 'Position size',
  stopLossPct: 'Stop loss',
  leverage: 'Leverage',
}

export const REASON_LABELS: Record<ClampReason, string> = {
  'hard-limit': 'your hard limit',
  'max-change': 'the max change per cycle',
  'invalid-value': 'an invalid advisor value',
}

export const formatUsd = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const formatPct = (value: number) => `${value.toFixed(1)}%`

export const formatMultiple = (value: number) => `${value.toFixed(1)}x`

export function formatParam(field: ParamKey, value: number): string {
  if (field === 'positionUsd') return formatUsd(value)
  if (field === 'stopLossPct') return formatPct(value)
  return formatMultiple(value)
}
