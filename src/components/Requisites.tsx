import type { Order } from '../domain/types'
import { CopyButton } from './CopyButton'

interface Props {
  order: Order
}

export function Requisites({ order }: Props) {
  const { payer } = order
  return (
    <section className="card requisites" aria-labelledby="requisites-title">
      <div>
        <p className="overline">Реквизиты</p>
        <h2 id="requisites-title" className="section-title">Покупатель и плательщик</h2>
      </div>
      <dl className="requisites__list">
        <div>
          <dt>Организация</dt>
          <dd>{payer.name}</dd>
        </div>
        <div>
          <dt>ИНН</dt>
          <dd className="requisites__copyable">
            <span className="mono">{payer.inn}</span>
            <CopyButton value={payer.inn} label="ИНН" />
          </dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd className="requisites__copyable">
            <span className="mono">{payer.kpp}</span>
            <CopyButton value={payer.kpp} label="КПП" />
          </dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Эл. почта для уведомлений</dt>
          <dd className="requisites__copyable">
            <a href={`mailto:${payer.email}`}>{payer.email}</a>
            <CopyButton value={payer.email} label="эл. почту" />
          </dd>
        </div>
      </dl>
      {payer.isFictional && <p className="requisites__note">{payer.note}</p>}
    </section>
  )
}
