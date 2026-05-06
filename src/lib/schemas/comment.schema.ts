import { z } from 'zod'

import { UserSummarySchema } from './auth.schema'

/**
 * Dans ce fichier on définit et gère les endpoints /comments directs, Pas ceux déjà embarquer dans une tâche
 */

//--------------------------Schémas------------------------------

/**
 * Schéma complet pour un commentaire,
 * @endpoint : `POST /projects/:id/tasks/:taskId/comments` (data.comment), `GET /projects/:id/tasks/:taskId/comments` (data.comments), `GET /projects/:id/tasks/:taskId/comments/:commentId` (data.comment), `PUT /…/comments/:commentId` (data.comment)
 */
export const CommentSchema = z.object({
  id: z.string(),
  content: z.string(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  author: UserSummarySchema, // L'utilisateur qui a créé le commentaire
  // Présent sur les endpoints /comments directs (contexte de la tâche parente)
  task: z.object({
    id: z.string(),
    title: z.string(),
  }), // La tâche à laquelle le commentaire est associé (id et title pour éviter une récursion infinie)
})

export type Comment = z.infer<typeof CommentSchema>

//--------------------------Enveloppes de réponse------------------------------

/**
 * Enveloppe dans le cas d'une liste de commentaires
 * z.array(CommentSchema) pour parser un tableau de commentaires
 * @endpoint : `GET /projects/:id/tasks/:taskId/comments` (data.comments)
 */
export const CommentListResponseDataSchema = z.object({
  comments: z.array(CommentSchema),
})

/**
 * Enveloppe dans le cas d'un seul commentaire
 * @endpoint : `POST /projects/:id/tasks/:taskId/comments` (data.comment), `GET /projects/:id/tasks/:taskId/comments/:commentId` (data.comment), `PUT /projects/:id/tasks/:taskId/comments/:commentId` (data.comment)
 */
export const CommentResponseDataSchema = z.object({
  comment: CommentSchema,
})
