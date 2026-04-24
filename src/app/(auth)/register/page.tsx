'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Eye, EyeClosed, LockKeyhole, Mail, User } from 'lucide-react'
import logo from '@/assets/logo_trok.png'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm]             = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [focused, setFocused]       = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [step, setStep]             = useState(1)
  const [success, setSuccess]       = useState(false)

  const handleChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleNext = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStep(2)
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas')
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Erreur lors de l\'inscription')
      setLoading(false)
      return
    }

    setSuccess(true)
    setTimeout(() => router.push('/login'), 2000)
  }

  const passwordStrength = () => {
    const p = form.password
    if (p.length === 0) return null
    if (p.length < 6)  return { label: 'Faible', color: 'bg-red-400',    width: 'w-1/3' }
    if (p.length < 10) return { label: 'Moyen',  color: 'bg-yellow-400', width: 'w-2/3' }
    return               { label: 'Fort',   color: 'bg-green-400',  width: 'w-full' }
  }

  const strength = passwordStrength()

  const inputWrap = (name: string) =>
    `flex items-center border rounded-lg px-4 transition-all duration-200 ${
      focused === name ? 'border-[#f0a500] ring-2 ring-[#f0a500]/30' : 'border-gray-200'
    }`

  const labelCls = (name: string) =>
    `text-sm font-medium transition-colors duration-200 ${
      focused === name ? 'text-[#f0a500]' : 'text-gray-600'
    }`

  return (
    <div className="min-h-screen flex">

      {/* Panneau gauche */}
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
            Rejoins la communauté TROK
          </p>
          <span className="text-[#f0a500] font-semibold text-xl">
            et commence à échanger dès aujourd'hui.
          </span>
        </div>

        {/* Indicateur d'étapes */}
        <div className="relative z-10 flex flex-col gap-4 w-64 mt-2">
          {[
            { num: 1, label: 'Tes informations personnelles' },
            { num: 2, label: 'Ton mot de passe' },
          ].map(s => (
            <div key={s.num} className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                step > s.num  ? 'bg-[#f0a500] text-white' :
                step === s.num ? 'bg-[#f0a500] text-white' :
                'bg-white/10 text-white/40'
              }`}>
                {step > s.num ? '✓' : s.num}
              </div>
              <p className={`text-sm transition-colors duration-300 ${step >= s.num ? 'text-white' : 'text-white/30'}`}>
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Panneau droit */}
      <div className="flex-1 flex flex-col justify-center items-center bg-gray-50 px-8">

        <div className="md:hidden mb-8">
          <Image src={logo} alt="TROK" width={192} />
        </div>

        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">

          {success ? (
            <div className="py-8 text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1b2d45] mb-2">Compte créé !</h3>
              <p className="text-sm text-gray-400">Redirection vers la connexion…</p>
            </div>
          ) : (
          <>
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-[#1b2d45]">Créer un compte</h2>
            <p className="text-gray-400 text-sm mt-1">
              Étape {step} sur 2 — {step === 1 ? 'Tes informations' : 'Ton mot de passe'}
            </p>
          </div>

          {/* Barre de progression */}
          <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6">
            <div
              className={`bg-[#f0a500] h-1.5 rounded-full transition-all duration-500 ${step === 1 ? 'w-1/2' : 'w-full'}`}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-4.75a.75.75 0 001.5 0V8.75a.75.75 0 00-1.5 0v4.5zm.75-7a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* ÉTAPE 1 */}
          {step === 1 && (
            <form onSubmit={handleNext} className="flex flex-col gap-4">

              {/* Nom */}
              <div className="flex flex-col gap-1">
                <label className={labelCls('name')}>Nom complet</label>
                <div className={inputWrap('name')}>
                  <span className="mr-2 text-gray-400"><User size={18} /></span>
                  <input
                    type="text"
                    placeholder="Jean Dupont"
                    value={form.name}
                    onChange={handleChange('name')}
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused('')}
                    className="w-full py-2.5 focus:outline-none bg-transparent text-sm"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label className={labelCls('email')}>Email</label>
                <div className={inputWrap('email')}>
                  <span className="mr-2 text-gray-400"><Mail size={18} /></span>
                  <input
                    type="email"
                    placeholder="exemple@email.com"
                    value={form.email}
                    onChange={handleChange('email')}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                    className="w-full py-2.5 focus:outline-none bg-transparent text-sm"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#f0a500] hover:bg-[#d4920a] text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 mt-2 hover:shadow-lg hover:shadow-[#f0a500]/30 active:scale-95"
              >
                Suivant →
              </button>
            </form>
          )}

          {/* ÉTAPE 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">

              {/* Mot de passe */}
              <div className="flex flex-col gap-1">
                <label className={labelCls('password')}>Mot de passe</label>
                <div className={inputWrap('password')}>
                  <span className="mr-2 text-gray-400"><LockKeyhole size={18} /></span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange('password')}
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

                {/* Jauge de force */}
                {strength && (
                  <div className="mt-1">
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div className={`${strength.color} ${strength.width} h-1.5 rounded-full transition-all duration-300`} />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Force : <span className="font-medium">{strength.label}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Confirmation */}
              <div className="flex flex-col gap-1">
                <label className={labelCls('confirm')}>Confirmer le mot de passe</label>
                <div className={inputWrap('confirm')}>
                  <span className="mr-2 text-gray-400"><LockKeyhole size={18} /></span>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.confirm}
                    onChange={handleChange('confirm')}
                    onFocus={() => setFocused('confirm')}
                    onBlur={() => setFocused('')}
                    className="w-full py-2.5 focus:outline-none bg-transparent text-sm flex-1"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(v => !v)}
                    className="text-gray-400 hover:text-[#f0a500] transition-colors ml-2 cursor-pointer"
                  >
                    {showConfirm ? <Eye size={18} /> : <EyeClosed size={18} />}
                  </button>
                </div>

                {form.confirm.length > 0 && (
                  <p className={`text-xs mt-1 ${form.password === form.confirm ? 'text-green-500' : 'text-red-400'}`}>
                    {form.password === form.confirm ? '✓ Les mots de passe correspondent' : '✗ Ne correspondent pas'}
                  </p>
                )}
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => { setStep(1); setError('') }}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-500 hover:border-[#1b2d45] hover:text-[#1b2d45] font-semibold rounded-lg cursor-pointer transition-all duration-300 active:scale-95"
                >
                  ← Retour
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-[#f0a500] hover:bg-[#d4920a] disabled:opacity-70 text-white font-semibold rounded-lg cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-[#f0a500]/30 active:scale-95 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Création...
                    </>
                  ) : "S'inscrire ✓"}
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-gray-400 mt-6">
            Déjà un compte ?{' '}
            <Link href="/login" className="text-[#1b2d45] font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
          </>
          )}
        </div>
      </div>
    </div>
  )
}
