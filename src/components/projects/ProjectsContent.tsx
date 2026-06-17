'use client'

import { ProjectsHeaderContent } from './components/ProjectsHeaderContent/page'
import { ProjectsListeContent } from './components/ProjectsListeContent/page'

import type { Project } from '@/lib/schemas/project.schema'

import { useProjectCards } from '@/features/projects/hooks/useProjectCards'

export function ProjectsContent() {
  // On remonte useProjectCards ici pour pouvoir partager "addProject"
  // entre le header (qui crée) et la liste (qui affiche).
  //
  // Sans ce remontage, le header et la liste auraient chacun leur propre
  // instance du hook → des états séparés qui ne se "voient" pas.
  const { cards, isLoading, addProject } = useProjectCards()

  // Appelé par CreateProjectModal après une création réussie.
  // On reçoit le projet brut de l'API et on l'injecte directement
  // dans le state local → pas de re-fetch, affichage instantané.
  function handleProjectCreated(project: Project) {
    addProject(project)
  }

  return (
    <div>
      {/* Le header a besoin de handleProjectCreated pour déclencher l'ajout */}
      <ProjectsHeaderContent onProjectCreated={handleProjectCreated} />

      {/* La liste reçoit cards et isLoading directement — plus de refreshKey */}
      <ProjectsListeContent cards={cards} isLoading={isLoading} />
    </div>
  )
}
