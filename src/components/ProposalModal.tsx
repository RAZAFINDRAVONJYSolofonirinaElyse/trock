'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Item {
  id: string
  title: string
  images: { path: string; isPrimary: boolean }[]
}

interface ProposalModalProps {
  wantedItem: { id: string; title: string; type?: string; user: { name: string } }
  onClose: () => void
}

export default function ProposalModal({ wantedItem, onClose }: ProposalModalProps) {
  const router = useRouter()

  const [mode, setMode]                 = useState<'item' | 'free'>('item')
  const [myItems, setMyItems]           = useState<Item[]>([])
  const [selectedId, setSelectedId]     = useState<string>('')
  const [freeText, setFreeText]         = useState('')
  const [message, setMessage]           = useState('')
  const [loading, setLoading]           = useState(false)
  const [loadingItems, setLoadingItems] = useState(true)
  const [error, setError]               = useState('')
  const [success, setSuccess]           = useState(false)

  useEffect(() => {
    fetch('/api/items/mine')
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(items => setMyItems(items.filter((i: any) => i.status === 'active')))
      .catch(() => setMyItems([]))
      .finally(() => setLoadingItems(false))
  }, [])

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (mode === 'item' && !selectedId)    return setError('Veuillez sélectionner un article')
    if (mode === 'free' && !freeText.trim()) return setError('Décrivez ce que vous proposez')
    setLoading(true)
    setError('')

    try {
      const body: Record<string, any> = { wantedItemId: wantedItem.id }
      if (mode === 'item') body.offeredItemId      = selectedId
      else                 body.offeredDescription = freeText.trim()
      if (message.trim()) body.message = message.trim()

      const res = await fetch('/api/proposals', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Erreur') }
      setSuccess(true)
      setTimeout(() => { onClose(); router.push('/proposals') }, 1800)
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
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-[#1b2d45]">
              {wantedItem.type === 'demande' ? 'Répondre à cette demande' : 'Proposer un échange'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {wantedItem.type === 'demande' ? 'pour' : 'contre'}{' '}
              <span className="text-[#f0a500] font-medium">{wantedItem.title}</span>
              <span className="text-gray-200 mx-1">·</span>
              {wantedItem.user.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="px-6 py-12 text-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
            <h3 className="font-bold text-[#1b2d45] mb-1">Proposition envoyée !</h3>
            <p className="text-sm text-gray-400">Vous serez notifié de la réponse</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
            )}

            {/* Toggle mode */}
            <div>
              <label className="block text-sm font-semibold text-[#1b2d45] mb-2">
                {wantedItem.type === 'demande' ? 'Ce que vous pouvez offrir' : 'Ce que vous proposez en échange'}
              </label>
              <div className="flex gap-2 bg-gray-100 p-1 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => setMode('item')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200
                    ${mode === 'item' ? 'bg-white text-[#1b2d45] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Un de mes articles
                </button>
                <button
                  type="button"
                  onClick={() => setMode('free')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200
                    ${mode === 'free' ? 'bg-white text-[#1b2d45] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Description libre
                </button>
              </div>

              {mode === 'item' ? (
                loadingItems ? (
                  <div className="space-y-2">
                    {[1, 2].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
                  </div>
                ) : myItems.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
                    <p className="text-sm text-gray-400 mb-2">Vous n'avez aucun article actif</p>
                    <p className="text-xs text-gray-300 mb-3">Utilisez « Description libre » pour proposer sans publier</p>
                    <button
                      type="button"
                      onClick={() => setMode('free')}
                      className="text-sm text-[#f0a500] font-semibold hover:underline"
                    >
                      Décrire ce que j'offre →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {myItems.map(item => {
                      const img = item.images?.find(i => i.isPrimary) || item.images?.[0]
                      const selected = selectedId === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all duration-150
                            ${selected
                              ? 'border-[#f0a500] bg-[#f0a500]/5'
                              : 'border-gray-100 hover:border-[#f0a500]/40 hover:bg-gray-50'}`}
                        >
                          <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                            {img && <img src={img.path} className="w-full h-full object-cover" />}
                          </div>
                          <p className="font-medium text-sm text-[#1b2d45] truncate flex-1">{item.title}</p>
                          {selected && (
                            <div className="w-5 h-5 rounded-full bg-[#f0a500] flex items-center justify-center shrink-0">
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6L9 17l-5-5"/>
                              </svg>
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              ) : (
                <div>
                  <textarea
                    value={freeText}
                    onChange={e => setFreeText(e.target.value)}
                    placeholder="Ex: Je propose mon vélo de ville, excellent état, peu utilisé. Marque Trek, taille M..."
                    rows={4}
                    maxLength={600}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] resize-none transition-all"
                  />
                  <p className="text-xs text-gray-300 text-right mt-1">{freeText.length}/600</p>
                  <p className="text-xs text-gray-400 mt-1 bg-[#f0a500]/5 border border-[#f0a500]/10 rounded-lg px-3 py-2">
                    Pas besoin de publier une annonce — décrivez simplement ce que vous avez à offrir.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1b2d45] mb-1.5">
                Message <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Présentez votre offre, proposez un lieu d'échange..."
                rows={3}
                maxLength={500}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#f0a500]/30 focus:border-[#f0a500] resize-none transition-all"
              />
              <p className="text-xs text-gray-300 text-right mt-1">{message.length}/500</p>
            </div>

            <div className="flex gap-3 pt-1">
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
                className="flex-1 bg-[#f0a500] hover:bg-[#d4920a] text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-all duration-200 hover:shadow-md hover:shadow-[#f0a500]/30"
              >
                {loading ? 'Envoi...' : 'Envoyer la proposition'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
