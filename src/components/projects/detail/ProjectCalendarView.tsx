'use client'

import { useMemo } from 'react'

import type { ProjectDetailDTO } from '@/features/projects/projectDetail.dto'

const STATUS_LABELS: Record<string, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
}

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

type DetailTask = ProjectDetailDTO['tasks'][number]

function getMondayIndex(date: Date) {
  return (date.getDay() + 6) % 7
}

interface ProjectCalendarViewProps {
  tasks: DetailTask[]
}

export function ProjectCalendarView({ tasks }: ProjectCalendarViewProps) {
  const monthStart = useMemo(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  }, [])

  const monthEnd = useMemo(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth() + 1, 0)
  }, [])

  const monthTitle = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(monthStart)

  const tasksByDay = useMemo(() => {
    const grouped = new Map<number, DetailTask[]>()

    tasks.forEach((task) => {
      if (!task.dueDate) return

      const sameMonth =
        task.dueDate.getFullYear() === monthStart.getFullYear() &&
        task.dueDate.getMonth() === monthStart.getMonth()
      if (!sameMonth) return

      const day = task.dueDate.getDate()
      const currentTasks = grouped.get(day) ?? []
      grouped.set(day, [...currentTasks, task])
    })

    return grouped
  }, [monthStart, tasks])

  const calendarCells = useMemo(() => {
    const leadingEmptyCells = getMondayIndex(monthStart)
    const totalCells = 42

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - leadingEmptyCells + 1
      const inCurrentMonth = dayNumber >= 1 && dayNumber <= monthEnd.getDate()

      return {
        dayNumber,
        inCurrentMonth,
      }
    })
  }, [monthEnd, monthStart])

  return (
    <section className="pd-calendar">
      <div className="pd-calendar__header">
        <div>
          <h3 className="pd-calendar__title">{monthTitle}</h3>
          <p className="pd-calendar__subtitle">Vue calendrier des tâches avec échéance</p>
        </div>
        <span className="pd-calendar__legend">Mois en cours</span>
      </div>

      <div className="pd-calendar__grid" role="grid" aria-label={`Calendrier ${monthTitle}`}>
        {WEEKDAY_LABELS.map((day) => (
          <div key={day} className="pd-calendar__weekday" role="columnheader">
            {day}
          </div>
        ))}

        {calendarCells.map((cell, index) => {
          const dayTasks = cell.inCurrentMonth ? (tasksByDay.get(cell.dayNumber) ?? []) : []

          return (
            <div
              key={`${cell.dayNumber}-${index}`}
              className={`pd-calendar__cell${cell.inCurrentMonth ? '' : ' pd-calendar__cell--muted'}`}
              role="gridcell"
              aria-disabled={!cell.inCurrentMonth}
            >
              {cell.inCurrentMonth && <span className="pd-calendar__day">{cell.dayNumber}</span>}

              {dayTasks.length > 0 && (
                <div className="pd-calendar__tasks">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="pd-calendar__task">
                      <strong className="pd-calendar__task-title">{task.title}</strong>
                      <span
                        className={`pd-calendar__task-status pd-calendar__task-status--${task.status.toLowerCase().replace('_', '-')}`}
                      >
                        {STATUS_LABELS[task.status]}
                      </span>
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="pd-calendar__more">+{dayTasks.length - 3} autres</span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {tasksByDay.size === 0 && (
        <p className="pd-calendar__empty">Aucune tâche avec échéance ce mois-ci.</p>
      )}
    </section>
  )
}
