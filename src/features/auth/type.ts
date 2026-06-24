import type { User } from '@/lib/schemas/auth.schema'

export interface ProfilePlaceholdersDTO {
  firstName: string
  lastName: string
  email: string
  passwordMask: string
}

export interface ProfileFormValuesDTO {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface UpdateProfilePayloadDTO {
  name: string
  email: string
  password?: string
}

/**
 * Transforme l'utilisateur connecté en placeholders utilisables par le formulaire profil.
 */
export function toProfilePlaceholdersDTO(user: User | null): ProfilePlaceholdersDTO {
  const parts = (user?.name ?? '').trim().split(/\s+/).filter(Boolean)
  const firstName = parts[0] ?? ''
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : ''

  return {
    firstName,
    lastName,
    email: user?.email ?? '',
    passwordMask: '••••••••••',
  }
}

/**
 * Transforme l'utilisateur connecté en valeurs de formulaire profil.
 */
export function toProfileFormValuesDTO(user: User | null): ProfileFormValuesDTO {
  const placeholders = toProfilePlaceholdersDTO(user)

  return {
    firstName: placeholders.firstName,
    lastName: placeholders.lastName,
    email: placeholders.email,
    password: '',
  }
}

/**
 * Transforme les valeurs UI du formulaire en payload backend.
 */
export function toUpdateProfilePayloadDTO(values: ProfileFormValuesDTO): UpdateProfilePayloadDTO {
  const name = `${values.firstName.trim()} ${values.lastName.trim()}`.trim()
  const email = values.email.trim()
  const password = values.password.trim()

  return {
    name,
    email,
    ...(password ? { password } : {}),
  }
}
