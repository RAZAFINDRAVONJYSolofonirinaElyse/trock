'use client'

import { useState, useEffect } from 'react'

const STATUS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Accepté',    color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Refusé',     color: 'bg-red-100 text-red-700' },
}

export default function ProposalsPage() {
  const [data, setData]     = useState<{ sent: any[]; received: any[] }>({ sent: [], received: [] })
  const [tab, setTab]       = useState<'received' | 'sent'>('received')
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/proposals')
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        return r.json()
      })
      .then(setData)
      .catch(err => {
        console.error('Failed to load proposals:', err)
        setData({ sent: [], received: [] })
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const action = async (id: string, act: 'accept' | 'reject') => {
    await fetch(`/api/proposals/${id}/${act}`, { method: 'PATCH' })
    load()
  }

  const proposals = data[tab]

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Mes échanges</h1>

      {/* Onglets */}
      <div className="flex gap-2 mb-6">
        {(['received', 'sent'] as const).map(t => (
          <button
            key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-xl text-sm font-medium transition
              ${tab === t ? 'bg-indigo-600 text-white' : 'border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
          >
            {t === 'received' ? 'Reçues' : 'Envoyées'} ({data[t]?.length || 0})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : proposals.length === 0 ? (
        <p className="text-center text-gray-400 py-16">Aucune proposition pour l'instant</p>
      ) : (
        <div className="space-y-4">
          {proposals.map((p: any) => {
            const badge = STATUS[p.status]
            return (
              <div key={p.id} className="border rounded-xl p-5 flex items-start gap-4">
                {/* Images des items */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden">
                    {p.offeredItem?.images?.[0] && (
                      <img src={p.offeredItem.images[0].path} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <span className="text-gray-300 text-xl">⇄</span>
                  <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden">
                    {p.wantedItem?.images?.[0] && (
                      <img src={p.wantedItem.images[0].path} className="w-full h-full object-cover" />
                    )}
                  </div>
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1">
                    {tab === 'received'
                      ? `Proposition de ${p.sender?.name}`
                      : `Votre proposition à ${p.wantedItem?.user?.name}`}
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    <span className="text-indigo-600">{p.offeredItem?.title}</span>
                    <span className="text-gray-400 mx-2">contre</span>
                    <span className="text-indigo-600">{p.wantedItem?.title}</span>
                  </p>
                  {p.message && (
                    <p className="text-sm text-gray-500 mt-1 italic">"{p.message}"</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${badge.color}`}>
                    {badge.label}
                  </span>
                  {tab === 'received' && p.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => action(p.id, 'accept')}
                        className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700"
                      >
                        Accepter
                      </button>
                      <button
                        onClick={() => action(p.id, 'reject')}
                        className="text-xs border border-red-200 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}