import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import ChatBox from '@/components/ChatBot'
import Link from 'next/link'

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const conv = await prisma.conversation.findUnique({
    where: { id },
    include: {
      userOne:  { select: { id: true, name: true } },
      userTwo:  { select: { id: true, name: true } },
      item:     { select: { id: true, title: true } },
      messages: {
        include: { sender: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!conv) redirect('/messages')

  const isMember = [conv.userOneId, conv.userTwoId].includes(session.user.id)
  if (!isMember) redirect('/messages')

  // Marquer les messages comme lus
  await prisma.message.updateMany({
    where: { conversationId: id, senderId: { not: session.user.id }, readAt: null },
    data:  { readAt: new Date() },
  })

  const otherUser = conv.userOneId === session.user.id ? conv.userTwo : conv.userOne

  return (
    <div className="flex flex-col h-[calc(100vh-100px)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b mb-4">
        <Link href="/messages" className="text-gray-400 hover:text-gray-600 text-sm">← Retour</Link>
        <div className="w-9 h-9 rounded-xl bg-[#1b2d45] flex items-center justify-center text-white font-bold text-sm">
          {otherUser.name[0].toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-[#1b2d45]">{otherUser.name}</p>
          {conv.item && (
            <Link href={`/items/${conv.item.id}`} className="text-xs text-[#f0a500] hover:underline font-medium">
              Re: {conv.item.title}
            </Link>
          )}
        </div>
      </div>

      {/* Chat — composant client */}
      <ChatBox conversationId={id} initialMessages={conv.messages as any} />
    </div>
  )
}