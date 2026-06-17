'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { TaskFormFieldConfig } from '@/components/ui/tasks/utils/types'
import type { CreateProjectFormDTO } from '@/features/projects/projectCreate.dto'
import type { Project } from '@/lib/schemas/project.schema'

import { TaskFormRenderer } from '@/components/ui/tasks/utils/TaskFormRenderer'
import { useTaskFormState } from '@/components/ui/tasks/utils/useTaskFormState'
import { toCreateProjectInputDTO } from '@/features/projects/projectCreate.dto'
import { createProject } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'

import '@/components/ui/tasks/CreateTaskModal.css'
import './CreateProjectModal.css'

const PROJECT_FIELDS: TaskFormFieldConfig[] = [
  {
    key: 'name',
    type: 'text',
    label: 'Nom du projet',
    required: true,
    placeholder: 'Ex : Refonte site web',
  },
  {
    key: 'description',
    type: 'textarea',
    label: 'Description',
    required: true,
    placeholder: 'Décrivez les objectifs du projet',
  },
]

interface CreateProjectModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (project: Project) => void
}

export function CreateProjectModal({ isOpen, onClose, onCreated }: CreateProjectModalProps) {
  const { values, setFieldValue } = useTaskFormState({ name: '', description: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toastError, toastSuccess } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!isOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) onClose()
    }
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form: CreateProjectFormDTO = {
      name: values.name as string,
      description: values.description as string,
    }

    if (!form.name.trim() || !form.description.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const { project } = await createProject(toCreateProjectInputDTO(form))
      toastSuccess('Projet créé !')
      onCreated(project)
      router.push(`/projects/${project.id}`)
      setFieldValue('name', '')
      setFieldValue('description', '')
      onClose()
    } catch {
      toastError('Impossible de créer le projet')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="create-task-modal" onMouseDown={onClose}>
      <section
        className="create-task-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Créer un projet"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="create-task-modal__header">
          <h3 className="create-task-modal__title">Nouveau projet</h3>
          <button
            type="button"
            className="create-task-modal__close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        <form className="create-task-modal__form" onSubmit={handleSubmit}>
          <TaskFormRenderer
            fields={PROJECT_FIELDS}
            values={values}
            setFieldValue={setFieldValue}
            disabled={isSubmitting}
            fieldClassName="create-task-modal__field"
            labelClassName="create-task-modal__label"
            inputClassName="create-task-modal__input"
          />

          <div className="create-task-modal__actions">
            <button
              type="button"
              className="create-task-modal__btn create-task-modal__btn--secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="create-task-modal__btn create-task-modal__btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Création...' : 'Créer le projet'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
