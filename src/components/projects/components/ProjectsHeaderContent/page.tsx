'use client'

import { useCreateProject } from '@/features/hooks/useCreateProject'
import './page.css'

interface ProjectsHeaderContentProps {
  onProjectCreated: () => void
}

export function ProjectsHeaderContent({ onProjectCreated }: ProjectsHeaderContentProps) {
  const { handleCreate, isLoading: isCreating } = useCreateProject(() => {
    onProjectCreated()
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
      </div>
    </section>
  )
}
