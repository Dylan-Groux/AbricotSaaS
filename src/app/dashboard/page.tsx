'use client'
import Footer from '@/components/layout/footer/page'
import NavBar from '@/components/layout/navBar/page'
import { useCreateProject } from '@/features/hooks/useCreateProject'
import { useProjects } from '@/features/hooks/useProjects'

export default function DashboardPage() {
  const { projects, setProjects, isLoading } = useProjects()

  const { handleCreate, isLoading: isCreating } = useCreateProject((newProject) => {
    setProjects((prev) => [newProject, ...prev])
  })

  return (
    <>
      <NavBar />
      <main>
        <h1>Mes projets</h1>

        <button
          onClick={() => handleCreate('Nouveau projet', 'Description du projet')}
          disabled={isCreating}
        >
          {isCreating ? 'Création...' : '+ Nouveau projet'}
        </button>

        {isLoading && <p>Chargement...</p>}

        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <strong>{project.name}</strong>
              <span> — {project._count.tasks} tâche(s)</span>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  )
}
