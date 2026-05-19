'use client'
import { DashboardHeaderContent } from './components/DashBoardHeaderContent/page'
import { DashboardListeContent } from './components/DashBoardListeContent/page'

import { useProjectsWithTasks } from '@/features/dashboard/hooks/useProjectsWithTasks'

export function DashboardContent() {
  const { tasks, isLoading: isLoadingTasks } = useProjectsWithTasks()

  return (
    <div>
      <DashboardHeaderContent />
      <DashboardListeContent tasks={tasks} isLoading={isLoadingTasks} />
    </div>
  )
}
