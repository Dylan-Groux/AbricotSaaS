'use client'
import { createContext, useContext, useReducer } from 'react'

//----- Types et interfaces -----

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  type: ToastType
  message: string
  duration?: number // Durée en ms avant disparition automatique
}

type ToastAction =
  | { type: 'ADD'; payload: Omit<Toast, 'id'> }
  | { type: 'REMOVE'; payload: { id: string } } // Action pour ajouter ou supprimer une toast

// ----- Reducer -----

function toastReducer(state: Toast[], action: ToastAction): Toast[] {
  switch (action.type) {
    case 'ADD':
      return [...state, { ...action.payload, id: crypto.randomUUID() }] // Génère un ID unique pour chaque toast
    case 'REMOVE':
      return state.filter((toast) => toast.id !== action.payload.id) // Supprime la toast avec l'ID spécifié
    default:
      return state
  }
}

// ----- Context -----

interface ToastContextValue {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

// ----- Provider -----
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, [])

  function addToast(toast: Omit<Toast, 'id'>) {
    dispatch({ type: 'ADD', payload: toast })
  }

  function removeToast(id: string) {
    dispatch({ type: 'REMOVE', payload: { id } })
  }

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  )
}

// ----- Hook personnalisé -----

export function useToastContext(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToastContext doit être utilisé à l’intérieur d’un ToastProvider')
  }
  return context
}
