import { DEFAULT_TEST_WALLET } from '../../../lib/reya/config'

import type { PortfolioSliceCreator, WalletSliceActions, WalletSliceState } from '../types'

type WalletSlice = WalletSliceState & WalletSliceActions

export const createWalletSlice: PortfolioSliceCreator<WalletSlice> = (set) => ({
  walletInput: DEFAULT_TEST_WALLET,
  activeWallet: null,
  isLoadingPositions: false,
  positionsError: null,

  setWalletInput: (value) => {
    set({ walletInput: value })
  },
})
