import type { MarketMetrics } from './types'

const round2 = (value: number) => Math.round(value * 100) / 100

export function computeMarketMetrics(prices: number[]): MarketMetrics {
  const logReturns = prices.slice(1).map((price, index) => Math.log(price / prices[index]))
  const meanReturn = logReturns.reduce((sum, value) => sum + value, 0) / logReturns.length
  const variance =
    logReturns.reduce((sum, value) => sum + (value - meanReturn) ** 2, 0) /
    Math.max(logReturns.length - 1, 1)

  let peak = prices[0]
  let maxDrawdown = 0
  for (const price of prices) {
    peak = Math.max(peak, price)
    maxDrawdown = Math.max(maxDrawdown, (peak - price) / peak)
  }

  return {
    lastPrice: prices[prices.length - 1],
    realizedVolPct: round2(Math.sqrt(variance) * 100),
    maxDrawdownPct: round2(maxDrawdown * 100),
    observedTicks: prices.length,
  }
}

export function findStopTick(prices: number[], fromTick: number, stopPrice: number): number | null {
  for (let tick = fromTick + 1; tick < prices.length; tick++) {
    if (prices[tick] <= stopPrice) return tick
  }
  return null
}
