'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { Toast } from './Toast'

import { useToastContext } from '@/store/ToastContext'

export function ToastContainer() {
  const { toasts, removeToast } = useToastContext()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Pattern volontaire : attend le montage client pour éviter le mismatch d'hydratation Next.js (portal SSR).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  // Avant le premier montage côté client, on ne rend rien
  // → le HTML serveur (null) correspond au premier rendu client (null) : pas de mismatch
  if (!mounted) return null

  return createPortal(
    <div className="toast-container" aria-label="Notifications">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onDismiss={removeToast} />
      ))}
    </div>,
    document.body,
  )
}
