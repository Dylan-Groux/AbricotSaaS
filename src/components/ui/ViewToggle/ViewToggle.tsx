'use client'
import Image from 'next/image'

import './ViewToggle.css'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ViewToggleOption<T extends string = string> {
  value: T
  label: string
  iconSrc: string
  iconAlt?: string
}

interface ViewToggleProps<T extends string = string> {
  options: ViewToggleOption<T>[]
  value: T
  onChange: (value: T) => void
  /** sm = bordure englobante, petits boutons (Détail projet)
   *  lg = boutons espacés, grande taille (Dashboard)
   *  @default 'sm'
   */
  size?: 'sm' | 'lg'
}

// ─── Composant ────────────────────────────────────────────────────────────────

export function ViewToggle<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
}: ViewToggleProps<T>) {
  const iconSize = size === 'lg' ? 16 : 14

  return (
    <div className={`vt vt--${size}`} role="group" aria-label="Changer de vue">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`vt__btn${value === opt.value ? ' vt__btn--active' : ''}`}
          onClick={() => onChange(opt.value)}
          aria-pressed={value === opt.value}
        >
          <Image
            src={opt.iconSrc}
            alt={opt.iconAlt ?? ''}
            width={iconSize}
            height={iconSize}
            aria-hidden="true"
          />
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  )
}
