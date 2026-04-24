'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function MessagesPage() {
  const router        = useRouter()
  const searchParams  = useSearchParams()
  const [convs, setConvs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Démarrer une nouvelle conv si recipient_id dans l'URL
    const recipientId = searchParams.get('recipient_id')
    const itemId      = searchParams.get('item_id')

    const init = async () => {
      if (recipientId) {
        const res = await fetch('/api/conversations', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ recipientId, itemId }),
        })
        const conv = await res.json()
        router.replace(`/messages/${conv.id}`)
        return
      }

      const res = await fetch('/api/conversations')
      setConvs(await res.json())
      setLoading(false)
    }

    init()
  }, [])

  if (loading) return <div className="animate-pulse h-64 bg-gray-100 rounded-xl" />

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Messages</h1>

      {convs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-gray-400 mb-2">Aucune conversation</p>
          <p className="text-sm text-gray-300">Contactez un vendeur depuis une annonce pour démarrer</p>
        </div>
      ) : (
        <div className="space-y-2">
          {convs.map(conv => (
            <Link
              key={conv.id}
              href={`/messages/${conv.id}`}
              className="flex items-center gap-4 border rounded-xl p-4 hover:bg-gray-50 transition"
            >
              <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold shrink-0">
                {conv.otherUser?.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <p className="font-medium text-gray-900 text-sm">{conv.otherUser?.name}</p>
                  {conv.lastMessage && (
                    <p className="text-xs text-gray-400">
                      {new Date(conv.lastMessage.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  )}
                </div>
                {conv.item && (
                  <p className="text-xs text-indigo-600 truncate mb-0.5">Re: {conv.item.title}</p>
                )}
                {conv.lastMessage && (
                  <p className="text-xs text-gray-400 truncate">{conv.lastMessage.body}</p>
                )}
              </div>
              {conv.unreadCount > 0 && (
                <span className="bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                  {conv.unreadCount}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}