import { Fragment, useEffect, useRef } from 'react'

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

  const menuRef = useRef<HTMLDivElement>(null)
  const focusedIndexRef = useRef<number>(-1)

  function focusOptionAt(index: number) {
    const root = menuRef.current
    if (!root) return

    const buttons = root.querySelectorAll('button[role="option"]')
    const button = buttons[index] as HTMLButtonElement | undefined
    button?.focus()
  }

  // Navigation au clavier : flèches haut/bas
  useEffect(() => {
    if (!isOpen) {
      focusedIndexRef.current = -1
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      const optionsCount = items.length
      if (optionsCount === 0) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const next = focusedIndexRef.current + 1
        focusedIndexRef.current = next >= optionsCount ? 0 : next
        focusOptionAt(focusedIndexRef.current)
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        const prev = focusedIndexRef.current - 1
        focusedIndexRef.current = prev < 0 ? optionsCount - 1 : prev
        focusOptionAt(focusedIndexRef.current)
        return
      }

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        if (focusedIndexRef.current >= 0) {
          const item = items[focusedIndexRef.current]
          const itemId = getItemId(item)
          onSelectedIdsChange(toggleSelectedIds(selectedIds, itemId))
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, items, selectedIds, onSelectedIdsChange, getItemId])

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
                role="option"
                className={cx(
                  'task-field__item',
                  selected && 'task-field__item--selected',
                  itemClassName,
                )}
                onClick={toggle}
                disabled={itemDisabled}
                aria-selected={selected}
                aria-disabled={itemDisabled}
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
