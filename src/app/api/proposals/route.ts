import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET — mes offres envoyées et reçues
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const userId = session.user.id

  const [sent, received] = await Promise.all([
    prisma.proposal.findMany({
      where: { senderId: userId },
      include: {
        offeredItem: { include: { images: true, user: { select: { id: true, name: true } } } },
        wantedItem:  { include: { images: true, user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.proposal.findMany({
      where: { wantedItem: { userId } },
      include: {
        sender:      { select: { id: true, name: true } },
        offeredItem: { include: { images: true, user: { select: { id: true, name: true } } } },
        wantedItem:  { include: { images: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return NextResponse.json({ sent, received })
}

// POST — faire une proposition
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const { offeredItemId, wantedItemId, message } = await req.json()

  const [offeredItem, wantedItem] = await Promise.all([
    prisma.item.findUnique({ where: { id: offeredItemId } }),
    prisma.item.findUnique({ where: { id: wantedItemId } }),
  ])

  if (!offeredItem || !wantedItem) return NextResponse.json({ error: 'Item introuvable' }, { status: 404 })
  if (offeredItem.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
  if (wantedItem.userId === session.user.id) return NextResponse.json({ error: 'Vous ne pouvez pas proposer sur votre propre annonce' }, { status: 422 })

  const proposal = await prisma.proposal.create({
    data: { senderId: session.user.id, offeredItemId, wantedItemId, message },
    include: { offeredItem: { include: { images: true } }, wantedItem: true, sender: true },
  })

  return NextResponse.json(proposal, { status: 201 })
}