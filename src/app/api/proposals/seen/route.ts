import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PATCH() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const userId = session.user.id

  await prisma.$transaction([
    prisma.proposal.updateMany({
      where: { wantedItem: { userId }, seenByRecipient: false },
      data:  { seenByRecipient: true },
    }),
    prisma.proposal.updateMany({
      where: { senderId: userId, seenBySender: false },
      data:  { seenBySender: true },
    }),
  ])

  return NextResponse.json({ ok: true })
}
