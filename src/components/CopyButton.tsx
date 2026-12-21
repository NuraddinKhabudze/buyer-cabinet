import { useEffect, useState } from 'react'
import { Icon } from './Icon'

interface Props {
  value: string
  label: string
}

export function CopyButton({ value, label }: Props) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button type="button" className={`copy${copied ? ' is-copied' : ''}`} onClick={copy} aria-label={`Скопировать ${label}`}>
      <Icon name={copied ? 'check' : 'copy'} size={14} />
      <span aria-live="polite">{copied ? 'Скопировано' : 'Копировать'}</span>
    </button>
  )
}
