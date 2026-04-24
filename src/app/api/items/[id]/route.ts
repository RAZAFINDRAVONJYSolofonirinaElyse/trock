import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        user:   { select: { id: true, name: true, avatar: true } },
        images: true,
      },
    })

    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
    return NextResponse.json(item)
  } catch (error) {
    console.error('Error fetching item:', error)
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const item = await prisma.item.findUnique({ where: { id } })
    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
    if (item.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

    const body = await req.json()
    const { title, description, category, condition, type, wantedDescription, wantedCategory, imageUrls } = body

    if (!title || !description || !category) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 })
    }

    if (imageUrls && imageUrls.length > 0) {
      await prisma.itemImage.deleteMany({ where: { itemId: id } })
    }

    const updated = await prisma.item.update({
      where: { id },
      data: {
        title,
        description,
        category,
        condition:         condition || 'good',
        type:              type      || 'offer',
        wantedDescription: wantedDescription || null,
        wantedCategory:    wantedCategory    || null,
        ...(imageUrls && imageUrls.length > 0 && {
          images: {
            create: (imageUrls as string[]).map((url: string, i: number) => ({
              path:      url,
              isPrimary: i === 0,
            })),
          },
        }),
      },
      include: { user: true, images: true },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating item:', error)
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const item = await prisma.item.findUnique({ where: { id } })
    if (!item) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })
    if (item.userId !== session.user.id) return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })

    await prisma.item.delete({ where: { id } })
    return NextResponse.json({ message: 'Supprimé' })
  } catch (error) {
    console.error('Error deleting item:', error)
    return NextResponse.json(
      { error: 'Erreur serveur', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}