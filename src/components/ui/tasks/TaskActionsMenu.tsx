'use client'

import { useEffect, useRef, useState } from 'react'

import { getEditTasksFields } from './utils/TaskFormConfig'
import { TaskFormRenderer } from './utils/TaskFormRenderer'
import { useTaskFormState } from './utils/useTaskFormState'

import type { ProjectDetailDTO, ProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import type { UpdateTaskFormDTO } from '@/features/projects/taskUpdate.dto'

import { toProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import { toUpdateTaskInputDTO } from '@/features/projects/taskUpdate.dto'
import { deleteTask, updateTask } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'
import './CreateTaskModal.css'
import './TaskActionsMenu.css'

type DetailTask = ProjectDetailDTO['tasks'][number]

interface TaskActionsMenuProps {
  projectId: string
  task: DetailTask
  members: ProjectDetailDTO['members']
  onTaskUpdated: (task: ProjectDetailTaskDTO) => void
  onTaskDeleted: (taskId: string) => void
}

function TrashIcon() {
  return (
    <svg
      className="task-actions__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg
      className="task-actions__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
    </svg>
  )
}

export function TaskActionsMenu({
  projectId,
  task,
  members,
  onTaskUpdated,
  onTaskDeleted,
}: TaskActionsMenuProps) {
  const panelId = `task-actions-panel-${task.id}`
  const titleId = `task-actions-title-${task.id}`
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const { toastError, toastSuccess } = useToast()

  const memberOptions = members.map((m) => ({ id: m.id, label: m.name ?? m.email }))

  function buildInitialValues() {
    return {
      title: task.title,
      description: task.description ?? '',
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : '',
      assigneeIds: task.assignees.map((a) => a.id),
    }
  }

  const { values, setFieldValue } = useTaskFormState(buildInitialValues())

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
        setIsEditing(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setIsEditing(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  async function handleDelete() {
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      await deleteTask(projectId, task.id)
      onTaskDeleted(task.id)
      setIsOpen(false)
      toastSuccess('Tâche supprimée')
    } catch {
      toastError('Impossible de supprimer la tâche')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = (values.title as string).trim()
    const trimmedDescription = (values.description as string).trim()

    if (!trimmedTitle || isSubmitting) return

    setIsSubmitting(true)
    try {
      const payload = toUpdateTaskInputDTO({
        title: trimmedTitle,
        description: trimmedDescription,
        status: values.status as UpdateTaskFormDTO['status'],
        priority: task.priority,
        dueDate: values.dueDate as string,
        assigneeIds: values.assigneeIds as string[],
      } satisfies UpdateTaskFormDTO)

      const { task: updatedTask } = await updateTask(projectId, task.id, payload)

      onTaskUpdated(toProjectDetailTaskDTO(updatedTask))
      setIsEditing(false)
      setIsOpen(false)
      toastSuccess('Tâche mise à jour')
    } catch {
      toastError('Impossible de modifier la tâche')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleCancel() {
    const initial = buildInitialValues()
    setFieldValue('title', initial.title)
    setFieldValue('description', initial.description)
    setFieldValue('status', initial.status)
    setFieldValue('dueDate', initial.dueDate)
    setFieldValue('assigneeIds', initial.assigneeIds)
    setIsEditing(false)
  }

  function handleEditStart() {
    const initial = buildInitialValues()
    setFieldValue('title', initial.title)
    setFieldValue('description', initial.description)
    setFieldValue('status', initial.status)
    setFieldValue('dueDate', initial.dueDate)
    setFieldValue('assigneeIds', initial.assigneeIds)
    setIsEditing(true)
  }

  return (
    <div className="task-actions" ref={rootRef}>
      <button
        type="button"
        className="task-actions__trigger"
        aria-label="Options de la tâche"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((value) => !value)}
        disabled={isSubmitting}
      >
        ⋯
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="task-actions__panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
        >
          {!isEditing ? (
            <div className="task-actions__view">
              <div className="task-actions__preview">
                <h3 id={titleId} className="task-actions__title">
                  {task.title}
                </h3>
                <p className="task-actions__description">
                  {task.description?.trim() || 'Aucune description pour cette tâche.'}
                </p>
              </div>

              <div className="task-actions__actions">
                <button
                  type="button"
                  className="task-actions__action-btn task-actions__action-btn--danger"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                >
                  <TrashIcon />
                  Supprimer
                </button>
                <button
                  type="button"
                  className="task-actions__action-btn"
                  onClick={handleEditStart}
                  disabled={isSubmitting}
                >
                  <PencilIcon />
                  Modifier
                </button>
              </div>
            </div>
          ) : (
            <form className="task-actions__form" onSubmit={handleSave}>
              <TaskFormRenderer
                fields={getEditTasksFields(memberOptions)}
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

              <div className="task-actions__footer">
                <button
                  type="button"
                  className="task-actions__secondary"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="task-actions__primary"
                  disabled={!(values.title as string).trim() || isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
