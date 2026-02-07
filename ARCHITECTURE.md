# Architecture

```mermaid
flowchart LR
  subgraph UI["UI Layer (Presentational)"]
    WalletInput["Wallet Input + Load Button"]
    PositionsTable["Positions Table"]
    StatusBar["Footer / Status"]
  end

  subgraph App["App Layer"]
    Scene["PortfolioScenePage"]
    Selectors["Derived Selectors\n(position value = baseExposure * markPrice)"]
  end

  subgraph Store["Global State (Zustand)"]
    WalletState["Wallet State\n(walletInput, activeWallet, loading, error)"]
    PositionState["Positions Slice\n(positionsById, positionIds, trackedSymbols)"]
    PriceState["Prices Slice\n(pricesBySymbol, wsStatus)"]
    Actions["Actions\nloadWalletPositions, ingestPriceSnapshots,\nconnect/disconnect feed"]
  end

  subgraph Network["Data Sources"]
    RestAPI["Reya REST API\n/v2/wallet/{address}/positions"]
    WsEndpoint["Reya WebSocket\n/v2/prices channel"]
  end

  subgraph Socket["Socket Runtime"]
    WsManager["WS Manager\n(subscribe, reconnect, parse channel messages)"]
  end

  WalletInput -->|submit wallet| Actions
  Actions -->|fetch positions| RestAPI
  RestAPI -->|positions payload| Actions
  Actions --> PositionState
  Actions --> WalletState

  Actions -->|connect feed| WsManager
  WsManager -->|subscribe| WsEndpoint
  WsEndpoint -->|price ticks| WsManager
  WsManager -->|normalized snapshots| Actions
  Actions --> PriceState

  PositionState --> Selectors
  PriceState --> Selectors
  Selectors --> PositionsTable

  WalletState --> WalletInput
  WalletState --> StatusBar

  Scene --> WalletInput
  Scene --> PositionsTable
  Scene --> StatusBar
```
