'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CATEGORIES = ['Musique', 'Sport', 'Électronique', 'Vêtements', 'Maison', 'Photo', 'Livres', 'Autre']

export default function NewItemPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    title: '', description: '', category: 'Musique',
    condition: 'good', type: 'offer',
    wantedDescription: '', wantedCategory: '',
  })
  const [images, setImages]   = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5)
    setImages(files)
    setPreviews(files.map(f => URL.createObjectURL(f)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let imageUrls: string[] = []

      if (images.length > 0) {
        const uploadForm = new FormData()
        images.forEach(image => uploadForm.append('images', image))

        const uploadRes = await fetch('/api/uploads', {
          method: 'POST',
          body: uploadForm,
        })

        if (!uploadRes.ok) {
          const data = await uploadRes.json()
          throw new Error(data.error || 'Erreur lors de l\'upload des images')
        }

        const uploadData = await uploadRes.json()
        imageUrls = uploadData.imageUrls || []
      }

      const res = await fetch('/api/items', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, imageUrls }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erreur')
      }

      const item = await res.json()
      router.push(`/items/${item.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">Publier une annonce</h1>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Choix du type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Type d'annonce</label>
          <div className="grid grid-cols-2 gap-3">
            {([['offer', "J'offre quelque chose"], ['request', 'Je cherche quelque chose']] as const).map(([val, label]) => (
              <button
                key={val} type="button"
                onClick={() => setForm(f => ({ ...f, type: val }))}
                className={`py-3 rounded-xl border-2 text-sm font-medium transition
                  ${form.type === val
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-gray-200 text-gray-700 hover:border-indigo-300'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Titre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
          <input
            required value={form.title} onChange={set('title')}
            placeholder="Ex: Guitare acoustique Yamaha"
            className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea
            required value={form.description} onChange={set('description')}
            placeholder="État, caractéristiques, historique, dimensions..."
            rows={4}
            className="w-full border rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
          />
        </div>

        {/* Catégorie + Condition */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
            <select
              required value={form.category} onChange={set('category')}
              className="w-full border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">État *</label>
            <select
              required value={form.condition} onChange={set('condition')}
              className="w-full border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="new">Neuf</option>
              <option value="good">Bon état</option>
              <option value="used">Usagé</option>
              <option value="damaged">Abîmé</option>
            </select>
          </div>
        </div>

        {/* Ce que je veux en retour — offres uniquement */}
        {form.type === 'offer' && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <label className="block text-sm font-medium text-blue-800 mb-3">
              Vous avez quelque chose de précis en tête en retour ? <span className="font-normal">(optionnel)</span>
            </label>
            <input
              value={form.wantedDescription} onChange={set('wantedDescription')}
              placeholder="Ex: Vélo, appareil photo, console..."
              className="w-full border rounded-lg px-3 py-2 text-sm mb-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <select
              value={form.wantedCategory} onChange={set('wantedCategory')}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="">Toute catégorie</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        )}

        {/* Photos */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Photos <span className="text-gray-400 font-normal">(max 5)</span>
          </label>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl h-28 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition">
            <span className="text-gray-400 text-sm">Cliquez pour ajouter des photos</span>
            <span className="text-gray-300 text-xs mt-1">JPG, PNG — max 5 Mo chacune</span>
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleImages} />
          </label>
          {previews.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {previews.map((src, i) => (
                <div key={i} className="relative">
                  <img src={src} className="w-20 h-20 object-cover rounded-lg" />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-xs bg-indigo-600 text-white px-1.5 rounded">
                      Principale
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          {loading ? 'Publication en cours...' : 'Publier l\'annonce'}
        </button>
      </form>
    </div>
  )
}