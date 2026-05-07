'use client'
import { useEffect, useState } from 'react'

import type { Toast as ToastProps } from '@/store/ToastContext'
import './toast.css'

const ANIMATION_DURATION = 250 // doit correspondre à la durée dans toast.css

const ICONS: Record<ToastProps['type'], string> = {
  error: '✕',
  success: '✓',
  info: 'ℹ',
  warning: '⚠',
}

interface Props extends ToastProps {
  onDismiss: (id: string) => void
}

export function Toast({ id, type, message, duration = 4000, onDismiss }: Props) {
  const [isExiting, setIsExiting] = useState(false)

  // Lance l'animation de sortie, puis supprime du state après qu'elle soit terminée
  function dismiss() {
    setIsExiting(true)
    setTimeout(() => onDismiss(id), ANIMATION_DURATION)
  }

  useEffect(() => {
    const timer = setTimeout(dismiss, duration)
    return () => clearTimeout(timer)
  }, [id, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  const isUrgent = type === 'error' || type === 'warning'

  return (
    <div
      className={`toast toast--${type}${isExiting ? ' toast--exiting' : ''}`}
      role="alert"
      aria-live={isUrgent ? 'assertive' : 'polite'}
    >
      <span className="toast__icon" aria-hidden="true">
        {ICONS[type]}
      </span>
      <p className="toast__message">{message}</p>
      <button className="toast__close" onClick={dismiss} aria-label="Fermer la notification">
        ✕
      </button>
    </div>
  )
}
