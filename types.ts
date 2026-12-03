export type RiskParams = {
  positionUsd: number
  stopLossPct: number
  leverage: number
}

export type HardLimits = {
  maxPositionUsd: number
  minStopLossPct: number
  maxStopLossPct: number
  maxLeverage: number
  maxChangePct: number
}

export type ParamKey = keyof RiskParams

export type Proposal = RiskParams & {
  rationale: string
  confidence: number
}

export type ClampReason = 'hard-limit' | 'max-change' | 'invalid-value'

export type Decision = {
  field: ParamKey
  proposed: number
  applied: number
  status: 'accepted' | 'clamped'
  reason: ClampReason | null
}

export type Evaluation = {
  applied: RiskParams
  decisions: Decision[]
}

export type MarketMetrics = {
  lastPrice: number
  realizedVolPct: number
  maxDrawdownPct: number
  observedTicks: number
}

export type ProposeResponse = {
  prices: number[]
  decisionTick: number
  metrics: MarketMetrics
  proposal: Proposal
  evaluation: Evaluation
}

export type RequestState = 'idle' | 'loading' | 'error'
