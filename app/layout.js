import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "FitPro",
  description: "MVP para personal trainers gerenciarem alunos e treinos"
};

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/alunos", label: "Alunos" },
  { href: "/exercicios", label: "Exercicios" },
  { href: "/treinos", label: "Treinos" }
];

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <div className="min-h-screen lg:flex">
          <aside className="hidden w-64 border-r border-zinc-200 bg-white px-5 py-6 lg:block">
            <Link href="/" className="block">
              <p className="text-2xl font-black tracking-tight text-zinc-950">FitPro</p>
              <p className="mt-1 text-sm text-zinc-500">Gestao simples de alunos</p>
            </Link>
            <nav className="mt-8 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
              <div className="flex items-center justify-between gap-4">
                <Link href="/" className="text-xl font-black text-zinc-950">
                  FitPro
                </Link>
                <nav className="flex gap-1 overflow-x-auto">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
