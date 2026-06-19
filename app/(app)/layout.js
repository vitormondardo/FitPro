import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { findUserById } from '@/lib/repositories/users'
import SidebarNav from './SidebarNav'

export default async function AppLayout({ children }) {
  const session = await getSessionUser()
  if (!session) redirect('/login')

  const user = await findUserById(session.id)
  if (!user || !user.is_active) redirect('/login')

  return (
    <div className="min-h-screen bg-zinc-50">
      <SidebarNav user={{ fullName: user.full_name, email: user.email }} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  )
}
