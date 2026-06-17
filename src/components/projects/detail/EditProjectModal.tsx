'use client'

import { useEffect, useState } from 'react'

import type { Project } from '@/lib/schemas/project.schema'

import { useUpdateProject } from '@/features/projects/hooks/useUpdateProject'
import './EditProjectModal.css'

interface EditProjectModalProps {
  projectId: string
  initialName: string
  initialDescription: string | null
  onClose: () => void
  onUpdated: (project: Project) => void
}

export function EditProjectModal({
  projectId,
  initialName,
  initialDescription,
  onClose,
  onUpdated,
}: EditProjectModalProps) {
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState(initialDescription ?? '')
  const { handleUpdateProject, isSubmitting } = useUpdateProject(projectId)

  useEffect(() => {
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [])

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) onClose()
    }
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('keydown', onEscape)
    }
  }, [isSubmitting, onClose])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const updatedProject = await handleUpdateProject({ name, description })
    if (!updatedProject) return

    onUpdated(updatedProject)
    onClose()
  }

  return (
    <div className="edit-project-modal" onMouseDown={onClose}>
      <section
        className="edit-project-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Modifier le projet"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="edit-project-modal__header">
          <h3 className="edit-project-modal__title">Modifier le projet</h3>
          <button
            type="button"
            className="edit-project-modal__close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        <form className="edit-project-modal__form" onSubmit={handleSubmit}>
          <div className="edit-project-modal__field">
            <label htmlFor="project-name" className="edit-project-modal__label">
              Nom
            </label>
            <input
              id="project-name"
              type="text"
              className="edit-project-modal__input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="edit-project-modal__field">
            <label htmlFor="project-description" className="edit-project-modal__label">
              Description
            </label>
            <textarea
              id="project-description"
              className="edit-project-modal__textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isSubmitting}
              rows={5}
            />
          </div>

          <div className="edit-project-modal__actions">
            <button
              type="button"
              className="edit-project-modal__btn edit-project-modal__btn--secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="edit-project-modal__btn edit-project-modal__btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
