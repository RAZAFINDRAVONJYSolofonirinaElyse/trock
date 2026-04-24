'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import ProposalModal from '@/components/ProposalModal'

const CONDITION_LABEL: Record<string, string> = {
  new: 'Neuf', good: 'Bon état', used: 'Usagé', damaged: 'Abîmé'
}

export default function ItemDetailPage() {
  const { id }              = useParams<{ id: string }>()
  const { data: session }   = useSession()
  const router              = useRouter()
  const [item, setItem]     = useState<any>(null)
  const [imgIdx, setImgIdx] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/items/${id}`)
      .then(r => {
        if (!r.ok) throw new Error(`API error: ${r.status}`)
        return r.json()
      })
      .then(setItem)
      .catch(err => {
        console.error('Failed to load item:', err)
        setItem(null)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="animate-pulse h-96 bg-gray-100 rounded-xl" />
  if (!item)   return <div className="text-center py-20 text-gray-400">Article introuvable</div>

  const isOwner = session?.user?.id === item.userId
  const images  = item.images || []

  const contactSeller = () => {
    router.push(`/messages?recipient_id=${item.userId}&item_id=${item.id}`)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Galerie photos */}
        <div>
          <div className="border rounded-xl overflow-hidden bg-gray-50 h-80 mb-3">
            {images.length > 0 ? (
              <img
                src={images[imgIdx]?.path}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                Pas de photo
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: any, i: number) => (
                <button
                  key={img.id}
                  onClick={() => setImgIdx(i)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition
                    ${i === imgIdx ? 'border-indigo-500' : 'border-transparent'}`}
                >
                  <img src={img.path} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Infos article */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs px-3 py-1 rounded-full font-medium
              ${item.type === 'offer' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
              {item.type === 'offer' ? 'Offre' : 'Demande'}
            </span>
            <span className="text-xs text-gray-400">{CONDITION_LABEL[item.condition]}</span>
            <span className="text-xs text-gray-400">· {item.category}</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h1>
          <p className="text-gray-600 leading-relaxed mb-4">{item.description}</p>

          {item.wantedDescription && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
              <p className="text-sm text-blue-700 font-medium mb-1">Veut en échange :</p>
              <p className="text-sm text-blue-800">{item.wantedDescription}</p>
              {item.wantedCategory && (
                <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  {item.wantedCategory}
                </span>
              )}
            </div>
          )}

          {/* Vendeur */}
          <Link href={`/users/${item.userId}`} className="flex items-center gap-3 border rounded-md p-3 hover:bg-gray-50 mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">
              {item.user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-sm">{item.user?.name}</p>
              <p className="text-xs text-gray-400">Voir le profil</p>
            </div>
          </Link>

          {/* Actions */}
          {!isOwner && session && (
            <div className="flex flex-col gap-2">
              {item.type === 'offer' && (
                <button
                  onClick={() => setShowModal(true)}
                  className="w-full bg-indigo-600 text-white py-3 rounded-md font-medium hover:bg-indigo-700 transition"
                >
                  Proposer un échange
                </button>
              )}
              <button
                onClick={contactSeller}
                className="w-full border-2 border-indigo-600 text-indigo-600 py-2.5 rounded-md font-medium hover:bg-indigo-50 transition"
              >
                Contacter le vendeur
              </button>
            </div>
          )}

          {isOwner && (
            <div className="flex gap-2">
              <Link href={`/items/${id}/edit`} className="flex-1 text-center border rounded-md py-2.5 text-sm hover:bg-gray-50">
                Modifier
              </Link>
              <button
                onClick={async () => {
                  if (!confirm('Supprimer cette annonce ?')) return
                  await fetch(`/api/items/${id}`, { method: 'DELETE' })
                  router.push('/my-items')
                }}
                className="flex-1 border border-red-200 text-red-600 rounded-xl py-2.5 text-sm hover:bg-red-50"
              >
                Supprimer
              </button>
            </div>
          )}

          {!session && (
            <Link href="/login" className="block text-center w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700">
              Se connecter pour échanger
            </Link>
          )}
        </div>
      </div>

      {showModal && (
        <ProposalModal
          wantedItem={item}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}