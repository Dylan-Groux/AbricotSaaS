import { Fragment } from 'react'

import type { SelectableMenuFieldProps } from '../types'

import './index.css'

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(' ')
}

function toggleSelectedIds(current: string[], id: string): string[] {
  if (current.includes(id)) {
    return current.filter((itemId) => itemId !== id)
  }
  return [...current, id]
}

export function SelectableMenuField<T>({
  id,
  label,
  valueLabel,
  items,
  selectedIds,
  onSelectedIdsChange,
  getItemId,
  getItemLabel,
  getItemDisabled,
  isOpen,
  onToggleOpen,
  disabled = false,
  placeholder = 'Selectionner une valeur',
  className,
  labelClassName,
  inputClassName,
  menuClassName,
  itemClassName,
  renderInput,
  renderItem,
}: SelectableMenuFieldProps<T>) {
  const labelId = `${id}-label`
  const menuId = `${id}-menu`

  return (
    <div className={cx('task-field', className)}>
      <label id={labelId} htmlFor={id} className={cx('task-field__label', labelClassName)}>
        {label}
      </label>

      {renderInput ? (
        renderInput({
          id,
          valueLabel,
          disabled,
          isOpen,
          onToggleOpen,
          placeholder,
        })
      ) : (
        <button
          id={id}
          type="button"
          className={cx('task-field__input', inputClassName)}
          onClick={onToggleOpen}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-expanded={isOpen}
          aria-controls={menuId}
        >
          <span className="task-field__value">{valueLabel || placeholder}</span>
          <span className="task-field__chevron">⌄</span>
        </button>
      )}

      {isOpen && (
        <div
          id={menuId}
          className={cx('task-field__menu', menuClassName)}
          role="listbox"
          aria-labelledby={labelId}
          aria-multiselectable="true"
        >
          {items.map((item) => {
            const itemId = getItemId(item)
            const selected = selectedIds.includes(itemId)
            const itemDisabled = disabled || (getItemDisabled?.(item) ?? false)

            const toggle = () => {
              if (itemDisabled) return
              onSelectedIdsChange(toggleSelectedIds(selectedIds, itemId))
            }

            if (renderItem) {
              return (
                <Fragment key={itemId}>
                  {renderItem({
                    item,
                    selected,
                    disabled: itemDisabled,
                    toggle,
                  })}
                </Fragment>
              )
            }

            return (
              <button
                key={itemId}
                type="button"
                className={cx(
                  'task-field__item',
                  selected && 'task-field__item--selected',
                  itemClassName,
                )}
                onClick={toggle}
                disabled={itemDisabled}
                aria-pressed={selected}
              >
                {getItemLabel(item)}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function createSelectedValueLabel<T>(
  items: T[],
  selectedIds: string[],
  getItemId: (item: T) => string,
  getItemLabel: (item: T) => string,
  fallback = 'Aucune selection',
): string {
  const label = items
    .filter((item) => selectedIds.includes(getItemId(item)))
    .map((item) => getItemLabel(item))
    .join(', ')

  return label || fallback
}
