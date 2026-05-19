'use client'

import { useCreateProject } from '@/features/hooks/useCreateProject'
import { useProjects } from '@/features/hooks/useProjects'
import './page.css'

export function ProjectsHeaderContent() {
  const { setProjects, isLoading } = useProjects()
  const { handleCreate, isLoading: isCreating } = useCreateProject((newProject) => {
    setProjects((prev) => [newProject, ...prev])
  })

  return (
    <section className="dashboard-header">
      <div className="dashboard-header-text">
        <h1>Mes projets</h1>
        <p>Gérez vos projets</p>
      </div>
      <div className="dashboard-header-actions">
        <button
          onClick={() => handleCreate('Nouveau projet', 'Description du projet')}
          disabled={isCreating}
          className="dashboard-header-button"
        >
          {isCreating ? 'Création...' : '+ Nouveau projet'}
        </button>

        {isLoading && <p>Chargement...</p>}
      </div>
    </section>
  )
}
