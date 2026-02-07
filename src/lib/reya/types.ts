export type ReyaPositionSide = 'A' | 'B'

export type ReyaWalletPositionDto = {
  exchangeId: number
  symbol: string
  accountId: number
  qty: string
  side: ReyaPositionSide
  avgEntryPrice: string
  avgEntryFundingValue: string
  lastTradeSequenceNumber: number
}

export type ReyaPriceTickDto = {
  symbol: string
  oraclePrice: string
  poolPrice: string
  updatedAt: number
}

export type ReyaPricesSubscribedMessage = {
  type: 'subscribed'
  channel: '/v2/prices'
  contents: ReyaPriceTickDto[]
}

export type ReyaPricesChannelDataMessage = {
  type: 'channel_data'
  channel: '/v2/prices'
  timestamp: number
  data: ReyaPriceTickDto[]
}

export type ReyaWsErrorMessage = {
  type: 'error'
  message: string
}

export type ReyaWsMessage =
  | ReyaPricesSubscribedMessage
  | ReyaPricesChannelDataMessage
  | ReyaWsErrorMessage
  | Record<string, unknown>
