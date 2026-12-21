import { useEffect, useRef } from 'react'
import { DEMO_STATES, type DemoState } from '../domain/scenario'

interface Props {
  current: DemoState
  onChange: (id: string) => void
}

export function DemoSwitcher({ current, onChange }: Props) {
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [current.id])

  return (
    <section className="demo" aria-label="Демо-режим">
      <div className="demo__inner">
        <div className="demo__intro">
          <span className="demo__badge">Демо</span>
          <span className="demo__hint">{current.note}</span>
        </div>
        <div className="demo__options" role="radiogroup" aria-label="Этап заявки">
          {DEMO_STATES.map((state, index) => (
            <button
              key={state.id}
              ref={state.id === current.id ? activeRef : undefined}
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
