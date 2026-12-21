import { useState } from 'react'
import { formatRub, pricedTotalKopecks } from '../domain/money'
import type { OrderView } from '../domain/scenario'
import type { OrderItem } from '../domain/types'
import { Icon } from './Icon'

interface Props {
  view: OrderView
}

type Filter = 'all' | 'matched' | 'pending'

function ItemRow({ item, queued }: { item: OrderItem; queued: boolean }) {
  const pending = item.status === 'pending'
  return (
    <li className={`item${pending ? ' item--pending' : ''}`}>
      <span className={`item__state item__state--${pending ? 'pending' : 'matched'}`} title={pending ? 'Ожидает подбора' : 'Подобрано'}>
        <Icon name={pending ? 'search' : 'check'} size={14} />
      </span>

      <div className="item__names">
        <p className="item__client">
          <span className="item__client-label">Вы запросили</span>
          <span className="item__client-name">{item.clientName}</span>
        </p>
        {pending ? (
          <>
            <p className="item__offer item__offer--pending">
              {queued ? 'В очереди на подбор' : 'Ищем у поставщиков'}
            </p>
            <p className="item__meta">Цена и срок появятся после подбора</p>
          </>
        ) : (
          <>
            <p className="item__offer">{item.supplierName}</p>
            <p className="item__meta">
              <span className="sku">{item.supplierSku}</span>
              <span className="item__eta-inline">
                <Icon name="truck" size={13} />
                {item.shippingEta}
              </span>
            </p>
          </>
        )}
      </div>

      <dl className="item__facts">
        <div className="fact fact--qty">
          <dt>Количество</dt>
          <dd>{item.quantity} {item.unit}</dd>
        </div>
        <div className="fact fact--price">
          <dt>Цена за {item.unit}</dt>
          <dd>{item.unitPriceKopecks === null ? <span className="muted">—</span> : formatRub(item.unitPriceKopecks)}</dd>
        </div>
        <div className="fact fact--sum">
          <dt>Сумма</dt>
          <dd>
            {item.lineTotalKopecks === null
              ? <span className="pending-text">не оценена</span>
              : <strong>{formatRub(item.lineTotalKopecks)}</strong>}
          </dd>
        </div>
      </dl>
    </li>
  )
}

export function ItemsList({ view }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const queued = view.demo.processing === 'received'
  const total = pricedTotalKopecks(view.items)

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: view.items.length },
    { id: 'matched', label: 'Подобрано', count: view.matchedCount },
    { id: 'pending', label: 'На подборе', count: view.pendingCount },
  ]

  const visible = view.items.filter((item) => {
    if (filter === 'matched') return item.status === 'matched'
    if (filter === 'pending') return item.status === 'pending'
    return true
  })

  return (
    <section className="card items" aria-labelledby="items-title">
      <header className="items__header">
        <div>
          <h2 id="items-title" className="section-title">Товары</h2>
          <p className="items__sub">Слева — как в вашей заявке, под ним — что мы предлагаем от поставщика</p>
        </div>
        <div className="segmented" role="group" aria-label="Фильтр позиций">
          {filters.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`segmented__option${filter === option.id ? ' is-active' : ''}`}
              aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}
              disabled={option.count === 0 && option.id !== 'all'}
            >
              {option.label}
              <span className="segmented__count">{option.count}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="items__head" aria-hidden="true">
        <span />
        <span>Позиция</span>
        <span>Кол-во</span>
        <span>Цена</span>
        <span>Сумма</span>
      </div>

      <ol className="items__list">
        {visible.map((item) => (
          <ItemRow key={item.id} item={item} queued={queued} />
        ))}
      </ol>

      <footer className="items__footer">
        <span>
          {view.matchedCount === 0
            ? 'Цены появятся после подбора'
            : `Итого по ${view.matchedCount} из ${view.items.length} позиций`}
        </span>
        {view.matchedCount > 0 && <strong>{formatRub(total)}</strong>}
      </footer>
    </section>
  )
}
