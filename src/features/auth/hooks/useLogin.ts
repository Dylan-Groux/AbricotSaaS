'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { login } from '../services/authService'

import type { AuthCredentials } from '@/lib/schemas/auth.schema'

import { useToast } from '@/hooks/useToast'
import { AuthCredentialsSchema } from '@/lib/schemas/auth.schema'
import { useAuth } from '@/store/AuthContext'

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
  const { setAuth } = useAuth()

  async function handleLogin(raw: AuthCredentials): Promise<void> {
    setIsLoading(true)

    const parsed = AuthCredentialsSchema.safeParse(raw)
    if (!parsed.success) {
      toastError('Email ou mot de passe invalide')
      setIsLoading(false)
      return
    }

    try {
      const data = await login(parsed.data)
      setAuth(data.token, data.user)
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
