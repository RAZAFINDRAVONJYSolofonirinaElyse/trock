import Link from 'next/link'

const TYPE_BADGE = {
  offer:   { label: 'Offre',   bg: 'bg-green-100',  text: 'text-green-800' },
  request: { label: 'Demande', bg: 'bg-orange-100', text: 'text-orange-800' },
}

const CONDITION_LABEL: Record<string, string> = {
  new:     'Neuf',
  good:    'Bon état',
  used:    'Usagé',
  damaged: 'Abîmé',
}

interface ItemCardProps {
  item: {
    id: string
    title: string
    description: string
    category: string
    condition: string
    type: string
    wantedDescription?: string | null
    status: string
    user: { id: string; name: string; avatar?: string | null }
    images: { id: string; path: string; isPrimary: boolean }[]
  }
}

export default function ItemCard({ item }: ItemCardProps) {
  const badge       = TYPE_BADGE[item.type as keyof typeof TYPE_BADGE] || TYPE_BADGE.offer
  const primaryImg  = item.images?.find(i => i.isPrimary) || item.images?.[0]
  const isExchanged = item.status === 'exchanged'

  return (
    <Link
      href={`/items/${item.id}`}
      className={`block border rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 group
        ${isExchanged ? 'opacity-60' : ''}`}
    >
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        {primaryImg ? (
          <img
            src={primaryImg.path}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-2">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
            <span className="text-xs">Pas de photo</span>
          </div>
        )}

        {/* Badge type */}
        <span className={`absolute top-2 left-2 text-xs px-2.5 py-1 rounded-full font-medium ${badge.bg} ${badge.text}`}>
          {badge.label}
        </span>

        {/* Badge échangé */}
        {isExchanged && (
          <div className="absolute inset-0 bg-gray-900/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full">
              Échangé
            </span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-400">{item.category}</span>
          <span className="text-xs text-gray-400">{CONDITION_LABEL[item.condition]}</span>
        </div>

        <h3 className="font-semibold text-gray-900 truncate text-sm mb-0.5">{item.title}</h3>
        <p className="text-xs text-gray-500 truncate">{item.description}</p>

        {item.wantedDescription && (
          <p className="text-xs text-indigo-600 mt-1.5 truncate">
            Veut : {item.wantedDescription}
          </p>
        )}

        <div className="flex items-center gap-1.5 mt-2 pt-2 border-t">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-semibold">
            {item.user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-xs text-gray-400 truncate">{item.user?.name}</span>
        </div>
      </div>
    </Link>
  )
}