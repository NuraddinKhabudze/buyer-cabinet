import type { Invoice } from './types'

export function invoiceHref(invoice: Invoice): string {
  return `${import.meta.env.BASE_URL}${invoice.filename}`
}

export function invoiceDownloadName(invoice: Invoice): string {
  return `Счёт ${invoice.number}.pdf`
}
