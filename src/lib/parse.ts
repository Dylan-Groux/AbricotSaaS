import type { ZodSchema } from 'zod'

/**
 * Utilitaire centrale pour parser les données du backend, en utilisant les schémas Zod.
 * En cas d'erreur de parsing, une erreur est levée et les détails sont loggés dans la console.
 * @param schema Le schéma Zod à utiliser pour valider les données.
 * @param data Une valeur de type inconnu à parser selon le schéma fourni.
 * @returns Les données parsées et validées selon le schéma, ou une erreur est levée si le parsing échoue.
 */
export function safeParse<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)

  if (!result.success) {
    console.error('Le Schema a échoué à parser les données :', result.error.flatten())
    throw new Error('Data du Backend recueillie invalide.') //TODO: Pas ERROR -> crée une erreur dédiée
  }
  return result.data
}
