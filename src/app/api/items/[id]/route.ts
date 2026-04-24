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