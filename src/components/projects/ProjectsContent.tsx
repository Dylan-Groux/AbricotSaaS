'use client'

import { ProjectsHeaderContent } from './components/ProjectsHeaderContent/page'
import { ProjectsListeContent } from './components/ProjectsListeContent/page'

export function ProjectsContent() {
  return (
    <div>
      <ProjectsHeaderContent />
      <ProjectsListeContent />
    </div>
  )
}
