import { formatRub, pricedTotalKopecks } from '../domain/money'
import type { OrderView } from '../domain/scenario'
import type { Order } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'

interface Props {
  order: Order
  view: OrderView
}

export function MobilePayBar({ order, view }: Props) {
  if (!view.invoiceAvailable) {
    return null
  }
  return (
    <div className="paybar" aria-label="Сумма и счёт">
      <div className="paybar__sum">
        <span className="paybar__label">
          {view.payment.id === 'paid' ? 'Оплачено' : view.payment.id === 'checking' ? 'Проверяем оплату' : 'К оплате'}
        </span>
        <span className="paybar__value">{formatRub(pricedTotalKopecks(view.items))}</span>
      </div>
      <InvoiceButton invoice={order.invoice} available paid={view.payment.id === 'paid'} compact />
    </div>
  )
}
