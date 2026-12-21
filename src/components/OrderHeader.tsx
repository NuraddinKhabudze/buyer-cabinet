import { PROCESSING_STAGES, type OrderView } from '../domain/scenario'
import { formatRub, pluralPositions, positionsGenitive, pricedTotalKopecks } from '../domain/money'
import type { Order } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'
import { Icon } from './Icon'

interface Props {
  order: Order
  view: OrderView
}

export function OrderHeader({ order, view }: Props) {
  const stage = PROCESSING_STAGES[view.processingIndex]
  const total = pricedTotalKopecks(view.items)
  const paymentTone = view.payment.id === 'paid' ? 'success' : view.payment.id === 'awaiting' ? 'warning' : 'neutral'

  return (
    <section className="card hero" aria-labelledby="order-title">
      <div className="hero__main">
        <p className="eyebrow">Покупатель: {order.payer.name}</p>
        <h1 id="order-title" className="hero__title">Заявка № {order.number}</h1>
        <div className="chips">
          <span className="chip chip--info">
            <span className="chip__label">Заявка:</span> {stage.title}
          </span>
          <span className={`chip chip--${paymentTone}`}>
            <span className="chip__label">Оплата:</span> {view.payment.title}
          </span>
        </div>

        <div className={`next-step next-step--${view.nextStep.kind}`} role="status">
          <span className="next-step__icon"><Icon name={view.nextStep.icon} size={22} /></span>
          <div className="next-step__body">
          <p className="next-step__kicker">
            {view.nextStep.kind === 'required' ? 'Нужно ваше действие' : 'Что дальше'}
          </p>
          <p className="next-step__title">{view.nextStep.title}</p>
          <p className="next-step__text">{view.nextStep.text}</p>
          </div>
        </div>
      </div>

      <aside className="hero__side" aria-label="Сумма и счёт">
        <p className="hero__side-label">
          {view.matchedCount === 0
            ? 'Сумма заказа'
            : view.invoiceAvailable
              ? `К оплате по счёту · ${view.matchedCount} из ${view.items.length} ${pluralPositions(view.items.length)}`
              : `Предварительно · ${view.matchedCount} из ${view.items.length} ${pluralPositions(view.items.length)}`}
        </p>
        {view.matchedCount === 0 ? (
          <p className="hero__total hero__total--empty">Появится после подбора</p>
        ) : (
          <p className="hero__total">{formatRub(total)}</p>
        )}
        {view.pendingCount > 0 && view.matchedCount > 0 && (
          <p className="hero__note">
            Без учёта {view.pendingCount} {positionsGenitive(view.pendingCount)} на подборе — итог может измениться.
          </p>
        )}
        <InvoiceButton invoice={order.invoice} available={view.invoiceAvailable} paid={view.payment.id === 'paid'} />
      </aside>
    </section>
  )
}
