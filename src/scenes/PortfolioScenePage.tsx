import { useEffect, useState } from 'react'
import './PortfolioScenePage.css'
import dashboardOverviewIcon from '../assets/dashboard-overview.svg'
import reyaLogo from '../assets/logo-reya.svg'

type MarketTone = 'positive' | 'negative'

type PositionRow = {
  market: string
  marketTone: MarketTone
  leverage?: string
  size: string
  positionValue: string
  markPrice: string
}

const rows: PositionRow[] = [
  {
    market: 'ETH',
    marketTone: 'negative',
    size: '1.30',
    positionValue: '$30.01',
    markPrice: '1,450.03',
  },
  {
    market: 'BTC',
    marketTone: 'positive',
    size: '123.30',
    positionValue: '$134,307,430.01',
    markPrice: '45,450.03',
  },
  {
    market: 'SOL',
    marketTone: 'negative',
    size: '135.30',
    positionValue: '$107,430.01',
    markPrice: '445,450.03',
  },
  {
    market: 'ETH',
    marketTone: 'negative',
    size: '1.30',
    positionValue: '$30.01',
    markPrice: '1,450.03',
  },
  {
    market: 'kSHIB',
    marketTone: 'positive',
    size: '1,283.30',
    positionValue: '$30.01',
    markPrice: '45,450.03',
  },
  {
    market: 'PYTH',
    marketTone: 'negative',
    leverage: '5x',
    size: '1345.30',
    positionValue: '$0.01',
    markPrice: '445,450.03',
  },
  {
    market: 'ETH',
    marketTone: 'negative',
    leverage: '15x',
    size: '1.30',
    positionValue: '$670.01',
    markPrice: '1,450.03',
  },
]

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

function TopNav() {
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
      <div className="portfolio-wallet-pill" data-node-id="201:44">
        0x4cd...239x
      </div>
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
  return (
    <section className="portfolio-positions" data-node-id="201:62">
      <h1 className="portfolio-positions-title" data-node-id="201:63">
        Positions
      </h1>
      <div className="portfolio-grid-scroll">
        <div className="portfolio-grid">
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Market</h2>
            {rows.map((row) => (
              <p key={`${row.market}-${row.size}-${row.positionValue}`} className="portfolio-cell portfolio-cell--market">
                <span className={`portfolio-market-tone portfolio-market-tone--${row.marketTone}`}>{row.market}</span>
                {row.leverage ? <span className="portfolio-market-leverage">{row.leverage}</span> : null}
              </p>
            ))}
          </div>
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Size</h2>
            {rows.map((row) => (
              <p key={`${row.market}-${row.size}-size`} className="portfolio-cell">
                {row.size}
              </p>
            ))}
          </div>
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Position Value</h2>
            {rows.map((row) => (
              <p key={`${row.market}-${row.positionValue}-value`} className="portfolio-cell">
                {row.positionValue}
              </p>
            ))}
          </div>
          <div className="portfolio-column">
            <h2 className="portfolio-column-label">Mark Price</h2>
            {rows.map((row) => (
              <p key={`${row.market}-${row.markPrice}-price`} className="portfolio-cell">
                {row.markPrice}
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

function DecorativeLines() {
  return (
    <>
      <span className="portfolio-fade" aria-hidden="true" data-node-id="201:34" />
    </>
  )
}

export default function PortfolioScenePage() {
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
        <DecorativeLines />
      </div>
    </main>
  )
}
