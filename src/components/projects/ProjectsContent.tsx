'use client'

import { useState } from 'react'

import { ProjectsHeaderContent } from './components/ProjectsHeaderContent/page'
import { ProjectsListeContent } from './components/ProjectsListeContent/page'

export function ProjectsContent() {
  // refreshKey : un simple compteur. Chaque incrémentation déclenche un re-fetch
  // dans useProjectCards via son useEffect qui dépend de cette valeur.
  const [refreshKey, setRefreshKey] = useState(0)

  // Callback transmis au header : appelé après une création réussie.
  function handleProjectCreated() {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div>
      <ProjectsHeaderContent onProjectCreated={handleProjectCreated} />
      <ProjectsListeContent refreshKey={refreshKey} />
    </div>
  )
}
