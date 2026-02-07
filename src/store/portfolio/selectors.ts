import type { PortfolioRow, PortfolioStore } from './types'

export type PortfolioRowsInput = Pick<PortfolioStore, 'positionIds' | 'positionsById' | 'pricesBySymbol'>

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
