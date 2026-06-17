import { AuthGuard } from '@/components/layout/AuthGuard'
import Footer from '@/components/layout/footer/page'
import NavBar from '@/components/layout/navBar/page'
import { ProjectDetailContent } from '@/components/projects/detail/ProjectDetailContent'

// Next.js 15+ : params est une Promise — on utilise async/await pour le lire.
export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <AuthGuard>
      <NavBar />
      <main>
        <ProjectDetailContent projectId={id} />
      </main>
      <Footer />
    </AuthGuard>
  )
}
