'use client'
import './page.css'
import Image from 'next/image'
import Link from 'next/link'

import { useLogin } from '@/features/auth/hooks/useLogin'

export default function LoginPage() {
  const { handleLogin, error, isLoading } = useLogin()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    await handleLogin({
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
            <h1>Connexion</h1>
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
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </button>
              <Link className="forgot-password" href="/forgot-password">
                Mot de passe oublié?
              </Link>
            </form>
          </div>
          <p>
            Pas encore de compte ?{' '}
            <Link className="register-link" href="/register">
              Crée un compte
            </Link>
          </p>
        </div>
        <div className="right-section">
          <Image
            src="/images/login/connexion-background.jpg"
            alt="Illustration de la page de connexion"
            width={600}
            height={400}
          />
        </div>
      </div>
    </main>
  )
}
