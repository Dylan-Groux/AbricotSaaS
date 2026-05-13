'use client'

import { useEffect, useState } from 'react'

import { getProjectsWithTasks } from '../services/dashboardService'

import type { ProjectEmbeddedTask } from '@/lib/schemas/dashboard.schema'

import { useToast } from '@/hooks/useToast'

export function useProjectsWithTasks() {
  const [tasks, setTasks] = useState<ProjectEmbeddedTask[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toastError } = useToast()

  useEffect(() => {
    let cancelled = false

    const fetchTasks = async () => {
      setIsLoading(true)
      try {
        const data = await getProjectsWithTasks()
        // On aplatit les tâches de tous les projets en une seule liste
        const allTasks = data.projects.flatMap((project) =>
          project.tasks.map((task) => ({
            ...task,
            project: { id: project.id, name: project.name, description: project.description },
          })),
        )
        if (!cancelled) setTasks(allTasks)
      } catch {
        if (!cancelled) toastError('Impossible de charger les tâches')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchTasks()

    return () => {
      cancelled = true
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { tasks, isLoading }
}
