import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const userId = session.user.id

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
    include: {
      userOne:  { select: { id: true, name: true, avatar: true } },
      userTwo:  { select: { id: true, name: true, avatar: true } },
      item:     { select: { id: true, title: true } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      _count: {
        select: {
          messages: { where: { senderId: { not: userId }, readAt: null } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const enriched = conversations.map(conv => ({
    ...conv,
    otherUser:   conv.userOneId === userId ? conv.userTwo : conv.userOne,
    lastMessage: conv.messages[0] || null,
    unreadCount: conv._count.messages,
  }))

  return NextResponse.json(enriched)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const { recipientId, itemId } = await req.json()
  const userId = session.user.id

  const [userOneId, userTwoId] = userId < recipientId
    ? [userId, recipientId]
    : [recipientId, userId]

  const conversation = await prisma.conversation.upsert({
    where:  { userOneId_userTwoId: { userOneId, userTwoId } },
    create: { userOneId, userTwoId, itemId: itemId || null },
    update: {},
    include: {
      userOne: { select: { id: true, name: true } },
      userTwo: { select: { id: true, name: true } },
      item:    { select: { id: true, title: true } },
      messages: { include: { sender: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } },
    },
  })

  return NextResponse.json(conversation)
}