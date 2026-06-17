'use client'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'

import type { ProjectDetailDTO, ProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import type { Project } from '@/lib/schemas/project.schema'

import { EditProjectModal } from '@/components/projects/detail/EditProjectModal'
import { ProjectCalendarView } from '@/components/projects/detail/ProjectCalendarView'
import { CommentsThread } from '@/components/ui/comments/CommentsThread'
import { CreateTaskModal } from '@/components/ui/tasks/CreateTaskModal'
import { TaskActionsMenu } from '@/components/ui/tasks/TaskActionsMenu'
import { ViewToggle } from '@/components/ui/ViewToggle/ViewToggle'
import { useIsProjectOwner } from '@/features/projects/hooks/useIsProjectOwner'
import { useProjectDetail } from '@/features/projects/hooks/useProjectDetail'
import { toProjectDetailTaskDTO } from '@/features/projects/projectDetail.dto'
import { addProjectMember } from '@/features/services/projectService'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/store/AuthContext'
import { getInitials } from '@/utils/getInitials'
import './page.css'

// ─── Types ────────────────────────────────────────────────────────────────────

type DetailTask = ProjectDetailDTO['tasks'][number]

const STATUS_LABELS: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
}

// ─── Icônes inline ────────────────────────────────────────────────────────────

function IconCalendar() {
  return <Image src="/images/dashboard/date.png" alt="" width={14} height={14} aria-hidden="true" />
}

function IconSearch() {
  return (
    <svg
      className="pd__search-icon"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

// ─── TaskCard ─────────────────────────────────────────────────────────────────

function TaskCard({
  projectId,
  task,
  members,
  currentUser,
  onTaskUpdated,
  onTaskDeleted,
}: {
  projectId: string
  task: DetailTask
  members: ProjectDetailDTO['members']
  currentUser: { id: string; name: string | null; email: string } | null
  onTaskUpdated: (task: ProjectDetailTaskDTO) => void
  onTaskDeleted: (taskId: string) => void
}) {
  return (
    <div className="pd-task">
      <div className="pd-task__content">
        <div className="pd-task__header">
          <strong className="pd-task__title">{task.title}</strong>
          <span
            className={`pd-task__status-badge pd-task__status-badge--${task.status.toLowerCase().replace('_', '-')}`}
          >
            {STATUS_LABELS[task.status]}
          </span>
        </div>

        {task.description && <p className="pd-task__desc">{task.description}</p>}

        {task.dueDate && (
          <div className="pd-task__due">
            <IconCalendar />
            Échéance&nbsp;:{' '}
            {task.dueDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
          </div>
        )}

        {task.assignees.length > 0 && (
          <div className="pd-task__assignees">
            <span className="pd-task__assignees-label">Assigné à&nbsp;:</span>
            {task.assignees.map((a) => (
              <span key={a.id} className="pd-task__assignee-chip">
                <span className="pd-task__avatar">{getInitials(a.name, a.email)}</span>
                <span className="pd-task__assignee-name">{a.name ?? a.email}</span>
              </span>
            ))}
          </div>
        )}

        <CommentsThread
          projectId={projectId}
          taskId={task.id}
          comments={task.comments}
          currentUser={currentUser}
        />
      </div>

      <TaskActionsMenu
        projectId={projectId}
        task={task}
        members={members}
        onTaskUpdated={onTaskUpdated}
        onTaskDeleted={onTaskDeleted}
      />
    </div>
  )
}

// ─── Composant principal ──────────────────────────────────────────────────────

interface ProjectDetailContentProps {
  projectId: string
}

export function ProjectDetailContent({ projectId }: ProjectDetailContentProps) {
  const { detail, isLoading } = useProjectDetail(projectId)
  const { user } = useAuth()
  const { toastSuccess, toastError } = useToast()
  const [activeView, setActiveView] = useState<'liste' | 'calendrier'>('liste')
  const [statusFilter, setStatusFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [updatedProjectMeta, setUpdatedProjectMeta] = useState<{
    name: string
    description: string | null
  } | null>(null)
  const [createdTasks, setCreatedTasks] = useState<Record<string, ProjectDetailTaskDTO>>({})
  const [updatedTasks, setUpdatedTasks] = useState<Record<string, ProjectDetailTaskDTO>>({})
  const [deletedTaskIds, setDeletedTaskIds] = useState<string[]>([])
  const [addedMembers, setAddedMembers] = useState<
    { id: string; name: string | null; email: string; role: string; isOwner: boolean }[]
  >([])
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('CONTRIBUTOR')
  const [isInviting, setIsInviting] = useState(false)

  const taskMap = new Map<string, DetailTask>()
  detail?.tasks.forEach((task) => taskMap.set(task.id, task))
  Object.values(createdTasks).forEach((task) => taskMap.set(task.id, task))
  Object.values(updatedTasks).forEach((task) => taskMap.set(task.id, task))
  deletedTaskIds.forEach((taskId) => taskMap.delete(taskId))
  const tasks = Array.from(taskMap.values())
  const isProjectOwner = useIsProjectOwner(detail?.owner.id)

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  if (isLoading) {
    return <p className="pd__loading">Chargement du projet…</p>
  }

  if (!detail) {
    return <p className="pd__error">Projet introuvable.</p>
  }

  const displayProject = updatedProjectMeta ?? {
    name: detail.name,
    description: detail.description,
  }
  const members = [...detail.members, ...addedMembers]

  function handleProjectUpdated(project: Project) {
    setUpdatedProjectMeta({
      name: project.name,
      description: project.description,
    })
  }

  function handleTaskUpdated(task: ProjectDetailTaskDTO) {
    setUpdatedTasks((currentTasks) => ({ ...currentTasks, [task.id]: task }))
  }

  function handleTaskDeleted(taskId: string) {
    setDeletedTaskIds((currentIds) =>
      currentIds.includes(taskId) ? currentIds : [...currentIds, taskId],
    )
    setUpdatedTasks((currentTasks) => {
      const nextTasks = { ...currentTasks }
      delete nextTasks[taskId]
      return nextTasks
    })
  }

  function handleTaskCreated(createdTask: DetailTask) {
    setCreatedTasks((currentTasks) => ({ ...currentTasks, [createdTask.id]: createdTask }))
    setUpdatedTasks((currentTasks) => {
      const nextTasks = { ...currentTasks }
      delete nextTasks[createdTask.id]
      return nextTasks
    })
    setDeletedTaskIds((currentIds) => currentIds.filter((id) => id !== createdTask.id))
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault()

    if (!inviteEmail.trim()) {
      toastError('Veuillez entrer un email')
      return
    }

    setIsInviting(true)
    try {
      const result = await addProjectMember(projectId, {
        email: inviteEmail,
        role: inviteRole,
      })

      // Transforme le ProjectMember en structure ProjectDetailDTO.members
      const transformedMember = {
        id: result.member.user.id,
        name: result.member.user.name,
        email: result.member.user.email,
        role: result.member.role,
        isOwner: false,
      }

      // Optimistic update : ajouter le membre immédiatement
      setAddedMembers((current) => [...current, transformedMember])
      setInviteEmail('')
      setInviteRole('CONTRIBUTOR')
      toastSuccess(`Invitation envoyée à ${inviteEmail}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (message.includes('403'))
        toastError("Vous n'\u00eates pas le propri\u00e9taire de ce projet")
      else if (message.includes('404')) toastError('Aucun utilisateur trouv\u00e9 avec cet email')
      else if (message.includes('409'))
        toastError('Cet utilisateur est d\u00e9j\u00e0 membre du projet')
      else if (message.includes('422')) toastError('Adresse email invalide')
      else toastError("Erreur lors de l'invitation du membre")
    } finally {
      setIsInviting(false)
    }
  }

  return (
    <div className="pd">
      {/* ── Retour ─────────────────────────────────────────────────────────── */}
      <Link href="/projects" className="pd__back" aria-label="Retour aux projets">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
      </Link>
      <div className="pd__main">
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="pd__header-card">
          <div className="pd__header-left">
            <div className="pd__title-row">
              <h1 className="pd__title">{displayProject.name}</h1>
              {isProjectOwner && (
                <button
                  type="button"
                  className="pd__modifier-btn"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  Modifier
                </button>
              )}
            </div>
            {displayProject.description && (
              <p className="pd__description">{displayProject.description}</p>
            )}
          </div>

          <div className="pd__header-actions">
            <button
              type="button"
              className="pd__btn pd__btn--outline"
              onClick={() => setIsCreateModalOpen(true)}
            >
              Créer une tâche
            </button>
            <button type="button" className="pd__btn pd__btn--primary">
              <span aria-hidden="true">+</span>&nbsp;IA
            </button>
          </div>
        </div>

        {/* ── Contributors ───────────────────────────────────────────────────── */}
        <div className="pd__contributors">
          <span className="pd__contributors-label">
            <strong>Contributeurs&nbsp;</strong>
            {members.length} personne{members.length > 1 ? 's' : ''}
          </span>

          <div className="pd__contributors-list">
            {members.map((m) => (
              <div key={m.id} className="pd__contributor-chip">
                <span
                  className={`pd__contributor-avatar${m.isOwner ? ' pd__contributor-avatar--owner' : ''}`}
                >
                  {getInitials(m.name, m.email)}
                </span>
                <span
                  className={`pd__contributor-role${m.isOwner ? ' pd__contributor-role--owner' : ''}`}
                >
                  {m.isOwner ? 'Propriétaire' : (m.name ?? m.email)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Invite Member Form ───────────────────────────────────────────── */}
        <form onSubmit={handleAddMember} className="pd__invite-form">
          <div className="pd__invite-form-group">
            <label htmlFor="invite-email" className="pd__invite-label">
              Inviter un membre par email
            </label>
            <div className="pd__invite-inputs">
              <input
                id="invite-email"
                type="email"
                className="pd__invite-input"
                placeholder="email@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                disabled={isInviting}
                required
              />
              <select
                className="pd__invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                disabled={isInviting}
              >
                <option value="CONTRIBUTOR">Contributeur</option>
              </select>
              <button type="submit" className="pd__invite-btn" disabled={isInviting}>
                {isInviting ? 'Invitation...' : 'Inviter'}
              </button>
            </div>
          </div>
        </form>

        {/* ── Tasks ──────────────────────────────────────────────────────────── */}
        <div className="pd__tasks-card">
          <div className="pd__tasks-header">
            <div className="pd__tasks-title-group">
              <h2 className="pd__tasks-title">Tâches</h2>
              <span className="pd__tasks-subtitle">Par ordre de priorité</span>
            </div>

            <div className="pd__tasks-controls">
              {/* Toggle liste / calendrier */}
              <ViewToggle
                size="lg"
                options={[
                  { value: 'liste', label: 'Liste', iconSrc: '/images/dashboard/listing.png' },
                  {
                    value: 'calendrier',
                    label: 'Calendrier',
                    iconSrc: '/images/dashboard/kanban.png',
                  },
                ]}
                value={activeView}
                onChange={setActiveView}
              />

              {/* Filtre statut */}
              <select
                className="pd__status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filtrer par statut"
              >
                <option value="">Statut</option>
                <option value="TODO">À faire</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="DONE">Terminée</option>
              </select>

              {/* Recherche */}
              <div className="pd__search">
                <input
                  type="text"
                  className="pd__search-input"
                  placeholder="Rechercher une tâche"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Rechercher une tâche"
                />
                <IconSearch />
              </div>
            </div>
          </div>

          {activeView === 'liste' ? (
            <div className="pd__tasks-list">
              {filteredTasks.length === 0 && (
                <p className="pd__tasks-empty">Aucune tâche ne correspond à votre recherche.</p>
              )}
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  projectId={projectId}
                  task={task}
                  members={members}
                  currentUser={user}
                  onTaskUpdated={handleTaskUpdated}
                  onTaskDeleted={handleTaskDeleted}
                />
              ))}
            </div>
          ) : (
            <ProjectCalendarView tasks={filteredTasks} />
          )}
        </div>
      </div>{' '}
      {/* fin pd__main */}
      <CreateTaskModal
        projectId={projectId}
        isOpen={isCreateModalOpen}
        members={members}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={(task) => handleTaskCreated(toProjectDetailTaskDTO(task))}
      />
      {isProjectOwner && isEditModalOpen && (
        <EditProjectModal
          projectId={projectId}
          initialName={displayProject.name}
          initialDescription={displayProject.description}
          onClose={() => setIsEditModalOpen(false)}
          onUpdated={handleProjectUpdated}
        />
      )}
    </div>
  )
}
