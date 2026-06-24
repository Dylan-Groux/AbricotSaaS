'use client'
import Link from 'next/link'
import React from 'react'

import type { ProjectCardDTO } from '@/features/projects/projectCard.dto'

import { getInitials } from '@/utils/getInitials'
import './page.css'

// ─── Composant carte ─────────────────────────────────────────────────────────

function ProjectCard({ card }: { card: ProjectCardDTO }) {
  return (
    <Link href={`/projects/${card.id}`} className="project-card-link">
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
          <progress
            className="project-card__progress-bar"
            value={card.progressPercent}
            max={100}
            aria-label={`Progression du projet: ${card.progressPercent}%`}
          />
          <p className="project-card__tasks-count">
            {card.totalUserTasks === 0
              ? 'Aucune tâche assignée'
              : `${card.doneUserTasks}/${card.totalUserTasks} tâches terminées`}
          </p>
        </div>

        <div className="project-card__team">
          <p className="project-card__team-label">
            <img
              src="/images/dashboard/projects.png"
              alt=""
              aria-hidden="true"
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
                    aria-label={`Propriétaire: ${member.name ?? member.email}`}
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
                  aria-label={member.name ?? member.email}
                >
                  {getInitials(member.name, member.email)}
                </span>
              ),
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}

// ─── Composant liste ─────────────────────────────────────────────────────────

interface ProjectsListeContentProps {
  // cards et isLoading viennent du parent (ProjectsContent) qui possède le hook.
  // Ce composant ne fait QU'afficher — il ne gère pas de fetch lui-même.
  cards: ProjectCardDTO[]
  isLoading: boolean
}

export function ProjectsListeContent({ cards, isLoading }: ProjectsListeContentProps) {
  return (
    <section className="projects-grid">
      {isLoading && <p className="projects-grid__loading">Chargement des projets...</p>}

      {/* État vide : visible uniquement quand le fetch est terminé ET qu'il n'y a rien.
          Sans ce cas, l'utilisateur verrait une page blanche sans explication. */}
      {!isLoading && cards.length === 0 && (
        <p className="projects-grid__empty">Aucun projet pour l&apos;instant. Créez le premier !</p>
      )}

      {cards.map((card) => (
        <ProjectCard key={card.id} card={card} />
      ))}
    </section>
  )
}
