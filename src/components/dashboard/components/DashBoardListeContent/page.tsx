'use client'
import type { ProjectEmbeddedTask } from '@/lib/schemas/dashboard.schema'
import type { TaskStatus } from '@/lib/schemas/task.schema'
import './page.css'

interface DashboardListeContentProps {
  tasks: ProjectEmbeddedTask[]
  isLoading: boolean
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
  CANCELLED: 'Annulée',
}

const STATUS_CLASSES: Record<TaskStatus, string> = {
  TODO: 'card-status card-status--todo',
  IN_PROGRESS: 'card-status card-status--in-progress',
  DONE: 'card-status card-status--done',
  CANCELLED: 'card-status card-status--cancelled',
}

export function DashboardListeContent({ tasks, isLoading }: DashboardListeContentProps) {
  return (
    <section className="dashboard-list">
      <div className="button-row">
        <button className="type-button">
          <img src="./images/dashboard/listing.png" alt="Icône Liste" />
          <span>Liste</span>
        </button>
        <button className="type-button">
          <img src="./images/dashboard/kanban.png" alt="Icône Kanban" />
          <span>Kanban</span>
        </button>
      </div>
      <div className="listing-cards">
        <div className="listing-header-left">
          <h2>Mes tâches assignées</h2>
          <p>Par ordre de priorité</p>
        </div>
        <div className="listing-header-right">
          <form className="search-form">
            <div className="search-wrapper">
              <input type="text" placeholder="Rechercher une tâche..." />
              <img
                src="./images/dashboard/search.png"
                alt="Loupe de recherche"
                className="search-icon"
              />
            </div>
          </form>
        </div>
        <div className="listing-data">
          {isLoading && <p>Chargement...</p>}
          <ul>
            {tasks.map((task) => (
              <li key={task.id} className="project-card">
                <strong className="card-title">{task.title}</strong>
                <span className="card-description">{task.description ?? '—'}</span>
                <div className="card-meta">
                  <span className="card-meta-unit">
                    <img src="./images/dashboard/projects.png" alt="Icône Projet" />
                    {task.project?.name ?? '—'}
                  </span>
                  <p> | </p>
                  <span className="card-meta-unit">
                    <img src="./images/dashboard/date.png" alt="Icône Calendrier" />
                    {task.createdAt.toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                    })}{' '}
                  </span>
                  <p> | </p>
                  <span className="card-meta-unit">
                    <img src="./images/dashboard/comments.png" alt="Icône Commentaires" />
                    {task.comments.length}
                  </span>
                </div>
                <span className={STATUS_CLASSES[task.status]}>{STATUS_LABELS[task.status]}</span>
                <div className="card-action">
                  <button type="button">Voir</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
