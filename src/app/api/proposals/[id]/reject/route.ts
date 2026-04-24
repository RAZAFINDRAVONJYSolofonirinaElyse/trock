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
  if (proposal.wantedItem.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

  const [updated] = await prisma.$transaction([
    prisma.proposal.update({ where: { id }, data: { status: 'accepted' } }),
    prisma.item.update({ where: { id: proposal.offeredItemId }, data: { status: 'exchanged' } }),
    prisma.item.update({ where: { id: proposal.wantedItemId  }, data: { status: 'exchanged' } }),
  ])

  return NextResponse.json(updated)
}