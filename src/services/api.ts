import { getToken } from './tokenStore'

import type { ZodSchema } from 'zod'

import { safeParse } from '@/lib/parse'

/**
 * Fonction générique pour effectuer des requêtes POST vers le backend.
 * Valide automatiquement la réponse avec le schéma Zod fourni via safeParse.
 * @endpoint utilisé par les services métier (authService, projectService, etc.)
 * @note : On part du principe que le backend répond défavorablement à une requête si le token est manquant, invalide ou expiré, donc pas besoin de gérer le cas d'absence de token côté frontend. on ce contente d'envoyer si il y'a un token stocké, ou si il est vide.
 */
export async function apiPost<T>(url: string, body: unknown, schema: ZodSchema<T>): Promise<T> {
  const token = getToken()

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur POST ${url}`)
  }

  const json: unknown = await response.json()
  return safeParse(schema, (json as Record<string, unknown>).data)
}

/**
 * Fonction générique pour effectuer des requêtes GET vers le backend.
 * Valide automatiquement la réponse avec le schéma Zod fourni via safeParse.
 */
export async function apiGet<T>(url: string, schema: ZodSchema<T>): Promise<T> {
  const token = getToken()
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur GET ${url}`)
  }

  const json: unknown = await response.json()
  return safeParse(schema, (json as Record<string, unknown>).data)
}

/**
 * Fonction générique pour effectuer des requêtes PUT vers le backend.
 * Valide automatiquement la réponse avec le schéma Zod fourni via safeParse.
 */
export async function apiPut<T>(url: string, body: unknown, schema: ZodSchema<T>): Promise<T> {
  const token = getToken()
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur PUT ${url}`)
  }

  const json: unknown = await response.json()
  return safeParse(schema, (json as Record<string, unknown>).data)
}

/**
 * Fonction générique pour effectuer des requêtes DELETE vers le backend.
 */
export async function apiDelete(url: string): Promise<void> {
  const token = getToken()
  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status} sur DELETE ${url}`)
  }
}
