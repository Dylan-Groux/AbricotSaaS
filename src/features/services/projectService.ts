import type { CreateTaskInputDTO } from '@/features/projects/taskCreate.dto'
import type { UpdateTaskInputDTO } from '@/features/projects/taskUpdate.dto'
import type { Comment } from '@/lib/schemas/comment.schema'
import type { Project, ProjectMember } from '@/lib/schemas/project.schema'
import type { Task } from '@/lib/schemas/task.schema'

import { CommentResponseDataSchema } from '@/lib/schemas/comment.schema'
import {
  ProjectMemberResponseDataSchema,
  ProjectResponseDataSchema,
  ProjectsResponseDataSchema,
} from '@/lib/schemas/project.schema'
import { TaskListResponseDataSchema, TaskResponseDataSchema } from '@/lib/schemas/task.schema'
import { apiDelete, apiGet, apiPost, apiPut } from '@/services/api'

/**
 * Récupère tous les projets de l'utilisateur connecté.
 * @return un objet contenant une liste de projets
 * @endpoint GET /api/projects
 */
export async function getProjects(): Promise<{
  projects: Project[]
}> {
  return apiGet('/api/projects', ProjectsResponseDataSchema)
}

/**
 * Récupère un projet par son identifiant.
 * @param id l'identifiant du projet
 * @returns un objet contenant le projet
 * @endpoint GET /api/projects/:id
 */
export async function getProjectById(id: string): Promise<{ project: Project }> {
  return apiGet(`/api/projects/${id}`, ProjectResponseDataSchema)
}

/**
 * Récupère toutes les tâches d'un projet.
 * @param projectId l'identifiant du projet
 * @returns un objet contenant la liste des tâches
 * @endpoint GET /api/projects/:id/tasks
 */
export async function getProjectTasks(projectId: string): Promise<{ tasks: Task[] }> {
  return apiGet(`/api/projects/${projectId}/tasks`, TaskListResponseDataSchema)
}

/**
 * Crée un nouveau projet avec les données fournies.
 * @param data les données du projet à créer, incluant le nom et la description
 * @returns un objet contenant le projet créé
 * @endpoint POST /api/projects
 */
export async function createProject(data: {
  name: string
  description: string
}): Promise<{ project: Project }> {
  return apiPost('/api/projects', data, ProjectResponseDataSchema)
}

/**
 * Met à jour un projet existant (nom et description).
 * @param projectId l'identifiant du projet
 * @param data les champs modifiables du projet
 * @returns un objet contenant le projet mis à jour
 * @endpoint PUT /api/projects/:id
 */
export async function updateProject(
  projectId: string,
  data: { name: string; description: string },
): Promise<{ project: Project }> {
  return apiPut(`/api/projects/${projectId}`, data, ProjectResponseDataSchema)
}

export async function createTask(
  projectId: string,
  data: CreateTaskInputDTO,
): Promise<{ task: Task }> {
  return apiPost(`/api/projects/${projectId}/tasks`, data, TaskResponseDataSchema)
}

/**
 * Crée un commentaire sur une tâche donnée.
 * @param projectId l'identifiant du projet parent
 * @param taskId l'identifiant de la tâche
 * @param data le contenu du commentaire
 * @returns le commentaire créé
 * @endpoint POST /api/projects/:id/tasks/:taskId/comments
 */
export async function createTaskComment(
  projectId: string,
  taskId: string,
  data: { content: string },
): Promise<{ comment: Comment }> {
  return apiPost(
    `/api/projects/${projectId}/tasks/${taskId}/comments`,
    data,
    CommentResponseDataSchema,
  )
}

export async function updateTask(
  projectId: string,
  taskId: string,
  data: UpdateTaskInputDTO,
): Promise<{ task: Task }> {
  return apiPut(`/api/projects/${projectId}/tasks/${taskId}`, data, TaskResponseDataSchema)
}

export async function deleteTask(projectId: string, taskId: string): Promise<void> {
  return apiDelete(`/api/projects/${projectId}/tasks/${taskId}`)
}

/**
 * Ajoute un membre au projet via son email.
 * @param projectId l'identifiant du projet
 * @param data objet avec email (du membre à inviter) et role (ADMIN, CONTRIBUTOR, VIEWER)
 * @returns un objet contenant le nouveau membre du projet
 * @endpoint POST /api/projects/:id/members
 */
export async function addProjectMember(
  projectId: string,
  data: { email: string; role: string },
): Promise<{ member: ProjectMember }> {
  return apiPost(`/api/projects/${projectId}/members`, data, ProjectMemberResponseDataSchema)
}
