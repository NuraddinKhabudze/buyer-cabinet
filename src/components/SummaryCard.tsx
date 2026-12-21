import { formatRub, pluralPositions, positionsGenitive, pricedTotalKopecks } from '../domain/money'
import type { OrderView } from '../domain/scenario'
import type { Order } from '../domain/types'
import { Icon } from './Icon'
import { InvoiceButton } from './InvoiceButton'

interface Props {
  order: Order
  view: OrderView
}

export function SummaryCard({ order, view }: Props) {
  const total = pricedTotalKopecks(view.items)
  const paid = view.payment.id === 'paid'
  const nothingPriced = view.matchedCount === 0

  const label = nothingPriced
    ? 'Сумма заказа'
    : !view.invoiceAvailable
      ? 'Предварительная сумма'
      : paid
        ? 'Оплачено по счёту'
        : 'К оплате по счёту'

  return (
    <section className="summary-card" aria-labelledby="summary-title">
      <div className="summary-card__top">
        <p className="summary-card__label" id="summary-title">{label}</p>
        {nothingPriced ? (
          <p className="summary-card__total summary-card__total--empty">Появится после подбора</p>
        ) : (
          <p className="summary-card__total">{formatRub(total)}</p>
        )}
        {paid && (
          <p className="summary-card__paid"><Icon name="check" size={14} /> Оплата поступила</p>
        )}
      </div>

      {!nothingPriced && (
        <dl className="breakdown">
          <div className="breakdown__row">
            <dt>Подобрано · {view.matchedCount} {pluralPositions(view.matchedCount)}</dt>
            <dd>{formatRub(total)}</dd>
          </div>
          {view.pendingCount > 0 && (
            <div className="breakdown__row breakdown__row--pending">
              <dt>На подборе · {view.pendingCount} {pluralPositions(view.pendingCount)}</dt>
              <dd>уточняется</dd>
            </div>
          )}
        </dl>
      )}

      {view.pendingCount > 0 && !nothingPriced && (
        <p className="summary-card__note">
          <Icon name="action" size={15} />
          <span>
            {view.invoiceAvailable
              ? `Счёт выставлен без ${view.pendingCount} ${positionsGenitive(view.pendingCount)} на подборе. По ней пришлём отдельное предложение и счёт — этот счёт не изменится.`
              : `Итог без ${view.pendingCount} ${positionsGenitive(view.pendingCount)} на подборе и может измениться.`}
          </span>
        </p>
      )}

      <div className="doc">
        <span className="doc__icon"><Icon name="doc" size={20} /></span>
        <span className="doc__body">
          <span className="doc__title">Счёт № {order.invoice.number}</span>
          <span className="doc__meta">
            {view.invoiceAvailable ? `PDF · ${order.invoice.note}` : 'Появится, когда будет готово предложение'}
          </span>
        </span>
      </div>
      <InvoiceButton invoice={order.invoice} available={view.invoiceAvailable} paid={paid} />
    </section>
  )
}
