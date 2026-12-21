import { formatRub, pluralPositions, positionsGenitive, pricedTotalKopecks } from '../domain/money'
import type { OrderView } from '../domain/scenario'
import type { OrderItem } from '../domain/types'
import { Icon } from './Icon'

interface Props {
  view: OrderView
}

function ItemRow({ item, index, queued }: { item: OrderItem; index: number; queued: boolean }) {
  const pending = item.status === 'pending'
  return (
    <li className={`item${pending ? ' item--pending' : ''}`}>
      <div className="item__num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>

      <div className="item__names">
        <p className="item__client">
          <span className="item__caption">Ваша позиция</span>
          <span className="item__client-name">{item.clientName}</span>
        </p>
        {pending ? (
          <div className="offer offer--pending">
            <span className="offer__status offer__status--pending">
              <Icon name="search" size={13} />
              {queued ? 'В очереди на подбор' : 'Ищем у поставщиков'}
            </span>
            <span className="offer__hint">Цена и срок появятся после подбора</span>
          </div>
        ) : (
          <div className="offer">
            <span className="offer__status">
              <Icon name="check" size={13} />
              Предлагаем
            </span>
            <span className="offer__name">{item.supplierName}</span>
            {item.supplierSku && <span className="offer__sku">{item.supplierSku}</span>}
          </div>
        )}
      </div>

      <dl className="item__facts">
        <div className="fact fact--qty">
          <dt>Количество</dt>
          <dd>{item.quantity} {item.unit}</dd>
        </div>
        <div className="fact fact--price">
          <dt>Цена</dt>
          <dd>{item.unitPriceKopecks === null ? <span className="muted">—</span> : formatRub(item.unitPriceKopecks)}</dd>
        </div>
        <div className="fact fact--sum">
          <dt>Сумма</dt>
          <dd>
            {item.lineTotalKopecks === null
              ? <span className="muted">не оценена</span>
              : <strong>{formatRub(item.lineTotalKopecks)}</strong>}
          </dd>
        </div>
        <div className="fact fact--eta">
          <dt>Отгрузка</dt>
          <dd>
            {item.shippingEta
              ? <span className="eta"><Icon name="truck" size={14} />{item.shippingEta}</span>
              : <span className="muted">уточняется</span>}
          </dd>
        </div>
      </dl>
    </li>
  )
}

export function ItemsList({ view }: Props) {
  const total = pricedTotalKopecks(view.items)
  const queued = view.demo.processing === 'received'
  const allPending = view.matchedCount === 0
  const percent = Math.round((view.matchedCount / view.items.length) * 100)

  return (
    <section className="card items" aria-labelledby="items-title">
      <header className="items__header">
        <div>
          <p className="overline">Состав заявки</p>
          <h2 id="items-title" className="section-title">Товары</h2>
        </div>
        <div className="items__progress">
          <span className="items__progress-text">
            {allPending ? 'Подбор не начат' : <>Подобрано <strong>{view.matchedCount}</strong> из {view.items.length}</>}
          </span>
          <span className="progress" aria-hidden="true">
            <span className="progress__bar" style={{ width: `${percent}%` }} />
          </span>
        </div>
      </header>

      <div className="items__head" aria-hidden="true">
        <span>№</span>
        <span>Ваша позиция и предложение поставщика</span>
        <span>Кол-во</span>
        <span>Цена</span>
        <span>Сумма</span>
        <span>Отгрузка</span>
      </div>

      <ol className="items__list">
        {view.items.map((item, index) => (
          <ItemRow key={item.id} item={item} index={index} queued={queued} />
        ))}
      </ol>

      <footer className="items__footer">
        {allPending ? (
          <div className="summary">
            <p className="summary__row summary__row--total">
              <span>Итог</span>
              <span className="muted">появится после подбора</span>
            </p>
          </div>
        ) : (
          <div className="summary">
            <p className="summary__row">
              <span>Подобрано · {view.matchedCount} {pluralPositions(view.matchedCount)}</span>
              <span>{formatRub(total)}</span>
            </p>
            {view.pendingCount > 0 && (
              <p className="summary__row summary__row--pending">
                <span>На подборе · {view.pendingCount} {pluralPositions(view.pendingCount)}</span>
                <span>цена уточняется</span>
              </p>
            )}
            <p className="summary__row summary__row--total">
              <span>{view.invoiceAvailable ? 'Итого по счёту' : 'Предварительный итог'}</span>
              <strong>{formatRub(total)}</strong>
            </p>
            {view.pendingCount > 0 && (
              <p className="summary__note">
                <Icon name="action" size={16} />
                <span>
                  Итог указан без учёта {view.pendingCount} {positionsGenitive(view.pendingCount)} на подборе.
                  {view.invoiceAvailable
                    ? ' Когда подберём — пришлём отдельное предложение и счёт, текущий счёт не изменится.'
                    : ' Итог изменится, когда подбор закончится.'}
                </span>
              </p>
            )}
          </div>
        )}
      </footer>
    </section>
  )
}
