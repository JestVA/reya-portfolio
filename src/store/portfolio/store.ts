import { create } from 'zustand'

import { createWalletSlice } from './slices/createWalletSlice'
import { createPositionsSlice } from './slices/createPositionsSlice'
import { createPricesSlice } from './slices/createPricesSlice'
import type { PortfolioStore } from './types'

export const usePortfolioStore = create<PortfolioStore>()((...args) => ({
  ...createWalletSlice(...args),
  ...createPositionsSlice(...args),
  ...createPricesSlice(...args),
}))
