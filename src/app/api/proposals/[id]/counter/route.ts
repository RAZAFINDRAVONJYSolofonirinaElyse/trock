import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const proposal = await prisma.proposal.findUnique({
      where: { id },
      include: { wantedItem: true },
    })
    if (!proposal) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
    if (proposal.wantedItem.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
    if (proposal.status !== 'pending') return NextResponse.json({ error: 'Cette proposition ne peut plus être modifiée' }, { status: 422 })

    const { counterMessage } = await req.json()
    if (!counterMessage?.trim()) return NextResponse.json({ error: 'Le message de contre-proposition est requis' }, { status: 400 })

    const updated = await prisma.proposal.update({
      where: { id },
      data: { status: 'countered', counterMessage, seenByRecipient: true, seenBySender: false },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
