'use client'
import { DashboardContent } from '@/components/dashboard/DashboardContent'
import { AuthGuard } from '@/components/layout/AuthGuard'
import Footer from '@/components/layout/footer/page'
import NavBar from '@/components/layout/navBar/page'

export default function DashboardPage() {
  return (
    <AuthGuard>
      <NavBar />
      <main>
        <DashboardContent />
      </main>
      <Footer />
    </AuthGuard>
  )
}
