import { getOrCreateWsManager } from "../wsRuntime";
import { hasMeaningfulDifference } from "../helpers";
import type {
  MarketPrice,
  PortfolioSliceCreator,
  PricesSliceActions,
  PricesSliceState,
} from "../types";

type PricesSlice = PricesSliceState & PricesSliceActions;

export const createPricesSlice: PortfolioSliceCreator<PricesSlice> = (
  set,
  get,
) => ({
  pricesBySymbol: {},
  wsStatus: "idle",

  ingestPriceSnapshots: (snapshots) => {
    if (snapshots.length === 0) {
      return;
    }

    set((state) => {
      let changed = false;
      let nextPrices = state.pricesBySymbol;

      for (const snapshot of snapshots) {
        if (!state.trackedSymbols[snapshot.symbol]) {
          continue;
        }

        const previous = state.pricesBySymbol[snapshot.symbol];
        if (
          previous &&
          previous.updatedAt === snapshot.updatedAt &&
          !hasMeaningfulDifference(previous.markPrice, snapshot.markPrice)
        ) {
          continue;
        }

        if (!changed) {
          changed = true;
          nextPrices = { ...state.pricesBySymbol };
        }

        nextPrices[snapshot.symbol] = {
          symbol: snapshot.symbol,
          markPrice: snapshot.markPrice,
          oraclePrice: snapshot.oraclePrice,
          updatedAt: snapshot.updatedAt,
        } satisfies MarketPrice;
      }

      return changed ? { pricesBySymbol: nextPrices } : state;
    });
  },

  connectMarketFeed: (wallet) => {
    const manager = getOrCreateWsManager(
      (partial) => set(partial),
      () => get(),
    );
    manager.connect(wallet);
  },

  disconnectMarketFeed: () => {
    const manager = getOrCreateWsManager(
      (partial) => set(partial),
      () => get(),
    );
    manager.disconnect();
  },
});
