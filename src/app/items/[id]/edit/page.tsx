'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

const CATEGORIES = ['Musique', 'Sport', 'Électronique', 'Vêtements', 'Maison', 'Photo', 'Livres', 'Autre']

const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] transition-all'
const labelCls = 'block text-sm font-semibold text-gray-600 mb-1.5'

export default function EditItemPage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()

  const [form, setForm] = useState({
    title: '', description: '', category: 'Musique',
    condition: 'good', type: 'offer',
    wantedDescription: '', wantedCategory: '',
  })
  const [existingImages, setExistingImages] = useState<{ id: string; path: string; isPrimary: boolean }[]>([])
  const [newImages, setNewImages]       = useState<File[]>([])
  const [newPreviews, setNewPreviews]   = useState<string[]>([])
  const [loading, setLoading]           = useState(true)
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')

  useEffect(() => {
    fetch(`/api/items/${id}`)
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(item => {
        setForm({
          title:             item.title             || '',
          description:       item.description       || '',
          category:          item.category          || 'Musique',
          condition:         item.condition         || 'good',
          type:              item.type              || 'offer',
          wantedDescription: item.wantedDescription || '',
          wantedCategory:    item.wantedCategory    || '',
        })
        setExistingImages(item.images || [])
      })
      .catch(() => router.push('/my-items'))
      .finally(() => setLoading(false))
  }, [id])

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  const handleNewImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5)
    setNewImages(files)
    setNewPreviews(files.map(f => URL.createObjectURL(f)))
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      let imageUrls: string[] = []

      if (newImages.length > 0) {
        const uploadForm = new FormData()
        newImages.forEach(img => uploadForm.append('images', img))
        const uploadRes = await fetch('/api/uploads', { method: 'POST', body: uploadForm })
        if (!uploadRes.ok) { const d = await uploadRes.json(); throw new Error(d.error || 'Erreur upload') }
        const uploadData = await uploadRes.json()
        imageUrls = uploadData.imageUrls || []
      }

      const res = await fetch(`/api/items/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, imageUrls }),
      })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Erreur') }

      router.push(`/items/${id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="h-8 bg-gray-100 rounded-xl w-1/2 animate-pulse" />
      <div className="h-96 bg-gray-100 rounded-2xl animate-pulse" />
    </div>
  )

  const primaryImg = existingImages.find(i => i.isPrimary) || existingImages[0]

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6 flex items-center gap-3">
        <Link href={`/items/${id}`} className="text-gray-400 hover:text-gray-600 text-sm">← Retour</Link>
        <div>
          <h1 className="text-2xl font-bold text-[#1b2d45]">Modifier l'annonce</h1>
          <p className="text-sm text-gray-400 mt-0.5">Mettez à jour les informations de votre article</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl mb-5 text-sm">{error}</div>
      )}

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Type */}
          <div>
            <label className={labelCls}>Type d'annonce</label>
            <div className="grid grid-cols-2 gap-3">
              {([['offer', "J'offre quelque chose"], ['request', 'Je cherche quelque chose']] as const).map(([val, label]) => (
                <button
                  key={val} type="button"
                  onClick={() => setForm(f => ({ ...f, type: val }))}
                  className={`py-3 rounded-xl border-2 text-sm font-semibold transition-all duration-200
                    ${form.type === val
                      ? 'bg-[#f0a500] text-white border-[#f0a500] shadow-md shadow-[#f0a500]/20'
                      : 'border-gray-200 text-gray-600 hover:border-[#f0a500]/40 hover:text-[#1b2d45]'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Titre */}
          <div>
            <label className={labelCls}>Titre *</label>
            <input required value={form.title} onChange={set('title')} placeholder="Ex: Guitare acoustique Yamaha" className={inputCls} />
          </div>

          {/* Description */}
          <div>
            <label className={labelCls}>Description *</label>
            <textarea
              required value={form.description} onChange={set('description')}
              placeholder="État, caractéristiques, historique, dimensions..."
              rows={4} className={`${inputCls} resize-none`}
            />
          </div>

          {/* Catégorie + Condition */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Catégorie *</label>
              <select required value={form.category} onChange={set('category')} className={inputCls}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>État *</label>
              <select required value={form.condition} onChange={set('condition')} className={inputCls}>
                <option value="new">Neuf</option>
                <option value="good">Bon état</option>
                <option value="used">Usagé</option>
                <option value="damaged">Abîmé</option>
              </select>
            </div>
          </div>

          {/* Ce que je veux */}
          {form.type === 'offer' && (
            <div className="bg-[#1b2d45]/5 border border-[#1b2d45]/10 rounded-xl p-4">
              <label className="block text-sm font-semibold text-[#1b2d45] mb-3">
                Ce que vous souhaitez en retour <span className="font-normal text-gray-400">(optionnel)</span>
              </label>
              <input
                value={form.wantedDescription} onChange={set('wantedDescription')}
                placeholder="Ex: Vélo, appareil photo, console..."
                className="w-full border border-[#1b2d45]/20 bg-white rounded-xl px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] transition-all"
              />
              <select
                value={form.wantedCategory} onChange={set('wantedCategory')}
                className="w-full border border-[#1b2d45]/20 bg-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] transition-all"
              >
                <option value="">Toute catégorie</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}

          {/* Photos */}
          <div>
            <label className={labelCls}>
              Photos <span className="text-gray-400 font-normal">(max 5)</span>
            </label>

            {/* Photos existantes */}
            {existingImages.length > 0 && newPreviews.length === 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-400 mb-2">Photos actuelles</p>
                <div className="flex gap-2 flex-wrap">
                  {existingImages.map((img) => (
                    <div key={img.id} className="relative">
                      <img src={img.path} className="w-20 h-20 object-cover rounded-xl border-2 border-gray-100" alt="" />
                      {img.isPrimary && (
                        <span className="absolute bottom-1 left-1 text-[10px] bg-[#f0a500] text-white px-1.5 py-0.5 rounded-lg font-semibold">
                          Principale
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl h-24 cursor-pointer hover:border-[#f0a500] hover:bg-[#f0a500]/5 transition-all duration-200 group">
              <span className="text-gray-400 text-sm group-hover:text-[#f0a500] transition-colors">
                {existingImages.length > 0 ? 'Remplacer les photos' : 'Ajouter des photos'}
              </span>
              <span className="text-gray-300 text-xs mt-1">JPG, PNG — max 5 Mo chacune</span>
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleNewImages} />
            </label>

            {newPreviews.length > 0 && (
              <div className="flex gap-2 mt-3 flex-wrap">
                <div className="w-full mb-1">
                  <p className="text-xs text-[#f0a500] font-medium">Nouvelles photos (remplaceront les actuelles)</p>
                </div>
                {newPreviews.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} className="w-20 h-20 object-cover rounded-xl border-2 border-[#f0a500]/40" alt="" />
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 text-[10px] bg-[#f0a500] text-white px-1.5 py-0.5 rounded-lg font-semibold">
                        Principale
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Link
              href={`/items/${id}`}
              className="flex-1 text-center border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
            >
              Annuler
            </Link>
            <button
              type="submit" disabled={saving}
              className="flex-1 bg-[#f0a500] hover:bg-[#d4920a] text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-50 transition-all duration-200 hover:shadow-lg hover:shadow-[#f0a500]/30"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
