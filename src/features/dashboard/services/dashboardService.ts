import { ProjectsWithTasksResponseDataSchema } from '@/lib/schemas/dashboard.schema'
import { apiGet } from '@/services/api'

/**
 * Récupère tous les projets avec les tâches assignées à l'utilisateur connecté.
 * @returns un objet contenant la liste des projets avec leurs tâches
 * @endpoint GET /api/dashboard/projects-with-tasks
 */
export async function getProjectsWithTasks() {
  return apiGet('/api/dashboard/projects-with-tasks', ProjectsWithTasksResponseDataSchema)
}
