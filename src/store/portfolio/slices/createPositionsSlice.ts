import { isValidWalletAddress, normalizePosition } from "../helpers";

import type {
  PortfolioPosition,
  PortfolioSliceCreator,
  PositionsSliceActions,
  PositionsSliceState,
} from "../types";

type PositionsSlice = PositionsSliceState & PositionsSliceActions;

export const createPositionsSlice: PortfolioSliceCreator<PositionsSlice> = (
  set,
  get,
) => ({
  positionsById: {},
  positionIds: [],
  trackedSymbols: {},

  loadWalletPositions: async (walletAddress) => {
    const wallet = walletAddress.trim();
    if (!isValidWalletAddress(wallet)) {
      set({
        isLoadingPositions: false,
        positionsError: "Please enter a valid wallet address.",
      });
      return;
    }

    set({
      isLoadingPositions: true,
      positionsError: null,
      activeWallet: wallet,
      positionsById: {},
      positionIds: [],
      trackedSymbols: {},
    });

    get().connectMarketFeed(wallet);
  },

  ingestPositionUpdates: (dtos) => {
    console.log("called with dtos", dtos);
    const normalized = dtos.map(normalizePosition);
    const sorted = [...normalized].sort(
      (a, b) => Math.abs(a.baseExposure) - Math.abs(b.baseExposure),
    );
    const positionsById: Record<string, PortfolioPosition> = {};
    const trackedSymbols: Record<string, true> = {};
    for (const position of sorted) {
      positionsById[position.id] = position;
      trackedSymbols[position.symbol] = true;
    }

    set({
      positionsById,
      positionIds: sorted.map((position) => position.id),
      trackedSymbols,
      isLoadingPositions: false,
    });
  },
});
