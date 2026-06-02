'use client'

import { useEffect, useState } from 'react'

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
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<Task['status']>('TODO')
  const [priority, setPriority] = useState<Task['priority']>('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [assigneeIds, setAssigneeIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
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

    const trimmedTitle = title.trim()
    if (!trimmedTitle || isSubmitting) return

    setIsSubmitting(true)
    try {
      const payload = toCreateTaskInputDTO({
        title: trimmedTitle,
        description,
        status,
        priority,
        dueDate,
        assigneeIds,
      } satisfies CreateTaskFormDTO)

      const { task } = await createTask(projectId, payload)
      onCreated(task)
      toastSuccess('Tâche créée')
      setTitle('')
      setDescription('')
      setStatus('TODO')
      setPriority('MEDIUM')
      setDueDate('')
      setAssigneeIds([])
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
          <div>
            <h3 className="create-task-modal__title">Créer une tâche</h3>
            <p className="create-task-modal__subtitle">
              Renseignez les champs requis puis validez la création.
            </p>
          </div>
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
          <div className="create-task-modal__field">
            <label className="create-task-modal__label" htmlFor="create-task-title">
              Nom de la tâche
            </label>
            <input
              id="create-task-title"
              className="create-task-modal__input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex: Implémenter le refresh token"
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="create-task-modal__field">
            <label className="create-task-modal__label" htmlFor="create-task-description">
              Description
            </label>
            <textarea
              id="create-task-description"
              className="create-task-modal__textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Décrivez la tâche"
              disabled={isSubmitting}
            />
          </div>

          <div className="create-task-modal__grid">
            <div className="create-task-modal__field">
              <label className="create-task-modal__label" htmlFor="create-task-status">
                Statut
              </label>
              <select
                id="create-task-status"
                className="create-task-modal__select"
                value={status}
                onChange={(event) => setStatus(event.target.value as Task['status'])}
                disabled={isSubmitting}
              >
                <option value="TODO">À faire</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="DONE">Terminée</option>
              </select>
            </div>

            <div className="create-task-modal__field">
              <label className="create-task-modal__label" htmlFor="create-task-priority">
                Priorité
              </label>
              <select
                id="create-task-priority"
                className="create-task-modal__select"
                value={priority}
                onChange={(event) => setPriority(event.target.value as Task['priority'])}
                disabled={isSubmitting}
              >
                <option value="LOW">Basse</option>
                <option value="MEDIUM">Moyenne</option>
                <option value="HIGH">Haute</option>
                <option value="URGENT">Urgente</option>
              </select>
            </div>

            <div className="create-task-modal__field">
              <label className="create-task-modal__label" htmlFor="create-task-due-date">
                Échéance
              </label>
              <input
                id="create-task-due-date"
                type="date"
                className="create-task-modal__input"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="create-task-modal__field">
            <p className="create-task-modal__label">Assignés</p>
            <div className="create-task-modal__members">
              {members.map((member) => {
                const isChecked = assigneeIds.includes(member.id)

                return (
                  <button
                    key={member.id}
                    type="button"
                    className={`create-task-modal__member${isChecked ? ' create-task-modal__member--active' : ''}`}
                    onClick={() => toggleAssignee(member.id)}
                    disabled={isSubmitting}
                    aria-pressed={isChecked}
                  >
                    <span className="create-task-modal__member-name">
                      {member.name ?? member.email}
                    </span>
                    <span className="create-task-modal__member-role">
                      {member.isOwner ? 'Propriétaire' : 'Membre'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="create-task-modal__actions">
            <button
              type="button"
              className="create-task-modal__btn create-task-modal__btn--ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="create-task-modal__btn create-task-modal__btn--primary"
              disabled={!title.trim() || isSubmitting}
            >
              {isSubmitting ? 'Création...' : 'Créer'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
