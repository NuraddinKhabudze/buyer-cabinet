import { useEffect, useRef } from 'react'
import { DEMO_STATES, type DemoState } from '../domain/scenario'

interface Props {
  current: DemoState
  onChange: (id: string) => void
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

export function DemoSwitcher({ current, onChange }: Props) {
  const activeRef = useRef<HTMLButtonElement>(null)
  const index = DEMO_STATES.findIndex((state) => state.id === current.id)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [current.id])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
      const shift = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
      const next = DEMO_STATES[index + shift]
      if (shift !== 0 && next) {
        event.preventDefault()
        onChange(next.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, onChange])

  return (
    <section className="demo" aria-label="Демо-режим">
      <div className="demo__inner">
        <div className="demo__intro">
          <span className="demo__badge">Демо</span>
          <span className="demo__hint">
            Этапы заявки — клик или
            <span className="demo__keys"><kbd>←</kbd><kbd>→</kbd></span>
          </span>
        </div>
        <div className="demo__options" role="radiogroup" aria-label="Этап заявки">
          {DEMO_STATES.map((state, i) => (
            <button
              key={state.id}
              ref={state.id === current.id ? activeRef : undefined}
              type="button"
              role="radio"
              aria-checked={state.id === current.id}
              className={`demo__option${state.id === current.id ? ' is-active' : ''}${i < index ? ' is-past' : ''}`}
              onClick={() => onChange(state.id)}
            >
              <span className="demo__num">{i + 1}</span>
              {state.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
