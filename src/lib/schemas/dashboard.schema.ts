import { z } from 'zod'

import { UserSummarySchema } from './auth.schema'
import {
  TaskStatusSchema,
  TaskPrioritySchema,
  TaskAssigneeSchema,
  EmbeddedTaskSchema,
} from './task.schema'

//--------------------------Schémas------------------------------

/**
 * Schéma pour une tâche telle qu'elle est retournée dans le contexte du dashboard,
 * @endpoint : `GET /dashboard/assigned-tasks` (data.tasks[])
 * @info : La différence avec TaskSchema est que DashboardTaskSchema inclut la description du projet parent. (ref l.32)
 */
export const DashboardTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  priority: TaskPrioritySchema,
  dueDate: z.string().datetime().pipe(z.coerce.date()).nullable(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  projectId: z.string(),
  creatorId: z.string(),
  project: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(), // Présent ici, absent dans TaskSchema standard
  }),
  assignees: z.array(TaskAssigneeSchema),
  comments: z.array(EmbeddedTaskSchema),
})

export type DashboardTask = z.infer<typeof DashboardTaskSchema>

/**
 * Schéma allégé pour une tâche telle qu'elle est retournée DANS un projet,
 * @endpoint : `GET /dashboard/projects-with-tasks` (data.projects[].tasks[])
 * @info : Dans ce contexte, le backend n'inclut pas `project` (redondant) ni `creatorId`.
 *         `comments` et `assignees` peuvent être absents → on les met avec des valeurs par défaut.
 */
export const ProjectEmbeddedTaskSchema = DashboardTaskSchema.extend({
  creatorId: z.string().optional(),
  project: z
    .object({
      id: z.string(),
      name: z.string(),
      description: z.string().nullable(),
    })
    .optional(),
  assignees: z.array(TaskAssigneeSchema).default([]),
  comments: z.array(EmbeddedTaskSchema).default([]),
})

export type ProjectEmbeddedTask = z.infer<typeof ProjectEmbeddedTaskSchema>

//--------------------------Statut dérivé d'un projet------------------------------

/**
 * Les trois états possibles d'un projet, déduits depuis ses tâches.
 * Le backend ne renvoie pas de champ "status" sur un projet — on le calcule côté client.
 */
export type ProjectStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

/**
 * Calcule l'état d'un projet à partir de ses tâches (logique pure, sans effet de bord).
 *
 * Règles :
 *  - Aucune tâche                               → TODO
 *  - Au moins une tâche IN_PROGRESS             → IN_PROGRESS
 *  - Toutes les tâches actives (non CANCELLED) sont DONE → DONE
 *  - Sinon (tâches présentes mais toutes TODO)  → TODO
 */
export function deriveProjectStatus(tasks: ProjectEmbeddedTask[]): ProjectStatus {
  if (tasks.length === 0) return 'TODO'

  // On ignore les tâches annulées pour le calcul
  const activeTasks = tasks.filter((t) => t.status !== 'CANCELLED')

  if (activeTasks.length === 0) return 'DONE' // toutes annulées → considéré terminé
  if (activeTasks.some((t) => t.status === 'IN_PROGRESS')) return 'IN_PROGRESS'
  if (activeTasks.every((t) => t.status === 'DONE')) return 'DONE'
  return 'TODO'
}

/**
 * Schéma pour un projet avec ses tâches,
 * @endpoint : `GET /dashboard/projects-with-tasks` (data.projects[]) — chaque projet inclut ses tâches assignées à l'utilisateur connecté
 * @info : L'endpoint retourne toutes les tâches de l'utilisateur connecté, mais pas toutes les tâches du projet.
 *         Le champ `status` est calculé côté client via `deriveProjectStatus`.
 */
export const ProjectWithTasksSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    createdAt: z.string().datetime().pipe(z.coerce.date()),
    updatedAt: z.string().datetime().pipe(z.coerce.date()),
    ownerId: z.string(),
    owner: UserSummarySchema,
    tasks: z.array(ProjectEmbeddedTaskSchema),
  })
  .transform((project) => ({
    ...project,
    // status est injecté automatiquement lors du parsing — pas besoin de le calculer ailleurs
    status: deriveProjectStatus(project.tasks),
  }))

export type ProjectWithTasks = z.infer<typeof ProjectWithTasksSchema>

/**
 * Schéma pour les statistiques du dashboard, utilisée pour parser les données et préparer l'affichage Kanban.
 * @endpoint : `GET /dashboard/stats` (data.stats)
 */
export const DashboardStatsSchema = z.object({
  tasks: z.object({
    total: z.number(), //total des tâches assignées à l'utilisateur
    urgent: z.number(), // tâches urgentes assignées à l'utilisateur
    overdue: z.number(), // tâches en retard assignées à l'utilisateur
    // z.record() : objet à clés dynamiques
    // Exemple : {"TODO": 3, "IN_PROGRESS": 5, "DONE": 2}
    byStatus: z.record(z.string(), z.number()),
  }),
  projects: z.object({
    total: z.number(), // nombre de projets ou l'utilisateur a des tâches
  }),
})

export type DashboardStats = z.infer<typeof DashboardStatsSchema>

//--------------------------Enveloppes de réponse------------------------------

/**
 * Enveloppe contenant l'ensemble des tâches assignées
 * @endpoint : `GET /dashboard/assigned-tasks` (data.tasks[])
 */
export const AssignedTasksResponseDataSchema = z.object({
  tasks: z.array(DashboardTaskSchema),
})

/**
 * Enveloppe contenant l'ensemble des projets avec des tâches
 * @endpoint : `GET /dashboard/projects-with-tasks` (data.projects[])
 */
export const ProjectsWithTasksResponseDataSchema = z.object({
  projects: z.array(ProjectWithTasksSchema),
})

/**
 * Enveloppe contenant les statistiques du dashboard
 * @endpoint : `GET /dashboard/stats` (data.stats)
 */
export const DashboardStatsResponseDataSchema = z.object({
  stats: DashboardStatsSchema,
})
