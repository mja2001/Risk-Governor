import { generateText, Output } from 'ai'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { DECISION_TICK, simulateTape } from '@/lib/market/simulate'
import { evaluateProposal } from '@/lib/risk/guardrail'
import { computeMarketMetrics } from '@/lib/risk/metrics'
import type { ProposeResponse } from '@/lib/risk/types'

const limitsSchema = z
  .object({
    maxPositionUsd: z.number().positive(),
    minStopLossPct: z.number().positive().max(100),
    maxStopLossPct: z.number().positive().max(100),
    maxLeverage: z.number().min(1).max(125),
    maxChangePct: z.number().positive().max(100),
  })
  .refine((limits) => limits.minStopLossPct <= limits.maxStopLossPct, {
    message: 'minStopLossPct must not exceed maxStopLossPct',
  })

const requestSchema = z.object({
  limits: limitsSchema,
  current: z.object({
    positionUsd: z.number().min(0),
    stopLossPct: z.number().positive().max(100),
    leverage: z.number().min(1).max(125),
  }),
  regime: z.enum(['calm', 'stress']),
  seed: z.number().int().min(1).max(999_999),
})

const proposalSchema = z.object({
  positionUsd: z.number().min(0),
  stopLossPct: z.number().min(0),
  leverage: z.number().min(1),
  rationale: z.string().min(1).max(400),
  confidence: z.number().min(0).max(1),
})

const SYSTEM_PROMPT = [
  'You are the risk advisor for a leveraged position.',
  'Propose a position size in USD, a stop-loss percentage, and leverage for the next period, using only the observed market metrics provided.',
  'Your proposal is advisory. A deterministic guardrail clamps it to the hard limits and the per-cycle change cap, and you cannot override those limits.',
  'When volatility or drawdown is elevated, favor capital preservation: smaller size, tighter stop, lower leverage.',
  'Keep the rationale to at most three sentences and name the metrics you relied on.',
].join(' ')

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid risk request' }, { status: 400 })
  }

  const { limits, current, regime, seed } = parsed.data
  const prices = simulateTape({ seed, regime })
  const observedMetrics = computeMarketMetrics(prices.slice(0, DECISION_TICK + 1))

  try {
    const { output } = await generateText({
      model: 'anthropic/claude-sonnet-4.6',
      output: Output.object({ schema: proposalSchema }),
      system: SYSTEM_PROMPT,
      prompt: JSON.stringify({
        hardLimits: limits,
        currentPosition: current,
        observedMarket: observedMetrics,
      }),
    })

    const body: ProposeResponse = {
      prices,
      decisionTick: DECISION_TICK,
      metrics: observedMetrics,
      proposal: output,
      evaluation: evaluateProposal(limits, current, output),
    }
    return NextResponse.json(body)
  } catch {
    return NextResponse.json({ error: 'Advisor unavailable' }, { status: 502 })
  }
}
