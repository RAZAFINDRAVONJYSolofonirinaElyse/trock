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
      .then(r => { if (!r.ok) throw new Error(); return r.json() })
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="h-80 bg-gray-100 rounded-2xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-6 bg-gray-100 rounded-xl w-1/3 animate-pulse" />
          <div className="h-10 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  )
  if (!item) return <div className="text-center py-20 text-gray-400">Article introuvable</div>

  const isOwner = session?.user?.id === item.userId
  const images  = item.images || []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Galerie */}
        <div>
          <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50 h-80 mb-3 shadow-sm">
            {images.length > 0 ? (
              <img src={images[imgIdx]?.path} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-200 gap-3">
                <span className="text-5xl">📷</span>
                <span className="text-sm text-gray-300">Pas de photo</span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: any, i: number) => (
                <button
                  key={img.id} type="button"
                  onClick={() => setImgIdx(i)}
                  className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-150
                    ${i === imgIdx ? 'border-[#f0a500] shadow-md shadow-[#f0a500]/20' : 'border-transparent hover:border-gray-200'}`}
                >
                  <img src={img.path} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Infos */}
        <div>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className={`text-xs px-3 py-1 rounded-full font-semibold
              ${item.type === 'offer' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-[#f0a500]/10 text-[#f0a500] border border-[#f0a500]/20'}`}>
              {item.type === 'offer' ? 'Offre' : 'Demande'}
            </span>
            <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">{CONDITION_LABEL[item.condition]}</span>
            <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">{item.category}</span>
          </div>

          <h1 className="text-2xl font-bold text-[#1b2d45] mb-3">{item.title}</h1>
          <p className="text-gray-500 leading-relaxed mb-5 text-sm">{item.description}</p>

          {item.wantedDescription && (
            <div className="bg-[#1b2d45]/5 border border-[#1b2d45]/10 rounded-xl p-4 mb-5">
              <p className="text-sm font-semibold text-[#1b2d45] mb-1.5">Veut en échange :</p>
              <p className="text-sm text-gray-600">{item.wantedDescription}</p>
              {item.wantedCategory && (
                <span className="inline-block mt-2 text-xs bg-[#f0a500]/10 text-[#f0a500] px-2.5 py-1 rounded-full font-medium">
                  {item.wantedCategory}
                </span>
              )}
            </div>
          )}

          {/* Vendeur */}
          <Link
            href={`/users/${item.userId}`}
            className="flex items-center gap-3 border border-gray-100 rounded-xl p-3.5 hover:bg-gray-50 hover:border-gray-200 mb-5 transition-all duration-150 group"
          >
            <div className="w-11 h-11 rounded-xl bg-[#1b2d45] flex items-center justify-center text-white font-bold text-sm">
              {item.user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-[#1b2d45] text-sm">{item.user?.name}</p>
              <p className="text-xs text-gray-400 group-hover:text-[#f0a500] transition-colors">Voir le profil →</p>
            </div>
          </Link>

          {/* Actions */}
          {!isOwner && session && (
            <div className="flex flex-col gap-2">
              {item.type === 'offer' && (
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="w-full bg-[#f0a500] hover:bg-[#d4920a] text-white py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-[#f0a500]/30"
                >
                  Proposer un échange
                </button>
              )}
              <button
                type="button"
                onClick={() => router.push(`/messages?recipient_id=${item.userId}&item_id=${item.id}`)}
                className="w-full border-2 border-[#1b2d45] text-[#1b2d45] py-2.5 rounded-xl font-semibold text-sm hover:bg-[#1b2d45] hover:text-white transition-all duration-200"
              >
                Contacter le vendeur
              </button>
            </div>
          )}

          {isOwner && (
            <div className="flex gap-2">
              <Link
                href={`/items/${id}/edit`}
                className="flex-1 text-center border border-gray-200 rounded-xl py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
              >
                Modifier
              </Link>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm('Supprimer cette annonce ?')) return
                  await fetch(`/api/items/${id}`, { method: 'DELETE' })
                  router.push('/my-items')
                }}
                className="flex-1 border border-red-100 text-red-500 rounded-xl py-2.5 text-sm font-medium hover:bg-red-50 transition-colors"
              >
                Supprimer
              </button>
            </div>
          )}

          {!session && (
            <Link
              href="/login"
              className="block text-center w-full bg-[#f0a500] hover:bg-[#d4920a] text-white py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-[#f0a500]/30"
            >
              Se connecter pour échanger
            </Link>
          )}
        </div>
      </div>

      {showModal && <ProposalModal wantedItem={item} onClose={() => setShowModal(false)} />}
    </div>
  )
}
