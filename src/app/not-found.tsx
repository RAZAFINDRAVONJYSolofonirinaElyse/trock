import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <h1 className="text-6xl font-bold text-indigo-600 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Page introuvable</h2>
      <p className="text-gray-400 mb-6">Cette page n'existe pas ou a été déplacée.</p>
      <Link href="/" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700">
        Retour au catalogue
      </Link>
    </div>
  )
}