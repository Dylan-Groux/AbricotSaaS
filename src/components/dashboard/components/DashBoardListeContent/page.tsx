'use client'
import Link from 'next/link'
import { useCallback, useMemo, useState } from 'react'

import type { ProjectEmbeddedTask } from '@/lib/schemas/dashboard.schema'
import type { TaskStatus } from '@/lib/schemas/task.schema'

import { ViewToggle } from '@/components/ui/ViewToggle/ViewToggle'
import './page.css'

interface DashboardListeContentProps {
  tasks: ProjectEmbeddedTask[]
  isLoading: boolean
}

type ViewMode = 'list' | 'kanban'

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
}

const STATUS_CLASSES: Record<TaskStatus, string> = {
  TODO: 'dashboard-card-status dashboard-card-status--todo',
  IN_PROGRESS: 'dashboard-card-status dashboard-card-status--in-progress',
  DONE: 'dashboard-card-status dashboard-card-status--done',
}

const KANBAN_COLUMNS: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

export function DashboardListeContent({ tasks, isLoading }: DashboardListeContentProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    // Lazy initializer : lit localStorage une seule fois, au montage.
    // Retourne 'list' si rien n'est sauvegardé (première visite ou localStorage vidé).
    return (localStorage.getItem('dashboardViewMode') as ViewMode) ?? 'list'
  })
  const [searchQuery, setSearchQuery] = useState('')

  const handleViewChange = useCallback((mode: ViewMode) => {
    localStorage.setItem('dashboardViewMode', mode)
    setViewMode(mode)
  }, [])

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return tasks

    return tasks.filter((task) => {
      const title = task.title.toLowerCase()
      const description = (task.description ?? '').toLowerCase()
      return title.includes(query) || description.includes(query)
    })
  }, [tasks, searchQuery])

  const tasksByStatus = useMemo(
    () =>
      filteredTasks.reduce<Record<TaskStatus, ProjectEmbeddedTask[]>>(
        (acc, task) => {
          acc[task.status].push(task)
          return acc
        },
        { TODO: [], IN_PROGRESS: [], DONE: [] },
      ),
    [filteredTasks],
  )

  return (
    <section className="dashboard-list">
      {/* Boutons de changement de vue */}
      <div className="button-row">
        <ViewToggle
          size="lg"
          options={[
            {
              value: 'list',
              label: 'Liste',
              iconSrc: '/images/dashboard/listing.png',
              iconAlt: 'Icône Liste',
            },
            {
              value: 'kanban',
              label: 'Kanban',
              iconSrc: '/images/dashboard/kanban.png',
              iconAlt: 'Icône Kanban',
            },
          ]}
          value={viewMode}
          onChange={handleViewChange}
        />
      </div>

      {/* Vue liste */}
      {viewMode === 'list' && (
        <div className="listing-cards">
          <div className="listing-header-left">
            <h2>Mes tâches assignées</h2>
            <p>Par ordre de priorité</p>
          </div>
          <div className="listing-header-right">
            <form
              className="search-form"
              role="search"
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="search-wrapper">
                <input
                  id="dashboard-task-search"
                  name="task-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Rechercher une tâche..."
                  aria-label="Rechercher une tâche"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
                <img
                  src="./images/dashboard/search.png"
                  alt=""
                  aria-hidden="true"
                  className="search-icon"
                />
              </div>
            </form>
          </div>

          <div className="listing-data">
            {isLoading && <p>Chargement...</p>}
            <ul>
              {filteredTasks.map((task) => (
                <li key={task.id} className="dashboard-card">
                  <strong className="dashboard-card-title">{task.title}</strong>
                  <span className="dashboard-card-description">{task.description ?? '—'}</span>
                  <div className="dashboard-card-meta">
                    <span className="dashboard-card-meta-unit">
                      <img src="./images/dashboard/projects.png" alt="" aria-hidden="true" />
                      {task.project?.name ?? '—'}
                    </span>
                    <p> | </p>
                    <span className="dashboard-card-meta-unit">
                      <img src="./images/dashboard/date.png" alt="" aria-hidden="true" />
                      {task.createdAt.toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                      })}{' '}
                    </span>
                    <p> | </p>
                    <span className="dashboard-card-meta-unit">
                      <img src="./images/dashboard/comments.png" alt="" aria-hidden="true" />
                      {task.comments.length}
                    </span>
                  </div>
                  <span className={STATUS_CLASSES[task.status]}>{STATUS_LABELS[task.status]}</span>
                  <div className="dashboard-card-action">
                    <Link href={`/projects/${task.projectId}`} className="dashboard-card-voir">
                      Voir
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            {!isLoading && filteredTasks.length === 0 && <p>Aucune tâche trouvée.</p>}
          </div>
        </div>
      )}

      {/* Vue Kanban */}
      {viewMode === 'kanban' && (
        <div className="listing-cards-kanban">
          {isLoading && <p>Chargement...</p>}
          {KANBAN_COLUMNS.map((status) => (
            <div key={status} className="kanban-column">
              <h3
                className={`kanban-column-header kanban-column-header--${status.toLowerCase().replace('_', '-')}`}
              >
                {STATUS_LABELS[status]}
                <span className="kanban-column-count">{tasksByStatus[status].length}</span>
              </h3>
              <ul className="kanban-column-list">
                {tasksByStatus[status].map((task) => (
                  <li key={task.id} className="dashboard-card-kanban">
                    <strong className="dashboard-card-title-kanban">{task.title}</strong>
                    <span
                      className={`dashboard-card-status-kanban dashboard-card-status-kanban--${task.status.toLowerCase().replace('_', '-')}`}
                    >
                      {STATUS_LABELS[task.status]}
                    </span>
                    <span className="dashboard-card-description-kanban">
                      {task.description ?? '—'}
                    </span>
                    <div className="dashboard-card-meta-kanban">
                      <span className="dashboard-card-meta-unit-kanban">
                        <img src="./images/dashboard/projects.png" alt="" aria-hidden="true" />
                        {task.project?.name ?? '—'}
                      </span>
                      <p> | </p>
                      <span className="dashboard-card-meta-unit-kanban">
                        <img src="./images/dashboard/date.png" alt="" aria-hidden="true" />
                        {task.createdAt.toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                        })}
                      </span>
                      <p> | </p>
                      <span className="dashboard-card-meta-unit-kanban">
                        <img src="./images/dashboard/comments.png" alt="" aria-hidden="true" />
                        {task.comments.length}
                      </span>
                    </div>
                    <div className="dashboard-card-action-kanban">
                      <Link href={`/projects/${task.projectId}`} className="dashboard-card-voir">
                        Voir
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
