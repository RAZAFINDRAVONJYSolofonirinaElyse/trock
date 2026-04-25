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
  try {
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const { offeredItemId, offeredDescription, wantedItemId, message } = await req.json()

    if (!wantedItemId || typeof wantedItemId !== 'string') {
      return NextResponse.json({ error: "L'identifiant de l'article demandé est requis" }, { status: 400 })
    }

    if (!offeredItemId && !offeredDescription) {
      return NextResponse.json({ error: 'Précisez un article ou une description' }, { status: 400 })
    }

    const wantedItem = await prisma.item.findUnique({ where: { id: wantedItemId } })
  if (!wantedItem) return NextResponse.json({ error: 'Article introuvable' }, { status: 404 })
  if (wantedItem.userId === session.user.id) return NextResponse.json({ error: 'Vous ne pouvez pas proposer sur votre propre annonce' }, { status: 422 })

  if (offeredItemId) {
    const offeredItem = await prisma.item.findUnique({ where: { id: offeredItemId } })
    if (!offeredItem) return NextResponse.json({ error: 'Article proposé introuvable' }, { status: 404 })
    if (offeredItem.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
  }

  const proposal = await prisma.proposal.create({
  data: {
    sender: { connect: { id: session.user.id } },
    wantedItem: { connect: { id: wantedItemId } },
    message: message || null,
    offeredDescription: offeredDescription || null,
    // On ne connecte l'item que si offeredItemId est fourni
    ...(offeredItemId && {
      offeredItem: { connect: { id: offeredItemId } }
    }),
  },
  include: { 
    offeredItem: { include: { images: true } }, 
    wantedItem: true, 
    sender: true 
  },
})
  return NextResponse.json(proposal, { status: 201 })
}catch (error) {
    console.error('Error creating proposal:', error)
    return NextResponse.json({ error: 'Une erreur est survenue lors de la création de la proposition' }, { status: 500 })
  }
}