'use client'

import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser'
import './page.css'

interface DashboardHeaderContentProps {
  isLoading: boolean
  isCreating: boolean
  onCreateProject: (name: string, description: string) => void
}

export function DashboardHeaderContent(props: DashboardHeaderContentProps) {
  const { isLoading, isCreating, onCreateProject } = props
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
          onClick={() => onCreateProject('Nouveau projet', 'Description du projet')}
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
