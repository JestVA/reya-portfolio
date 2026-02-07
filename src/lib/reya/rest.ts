import { REYA_REST_BASE_URL } from './config'
import type { ReyaWalletPositionDto } from './types'

export function isValidWalletAddress(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim())
}

export async function fetchWalletPositions(walletAddress: string): Promise<ReyaWalletPositionDto[]> {
  const wallet = walletAddress.trim()
  if (!isValidWalletAddress(wallet)) {
    throw new Error('Invalid wallet address. Expected a 0x-prefixed 40-byte hex address.')
  }

  const response = await fetch(`${REYA_REST_BASE_URL}/v2/wallet/${wallet}/positions`, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Failed to fetch wallet positions (${response.status}): ${body || response.statusText}`)
  }

  const payload = (await response.json()) as unknown
  if (!Array.isArray(payload)) {
    throw new Error('Unexpected wallet positions response shape.')
  }

  return payload as ReyaWalletPositionDto[]
}
