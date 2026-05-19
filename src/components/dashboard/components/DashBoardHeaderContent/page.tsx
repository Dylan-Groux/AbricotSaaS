'use client'

import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser'
import { useCreateProject } from '@/features/hooks/useCreateProject'
import { useProjects } from '@/features/hooks/useProjects'
import './page.css'

export function DashboardHeaderContent() {
  const { setProjects, isLoading } = useProjects()
  const { handleCreate, isLoading: isCreating } = useCreateProject((newProject) => {
    setProjects((prev) => [newProject, ...prev])
  })
  const { firstName, lastName } = useCurrentUser()

  return (
    <section className="dashboard-header">
      <div className="dashboard-header-text">
        <h1>Tableau de bord</h1>
        <p>
          Bonjour {firstName} {lastName}, voici un aperçu de vos projets et tâches
        </p>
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
