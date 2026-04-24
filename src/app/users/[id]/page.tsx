import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ItemCard from '@/components/ItemCard'
import Link from 'next/link'

export default async function UserProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, name: true, bio: true, avatar: true, createdAt: true,
      items: {
        where: { status: 'active' },
        include: { images: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!user) notFound()

  const exchangeCount = await prisma.item.count({
    where: { userId: id, status: 'exchanged' },
  })

  return (
    <div>
      {/* Header profil */}
      <div className="flex items-center gap-6 mb-8 p-6 border rounded-2xl">
        <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-2xl font-bold shrink-0">
          {user.name[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
          {user.bio && <p className="text-gray-500 mt-1">{user.bio}</p>}
          <div className="flex gap-4 mt-3 text-sm text-gray-400">
            <span>{user.items.length} annonce{user.items.length > 1 ? 's' : ''} active{user.items.length > 1 ? 's' : ''}</span>
            <span>·</span>
            <span>{exchangeCount} échange{exchangeCount > 1 ? 's' : ''} réalisé{exchangeCount > 1 ? 's' : ''}</span>
            <span>·</span>
            <span>Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <Link
          href={`/messages?recipient_id=${user.id}`}
          className="border-2 border-indigo-600 text-indigo-600 px-5 py-2 rounded-xl font-medium hover:bg-indigo-50 shrink-0"
        >
          Contacter
        </Link>
      </div>

      {/* Articles actifs */}
      <h2 className="text-lg font-semibold mb-4">
        Articles de {user.name} ({user.items.length})
      </h2>

      {user.items.length === 0 ? (
        <p className="text-gray-400 text-center py-12">Aucun article actif pour l'instant</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {user.items.map(item => <ItemCard key={item.id} item={item as any} />)}
        </div>
      )}
    </div>
  )
}