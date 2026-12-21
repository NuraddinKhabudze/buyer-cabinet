import type { Invoice } from '../domain/types'

interface Props {
  invoice: Invoice
  available: boolean
  paid: boolean
}

export function invoiceHref(invoice: Invoice): string {
  return `${import.meta.env.BASE_URL}${invoice.filename}`
}

export function InvoiceButton({ invoice, available, paid }: Props) {
  if (!available) {
    return (
      <div className="invoice">
        <button type="button" className="btn btn--primary" disabled aria-describedby="invoice-hint">
          Скачать счёт (PDF)
        </button>
        <p id="invoice-hint" className="invoice__hint">Счёт появится, когда будет готово предложение.</p>
      </div>
    )
  }

  return (
    <div className="invoice">
      <a
        className={`btn ${paid ? 'btn--secondary' : 'btn--primary'}`}
        href={invoiceHref(invoice)}
        download={`Счёт ${invoice.number}.pdf`}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
        Скачать счёт (PDF)
      </a>
      <p className="invoice__hint">Счёт № {invoice.number}. {invoice.note}</p>
    </div>
  )
}
