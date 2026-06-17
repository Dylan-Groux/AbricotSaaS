'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'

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
    // "cancelled" sert de garde-fou contre les race conditions :
    // si le composant se démonte pendant le fetch (ex: navigation rapide),
    // on ignore les données qui arrivent trop tard.
    let cancelled = false

    async function fetchAll() {
      setIsLoading(true)
      try {
        // Promise.allSettled ≠ Promise.all :
        // - Promise.all  : si UNE requête échoue → tout échoue, on ne reçoit RIEN
        // - Promise.allSettled : chaque requête est indépendante → on récupère
        //   ce qui a réussi, même si l'autre a planté
        const [projectsResult, withTasksResult] = await Promise.allSettled([
          fetchProjects(), // GET /api/projects
          fetchProjectsWithTasks(), // GET /api/dashboard/projects-with-tasks
        ])

        if (cancelled) return

        // "fulfilled" = la promesse a réussi, on peut lire .value
        // "rejected"  = la promesse a échoué, on peut lire .reason
        if (projectsResult.status === 'fulfilled') {
          setProjects(projectsResult.value.projects)
        } else {
          // L'API des projets a planté → on ne peut rien afficher
          toastError('Impossible de charger les projets')
        }

        if (withTasksResult.status === 'fulfilled') {
          setProjectsWithTasks(withTasksResult.value.projects)
        }
        // Si withTasks échoue seul, on n'affiche pas d'erreur :
        // les projets s'affichent quand même, juste sans progression de tâches.
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchAll()

    return () => {
      cancelled = true
    }
  }, [refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // addProject : mise à jour optimiste — on injecte directement le projet
  // dans le state local sans refaire de requête réseau.
  //
  // useCallback mémoïse la fonction : elle garde la même référence
  // entre les renders, ce qui évite des re-renders inutiles dans les
  // composants enfants qui la reçoivent en prop.
  //
  // (prev: Project[]) => [project, ...prev]  ← forme fonctionnelle du setter :
  // on utilise "prev" (la valeur actuelle) plutôt que la variable "projects"
  // pour éviter les closures stales (valeur figée au moment du render).
  const addProject = useCallback((project: Project) => {
    setProjects((prev) => [project, ...prev])
  }, [])

  // useMemo : recalcule le tableau de cartes uniquement si "projects"
  // ou "projectsWithTasks" changent — pas à chaque re-render.
  const cards = useMemo<ProjectCardDTO[]>(
    () =>
      projects.map((project) => {
        // On cherche les tâches associées à ce projet dans la 2e réponse API.
        // Si le projet est vide (ou si withTasks a échoué), withTasks = undefined
        // → toProjectCardDTO gère ce cas et affiche 0% de progression.
        const withTasks = projectsWithTasks.find((p) => p.id === project.id)
        return toProjectCardDTO(project, withTasks)
      }),
    [projects, projectsWithTasks],
  )

  return { cards, isLoading, addProject }
}
