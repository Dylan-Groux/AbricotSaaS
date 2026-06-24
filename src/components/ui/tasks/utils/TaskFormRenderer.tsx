import { useState } from 'react'

import { SelectableMenuField, createSelectedValueLabel } from './SelectableMenuField'

import type { SelectOption, StatusOption, TaskFormFieldConfig, TaskFormValues } from './types'

interface TaskFormRendererProps {
  fields: TaskFormFieldConfig[]
  values: TaskFormValues
  setFieldValue: (key: string, next: string | string[]) => void
  disabled?: boolean
  fieldClassName?: string // classe CSS sur chaque wrapper de champ
  labelClassName?: string // classe CSS sur chaque label
  inputClassName?: string // classe CSS sur input/textarea/date
  statusListClassName?: string // classe CSS sur la liste de boutons statut
  statusItemClassName?: string // classe CSS sur chaque bouton statut
  statusSelectedClassName?: string // classe CSS sur le bouton actif
  assigneeTriggerClassName?: string // classe CSS sur le trigger assignation
  assigneeMenuClassName?: string // classe CSS sur le menu assignation
  assigneeOptionClassName?: string // classe CSS sur chaque option assignation
  assigneeOptionActiveClassName?: string // classe CSS sur option active
}

export function TaskFormRenderer({
  fields,
  values,
  setFieldValue,
  disabled = false,
  fieldClassName = '',
  labelClassName = '',
  inputClassName = '',
  statusListClassName = '',
  statusItemClassName = '',
  statusSelectedClassName = '',
  assigneeTriggerClassName = '',
  assigneeMenuClassName = '',
  assigneeOptionClassName = '',
  assigneeOptionActiveClassName = '',
}: TaskFormRendererProps) {
  // Gère l'ouverture du dropdown assignation
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null)

  return (
    <>
      {fields.map((field) => {
        const fieldId = `task-field-${field.key}`
        const value = values[field.key] ?? (field.type === 'multi-select' ? [] : '')

        // --- TEXTE ---
        if (field.type === 'text') {
          return (
            <div key={field.key} className={field.className ?? fieldClassName}>
              <label htmlFor={fieldId} className={field.labelClassName ?? labelClassName}>
                {field.label}
                {field.required ? '*' : ''}
              </label>
              <input
                id={fieldId}
                type="text"
                className={field.controlClassName ?? inputClassName}
                value={value as string}
                placeholder={field.placeholder}
                disabled={disabled}
                required={field.required}
                onChange={(e) => setFieldValue(field.key, e.target.value)}
              />
            </div>
          )
        }

        // --- TEXTAREA ---
        if (field.type === 'textarea') {
          return (
            <div key={field.key} className={field.className ?? fieldClassName}>
              <label htmlFor={fieldId} className={field.labelClassName ?? labelClassName}>
                {field.label}
                {field.required ? '*' : ''}
              </label>
              <textarea
                id={fieldId}
                className={field.controlClassName ?? inputClassName}
                value={value as string}
                placeholder={field.placeholder}
                disabled={disabled}
                required={field.required}
                onChange={(e) => setFieldValue(field.key, e.target.value)}
              />
            </div>
          )
        }

        // --- DATE ---
        if (field.type === 'date') {
          return (
            <div key={field.key} className={field.className ?? fieldClassName}>
              <label htmlFor={fieldId} className={field.labelClassName ?? labelClassName}>
                {field.label}
                {field.required ? '*' : ''}
              </label>
              <input
                id={fieldId}
                type="date"
                className={field.controlClassName ?? inputClassName}
                value={value as string}
                disabled={disabled}
                required={field.required}
                onChange={(e) => setFieldValue(field.key, e.target.value)}
              />
            </div>
          )
        }

        // --- STATUT (boutons colorés) ---
        if (field.type === 'status-toggle') {
          const options = (field.options ?? []) as StatusOption[]
          return (
            <div key={field.key} className={field.className ?? fieldClassName}>
              <p className={field.labelClassName ?? labelClassName}>{field.label}</p>
              <div className={statusListClassName}>
                {options.map((option) => {
                  const isSelected = value === option.value
                  const toneClass = option.tone ? `${statusItemClassName}--${option.tone}` : ''
                  const selectedClass = isSelected ? statusSelectedClassName : ''
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={[statusItemClassName, toneClass, selectedClass]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => setFieldValue(field.key, option.value)}
                      disabled={disabled}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        }

        // --- MULTI-SELECT (assignation) ---
        if (field.type === 'multi-select') {
          const options = (field.options ?? []) as SelectOption[]
          const selectedIds = value as string[]
          const isOpen = openMenuKey === field.key

          const valueLabel = createSelectedValueLabel(
            options,
            selectedIds,
            (o) => o.id,
            (o) => o.label,
            field.placeholder ?? 'Sélectionner',
          )

          return (
            <SelectableMenuField
              key={field.key}
              id={fieldId}
              label={field.label}
              valueLabel={valueLabel}
              items={options}
              selectedIds={selectedIds}
              onSelectedIdsChange={(ids) => setFieldValue(field.key, ids)}
              getItemId={(o) => o.id}
              getItemLabel={(o) => o.label}
              getItemDisabled={(o) => o.disabled ?? false}
              isOpen={isOpen}
              onToggleOpen={() => setOpenMenuKey(isOpen ? null : field.key)}
              disabled={disabled}
              className={field.className ?? fieldClassName}
              labelClassName={field.labelClassName ?? labelClassName}
              inputClassName={assigneeTriggerClassName}
              menuClassName={assigneeMenuClassName}
              renderItem={({ item, selected, disabled: itemDisabled, toggle }) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  className={[
                    assigneeOptionClassName,
                    selected ? assigneeOptionActiveClassName : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={toggle}
                  disabled={itemDisabled}
                  aria-selected={selected}
                  aria-disabled={itemDisabled}
                >
                  {item.label}
                </button>
              )}
            />
          )
        }

        // --- CUSTOM (injection libre) ---
        if (field.type === 'custom' && field.renderCustom) {
          return (
            <div key={field.key} className={field.className ?? fieldClassName}>
              <label htmlFor={fieldId} className={field.labelClassName ?? labelClassName}>
                {field.label}
              </label>
              {field.renderCustom({
                id: fieldId,
                value,
                disabled,
                setValue: (next) => setFieldValue(field.key, next),
              })}
            </div>
          )
        }

        return null
      })}
    </>
  )
}
