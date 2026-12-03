import type {
  ClampReason,
  Decision,
  Evaluation,
  HardLimits,
  ParamKey,
  RiskParams,
} from './types'

export type Range = { lo: number; hi: number }

const HARD_RANGE: Record<ParamKey, (limits: HardLimits) => Range> = {
  positionUsd: (limits) => ({ lo: 0, hi: limits.maxPositionUsd }),
  stopLossPct: (limits) => ({ lo: limits.minStopLossPct, hi: limits.maxStopLossPct }),
  leverage: (limits) => ({ lo: 1, hi: limits.maxLeverage }),
}

export const PARAM_KEYS = Object.keys(HARD_RANGE) as ParamKey[]

export function hardRange(field: ParamKey, limits: HardLimits): Range {
  return HARD_RANGE[field](limits)
}

export function limitsAreValid(limits: HardLimits): boolean {
  const values = Object.values(limits)
  return (
    values.every((value) => Number.isFinite(value) && value > 0) &&
    limits.minStopLossPct <= limits.maxStopLossPct
  )
}

const round2 = (value: number) => Math.round(value * 100) / 100

function decide(
  field: ParamKey,
  proposed: number,
  current: number,
  limits: HardLimits,
): Decision {
  if (!Number.isFinite(proposed)) {
    return { field, proposed: current, applied: current, status: 'clamped', reason: 'invalid-value' }
  }

  const hard = hardRange(field, limits)
  const maxStep = (Math.abs(current) * limits.maxChangePct) / 100
  const stepped: Range = {
    lo: Math.max(hard.lo, current - maxStep),
    hi: Math.min(hard.hi, current + maxStep),
  }
  const window = stepped.lo <= stepped.hi ? stepped : hard

  const target = round2(proposed)
  const applied = round2(Math.min(Math.max(target, window.lo), window.hi))

  if (applied === target) {
    return { field, proposed: target, applied, status: 'accepted', reason: null }
  }

  const boundary = target > window.hi ? window.hi : window.lo
  const reason: ClampReason =
    boundary === hard.hi || boundary === hard.lo ? 'hard-limit' : 'max-change'

  return { field, proposed: target, applied, status: 'clamped', reason }
}

export function evaluateProposal(
  limits: HardLimits,
  current: RiskParams,
  proposal: RiskParams,
): Evaluation {
  const decisions = PARAM_KEYS.map((field) =>
    decide(field, proposal[field], current[field], limits),
  )
  const applied = Object.fromEntries(
    decisions.map((decision) => [decision.field, decision.applied]),
  ) as RiskParams

  return { applied, decisions }
}
