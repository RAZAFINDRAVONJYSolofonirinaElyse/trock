'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const STATUS_BADGE: Record<string, { label: string; color: string }> = {
  active:   { label: 'Actif',    color: 'bg-green-100 text-green-800' },
  exchanged:{ label: 'Échangé',  color: 'bg-gray-100 text-gray-600' },
  closed:   { label: 'Fermé',    color: 'bg-red-100 text-red-700' },
}

export default function MyItemsPage() {
  const router = useRouter()
  const [items, setItems]   = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/items/mine')
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        return r.json()
      })
      .then(setItems)
      .catch(err => {
        console.error('Failed to load items:', err)
        setItems([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const deleteItem = async (id: string) => {
    if (!confirm('Supprimer cette annonce définitivement ?')) return

    const response = await fetch(`/api/items/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })

    if (!response.ok) {
      const body = await response.json().catch(() => ({ error: 'Échec de la suppression' }))
      alert(body.error || 'Impossible de supprimer cet article.')
      return
    }

    setItems(prev => prev.filter(i => i.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Mes annonces</h1>
        {/* <Link href="/items/new" className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700">
          + Publier
        </Link> */}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-gray-400 mb-4">Vous n'avez aucune annonce pour l'instant</p>
          <Link href="/items/new" className="text-indigo-600 font-medium hover:underline">
            Publier votre premier article
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => {
            const badge  = STATUS_BADGE[item.status] || STATUS_BADGE.active
            const image  = item.images?.find((i: any) => i.isPrimary) || item.images?.[0]
            return (
              <div key={item.id} className="flex items-center gap-4 border rounded-xl p-4 hover:bg-gray-50">
                <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                  {image && <img src={image.path} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs text-gray-400">{item.category}</span>
                  </div>
                  <p className="font-medium text-gray-900 truncate">{item.title}</p>
                  <p className="text-xs text-gray-400 truncate">{item.description}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link
                    href={`/items/${item.id}`}
                    className="text-xs border rounded-lg px-3 py-1.5 hover:bg-gray-100"
                  >
                    Voir
                  </Link>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="text-xs border border-red-200 text-red-600 rounded-lg px-3 py-1.5 hover:bg-red-50"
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