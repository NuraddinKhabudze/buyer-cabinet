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
  if (!available) {
    return (
      <div className="invoice">
        <button type="button" className="btn btn--primary" disabled>
          <Icon name="download" size={18} />
          {compact ? 'Счёт' : 'Скачать счёт (PDF)'}
        </button>
        {!compact && <p className="invoice__hint">Счёт появится, когда будет готово предложение.</p>}
      </div>
    )
  }

  return (
    <div className="invoice">
      <a
        className={`btn ${paid ? 'btn--secondary' : 'btn--primary'}`}
        href={invoiceHref(invoice)}
        download={invoiceDownloadName(invoice)}
      >
        <Icon name="download" size={18} />
        {compact ? 'Счёт PDF' : 'Скачать счёт (PDF)'}
      </a>
      {!compact && <p className="invoice__hint">Счёт № {invoice.number}. {invoice.note}</p>}
    </div>
  )
}
