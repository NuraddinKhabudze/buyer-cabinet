import type { Order } from '../domain/types'

interface Props {
  order: Order
}

export function Requisites({ order }: Props) {
  const { payer } = order
  return (
    <section className="card requisites" aria-labelledby="requisites-title">
      <h2 id="requisites-title" className="section-title">Покупатель и плательщик</h2>
      <dl className="requisites__list">
        <div>
          <dt>Организация</dt>
          <dd>{payer.name}</dd>
        </div>
        <div>
          <dt>ИНН / КПП</dt>
          <dd className="mono">{payer.inn} / {payer.kpp}</dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Эл. почта для уведомлений</dt>
          <dd><a href={`mailto:${payer.email}`}>{payer.email}</a></dd>
        </div>
      </dl>
      {payer.isFictional && <p className="requisites__note">{payer.note}</p>}
    </section>
  )
}
