import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const proposal = await prisma.proposal.findUnique({
    where: { id },
    include: { wantedItem: true },
  })

  if (!proposal) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
  if (proposal.wantedItem.userId !== session.user.id && proposal.senderId !== session.user.id) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
  }

  await prisma.$transaction(async tx => {
    await tx.proposal.update({ where: { id }, data: { status: 'accepted' } })
    await tx.item.update({ where: { id: proposal.wantedItemId }, data: { status: 'exchanged' } })
    if (proposal.offeredItemId) {
      await tx.item.update({ where: { id: proposal.offeredItemId }, data: { status: 'exchanged' } })
    }
  })

  const updated = await prisma.proposal.findUnique({ where: { id } })
  return NextResponse.json(updated)
}
