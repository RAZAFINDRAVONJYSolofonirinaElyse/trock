interface BadgeProps {
  variant: 'success' | 'warning' | 'danger' | 'info' | 'gray'
  children: React.ReactNode
  size?: 'sm' | 'md'
}

const VARIANTS = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger:  'bg-red-100 text-red-700',
  info:    'bg-indigo-100 text-indigo-700',
  gray:    'bg-gray-100 text-gray-600',
}

const SIZES = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
}

export default function Badge({ variant, children, size = 'sm' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${VARIANTS[variant]} ${SIZES[size]}`}>
      {children}
    </span>
  )
}

// Badges pré-configurés exportés séparément
export function ItemTypeBadge({ type }: { type: string }) {
  return type === 'offer'
    ? <Badge variant="success">Offre</Badge>
    : <Badge variant="warning">Demande</Badge>
}

export function ProposalStatusBadge({ status }: { status: string }) {
  const map = {
    pending:  <Badge variant="warning">En attente</Badge>,
    accepted: <Badge variant="success">Accepté</Badge>,
    rejected: <Badge variant="danger">Refusé</Badge>,
  }
  return map[status as keyof typeof map] || <Badge variant="gray">{status}</Badge>
}

export function ItemStatusBadge({ status }: { status: string }) {
  const map = {
    active:   <Badge variant="success">Actif</Badge>,
    exchanged:<Badge variant="gray">Échangé</Badge>,
    closed:   <Badge variant="danger">Fermé</Badge>,
  }
  return map[status as keyof typeof map] || <Badge variant="gray">{status}</Badge>
}