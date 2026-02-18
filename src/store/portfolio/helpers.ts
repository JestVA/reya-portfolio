import type { ReyaWalletPositionDto } from "../../lib/reya/types";

import type { PortfolioPosition, PositionDirection } from "./types";

export function toFiniteNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toDirection(
  side: ReyaWalletPositionDto["side"],
): PositionDirection {
  return side === "B" ? "short" : "long";
}

export function positionId(accountId: number, symbol: string) {
  return `${accountId}:${symbol}`;
}

export function marketFromSymbol(symbol: string) {
  return symbol.replace(/RUSDPERP$/, "");
}

export function normalizePosition(
  raw: ReyaWalletPositionDto,
): PortfolioPosition {
  const direction = toDirection(raw.side);
  const qty = toFiniteNumber(raw.qty);
  const signedQty = direction === "long" ? Math.abs(qty) : -Math.abs(qty);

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
  };
}

export function hasMeaningfulDifference(previous: number, next: number) {
  const absoluteDiff = Math.abs(previous - next);
  const relativeDiff = absoluteDiff / Math.max(Math.abs(previous), 1);
  return absoluteDiff > 1e-10 && relativeDiff > 1e-8;
}

export function isValidWalletAddress(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}
