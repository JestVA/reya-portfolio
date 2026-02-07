import { formatCompact } from '../../store/portfolio'

export function getUtcTimeLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(new Date())
}

export function formatMarkPrice(value: number) {
  const maximumFractionDigits = value >= 1000 ? 2 : value >= 1 ? 4 : 6
  return formatCompact(value, maximumFractionDigits)
}

export function walletPreview(wallet: string | null) {
  if (!wallet) {
    return 'No wallet loaded'
  }

  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
}
