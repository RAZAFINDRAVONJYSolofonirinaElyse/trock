'use client'

import { useState, useEffect } from 'react'
import AuthGuard from '@/components/AuthGuard'
import ItemCard from '@/components/ItemCard'

const CATEGORIES = ['Tous les catégories', 'Musique', 'Sport', 'Électronique', 'Vêtements', 'Maison', 'Photo', 'Livres', 'Autre']

interface Item {
  id: string
  title: string
  description: string
  category: string
  condition: string
  type: string
  wantedDescription: string | null
  status: string
  user: { id: string; name: string; avatar: string | null }
  images: { id: string; path: string; isPrimary: boolean }[]
}

function CatalogueContent() {
  const [items, setItems]       = useState<Item[]>([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [type, setType]         = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search)   params.set('search', search)
    if (type)     params.set('type', type)
    if (category && category !== 'Tous') params.set('category', category)

    fetch(`/api/items?${params}`)
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        return r.json()
      })
      .then(data => setItems(data))
      .catch(err => {
        console.error('Failed to load items:', err)
        setItems([])
      })
      .finally(() => setLoading(false))
  }, [search, type, category])

  return (
    <div>
      {/* Hero */}
      <div className="text-center py-10 mb-6">
        <h1 className="text-4xl font-bold text-[#f0a500] mb-3">Échangez facilement</h1>
        <p className="text-gray-500 text-lg">Proposez ce que vous avez, obtenez ce que vous voulez</p>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Rechercher un article..."
          className="border border-gray-300 rounded-md px-4 py-2.5 flex-1 min-w-52 focus:outline-none focus:ring-2 focus:ring-[#f0a500]/40 focus:border-[#f0a500]"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded-md px-3 py-2.5 text-sm"
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option value="">Filtre par type</option>
          <option value="offer">Offres seulement</option>
          <option value="request">Demandes seulement</option>
        </select>
        <select
          className="border border-gray-300 rounded-md px-3 py-2.5 text-sm"
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Résultats */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="border border-gray-300 rounded-xl h-64 bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">Aucun article trouvé</p>
          <p className="text-sm">Modifiez vos filtres ou publiez le premier !</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => <ItemCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  )
}

export default function CataloguePage() {
  return (
    <AuthGuard>
      <CatalogueContent />
    </AuthGuard>
  )
}
