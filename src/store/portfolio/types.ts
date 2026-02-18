import type { StateCreator } from "zustand";

import type {
  ReyaWsManager,
  WsConnectionStatus,
} from "../../lib/reya/wsManager";
import type { PriceSnapshot } from "../../lib/reya/wsChannels";
import type { ReyaWalletPositionDto } from "../../lib/reya/types";

export type PositionDirection = "long" | "short";

export type PortfolioPosition = {
  id: string;
  exchangeId: number;
  accountId: number;
  symbol: string;
  market: string;
  direction: PositionDirection;
  baseExposure: number;
  avgEntryPrice: number;
  avgEntryFundingValue: number;
  lastTradeSequenceNumber: number;
};

export type MarketPrice = {
  symbol: string;
  markPrice: number;
  oraclePrice: number;
  updatedAt: number;
};

export type PortfolioRow = {
  id: string;
  market: string;
  symbol: string;
  accountId: number;
  direction: PositionDirection;
  baseExposure: number;
  markPrice: number;
  positionValue: number;
  isLivePrice: boolean;
};

export type WalletSliceState = {
  walletInput: string;
  activeWallet: string | null;
  isLoadingPositions: boolean;
  positionsError: string | null;
};

export type WalletSliceActions = {
  setWalletInput: (value: string) => void;
};

export type PositionsSliceState = {
  positionsById: Record<string, PortfolioPosition>;
  positionIds: string[];
  trackedSymbols: Record<string, true>;
};

export type PositionsSliceActions = {
  loadWalletPositions: (walletAddress: string) => Promise<void>;
  ingestPositionUpdates: (dtos: ReyaWalletPositionDto[]) => void;
};

export type PricesSliceState = {
  pricesBySymbol: Record<string, MarketPrice>;
  wsStatus: WsConnectionStatus;
};

export type PricesSliceActions = {
  ingestPriceSnapshots: (snapshots: PriceSnapshot[]) => void;
  connectMarketFeed: (wallet: string) => void;
  disconnectMarketFeed: () => void;
};

export type PortfolioState = WalletSliceState &
  PositionsSliceState &
  PricesSliceState;
export type PortfolioActions = WalletSliceActions &
  PositionsSliceActions &
  PricesSliceActions;
export type PortfolioStore = PortfolioState & PortfolioActions;

export type PortfolioSliceCreator<TSlice> = StateCreator<
  PortfolioStore,
  [],
  [],
  TSlice
>;

export type WsRuntime = {
  manager: ReyaWsManager | null;
};
