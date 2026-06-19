import Link from 'next/link'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-emerald-50/50">
      <div className="flex min-h-screen flex-col">
        <header className="px-6 py-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-bold shadow-sm">F</div>
            <span className="text-lg font-semibold tracking-tight">FitPro</span>
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-6 pb-16">
          {children}
        </main>
      </div>
    </div>
  )
}
