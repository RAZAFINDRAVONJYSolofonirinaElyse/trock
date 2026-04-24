import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/items/mine
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const items = await prisma.item.findMany({
    where: { userId: session.user.id },
    include: {
      user:   { select: { id: true, name: true, avatar: true } },
      images: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(items)
}
