import { useEffect, useState } from 'react'

import { GlyphSeparator } from './GlyphSeparator'
import { getUtcTimeLabel } from '../utils'

export function BottomStatusBar() {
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
        <a className="portfolio-status-link" href="https://docs.reya.xyz/" target="_blank" rel="noreferrer">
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
