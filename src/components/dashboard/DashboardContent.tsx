'use client'
import { DashboardHeaderContent } from './components/DashBoardHeaderContent/page'
import { DashboardListeContent } from './components/DashBoardListeContent/page'

import { useProjectsWithTasks } from '@/features/dashboard/hooks/useProjectsWithTasks'
import { useCreateProject } from '@/features/hooks/useCreateProject'
import { useProjects } from '@/features/hooks/useProjects'

export function DashboardContent() {
  const { setProjects, isLoading } = useProjects()
  const { tasks, isLoading: isLoadingTasks } = useProjectsWithTasks()
  const { handleCreate, isLoading: isCreating } = useCreateProject((newProject) => {
    setProjects((prev) => [newProject, ...prev])
  })

  return (
    <main>
      <DashboardHeaderContent
        isLoading={isLoading}
        isCreating={isCreating}
        onCreateProject={handleCreate}
      />
      <DashboardListeContent tasks={tasks} isLoading={isLoadingTasks} />
    </main>
  )
}
