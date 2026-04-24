'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

export default function Navbar() {
  const { data: session }   = useSession()
  const pathname            = usePathname()
  const router              = useRouter()
  const [menuOpen, setMenuOpen]     = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  // Charger le nombre de messages non lus
  useEffect(() => {
    if (!session?.user) return

    const load = () => {
      fetch('/api/conversations/unread')
        .then(r => {
          if (!r.ok) throw new Error(`API error: ${r.status}`)
          return r.json()
        })
        .then(data => setUnreadCount(data.count || 0))
        .catch(err => {
          console.error('Failed to load unread count:', err)
          setUnreadCount(0)
        })
    }

    load()
    const interval = setInterval(load, 15000) // Rafraîchit toutes les 15s
    return () => clearInterval(interval)
  }, [session])

  const isActive = (href: string) =>
    pathname === href ? 'text-indigo-600 font-medium' : 'text-gray-600 hover:text-gray-900'

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/')
    setMenuOpen(false)
  }

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-indigo-600 flex items-center gap-2">
          <span className="text-2xl">⇄</span>
          <span>Trok</span>
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/" className={isActive('/')}>Catalogue</Link>

          {session ? (
            <>
              <Link href="/my-items"   className={isActive('/my-items')}>Mes annonces</Link>
              <Link href="/proposals"  className={isActive('/proposals')}>Échanges</Link>

              {/* Messages avec badge */}
              <Link href="/messages" className={`relative ${isActive('/messages')}`}>
                Messages
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            </>
          ) : null}
        </nav>

        {/* Actions desktop */}
        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <>
              <Link
                href="/items/new"
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition"
              >
                + Publier
              </Link>

              {/* Menu profil */}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(o => !o)}
                  className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm hover:bg-indigo-200 transition"
                >
                  {session.user?.name?.[0]?.toUpperCase()}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-11 w-48 bg-white border rounded-xl shadow-lg py-1 z-50">
                    <div className="px-4 py-2 border-b">
                      <p className="text-sm font-medium text-gray-900 truncate">{session.user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{session.user?.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Mon profil
                    </Link>
                    <Link
                      href="/my-items"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Mes annonces
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Se déconnecter
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login"    className="text-sm text-gray-600 hover:text-gray-900">Connexion</Link>
              <Link href="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition">
                S'inscrire
              </Link>
            </>
          )}
        </div>

        {/* Burger mobile */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setMenuOpen(o => !o)}
        >
          <div className="w-5 h-0.5 bg-gray-600 mb-1" />
          <div className="w-5 h-0.5 bg-gray-600 mb-1" />
          <div className="w-5 h-0.5 bg-gray-600" />
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-2">
          <Link href="/"          onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Catalogue</Link>
          {session ? (
            <>
              <Link href="/items/new"  onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-indigo-600">+ Publier</Link>
              <Link href="/my-items"   onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Mes annonces</Link>
              <Link href="/proposals"  onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Échanges</Link>
              <Link href="/messages"   onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">
                Messages {unreadCount > 0 && <span className="ml-1 bg-indigo-600 text-white text-xs px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
              </Link>
              <Link href="/profile"    onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Mon profil</Link>
              <button onClick={handleLogout} className="block py-2 text-sm text-red-600 w-full text-left">Se déconnecter</button>
            </>
          ) : (
            <>
              <Link href="/login"    onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Connexion</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">S'inscrire</Link>
            </>
          )}
        </div>
      )}

      {/* Fermer le menu en cliquant en dehors */}
      {menuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
      )}
    </header>
  )
}