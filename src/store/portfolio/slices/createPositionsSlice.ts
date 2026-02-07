import { fetchWalletPositions, isValidWalletAddress } from '../../../lib/reya/rest'

import { normalizePosition } from '../helpers'
import type { PortfolioPosition, PortfolioSliceCreator, PositionsSliceActions, PositionsSliceState } from '../types'

type PositionsSlice = PositionsSliceState & PositionsSliceActions

export const createPositionsSlice: PortfolioSliceCreator<PositionsSlice> = (set, get) => ({
  positionsById: {},
  positionIds: [],
  trackedSymbols: {},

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
})
