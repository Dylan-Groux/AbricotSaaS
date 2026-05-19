'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { useAuth } from '@/store/AuthContext'

/**
 * Module de garde pour les routes nécessitant une authentification.
 * Vérifie la présence d'un token dans le contexte AuthContext.
 * Si aucun token n'est trouvé, redirige vers la page de login.
 * @param children - Les composants enfants à protéger derrière l'authentification.
 * @returns les enfants si authentifié, sinon redirection vers /login.
 * @note :
 * `replace` remplace l'entrée dans l'historique du navigateur. Ainsi, si l'utilisateur
 * est redirigé de `/dashboard` vers `/login`, il ne peut pas faire "page précédente" pour
 * revenir sur `/dashboard` sans être connecté.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token } = useAuth()
  const router = useRouter()

  //TODO : Overkill le useEffect pour la redirection
  useEffect(() => {
    if (!token) {
      router.replace('/login')
    }
  }, [token, router])

  // Tant que le token n'est pas confirmé, on n'affiche rien (évite un flash de contenu)
  if (!token) {
    return null
  }

  return <>{children}</>
}
