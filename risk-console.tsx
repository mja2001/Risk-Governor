'use client'

import { useEffect, useState } from 'react'
import { ActivityLog, type LogEntry } from '@/components/risk/activity-log'
import { GovernorTracks } from '@/components/risk/governor-tracks'
import { HardLimitsForm } from '@/components/risk/hard-limits-form'
import { ProposalPanel } from '@/components/risk/proposal-panel'
import { TapePanel } from '@/components/risk/tape-panel'
import { TAPE_TICKS, type Regime } from '@/lib/market/simulate'
import { DEFAULT_LIMITS, DEFAULT_POSITION, DEFAULT_SEED } from '@/lib/risk/defaults'
import { formatMultiple, formatPct, formatUsd } from '@/lib/risk/format'
import { limitsAreValid } from '@/lib/risk/guardrail'
import { findStopTick } from '@/lib/risk/metrics'
import type { HardLimits, ProposeResponse, RequestState, RiskParams } from '@/lib/risk/types'

const PLAYBACK_INTERVAL_MS = 120

function inputKey(limits: HardLimits, position: RiskParams, regime: Regime, seed: number) {
  return JSON.stringify({ limits, position, regime, seed })
}

function proposalLogMessage(response: ProposeResponse) {
  const clamped = response.evaluation.decisions.filter((decision) => decision.status === 'clamped').length
  return clamped === 0
    ? 'Advisor proposal accepted within every hard limit.'
    : `Advisor proposal clamped on ${clamped} of 3 values by the governor.`
}

function commitLogMessage(applied: RiskParams) {
  return `Committed ${formatUsd(applied.positionUsd)} at a ${formatPct(applied.stopLossPct)} stop, ${formatMultiple(applied.leverage)} leverage.`
}

export function RiskConsole() {
  const [limits, setLimits] = useState<HardLimits>(DEFAULT_LIMITS)
  const [position, setPosition] = useState<RiskParams>(DEFAULT_POSITION)
  const [regime, setRegime] = useState<Regime>('stress')
  const [seed, setSeed] = useState<number>(DEFAULT_SEED)
  const [result, setResult] = useState<ProposeResponse | null>(null)
  const [requestedKey, setRequestedKey] = useState<string | null>(null)
  const [isCommitted, setIsCommitted] = useState(false)
  const [requestState, setRequestState] = useState<RequestState>('idle')
  const [playhead, setPlayhead] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [log, setLog] = useState<LogEntry[]>([])

  const isPlayingTape = isPlaying && result !== null && playhead < TAPE_TICKS - 1

  useEffect(() => {
    if (!isPlayingTape) return
    const intervalId = window.setInterval(() => setPlayhead((tick) => tick + 1), PLAYBACK_INTERVAL_MS)
    return () => window.clearInterval(intervalId)
  }, [isPlayingTape])

  const currentKey = inputKey(limits, position, regime, seed)
  const isStale = result !== null && requestedKey !== currentKey
  const decisions = result?.evaluation.decisions ?? null
  const stopPrice =
    result !== null
      ? result.prices[result.decisionTick] * (1 - result.evaluation.applied.stopLossPct / 100)
      : null
  const triggerTick =
    result !== null && stopPrice !== null
      ? findStopTick(result.prices, result.decisionTick, stopPrice)
      : null
  const limitsValid = limitsAreValid(limits)

  async function requestProposal() {
    setRequestState('loading')
    try {
      const response = await fetch('/api/propose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limits, current: position, regime, seed }),
      })
      if (!response.ok) throw new Error(`Advisor responded with ${response.status}`)

      const next = (await response.json()) as ProposeResponse
      setResult(next)
      setRequestedKey(currentKey)
      setIsCommitted(false)
      setPlayhead(0)
      setIsPlaying(false)
      setRequestState('idle')
      setLog((entries) => [{ id: crypto.randomUUID(), message: proposalLogMessage(next) }, ...entries])
    } catch {
      setRequestState('error')
    }
  }

  function commitApplied() {
    if (!result) return
    const applied = result.evaluation.applied
    setPosition(applied)
    setRequestedKey(inputKey(limits, applied, regime, seed))
    setIsCommitted(true)
    setLog((entries) => [{ id: crypto.randomUUID(), message: commitLogMessage(applied) }, ...entries])
  }

  function togglePlayback() {
    if (isPlayingTape) {
      setIsPlaying(false)
      return
    }
    if (playhead >= TAPE_TICKS - 1) setPlayhead(0)
    setIsPlaying(true)
  }

  function reseed() {
    setSeed(Math.floor(Math.random() * 999_998) + 1)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="grid content-start gap-6">
        <section aria-label="Hard limits" className="rounded-lg border border-border bg-card p-5">
          <HardLimitsForm limits={limits} onChange={setLimits} />
        </section>
        <ActivityLog entries={log} />
      </div>

      <div className="grid content-start gap-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-lg border border-border bg-card p-5">
            <GovernorTracks limits={limits} position={position} decisions={decisions} />
          </section>
          <ProposalPanel
            result={result}
            requestState={requestState}
            isStale={isStale}
            isCommitted={isCommitted}
            canRequest={limitsValid}
            regime={regime}
            onRegimeChange={setRegime}
            onReseed={reseed}
            onRequest={requestProposal}
            onCommit={commitApplied}
          />
        </div>
        <TapePanel
          result={result}
          playhead={playhead}
          isPlaying={isPlayingTape}
          stopPrice={stopPrice}
          triggerTick={triggerTick}
          totalTicks={TAPE_TICKS}
          onTogglePlayback={togglePlayback}
        />
      </div>
    </div>
  )
}
