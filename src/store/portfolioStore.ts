import { create } from 'zustand'

import { DEFAULT_TEST_WALLET } from '../lib/reya/config'
import { fetchWalletPositions, isValidWalletAddress } from '../lib/reya/rest'
import type { ReyaWalletPositionDto } from '../lib/reya/types'
import { ReyaWsManager, type WsConnectionStatus } from '../lib/reya/wsManager'
import type { PriceSnapshot } from '../lib/reya/wsChannels'

export type PositionDirection = 'long' | 'short'

export type PortfolioPosition = {
  id: string
  exchangeId: number
  accountId: number
  symbol: string
  market: string
  direction: PositionDirection
  baseExposure: number
  avgEntryPrice: number
  avgEntryFundingValue: number
  lastTradeSequenceNumber: number
}

export type MarketPrice = {
  symbol: string
  markPrice: number
  oraclePrice: number
  updatedAt: number
}

export type PortfolioRow = {
  id: string
  market: string
  symbol: string
  accountId: number
  direction: PositionDirection
  baseExposure: number
  markPrice: number
  positionValue: number
  isLivePrice: boolean
}

type PortfolioState = {
  walletInput: string
  activeWallet: string | null
  positionsById: Record<string, PortfolioPosition>
  positionIds: string[]
  pricesBySymbol: Record<string, MarketPrice>
  trackedSymbols: Record<string, true>
  isLoadingPositions: boolean
  positionsError: string | null
  wsStatus: WsConnectionStatus
}

type PortfolioActions = {
  setWalletInput: (value: string) => void
  loadWalletPositions: (walletAddress: string) => Promise<void>
  ingestPriceSnapshots: (snapshots: PriceSnapshot[]) => void
  connectMarketFeed: () => void
  disconnectMarketFeed: () => void
}

export type PortfolioStore = PortfolioState & PortfolioActions
type PortfolioRowsInput = Pick<PortfolioStore, 'positionIds' | 'positionsById' | 'pricesBySymbol'>

let wsManager: ReyaWsManager | null = null

function getOrCreateWsManager(set: (partial: Partial<PortfolioStore>) => void, get: () => PortfolioStore) {
  if (wsManager) {
    return wsManager
  }

  wsManager = new ReyaWsManager({
    onStatusChange: (status) => set({ wsStatus: status }),
    onPriceSnapshots: (snapshots) => get().ingestPriceSnapshots(snapshots),
    onError: (message) => {
      const currentError = get().positionsError
      set({ positionsError: currentError ?? message })
    },
  })

  return wsManager
}

function toFiniteNumber(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function toDirection(side: ReyaWalletPositionDto['side']): PositionDirection {
  return side === 'B' ? 'short' : 'long'
}

function positionId(accountId: number, symbol: string) {
  return `${accountId}:${symbol}`
}

function marketFromSymbol(symbol: string) {
  return symbol.replace(/RUSDPERP$/, '')
}

function normalizePosition(raw: ReyaWalletPositionDto): PortfolioPosition {
  const direction = toDirection(raw.side)
  const qty = toFiniteNumber(raw.qty)
  const signedQty = direction === 'long' ? Math.abs(qty) : -Math.abs(qty)

  return {
    id: positionId(raw.accountId, raw.symbol),
    exchangeId: raw.exchangeId,
    accountId: raw.accountId,
    symbol: raw.symbol,
    market: marketFromSymbol(raw.symbol),
    direction,
    baseExposure: signedQty,
    avgEntryPrice: toFiniteNumber(raw.avgEntryPrice),
    avgEntryFundingValue: toFiniteNumber(raw.avgEntryFundingValue),
    lastTradeSequenceNumber: raw.lastTradeSequenceNumber,
  }
}

function hasMeaningfulDifference(previous: number, next: number) {
  const absoluteDiff = Math.abs(previous - next)
  const relativeDiff = absoluteDiff / Math.max(Math.abs(previous), 1)
  return absoluteDiff > 1e-10 && relativeDiff > 1e-8
}

export const usePortfolioStore = create<PortfolioStore>((set, get) => ({
  walletInput: DEFAULT_TEST_WALLET,
  activeWallet: null,
  positionsById: {},
  positionIds: [],
  pricesBySymbol: {},
  trackedSymbols: {},
  isLoadingPositions: false,
  positionsError: null,
  wsStatus: 'idle',

  setWalletInput: (value) => {
    set({ walletInput: value })
  },

  loadWalletPositions: async (walletAddress) => {
    const wallet = walletAddress.trim()
    if (!isValidWalletAddress(wallet)) {
      set({
        isLoadingPositions: false,
        positionsError: 'Please enter a valid wallet address.',
      })
      return
    }

    set({
      isLoadingPositions: true,
      positionsError: null,
      activeWallet: wallet,
    })

    try {
      const payload = await fetchWalletPositions(wallet)
      const normalized = payload.map(normalizePosition)
      const sorted = [...normalized].sort((a, b) => Math.abs(b.baseExposure) - Math.abs(a.baseExposure))

      const positionsById: Record<string, PortfolioPosition> = {}
      const trackedSymbols: Record<string, true> = {}
      for (const position of sorted) {
        positionsById[position.id] = position
        trackedSymbols[position.symbol] = true
      }

      set({
        positionsById,
        positionIds: sorted.map((position) => position.id),
        trackedSymbols,
        isLoadingPositions: false,
      })

      get().connectMarketFeed()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load wallet positions.'
      set({
        isLoadingPositions: false,
        positionsError: message,
      })
    }
  },

  ingestPriceSnapshots: (snapshots) => {
    if (snapshots.length === 0) {
      return
    }

    set((state) => {
      let changed = false
      let nextPrices = state.pricesBySymbol

      for (const snapshot of snapshots) {
        if (!state.trackedSymbols[snapshot.symbol]) {
          continue
        }

        const previous = state.pricesBySymbol[snapshot.symbol]
        if (
          previous &&
          previous.updatedAt === snapshot.updatedAt &&
          !hasMeaningfulDifference(previous.markPrice, snapshot.markPrice)
        ) {
          continue
        }

        if (!changed) {
          changed = true
          nextPrices = { ...state.pricesBySymbol }
        }

        nextPrices[snapshot.symbol] = {
          symbol: snapshot.symbol,
          markPrice: snapshot.markPrice,
          oraclePrice: snapshot.oraclePrice,
          updatedAt: snapshot.updatedAt,
        }
      }

      return changed ? { pricesBySymbol: nextPrices } : state
    })
  },

  connectMarketFeed: () => {
    const manager = getOrCreateWsManager(set, get)
    manager.connect()
  },

  disconnectMarketFeed: () => {
    wsManager?.disconnect()
  },
}))

export function derivePortfolioRows(input: PortfolioRowsInput): PortfolioRow[] {
  return input.positionIds
    .map((id) => {
      const position = input.positionsById[id]
      if (!position) {
        return null
      }

      const liveMarkPrice = input.pricesBySymbol[position.symbol]?.markPrice
      const markPrice = Number.isFinite(liveMarkPrice) ? (liveMarkPrice as number) : position.avgEntryPrice
      const positionValue = Math.abs(position.baseExposure) * markPrice

      return {
        id: position.id,
        market: position.market,
        symbol: position.symbol,
        accountId: position.accountId,
        direction: position.direction,
        baseExposure: position.baseExposure,
        markPrice,
        positionValue,
        isLivePrice: Number.isFinite(liveMarkPrice),
      } satisfies PortfolioRow
    })
    .filter((row): row is PortfolioRow => row !== null)
}

export function selectPortfolioRows(state: PortfolioStore): PortfolioRow[] {
  return derivePortfolioRows({
    positionIds: state.positionIds,
    positionsById: state.positionsById,
    pricesBySymbol: state.pricesBySymbol,
  })
}

export function formatCompact(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(value)
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}
