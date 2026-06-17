'use client'

import { useState } from 'react'

import type { Project } from '@/lib/schemas/project.schema'

import { CreateProjectModal } from '@/components/dashboard/components/CreateProjectModal/CreateProjectModal'

import './page.css'

interface ProjectsHeaderContentProps {
  // Le parent (ProjectsContent) passe cette fonction.
  // Elle reçoit le projet brut retourné par l'API juste après la création,
  // ce qui permet la mise à jour optimiste (sans re-fetch).
  onProjectCreated: (project: Project) => void
}

export function ProjectsHeaderContent({ onProjectCreated }: ProjectsHeaderContentProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <section className="dashboard-header">
      <div className="dashboard-header-text">
        <h1>Mes projets</h1>
        <p>Gérez vos projets</p>
      </div>
      <div className="dashboard-header-actions">
        <button onClick={() => setIsModalOpen(true)} className="dashboard-header-button">
          + Nouveau projet
        </button>
      </div>

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        // "project" est le Project retourné par POST /api/projects, déjà parsé par Zod.
        // On le transmet directement au parent sans transformation.
        onCreated={(project) => onProjectCreated(project)}
      />
    </section>
  )
}
