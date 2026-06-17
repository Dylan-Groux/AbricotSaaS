import type { Project } from '@/lib/schemas/project.schema'
import type { EmbeddedTask, Task, TaskPriority, TaskStatus } from '@/lib/schemas/task.schema'

// ─── Interface du DTO ────────────────────────────────────────────────────────

/**
 * Représentation aplatie d'un projet et de ses tâches,
 * prête à l'affichage sur la page de détail `/projects/:id`.
 *
 * Sources :
 *  - `GET /api/projects/:id`       → champs projet (nom, membres, owner…)
 *  - `GET /api/projects/:id/tasks` → tableau de tâches complet
 */
export interface ProjectDetailDTO {
  id: string
  name: string
  description: string | null
  createdAt: Date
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
  tasks: {
    id: string
    title: string
    description: string | null
    status: TaskStatus
    priority: TaskPriority
    dueDate: Date | null
    assignees: { id: string; name: string | null; email: string }[]
    comments: {
      id: EmbeddedTask['id']
      content: EmbeddedTask['content']
      createdAt: EmbeddedTask['createdAt']
      updatedAt: EmbeddedTask['updatedAt']
      author: EmbeddedTask['author']
    }[]
    commentsCount: number
  }[]
  totalTasks: number
  doneTasks: number
  progressPercent: number
}

export type ProjectDetailTaskDTO = ProjectDetailDTO['tasks'][number]

export function toProjectDetailTaskDTO(task: Task): ProjectDetailTaskDTO {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    assignees: task.assignees.map((a) => ({
      id: a.user.id,
      name: a.user.name,
      email: a.user.email,
    })),
    comments: task.comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: comment.author,
    })),
    commentsCount: task.comments.length,
  }
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

/**
 * Transforme un `Project` (API) + un tableau de `Task[]` (API) en `ProjectDetailDTO`.
 *
 * Fonction pure : mêmes entrées → mêmes sorties, aucun effet de bord.
 * Testable sans dépendance réseau.
 */
export function toProjectDetailDTO(project: Project, tasks: Task[]): ProjectDetailDTO {
  const done = tasks.filter((t) => t.status === 'DONE').length
  const total = tasks.length

  return {
    id: project.id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt,

    owner: {
      id: project.owner.id,
      name: project.owner.name,
      email: project.owner.email,
    },

    members: [
      // L'owner n'est pas dans members[] côté API : on l'injecte en tête.
      {
        id: project.owner.id,
        name: project.owner.name,
        email: project.owner.email,
        role: 'OWNER',
        isOwner: true,
      },
      // Membres réels, en excluant l'owner pour éviter les doublons.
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

    tasks: tasks.map(toProjectDetailTaskDTO),

    totalTasks: total,
    doneTasks: done,
    progressPercent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}
