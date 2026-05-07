'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { register } from '../services/authService'

import type { AuthCredentials } from '@/lib/schemas/auth.schema'

import { AuthCredentialsSchema } from '@/lib/schemas/auth.schema'

interface UseRegisterReturn {
  handleRegister: (data: AuthCredentials) => Promise<void>
  error: string | null
  isLoading: boolean
}

/**
 * Hook gérant le flux d'inscription complet :
 * validation Zod du formulaire → appel authService → gestion état → redirection.
 */
export function useRegister(): UseRegisterReturn {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleRegister(raw: AuthCredentials): Promise<void> {
    setIsLoading(true)
    setError(null)

    const parsed = AuthCredentialsSchema.safeParse(raw)
    if (!parsed.success) {
      setError('Email ou mot de passe invalide')
      setIsLoading(false)
      return
    }

    try {
      await register(parsed.data)
      router.push('/dashboard')
    } catch {
      setError('Email ou mot de passe incorrect')
    } finally {
      setIsLoading(false)
    }
  }

  return { handleRegister, error, isLoading }
}
