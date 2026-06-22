import Link from 'next/link'

export default function LandingPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(16,185,129,0.12),transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-6 pb-24 pt-20 sm:pt-28 lg:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Feito para profissionais de Educação Física
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Gerencie seus alunos e <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">treinos</span> em um só lugar
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-600">
              FitPro é a plataforma completa para personal trainers que querem
              profissionalizar o atendimento, acompanhar evolução e entregar
              resultados consistentes.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-b from-emerald-500 to-emerald-600 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-emerald-700"
              >
                Começar grátis
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-lg border border-zinc-200 bg-white px-6 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50"
              >
                Já tenho conta
              </Link>
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              Sem cartão de crédito · Cancele a qualquer momento
            </p>
          </div>

          {/* Product mockup */}
          <div className="mx-auto mt-20 max-w-5xl">
            <div className="relative rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl shadow-zinc-200/40">
              <div className="rounded-xl bg-gradient-to-br from-zinc-50 to-emerald-50/40 p-8">
                <div className="grid gap-6 sm:grid-cols-3">
                  {[
                    { label: 'Alunos ativos', value: '128', tone: 'emerald' },
                    { label: 'Treinos criados', value: '342', tone: 'indigo' },
                    { label: 'Taxa de retenção', value: '94%', tone: 'amber' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-zinc-200/70 bg-white p-5 shadow-sm">
                      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{s.label}</p>
                      <p className="mt-2 text-3xl font-bold text-zinc-900">{s.value}</p>
                      <div className={`mt-3 h-1.5 w-full rounded-full bg-${s.tone}-100`}>
                        <div className={`h-full w-2/3 rounded-full bg-${s.tone}-500`} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200/70 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold">Ana Martins · Hipertrofia</p>
                    <p className="mt-1 text-xs text-zinc-500">Treino A — 4 exercícios</p>
                    <div className="mt-3 space-y-2">
                      {['Agachamento  4×12', 'Supino  4×10', 'Remada  3×12', 'Prancha  3×45s'].map(x => (
                        <div key={x} className="flex items-center gap-2 text-xs text-zinc-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {x}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-200/70 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold">Evolução · Últimos 30 dias</p>
                    <div className="mt-4 flex items-end gap-1.5 h-24">
                      {[40, 55, 48, 70, 65, 78, 82, 75, 90, 86, 92, 95].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-emerald-200 to-emerald-500" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-zinc-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tudo que você precisa para crescer
            </h2>
            <p className="mt-4 text-lg text-zinc-600">
              Substitua planilhas, blocos de notas e mensagens soltas por uma
              ferramenta feita para o profissional moderno.
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(f => (
              <div key={f.title} className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Comece em 3 passos</h2>
            <p className="mt-4 text-lg text-zinc-600">Sem instalação. Sem aprendizado complicado.</p>
          </div>
          <div className="mx-auto mt-14 grid max-w-4xl gap-8 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="relative">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-600 text-sm font-bold text-white">{i + 1}</div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-zinc-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-gradient-to-b from-zinc-50 to-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Comece grátis hoje</h2>
            <p className="mt-4 text-lg text-zinc-600">Escolha o plano ideal para sua carreira</p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
            {PLANS.map(p => (
              <div
                key={p.name}
                className={`relative rounded-2xl border bg-white p-8 shadow-sm ${
                  p.featured ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-zinc-200'
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                    Mais popular
                  </span>
                )}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">{p.tagline}</p>
                <p className="mt-6">
                  <span className="text-4xl font-bold tracking-tight">{p.price}</span>
                  <span className="ml-1 text-sm text-zinc-500">/mês</span>
                </p>
                <Link
                  href="/register"
                  className={`mt-6 block rounded-lg px-4 py-2.5 text-center text-sm font-semibold ${
                    p.featured
                      ? 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                      : 'border border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  {p.cta}
                </Link>
                <ul className="mt-6 space-y-3 text-sm">
                  {p.features.map(f => (
                    <li key={f} className="flex gap-2 text-zinc-700">
                      <svg className="mt-0.5 h-4 w-4 flex-none text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 p-12 text-center text-white shadow-xl">
          <h2 className="text-3xl font-bold tracking-tight">Profissionalize seu atendimento hoje</h2>
          <p className="mt-4 text-emerald-50">
            Junte-se aos personal trainers que já transformaram seu negócio com o FitPro.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex h-12 items-center rounded-lg bg-white px-6 text-sm font-semibold text-emerald-700 shadow hover:bg-emerald-50"
          >
            Criar conta gratuita
          </Link>
        </div>
      </section>

      {/* CONTATO */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200 bg-zinc-50 p-10">
          <h2 className="text-center text-2xl font-bold tracking-tight text-zinc-900">Contato</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-4">
            {CONTACTS.map(c => (
              <div key={c.label} className="flex flex-col items-center text-center">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={c.icon} />
                  </svg>
                </div>
                <p className="mt-3 text-sm font-semibold text-zinc-900">{c.label}</p>
                <p className="mt-1 text-sm text-zinc-600">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

const CONTACTS = [
  {
    label: 'WhatsApp',
    value: '(11) 91234-5678',
    icon: 'M3 21l1.65-4.95A8.5 8.5 0 113 21zM8.5 9.5c0 3.5 3 6.5 6.5 6.5 1.5 0 2-1.5 1.5-2.5l-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2c-1-.5-2.5 0-2.5 1.5z',
  },
  {
    label: 'E-mail',
    value: 'contato@fitpro.app',
    icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
  {
    label: 'Atendimento',
    value: 'Seg a Sex · 9h às 18h',
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    label: 'Instagram',
    value: '@fitpro.app',
    icon: 'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5-1.5h.01',
  },
]

const FEATURES = [
  {
    title: 'Cadastro de alunos completo',
    desc:  'Ficha de avaliação, objetivos, contato e histórico tudo organizado em um só perfil.',
    icon:  'M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-3a4 4 0 11-8 0 4 4 0 018 0zm6-3a4 4 0 11-8 0 4 4 0 018 0z',
  },
  {
    title: 'Biblioteca de exercícios',
    desc:  'Reutilize exercícios entre treinos. Catalogue por grupo muscular e padronize sua metodologia.',
    icon:  'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    title: 'Montagem de treinos rápida',
    desc:  'Construa fichas em segundos. Defina séries, repetições e descanso por exercício.',
    icon:  'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
  {
    title: 'Evolução documentada',
    desc:  'Registre observações por aluno com data. Acompanhe progresso ao longo do tempo.',
    icon:  'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
  {
    title: 'Segurança de dados',
    desc:  'Criptografia em trânsito e em repouso. Conformidade com LGPD para dados sensíveis.',
    icon:  'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  },
  {
    title: 'Acessível de qualquer lugar',
    desc:  'Web app responsivo. Use no notebook na academia ou no celular entre atendimentos.',
    icon:  'M10 19l-7-7m0 0l7-7m-7 7h18',
  },
]

const STEPS = [
  { title: 'Crie sua conta', desc: 'Cadastre-se grátis em menos de 1 minuto. Sem cartão de crédito.' },
  { title: 'Cadastre seus alunos', desc: 'Importe ou adicione alunos com objetivo, idade e histórico.' },
  { title: 'Monte os treinos', desc: 'Combine exercícios da biblioteca, defina séries e entregue ao aluno.' },
]

const PLANS = [
  {
    name: 'Starter',
    tagline: 'Para começar',
    price: 'R$ 0',
    cta: 'Começar grátis',
    featured: false,
    features: ['Até 5 alunos', 'Biblioteca de exercícios', 'Montagem de treinos', 'Suporte por e-mail'],
  },
  {
    name: 'Pro',
    tagline: 'Para profissionais',
    price: 'R$ 49',
    cta: 'Testar grátis',
    featured: true,
    features: ['Alunos ilimitados', 'Histórico de evolução', 'Exportação em PDF', 'Suporte prioritário', 'App mobile'],
  },
  {
    name: 'Studio',
    tagline: 'Para academias',
    price: 'R$ 149',
    cta: 'Falar com vendas',
    featured: false,
    features: ['Tudo do Pro', 'Múltiplos trainers', 'Permissões avançadas', 'Marca personalizada', 'Integrações'],
  },
]
