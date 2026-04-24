import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { pusherServer } from '@/lib/pusher'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const conversation = await prisma.conversation.findUnique({ where: { id } })
  if (!conversation) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })

  const isMember = [conversation.userOneId, conversation.userTwoId].includes(session.user.id)
  if (!isMember) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

  // Marquer les messages reçus comme lus
  await prisma.message.updateMany({
    where: { conversationId: id, senderId: { not: session.user.id }, readAt: null },
    data:  { readAt: new Date() },
  })

  const messages = await prisma.message.findMany({
    where:   { conversationId: id },
    include: { sender: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json(messages)
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const { body } = await req.json()
  if (!body?.trim()) return NextResponse.json({ error: 'Message vide' }, { status: 400 })

  const conversation = await prisma.conversation.findUnique({ where: { id } })
  if (!conversation) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })

  const isMember = [conversation.userOneId, conversation.userTwoId].includes(session.user.id)
  if (!isMember) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

  const message = await prisma.message.create({
    data: { body, conversationId: id, senderId: session.user.id },
    include: { sender: { select: { id: true, name: true, avatar: true } } },
  })

  // Broadcast Pusher en temps réel
  await pusherServer.trigger(
    `conversation-${id}`,
    'new-message',
    message
  )

  return NextResponse.json(message, { status: 201 })
}