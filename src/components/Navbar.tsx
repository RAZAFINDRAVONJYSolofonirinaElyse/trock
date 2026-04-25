'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import logo from '@/assets/logo_trok.png'

export default function Navbar() {
  const { data: session }             = useSession()
  const pathname                      = usePathname()
  const router                        = useRouter()
  const [menuOpen, setMenuOpen]             = useState(false)
  const [unreadCount, setUnreadCount]       = useState(0)
  const [proposalCount, setProposalCount]   = useState(0)

  useEffect(() => {
    if (!session?.user) return
    const load = () => {
      fetch('/api/conversations/unread')
        .then(r => { if (!r.ok) throw new Error(); return r.json() })
        .then(data => setUnreadCount(data.count || 0))
        .catch(() => setUnreadCount(0))
      fetch('/api/proposals/unread')
        .then(r => { if (!r.ok) throw new Error(); return r.json() })
        .then(data => setProposalCount(data.count || 0))
        .catch(() => setProposalCount(0))
    }
    load()
    const interval = setInterval(load, 15000)
    return () => clearInterval(interval)
  }, [session])

  const isActive = (href: string) =>
    pathname === href
      ? 'text-[#f0a500] font-semibold'
      : 'text-gray-500 hover:text-[#1b2d45] transition-colors'

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/login')
    setMenuOpen(false)
  }

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/catalogue" className="flex items-center">
          <Image src={logo} alt="TROK" width={90} className="object-contain" />
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden md:flex items-center gap-7 text-sm">
          <Link href="/catalogue" className={isActive('/catalogue')}>Catalogue</Link>
          {session && (
            <>
              <Link href="/my-items"  className={isActive('/my-items')}>Mes annonces</Link>
              <Link href="/proposals" className={`relative ${isActive('/proposals')}`}>
                Échanges
                {proposalCount > 0 && (
                  <span className="absolute -top-2 -right-4 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                    {proposalCount > 9 ? '9+' : proposalCount}
                  </span>
                )}
              </Link>
              <Link href="/messages"  className={`relative ${isActive('/messages')}`}>
                Messages
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-4 bg-[#f0a500] text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </nav>

        {/* Actions desktop */}
        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <>
              <Link
                href="/items/new"
                className="bg-[#f0a500] hover:bg-[#d4920a] text-white px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200 hover:shadow-md hover:shadow-[#f0a500]/30"
              >
                + Publier
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(o => !o)}
                  className="w-9 h-9 rounded-full bg-[#1b2d45] flex items-center justify-center text-white font-bold text-sm hover:bg-[#243d5c] transition-colors"
                >
                  {session.user?.name?.[0]?.toUpperCase()}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-11 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-50 mb-1">
                      <p className="text-sm font-semibold text-[#1b2d45] truncate">{session.user?.name}</p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{session.user?.email}</p>
                    </div>
                    <Link href="/profile"  onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#1b2d45]">
                      Mon profil
                    </Link>
                    <Link href="/my-items" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#1b2d45]">
                      Mes annonces
                    </Link>
                    <div className="border-t border-gray-50 mt-1 pt-1">
                      <button type="button" onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-b-xl">
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login"    className="text-sm text-gray-600 hover:text-[#1b2d45] font-medium transition-colors px-3 py-2">Connexion</Link>
              <Link href="/register" className="bg-[#f0a500] hover:bg-[#d4920a] text-white px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200 hover:shadow-md hover:shadow-[#f0a500]/30">
                S'inscrire
              </Link>
            </>
          )}
        </div>

        {/* Burger mobile */}
        <button
          type="button"
          className="md:hidden p-2 rounded-md hover:bg-gray-50 transition-colors"
          onClick={() => setMenuOpen(o => !o)}
        >
          <div className={`w-5 h-0.5 bg-[#1b2d45] mb-1.5 transition-all duration-200 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <div className={`w-5 h-0.5 bg-[#1b2d45] mb-1.5 transition-all duration-200 ${menuOpen ? 'opacity-0' : ''}`} />
          <div className={`w-5 h-0.5 bg-[#1b2d45] transition-all duration-200 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
          <Link href="/catalogue" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">Catalogue</Link>
          {session ? (
            <>
              <Link href="/items/new"  onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-[#f0a500]">+ Publier</Link>
              <Link href="/my-items"   onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">Mes annonces</Link>
              <Link href="/proposals" onClick={() => setMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
                Échanges
                {proposalCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">{proposalCount}</span>}
              </Link>
              <Link href="/messages"   onClick={() => setMenuOpen(false)} className="flex items-center justify-between px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
                Messages
                {unreadCount > 0 && <span className="bg-[#f0a500] text-white text-xs px-2 py-0.5 rounded-full font-medium">{unreadCount}</span>}
              </Link>
              <Link href="/profile"    onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">Mon profil</Link>
              <div className="pt-2 border-t border-gray-100 mt-2">
                <button type="button" onClick={handleLogout} className="block w-full text-left px-3 py-2.5 text-sm text-red-500 rounded-xl hover:bg-red-50">Se déconnecter</button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login"    onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-gray-700 rounded-xl hover:bg-gray-50">Connexion</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-[#f0a500]">S'inscrire</Link>
            </>
          )}
        </div>
      )}

      {menuOpen && <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />}
    </header>
  )
}
