import type { SelectOption, TaskFormFieldConfig } from './types'

// Config pour CreateTaskModal
// On passe les membres en paramètre pour qu'elle reste réutilisable
export function getCreateTaskFields(memberOptions: SelectOption[]): TaskFormFieldConfig[] {
  return [
    {
      key: 'title',
      type: 'text',
      label: 'Titre',
      required: true,
      placeholder: 'Nom de la tâche',
    },
    {
      key: 'description',
      type: 'textarea',
      label: 'Description',
      required: true,
      placeholder: 'Décrivez la tâche',
    },
    {
      key: 'dueDate',
      type: 'date',
      label: 'Échéance',
      required: true,
    },
    {
      key: 'assigneeIds',
      type: 'multi-select',
      label: 'Assigné à',
      placeholder: 'Choisir un ou plusieurs collaborateurs',
      options: memberOptions,
    },
    {
      key: 'status',
      type: 'status-toggle',
      label: 'Statut',
      options: [
        { value: 'TODO', label: 'À faire', tone: 'todo' },
        { value: 'IN_PROGRESS', label: 'En cours', tone: 'in-progress' },
        { value: 'DONE', label: 'Terminée', tone: 'done' },
      ],
    },
  ]
}

export function getEditTasksFields(memberOptions: SelectOption[]): TaskFormFieldConfig[] {
  return getCreateTaskFields(memberOptions)
}
