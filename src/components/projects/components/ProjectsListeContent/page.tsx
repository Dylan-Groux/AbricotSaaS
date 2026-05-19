'use client'
import React from 'react'

import type { ProjectCardDTO } from '@/features/projects/projectCard.dto'

import { useProjectCards } from '@/features/projects/hooks/useProjectCards'
import './page.css'

// ─── Utilitaire ──────────────────────────────────────────────────────────────

/**
 * Calcule les initiales à afficher dans l'avatar.
 * "Dylan Groux" → "DG" | "alice@mail.com" → "AL"
 */
function getInitials(name: string | null, email: string): string {
  if (name) {
    const parts = name.trim().split(' ')
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return parts[0].slice(0, 2).toUpperCase()
  }
  return email.slice(0, 2).toUpperCase()
}

// ─── Composant carte ─────────────────────────────────────────────────────────

function ProjectCard({ card }: { card: ProjectCardDTO }) {
  return (
    <article className="project-card">
      <div className="project-card__header">
        <h3 className="project-card__title">{card.name}</h3>
        <p className="project-card__description">{card.description ?? '—'}</p>
      </div>

      <div className="project-card__progress-section">
        <div className="project-card__progress-header">
          <span className="project-card__progress-label">Progression</span>
          <span className="project-card__progress-value">{card.progressPercent}%</span>
        </div>
        <div className="project-card__progress-bar">
          <div
            className="project-card__progress-fill"
            style={{ width: `${card.progressPercent}%` }}
          />
        </div>
        <p className="project-card__tasks-count">
          {card.doneUserTasks}/{card.totalUserTasks} tâches terminées
        </p>
      </div>

      <div className="project-card__team">
        <p className="project-card__team-label">
          <img
            src="/images/dashboard/projects.png"
            alt="Équipe"
            className="project-card__team-icon"
          />
          Équipe ({card.members.length})
        </p>
        <div className="project-card__avatars">
          {card.members.map((member) =>
            member.isOwner ? (
              <React.Fragment key={member.id}>
                <span
                  className="project-card__avatar project-card__avatar--owner"
                  title={member.name ?? member.email}
                >
                  {getInitials(member.name, member.email)}
                </span>
                <span className="project-card__avatar-owner">Propriétaire</span>
              </React.Fragment>
            ) : (
              <span
                key={member.id}
                className="project-card__avatar"
                title={member.name ?? member.email}
              >
                {getInitials(member.name, member.email)}
              </span>
            ),
          )}
        </div>
      </div>
    </article>
  )
}

// ─── Composant liste ─────────────────────────────────────────────────────────

export function ProjectsListeContent() {
  const { cards, isLoading } = useProjectCards()

  return (
    <section className="projects-grid">
      {isLoading && <p className="projects-grid__loading">Chargement des projets...</p>}
      {cards.map((card) => (
        <ProjectCard key={card.id} card={card} />
      ))}
    </section>
  )
}
