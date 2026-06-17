import { AuthGuard } from '@/components/layout/AuthGuard'
import Footer from '@/components/layout/footer/page'
import NavBar from '@/components/layout/navBar/page'
import { ProjectsContent } from '@/components/projects/ProjectsContent'

export default function ProjectsPage() {
  return (
    <AuthGuard>
      <NavBar />
      <main>
        <ProjectsContent />
      </main>
      <Footer />
    </AuthGuard>
  )
}
