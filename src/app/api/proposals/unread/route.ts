import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ count: 0 })

  const userId = session.user.id

  const count = await prisma.proposal.count({
  where: {
    OR: [
      { 
        wantedItem: { userId: userId }, 
        seenByRecipient: false 
      },
      { 
        senderId: userId, 
        seenBySender: false 
      },
    ],
  },
})
  return NextResponse.json({ count })
}
