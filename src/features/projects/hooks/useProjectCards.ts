'use client'
import { useEffect, useMemo, useState } from 'react'

import { toProjectCardDTO } from '../projectCard.dto'

import type { ProjectCardDTO } from '../projectCard.dto'
import type { ProjectWithTasks } from '@/lib/schemas/dashboard.schema'
import type { Project } from '@/lib/schemas/project.schema'

import { getProjectsWithTasks } from '@/features/dashboard/services/dashboardService'
import { getProjects } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'

// ─── Types des dépendances injectables ──────────────────────────────────────

type FetchProjects = () => Promise<{ projects: Project[] }>
type FetchProjectsWithTasks = () => Promise<{ projects: ProjectWithTasks[] }>

/**
 * Dépendances injectables du hook.
 * En production : les vrais services sont utilisés par défaut.
 * En test : on injecte des fonctions mock pour isoler le hook du réseau.
 *
 * `refreshKey` : chaque fois que ce nombre change, le useEffect se relance
 * et les données sont re-fetchées. Incrémenté par le parent après une création.
 */
export interface UseProjectCardsDeps {
  fetchProjects?: FetchProjects
  fetchProjectsWithTasks?: FetchProjectsWithTasks
  refreshKey?: number
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Récupère et assemble les données nécessaires à l'affichage de la grille de cartes projet.
 *
 * Stratégie :
 *  1. Lance les deux appels API en parallèle (Promise.all) pour minimiser la latence.
 *  2. Fusionne les résultats via `toProjectCardDTO` : chaque projet reçoit ses tâches
 *     (scope utilisateur connecté) pour calculer la progression.
 *  3. Mémoïse le tableau de DTOs — ne recalcule que si les données brutes changent.
 *
 * @param deps - Dépendances optionnelles (injection pour les tests).
 */
export function useProjectCards({
  fetchProjects = getProjects,
  fetchProjectsWithTasks = getProjectsWithTasks,
  refreshKey = 0,
}: UseProjectCardsDeps = {}) {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsWithTasks, setProjectsWithTasks] = useState<ProjectWithTasks[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toastError } = useToast()

  useEffect(() => {
    let cancelled = false

    async function fetchAll() {
      setIsLoading(true)
      try {
        // Parallélisation : les deux requêtes partent simultanément
        const [projectsData, withTasksData] = await Promise.all([
          fetchProjects(),
          fetchProjectsWithTasks(),
        ])
        if (!cancelled) {
          setProjects(projectsData.projects)
          setProjectsWithTasks(withTasksData.projects)
        }
      } catch {
        if (!cancelled) toastError('Impossible de charger les projets')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchAll()

    // Nettoyage : évite les mises à jour d'état sur un composant démonté
    return () => {
      cancelled = true
    }
  }, [refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // useMemo : le tableau de DTOs ne se recalcule que si les données brutes changent,
  // pas à chaque re-render du composant parent.
  const cards = useMemo<ProjectCardDTO[]>(
    () =>
      projects.map((project) => {
        const withTasks = projectsWithTasks.find((p) => p.id === project.id)
        return toProjectCardDTO(project, withTasks)
      }),
    [projects, projectsWithTasks],
  )

  return { cards, isLoading }
}
