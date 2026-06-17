'use client'

import { useMemo, useState } from 'react'

import type { ProjectDetailDTO } from '@/features/projects/projectDetail.dto'
import type { UserSummary } from '@/lib/schemas/auth.schema'

import { createTaskComment } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'
import { getInitials } from '@/utils/getInitials'
import './CommentsThread.css'

type ThreadComment = ProjectDetailDTO['tasks'][number]['comments'][number]

interface CommentsThreadProps {
  projectId: string
  taskId: string
  comments: ThreadComment[]
  currentUser: Pick<UserSummary, 'id' | 'name' | 'email'> | null
  defaultOpen?: boolean
}

function ToggleChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`comments-thread__toggle-icon ${open ? 'comments-thread__toggle-icon--open' : 'comments-thread__toggle-icon--closed'}`}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  )
}

export function CommentsThread({
  projectId,
  taskId,
  comments,
  currentUser,
  defaultOpen = false,
}: CommentsThreadProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const [createdComments, setCreatedComments] = useState<ThreadComment[]>([])
  const [draft, setDraft] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toastError, toastSuccess } = useToast()

  const items = useMemo(() => {
    const byId = new Map<string, ThreadComment>()

    for (const comment of [...createdComments, ...comments]) {
      byId.set(comment.id, comment)
    }

    return Array.from(byId.values()).sort((left, right) => {
      return right.createdAt.getTime() - left.createdAt.getTime()
    })
  }, [comments, createdComments])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = draft.trim()
    if (!content || !currentUser || isSubmitting) return

    setIsSubmitting(true)

    try {
      const { comment } = await createTaskComment(projectId, taskId, { content })
      setCreatedComments((currentItems) => [
        {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt,
          author: comment.author,
        },
        ...currentItems,
      ])
      setDraft('')
      setIsOpen(true)
      toastSuccess('Commentaire ajouté')
    } catch {
      toastError("Impossible d'envoyer le commentaire")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="comments-thread">
      <button
        type="button"
        className="comments-thread__toggle"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
      >
        <span className="comments-thread__toggle-label">Commentaires ({items.length})</span>
        <ToggleChevron open={isOpen} />
      </button>

      {isOpen && (
        <div className="comments-thread__panel">
          {items.length === 0 ? (
            <p className="comments-thread__empty">Aucun commentaire pour cette tâche.</p>
          ) : (
            <ul className="comments-thread__list">
              {items.map((comment) => (
                <li key={comment.id} className="comments-thread__item">
                  <span className="comments-thread__avatar">
                    {getInitials(comment.author.name, comment.author.email)}
                  </span>

                  <article className="comments-thread__card">
                    <div className="comments-thread__meta">
                      <strong className="comments-thread__author">
                        {comment.author.name ?? comment.author.email}
                      </strong>
                      <time
                        className="comments-thread__date"
                        dateTime={comment.createdAt.toISOString()}
                      >
                        {comment.createdAt.toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                        {', '}
                        {comment.createdAt.toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    </div>
                    <p className="comments-thread__content">{comment.content}</p>
                  </article>
                </li>
              ))}
            </ul>
          )}

          <form className="comments-thread__form" onSubmit={handleSubmit}>
            <span className="comments-thread__avatar">
              {currentUser ? getInitials(currentUser.name, currentUser.email) : '?'}
            </span>

            <div className="comments-thread__form-body">
              <textarea
                className="comments-thread__input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ajouter un commentaire..."
                disabled={!currentUser || isSubmitting}
              />

              <div className="comments-thread__actions">
                <button
                  type="submit"
                  className="comments-thread__submit"
                  disabled={!currentUser || !draft.trim() || isSubmitting}
                >
                  {isSubmitting ? 'Envoi...' : 'Envoyer'}
                </button>
              </div>

              {!currentUser && (
                <p className="comments-thread__hint">Connectez-vous pour publier un commentaire.</p>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
