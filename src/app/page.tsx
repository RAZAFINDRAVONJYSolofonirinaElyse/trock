'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import logo from '@/assets/logo_trok.png'

const FEATURES = [
  {
    icon: '🔄',
    title: 'Échangez facilement',
    desc: 'Proposez vos objets et trouvez ce dont vous avez besoin en quelques clics.',
  },
  {
    icon: '🤝',
    title: 'Communauté de confiance',
    desc: 'Des profils vérifiés et un système d\'évaluation pour des échanges sereins.',
  },
  {
    icon: '⚡',
    title: 'Rapide & gratuit',
    desc: 'Aucun frais caché. Publiez votre première annonce en moins de 2 minutes.',
  },
]

const STATS = [
  { value: '10K+', label: 'Utilisateurs actifs' },
  { value: '50K+', label: 'Échanges réalisés' },
  { value: '4.9★', label: 'Note moyenne' },
]

export default function LandingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session) router.push('/catalogue')
  }, [session, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1b2d45]">
        <div className="w-10 h-10 border-4 border-[#f0a500] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">

      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-16 py-4 border-b border-gray-100">
        <Image src={logo} alt="TROK" width={110} />
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-gray-600 hover:text-[#1b2d45] font-medium transition-colors px-3 py-2"
          >
            Connexion
          </Link>
          <Link
            href="/register"
            className="text-sm bg-[#f0a500] hover:bg-[#d4920a] text-white font-semibold px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-[#f0a500]/30"
          >
            S'inscrire
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[#1b2d45] relative overflow-hidden">
        <div className="absolute w-[600px] h-[600px] bg-[#f0a500]/5 rounded-full -top-48 -right-48" />
        <div className="absolute w-96 h-96 bg-[#f0a500]/5 rounded-full -bottom-24 -left-24" />
        <div className="absolute w-64 h-64 bg-white/3 rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-20 text-center">

          <div className="inline-flex items-center gap-2 bg-[#f0a500]/10 border border-[#f0a500]/20 text-[#f0a500] text-sm font-medium px-4 py-2 rounded-full mb-8">
            <span className="w-2 h-2 bg-[#f0a500] rounded-full animate-pulse" />
            10 000+ membres actifs sur TROK
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Échangez vos objets,<br />
            <span className="text-[#f0a500]">sans dépenser un centime</span>
          </h1>

          <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            TROK est la plateforme de troc qui vous permet d'échanger vos objets
            avec des milliers de membres. Simple, rapide et 100% gratuit.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 bg-[#f0a500] hover:bg-[#d4920a] text-white font-bold px-8 py-4 rounded-xl text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-[#f0a500]/30 active:scale-95"
            >
              Commencer gratuitement →
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 text-white hover:bg-white/10 font-semibold px-8 py-4 rounded-xl text-lg transition-all duration-300"
            >
              Se connecter
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 border-t border-white/10">
          <div className="max-w-5xl mx-auto px-6 py-8 flex flex-wrap justify-center gap-12 md:gap-20">
            {STATS.map(stat => (
              <div key={stat.label} className="text-center">
                <p className="text-[#f0a500] font-bold text-3xl md:text-4xl">{stat.value}</p>
                <p className="text-white/50 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1b2d45]">Pourquoi choisir TROK ?</h2>
          <p className="text-gray-500 mt-3 text-lg">Tout ce dont vous avez besoin pour échanger en toute confiance</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map(f => (
            <div
              key={f.title}
              className="bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:border-[#f0a500]/30 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="text-4xl mb-5 group-hover:scale-110 transition-transform duration-300">{f.icon}</div>
              <h3 className="font-bold text-[#1b2d45] text-xl mb-3">{f.title}</h3>
              <p className="text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="bg-[#1b2d45] py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12">Comment ça marche ?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Créez votre compte', desc: 'Inscrivez-vous gratuitement en moins de 2 minutes.' },
              { step: '02', title: 'Publiez une annonce', desc: 'Ajoutez vos objets avec photos et description.' },
              { step: '03', title: 'Échangez !', desc: 'Trouvez un accord avec un membre et réalisez votre troc.' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 bg-[#f0a500]/10 border border-[#f0a500]/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-[#f0a500] font-bold text-lg">{item.step}</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1b2d45] mb-4">
            Prêt à commencer à troquer ?
          </h2>
          <p className="text-gray-500 mb-8 text-lg">
            Rejoignez des milliers de membres et donnez une seconde vie à vos objets.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-[#1b2d45] hover:bg-[#243d5c] text-white font-bold px-10 py-4 rounded-xl text-lg transition-all duration-300 hover:shadow-xl active:scale-95"
          >
            Créer mon compte gratuit →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6 px-6 text-center text-gray-400 text-sm">
        © 2026 TROK — La plateforme d'échange simple et gratuite
      </footer>
    </div>
  )
}
