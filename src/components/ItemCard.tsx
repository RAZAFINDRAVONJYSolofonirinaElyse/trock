import Link from 'next/link'

const TYPE_BADGE = {
  offer:   { label: 'Offre',   bg: 'bg-emerald-100',  text: 'text-emerald-700' },
  request: { label: 'Demande', bg: 'bg-[#f0a500]/10', text: 'text-[#f0a500]' },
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
      className={`block bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-gray-200/60 hover:-translate-y-0.5 transition-all duration-200 group ${isExchanged ? 'opacity-60' : ''}`}
    >
      {/* Image */}
      <div className="relative h-44 bg-gray-50 overflow-hidden">
        {primaryImg ? (
          <img
            src={primaryImg.path}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-200 gap-2">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
            <span className="text-xs text-gray-300">Pas de photo</span>
          </div>
        )}

        <span className={`absolute top-2.5 left-2.5 text-xs px-2.5 py-1 rounded-full font-semibold ${badge.bg} ${badge.text}`}>
          {badge.label}
        </span>

        {isExchanged && (
          <div className="absolute inset-0 bg-gray-900/40 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-white text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow">
              Échangé
            </span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-3.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-400 font-medium">{item.category}</span>
          <span className="text-xs text-gray-300">{CONDITION_LABEL[item.condition]}</span>
        </div>

        <h3 className="font-semibold text-[#1b2d45] truncate text-sm mb-0.5">{item.title}</h3>
        <p className="text-xs text-gray-400 truncate leading-relaxed">{item.description}</p>

        {item.wantedDescription && (
          <p className="text-xs text-[#f0a500] mt-2 truncate font-medium">
            ⇄ {item.wantedDescription}
          </p>
        )}

        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-gray-50">
          <div className="w-5 h-5 rounded-full bg-[#1b2d45] flex items-center justify-center text-white text-[10px] font-bold">
            {item.user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-xs text-gray-400 truncate">{item.user?.name}</span>
        </div>
      </div>
    </Link>
  )
}
