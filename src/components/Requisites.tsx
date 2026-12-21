import type { Order } from '../domain/types'
import { CopyButton } from './CopyButton'

interface Props {
  order: Order
}

export function Requisites({ order }: Props) {
  const { payer } = order
  return (
    <section className="side-card requisites" aria-labelledby="requisites-title">
      <h2 id="requisites-title" className="side-card__title">Плательщик</h2>
      <dl className="req">
        <div className="req__row req__row--wide">
          <dt>Организация</dt>
          <dd>{payer.name}</dd>
        </div>
        <div className="req__row">
          <dt>ИНН</dt>
          <dd><span className="mono">{payer.inn}</span><CopyButton value={payer.inn} label="ИНН" /></dd>
        </div>
        <div className="req__row">
          <dt>КПП</dt>
          <dd><span className="mono">{payer.kpp}</span><CopyButton value={payer.kpp} label="КПП" /></dd>
        </div>
        <div className="req__row req__row--wide">
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div className="req__row req__row--wide">
          <dt>Уведомления</dt>
          <dd><a href={`mailto:${payer.email}`}>{payer.email}</a><CopyButton value={payer.email} label="эл. почту" /></dd>
        </div>
      </dl>
      {payer.isFictional && <p className="side-card__note">{payer.note}</p>}
    </section>
  )
}
