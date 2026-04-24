'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Item {
  id: string
  title: string
  images: { path: string; isPrimary: boolean }[]
}

interface ProposalModalProps {
  wantedItem: { id: string; title: string; user: { name: string } }
  onClose: () => void
}

export default function ProposalModal({ wantedItem, onClose }: ProposalModalProps) {
  const { data: session } = useSession()
  const router            = useRouter()
  const [myItems, setMyItems]       = useState<Item[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [message, setMessage]       = useState('')
  const [loading, setLoading]       = useState(false)
  const [loadingItems, setLoadingItems] = useState(true)
  const [error, setError]           = useState('')
  const [success, setSuccess]       = useState(false)

  useEffect(() => {
    fetch('/api/items/mine')
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        return r.json()
      })
      .then(items => {
        // Filtrer les items actifs seulement
        setMyItems(items.filter((i: any) => i.status === 'active'))
      })
      .catch(err => {
        console.error('Failed to load items:', err)
        setMyItems([])
      })
      .finally(() => setLoadingItems(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedId) return setError('Veuillez sélectionner un article à proposer')
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/proposals', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          offeredItemId: selectedId,
          wantedItemId:  wantedItem.id,
          message:       message || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erreur lors de l\'envoi')
      }

      setSuccess(true)
      setTimeout(() => {
        onClose()
        router.push('/proposals')
      }, 1800)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    // Overlay
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="font-semibold text-gray-900">Proposer un échange</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              contre <span className="text-indigo-600">{wantedItem.title}</span>
              <span className="text-gray-300 mx-1">·</span>
              {wantedItem.user.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {success ? (
          // État succès
          <div className="px-6 py-12 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Proposition envoyée !</h3>
            <p className="text-sm text-gray-400">Vous serez notifié de la réponse</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>
            )}

            {/* Sélection de l'item à proposer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Quel article proposez-vous en échange ? *
              </label>

              {loadingItems ? (
                <div className="space-y-2">
                  {[1, 2].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
                </div>
              ) : myItems.length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
                  <p className="text-sm text-gray-400 mb-2">Vous n'avez aucun article actif</p>
                  <a
                    href="/items/new"
                    className="text-sm text-indigo-600 font-medium hover:underline"
                  >
                    Publiez votre premier article
                  </a>
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {myItems.map(item => {
                    const img = item.images?.find(i => i.isPrimary) || item.images?.[0]
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition
                          ${selectedId === item.id
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'}`}
                      >
                        <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                          {img && <img src={img.path} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 truncate">{item.title}</p>
                        </div>
                        {selectedId === item.id && (
                          <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center shrink-0">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 6L9 17l-5-5"/>
                            </svg>
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Message optionnel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Présentez votre article, proposez un lieu d'échange..."
                rows={3}
                maxLength={500}
                className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
              />
              <p className="text-xs text-gray-300 text-right mt-1">{message.length}/500</p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading || myItems.length === 0}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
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