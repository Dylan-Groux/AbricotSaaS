import type { AuthResponseData, AuthCredentials } from '@/lib/schemas/auth.schema'

import { AuthResponseDataSchema } from '@/lib/schemas/auth.schema'
import { apiPost } from '@/services/api'

/**
 * Service métier pour l'authentification.
 * Chaque fonction correspond à un endpoint backend.
 * Ne contient aucune logique React — uniquement des appels HTTP.
 */

/**
 * Connecte un utilisateur avec ses identifiants.
 * @endpoint POST /api/auth/login
 */
export async function login(credentials: AuthCredentials): Promise<AuthResponseData> {
  return apiPost('/api/auth/login', credentials, AuthResponseDataSchema)
}

/**
 * Permet l'inscription d'un nouvelle utilisateur.
 * @endpoint POST /api/auth/register
 */
export async function register(data: AuthCredentials): Promise<AuthResponseData> {
  return apiPost('/api/auth/register', data, AuthResponseDataSchema)
}
