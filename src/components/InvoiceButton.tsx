import { invoiceDownloadName, invoiceHref } from '../domain/invoice'
import type { Invoice } from '../domain/types'
import { Icon } from './Icon'

interface Props {
  invoice: Invoice
  available: boolean
  paid: boolean
  compact?: boolean
}

export function InvoiceButton({ invoice, available, paid, compact = false }: Props) {
  const text = compact ? 'Счёт PDF' : 'Скачать счёт (PDF)'

  if (!available) {
    return (
      <button type="button" className="btn btn--primary" disabled title="Счёт появится, когда будет готово предложение">
        <Icon name="download" size={18} />
        {text}
      </button>
    )
  }

  return (
    <a
      className={`btn ${paid ? 'btn--secondary' : 'btn--primary'}`}
      href={invoiceHref(invoice)}
      download={invoiceDownloadName(invoice)}
    >
      <Icon name="download" size={18} />
      {text}
    </a>
  )
}
