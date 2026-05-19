import './page.css'
import Image from 'next/image'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__logo">
        <Image
          src="/images/LogoBlack.png"
          alt="Logo Abricot"
          width={101}
          height={13}
          priority
          style={{ height: 'auto' }}
        />
      </div>
      <span className="footer__copyright">Abricot 2025</span>
    </footer>
  )
}
