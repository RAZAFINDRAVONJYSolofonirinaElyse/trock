import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/items?search=...&type=...&category=...
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const search   = searchParams.get('search')   || ''
  const type     = searchParams.get('type')     || undefined
  const category = searchParams.get('category') || undefined

  const items = await prisma.item.findMany({
    where: {
      status: 'active',
      ...(type     && { type }),
      ...(category && { category }),
      ...(search   && {
        OR: [
          { title:       { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    include: {
      user:   { select: { id: true, name: true, avatar: true } },
      images: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(items)
}

// POST /api/items
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const body = await req.json()
  const { title, description, category, condition, type, wantedDescription, wantedCategory, imageUrls } = body

  if (!title || !description || !category) {
    return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
  }

  const item = await prisma.item.create({
    data: {
      title,
      description,
      category,
      condition:         condition || 'good',
      type:              type      || 'offer',
      wantedDescription: wantedDescription || null,
      wantedCategory:    wantedCategory    || null,
      userId:            session.user.id,
      images: {
        create: (imageUrls as string[] || []).map((url: string, i: number) => ({
          path:      url,
          isPrimary: i === 0,
        })),
      },
    },
    include: { user: true, images: true },
  })

  return NextResponse.json(item, { status: 201 })
}