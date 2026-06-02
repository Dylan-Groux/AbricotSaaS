'use client'

import { useEffect, useRef, useState } from 'react'

import type { ProjectDetailDTO, ProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import type { UpdateTaskFormDTO } from '@/features/projects/taskUpdate.dto'

import { toProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import { toUpdateTaskInputDTO } from '@/features/projects/taskUpdate.dto'
import { deleteTask, updateTask } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'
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
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [status, setStatus] = useState(task.status)
  const [dueDate, setDueDate] = useState(
    task.dueDate ? task.dueDate.toISOString().slice(0, 10) : '',
  )
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    task.assignees.map((assignee) => assignee.id),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const { toastError, toastSuccess } = useToast()

  function toggleAssignee(memberId: string) {
    setAssigneeIds((currentIds) =>
      currentIds.includes(memberId)
        ? currentIds.filter((currentId) => currentId !== memberId)
        : [...currentIds, memberId],
    )
  }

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
    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    if (!trimmedTitle || isSubmitting) return

    setIsSubmitting(true)
    try {
      const payload = toUpdateTaskInputDTO({
        title: trimmedTitle,
        description: trimmedDescription,
        status,
        priority: task.priority,
        dueDate,
        assigneeIds,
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
    setTitle(task.title)
    setDescription(task.description ?? '')
    setStatus(task.status)
    setDueDate(task.dueDate ? task.dueDate.toISOString().slice(0, 10) : '')
    setAssigneeIds(task.assignees.map((assignee) => assignee.id))
    setIsEditing(false)
  }

  function handleEditStart() {
    setTitle(task.title)
    setDescription(task.description ?? '')
    setStatus(task.status)
    setDueDate(task.dueDate ? task.dueDate.toISOString().slice(0, 10) : '')
    setAssigneeIds(task.assignees.map((assignee) => assignee.id))
    setIsEditing(true)
  }

  return (
    <div className="task-actions" ref={rootRef}>
      <button
        type="button"
        className="task-actions__trigger"
        aria-label="Options de la tâche"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        disabled={isSubmitting}
      >
        ⋯
      </button>

      {isOpen && (
        <div className="task-actions__panel" role="dialog" aria-modal="false">
          {!isEditing ? (
            <div className="task-actions__view">
              <div className="task-actions__preview">
                <h3 className="task-actions__title">{task.title}</h3>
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
              <div className="task-actions__field">
                <label className="task-actions__label" htmlFor={`task-title-${task.id}`}>
                  Nom de la tâche
                </label>
                <input
                  id={`task-title-${task.id}`}
                  className="task-actions__input"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="task-actions__field">
                <label className="task-actions__label" htmlFor={`task-description-${task.id}`}>
                  Description
                </label>
                <textarea
                  id={`task-description-${task.id}`}
                  className="task-actions__textarea"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Description de la tâche"
                  disabled={isSubmitting}
                />
              </div>

              <div className="task-actions__grid">
                <div className="task-actions__field">
                  <label className="task-actions__label" htmlFor={`task-status-${task.id}`}>
                    Statut
                  </label>
                  <select
                    id={`task-status-${task.id}`}
                    className="task-actions__input"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as DetailTask['status'])}
                    disabled={isSubmitting}
                  >
                    <option value="TODO">À faire</option>
                    <option value="IN_PROGRESS">En cours</option>
                    <option value="DONE">Terminée</option>
                  </select>
                </div>

                <div className="task-actions__field">
                  <label className="task-actions__label" htmlFor={`task-due-date-${task.id}`}>
                    Échéance
                  </label>
                  <input
                    id={`task-due-date-${task.id}`}
                    type="date"
                    className="task-actions__input"
                    value={dueDate}
                    onChange={(event) => setDueDate(event.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="task-actions__field">
                <p className="task-actions__label">Assignés</p>
                <div className="task-actions__members">
                  {members.map((member) => {
                    const isSelected = assigneeIds.includes(member.id)

                    return (
                      <button
                        key={member.id}
                        type="button"
                        className={`task-actions__member${isSelected ? ' task-actions__member--active' : ''}`}
                        onClick={() => toggleAssignee(member.id)}
                        disabled={isSubmitting}
                        aria-pressed={isSelected}
                      >
                        <span className="task-actions__member-name">
                          {member.name ?? member.email}
                        </span>
                        <span className="task-actions__member-role">
                          {member.isOwner ? 'Propriétaire' : 'Membre'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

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
                  disabled={!title.trim() || isSubmitting}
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
