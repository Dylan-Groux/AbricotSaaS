import { z } from 'zod'

import { UserSummarySchema } from './auth.schema'

//--------------------------Utils------------------------------

/**
 * Valeurs autorisées pour le statut d'une tâche,
 * @info : Utilisée dans TaskSchema.status et TaskListResponseDataSchema.status .
 */
export const TaskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'])
export type TaskStatus = z.infer<typeof TaskStatusSchema>

/**
 * Valeurs autorisées pour la priorité d'une tâche,
 * @info : Utilisée dans TaskSchema.priority et TaskListResponseDataSchema.priority .
 */
export const TaskPrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
export type TaskPriority = z.infer<typeof TaskPrioritySchema>

//--------------------------Schémas------------------------------

/**
 * Schéma pour les données d'une tâche, utilisée pour parser les données reçues du backend.
 * @info : Utilisée dans TaskSchema.assignees + DashboardTaskSchema.assignees
 */
export const TaskAssigneeSchema = z.object({
  id: z.string(),
  assignedAt: z.string().datetime().pipe(z.coerce.date()),
  user: UserSummarySchema, // Utilisateur assigné
})

export type TaskAssignee = z.infer<typeof TaskAssigneeSchema>

/**
 * Commentaire tel qu'intégré dans une tâche,
 * (pas de champs "task" car on est déjà dans le contexte d'une tâche)
 * @info : Utilisé dans TaskSchema.comments et DashboardTaskSchema.comments.
 */
export const EmbeddedTaskSchema = z.object({
  id: z.string(),
  content: z.string(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  author: UserSummarySchema, // L'utilisateur qui a créé la tâche
})

export type EmbeddedTask = z.infer<typeof EmbeddedTaskSchema>

/**
 * Schéma complet pour une tâche,
 * @endpoint : `GET /projects/:id/tasks` (data.tasks), `POST /projects/:id/tasks` (data.task), `GET /projects/:id/tasks/:taskId` (data.task), `PUT /projects/:id/tasks/:taskId` (data.task)
 */
export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(), // null car la description peu être absente
  status: TaskStatusSchema,
  priority: TaskPrioritySchema,
  dueDate: z.string().datetime().pipe(z.coerce.date()).nullable(), // null car la date de due peut être absente
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  projectId: z.string(),
  creatorId: z.string(),
  creator: UserSummarySchema, // L'utilisateur qui a créé la tâche
  project: z
    .object({
      id: z.string(),
      name: z.string(),
    })
    .optional(), // Le projet de la tâche, optionnel car pas toujours présent dans les réponses du backend
  assignees: z.array(TaskAssigneeSchema), // Les utilisateurs assignés à la tâche
  comments: z.array(EmbeddedTaskSchema), // Les commentaires liés à la tâche, intégrés dans la tâche pour éviter des requêtes supplémentaires
})

export type Task = z.infer<typeof TaskSchema>

//--------------------------Enveloppes de réponse------------------------------

/**
 * Enveloppe dans le cas d'une liste de tâches
 * z.array(TaskSchema) pour parser un tableau de tâches
 * @endpoint : `GET /projects/:id/tasks` (data.tasks)
 */
export const TaskListResponseDataSchema = z.object({
  tasks: z.array(TaskSchema),
})

/**
 * Enveloppe dans le cas d'une seule tâche
 * @endpoint : `POST /projects/:id/tasks` (data.task), `GET /projects/:id/tasks/:taskId` (data.task), `PUT /projects/:id/tasks/:taskId` (data.task)
 */
export const TaskResponseDataSchema = z.object({
  task: TaskSchema,
})
