import type { ProjectWithTasks } from '@/lib/schemas/dashboard.schema'
import type { Project } from '@/lib/schemas/project.schema'

/**
 * DTO de présentation pour une carte projet.
 * Agrège les données de `Project` (membres, owner) et de `ProjectWithTasks`
 * (tâches de l'utilisateur connecté) en un objet plat prêt à l'affichage.
 */
export interface ProjectCardDTO {
  id: string
  name: string
  description: string | null
  /** Tâches de l'utilisateur connecté sur ce projet (total) */
  totalUserTasks: number
  /** Tâches DONE de l'utilisateur connecté sur ce projet */
  doneUserTasks: number
  /** Pourcentage arrondi — 0 si aucune tâche */
  progressPercent: number
  owner: {
    id: string
    name: string | null
    email: string
  }
  members: {
    id: string
    name: string | null
    email: string
    role: string
    isOwner: boolean
  }[]
  /** Rôle de l'utilisateur connecté dans ce projet (ADMIN | CONTRIBUTOR | null) */
  userRole: string | null | undefined
}

/**
 * Transforme un `Project` + optionnellement son `ProjectWithTasks` en `ProjectCardDTO`.
 * Toute la logique de fusion et de calcul est ici — le composant ne fait qu'afficher.
 */
export function toProjectCardDTO(project: Project, withTasks?: ProjectWithTasks): ProjectCardDTO {
  const tasks = withTasks?.tasks ?? []
  const done = tasks.filter((t) => t.status === 'DONE').length
  const total = tasks.length

  return {
    id: project.id,
    name: project.name,
    description: project.description,
    totalUserTasks: total,
    doneUserTasks: done,
    progressPercent: total === 0 ? 0 : Math.round((done / total) * 100),
    owner: project.owner,
    members: [
      // Le propriétaire est un champ séparé dans l'API — il n'est pas dans members[].
      // On l'injecte en tête de liste, et on filtre members[] pour éviter tout doublon.
      {
        id: project.owner.id,
        name: project.owner.name,
        email: project.owner.email,
        role: 'OWNER',
        isOwner: true,
      },
      ...project.members
        .filter((m) => m.user.id !== project.ownerId)
        .map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          role: m.role,
          isOwner: false,
        })),
    ],
    userRole: project.userRole,
  }
}
