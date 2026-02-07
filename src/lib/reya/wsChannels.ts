import { REYA_PRICES_CHANNEL } from './config'
import type { ReyaPriceTickDto, ReyaWsMessage } from './types'

export type PriceSnapshot = {
  symbol: string
  markPrice: number
  oraclePrice: number
  updatedAt: number
}

export function buildPricesSubscribeMessage() {
  return JSON.stringify({
    type: 'subscribe',
    channel: REYA_PRICES_CHANNEL,
  })
}

export function extractPriceSnapshots(message: ReyaWsMessage): PriceSnapshot[] {
  if (!message || typeof message !== 'object') {
    return []
  }

  const type = typeof message.type === 'string' ? message.type : null
  const channel =
    'channel' in message && typeof message.channel === 'string' ? message.channel : null

  if (channel !== REYA_PRICES_CHANNEL) {
    return []
  }

  if (type === 'subscribed' && Array.isArray((message as { contents?: unknown }).contents)) {
    return normalizePriceTicks((message as { contents: unknown[] }).contents)
  }

  if (type === 'channel_data' && Array.isArray((message as { data?: unknown }).data)) {
    return normalizePriceTicks((message as { data: unknown[] }).data)
  }

  return []
}

function normalizePriceTicks(rawTicks: unknown[]): PriceSnapshot[] {
  const snapshots: PriceSnapshot[] = []
  for (const rawTick of rawTicks) {
    const tick = rawTick as Partial<ReyaPriceTickDto>
    if (!tick || typeof tick.symbol !== 'string') {
      continue
    }

    const oraclePrice = toFiniteNumber(tick.oraclePrice)
    const markPrice = toFiniteNumber(tick.poolPrice)
    const updatedAt = typeof tick.updatedAt === 'number' ? tick.updatedAt : Date.now()

    if (!Number.isFinite(oraclePrice) || !Number.isFinite(markPrice)) {
      continue
    }

    snapshots.push({
      symbol: tick.symbol,
      markPrice,
      oraclePrice,
      updatedAt,
    })
  }

  return snapshots
}

function toFiniteNumber(value: unknown) {
  if (typeof value === 'number') {
    return value
  }

  if (typeof value === 'string') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : Number.NaN
  }

  return Number.NaN
}
