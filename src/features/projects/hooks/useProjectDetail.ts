'use client'
import { useEffect, useState } from 'react'

import { toProjectDetailDTO } from '../projectDetail.dto'

import type { ProjectDetailDTO } from '../projectDetail.dto'
import type { Project } from '@/lib/schemas/project.schema'
import type { Task } from '@/lib/schemas/task.schema'

import { getProjectById, getProjectTasks } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'

// ─── Types des dépendances injectables ──────────────────────────────────────

type FetchProject = (id: string) => Promise<{ project: Project }>
type FetchTasks = (projectId: string) => Promise<{ tasks: Task[] }>

/**
 * Dépendances injectables du hook.
 * En production : les vrais services sont utilisés par défaut.
 * En test : on injecte des fonctions mock pour isoler le hook du réseau.
 */
export interface UseProjectDetailDeps {
  fetchProject?: FetchProject
  fetchTasks?: FetchTasks
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Récupère et assemble les données d'un projet pour la page de détail.
 *
 * Stratégie :
 *  1. Lance les deux appels API en parallèle (Promise.all).
 *  2. Fusionne via `toProjectDetailDTO` → un objet plat prêt à l'affichage.
 *
 * @param projectId - L'identifiant du projet à afficher (vient de l'URL).
 * @param deps      - Dépendances optionnelles (injection pour les tests).
 */
export function useProjectDetail(
  projectId: string,
  { fetchProject = getProjectById, fetchTasks = getProjectTasks }: UseProjectDetailDeps = {},
) {
  const [detail, setDetail] = useState<ProjectDetailDTO | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toastError } = useToast()

  useEffect(() => {
    let cancelled = false

    async function fetchAll() {
      setIsLoading(true)
      try {
        const [projectData, tasksData] = await Promise.all([
          fetchProject(projectId),
          fetchTasks(projectId),
        ])
        if (!cancelled) {
          setDetail(toProjectDetailDTO(projectData.project, tasksData.tasks))
        }
      } catch {
        if (!cancelled) toastError('Impossible de charger le projet')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchAll()

    return () => {
      cancelled = true
    }
  }, [projectId]) // eslint-disable-line react-hooks/exhaustive-deps

  return { detail, isLoading }
}
