import type { Project } from '@/lib/schemas/project.schema'

import { ProjectResponseDataSchema, ProjectsResponseDataSchema } from '@/lib/schemas/project.schema'
import { apiGet, apiPost } from '@/services/api'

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
