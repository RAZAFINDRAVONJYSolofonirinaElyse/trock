'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function MessagesPage() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const [convs, setConvs]   = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const recipientId = searchParams.get('recipient_id')
    const itemId      = searchParams.get('item_id')

    const init = async () => {
      if (recipientId) {
        const res  = await fetch('/api/conversations', {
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

  if (loading) return (
    <div className="space-y-3">
      {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1b2d45]">Messages</h1>
        <p className="text-sm text-gray-400 mt-0.5">{convs.length} conversation{convs.length !== 1 ? 's' : ''}</p>
      </div>

      {convs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
          <div className="text-4xl mb-3">💬</div>
          <p className="text-gray-500 font-medium mb-1">Aucune conversation</p>
          <p className="text-sm text-gray-300">Contactez un vendeur depuis une annonce pour démarrer</p>
        </div>
      ) : (
        <div className="space-y-2">
          {convs.map(conv => {
            const hasUnread = conv.unreadCount > 0
            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className={`flex items-center gap-4 rounded-2xl p-4 hover:shadow-md transition-all duration-200 group border ${
                  hasUnread
                    ? 'bg-[#fff8ec] border-[#f0a500]/30 hover:border-[#f0a500]/50'
                    : 'bg-white border-gray-100 hover:shadow-gray-100 hover:border-gray-200'
                }`}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${hasUnread ? 'bg-[#f0a500]' : 'bg-[#1b2d45]'}`}>
                  {conv.otherUser?.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className={`text-sm ${hasUnread ? 'font-bold text-[#1b2d45]' : 'font-semibold text-[#1b2d45]'}`}>
                      {conv.otherUser?.name}
                    </p>
                    {conv.lastMessage && (
                      <p className={`text-xs ${hasUnread ? 'text-[#f0a500] font-semibold' : 'text-gray-400'}`}>
                        {new Date(conv.lastMessage.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                  {conv.item && (
                    <p className="text-xs text-[#f0a500] truncate mb-0.5 font-medium">Re: {conv.item.title}</p>
                  )}
                  {conv.lastMessage && (
                    <p className={`text-xs truncate ${hasUnread ? 'text-[#1b2d45] font-medium' : 'text-gray-400'}`}>
                      {conv.lastMessage.body}
                    </p>
                  )}
                </div>
                {hasUnread && (
                  <span className="bg-[#f0a500] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shrink-0">
                    {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
