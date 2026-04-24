'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { pusherClient } from '@/lib/pusher-client'

interface Message {
  id: string
  body: string
  senderId: string
  sender: { id: string; name: string }
  createdAt: string
}

interface Props {
  conversationId: string
  initialMessages: Message[]
}

export default function ChatBox({ conversationId, initialMessages }: Props) {
  const { data: session }   = useSession()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput]       = useState('')
  const [sending, setSending]   = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const addIncomingMessage = (message: Message) => {
    setMessages(prev => {
      if (prev.some(m => m.id === message.id)) return prev

      const replaced = prev.map(m => {
        if (m.id.startsWith('temp-') && m.senderId === message.sender.id && m.body === message.body) {
          return message
        }
        return m
      })

      if (replaced.some(m => m.id === message.id)) return replaced
      return [...replaced, message]
    })
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    // Abonnement Pusher au channel de la conversation
    const channel = pusherClient.subscribe(`conversation-${conversationId}`)

    channel.bind('new-message', addIncomingMessage)

    return () => pusherClient.unsubscribe(`conversation-${conversationId}`)
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || sending || !session?.user) return
    setSending(true)

    const optimistic: Message = {
      id:        `temp-${Date.now()}`,
      body:      input,
      senderId:  session.user.id!,
      sender:    { id: session.user.id!, name: session.user.name! },
      createdAt: new Date().toISOString(),
    }

    setMessages(prev => [...prev, optimistic])
    setInput('')

    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ body: optimistic.body }),
      })
      const saved = await res.json()
      setMessages(prev => {
        const withoutTemp = prev.filter(m => m.id !== optimistic.id)
        if (withoutTemp.some(m => m.id === saved.id)) return withoutTemp
        return [...withoutTemp, saved]
      })
    } catch {
      setMessages(prev => prev.filter(m => m.id !== optimistic.id))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.map(msg => {
          const isMe = msg.senderId === session?.user?.id
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs px-4 py-2 rounded-2xl text-sm
                ${isMe ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-900 rounded-tl-sm'}`}>
                {msg.body}
                <p className={`text-xs mt-1 ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="border-t px-4 py-3 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Votre message..."
          className="flex-1 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <button type="submit" disabled={!input.trim() || sending}
          className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-40">
          Envoyer
        </button>
      </form>
    </div>
  )
}