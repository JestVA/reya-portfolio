import { useMemo } from 'react'

import {
  derivePortfolioRows,
  formatCompact,
  formatCurrency,
  usePortfolioStore,
} from '../../../store/portfolio'
import { formatMarkPrice } from '../utils'

export function PositionsPanel() {
  const positionIds = usePortfolioStore((state) => state.positionIds)
  const positionsById = usePortfolioStore((state) => state.positionsById)
  const pricesBySymbol = usePortfolioStore((state) => state.pricesBySymbol)
  const isLoadingPositions = usePortfolioStore((state) => state.isLoadingPositions)
  const positionsError = usePortfolioStore((state) => state.positionsError)

  const rows = useMemo(
    () => derivePortfolioRows({ positionIds, positionsById, pricesBySymbol }),
    [positionIds, positionsById, pricesBySymbol],
  )

  return (
    <section className="portfolio-positions" data-node-id="201:62">
      <h1 className="portfolio-positions-title" data-node-id="201:63">
        Positions
      </h1>

      {positionsError ? <p className="portfolio-error-text">{positionsError}</p> : null}
      {!positionsError && isLoadingPositions ? (
        <p className="portfolio-muted-text">Loading positions...</p>
      ) : null}
      {!positionsError && !isLoadingPositions && rows.length === 0 ? (
        <p className="portfolio-muted-text">No open positions found for this wallet.</p>
      ) : null}

      <div className="portfolio-grid-scroll">
        <div className="portfolio-grid">
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Market</h2>
            {rows.map((row) => (
              <p key={`${row.id}-market`} className="portfolio-cell portfolio-cell--market">
                <span
                  className={`portfolio-market-tone portfolio-market-tone--${row.direction === 'long' ? 'positive' : 'negative'}`}
                >
                  {row.market}
                </span>
              </p>
            ))}
          </div>

          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Size</h2>
            {rows.map((row) => (
              <p key={`${row.id}-size`} className="portfolio-cell">
                {formatCompact(Math.abs(row.baseExposure), 4)}
              </p>
            ))}
          </div>

          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Position Value</h2>
            {rows.map((row) => (
              <p key={`${row.id}-value`} className="portfolio-cell">
                {formatCurrency(row.positionValue)}
              </p>
            ))}
          </div>

          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Mark Price</h2>
            {rows.map((row) => (
              <p
                key={`${row.id}-price`}
                className={`portfolio-cell ${row.isLivePrice ? 'portfolio-price-live' : 'portfolio-price-fallback'}`}
              >
                {formatMarkPrice(row.markPrice)}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
