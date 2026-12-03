export type Regime = 'calm' | 'stress'

export const TAPE_TICKS = 120
export const DECISION_TICK = 40

const STRESS_SHOCK_START = 55
const STRESS_SHOCK_END = 75
const STRESS_SHOCK_DRIFT = -0.012

function createRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function standardNormal(random: () => number) {
  const u = Math.max(random(), Number.EPSILON)
  const v = random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function simulateTape({ seed, regime }: { seed: number; regime: Regime }): number[] {
  const random = createRandom(seed)
  const volatility = regime === 'stress' ? 0.012 : 0.004
  const prices = [100]
  let price = 100

  for (let tick = 1; tick < TAPE_TICKS; tick++) {
    const inShock = regime === 'stress' && tick >= STRESS_SHOCK_START && tick < STRESS_SHOCK_END
    const drift = inShock ? STRESS_SHOCK_DRIFT : 0
    price *= Math.exp(drift + volatility * standardNormal(random))
    prices.push(Math.round(price * 100) / 100)
  }

  return prices
}
