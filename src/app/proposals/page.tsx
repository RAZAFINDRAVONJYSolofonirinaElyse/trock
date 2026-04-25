'use client'

import { useState, useEffect } from 'react'

const STATUS: Record<string, { label: string; color: string }> = {
  pending:   { label: 'En attente',       color: 'bg-[#f0a500]/10 text-[#f0a500] border border-[#f0a500]/20' },
  accepted:  { label: 'Accepté',          color: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  rejected:  { label: 'Refusé',           color: 'bg-red-50 text-red-600 border border-red-100' },
  countered: { label: 'Contre-proposition', color: 'bg-[#1b2d45]/10 text-[#1b2d45] border border-[#1b2d45]/20' },
}

function CounterModal({ proposalId, onClose, onDone }: { proposalId: string; onClose: () => void; onDone: () => void }) {
  const [msg, setMsg]       = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!msg.trim()) return setError('Le message est requis')
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/proposals/${proposalId}/counter`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ counterMessage: msg.trim() }),
      })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Erreur') }
      onDone()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(27,45,69,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <h3 className="font-bold text-[#1b2d45] mb-1">Faire une contre-proposition</h3>
        <p className="text-xs text-gray-400 mb-4">Expliquez ce que vous souhaitez à la place</p>

        <form onSubmit={submit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-2.5 rounded-xl">{error}</div>
          )}
          <div>
            <textarea
              value={msg}
              onChange={e => setMsg(e.target.value)}
              placeholder="Ex: Je préfèrerais échanger contre une guitare acoustique ou une caméra GoPro..."
              rows={4}
              maxLength={500}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] resize-none transition-all"
            />
            <p className="text-xs text-gray-300 text-right mt-1">{msg.length}/500</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#1b2d45] hover:bg-[#243d5c] text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-all duration-200"
            >
              {loading ? 'Envoi...' : 'Envoyer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ProposalsPage() {
  const [data, setData]       = useState<{ sent: any[]; received: any[] }>({ sent: [], received: [] })
  const [tab, setTab]         = useState<'received' | 'sent'>('received')
  const [loading, setLoading] = useState(true)
  const [counterFor, setCounterFor] = useState<string | null>(null)

  const load = () => {
    fetch('/api/proposals')
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(setData)
      .catch(() => setData({ sent: [], received: [] }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    fetch('/api/proposals/seen', { method: 'PATCH' })
  }, [])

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
            {t === 'received' ? 'Reçues' : 'Envoyées'}{' '}
            <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${tab === t ? 'bg-[#f0a500]/10 text-[#f0a500]' : 'bg-gray-200 text-gray-500'}`}>
              {data[t]?.length || 0}
            </span>
            {(() => {
              const unseenCount = (data[t] || []).filter((p: any) =>
                t === 'received' ? !p.seenByRecipient : !p.seenBySender
              ).length
              return unseenCount > 0
                ? <span className="ml-1 text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-full">{unseenCount}</span>
                : null
            })()}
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
            const badge   = STATUS[p.status] || STATUS.pending
            const unseen  = tab === 'received' ? !p.seenByRecipient : !p.seenBySender
            return (
              <div key={p.id} className={`rounded-2xl p-5 hover:shadow-md transition-all duration-200 border ${
                unseen
                  ? 'bg-[#fff8ec] border-[#f0a500]/30 hover:shadow-[#f0a500]/10'
                  : 'bg-white border-gray-100 hover:shadow-gray-100'
              }`}>
                <div className="flex items-start gap-4">

                  {/* Images */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
                      {p.offeredItem?.images?.[0]
                        ? <img src={p.offeredItem.images[0].path} className="w-full h-full object-cover" />
                        : <span className="text-gray-300 text-xs text-center px-1">{p.offeredDescription ? '📝' : '📷'}</span>
                      }
                    </div>
                    <span className="text-[#f0a500] text-lg font-bold">⇄</span>
                    <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden">
                      {p.wantedItem?.images?.[0] && <img src={p.wantedItem.images[0].path} className="w-full h-full object-cover" />}
                    </div>
                  </div>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400 mb-1.5 flex items-center gap-2">
                      {tab === 'received'
                        ? `Proposition de ${p.sender?.name}`
                        : `Votre proposition à ${p.wantedItem?.user?.name}`}
                      {unseen && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#f0a500] bg-[#f0a500]/10 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-[#f0a500] rounded-full animate-pulse" />
                          Nouveau
                        </span>
                      )}
                    </p>
                    <p className="text-sm font-semibold text-[#1b2d45]">
                      {p.offeredItem
                        ? <span className="text-[#f0a500]">{p.offeredItem.title}</span>
                        : <span className="text-[#f0a500] italic">Description libre</span>
                      }
                      <span className="text-gray-300 mx-2">contre</span>
                      <span className="text-[#f0a500]">{p.wantedItem?.title}</span>
                    </p>

                    {/* Description libre */}
                    {p.offeredDescription && (
                      <p className="text-sm text-gray-500 mt-1.5 bg-gray-50 rounded-lg px-3 py-2 italic">
                        "{p.offeredDescription}"
                      </p>
                    )}

                    {/* Message initial */}
                    {p.message && (
                      <p className="text-sm text-gray-400 mt-1.5 italic bg-gray-50 rounded-lg px-3 py-1.5">"{p.message}"</p>
                    )}

                    {/* Contre-proposition reçue (visible par l'envoyeur) */}
                    {p.status === 'countered' && p.counterMessage && (
                      <div className="mt-2 bg-[#1b2d45]/5 border border-[#1b2d45]/10 rounded-xl px-3 py-2">
                        <p className="text-xs font-semibold text-[#1b2d45] mb-0.5">Contre-proposition :</p>
                        <p className="text-sm text-gray-600 italic">"{p.counterMessage}"</p>
                      </div>
                    )}
                  </div>

                  {/* Badge + Actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${badge.color}`}>
                      {badge.label}
                    </span>

                    {tab === 'received' && p.status === 'pending' && (
                      <div className="flex flex-col gap-1.5">
                        <div className="flex gap-1.5">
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
                        <button
                          type="button"
                          onClick={() => setCounterFor(p.id)}
                          className="text-xs border border-[#1b2d45]/20 text-[#1b2d45] px-3 py-1.5 rounded-xl hover:bg-[#1b2d45]/5 font-medium transition-colors text-center"
                        >
                          Contre-proposer
                        </button>
                      </div>
                    )}

                    {/* Si l'envoyeur a reçu une contre-prop, il peut accepter/refuser */}
                    {tab === 'sent' && p.status === 'countered' && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => action(p.id, 'accept')}
                          className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-semibold transition-colors"
                        >
                          Accepter quand même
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
              </div>
            )
          })}
        </div>
      )}

      {counterFor && (
        <CounterModal
          proposalId={counterFor}
          onClose={() => setCounterFor(null)}
          onDone={() => { setCounterFor(null); load() }}
        />
      )}
    </div>
  )
}
