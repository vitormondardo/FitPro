'use client'

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/student-auth/logout', { method: 'POST' })
    router.push('/aluno/login')
    router.refresh()
  }

  return (
    <button onClick={handleLogout} className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
      Sair
    </button>
  )
}
