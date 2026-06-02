import type { Task } from '@/lib/schemas/task.schema'

export interface UpdateTaskFormDTO {
  title: string
  description: string
  status: Task['status']
  priority: Task['priority']
  dueDate: string
  assigneeIds: string[]
}

export interface UpdateTaskInputDTO {
  title: string
  description: string | null
  status: Task['status']
  priority: Task['priority']
  dueDate: string | null
  assigneeIds: string[]
}

function toDateTimeIso(dateValue: string): string | null {
  if (!dateValue) return null
  return new Date(`${dateValue}T12:00:00`).toISOString()
}

export function toUpdateTaskInputDTO(values: UpdateTaskFormDTO): UpdateTaskInputDTO {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    status: values.status,
    priority: values.priority,
    dueDate: toDateTimeIso(values.dueDate),
    assigneeIds: values.assigneeIds,
  }
}
