import './page.css'
import Image from 'next/image'
import Link from 'next/link'

const PROFILE_IMAGE = '/images/profile-placeholder.svg'

export default function NavBar() {
  return (
    <nav className="navbar">
      <div className="navbar__logo">
        <Image
          src="/images/Logo.png"
          alt="Logo de l'entreprise"
          width={147}
          height={18}
          priority
          style={{ height: 'auto' }}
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
        <Link href="/profile" className="navbar__avatar" aria-label="Profil">
          <Image
            src={PROFILE_IMAGE}
            alt="Photo de profil"
            width={40}
            height={40}
            className="navbar__avatar-img"
          />
        </Link>
      </div>
    </nav>
  )
}
