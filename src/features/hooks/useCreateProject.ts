'use client'
import { useState } from 'react'

import type { Project } from '@/lib/schemas/project.schema'

import { createProject } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'

export function useCreateProject(onSuccess: (project: Project) => void) {
  const [isLoading, setIsLoading] = useState(false)
  const { toastError, toastSuccess } = useToast()

  async function handleCreate(name: string, description: string) {
    setIsLoading(true)
    try {
      const data = await createProject({ name, description })
      toastSuccess('Projet créé !')
      onSuccess(data.project)
    } catch {
      toastError('Impossible de créer le projet')
    } finally {
      setIsLoading(false)
    }
  }

  return { handleCreate, isLoading }
}
