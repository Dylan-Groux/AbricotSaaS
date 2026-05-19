'use client'

import { useAuth } from '@/store/AuthContext'

/**
 * Hook pour récupérer le prénom et le nom de l'utilisateur courant à partir du contexte d'authentification.
 * @returns le prénom et le nom de l'utilisateur connecté, ou une erreur si aucun utilisateur n'est trouvé dans le contexte.
 */
export function useCurrentUser() {
  const { user } = useAuth()
  if (!user) {
    throw new Error('No user found in AuthContext') //TODO : Crée une erreur dédiée
  }

  const parts = user.name?.split(' ') ?? ['']
  const firstName = parts[0]
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : ''

  return { firstName, lastName }
}
