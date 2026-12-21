import type { CSSProperties } from 'react'
import { PAYMENT_STAGES, paymentLane, processingSteps, type OrderView, type StepState } from '../domain/scenario'
import { Icon } from './Icon'

interface Props {
  view: OrderView
}

const STATE_TEXT: Record<StepState, string> = {
  done: 'пройден',
  current: 'сейчас',
  upcoming: 'впереди',
}

function Marker({ state, index }: { state: StepState; index: number }) {
  return (
    <span className={`marker marker--${state}`} aria-hidden="true">
      {state === 'done' ? <Icon name="check" size={14} /> : index + 1}
    </span>
  )
}

function Lanes({ view }: Props) {
  const steps = processingSteps(view.processingIndex)
  const lane = paymentLane(view.payment.id)

  return (
    <div className="lanes" aria-hidden="true">
      <span className="lanes__label lanes__label--top">Заявка</span>
      {steps.map(({ stage, state }, index) => (
        <div key={stage.id} className={`lane-step lane-step--${state}`} style={{ gridColumn: index + 2 }}>
          <div className="lane-step__line">
            <Marker state={state} index={index} />
          </div>
          <p className="lane-step__title">{stage.stepTitle}</p>
          <p className="lane-step__text">
            {stage.id === 'matching' && state !== 'upcoming'
              ? `Подобрано ${view.matchedCount} из ${view.items.length}`
              : stage.description}
          </p>
        </div>
      ))}

      <span className="lanes__label lanes__label--bottom">Оплата</span>
      {lane.map((segment) => (
        <div
          key={segment.id}
          className={`lane-pay lane-pay--${segment.state}${segment.locked ? ' lane-pay--locked' : ''}`}
          style={{ gridColumn: `${segment.from + 1} / ${segment.to + 2}` } as CSSProperties}
        >
          <span className="lane-pay__icon">
            <Icon name={segment.locked ? 'lock' : segment.state === 'done' ? 'check' : segment.state === 'current' ? 'wait' : 'doc'} size={14} />
          </span>
          <span className="lane-pay__body">
            <span className="lane-pay__title">{segment.title}</span>
            <span className="lane-pay__hint">{segment.hint}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

function Lists({ view }: Props) {
  const steps = processingSteps(view.processingIndex)
  const paymentIndex = PAYMENT_STAGES.findIndex((stage) => stage.id === view.payment.id)
  const paid = view.payment.id === 'paid'

  return (
    <div className="lists">
      <div>
        <h3 className="lists__title">Обработка заявки</h3>
        <ol className="vsteps">
          {steps.map(({ stage, state }, index) => (
            <li key={stage.id} className={`vstep vstep--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <Marker state={state} index={index} />
              <span className="vstep__body">
                <span className="vstep__title">{stage.stepTitle}</span>
                <span className="visually-hidden"> — {STATE_TEXT[state]}</span>
                <span className="vstep__text">
                  {stage.id === 'matching' && state !== 'upcoming'
                    ? `Подобрано ${view.matchedCount} из ${view.items.length}. ${stage.description}`
                    : stage.description}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h3 className="lists__title">Оплата <span className="lists__aside">идёт отдельно</span></h3>
        <ol className="vsteps">
          {PAYMENT_STAGES.map((stage, index) => {
            const state: StepState = index < paymentIndex || (paid && index === paymentIndex) ? 'done' : index === paymentIndex ? 'current' : 'upcoming'
            return (
              <li key={stage.id} className={`vstep vstep--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                <Marker state={state} index={index} />
                <span className="vstep__body">
                  <span className="vstep__title">{stage.stepTitle}</span>
                  <span className="visually-hidden"> — {STATE_TEXT[state]}</span>
                  {state === 'current' && <span className="vstep__text">{stage.description}</span>}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export function StatusPanel({ view }: Props) {
  const step = view.nextStep
  return (
    <section className="card status" aria-labelledby="status-title">
      <div className={`now now--${step.kind}`}>
        <span className="now__icon"><Icon name={step.icon} size={24} /></span>
        <div className="now__body">
          <p className="now__kicker" id="status-title">
            {step.kind === 'required' ? 'Нужно ваше действие' : 'Сейчас от вас ничего не требуется'}
          </p>
          <p className="now__title">{step.title}</p>
          <p className="now__text">{step.text}</p>
        </div>
      </div>

      <div className="status__progress">
        <div className="status__head">
          <h2 className="section-title">Ход выполнения</h2>
          <p className="status__legend">
            <span className="legend legend--done">пройдено</span>
            <span className="legend legend--current">сейчас</span>
            <span className="legend legend--upcoming">впереди</span>
          </p>
        </div>
        <Lanes view={view} />
        <Lists view={view} />
      </div>
    </section>
  )
}
