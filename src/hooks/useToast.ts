import type { Toast } from '@/store/ToastContext'

import { useToastContext } from '@/store/ToastContext'

export function useToast() {
  const { addToast } = useToastContext()

  return {
    toastError: (message: string) => addToast({ type: 'error', message, duration: 5000 }),
    toastSuccess: (message: string) => addToast({ type: 'success', message, duration: 3000 }),
    toastInfo: (message: string) => addToast({ type: 'info', message, duration: 4000 }),
    toastWarning: (message: string) => addToast({ type: 'warning', message, duration: 4000 }),
    // Custom
    toast: (options: Omit<Toast, 'id'>) => addToast(options),
  }
}
