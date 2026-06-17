import type { ReactNode } from 'react'

// ---------------------------------------------------------------------------
// Champs de formulaire
// ---------------------------------------------------------------------------

export type FieldType =
  | 'text' // <input type="text" />
  | 'textarea' // <textarea />
  | 'date' // <input type="date" />
  | 'status-toggle' // boutons colorés À faire / En cours / Terminée
  | 'multi-select' // dropdown multi-sélection (assignation)
  | 'custom' // tout ce qui ne rentre pas dans les cases ci-dessus

export type StatusOption = {
  value: string
  label: string
  tone?: 'todo' | 'in-progress' | 'done' | 'neutral'
}

export type SelectOption = {
  id: string
  label: string
  disabled?: boolean
}

/** État global du formulaire : une clé par champ */
export type TaskFormValues = Record<string, string | string[]>

export type TaskFormFieldConfig = {
  key: string
  type: FieldType
  label: string
  required?: boolean
  placeholder?: string
  className?: string
  labelClassName?: string
  controlClassName?: string
  options?: StatusOption[] | SelectOption[]
  renderCustom?: (args: {
    id: string
    value: string | string[]
    disabled: boolean
    setValue: (next: string | string[]) => void
  }) => ReactNode
}

// ---------------------------------------------------------------------------
// SelectableMenuField
// ---------------------------------------------------------------------------

export type SelectableMenuFieldProps<T> = {
  id: string
  label: string
  valueLabel: string
  items: T[]
  selectedIds: string[]
  onSelectedIdsChange: (ids: string[]) => void
  getItemId: (item: T) => string
  getItemLabel: (item: T) => string
  getItemDisabled?: (item: T) => boolean
  isOpen: boolean
  onToggleOpen: () => void
  disabled?: boolean
  placeholder?: string

  className?: string
  labelClassName?: string
  inputClassName?: string
  menuClassName?: string
  itemClassName?: string

  renderInput?: (args: {
    id: string
    valueLabel: string
    disabled: boolean
    isOpen: boolean
    onToggleOpen: () => void
    placeholder: string
  }) => ReactNode

  renderItem?: (args: {
    item: T
    selected: boolean
    disabled: boolean
    toggle: () => void
  }) => ReactNode
}
