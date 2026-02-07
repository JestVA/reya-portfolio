import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './PortfolioScenePage.css'
import dashboardOverviewIcon from '../assets/dashboard-overview.svg'
import reyaLogo from '../assets/logo-reya.svg'
import {
  derivePortfolioRows,
  formatCompact,
  formatCurrency,
  usePortfolioStore,
} from '../store/portfolioStore'

function getUtcTimeLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(new Date())
}

function GlyphSeparator() {
  return <span className="portfolio-separator" aria-hidden="true" />
}

function formatMarkPrice(value: number) {
  const maximumFractionDigits = value >= 1000 ? 2 : value >= 1 ? 4 : 6
  return formatCompact(value, maximumFractionDigits)
}

function walletPreview(wallet: string | null) {
  if (!wallet) {
    return 'No wallet loaded'
  }

  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
}

function TopNav() {
  const walletInput = usePortfolioStore((state) => state.walletInput)
  const activeWallet = usePortfolioStore((state) => state.activeWallet)
  const isLoadingPositions = usePortfolioStore((state) => state.isLoadingPositions)
  const setWalletInput = usePortfolioStore((state) => state.setWalletInput)
  const loadWalletPositions = usePortfolioStore((state) => state.loadWalletPositions)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadWalletPositions(walletInput)
  }

  return (
    <header className="portfolio-top-nav" data-node-id="201:35">
      <div className="portfolio-brand-nav" data-name="Nav" data-node-id="201:36">
        <span className="portfolio-logo-wrap" data-node-id="201:37">
          <img src={reyaLogo} alt="Brand mark" className="portfolio-logo" />
        </span>
        <span className="portfolio-nav-divider" aria-hidden="true" />
        <span className="portfolio-nav-item" data-node-id="201:42">
          Portfolio
        </span>
      </div>
      <form className="portfolio-wallet-form" data-node-id="201:44" onSubmit={handleSubmit}>
        <input
          className="portfolio-wallet-input"
          aria-label="Wallet address"
          value={walletInput}
          onChange={(event) => setWalletInput(event.target.value)}
          placeholder="0x..."
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <button className="portfolio-wallet-button" type="submit" disabled={isLoadingPositions}>
          {isLoadingPositions ? 'Loading' : 'Load'}
        </button>
        <span className="portfolio-wallet-pill">{walletPreview(activeWallet)}</span>
      </form>
    </header>
  )
}

function Sidebar() {
  return (
    <aside className="portfolio-sidebar" data-node-id="201:47">
      <div className="portfolio-sidebar-highlight" data-node-id="201:50">
        <span className="portfolio-sidebar-icon" data-node-id="201:51">
          <img src={dashboardOverviewIcon} alt="" />
        </span>
        <span className="portfolio-sidebar-label">Overview</span>
      </div>
      <div className="portfolio-sidebar-subitem" data-node-id="201:59">
        Portfolio Overview
      </div>
    </aside>
  )
}

function PositionsPanel() {
  const positionIds = usePortfolioStore((state) => state.positionIds)
  const positionsById = usePortfolioStore((state) => state.positionsById)
  const pricesBySymbol = usePortfolioStore((state) => state.pricesBySymbol)
  const activeWallet = usePortfolioStore((state) => state.activeWallet)
  const isLoadingPositions = usePortfolioStore((state) => state.isLoadingPositions)
  const positionsError = usePortfolioStore((state) => state.positionsError)
  const wsStatus = usePortfolioStore((state) => state.wsStatus)
  const rows = useMemo(
    () => derivePortfolioRows({ positionIds, positionsById, pricesBySymbol }),
    [positionIds, positionsById, pricesBySymbol],
  )

  return (
    <section className="portfolio-positions" data-node-id="201:62">
      <h1 className="portfolio-positions-title" data-node-id="201:63">
        Positions
      </h1>
      <p className="portfolio-positions-meta">
        <span>Wallet: {walletPreview(activeWallet)}</span>
        <span>Feed: {wsStatus}</span>
        <span>Rows: {rows.length}</span>
      </p>
      {positionsError ? <p className="portfolio-error-text">{positionsError}</p> : null}
      {!positionsError && isLoadingPositions ? <p className="portfolio-muted-text">Loading positions...</p> : null}
      {!positionsError && !isLoadingPositions && rows.length === 0 ? (
        <p className="portfolio-muted-text">No open positions found for this wallet.</p>
      ) : null}
      <div className="portfolio-grid-scroll">
        <div className="portfolio-grid">
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Market</h2>
            {rows.map((row) => (
              <p key={`${row.id}-market`} className="portfolio-cell portfolio-cell--market">
                <span className={`portfolio-market-tone portfolio-market-tone--${row.direction === 'long' ? 'positive' : 'negative'}`}>
                  {row.market}
                </span>
                <span className="portfolio-market-leverage">
                  {row.direction === 'long' ? 'LONG' : 'SHORT'} · A{row.accountId}
                </span>
              </p>
            ))}
          </div>
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Size</h2>
            {rows.map((row) => (
              <p key={`${row.id}-size`} className="portfolio-cell">
                {formatCompact(Math.abs(row.baseExposure), 4)} {row.market}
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

function BottomStatusBar() {
  const [utcTime, setUtcTime] = useState(() => getUtcTimeLabel())

  useEffect(() => {
    const tick = () => setUtcTime(getUtcTimeLabel())
    const intervalId = window.setInterval(tick, 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <footer className="portfolio-status-bar" data-node-id="201:21">
      <div className="portfolio-status-group">
        <p className="portfolio-status-time">
          <span>{utcTime}</span>
          <span className="portfolio-status-muted"> UTC</span>
        </p>
        <GlyphSeparator />
      </div>
      <div className="portfolio-status-group">
        <a
          className="portfolio-status-link"
          href="https://docs.reya.xyz/"
          target="_blank"
          rel="noreferrer"
        >
          Docs <strong aria-hidden="true">↗</strong>
        </a>
        <GlyphSeparator />
        <a
          className="portfolio-status-muted"
          href="https://discord.com/invite/reyaxyz"
          target="_blank"
          rel="noreferrer"
        >
          Support
        </a>
        <GlyphSeparator />
      </div>
    </footer>
  )
}

export default function PortfolioScenePage() {
  useEffect(() => {
    const store = usePortfolioStore.getState()
    void store.loadWalletPositions(store.walletInput)

    return () => {
      usePortfolioStore.getState().disconnectMarketFeed()
    }
  }, [])

  return (
    <main className="portfolio-scene" data-name="Portfolio" data-node-id="201:20">
      <div className="portfolio-frame">
        <TopNav />
        <div className="portfolio-content">
          <Sidebar />
          <div className="portfolio-main">
            <PositionsPanel />
          </div>
        </div>
        <BottomStatusBar />
      </div>
    </main>
  )
}
