'use client'
import { useState } from 'react'

import type { Project } from '@/lib/schemas/project.schema'

import { updateProject } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'

interface UpdateProjectInput {
  name: string
  description: string
}

interface UseUpdateProjectReturn {
  handleUpdateProject: (input: UpdateProjectInput) => Promise<Project | null>
  isSubmitting: boolean
}

export function useUpdateProject(projectId: string): UseUpdateProjectReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toastError, toastSuccess } = useToast()

  async function handleUpdateProject(input: UpdateProjectInput): Promise<Project | null> {
    const trimmedName = input.name.trim()
    const trimmedDescription = input.description.trim()

    if (!trimmedName) {
      toastError('Le nom du projet est requis')
      return null
    }

    setIsSubmitting(true)
    try {
      const { project } = await updateProject(projectId, {
        name: trimmedName,
        description: trimmedDescription,
      })
      toastSuccess('Projet modifié')
      return project
    } catch {
      toastError('Impossible de modifier le projet')
      return null
    } finally {
      setIsSubmitting(false)
    }
  }

  return { handleUpdateProject, isSubmitting }
}
