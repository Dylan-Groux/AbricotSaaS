'use client'
import { createPortal } from 'react-dom'

import { Toast } from './Toast'

import { useToastContext } from '@/store/ToastContext'

export function ToastContainer() {
  const { toasts, removeToast } = useToastContext()

  // Protection SSR : document n'existe pas côté serveur
  if (typeof document === 'undefined') return null

  return createPortal(
    <div className="toast-container" aria-label="Notifications">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onDismiss={removeToast} />
      ))}
    </div>,
    document.body,
  )
}
