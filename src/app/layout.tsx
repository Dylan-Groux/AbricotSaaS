import type { Metadata } from 'next'

import './globals.css'
import { ToastContainer } from '@/components/ui/toast/ToastContainer'
import { AuthProvider } from '@/store/AuthContext'
import { ToastProvider } from '@/store/ToastContext'

export const metadata: Metadata = {
  title: 'Dev React P10',
  description: 'Application de gestion de projets',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider>
          <ToastProvider>
            {children}
            <ToastContainer />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
