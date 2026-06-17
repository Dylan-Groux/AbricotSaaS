import { z } from 'zod'

import { UserSummarySchema } from './auth.schema'

/**
 * Liée aux endpoints suivants :
 * | `GET /projects` | `{ projects: Project[] }` — chaque projet inclut `userRole` |
 * | `POST /projects` | `{ project: Project }` — sans `userRole` |
 * | `GET /projects/:id` | `{ project: Project }` — inclut les tâches du projet |
 * | `PUT /projects/:id` | `{ project: Project }` |
 * | `DELETE /projects/:id` | *(pas de data)* |
 * | `POST /projects/:id/members` | `{ member }` |
 * | `DELETE /projects/:id/members/:userId` | *(pas de data)* |
 */

//--------------------------Schémas------------------------------

/**
 * Schéma pour les membres d'un projet,
 * @info : Schéma imbriqué dans toutes les réponses /projects.
 */
export const ProjectMemberSchema = z.object({
  id: z.string(),
  role: z.string(), // "ADMIN" | "CONTRIBUTOR"
  joinedAt: z.string().datetime().pipe(z.coerce.date()),
  user: UserSummarySchema, // les informations de l'utilisateur
})

export type ProjectMember = z.infer<typeof ProjectMemberSchema>

/**
 * Schéma complet pour un projet, utilisée pour parser les données reçues du backend.
 * @endpoint : `GET /projects` (data.projects), `POST /projects` (data.project), `GET /projects/:id` (data.project), `PUT /projects/:id` (data.project)
 */
export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(), // null car la description peu être absente
  createdAt: z.string().datetime().pipe(z.coerce.date()),
  updatedAt: z.string().datetime().pipe(z.coerce.date()),
  ownerId: z.string(),
  owner: UserSummarySchema, // L'utilisateur propriétaire du projet
  members: z.array(ProjectMemberSchema), // Liste des contributeurs du projet/admins
  _count: z.object({
    tasks: z.number(),
    comments: z.number().optional(), // Le nombre de tâches dans ce projet.
  }),
  // Selon notre endpoint userRole n'est pas toujours présent -> optional() et nullable() pour couvrir tous les cas
  userRole: z.string().nullable().optional(),
})

export type Project = z.infer<typeof ProjectSchema>

//--------------------------Enveloppes de réponse------------------------------

/**
 * Enveloppe dans le cas d'une liste de projets
 * z.array(ProjectSchema) pour parser un tableau de projets
 * @endpoint : `GET /projects` (data.projects)
 */
export const ProjectsResponseDataSchema = z.object({
  projects: z.array(ProjectSchema),
})

/**
 * Enveloppe dans le cas d'un projet unique
 * @endpoint : `POST /projects` (data.project), `GET /projects/:id` (data.project), `PUT /projects/:id` (data.project)
 */
export const ProjectResponseDataSchema = z.object({
  project: ProjectSchema,
})

/**
 * Enveloppe pour l'ajout d'un membre
 * @endpoint : `POST /projects/:id/members` (data.member)
 */
export const ProjectMemberResponseDataSchema = z.object({
  member: ProjectMemberSchema,
})
