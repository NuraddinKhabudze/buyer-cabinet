import { PROCESSING_STAGES, type OrderView } from '../domain/scenario'
import { pluralPositions } from '../domain/money'
import type { Order } from '../domain/types'

interface Props {
  order: Order
  view: OrderView
}

export function OrderTitle({ order, view }: Props) {
  const stage = PROCESSING_STAGES[view.processingIndex]
  const paymentTone = view.payment.id === 'paid' ? 'success' : view.payment.id === 'awaiting' ? 'warning' : 'neutral'

  return (
    <header className="title">
      <div className="title__text">
        <p className="title__crumbs">Мои заявки <span aria-hidden="true">/</span> {order.payer.name}</p>
        <h1 className="title__h1">Заявка № {order.number}</h1>
        <p className="title__meta">
          {view.items.length} {pluralPositions(view.items.length)} · подобрано {view.matchedCount}
        </p>
      </div>
      <div className="title__chips" aria-label="Статусы">
        <span className="chip chip--info">
          <span className="chip__dot" />
          <span className="chip__label">Заявка</span>
          {stage.title}
        </span>
        <span className={`chip chip--${paymentTone}`}>
          <span className="chip__dot" />
          <span className="chip__label">Оплата</span>
          {view.payment.title}
        </span>
      </div>
    </header>
  )
}
