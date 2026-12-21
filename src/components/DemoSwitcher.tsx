import { DEMO_STATES, type DemoState } from '../domain/scenario'

interface Props {
  current: DemoState
  onChange: (id: string) => void
}

export function DemoSwitcher({ current, onChange }: Props) {
  return (
    <section className="demo" aria-label="Демо-режим">
      <div className="demo__inner">
        <div className="demo__intro">
          <span className="demo__badge">Демо</span>
          <span className="demo__hint">Переключите этап, чтобы увидеть, как меняется страница покупателя</span>
        </div>
        <div className="demo__options" role="radiogroup" aria-label="Этап заявки">
          {DEMO_STATES.map((state, index) => (
            <button
              key={state.id}
              type="button"
              role="radio"
              aria-checked={state.id === current.id}
              className={`demo__option${state.id === current.id ? ' is-active' : ''}`}
              onClick={() => onChange(state.id)}
            >
              <span className="demo__num">{index + 1}</span>
              {state.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
