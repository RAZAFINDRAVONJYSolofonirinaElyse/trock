'use client'

import { useState, useEffect } from 'react'

const STATUS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'En attente', color: 'bg-[#f0a500]/10 text-[#f0a500] border border-[#f0a500]/20' },
  accepted: { label: 'Accepté',   color: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  rejected: { label: 'Refusé',    color: 'bg-red-50 text-red-600 border border-red-100' },
}

export default function ProposalsPage() {
  const [data, setData]     = useState<{ sent: any[]; received: any[] }>({ sent: [], received: [] })
  const [tab, setTab]       = useState<'received' | 'sent'>('received')
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/proposals')
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(setData)
      .catch(() => setData({ sent: [], received: [] }))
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1b2d45]">Mes échanges</h1>
        <p className="text-sm text-gray-400 mt-0.5">Gérez vos propositions d'échange</p>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {(['received', 'sent'] as const).map(t => (
          <button
            key={t} type="button" onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200
              ${tab === t
                ? 'bg-white text-[#1b2d45] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'}`}
          >
            {t === 'received' ? 'Reçues' : 'Envoyées'} <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${tab === t ? 'bg-[#f0a500]/10 text-[#f0a500]' : 'bg-gray-200 text-gray-500'}`}>{data[t]?.length || 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : proposals.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
          <div className="text-4xl mb-3">🤝</div>
          <p className="text-gray-500 font-medium">Aucune proposition pour l'instant</p>
        </div>
      ) : (
        <div className="space-y-3">
          {proposals.map((p: any) => {
            const badge = STATUS[p.status]
            return (
              <div key={p.id} className="bg-white border border-gray-100 rounded-2xl p-5 flex items-start gap-4 hover:shadow-md hover:shadow-gray-100 transition-all duration-200">
                {/* Images */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden">
                    {p.offeredItem?.images?.[0] && <img src={p.offeredItem.images[0].path} className="w-full h-full object-cover" />}
                  </div>
                  <span className="text-[#f0a500] text-lg font-bold">⇄</span>
                  <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden">
                    {p.wantedItem?.images?.[0] && <img src={p.wantedItem.images[0].path} className="w-full h-full object-cover" />}
                  </div>
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-400 mb-1.5">
                    {tab === 'received'
                      ? `Proposition de ${p.sender?.name}`
                      : `Votre proposition à ${p.wantedItem?.user?.name}`}
                  </p>
                  <p className="text-sm font-semibold text-[#1b2d45]">
                    <span className="text-[#f0a500]">{p.offeredItem?.title}</span>
                    <span className="text-gray-300 mx-2">contre</span>
                    <span className="text-[#f0a500]">{p.wantedItem?.title}</span>
                  </p>
                  {p.message && (
                    <p className="text-sm text-gray-400 mt-1.5 italic bg-gray-50 rounded-lg px-3 py-1.5">"{p.message}"</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${badge.color}`}>
                    {badge.label}
                  </span>
                  {tab === 'received' && p.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => action(p.id, 'accept')}
                        className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-semibold transition-colors"
                      >
                        Accepter
                      </button>
                      <button
                        type="button"
                        onClick={() => action(p.id, 'reject')}
                        className="text-xs border border-red-100 text-red-500 px-3 py-1.5 rounded-xl hover:bg-red-50 font-medium transition-colors"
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
