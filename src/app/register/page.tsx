'use client'
import './page.css'
import Image from 'next/image'
import Link from 'next/link'

import { useRegister } from '@/features/auth/hooks/useRegister'

export default function RegisterPage() {
  const { handleRegister, error, isLoading } = useRegister()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    await handleRegister({
      email: form.email.value,
      password: form.password.value,
    })
  }

  return (
    <main>
      <div className="main">
        <div className="left-section">
          <Image src="/images/Logo.png" alt="Logo de l'entreprise" width={252} height={32} />
          <div className="form-wrapper">
            <h1>Inscription</h1>
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="form-case">
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" required />
              </div>
              <div className="form-case">
                <label htmlFor="password">Mot de passe</label>
                <input type="password" id="password" name="password" required />
              </div>

              {error && <p className="form-error">{error}</p>}

              <button className="submit-button" type="submit" disabled={isLoading}>
                {isLoading ? 'Inscription...' : "S'inscrire"}
              </button>
            </form>
          </div>
          <p>
            Déjà inscrit ?{' '}
            <Link className="register-link" href="/login">
              Se connecter
            </Link>
          </p>
        </div>
        <div className="right-section">
          <Image
            src="/images/register/inscription-background.jpg"
            alt="Illustration de la page d'inscription"
            width={600}
            height={400}
          />
        </div>
      </div>
    </main>
  )
}
