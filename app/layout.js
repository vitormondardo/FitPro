import './globals.css'

export const metadata = {
  title: 'FitPro — Plataforma para Personal Trainers',
  description:
    'Software profissional para personal trainers gerenciarem alunos, treinos, evolução e resultados. CRM + plano de treino em um só lugar.',
  keywords: 'personal trainer, treino, academia, educação física, gestão',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="h-full bg-zinc-50 text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  )
}
