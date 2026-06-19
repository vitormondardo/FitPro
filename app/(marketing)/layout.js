import Link from 'next/link'

export default function MarketingLayout({ children }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-zinc-100/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-bold shadow-sm">F</div>
            <span className="text-lg font-semibold tracking-tight">FitPro</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features"  className="text-sm text-zinc-600 hover:text-zinc-900">Recursos</a>
            <a href="#how"       className="text-sm text-zinc-600 hover:text-zinc-900">Como funciona</a>
            <a href="#pricing"   className="text-sm text-zinc-600 hover:text-zinc-900">Planos</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-zinc-700 hover:text-zinc-900">Entrar</Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center rounded-lg bg-gradient-to-b from-emerald-500 to-emerald-600 px-4 text-sm font-medium text-white shadow-sm shadow-emerald-600/20 hover:from-emerald-500 hover:to-emerald-700"
            >
              Começar grátis
            </Link>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-zinc-100 bg-zinc-50">
        <div className="mx-auto max-w-7xl px-6 py-10 text-sm text-zinc-500">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} FitPro. Todos os direitos reservados.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-zinc-700">Privacidade</a>
              <a href="#" className="hover:text-zinc-700">Termos</a>
              <a href="#" className="hover:text-zinc-700">Contato</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
