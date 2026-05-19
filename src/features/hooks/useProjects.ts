'use client'

import { useEffect, useState } from 'react'

import { getProjects } from '../services/projectService'

import type { Project } from '@/lib/schemas/project.schema'

import { useToast } from '@/hooks/useToast'

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toastError } = useToast()

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true)
      try {
        const data = await getProjects()
        setProjects(data.projects)
      } catch {
        toastError('Impossible de charger les projets')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProjects()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { projects, setProjects, isLoading }
}
