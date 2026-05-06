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
  desccription: z.string().nullable(),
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
 * Schéma pour un projet avec ses tâches,
 * @endpoint : `GET /dashboard/projects-with-tasks` (data.projects[]) — chaque projet inclut ses tâches assignées à l'utilisateur connecté
 * @info : L'endpoint retounre toute les tâches de l'utilisateur connecté, mais pas toutes les tâches du projet.
 */
export const ProjectWithTasksSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  ownerId: z.string(),
  owner: UserSummarySchema,
  tasks: z.array(DashboardTaskSchema),
})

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
