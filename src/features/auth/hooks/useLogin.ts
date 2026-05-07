'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { login } from '../services/authService'

import type { AuthCredentials } from '@/lib/schemas/auth.schema'

import { useToast } from '@/hooks/useToast'
import { AuthCredentialsSchema } from '@/lib/schemas/auth.schema'

interface UseLoginReturn {
  handleLogin: (data: AuthCredentials) => Promise<void>
  isLoading: boolean
}

/**
 * Hook gérant le flux de connexion complet :
 * validation Zod du formulaire → appel authService → gestion état → redirection.
 */
export function useLogin(): UseLoginReturn {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const { toastError, toastSuccess } = useToast()

  async function handleLogin(raw: AuthCredentials): Promise<void> {
    setIsLoading(true)

    const parsed = AuthCredentialsSchema.safeParse(raw)
    if (!parsed.success) {
      toastError('Email ou mot de passe invalide')
      setIsLoading(false)
      return
    }

    try {
      await login(parsed.data)
      toastSuccess('Connexion réussie')
      router.push('/dashboard')
    } catch {
      toastError('Email ou mot de passe incorrect')
    } finally {
      setIsLoading(false)
    }
  }

  return { handleLogin, isLoading }
}
