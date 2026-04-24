'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { signIn } from 'next-auth/react'
import { Eye, EyeClosed, LockKeyhole, Mail } from 'lucide-react'
import logo from '@/assets/logo_trok.png'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm]             = useState({ email: '', password: '' })
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused]       = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    if (res?.error) {
      setError('Email ou mot de passe incorrect')
      setLoading(false)
      return
    }

    router.push('/catalogue')
  }

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  return (
    <div className="min-h-screen flex">

      {/* Panneau gauche — branding */}
      <div className="hidden md:flex w-1/2 bg-[#1b2d45] flex-col justify-center items-center gap-8 px-12 relative overflow-hidden">

        <div className="absolute w-96 h-96 bg-[#f0a500]/10 rounded-full -top-20 -left-20" />
        <div className="absolute w-64 h-64 bg-[#f0a500]/10 rounded-full -bottom-10 -right-10" />

        <Image
          src={logo}
          alt="TROK"
          width={288}
          className="drop-shadow-xl relative z-10 hover:scale-105 transition-transform duration-500"
        />

        <div className="relative z-10 text-center">
          <p className="text-white/70 text-lg leading-relaxed">
            La plateforme d'accord & d'échange
          </p>
          <span className="text-[#f0a500] font-semibold text-xl">
            simple, rapide et fiable.
          </span>
        </div>

        <div className="relative z-10 flex gap-8 mt-4">
          {[
            { value: '10K+', label: 'Utilisateurs' },
            { value: '50K+', label: 'Échanges' },
            { value: '4.9★', label: 'Note' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-[#f0a500] font-bold text-2xl">{stat.value}</p>
              <p className="text-white/50 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Panneau droit — formulaire */}
      <div className="flex-1 flex flex-col justify-center items-center bg-gray-50 px-8">

        <div className="md:hidden mb-8">
          <Image src={logo} alt="TROK" width={192} />
        </div>

        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">

          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-[#1b2d45]">Connexion</h2>
            <p className="text-gray-400 text-sm mt-1">Accède à ton espace TROK</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-4.75a.75.75 0 001.5 0V8.75a.75.75 0 00-1.5 0v4.5zm.75-7a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className={`text-sm font-medium transition-colors duration-200 ${focused === 'email' ? 'text-[#f0a500]' : 'text-gray-600'}`}>
                Email
              </label>
              <div className={`flex items-center border rounded-lg px-4 transition-all duration-200 ${focused === 'email' ? 'border-[#f0a500] ring-2 ring-[#f0a500]/30' : 'border-gray-200'}`}>
                <span className="mr-2 text-gray-400"><Mail size={18} /></span>
                <input
                  type="email"
                  placeholder="exemple@email.com"
                  value={form.email}
                  onChange={set('email')}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused('')}
                  className="w-full py-2.5 focus:outline-none bg-transparent text-sm"
                  required
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div className="flex flex-col gap-1">
              <label className={`text-sm font-medium transition-colors duration-200 ${focused === 'password' ? 'text-[#f0a500]' : 'text-gray-600'}`}>
                Mot de passe
              </label>
              <div className={`flex items-center border rounded-lg px-4 transition-all duration-200 ${focused === 'password' ? 'border-[#f0a500] ring-2 ring-[#f0a500]/30' : 'border-gray-200'}`}>
                <span className="mr-2 text-gray-400"><LockKeyhole size={18} /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused('')}
                  className="w-full py-2.5 focus:outline-none bg-transparent text-sm flex-1"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="text-gray-400 hover:text-[#f0a500] transition-colors ml-2 cursor-pointer"
                >
                  {showPassword ? <Eye size={18} /> : <EyeClosed size={18} />}
                </button>
              </div>
            </div>

            <div className="text-right">
              <a href="#" className="text-sm text-[#f0a500] hover:underline">
                Mot de passe oublié ?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#f0a500] hover:bg-[#d4920a] disabled:opacity-70 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 mt-2 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#f0a500]/30 active:scale-95"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Connexion en cours...
                </>
              ) : (
                'Se connecter →'
              )}
            </button>

          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Pas encore de compte ?{' '}
            <Link href="/register" className="text-[#1b2d45] font-semibold hover:underline">
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
