'use client'

import './page.css'
import { useState } from 'react'

import { AuthGuard } from '@/components/layout/AuthGuard'
import Footer from '@/components/layout/footer/page'
import NavBar from '@/components/layout/navBar/page'
import { useUpdateProfile } from '@/features/auth/hooks/useUpdateProfile'
import { toProfileFormValuesDTO, toProfilePlaceholdersDTO } from '@/features/auth/type'
import { useAuth } from '@/store/AuthContext'

export default function ProfilePage() {
  const { user } = useAuth()
  const placeholders = toProfilePlaceholdersDTO(user)
  const { handleUpdateProfile, isSubmitting } = useUpdateProfile()
  const [formValues, setFormValues] = useState(() => toProfileFormValuesDTO(user))

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const updated = await handleUpdateProfile(formValues)
    if (updated) {
      setFormValues((current) => ({ ...current, password: '' }))
    }
  }

  return (
    <AuthGuard>
      <NavBar />
      <main className="profile-page">
        <section className="profile-card" aria-labelledby="profile-title">
          <header className="profile-header">
            <h1 id="profile-title" className="profile-title">
              Mon compte
            </h1>
            <p className="profile-subtitle">{user?.name ?? 'Utilisateur connecté'}</p>
          </header>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-field">
              <label htmlFor="last-name">Nom</label>
              <input
                id="last-name"
                name="lastName"
                type="text"
                value={formValues.lastName}
                onChange={(event) =>
                  setFormValues((current) => ({ ...current, lastName: event.target.value }))
                }
                placeholder={placeholders.lastName}
                autoComplete="family-name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="first-name">Prénom</label>
              <input
                id="first-name"
                name="firstName"
                type="text"
                value={formValues.firstName}
                onChange={(event) =>
                  setFormValues((current) => ({ ...current, firstName: event.target.value }))
                }
                placeholder={placeholders.firstName}
                autoComplete="given-name"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formValues.email}
                onChange={(event) =>
                  setFormValues((current) => ({ ...current, email: event.target.value }))
                }
                placeholder={placeholders.email}
                autoComplete="email"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                value={formValues.password}
                onChange={(event) =>
                  setFormValues((current) => ({ ...current, password: event.target.value }))
                }
                placeholder={placeholders.passwordMask}
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="profile-submit-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Modification...' : 'Modifier les informations'}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </AuthGuard>
  )
}
