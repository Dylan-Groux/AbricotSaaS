'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { login } from '../services/authService'

import type { LoginForm } from '@/lib/schemas/auth.schema'

import { LoginFormSchema } from '@/lib/schemas/auth.schema'

interface UseLoginReturn {
  handleLogin: (data: LoginForm) => Promise<void>
  error: string | null
  isLoading: boolean
}

/**
 * Hook gérant le flux de connexion complet :
 * validation Zod du formulaire → appel authService → gestion état → redirection.
 */
export function useLogin(): UseLoginReturn {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleLogin(raw: LoginForm): Promise<void> {
    setIsLoading(true)
    setError(null)

    const parsed = LoginFormSchema.safeParse(raw)
    if (!parsed.success) {
      setError('Email ou mot de passe invalide')
      setIsLoading(false)
      return
    }

    try {
      await login(parsed.data)
      router.push('/dashboard')
    } catch {
      setError('Email ou mot de passe incorrect')
    } finally {
      setIsLoading(false)
    }
  }

  return { handleLogin, error, isLoading }
}
