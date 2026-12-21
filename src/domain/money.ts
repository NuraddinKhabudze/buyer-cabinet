import type { OrderItem } from './types'

const wholeRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const withKopecks = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatRub(kopecks: number): string {
  const formatter = kopecks % 100 === 0 ? wholeRubles : withKopecks
  return formatter.format(kopecks / 100)
}

export function pricedItems(items: OrderItem[]): OrderItem[] {
  return items.filter((item) => item.status === 'matched' && item.lineTotalKopecks !== null)
}

export function pricedTotalKopecks(items: OrderItem[]): number {
  return pricedItems(items).reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0)
}

export function lineTotalMatchesPrice(item: OrderItem): boolean {
  if (item.unitPriceKopecks === null || item.lineTotalKopecks === null) {
    return item.unitPriceKopecks === item.lineTotalKopecks
  }
  return item.unitPriceKopecks * item.quantity === item.lineTotalKopecks
}

export function positionsGenitive(count: number): string {
  return count % 10 === 1 && count % 100 !== 11 ? 'позиции' : 'позиций'
}

export function pluralPositions(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'позиция'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'позиции'
  return 'позиций'
}
