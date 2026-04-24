'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [form, setForm]     = useState({ name: '', bio: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  useEffect(() => {
    if (session?.user) setForm({ name: session.user.name || '', bio: '' })
  }, [session])

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/profile', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(form),
    })
    await update({ name: form.name })
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1b2d45]">Mon profil</h1>
        <p className="text-sm text-gray-400 mt-0.5">Gérez vos informations personnelles</p>
      </div>

      {/* Avatar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-6 flex items-center gap-5 shadow-sm">
        <div className="w-20 h-20 rounded-2xl bg-[#1b2d45] flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          {session?.user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-xl text-[#1b2d45]">{session?.user?.name}</p>
          <p className="text-sm text-gray-400 mt-0.5">{session?.user?.email}</p>
        </div>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-xl mb-5 text-sm font-medium flex items-center gap-2">
          <span>✓</span> Profil mis à jour avec succès
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <h2 className="font-semibold text-[#1b2d45] mb-5">Modifier mes informations</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Nom affiché</label>
            <input
              value={form.name} onChange={set('name')}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Bio</label>
            <textarea
              value={form.bio} onChange={set('bio')}
              placeholder="Parlez un peu de vous..."
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] resize-none transition-all"
            />
          </div>
          <button
            type="submit" disabled={saving}
            className="w-full bg-[#f0a500] hover:bg-[#d4920a] text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-50 transition-all duration-200 hover:shadow-md hover:shadow-[#f0a500]/30"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </form>
      </div>
    </div>
  )
}
