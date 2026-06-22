import Link from 'next/link'
import { getSessionStudent } from '@/lib/auth/studentSession'
import LogoutButton from './LogoutButton'

export default async function AlunoLayout({ children }) {
  const session = await getSessionStudent()

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-emerald-50/50">
      <header className="flex items-center justify-between px-6 py-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-bold shadow-sm">F</div>
          <span className="text-lg font-semibold tracking-tight">FitPro</span>
          <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Blog dos alunos</span>
        </Link>
        {session && <LogoutButton />}
      </header>
      <main className="px-6 pb-16">{children}</main>
    </div>
  )
}
