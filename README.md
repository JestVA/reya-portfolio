# Reya Portfolio Challenge

Small React + TypeScript app that renders a Figma-matched portfolio page, loads wallet positions from Reya REST, and updates mark prices live from Reya WebSocket.

## Run

```bash
bun install
bun dev
```

Build/lint:

```bash
bun run build
bun run lint
```

Optional env overrides:
- `VITE_REYA_REST_BASE_URL` (default: `https://api.reya.xyz`)
- `VITE_REYA_WS_URL` (default: `wss://ws.reya.xyz`)

## Approach (brief)

- UI is split into presentational components under `src/scenes/portfolio/components`.
- Global state uses Zustand with slice-style structure under `src/store/portfolio`:
- wallet slice: input/loading/error/active wallet
- positions slice: normalized positions + tracked symbols
- prices slice: latest mark prices + websocket status
- Real-time flow:
1. submit wallet
2. fetch `/v2/wallet/{address}/positions`
3. connect WS and subscribe to `/v2/prices`
4. cache latest prices by symbol
5. derive table rows (`positionValue = abs(baseExposure) * markPrice`)
- Update handling avoids unnecessary state writes when price changes are insignificant.

Trade-offs:
- Keep math numeric/simple for UI speed/readability (no big-number lib yet).
- Focused on clean data flow and render stability over deep backend abstraction.

## How to test

1. Start app with `bun dev`.
2. Use wallet `0xB4B77d6180cc14472A9a7BDFF01cc2459368D413` and click `Load`.
3. Confirm positions appear.
4. Leave page open and confirm Mark Price / Position Value update over time.
5. Try invalid wallet input to verify error state.

## Testing / deployment / monitoring notes

- Testing (next step): unit test selectors/parsers/store actions + lightweight integration test around wallet load and WS ingestion.
- Deployment: static front-end deploy (Vercel/Netlify/Cloudflare Pages) with env-configured endpoints.
- Monitoring: capture WS reconnect counts, REST failures, and client-side errors (e.g. Sentry + basic analytics/logging). 
