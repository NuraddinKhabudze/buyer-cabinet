import { PAYMENT_STAGES, PROCESSING_STAGES, type OrderView } from '../domain/scenario'

interface Props {
  view: OrderView
}

type StepState = 'done' | 'current' | 'upcoming'

function stepState(index: number, currentIndex: number, finished: boolean): StepState {
  if (index < currentIndex || (finished && index === currentIndex)) return 'done'
  if (index === currentIndex) return 'current'
  return 'upcoming'
}

const STATE_TEXT: Record<StepState, string> = {
  done: 'пройден',
  current: 'сейчас',
  upcoming: 'впереди',
}

export function StatusTracks({ view }: Props) {
  const lastProcessing = view.processingIndex === PROCESSING_STAGES.length - 1
  const paymentIndex = PAYMENT_STAGES.findIndex((stage) => stage.id === view.payment.id)
  const paymentDone = view.payment.id === 'paid'

  return (
    <section className="tracks" aria-label="Ход выполнения">
      <div className="card track">
        <div>
          <p className="overline">Шаг {view.processingIndex + 1} из {PROCESSING_STAGES.length}</p>
          <h2 className="section-title">Обработка заявки</h2>
        </div>
        <ol className="steps">
          {PROCESSING_STAGES.map((stage, index) => {
            const state = stepState(index, view.processingIndex, lastProcessing)
            return (
              <li key={stage.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                <span className="step__marker" aria-hidden="true">
                  {state === 'done' ? '✓' : index + 1}
                </span>
                <span className="step__body">
                  <span className="step__title">{stage.stepTitle}</span>
                  <span className="visually-hidden"> — {STATE_TEXT[state]}</span>
                  <span className="step__text">
                    {stage.id === 'matching' && state !== 'upcoming'
                      ? `Подобрано ${view.matchedCount} из ${view.items.length}. ${stage.description}`
                      : stage.description}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="card track track--payment">
        <div>
          <p className="overline">Отдельно от обработки</p>
          <h2 className="section-title">Оплата</h2>
        </div>
        <ol className="steps steps--compact">
          {PAYMENT_STAGES.map((stage, index) => {
            const state = stepState(index, paymentIndex, paymentDone)
            return (
              <li key={stage.id} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                <span className="step__marker" aria-hidden="true">
                  {state === 'done' ? '✓' : index + 1}
                </span>
                <span className="step__body">
                  <span className="step__title">{stage.stepTitle}</span>
                  <span className="visually-hidden"> — {STATE_TEXT[state]}</span>
                  {state === 'current' && <span className="step__text">{stage.description}</span>}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
