import type { HardLimits, RiskParams } from './types'

export const DEFAULT_LIMITS: HardLimits = {
  maxPositionUsd: 50000,
  minStopLossPct: 2,
  maxStopLossPct: 12,
  maxLeverage: 3,
  maxChangePct: 25,
}

export const DEFAULT_POSITION: RiskParams = {
  positionUsd: 20000,
  stopLossPct: 6,
  leverage: 2,
}

export const DEFAULT_SEED = 7
