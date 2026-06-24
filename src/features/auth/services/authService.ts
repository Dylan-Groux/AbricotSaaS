import type { UpdateProfilePayloadDTO } from '@/features/auth/type'
import type {
  AuthResponseData,
  AuthCredentials,
  UpdatedProfilResponseData,
} from '@/lib/schemas/auth.schema'

import { AuthResponseDataSchema, UpdatedProfilResponseDataSchema } from '@/lib/schemas/auth.schema'
import { apiPost, apiPut } from '@/services/api'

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

/**
 * Met à jour le profil de l'utilisateur connecté.
 * @endpoint PUT /api/auth/profile
 */
export async function updateProfile(
  data: UpdateProfilePayloadDTO,
): Promise<UpdatedProfilResponseData> {
  return apiPut('/api/auth/profile', data, UpdatedProfilResponseDataSchema)
}
