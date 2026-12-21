import { formatRub, pluralPositions, pricedTotalKopecks } from '../domain/money'
import type { OrderView } from '../domain/scenario'
import type { OrderItem } from '../domain/types'
import { Icon } from './Icon'

interface Props {
  view: OrderView
}

function PendingOffer({ queued }: { queued: boolean }) {
  return (
    <div className="offer offer--pending">
      <span className="offer__tag"><Icon name="search" size={14} />{queued ? 'В очереди на подбор' : 'Ищем у поставщиков'}</span>
      <span className="offer__hint">Цена и срок появятся после подбора</span>
    </div>
  )
}

function ItemRow({ item, index, queued }: { item: OrderItem; index: number; queued: boolean }) {
  const pending = item.status === 'pending'
  return (
    <li className={`item${pending ? ' item--pending' : ''}`}>
      <div className="item__num" aria-hidden="true">{index + 1}</div>

      <div className="item__names">
        <p className="item__client">
          <span className="item__caption">Вы запросили</span>
          <span className="item__client-name">{item.clientName}</span>
        </p>
        {pending ? (
          <PendingOffer queued={queued} />
        ) : (
          <div className="offer">
            <span className="item__caption item__caption--offer">
              <Icon name="check" size={13} />Подобрано — предлагаем
            </span>
            <span className="offer__name">{item.supplierName}</span>
            {item.supplierSku && <span className="offer__sku">Арт. {item.supplierSku}</span>}
          </div>
        )}
      </div>

      <dl className="item__facts">
        <div className="fact fact--qty">
          <dt>Кол-во</dt>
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
          <dd>{item.shippingEta ?? <span className="muted">уточняется</span>}</dd>
        </div>
      </dl>
    </li>
  )
}

export function ItemsList({ view }: Props) {
  const total = pricedTotalKopecks(view.items)
  const queued = view.demo.processing === 'received'
  const allPending = view.matchedCount === 0

  return (
    <section className="card items" aria-labelledby="items-title">
      <header className="items__header">
        <div>
          <h2 id="items-title" className="section-title">Товары</h2>
          <p className="items__summary">
            {allPending
              ? `${view.items.length} ${pluralPositions(view.items.length)} в заявке, подбор ещё не начат`
              : `Подобрано ${view.matchedCount} из ${view.items.length}`}
          </p>
        </div>
        <div className="progress" aria-hidden="true">
          <span className="progress__bar" style={{ width: `${(view.matchedCount / view.items.length) * 100}%` }} />
        </div>
      </header>

      <div className="items__head" aria-hidden="true">
        <span>№</span>
        <span>Ваша позиция → предложение поставщика</span>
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
          <p className="total-line">
            <span>Итог</span>
            <span className="muted">появится после подбора</span>
          </p>
        ) : (
          <>
            <p className="total-line">
              <span>
                {view.invoiceAvailable ? 'Итого по счёту' : 'Предварительный итог'}
                <span className="total-line__scope"> · {view.matchedCount} из {view.items.length} {pluralPositions(view.items.length)}</span>
              </span>
              <strong className="total-line__value">{formatRub(total)}</strong>
            </p>
            {view.pendingCount > 0 && (
              <p className="total-note">
                {view.pendingCount} {pluralPositions(view.pendingCount)} ещё на подборе и не входит в итог.
                {view.invoiceAvailable
                  ? ' Когда подберём — пришлём по ней отдельное предложение и счёт, текущий счёт не изменится.'
                  : ' Итог изменится, когда подбор закончится.'}
              </p>
            )}
          </>
        )}
      </footer>
    </section>
  )
}
