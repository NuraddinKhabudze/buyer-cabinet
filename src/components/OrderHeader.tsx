import { PROCESSING_STAGES, type OrderView } from '../domain/scenario'
import { formatRub, pluralPositions, positionsGenitive, pricedTotalKopecks } from '../domain/money'
import type { Order } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'
import { Icon } from './Icon'

interface Props {
  order: Order
  view: OrderView
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - done / total)
  return (
    <span className="ring" role="img" aria-label={`Подобрано ${done} из ${total}`}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={radius} className="ring__track" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          className="ring__value"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="ring__text">{done}/{total}</span>
    </span>
  )
}

export function OrderHeader({ order, view }: Props) {
  const stage = PROCESSING_STAGES[view.processingIndex]
  const total = pricedTotalKopecks(view.items)
  const paymentTone = view.payment.id === 'paid' ? 'success' : view.payment.id === 'awaiting' ? 'warning' : 'neutral'
  const scope = `${view.matchedCount} из ${view.items.length} ${pluralPositions(view.items.length)}`

  return (
    <section className="card hero" aria-labelledby="order-title">
      <div className="hero__main">
        <div className="hero__head">
          <div>
            <p className="overline">Заявка на поставку</p>
            <h1 id="order-title" className="hero__title">№ {order.number}</h1>
            <p className="hero__meta">{order.payer.name} · {view.items.length} {pluralPositions(view.items.length)}</p>
          </div>
          <ProgressRing done={view.matchedCount} total={view.items.length} />
        </div>

        <div className="chips">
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
              ? view.payment.id === 'paid' ? 'Оплачено по счёту' : 'К оплате по счёту'
              : 'Предварительная сумма'}
        </p>
        {view.matchedCount === 0 ? (
          <p className="hero__total hero__total--empty">Появится после подбора</p>
        ) : (
          <>
            <p className="hero__total">{formatRub(total)}</p>
            <p className="hero__scope">{scope}</p>
          </>
        )}
        {view.pendingCount > 0 && view.matchedCount > 0 && (
          <p className="hero__note">
            <Icon name="action" size={15} />
            {view.invoiceAvailable
              ? `Без учёта ${view.pendingCount} ${positionsGenitive(view.pendingCount)} на подборе — по ней пришлём отдельный счёт`
              : `Без учёта ${view.pendingCount} ${positionsGenitive(view.pendingCount)} на подборе — итог может измениться`}
          </p>
        )}
        <div className="hero__cta">
          <InvoiceButton invoice={order.invoice} available={view.invoiceAvailable} paid={view.payment.id === 'paid'} />
        </div>
      </aside>
    </section>
  )
}
