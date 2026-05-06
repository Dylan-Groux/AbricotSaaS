// Enveloppe générique pour toutes les réponses

import { z } from 'zod'

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    message: z.string(),
    data: dataSchema.optional(),
  })

export type ApiResponse<T> = {
  success: boolean
  message: string
  data?: T
}
