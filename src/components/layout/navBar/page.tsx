'use client'

import './page.css'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { useAuth } from '@/store/AuthContext'
import { getInitials } from '@/utils/getInitials'

export default function NavBar() {
  const router = useRouter()
  const { user } = useAuth()
  const initials = user ? getInitials(user.name, user.email) : '??'

  return (
    <nav className="navbar" aria-label="Navigation principale" role="navigation">
      <div className="navbar__logo">
        <Image
          src="/images/Logo.png"
          alt="Logo de l'entreprise"
          width={147}
          height={18}
          priority
          className="navbar__logo-img"
        />
      </div>
      <div className="navbar__links">
        <Link href="/dashboard" className="navbar__link dashboard-link">
          <span className="dashboard-ico" role="img" aria-label="Icône du tableau de bord" />
          Tableau de Bord
        </Link>
        <Link href="/projects" className="navbar__link projects-link">
          <span className="projects-ico" role="img" aria-label="Icône des projets" />
          Projets
        </Link>
      </div>
      <div className="navbar__profile">
        <button
          type="button"
          className="navbar__avatar"
          aria-label="Accéder à mon profil"
          title="Accéder à mon profil"
          onClick={() => router.push('/profile')}
        >
          <span className="navbar__avatar-initials" aria-hidden="true">
            {initials}
          </span>
        </button>
      </div>
    </nav>
  )
}
