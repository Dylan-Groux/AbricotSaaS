'use client'

import { useState } from 'react'

import type { ProfileFormValuesDTO } from '@/features/auth/type'
import type { User } from '@/lib/schemas/auth.schema'

import { updateProfile } from '@/features/auth/services/authService'
import { toUpdateProfilePayloadDTO } from '@/features/auth/type'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/store/AuthContext'

interface UseUpdateProfileReturn {
  handleUpdateProfile: (values: ProfileFormValuesDTO) => Promise<boolean>
  isSubmitting: boolean
}

export function useUpdateProfile(): UseUpdateProfileReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { token, user, setAuth } = useAuth()
  const { toastError, toastSuccess } = useToast()

  async function handleUpdateProfile(values: ProfileFormValuesDTO): Promise<boolean> {
    if (!token || !user) {
      toastError('Session invalide, veuillez vous reconnecter')
      return false
    }

    const payload = toUpdateProfilePayloadDTO(values)
    if (!payload.email) {
      toastError("L'email est requis")
      return false
    }

    if (!payload.name) {
      payload.name = user.name ?? ''
    }

    setIsSubmitting(true)
    try {
      const { user: updatedUser } = await updateProfile(payload)

      const nextUser: User = {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        createdAt: updatedUser.createdAt,
      }

      setAuth(token, nextUser)
      toastSuccess('Informations mises à jour')
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message.includes('400')) toastError('Données invalides')
      else if (message.includes('401')) toastError('Session expirée, reconnectez-vous')
      else toastError('Impossible de mettre à jour le profil')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return { handleUpdateProfile, isSubmitting }
}
