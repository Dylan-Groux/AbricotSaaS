'use client'

import { useState } from 'react'

import { CreateProjectModal } from '../CreateProjectModal/CreateProjectModal'

import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser'
import './page.css'

export function DashboardHeaderContent() {
  const { firstName, lastName } = useCurrentUser()
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <section className="dashboard-header">
      <div className="dashboard-header-text">
        <h1>Tableau de bord</h1>
        <p>
          Bonjour {firstName} {lastName}, voici un aperçu de vos projets et tâches
        </p>
      </div>
      <div className="dashboard-header-actions">
        <button onClick={() => setIsModalOpen(true)} className="dashboard-header-button">
          + Nouveau projet
        </button>
      </div>

      <CreateProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={() => {}}
      />
    </section>
  )
}
