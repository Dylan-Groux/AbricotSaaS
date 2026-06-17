'use client'

import { useAuth } from '@/store/AuthContext'

/**
 * Indique si l'utilisateur connecté est propriétaire du projet.
 */
export function useIsProjectOwner(ownerId?: string | null): boolean {
  const { user } = useAuth()
  return Boolean(user?.id && ownerId && user.id === ownerId)
}
