'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const STATUS_BADGE: Record<string, { label: string; color: string }> = {
  active:   { label: 'Actif',   color: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  exchanged:{ label: 'Échangé', color: 'bg-gray-100 text-gray-500' },
  closed:   { label: 'Fermé',   color: 'bg-red-50 text-red-600 border border-red-100' },
}

export default function MyItemsPage() {
  const [items, setItems]     = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/items/mine')
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const deleteItem = async (id: string) => {
    if (!confirm('Supprimer cette annonce définitivement ?')) return
    const res = await fetch(`/api/items/${id}`, { method: 'DELETE', credentials: 'include' })
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: 'Échec de la suppression' }))
      alert(body.error || 'Impossible de supprimer cet article.')
      return
    }
    setItems(prev => prev.filter(i => i.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1b2d45]">Mes annonces</h1>
          <p className="text-sm text-gray-400 mt-0.5">{items.length} annonce{items.length !== 1 ? 's' : ''}</p>
        </div>
        {/* <Link
          href="/items/new"
          className="bg-[#f0a500] hover:bg-[#d4920a] text-white px-4 py-2.5 rounded-md text-sm font-semibold transition-all duration-200 hover:shadow-md hover:shadow-[#f0a500]/30"
        >
          + Publier
        </Link> */}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-gray-500 font-medium mb-2">Aucune annonce pour l'instant</p>
          <Link href="/items/new" className="text-[#f0a500] font-semibold hover:underline text-sm">
            Publier votre premier article →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => {
            const badge = STATUS_BADGE[item.status] || STATUS_BADGE.active
            const image = item.images?.find((i: any) => i.isPrimary) || item.images?.[0]
            return (
              <div key={item.id} className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md hover:shadow-gray-100 transition-all duration-200">
                <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                  {image
                    ? <img src={image.path} className="w-full h-full object-cover" alt={item.title} />
                    : <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl">📷</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs text-gray-300">{item.category}</span>
                  </div>
                  <p className="font-semibold text-[#1b2d45] truncate">{item.title}</p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{item.description}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link
                    href={`/items/${item.id}`}
                    className="text-xs border border-gray-200 text-gray-600 rounded-xl px-3 py-1.5 hover:bg-gray-50 font-medium transition-colors"
                  >
                    Voir
                  </Link>
                  <Link
                    href={`/items/${item.id}/edit`}
                    className="text-xs border border-[#1b2d45]/20 text-[#1b2d45] rounded-xl px-3 py-1.5 hover:bg-[#1b2d45]/5 font-medium transition-colors"
                  >
                    Modifier
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="text-xs border border-red-100 text-red-500 rounded-xl px-3 py-1.5 hover:bg-red-50 font-medium transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
