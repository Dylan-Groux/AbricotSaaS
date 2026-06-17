'use client'

import { useEffect, useState } from 'react'

import { getCreateTaskFields } from './utils/TaskFormConfig'
import { TaskFormRenderer } from './utils/TaskFormRenderer'
import { useTaskFormState } from './utils/useTaskFormState'

import type { ProjectDetailDTO } from '@/features/projects/projectDetail.dto'
import type { CreateTaskFormDTO } from '@/features/projects/taskCreate.dto'
import type { Task } from '@/lib/schemas/task.schema'

import { toCreateTaskInputDTO } from '@/features/projects/taskCreate.dto'
import { createTask } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'
import './CreateTaskModal.css'

interface CreateTaskModalProps {
  projectId: string
  isOpen: boolean
  members: ProjectDetailDTO['members']
  onClose: () => void
  onCreated: (task: Task) => void
}

export function CreateTaskModal({
  projectId,
  isOpen,
  members,
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const { values, setFieldValue } = useTaskFormState({
    title: '',
    description: '',
    dueDate: '',
    assigneeIds: [],
    status: 'TODO',
  })

  const memberOptions = members.map((m) => ({ id: m.id, label: m.name ?? m.email }))

  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toastError, toastSuccess } = useToast()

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
    return () => {
      document.removeEventListener('keydown', onEscape)
    }
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedTitle = (values.title as string).trim()
    const trimmedDescription = (values.description as string).trim()
    const dueDate = values.dueDate as string
    const assigneeIds = values.assigneeIds as string[]
    const status = values.status as CreateTaskFormDTO['status']

    if (!trimmedTitle || !trimmedDescription || !dueDate || isSubmitting) return

    setIsSubmitting(true)
    try {
      const payload = toCreateTaskInputDTO({
        title: trimmedTitle,
        description: trimmedDescription,
        status,
        priority: 'MEDIUM',
        dueDate,
        assigneeIds,
      } satisfies CreateTaskFormDTO)

      const { task } = await createTask(projectId, payload)
      onCreated(task)
      toastSuccess('Tâche créée')

      setFieldValue('title', '')
      setFieldValue('description', '')
      setFieldValue('dueDate', '')
      setFieldValue('assigneeIds', [])
      setFieldValue('status', 'TODO')
      onClose()
    } catch {
      toastError('Impossible de créer la tâche')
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
        aria-label="Créer une tâche"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="create-task-modal__header">
          <h3 className="create-task-modal__title">Créer une tâche</h3>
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
            fields={getCreateTaskFields(memberOptions)}
            values={values}
            setFieldValue={setFieldValue}
            disabled={isSubmitting}
            fieldClassName="create-task-modal__field"
            labelClassName="create-task-modal__label"
            inputClassName="create-task-modal__input"
            statusListClassName="create-task-modal__status-list"
            statusItemClassName="create-task-modal__status"
            statusSelectedClassName="create-task-modal__status--selected"
            assigneeTriggerClassName="create-task-modal__assignee-trigger"
            assigneeMenuClassName="create-task-modal__assignee-menu"
            assigneeOptionClassName="create-task-modal__assignee-option"
            assigneeOptionActiveClassName="create-task-modal__assignee-option--active"
          />

          <div className="create-task-modal__actions">
            <button
              type="button"
              className="create-task-modal__btn create-task-modal__btn--primary"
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
              {isSubmitting ? 'Création...' : 'Créer'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
